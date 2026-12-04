const pool = require("../config/database");

const TIPOS_MOVIMIENTO = new Set(["cargo", "abono"]);
const CONCEPTOS_MOVIMIENTO = new Set([
  "inscripcion",
  "arbitraje",
  "multa",
  "pago",
  "ajuste",
  "otro",
]);
const ESTADOS_MOVIMIENTO = new Set([
  "pendiente",
  "parcial",
  "pagado",
  "vencido",
  "anulado",
]);
const CATEGORIAS_GASTO = new Set([
  "arbitraje",
  "alquiler_cancha",
  "tizado",
  "delegado",
  "transporte",
  "comida",
  "premios",
  "otro",
]);

// Mapeo de rubro de utilidad -> concepto(s) de ingreso y categoria(s) de
// egreso que se cruzan entre si. Ver Finanza.obtenerUtilidadPorRubro().
const RUBROS_UTILIDAD = {
  inscripcion: {
    label: "Inscripción",
    ingreso_conceptos: ["inscripcion"],
    egreso_categorias: ["premios"],
  },
  arbitraje: {
    label: "Arbitraje y cancha",
    ingreso_conceptos: ["arbitraje"],
    egreso_categorias: ["arbitraje", "alquiler_cancha", "tizado"],
  },
  sanciones: {
    label: "Sanciones (tarjetas)",
    ingreso_conceptos: ["multa"],
    egreso_categorias: ["transporte", "comida", "delegado", "otro"],
  },
  otros: {
    label: "Otros",
    ingreso_conceptos: ["pago", "ajuste", "otro"],
    egreso_categorias: [],
  },
};

class Finanza {
  static _esquemaAsegurado = false;

  static async asegurarEsquema(client = pool) {
    if (this._esquemaAsegurado && client === pool) return;

    await client.query(`
      CREATE TABLE IF NOT EXISTS finanzas_movimientos (
        id SERIAL PRIMARY KEY,
        campeonato_id INTEGER NOT NULL REFERENCES campeonatos(id) ON DELETE CASCADE,
        evento_id INTEGER REFERENCES eventos(id) ON DELETE SET NULL,
        equipo_id INTEGER NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
        partido_id INTEGER REFERENCES partidos(id) ON DELETE SET NULL,
        tipo_movimiento VARCHAR(10) NOT NULL CHECK (tipo_movimiento IN ('cargo', 'abono')),
        concepto VARCHAR(20) NOT NULL CHECK (concepto IN ('inscripcion','arbitraje','multa','pago','ajuste','otro')),
        descripcion TEXT,
        monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
        estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','parcial','pagado','vencido','anulado')),
        fecha_movimiento DATE NOT NULL DEFAULT CURRENT_DATE,
        numero_recibo_campeonato INTEGER,
        fecha_vencimiento DATE,
        metodo_pago VARCHAR(30),
        referencia VARCHAR(120),
        origen VARCHAR(20) NOT NULL DEFAULT 'manual',
        origen_clave VARCHAR(120) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query(`
      ALTER TABLE finanzas_movimientos
      ADD COLUMN IF NOT EXISTS numero_recibo_campeonato INTEGER
    `);

    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_finanzas_movimientos_campeonato ON finanzas_movimientos(campeonato_id)`
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_finanzas_movimientos_evento ON finanzas_movimientos(evento_id)`
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_finanzas_movimientos_equipo ON finanzas_movimientos(equipo_id)`
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_finanzas_movimientos_estado ON finanzas_movimientos(estado)`
    );
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_finanzas_movimientos_fecha ON finanzas_movimientos(fecha_movimiento)`
    );
    await client.query(`
      WITH maximos AS (
        SELECT
          campeonato_id,
          COALESCE(MAX(numero_recibo_campeonato), 0)::int AS max_num
        FROM finanzas_movimientos
        WHERE numero_recibo_campeonato IS NOT NULL
        GROUP BY campeonato_id
      ),
      ranked AS (
        SELECT
          fm.id,
          (COALESCE(mx.max_num, 0) + ROW_NUMBER() OVER (
            PARTITION BY fm.campeonato_id
            ORDER BY fm.id
          ))::int AS rn
        FROM finanzas_movimientos fm
        LEFT JOIN maximos mx ON mx.campeonato_id = fm.campeonato_id
        WHERE fm.numero_recibo_campeonato IS NULL
          AND COALESCE(fm.origen, 'manual') = 'manual'
      )
      UPDATE finanzas_movimientos fm
      SET numero_recibo_campeonato = ranked.rn
      FROM ranked
      WHERE fm.id = ranked.id
    `);
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_finanzas_movimientos_num_recibo
      ON finanzas_movimientos(campeonato_id, numero_recibo_campeonato)
      WHERE numero_recibo_campeonato IS NOT NULL
    `);

    if (client === pool) this._esquemaAsegurado = true;
  }

  static async esquemaDocumentosDisponible(client = pool) {
    const { rows } = await client.query(`
      SELECT
        to_regclass('public.documentos_facturacion') IS NOT NULL AS tiene_documentos,
        to_regclass('public.documentos_pagos') IS NOT NULL AS tiene_pagos
    `);
    return Boolean(rows[0]?.tiene_documentos && rows[0]?.tiene_pagos);
  }

  static normalizarTipo(tipo) {
    const valor = String(tipo || "").trim().toLowerCase();
    if (!TIPOS_MOVIMIENTO.has(valor)) {
      throw new Error("tipo_movimiento invalido. Use: cargo o abono");
    }
    return valor;
  }

  static normalizarConcepto(concepto) {
    const valor = String(concepto || "").trim().toLowerCase();
    if (!CONCEPTOS_MOVIMIENTO.has(valor)) {
      throw new Error(
        "concepto invalido. Use: inscripcion, arbitraje, multa, pago, ajuste u otro"
      );
    }
    return valor;
  }

  static normalizarEstado(estado, tipo) {
    if (estado === undefined || estado === null || estado === "") {
      return tipo === "abono" ? "pagado" : "pendiente";
    }
    const valor = String(estado).trim().toLowerCase();
    if (!ESTADOS_MOVIMIENTO.has(valor)) {
      throw new Error(
        "estado invalido. Use: pendiente, parcial, pagado, vencido o anulado"
      );
    }
    return valor;
  }

  // El saldo de un equipo es cargos - abonos (sin anulados): el estado de un
  // cargo no lo descuenta. Un pago registrado como cargo SUMA a la deuda en
  // vez de restarla (caso Banco de Loja, 04-dic-2026), así que se rechazan
  // las combinaciones que solo tienen sentido como abono.
  static validarCoherenciaMovimiento({ tipo, concepto, estado }, { esCreacion = true, tipoAnterior = null } = {}) {
    if (estado === "anulado" || tipo !== "cargo") return;
    const error = (mensaje) => {
      const e = new Error(mensaje);
      e.statusCode = 400;
      return e;
    };
    if (concepto === "pago") {
      throw error(
        "Un pago debe registrarse como Abono: como Cargo aumentaría la deuda del equipo en vez de descontarla."
      );
    }
    // Al editar se permite marcar «pagado» un cargo ya existente (orden
    // administrativo), pero no crear uno así ni convertir un abono en cargo
    // pagado: en ambos casos el saldo no bajaría.
    if (estado === "pagado" && (esCreacion || tipoAnterior !== "cargo")) {
      throw error(
        "Un cargo marcado «pagado» no descuenta la deuda. Para registrar lo que el equipo pagó use Tipo Abono."
      );
    }
  }

  static parseNumeroPositivo(valor, campo) {
    const num = Number.parseFloat(valor);
    if (!Number.isFinite(num) || num <= 0) {
      throw new Error(`${campo} debe ser un numero mayor que cero`);
    }
    return Number(num.toFixed(2));
  }

  static parseEntero(valor, campo) {
    const num = Number.parseInt(valor, 10);
    if (!Number.isFinite(num) || num <= 0) {
      throw new Error(`${campo} invalido`);
    }
    return num;
  }

  static parseFecha(valor, campo) {
    if (!valor) return null;
    const s = String(valor).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      throw new Error(`${campo} debe tener formato YYYY-MM-DD`);
    }
    return s;
  }

  static async resolverCampeonatoIdPorEquipo(equipo_id, client = pool) {
    const r = await client.query(
      "SELECT campeonato_id FROM equipos WHERE id = $1 LIMIT 1",
      [equipo_id]
    );
    if (!r.rows.length) throw new Error("Equipo no encontrado");
    return Number(r.rows[0].campeonato_id);
  }

  static async obtenerCampeonatosConCostoInscripcion(client = pool) {
    const r = await client.query(`
      SELECT DISTINCT campeonato_id
      FROM eventos
      WHERE COALESCE(costo_inscripcion, 0) > 0
    `);
    return r.rows
      .map((row) => Number.parseInt(row.campeonato_id, 10))
      .filter((id) => Number.isFinite(id) && id > 0);
  }

  static async sincronizarCargosInscripcionCampeonato(campeonato_id, client = pool) {
    const campeonatoId = this.parseEntero(campeonato_id, "campeonato_id");

    const eventosR = await client.query(
      `
        SELECT id, COALESCE(costo_inscripcion, 0)::numeric(12,2) AS costo_inscripcion
        FROM eventos
        WHERE campeonato_id = $1
      `,
      [campeonatoId]
    );

    const clavesVigentes = [];

    for (const ev of eventosR.rows) {
      const eventoId = Number.parseInt(ev.id, 10);
      const costo = Number.parseFloat(ev.costo_inscripcion || 0);
      if (!Number.isFinite(eventoId) || eventoId <= 0) continue;
      if (!Number.isFinite(costo) || costo <= 0) continue;

      let equiposR;
      try {
        equiposR = await client.query(
          `
            SELECT DISTINCT x.equipo_id
            FROM (
              SELECT ee.equipo_id
              FROM evento_equipos ee
              WHERE ee.evento_id = $1
              UNION
              SELECT p.equipo_local_id AS equipo_id
              FROM partidos p
              WHERE p.evento_id = $1
              UNION
              SELECT p.equipo_visitante_id AS equipo_id
              FROM partidos p
              WHERE p.evento_id = $1
            ) x
            JOIN equipos e ON e.id = x.equipo_id
            WHERE x.equipo_id IS NOT NULL
              AND e.campeonato_id = $2
          `,
          [eventoId, campeonatoId]
        );
      } catch (error) {
        const msg = String(error?.message || "").toLowerCase();
        if (!msg.includes("evento_equipos")) throw error;
        equiposR = await client.query(
          `
            SELECT DISTINCT x.equipo_id
            FROM (
              SELECT p.equipo_local_id AS equipo_id
              FROM partidos p
              WHERE p.evento_id = $1
              UNION
              SELECT p.equipo_visitante_id AS equipo_id
              FROM partidos p
              WHERE p.evento_id = $1
            ) x
            JOIN equipos e ON e.id = x.equipo_id
            WHERE x.equipo_id IS NOT NULL
              AND e.campeonato_id = $2
          `,
          [eventoId, campeonatoId]
        );
      }

      for (const eq of equiposR.rows) {
        const equipoId = Number.parseInt(eq.equipo_id, 10);
        if (!Number.isFinite(equipoId) || equipoId <= 0) continue;
        const origenClave = `inscripcion:evento:${eventoId}:equipo:${equipoId}`;
        clavesVigentes.push(origenClave);

        await client.query(
          `
            INSERT INTO finanzas_movimientos (
              campeonato_id,
              evento_id,
              equipo_id,
              tipo_movimiento,
              concepto,
              descripcion,
              monto,
              estado,
              fecha_movimiento,
              referencia,
              origen,
              origen_clave
            )
            VALUES (
              $1, $2, $3, 'cargo', 'inscripcion',
              'Cargo inscripción de categoría',
              $4, 'pendiente', (CURRENT_TIMESTAMP AT TIME ZONE 'America/Guayaquil')::date,
              $5, 'sistema', $6
            )
            ON CONFLICT (origen_clave)
            DO UPDATE SET
              campeonato_id = EXCLUDED.campeonato_id,
              evento_id = EXCLUDED.evento_id,
              equipo_id = EXCLUDED.equipo_id,
              tipo_movimiento = EXCLUDED.tipo_movimiento,
              concepto = EXCLUDED.concepto,
              descripcion = EXCLUDED.descripcion,
              monto = EXCLUDED.monto,
              fecha_movimiento = EXCLUDED.fecha_movimiento,
              referencia = EXCLUDED.referencia,
              origen = EXCLUDED.origen,
              updated_at = CURRENT_TIMESTAMP
          `,
          [
            campeonatoId,
            eventoId,
            equipoId,
            Number(costo.toFixed(2)),
            `INSCRIPCION-E${eventoId}-EQ${equipoId}`,
            origenClave,
          ]
        );
      }
    }

    if (clavesVigentes.length) {
      await client.query(
        `
          DELETE FROM finanzas_movimientos fm
          WHERE fm.campeonato_id = $1
            AND fm.origen = 'sistema'
            AND fm.tipo_movimiento = 'cargo'
            AND fm.concepto = 'inscripcion'
            AND fm.origen_clave LIKE 'inscripcion:evento:%'
            AND NOT (fm.origen_clave = ANY($2::text[]))
        `,
        [campeonatoId, clavesVigentes]
      );
    } else {
      await client.query(
        `
          DELETE FROM finanzas_movimientos fm
          WHERE fm.campeonato_id = $1
            AND fm.origen = 'sistema'
            AND fm.tipo_movimiento = 'cargo'
            AND fm.concepto = 'inscripcion'
            AND fm.origen_clave LIKE 'inscripcion:evento:%'
        `,
        [campeonatoId]
      );
    }
  }

  static async sincronizarCargosInscripcion(filtros = {}, client = pool) {
    const campeonatos = new Set();

    if (filtros.campeonato_id) {
      campeonatos.add(this.parseEntero(filtros.campeonato_id, "campeonato_id"));
    }
    if (Array.isArray(filtros.campeonato_ids) && filtros.campeonato_ids.length) {
      filtros.campeonato_ids.forEach((id) => {
        campeonatos.add(this.parseEntero(id, "campeonato_id"));
      });
    }

    if (filtros.equipo_id) {
      const equipoId = this.parseEntero(filtros.equipo_id, "equipo_id");
      const campeonatoId = await this.resolverCampeonatoIdPorEquipo(equipoId, client);
      campeonatos.add(campeonatoId);
    }

    if (campeonatos.size === 0) {
      const ids = await this.obtenerCampeonatosConCostoInscripcion(client);
      ids.forEach((id) => campeonatos.add(id));
    }

    for (const campeonatoId of campeonatos) {
      await this.sincronizarCargosInscripcionCampeonato(campeonatoId, client);
    }
  }

  // Categorías del campeonato en las que participa un equipo: inscrito en
  // evento_equipos o con partidos en la categoría.
  static async obtenerCategoriasEquipo(equipoId, campeonatoId, client = pool) {
    const r = await client.query(
      `
        SELECT DISTINCT ev.id, ev.nombre
        FROM eventos ev
        WHERE ev.campeonato_id = $2
          AND (
            EXISTS (SELECT 1 FROM evento_equipos ee WHERE ee.evento_id = ev.id AND ee.equipo_id = $1)
            OR EXISTS (
              SELECT 1 FROM partidos p
              WHERE p.evento_id = ev.id AND (p.equipo_local_id = $1 OR p.equipo_visitante_id = $1)
            )
          )
        ORDER BY ev.nombre
      `,
      [equipoId, campeonatoId]
    );
    return r.rows.map((row) => ({ id: Number(row.id), nombre: row.nombre }));
  }

  // Movimientos manuales: la categoría debe ser una en la que el equipo
  // participa (evita registrar a un equipo del Femenino con la Abierta por
  // tener un nombre parecido o por quedar elegida la categoría anterior).
  // Sin categoría y con una sola categoría posible, se asigna esa.
  static async resolverCategoriaMovimiento(equipoId, campeonatoId, eventoId, client = pool) {
    const categorias = await this.obtenerCategoriasEquipo(equipoId, campeonatoId, client);
    if (!eventoId) {
      return categorias.length === 1 ? categorias[0].id : null;
    }
    if (!categorias.length || categorias.some((c) => c.id === Number(eventoId))) {
      return eventoId;
    }
    const [eqR, evR] = await Promise.all([
      client.query("SELECT nombre FROM equipos WHERE id = $1", [equipoId]),
      client.query("SELECT nombre FROM eventos WHERE id = $1", [eventoId]),
    ]);
    const equipo = eqR.rows[0]?.nombre || `Equipo ${equipoId}`;
    const evento = evR.rows[0]?.nombre || `categoría ${eventoId}`;
    throw new Error(
      `El equipo «${equipo}» no pertenece a la categoría «${evento}». Está en: ${categorias.map((c) => c.nombre).join(", ")}.`
    );
  }

  static async crearMovimiento(data = {}, client = pool) {
    await this.asegurarEsquema(client);

    const equipo_id = this.parseEntero(data.equipo_id, "equipo_id");
    const tipo_movimiento = this.normalizarTipo(data.tipo_movimiento);
    const concepto = this.normalizarConcepto(data.concepto);
    const monto = this.parseNumeroPositivo(data.monto, "monto");

    const campeonato_id = data.campeonato_id
      ? this.parseEntero(data.campeonato_id, "campeonato_id")
      : await this.resolverCampeonatoIdPorEquipo(equipo_id, client);

    let evento_id =
      data.evento_id === undefined || data.evento_id === null || data.evento_id === ""
        ? null
        : this.parseEntero(data.evento_id, "evento_id");
    // Solo movimientos manuales: los de planilla y sistema ya traen la
    // categoría del partido o de la inscripción.
    const origenMovimiento = ((data.origen || "manual").toString().trim() || "manual").toLowerCase();
    if (origenMovimiento === "manual" && Number.isFinite(campeonato_id)) {
      evento_id = await this.resolverCategoriaMovimiento(equipo_id, campeonato_id, evento_id, client);
    }
    const partido_id =
      data.partido_id === undefined || data.partido_id === null || data.partido_id === ""
        ? null
        : this.parseEntero(data.partido_id, "partido_id");

    const estado = this.normalizarEstado(data.estado, tipo_movimiento);
    this.validarCoherenciaMovimiento({ tipo: tipo_movimiento, concepto, estado }, { esCreacion: true });
    const fecha_movimiento = this.parseFecha(data.fecha_movimiento, "fecha_movimiento");
    const fecha_vencimiento = this.parseFecha(data.fecha_vencimiento, "fecha_vencimiento");
    const descripcion = (data.descripcion || "").toString().trim() || null;
    const metodo_pago = (data.metodo_pago || "").toString().trim() || null;
    const referencia = (data.referencia || "").toString().trim() || null;
    const origen = ((data.origen || "manual").toString().trim() || "manual").slice(0, 20);
    const origen_clave = (data.origen_clave || "").toString().trim() || null;
    const generarRecibo = origen === "manual" || data.generar_recibo === true;

    if (evento_id) {
      const ev = await client.query(
        "SELECT id FROM eventos WHERE id = $1 AND campeonato_id = $2 LIMIT 1",
        [evento_id, campeonato_id]
      );
      if (!ev.rows.length) {
        throw new Error("evento_id no pertenece al campeonato indicado");
      }
    }

    const q = `
      WITH next_num AS (
        SELECT COALESCE(MAX(numero_recibo_campeonato), 0) + 1 AS next_num
        FROM finanzas_movimientos
        WHERE campeonato_id = $1
          AND numero_recibo_campeonato IS NOT NULL
      )
      INSERT INTO finanzas_movimientos (
        campeonato_id,
        evento_id,
        equipo_id,
        partido_id,
        tipo_movimiento,
        concepto,
        descripcion,
        monto,
        estado,
        fecha_movimiento,
        numero_recibo_campeonato,
        fecha_vencimiento,
        metodo_pago,
        referencia,
        origen,
        origen_clave
      )
      SELECT
        $1,$2,$3,$4,$5,$6,$7,$8,$9,
        COALESCE($10::date, CURRENT_DATE),
        CASE WHEN $16::boolean THEN next_num.next_num ELSE NULL END,
        $11,$12,$13,$14,$15
      FROM next_num
      RETURNING *
    `;
    const values = [
      campeonato_id,
      evento_id,
      equipo_id,
      partido_id,
      tipo_movimiento,
      concepto,
      descripcion,
      monto,
      estado,
      fecha_movimiento,
      fecha_vencimiento,
      metodo_pago,
      referencia,
      origen,
      origen_clave,
      generarRecibo,
    ];

    const r = await client.query(q, values);
    return r.rows[0];
  }

  static async obtenerMovimientoPorId(id, client = pool) {
    const movimientoId = this.parseEntero(id, "movimiento_id");
    const r = await client.query(
      `SELECT * FROM finanzas_movimientos WHERE id = $1 LIMIT 1`,
      [movimientoId]
    );
    if (!r.rows.length) throw new Error("Movimiento no encontrado");
    return r.rows[0];
  }

  static async actualizarMovimiento(id, data = {}, client = pool) {
    await this.asegurarEsquema(client);
    const movimientoId = this.parseEntero(id, "movimiento_id");

    const actual = await this.obtenerMovimientoPorId(movimientoId, client);

    const tipo_movimiento = this.normalizarTipo(
      data.tipo_movimiento ?? actual.tipo_movimiento
    );
    const concepto = this.normalizarConcepto(data.concepto ?? actual.concepto);
    const monto = this.parseNumeroPositivo(data.monto ?? actual.monto, "monto");
    const estado = this.normalizarEstado(
      data.estado === undefined ? actual.estado : data.estado,
      tipo_movimiento
    );
    this.validarCoherenciaMovimiento(
      { tipo: tipo_movimiento, concepto, estado },
      { esCreacion: false, tipoAnterior: actual.tipo_movimiento }
    );
    const fecha_movimiento =
      data.fecha_movimiento === undefined
        ? actual.fecha_movimiento
        : this.parseFecha(data.fecha_movimiento, "fecha_movimiento") || actual.fecha_movimiento;
    const fecha_vencimiento =
      data.fecha_vencimiento === undefined
        ? actual.fecha_vencimiento
        : this.parseFecha(data.fecha_vencimiento, "fecha_vencimiento");
    const descripcion =
      data.descripcion === undefined
        ? actual.descripcion
        : (data.descripcion || "").toString().trim() || null;
    const metodo_pago =
      data.metodo_pago === undefined
        ? actual.metodo_pago
        : (data.metodo_pago || "").toString().trim() || null;
    const referencia =
      data.referencia === undefined
        ? actual.referencia
        : (data.referencia || "").toString().trim() || null;
    const evento_id =
      data.evento_id === undefined
        ? actual.evento_id
        : data.evento_id === null || data.evento_id === ""
        ? null
        : this.parseEntero(data.evento_id, "evento_id");

    // Al cambiar la categoría de un movimiento, debe ser una del equipo. No
    // se valida si no cambia, para poder anular o editar movimientos viejos.
    if (
      evento_id &&
      Number(evento_id) !== Number(actual.evento_id || 0) &&
      String(actual.origen || "manual").toLowerCase() === "manual"
    ) {
      await this.resolverCategoriaMovimiento(actual.equipo_id, actual.campeonato_id, evento_id, client);
    }

    if (evento_id) {
      const ev = await client.query(
        "SELECT id FROM eventos WHERE id = $1 AND campeonato_id = $2 LIMIT 1",
        [evento_id, actual.campeonato_id]
      );
      if (!ev.rows.length) {
        throw new Error("evento_id no pertenece al campeonato indicado");
      }
    }

    const r = await client.query(
      `UPDATE finanzas_movimientos
          SET tipo_movimiento   = $1,
              concepto          = $2,
              monto             = $3,
              estado            = $4,
              fecha_movimiento  = COALESCE($5::date, fecha_movimiento),
              fecha_vencimiento = $6,
              descripcion       = $7,
              metodo_pago       = $8,
              referencia        = $9,
              evento_id         = $10,
              updated_at        = CURRENT_TIMESTAMP
        WHERE id = $11
        RETURNING *`,
      [
        tipo_movimiento,
        concepto,
        monto,
        estado,
        fecha_movimiento,
        fecha_vencimiento,
        descripcion,
        metodo_pago,
        referencia,
        evento_id,
        movimientoId,
      ]
    );
    if (!r.rows.length) throw new Error("Movimiento no encontrado");
    return r.rows[0];
  }

  // Nota: se implementa como anulación (estado='anulado'), no como DELETE físico.
  // Todas las consultas de saldos/morosidad/resumen ya excluyen estado='anulado'
  // (WHERE ... AND estado <> 'anulado'), asi que un movimiento anulado deja de
  // contar de inmediato sin perder el rastro de auditoria ni romper la
  // numeracion de recibos ya emitidos.
  static async anularMovimiento(id, client = pool) {
    await this.asegurarEsquema(client);
    const movimientoId = this.parseEntero(id, "movimiento_id");
    const r = await client.query(
      `UPDATE finanzas_movimientos
          SET estado = 'anulado',
              updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *`,
      [movimientoId]
    );
    if (!r.rows.length) throw new Error("Movimiento no encontrado");
    return r.rows[0];
  }

  static async listarMovimientos(filtros = {}) {
    await this.asegurarEsquema();
    await this.sincronizarCargosInscripcion(filtros, pool);
    const incluirDocumento = await this.esquemaDocumentosDisponible();
    const selectDocumento = incluirDocumento
      ? `
             df.id AS documento_id,
             df.numero_completo AS documento_numero,
             df.tipo AS documento_tipo,
             df.estado AS documento_estado`
      : `
             NULL::integer AS documento_id,
             NULL::text AS documento_numero,
             NULL::text AS documento_tipo,
             NULL::text AS documento_estado`;
    const joinDocumento = incluirDocumento
      ? `
      LEFT JOIN LATERAL (
        SELECT dp2.documento_id
        FROM documentos_pagos dp2
        WHERE dp2.movimiento_id = fm.id
        ORDER BY dp2.id DESC
        LIMIT 1
      ) dpx ON true
      LEFT JOIN documentos_facturacion df ON df.id = dpx.documento_id`
      : "";

    const where = [];
    const values = [];
    let i = 1;

    const addEq = (campo, valor) => {
      if (valor === undefined || valor === null || valor === "") return;
      where.push(`fm.${campo} = $${i++}`);
      values.push(valor);
    };

    if (filtros.campeonato_id) {
      addEq("campeonato_id", this.parseEntero(filtros.campeonato_id, "campeonato_id"));
    }
    if (Array.isArray(filtros.campeonato_ids) && filtros.campeonato_ids.length) {
      const ids = filtros.campeonato_ids
        .map((x) => this.parseEntero(x, "campeonato_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        where.push(`fm.campeonato_id = ANY($${i++}::int[])`);
        values.push(ids);
      }
    }
    if (filtros.evento_id) {
      addEq("evento_id", this.parseEntero(filtros.evento_id, "evento_id"));
    }
    if (filtros.equipo_id) {
      addEq("equipo_id", this.parseEntero(filtros.equipo_id, "equipo_id"));
    }
    if (Array.isArray(filtros.equipo_ids) && filtros.equipo_ids.length) {
      const ids = filtros.equipo_ids
        .map((x) => this.parseEntero(x, "equipo_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        where.push(`fm.equipo_id = ANY($${i++}::int[])`);
        values.push(ids);
      }
    }
    addEq("tipo_movimiento", filtros.tipo_movimiento);
    addEq("concepto", filtros.concepto);
    addEq("estado", filtros.estado);

    if (filtros.desde) {
      where.push(`fm.fecha_movimiento >= $${i++}`);
      values.push(this.parseFecha(filtros.desde, "desde"));
    }
    if (filtros.hasta) {
      where.push(`fm.fecha_movimiento <= $${i++}`);
      values.push(this.parseFecha(filtros.hasta, "hasta"));
    }

    const incluirSistema =
      String(filtros.incluir_sistema || "").trim().toLowerCase() === "true";
    if (!incluirSistema) {
      where.push(`fm.origen <> 'sistema'`);
    }

    const limitRaw = Number.parseInt(filtros.limit ?? filtros.limite ?? 200, 10);
    const limit = Number.isFinite(limitRaw)
      ? Math.max(1, Math.min(1000, limitRaw))
      : 200;

    const q = `
      SELECT fm.*,
             e.nombre AS equipo_nombre,
             c.nombre AS campeonato_nombre,
             ev.nombre AS evento_nombre,
             ${selectDocumento}
      FROM finanzas_movimientos fm
      JOIN equipos e ON e.id = fm.equipo_id
      JOIN campeonatos c ON c.id = fm.campeonato_id
      LEFT JOIN eventos ev ON ev.id = fm.evento_id
      ${joinDocumento}
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY fm.fecha_movimiento DESC, fm.id DESC
      LIMIT ${limit}
    `;

    const r = await pool.query(q, values);
    return r.rows;
  }

  static async obtenerEstadoCuentaEquipo(equipo_id, filtros = {}) {
    await this.asegurarEsquema();
    const incluirDocumento = await this.esquemaDocumentosDisponible();
    const selectDocumento = incluirDocumento
      ? `
             df.id AS documento_id,
             df.numero_completo AS documento_numero,
             df.tipo AS documento_tipo,
             df.estado AS documento_estado`
      : `
             NULL::integer AS documento_id,
             NULL::text AS documento_numero,
             NULL::text AS documento_tipo,
             NULL::text AS documento_estado`;
    const joinDocumento = incluirDocumento
      ? `
      LEFT JOIN LATERAL (
        SELECT dp2.documento_id
        FROM documentos_pagos dp2
        WHERE dp2.movimiento_id = fm.id
        ORDER BY dp2.id DESC
        LIMIT 1
      ) dpx ON true
      LEFT JOIN documentos_facturacion df ON df.id = dpx.documento_id`
      : "";

    const eqId = this.parseEntero(equipo_id, "equipo_id");
    const eqR = await pool.query(
      `
      SELECT e.id, e.nombre, e.campeonato_id, c.nombre AS campeonato_nombre
      FROM equipos e
      JOIN campeonatos c ON c.id = e.campeonato_id
      WHERE e.id = $1
      LIMIT 1
    `,
      [eqId]
    );
    if (!eqR.rows.length) throw new Error("Equipo no encontrado");

    await this.sincronizarCargosInscripcion(
      {
        campeonato_id: filtros.campeonato_id || eqR.rows[0].campeonato_id,
        equipo_id: eqId,
      },
      pool
    );

    const where = ["equipo_id = $1"];
    const whereFm = ["fm.equipo_id = $1"];
    const values = [eqId];
    let i = 2;

    if (filtros.campeonato_id) {
      where.push(`campeonato_id = $${i++}`);
      whereFm.push(`fm.campeonato_id = $${i - 1}`);
      values.push(this.parseEntero(filtros.campeonato_id, "campeonato_id"));
    }
    if (filtros.evento_id) {
      where.push(`evento_id = $${i++}`);
      whereFm.push(`fm.evento_id = $${i - 1}`);
      values.push(this.parseEntero(filtros.evento_id, "evento_id"));
    }

    const whereSql = `WHERE ${where.join(" AND ")}`;

    const resumenQ = `
      SELECT
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS total_cargos,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS total_abonos,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND concepto = 'inscripcion' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS cargos_inscripcion,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' AND concepto = 'inscripcion' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS abonos_inscripcion,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND concepto = 'arbitraje' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS cargos_arbitraje,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' AND concepto = 'arbitraje' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS abonos_arbitraje,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND concepto = 'multa' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS cargos_multa,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' AND concepto = 'multa' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS abonos_multa,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND estado IN ('pendiente','parcial','vencido') THEN monto ELSE 0 END), 0)::numeric(12,2) AS cargos_pendientes,
        COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' AND estado IN ('pendiente','parcial','vencido') AND fecha_vencimiento IS NOT NULL AND fecha_vencimiento < CURRENT_DATE THEN monto ELSE 0 END), 0)::numeric(12,2) AS cargos_vencidos
      FROM finanzas_movimientos
      ${whereSql}
    `;
    const resumenR = await pool.query(resumenQ, values);
    const resumenRaw = resumenR.rows[0] || {};

    const movimientosQ = `
      SELECT fm.*,
             ev.nombre AS evento_nombre,
             ${selectDocumento}
      FROM finanzas_movimientos fm
      LEFT JOIN eventos ev ON ev.id = fm.evento_id
      ${joinDocumento}
      WHERE ${whereFm.join(" AND ")}
      ORDER BY fm.fecha_movimiento DESC, fm.id DESC
      LIMIT 250
    `;
    const movimientosR = await pool.query(movimientosQ, values);

    const totalCargos = Number(resumenRaw.total_cargos || 0);
    const totalAbonos = Number(resumenRaw.total_abonos || 0);
    const saldo = Number((totalCargos - totalAbonos).toFixed(2));
    const cargosInscripcion = Number(resumenRaw.cargos_inscripcion || 0);
    const abonosInscripcion = Number(resumenRaw.abonos_inscripcion || 0);
    const saldoInscripcion = Number((cargosInscripcion - abonosInscripcion).toFixed(2));
    const cargosArbitraje = Number(resumenRaw.cargos_arbitraje || 0);
    const abonosArbitraje = Number(resumenRaw.abonos_arbitraje || 0);
    const saldoArbitraje = Number((cargosArbitraje - abonosArbitraje).toFixed(2));
    const cargosMulta = Number(resumenRaw.cargos_multa || 0);
    const abonosMulta = Number(resumenRaw.abonos_multa || 0);
    const saldoMulta = Number((cargosMulta - abonosMulta).toFixed(2));

    return {
      equipo: eqR.rows[0],
      resumen: {
        total_cargos: totalCargos,
        total_abonos: totalAbonos,
        saldo,
        cargos_inscripcion: cargosInscripcion,
        abonos_inscripcion: abonosInscripcion,
        saldo_inscripcion: saldoInscripcion,
        cargos_arbitraje: cargosArbitraje,
        abonos_arbitraje: abonosArbitraje,
        saldo_arbitraje: saldoArbitraje,
        cargos_multa: cargosMulta,
        abonos_multa: abonosMulta,
        saldo_multa: saldoMulta,
        cargos_pendientes: Number(resumenRaw.cargos_pendientes || 0),
        cargos_vencidos: Number(resumenRaw.cargos_vencidos || 0),
        estado: saldo > 0 ? "deudor" : "al_dia",
      },
      movimientos: movimientosR.rows,
    };
  }

  static async obtenerMorosidad(filtros = {}) {
    await this.asegurarEsquema();
    await this.sincronizarCargosInscripcion(filtros, pool);

    const where = [];
    const values = [];
    let i = 1;

    if (filtros.campeonato_id) {
      where.push(`fm.campeonato_id = $${i++}`);
      values.push(this.parseEntero(filtros.campeonato_id, "campeonato_id"));
    }
    if (Array.isArray(filtros.campeonato_ids) && filtros.campeonato_ids.length) {
      const ids = filtros.campeonato_ids
        .map((x) => this.parseEntero(x, "campeonato_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        where.push(`fm.campeonato_id = ANY($${i++}::int[])`);
        values.push(ids);
      }
    }
    if (filtros.evento_id) {
      where.push(`fm.evento_id = $${i++}`);
      values.push(this.parseEntero(filtros.evento_id, "evento_id"));
    }
    if (filtros.equipo_id) {
      where.push(`fm.equipo_id = $${i++}`);
      values.push(this.parseEntero(filtros.equipo_id, "equipo_id"));
    }
    if (Array.isArray(filtros.equipo_ids) && filtros.equipo_ids.length) {
      const ids = filtros.equipo_ids
        .map((x) => this.parseEntero(x, "equipo_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        where.push(`fm.equipo_id = ANY($${i++}::int[])`);
        values.push(ids);
      }
    }

    const baseWhere = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const incluirSaldados =
      String(filtros.incluir_saldados || "").toLowerCase() === "true";

    const q = `
      SELECT
        e.id AS equipo_id,
        e.nombre AS equipo_nombre,
        c.id AS campeonato_id,
        c.nombre AS campeonato_nombre,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS total_cargos,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS total_abonos,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.estado IN ('pendiente','parcial','vencido') AND fm.fecha_vencimiento IS NOT NULL AND fm.fecha_vencimiento < CURRENT_DATE THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS saldo_vencido
      FROM finanzas_movimientos fm
      JOIN equipos e ON e.id = fm.equipo_id
      JOIN campeonatos c ON c.id = fm.campeonato_id
      ${baseWhere}
      GROUP BY e.id, e.nombre, c.id, c.nombre
      ORDER BY (COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)
        - COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)) DESC,
        e.nombre ASC
    `;
    const r = await pool.query(q, values);

    const filas = r.rows.map((row) => {
      const total_cargos = Number(row.total_cargos || 0);
      const total_abonos = Number(row.total_abonos || 0);
      const saldo = Number((total_cargos - total_abonos).toFixed(2));
      const saldo_vencido = Number(row.saldo_vencido || 0);
      return {
        ...row,
        total_cargos,
        total_abonos,
        saldo,
        saldo_vencido,
        estado_morosidad: saldo > 0 ? "moroso" : "al_dia",
      };
    });

    return incluirSaldados ? filas : filas.filter((f) => f.saldo > 0);
  }

  static async obtenerResumenPorEquipo(filtros = {}) {
    await this.asegurarEsquema();
    await this.sincronizarCargosInscripcion(filtros, pool);

    const where = [];
    const values = [];
    let i = 1;

    if (filtros.campeonato_id) {
      where.push(`fm.campeonato_id = $${i++}`);
      values.push(this.parseEntero(filtros.campeonato_id, "campeonato_id"));
    }
    if (Array.isArray(filtros.campeonato_ids) && filtros.campeonato_ids.length) {
      const ids = filtros.campeonato_ids
        .map((x) => this.parseEntero(x, "campeonato_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        where.push(`fm.campeonato_id = ANY($${i++}::int[])`);
        values.push(ids);
      }
    }
    if (filtros.evento_id) {
      where.push(`fm.evento_id = $${i++}`);
      values.push(this.parseEntero(filtros.evento_id, "evento_id"));
    }
    if (filtros.equipo_id) {
      where.push(`fm.equipo_id = $${i++}`);
      values.push(this.parseEntero(filtros.equipo_id, "equipo_id"));
    }

    const baseWhere = where.length ? `WHERE ${where.join(" AND ")}` : "";

    // Las tarjetas amarillas/rojas viven bajo concepto = 'multa'; se distinguen
    // por origen_clave (cargos/abonos generados desde planilla, ver
    // Partido.sincronizarFinanzasPlanilla) o, en su defecto, por texto en
    // descripcion (multas cargadas manualmente).
    const esTA = `(fm.origen_clave LIKE '%:ta:%' OR fm.descripcion ILIKE '%amarilla%')`;
    const esTR = `(fm.origen_clave LIKE '%:tr:%' OR fm.descripcion ILIKE '%roja%')`;

    const q = `
      SELECT
        e.id AS equipo_id,
        e.nombre AS equipo_nombre,
        c.id AS campeonato_id,
        c.nombre AS campeonato_nombre,
        evt.id AS evento_id,
        evt.nombre AS evento_nombre,
        (
          evt.id IS NULL
          OR EXISTS (SELECT 1 FROM evento_equipos ee WHERE ee.evento_id = evt.id AND ee.equipo_id = e.id)
          OR EXISTS (
            SELECT 1 FROM partidos px
            WHERE px.evento_id = evt.id AND (px.equipo_local_id = e.id OR px.equipo_visitante_id = e.id)
          )
        ) AS equipo_en_categoria,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.concepto = 'inscripcion' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos_inscripcion,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.concepto = 'inscripcion' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS abonos_inscripcion,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.concepto = 'arbitraje' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos_arbitraje,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.concepto = 'arbitraje' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS abonos_arbitraje,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.concepto = 'multa' AND ${esTA} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos_ta,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.concepto = 'multa' AND ${esTA} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS abonos_ta,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.concepto = 'multa' AND ${esTR} AND NOT ${esTA} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos_tr,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.concepto = 'multa' AND ${esTR} AND NOT ${esTA} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS abonos_tr,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.concepto = 'multa' AND NOT ${esTA} AND NOT ${esTR} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos_otras,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.concepto = 'multa' AND NOT ${esTA} AND NOT ${esTR} AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS abonos_otras,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS total_cargos,
        COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' AND fm.estado <> 'anulado' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS total_abonos
      FROM finanzas_movimientos fm
      JOIN equipos e ON e.id = fm.equipo_id
      JOIN campeonatos c ON c.id = fm.campeonato_id
      LEFT JOIN eventos evt ON evt.id = fm.evento_id
      ${baseWhere}
      GROUP BY e.id, e.nombre, c.id, c.nombre, evt.id, evt.nombre
      ORDER BY e.nombre ASC, evt.nombre ASC NULLS LAST
    `;
    const r = await pool.query(q, values);

    const estadoRubro = (cargos, abonos) => {
      const saldo = Number((cargos - abonos).toFixed(2));
      if (cargos <= 0) return { saldo, estado: "sin_cargo" };
      if (saldo <= 0) return { saldo, estado: "pagado" };
      if (abonos > 0) return { saldo, estado: "abonado" };
      return { saldo, estado: "pendiente" };
    };

    return r.rows.map((row) => {
      const cargosInscripcion = Number(row.cargos_inscripcion || 0);
      const abonosInscripcion = Number(row.abonos_inscripcion || 0);
      const cargosArbitraje = Number(row.cargos_arbitraje || 0);
      const abonosArbitraje = Number(row.abonos_arbitraje || 0);
      const cargosTa = Number(row.cargos_ta || 0);
      const abonosTa = Number(row.abonos_ta || 0);
      const cargosTr = Number(row.cargos_tr || 0);
      const abonosTr = Number(row.abonos_tr || 0);
      const cargosOtras = Number(row.cargos_otras || 0);
      const abonosOtras = Number(row.abonos_otras || 0);
      const totalCargos = Number(row.total_cargos || 0);
      const totalAbonos = Number(row.total_abonos || 0);
      const totalSaldo = Number((totalCargos - totalAbonos).toFixed(2));

      const inscripcion = estadoRubro(cargosInscripcion, abonosInscripcion);
      const arbitraje = estadoRubro(cargosArbitraje, abonosArbitraje);
      const tarjetasAmarillas = estadoRubro(cargosTa, abonosTa);
      const tarjetasRojas = estadoRubro(cargosTr, abonosTr);
      const multasOtras = estadoRubro(cargosOtras, abonosOtras);

      return {
        equipo_id: row.equipo_id,
        equipo_nombre: row.equipo_nombre,
        // Una fila por equipo y categoría: un movimiento registrado con una
        // categoría que no es la del equipo queda a la vista.
        evento_id: row.evento_id ? Number(row.evento_id) : null,
        evento_nombre: row.evento_nombre || null,
        equipo_en_categoria: row.equipo_en_categoria !== false,
        campeonato_id: row.campeonato_id,
        campeonato_nombre: row.campeonato_nombre,
        inscripcion: {
          cargos: cargosInscripcion,
          abonos: abonosInscripcion,
          saldo: inscripcion.saldo,
          estado: inscripcion.estado,
        },
        arbitraje: {
          cargos: cargosArbitraje,
          abonos: abonosArbitraje,
          saldo: arbitraje.saldo,
          estado: arbitraje.estado,
        },
        tarjetas_amarillas: {
          cargos: cargosTa,
          abonos: abonosTa,
          saldo: tarjetasAmarillas.saldo,
          estado: tarjetasAmarillas.estado,
        },
        tarjetas_rojas: {
          cargos: cargosTr,
          abonos: abonosTr,
          saldo: tarjetasRojas.saldo,
          estado: tarjetasRojas.estado,
        },
        multas_otras: {
          cargos: cargosOtras,
          abonos: abonosOtras,
          saldo: multasOtras.saldo,
          estado: multasOtras.estado,
        },
        total: {
          cargos: totalCargos,
          abonos: totalAbonos,
          saldo: totalSaldo,
          estado: totalSaldo > 0 ? "deudor" : "al_dia",
        },
      };
    });
  }

  // Cruza ingresos (finanzas_movimientos, lo efectivamente COBRADO, no lo
  // pendiente) contra egresos (gastos_operativos) por rubro de negocio,
  // usando el mapeo RUBROS_UTILIDAD: inscripción vs premios, arbitraje vs
  // arbitraje+cancha, sanciones (tarjetas) vs gastos operativos sueltos.
  // Dos queries agregadas independientes (no hay JOIN natural entre
  // finanzas_movimientos y gastos_operativos: distinta granularidad,
  // una tiene equipo_id y la otra no) que se combinan en JS.
  static async obtenerUtilidadPorRubro(filtros = {}) {
    await this.asegurarEsquema();

    const whereMov = [];
    const valuesMov = [];
    const whereGasto = [];
    const valuesGasto = [];
    let iMov = 1;
    let iGasto = 1;

    if (filtros.campeonato_id) {
      const campeonatoId = this.parseEntero(filtros.campeonato_id, "campeonato_id");
      whereMov.push(`fm.campeonato_id = $${iMov++}`);
      valuesMov.push(campeonatoId);
      whereGasto.push(`g.campeonato_id = $${iGasto++}`);
      valuesGasto.push(campeonatoId);
    }
    if (Array.isArray(filtros.campeonato_ids) && filtros.campeonato_ids.length) {
      const ids = filtros.campeonato_ids
        .map((x) => this.parseEntero(x, "campeonato_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        whereMov.push(`fm.campeonato_id = ANY($${iMov++}::int[])`);
        valuesMov.push(ids);
        whereGasto.push(`g.campeonato_id = ANY($${iGasto++}::int[])`);
        valuesGasto.push(ids);
      }
    }
    if (filtros.desde) {
      const desde = this.parseFecha(filtros.desde, "desde");
      whereMov.push(`fm.fecha_movimiento >= $${iMov++}::date`);
      valuesMov.push(desde);
      whereGasto.push(`g.fecha_gasto >= $${iGasto++}::date`);
      valuesGasto.push(desde);
    }
    if (filtros.hasta) {
      const hasta = this.parseFecha(filtros.hasta, "hasta");
      whereMov.push(`fm.fecha_movimiento <= $${iMov++}::date`);
      valuesMov.push(hasta);
      whereGasto.push(`g.fecha_gasto <= $${iGasto++}::date`);
      valuesGasto.push(hasta);
    }

    const movQ = `
      SELECT concepto,
             COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' AND estado <> 'anulado' THEN monto ELSE 0 END), 0)::numeric(12,2) AS ingresos
      FROM finanzas_movimientos fm
      ${whereMov.length ? `WHERE ${whereMov.join(" AND ")}` : ""}
      GROUP BY concepto
    `;
    const gastoQ = `
      SELECT categoria,
             COALESCE(SUM(monto), 0)::numeric(12,2) AS egresos
      FROM gastos_operativos g
      ${whereGasto.length ? `WHERE ${whereGasto.join(" AND ")}` : ""}
      GROUP BY categoria
    `;

    const [movR, gastoR] = await Promise.all([
      pool.query(movQ, valuesMov),
      pool.query(gastoQ, valuesGasto),
    ]);

    const ingresosPorConcepto = {};
    movR.rows.forEach((row) => {
      ingresosPorConcepto[row.concepto] = Number(row.ingresos || 0);
    });
    const egresosPorCategoria = {};
    gastoR.rows.forEach((row) => {
      egresosPorCategoria[row.categoria] = Number(row.egresos || 0);
    });

    const rubros = Object.entries(RUBROS_UTILIDAD).map(([clave, def]) => {
      const ingresos = Number(
        def.ingreso_conceptos
          .reduce((sum, c) => sum + (ingresosPorConcepto[c] || 0), 0)
          .toFixed(2)
      );
      const egresos = Number(
        def.egreso_categorias
          .reduce((sum, c) => sum + (egresosPorCategoria[c] || 0), 0)
          .toFixed(2)
      );
      return {
        clave,
        label: def.label,
        ingresos,
        egresos,
        utilidad: Number((ingresos - egresos).toFixed(2)),
      };
    });

    const total = rubros.reduce(
      (acc, r) => {
        acc.ingresos += r.ingresos;
        acc.egresos += r.egresos;
        return acc;
      },
      { ingresos: 0, egresos: 0 }
    );
    total.ingresos = Number(total.ingresos.toFixed(2));
    total.egresos = Number(total.egresos.toFixed(2));
    total.utilidad = Number((total.ingresos - total.egresos).toFixed(2));

    return { rubros, total };
  }

  // Inscripción vs premios por categoría (evento) de un campeonato. Los cargos
  // de inscripción se generan por categoría y los premios se registran por
  // categoría, así que se cruzan en la misma fila. Montos sin categoría van a
  // una fila aparte para que los totales coincidan con la fila "Inscripción"
  // de obtenerUtilidadPorRubro (mismos abonos cobrados y mismos premios).
  // "equipos" son los inscritos en la categoría (evento_equipos); los cargos
  // de inscripción a equipos NO inscritos se devuelven aparte en
  // cargos_no_inscritos para que el usuario vea de dónde sale la diferencia.
  static async obtenerInscripcionPorCategoria(filtros = {}) {
    await this.asegurarEsquema();
    const campeonatoId = this.parseEntero(filtros.campeonato_id, "campeonato_id");

    await this.sincronizarCargosInscripcion({ campeonato_id: campeonatoId }, pool);

    const [eventosR, movR, premiosR, inscritosR, noInscritosR] = await Promise.all([
      pool.query(
        `SELECT id, nombre, COALESCE(costo_inscripcion, 0)::numeric(12,2) AS costo_inscripcion
         FROM eventos
         WHERE campeonato_id = $1
         ORDER BY id`,
        [campeonatoId]
      ),
      pool.query(
        `SELECT evento_id,
                COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' THEN monto ELSE 0 END), 0)::numeric(12,2) AS esperado,
                COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' THEN monto ELSE 0 END), 0)::numeric(12,2) AS cobrado
         FROM finanzas_movimientos
         WHERE campeonato_id = $1
           AND concepto = 'inscripcion'
           AND estado <> 'anulado'
         GROUP BY evento_id`,
        [campeonatoId]
      ),
      pool.query(
        `SELECT evento_id, COALESCE(SUM(monto), 0)::numeric(12,2) AS premios
         FROM gastos_operativos
         WHERE campeonato_id = $1 AND categoria = 'premios'
         GROUP BY evento_id`,
        [campeonatoId]
      ),
      pool.query(
        `SELECT ee.evento_id, COUNT(DISTINCT ee.equipo_id)::int AS equipos
         FROM evento_equipos ee
         JOIN eventos ev ON ev.id = ee.evento_id
         JOIN equipos e ON e.id = ee.equipo_id AND e.campeonato_id = ev.campeonato_id
         WHERE ev.campeonato_id = $1
         GROUP BY ee.evento_id`,
        [campeonatoId]
      ),
      pool.query(
        `SELECT fm.evento_id, fm.equipo_id, e.nombre AS equipo_nombre,
                COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'cargo' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cargos,
                COALESCE(SUM(CASE WHEN fm.tipo_movimiento = 'abono' THEN fm.monto ELSE 0 END), 0)::numeric(12,2) AS cobrado,
                STRING_AGG(DISTINCT CASE WHEN fm.tipo_movimiento = 'cargo' THEN fm.origen END, ', ') AS origen
         FROM finanzas_movimientos fm
         LEFT JOIN equipos e ON e.id = fm.equipo_id
         WHERE fm.campeonato_id = $1
           AND fm.concepto = 'inscripcion'
           AND fm.estado <> 'anulado'
           AND fm.evento_id IS NOT NULL
           AND NOT EXISTS (
             SELECT 1 FROM evento_equipos ee
             WHERE ee.evento_id = fm.evento_id AND ee.equipo_id = fm.equipo_id
           )
         GROUP BY fm.evento_id, fm.equipo_id, e.nombre
         HAVING SUM(CASE WHEN fm.tipo_movimiento = 'cargo' THEN fm.monto ELSE 0 END) > 0
         ORDER BY fm.evento_id, e.nombre`,
        [campeonatoId]
      ),
    ]);

    const clave = (eventoId) => (eventoId ? String(eventoId) : "sin_categoria");
    const filas = new Map();
    const fila = (eventoId, nombre, costo = 0) => ({
      evento_id: eventoId || null,
      categoria: nombre,
      costo_inscripcion: Number(costo || 0),
      equipos: 0,
      esperado: 0,
      cobrado: 0,
      premios: 0,
    });

    eventosR.rows.forEach((ev) => {
      filas.set(clave(ev.id), fila(Number(ev.id), ev.nombre || `Categoría ${ev.id}`, ev.costo_inscripcion));
    });
    const asegurar = (eventoId) => {
      const k = clave(eventoId);
      if (!filas.has(k)) filas.set(k, fila(eventoId, eventoId ? `Categoría ${eventoId}` : "Sin categoría"));
      return filas.get(k);
    };
    movR.rows.forEach((row) => {
      const f = asegurar(row.evento_id);
      f.esperado += Number(row.esperado || 0);
      f.cobrado += Number(row.cobrado || 0);
    });
    inscritosR.rows.forEach((row) => {
      asegurar(row.evento_id).equipos = Number(row.equipos || 0);
    });
    premiosR.rows.forEach((row) => {
      asegurar(row.evento_id).premios += Number(row.premios || 0);
    });

    const redondear = (n) => Number(Number(n || 0).toFixed(2));
    const categorias = [...filas.values()]
      // La fila "Sin categoría" solo aparece si tiene montos.
      .filter((f) => f.evento_id || f.esperado || f.cobrado || f.premios)
      .map((f) => ({
        ...f,
        esperado: redondear(f.esperado),
        cobrado: redondear(f.cobrado),
        premios: redondear(f.premios),
        pendiente: redondear(Math.max(f.esperado - f.cobrado, 0)),
        utilidad: redondear(f.cobrado - f.premios),
        utilidad_proyectada: redondear(f.esperado - f.premios),
      }));

    const total = categorias.reduce(
      (acc, f) => {
        ["equipos", "esperado", "cobrado", "pendiente", "premios"].forEach((k) => { acc[k] += f[k]; });
        return acc;
      },
      { equipos: 0, esperado: 0, cobrado: 0, pendiente: 0, premios: 0 }
    );
    ["esperado", "cobrado", "pendiente", "premios"].forEach((k) => { total[k] = redondear(total[k]); });
    total.utilidad = redondear(total.cobrado - total.premios);
    total.utilidad_proyectada = redondear(total.esperado - total.premios);

    const nombreCategoria = (eventoId) => filas.get(clave(eventoId))?.categoria || `Categoría ${eventoId}`;
    const cargos_no_inscritos = noInscritosR.rows.map((row) => ({
      evento_id: Number(row.evento_id),
      categoria: nombreCategoria(row.evento_id),
      equipo_id: row.equipo_id ? Number(row.equipo_id) : null,
      equipo_nombre: row.equipo_nombre || (row.equipo_id ? `Equipo ${row.equipo_id}` : "Sin equipo"),
      cargos: redondear(row.cargos),
      cobrado: redondear(row.cobrado),
      origen: row.origen || "",
    }));

    return { campeonato_id: campeonatoId, categorias, total, cargos_no_inscritos };
  }

  // Marcar «pagado» un cargo (app móvil) también registra el abono por lo
  // que aún se debe de ese rubro: el saldo es cargos - abonos, así que solo
  // cambiar el estado del cargo no descontaba nada. Si el rubro ya estaba
  // cubierto por abonos anteriores, no se crea otro (evita cobrar dos veces).
  static async marcarMovimientoPagado(movimiento_id, data = {}, clienteExterno = null) {
    await this.asegurarEsquema();

    const id = this.parseEntero(movimiento_id, "movimiento_id");
    const metodoPago = (data.metodo_pago || "movil").toString().trim() || "movil";
    const referencia = (data.referencia || "").toString().trim() || null;
    const fechaMovimiento = this.parseFecha(data.fecha_movimiento, "fecha_movimiento") || null;

    const client = clienteExterno || (await pool.connect());
    const transaccionPropia = !clienteExterno;
    try {
      if (transaccionPropia) await client.query("BEGIN");

      const actualR = await client.query(
        "SELECT * FROM finanzas_movimientos WHERE id = $1 FOR UPDATE",
        [id]
      );
      const actual = actualR.rows[0];
      if (!actual) throw new Error("Movimiento no encontrado");
      if (actual.estado === "anulado") {
        const e = new Error("El movimiento está anulado: no se puede marcar pagado");
        e.statusCode = 400;
        throw e;
      }
      const esCargo = actual.tipo_movimiento === "cargo";
      if (esCargo && actual.estado === "pagado") {
        if (transaccionPropia) await client.query("COMMIT");
        return { ...actual, abono: null };
      }

      const r = await client.query(
        `
          UPDATE finanzas_movimientos
          SET estado = 'pagado',
              metodo_pago = $1,
              referencia = COALESCE($2, referencia),
              fecha_movimiento = COALESCE($3::date, fecha_movimiento),
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $4
          RETURNING *
        `,
        [metodoPago, referencia, esCargo ? null : fechaMovimiento, id]
      );

      let abono = null;
      if (esCargo) {
        const saldoR = await client.query(
          `
            SELECT
              COALESCE(SUM(CASE WHEN tipo_movimiento = 'cargo' THEN monto ELSE 0 END), 0)
              - COALESCE(SUM(CASE WHEN tipo_movimiento = 'abono' THEN monto ELSE 0 END), 0) AS saldo
            FROM finanzas_movimientos
            WHERE campeonato_id = $1
              AND equipo_id = $2
              AND concepto = $3
              AND evento_id IS NOT DISTINCT FROM $4
              AND estado <> 'anulado'
          `,
          [actual.campeonato_id, actual.equipo_id, actual.concepto, actual.evento_id]
        );
        const saldoRubro = Number(saldoR.rows[0]?.saldo || 0);
        const montoAbono = Number(Math.min(Number(actual.monto), saldoRubro).toFixed(2));
        if (montoAbono > 0) {
          abono = await this.crearMovimiento(
            {
              campeonato_id: actual.campeonato_id,
              evento_id: actual.evento_id,
              equipo_id: actual.equipo_id,
              partido_id: actual.partido_id,
              tipo_movimiento: "abono",
              concepto: actual.concepto,
              monto: montoAbono,
              estado: "pagado",
              fecha_movimiento: fechaMovimiento,
              metodo_pago: metodoPago,
              referencia,
              descripcion: `Pago del cargo #${actual.id}${actual.descripcion ? ` (${actual.descripcion})` : ""}`,
              origen: "movil",
              origen_clave: `pago_cargo:${actual.id}`,
              generar_recibo: true,
            },
            client
          );
        }
      }

      if (transaccionPropia) await client.query("COMMIT");
      return { ...r.rows[0], abono };
    } catch (error) {
      if (transaccionPropia) await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      if (transaccionPropia) client.release();
    }
  }

  // ─── Gastos operativos ───────────────────────────────────────────────────

  static async crearGasto(data = {}) {
    const {
      campeonato_id,
      evento_id = null,
      partido_id = null,
      categoria,
      descripcion = null,
      monto,
      fecha_gasto = null,
      referencia = null,
      created_by = null,
    } = data;

    if (!campeonato_id) throw new Error("campeonato_id es requerido");
    if (!CATEGORIAS_GASTO.has(String(categoria || "")))
      throw new Error(`Categoría inválida: ${categoria}`);
    if (!monto || Number(monto) <= 0) throw new Error("monto debe ser mayor a 0");

    const r = await pool.query(
      `INSERT INTO gastos_operativos
         (campeonato_id, evento_id, partido_id, categoria, descripcion,
          monto, fecha_gasto, referencia, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,
               COALESCE($7::date, CURRENT_DATE),
               $8,$9)
       RETURNING *`,
      [campeonato_id, evento_id || null, partido_id || null,
       categoria, descripcion, monto,
       fecha_gasto || null, referencia || null, created_by || null]
    );
    return r.rows[0];
  }

  static async listarGastos(filtros = {}) {
    const { campeonato_id, campeonato_ids, evento_id, partido_id, categoria, desde, hasta } = filtros;
    const params = [];
    const where = [];

    if (campeonato_id) { params.push(campeonato_id); where.push(`g.campeonato_id = $${params.length}`); }
    if (Array.isArray(campeonato_ids) && campeonato_ids.length) {
      const ids = campeonato_ids
        .map((x) => this.parseEntero(x, "campeonato_id"))
        .filter((x) => Number.isFinite(x) && x > 0);
      if (ids.length) {
        params.push(ids);
        where.push(`g.campeonato_id = ANY($${params.length}::int[])`);
      }
    }
    if (evento_id)     { params.push(evento_id);     where.push(`g.evento_id = $${params.length}`); }
    if (partido_id)    { params.push(partido_id);    where.push(`g.partido_id = $${params.length}`); }
    if (categoria)     { params.push(categoria);     where.push(`g.categoria = $${params.length}`); }
    if (desde)         { params.push(desde);         where.push(`g.fecha_gasto >= $${params.length}::date`); }
    if (hasta)         { params.push(hasta);         where.push(`g.fecha_gasto <= $${params.length}::date`); }

    const sql = `
      SELECT g.*,
             c.nombre AS campeonato_nombre,
             e.nombre AS evento_nombre,
             p.numero_campeonato AS partido_numero,
             u.nombre AS registrado_por
        FROM gastos_operativos g
        LEFT JOIN campeonatos c ON c.id = g.campeonato_id
        LEFT JOIN eventos e     ON e.id = g.evento_id
        LEFT JOIN partidos p    ON p.id = g.partido_id
        LEFT JOIN usuarios u    ON u.id = g.created_by
       ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY g.fecha_gasto DESC, g.id DESC`;

    const r = await pool.query(sql, params);
    return r.rows;
  }

  static async obtenerGastoPorId(id) {
    const gastoId = this.parseEntero(id, "id");
    const r = await pool.query(
      `
        SELECT g.*,
               c.nombre AS campeonato_nombre,
               e.nombre AS evento_nombre,
               p.numero_campeonato AS partido_numero,
               u.nombre AS registrado_por
          FROM gastos_operativos g
          LEFT JOIN campeonatos c ON c.id = g.campeonato_id
          LEFT JOIN eventos e     ON e.id = g.evento_id
          LEFT JOIN partidos p    ON p.id = g.partido_id
          LEFT JOIN usuarios u    ON u.id = g.created_by
         WHERE g.id = $1
         LIMIT 1
      `,
      [gastoId]
    );
    return r.rows[0] || null;
  }

  static async actualizarGasto(id, data = {}) {
    const {
      categoria, descripcion, monto,
      fecha_gasto, referencia, evento_id, partido_id,
    } = data;

    const r = await pool.query(
      `UPDATE gastos_operativos
          SET categoria    = COALESCE($1, categoria),
              descripcion  = $2,
              monto        = COALESCE($3, monto),
              fecha_gasto  = COALESCE($4::date, fecha_gasto),
              referencia   = $5,
              evento_id    = $6,
              partido_id   = $7,
              updated_at   = CURRENT_TIMESTAMP
        WHERE id = $8
        RETURNING *`,
      [categoria || null, descripcion ?? null,
       monto || null, fecha_gasto || null,
       referencia ?? null,
       evento_id || null, partido_id || null,
       id]
    );
    if (!r.rows.length) throw new Error("Gasto no encontrado");
    return r.rows[0];
  }

  static async eliminarGasto(id) {
    const r = await pool.query(
      `DELETE FROM gastos_operativos WHERE id = $1 RETURNING id`, [id]
    );
    if (!r.rows.length) throw new Error("Gasto no encontrado");
    return r.rows[0];
  }

  static async resumenGastosPorCategoria(campeonato_id) {
    const r = await pool.query(
      `SELECT categoria,
              COUNT(*)::int          AS cantidad,
              SUM(monto)::numeric    AS total
         FROM gastos_operativos
        WHERE campeonato_id = $1
        GROUP BY categoria
        ORDER BY total DESC`,
      [campeonato_id]
    );
    return r.rows;
  }
}

module.exports = Finanza;
