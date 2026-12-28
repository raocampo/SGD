const { validarCampos } = require("../services/camposEditables");
// models/Grupo.js
const pool = require("../config/database");

class Grupo {
  // Chequeo compartido: ni el sorteo completo ni una edición puntual de
  // grupos (agregar grupo, mover/quitar un equipo) deben tocar nada una vez
  // que la categoría ya tiene un fixture o eliminatorias generadas -- eso
  // dejaría el calendario desincronizado de los grupos reales. `mensajeBase`
  // arma el error según qué operación lo llamó.
  static async _assertSinPartidosNiEliminatorias(evento_id, mensajeBase, client = pool) {
    const partidosR = await client.query(
      `SELECT COUNT(*)::int AS total FROM partidos WHERE evento_id = $1`,
      [evento_id]
    );
    const totalPartidos = Number(partidosR.rows[0]?.total || 0);
    if (totalPartidos > 0) {
      throw new Error(
        `${mensajeBase} porque la categoría ya tiene partidos programados. ` +
          `El fixture ya se generó a partir de estos grupos: cambiarlos ahora dejaría el ` +
          `calendario desactualizado. Si de verdad hace falta, primero borra el fixture de ` +
          `esta categoría desde Partidos, edita los grupos y vuelve a generarlo.`
      );
    }

    const existeEliminatoriaR = await client.query(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'partidos_eliminatoria'
      ) AS existe
    `);
    const existeTablaEliminatoria = existeEliminatoriaR.rows[0]?.existe === true;
    if (!existeTablaEliminatoria) return;

    const eliminatoriaR = await client.query(
      `SELECT COUNT(*)::int AS total FROM partidos_eliminatoria WHERE evento_id = $1`,
      [evento_id]
    );
    const totalEliminatoria = Number(eliminatoriaR.rows[0]?.total || 0);
    if (totalEliminatoria > 0) {
      throw new Error(`${mensajeBase} porque la categoría ya tiene eliminatorias generadas.`);
    }
  }

  static async assertSorteoEditable(evento_id, client = pool) {
    return this._assertSinPartidosNiEliminatorias(
      evento_id,
      "No se puede reiniciar el sorteo",
      client
    );
  }

  // Chequeo compartido mas fino que _assertSinPartidosNiEliminatorias: solo
  // bloquea si EL EQUIPO puntual (no la categoria entera) ya tiene partidos
  // en el fixture. Permite agregar/mover/quitar equipos que todavia no
  // jugaron (p.ej. equipos recien inscritos despues del sorteo) aunque el
  // resto de la categoria ya este en curso -- el fixture de ESE equipo se
  // arma despues con "Regenerar (preservar jugados)" en Partidos, que no
  // toca los partidos ya jugados/programados de los demas equipos.
  static async _assertEquipoSinPartidos(evento_id, equipo_id, mensajeBase, client = pool) {
    const partidosR = await client.query(
      `SELECT COUNT(*)::int AS total FROM partidos
        WHERE evento_id = $1 AND (equipo_local_id = $2 OR equipo_visitante_id = $2)`,
      [evento_id, equipo_id]
    );
    const total = Number(partidosR.rows[0]?.total || 0);
    if (total > 0) {
      throw new Error(
        `${mensajeBase} porque este equipo ya tiene partidos programados en el fixture ` +
          `de esta categoría. Para reubicarlo primero hay que ajustar/regenerar su fixture ` +
          `desde Partidos.`
      );
    }

    const existeEliminatoriaR = await client.query(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'partidos_eliminatoria'
      ) AS existe
    `);
    if (existeEliminatoriaR.rows[0]?.existe !== true) return;

    const eliminatoriaR = await client.query(
      `SELECT COUNT(*)::int AS total FROM partidos_eliminatoria WHERE evento_id = $1`,
      [evento_id]
    );
    if (Number(eliminatoriaR.rows[0]?.total || 0) > 0) {
      throw new Error(`${mensajeBase} porque la categoría ya tiene eliminatorias generadas.`);
    }
  }

  // Agregar un equipo a un grupo, o moverlo entre grupos, o quitarlo --
  // mientras ESE equipo no tenga partidos todavia. Caso real: llegan
  // equipos nuevos despues del sorteo y hay que ubicarlos en grupos que ya
  // tienen fixture generado para los equipos originales.
  static async assertEquipoGrupoEditable(evento_id, equipo_id, mensajeBase, client = pool) {
    return this._assertEquipoSinPartidos(evento_id, equipo_id, mensajeBase, client);
  }

  // Solo para agregar un grupo NUEVO (sin equipos todavia) -- no hay ningun
  // equipo puntual que revisar, pero las eliminatorias ya generadas si
  // deben seguir bloqueando (cambiaria la cantidad de grupos de la fase de
  // clasificacion a esta altura del torneo).
  static async assertGrupoNuevoEditable(evento_id, client = pool) {
    const existeEliminatoriaR = await client.query(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'partidos_eliminatoria'
      ) AS existe
    `);
    if (existeEliminatoriaR.rows[0]?.existe !== true) return;

    const eliminatoriaR = await client.query(
      `SELECT COUNT(*)::int AS total FROM partidos_eliminatoria WHERE evento_id = $1`,
      [evento_id]
    );
    if (Number(eliminatoriaR.rows[0]?.total || 0) > 0) {
      throw new Error("No se puede agregar un grupo porque la categoría ya tiene eliminatorias generadas.");
    }
  }

  static normalizarMetodoCompetencia(value) {
    const raw = String(value || "").trim().toLowerCase();
    if (!raw) return "grupos";
    if (["liga", "todos", "todos_contra_todos"].includes(raw)) return "liga";
    return raw;
  }

  static async obtenerEventoBasico(evento_id, client = pool) {
    const eventoId = Number.parseInt(evento_id, 10);
    if (!Number.isFinite(eventoId) || eventoId <= 0) {
      throw new Error("Evento no encontrado");
    }

    const eventoR = await client.query(
      `SELECT id, metodo_competencia
       FROM eventos
       WHERE id = $1
       LIMIT 1`,
      [eventoId]
    );
    if (!eventoR.rows.length) throw new Error("Evento no encontrado");
    return eventoR.rows[0];
  }

  static async asegurarGrupoLigaPorEvento(evento_id, client = pool) {
    const evento = await this.obtenerEventoBasico(evento_id, client);
    if (this.normalizarMetodoCompetencia(evento.metodo_competencia) !== "liga") {
      return { aplica: false, evento, grupo: null, sincronizados: 0 };
    }

    const gruposR = await client.query(
      `SELECT id, nombre_grupo, letra_grupo
       FROM grupos
       WHERE evento_id = $1
       ORDER BY
         CASE
           WHEN UPPER(COALESCE(letra_grupo, '')) = 'L' THEN 0
           WHEN LOWER(COALESCE(nombre_grupo, '')) = 'grupo liga' THEN 0
           ELSE 1
         END,
         letra_grupo ASC NULLS LAST,
         id ASC`,
      [evento.id]
    );

    let grupo = gruposR.rows[0] || null;
    if (!grupo) {
      const insertR = await client.query(
        `INSERT INTO grupos (evento_id, nombre_grupo, letra_grupo)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [evento.id, "Grupo Liga", "L"]
      );
      grupo = insertR.rows[0];
    } else if (gruposR.rows.length === 1) {
      const nombreActual = String(grupo.nombre_grupo || "").trim();
      const letraActual = String(grupo.letra_grupo || "").trim().toUpperCase();
      if (nombreActual !== "Grupo Liga" || letraActual !== "L") {
        const updateR = await client.query(
          `UPDATE grupos
           SET nombre_grupo = $2,
               letra_grupo = $3
           WHERE id = $1
           RETURNING *`,
          [grupo.id, "Grupo Liga", "L"]
        );
        grupo = updateR.rows[0];
      }
    }

    const syncR = await client.query(
      `INSERT INTO grupo_equipos (grupo_id, equipo_id, orden_sorteo)
       SELECT $1, ee.equipo_id, ee.orden_sorteo
       FROM evento_equipos ee
       WHERE ee.evento_id = $2
         AND NOT EXISTS (
           SELECT 1
           FROM grupo_equipos ge
           JOIN grupos g2 ON g2.id = ge.grupo_id
           WHERE g2.evento_id = $2
             AND ge.equipo_id = ee.equipo_id
         )
       ON CONFLICT (grupo_id, equipo_id) DO NOTHING`,
      [grupo.id, evento.id]
    );

    if (gruposR.rows.length <= 1) {
      await client.query(
        `UPDATE grupo_equipos ge
         SET orden_sorteo = ee.orden_sorteo
         FROM evento_equipos ee
         WHERE ge.grupo_id = $1
           AND ee.evento_id = $2
           AND ee.equipo_id = ge.equipo_id
           AND ge.orden_sorteo IS DISTINCT FROM ee.orden_sorteo`,
        [grupo.id, evento.id]
      );
    }

    return {
      aplica: true,
      evento,
      grupo,
      sincronizados: syncR.rowCount || 0,
      multiples_grupos: gruposR.rows.length > 1,
    };
  }

  static async removerEquipoDeEvento(evento_id, equipo_id, client = pool) {
    const r = await client.query(
      `DELETE FROM grupo_equipos ge
       USING grupos g
       WHERE ge.grupo_id = g.id
         AND g.evento_id = $1
         AND ge.equipo_id = $2
       RETURNING ge.grupo_id, ge.equipo_id`,
      [evento_id, equipo_id]
    );
    return r.rowCount || 0;
  }

  // ===========================
  // CREATE - Crear grupos por EVENTO
  // ===========================
  static async crearGruposPorEvento(evento_id, cantidad_grupos, nombres_grupos = null) {
    const evento = await this.obtenerEventoBasico(evento_id);
    if (this.normalizarMetodoCompetencia(evento.metodo_competencia) === "liga") {
      const resultado = await this.asegurarGrupoLigaPorEvento(evento.id);
      return resultado.grupo ? [resultado.grupo] : [];
    }

    const letras = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    if (cantidad_grupos > letras.length) {
      throw new Error(`Máximo ${letras.length} grupos soportados (A..J).`);
    }

    const creados = [];
    for (let i = 0; i < cantidad_grupos; i++) {
      const letra_grupo = letras[i];
      const nombre_grupo = nombres_grupos?.[i] || `Grupo ${letra_grupo}`;

      const r = await pool.query(
        `INSERT INTO grupos (evento_id, nombre_grupo, letra_grupo)
         VALUES ($1,$2,$3) RETURNING *`,
        [evento_id, nombre_grupo, letra_grupo]
      );
      creados.push(r.rows[0]);
    }
    return creados;
  }

  // ===========================
  // CREATE - Agregar UN grupo más a un evento que ya tiene grupos, sin
  // tocar los existentes (caso real: sorteo ya hecho, llegan equipos nuevos
  // y no entran en los grupos actuales -- toca un grupo adicional).
  // ===========================
  static async agregarGrupoAEvento(evento_id, nombre_grupo = null, client = pool) {
    const evento = await this.obtenerEventoBasico(evento_id, client);
    if (this.normalizarMetodoCompetencia(evento.metodo_competencia) === "liga") {
      throw new Error(
        "Esta categoría usa el método 'liga' (un solo grupo con todos los equipos); no admite grupos adicionales."
      );
    }
    await this.assertGrupoNuevoEditable(evento.id, client);

    const letras = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    const existentesR = await client.query(
      `SELECT UPPER(letra_grupo) AS letra FROM grupos WHERE evento_id = $1`,
      [evento.id]
    );
    const usadas = new Set(existentesR.rows.map((r) => String(r.letra || "").toUpperCase()));
    const siguienteLetra = letras.find((l) => !usadas.has(l));
    if (!siguienteLetra) {
      throw new Error(`Máximo ${letras.length} grupos soportados (A..J).`);
    }

    const nombreFinal =
      (nombre_grupo && String(nombre_grupo).trim()) || `Grupo ${siguienteLetra}`;
    const r = await client.query(
      `INSERT INTO grupos (evento_id, nombre_grupo, letra_grupo)
       VALUES ($1, $2, $3) RETURNING *`,
      [evento.id, nombreFinal, siguienteLetra]
    );
    return r.rows[0];
  }

  // ===========================
  // READ - Obtener grupos por EVENTO
  // ===========================
  static async obtenerPorEvento(evento_id) {
    const q = `
      SELECT g.*,
             COUNT(ge.equipo_id) AS cantidad_equipos
      FROM grupos g
      LEFT JOIN grupo_equipos ge ON ge.grupo_id = g.id
      WHERE g.evento_id = $1
      GROUP BY g.id
      ORDER BY g.letra_grupo
    `;
    const r = await pool.query(q, [evento_id]);
    return r.rows;
  }

  // READ - Grupo por ID (incluye conteo)
  static async obtenerPorId(id) {
    const q = `
      SELECT g.*,
             COUNT(ge.equipo_id) AS cantidad_equipos
      FROM grupos g
      LEFT JOIN grupo_equipos ge ON ge.grupo_id = g.id
      WHERE g.id = $1
      GROUP BY g.id
    `;
    const r = await pool.query(q, [id]);
    return r.rows[0];
  }

  // READ - Equipos de un grupo
  static async obtenerEquiposDelGrupo(grupo_id) {
    const q = `
      SELECT e.*, ge.orden_sorteo, ge.fecha_sorteo
      FROM equipos e
      JOIN grupo_equipos ge ON ge.equipo_id = e.id
      WHERE ge.grupo_id = $1
      ORDER BY ge.orden_sorteo NULLS LAST, e.nombre
    `;
    const r = await pool.query(q, [grupo_id]);
    return r.rows;
  }

  // ===========================
  // UPDATE - Actualizar grupo
  // ===========================
  static async actualizar(id, datos) {
    validarCampos(datos, new Set(["nombre_grupo","letra_grupo"]));
    const campos = [];
    const valores = [];
    let i = 1;

    for (const [k, v] of Object.entries(datos)) {
      if (v !== undefined) {
        campos.push(`${k} = $${i++}`);
        valores.push(v);
      }
    }
    if (campos.length === 0) throw new Error("No hay campos para actualizar");

    valores.push(id);
    const q = `
      UPDATE grupos
      SET ${campos.join(", ")}
      WHERE id = $${i}
      RETURNING *
    `;
    const r = await pool.query(q, valores);
    return r.rows[0];
  }

  // ===========================
  // DELETE - Eliminar grupo y asignaciones
  // ===========================
  static async eliminar(id) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const grupoR = await client.query("SELECT id, evento_id FROM grupos WHERE id = $1", [id]);
      const grupo = grupoR.rows[0];
      if (!grupo) {
        await client.query("ROLLBACK");
        return null;
      }

      await this.assertSorteoEditable(grupo.evento_id, client);
      await client.query("DELETE FROM grupo_equipos WHERE grupo_id = $1", [id]);
      const r = await client.query("DELETE FROM grupos WHERE id = $1 RETURNING *", [id]);
      await client.query("COMMIT");
      return r.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // ===========================
  // ASIGNAR equipo a grupo (validando EVENTO)
  // ===========================
  static async asignarEquipo(grupo_id, equipo_id, orden_sorteo = null) {
    // 1) grupo -> evento
    const g = await pool.query("SELECT evento_id FROM grupos WHERE id=$1", [grupo_id]);
    if (g.rows.length === 0) throw new Error("Grupo no encontrado");
    const evento_id = g.rows[0].evento_id;
    await this.assertEquipoGrupoEditable(evento_id, equipo_id, "No se puede agregar el equipo al grupo");

    // 2) validar que el equipo este asignado al evento via tabla pivote evento_equipos
    const e = await pool.query(
      `SELECT 1
       FROM evento_equipos
       WHERE evento_id = $1 AND equipo_id = $2
       LIMIT 1`,
      [evento_id, equipo_id]
    );
    if (e.rows.length === 0) {
      throw new Error("El equipo no pertenece a la categoria/evento seleccionado.");
    }

    // 3) evitar que el equipo esté en otro grupo del mismo evento
    const ver = await pool.query(
      `SELECT g2.id, g2.nombre_grupo
         FROM grupo_equipos ge
         JOIN grupos g2 ON g2.id = ge.grupo_id
        WHERE ge.equipo_id = $1 AND g2.evento_id = $2`,
      [equipo_id, evento_id]
    );
    if (ver.rows.length > 0) {
      throw new Error(`El equipo ya está asignado a ${ver.rows[0].nombre_grupo}`);
    }

    const r = await pool.query(
      `INSERT INTO grupo_equipos (grupo_id, equipo_id, orden_sorteo)
       VALUES ($1,$2,$3) RETURNING *`,
      [grupo_id, equipo_id, orden_sorteo]
    );
    return r.rows[0];
  }

  static async removerEquipo(grupo_id, equipo_id) {
    const g = await pool.query("SELECT evento_id FROM grupos WHERE id=$1", [grupo_id]);
    if (g.rows.length === 0) throw new Error("Grupo no encontrado");
    await this.assertEquipoGrupoEditable(g.rows[0].evento_id, equipo_id, "No se puede quitar el equipo del grupo");

    const r = await pool.query(
      "DELETE FROM grupo_equipos WHERE grupo_id=$1 AND equipo_id=$2 RETURNING *",
      [grupo_id, equipo_id]
    );
    return r.rows[0];
  }

  // Mueve un equipo directamente a otro grupo del mismo evento en un solo
  // paso (quita de donde estaba, si estaba en alguno, y lo inserta en el
  // destino) -- evita el error "el equipo ya está asignado a Grupo X" que
  // tira asignarEquipo() cuando el equipo no está pendiente sino que ya
  // pertenece a otro grupo del mismo evento.
  static async moverEquipoAGrupo(grupo_destino_id, equipo_id, orden_sorteo = null) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const destinoR = await client.query(
        "SELECT id, evento_id, nombre_grupo FROM grupos WHERE id = $1",
        [grupo_destino_id]
      );
      if (!destinoR.rows.length) throw new Error("Grupo destino no encontrado");
      const { evento_id, nombre_grupo: nombreDestino } = destinoR.rows[0];

      await this.assertEquipoGrupoEditable(evento_id, equipo_id, "No se puede mover el equipo de grupo", client);

      const perteneceR = await client.query(
        `SELECT 1 FROM evento_equipos WHERE evento_id = $1 AND equipo_id = $2 LIMIT 1`,
        [evento_id, equipo_id]
      );
      if (!perteneceR.rows.length) {
        throw new Error("El equipo no pertenece a la categoria/evento seleccionado.");
      }

      const actualR = await client.query(
        `SELECT ge.grupo_id, g2.nombre_grupo
           FROM grupo_equipos ge
           JOIN grupos g2 ON g2.id = ge.grupo_id
          WHERE ge.equipo_id = $1 AND g2.evento_id = $2`,
        [equipo_id, evento_id]
      );
      const grupoActual = actualR.rows[0] || null;

      if (grupoActual && Number(grupoActual.grupo_id) === Number(grupo_destino_id)) {
        await client.query("ROLLBACK");
        throw new Error(`El equipo ya está en ${nombreDestino}`);
      }

      if (grupoActual) {
        await client.query(
          "DELETE FROM grupo_equipos WHERE grupo_id = $1 AND equipo_id = $2",
          [grupoActual.grupo_id, equipo_id]
        );
      }

      const r = await client.query(
        `INSERT INTO grupo_equipos (grupo_id, equipo_id, orden_sorteo)
         VALUES ($1, $2, $3) RETURNING *`,
        [grupo_destino_id, equipo_id, orden_sorteo]
      );

      await client.query("COMMIT");
      return { asignacion: r.rows[0], grupoAnterior: grupoActual };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // ===========================
  // Grupos con equipos (para sorteo) por EVENTO
  // ===========================
  static async obtenerConEquiposPorEvento(evento_id) {
    const q = `
      SELECT g.*,
             COALESCE(
               JSON_AGG(
                 JSON_BUILD_OBJECT(
                   'id', e.id,
                   'nombre', e.nombre,
                   'logo_url', e.logo_url,
                   'cabeza_serie', e.cabeza_serie,
                   'orden_sorteo', ge.orden_sorteo
                 )
                 ORDER BY ge.orden_sorteo NULLS LAST
               ) FILTER (WHERE e.id IS NOT NULL),
               '[]'::json
             ) AS equipos
      FROM grupos g
      LEFT JOIN grupo_equipos ge ON ge.grupo_id = g.id
      LEFT JOIN equipos e ON e.id = ge.equipo_id
      WHERE g.evento_id = $1
      GROUP BY g.id
      ORDER BY g.letra_grupo
    `;
    const r = await pool.query(q, [evento_id]);
    return r.rows;
  }

  // ============================================================
  // (Compatibilidad) métodos por campeonato (si aún los usas)
  // ============================================================
  static async obtenerPorCampeonato(campeonato_id) {
    const q = `
      SELECT g.*, COUNT(ge.equipo_id) as cantidad_equipos
      FROM grupos g
      JOIN eventos ev ON ev.id = g.evento_id
      LEFT JOIN grupo_equipos ge ON g.id = ge.grupo_id
      WHERE ev.campeonato_id = $1
      GROUP BY g.id
      ORDER BY g.letra_grupo
    `;
    const r = await pool.query(q, [campeonato_id]);
    return r.rows;
  }

  static async obtenerConEquiposPorCampeonato(campeonato_id) {
    const q = `
      SELECT g.*,
             COALESCE(
               JSON_AGG(
                 JSON_BUILD_OBJECT(
                   'id', e.id,
                   'nombre', e.nombre,
                   'logo_url', e.logo_url,
                   'cabeza_serie', e.cabeza_serie,
                   'orden_sorteo', ge.orden_sorteo
                 )
                 ORDER BY ge.orden_sorteo NULLS LAST
               ) FILTER (WHERE e.id IS NOT NULL),
               '[]'::json
             ) AS equipos
      FROM grupos g
      JOIN eventos ev ON ev.id = g.evento_id
      LEFT JOIN grupo_equipos ge ON ge.grupo_id = g.id
      LEFT JOIN equipos e ON e.id = ge.equipo_id
      WHERE ev.campeonato_id = $1
      GROUP BY g.id
      ORDER BY g.letra_grupo
    `;
    const r = await pool.query(q, [campeonato_id]);
    return r.rows;
  }
}

module.exports = Grupo;
