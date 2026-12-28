const pool = require("../config/database");
const CAMPOS_EDITABLES = new Set(["nombre", "ubicacion"]);

function alcance(req) {
  return String(req.user?.rol).toLowerCase() === "administrador" ? null : req.user?.id;
}

async function sinResultado(req, res) {
  const actual = await pool.query("SELECT id FROM canchas WHERE id = $1", [req.params.id]);
  return res.status(actual.rows.length ? 403 : 404).json({ error: "Cancha no disponible para esta cuenta." });
}

const CanchaController = {
  async crearCancha(req, res) {
    try {
      const { nombre, ubicacion } = req.body;
      if (!nombre) return res.status(400).json({ error: "nombre es obligatorio" });

      const q = `
        INSERT INTO canchas (nombre, ubicacion, creador_usuario_id)
        VALUES ($1,$2,$3)
        RETURNING *
      `;
      const result = await pool.query(q, [nombre, ubicacion || null, req.user.id]);
      return res.json({ cancha: result.rows[0] });
    } catch (error) {
      console.error("Error crearCancha:", error);
      return res.status(500).json({ error: "Error creando cancha." });
    }
  },

  async listarCanchas(req, res) {
    try {
      const result = await pool.query(`SELECT * FROM canchas ORDER BY id DESC`);
      return res.json({ canchas: result.rows });
    } catch (error) {
      console.error("Error listarCanchas:", error);
      return res.status(500).json({ error: "Error listando canchas." });
    }
  },

  async obtenerCancha(req, res) {
    try {
      const { id } = req.params;
      const result = await pool.query(`SELECT * FROM canchas WHERE id=$1`, [id]);
      if (!result.rows.length) return res.status(404).json({ error: "Cancha no encontrada" });
      return res.json({ cancha: result.rows[0] });
    } catch (error) {
      console.error("Error obtenerCancha:", error);
      return res.status(500).json({ error: "Error obteniendo cancha." });
    }
  },

  async actualizarCancha(req, res) {
    try {
      if (!req.body || Object.keys(req.body).some((key) => !CAMPOS_EDITABLES.has(key))) {
        return res.status(400).json({ error: "Campos de cancha no permitidos." });
      }
      const { id } = req.params;
      const campos = [];
      const valores = [];
      let i = 1;

      for (const [k, v] of Object.entries(req.body)) {
        campos.push(`${k} = $${i}`);
        valores.push(v);
        i++;
      }

      if (!campos.length) return res.status(400).json({ error: "No hay campos para actualizar" });

      valores.push(id);
      valores.push(alcance(req));
      const q = `
        UPDATE canchas
        SET ${campos.join(", ")}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${i}
          AND ($${i + 1}::int IS NULL OR creador_usuario_id = $${i + 1})
        RETURNING *
      `;
      const result = await pool.query(q, valores);
      if (!result.rows.length) return sinResultado(req, res);
      return res.json({ cancha: result.rows[0] });
    } catch (error) {
      console.error("Error actualizarCancha:", error);
      return res.status(500).json({ error: "Error actualizando cancha." });
    }
  },

  async eliminarCancha(req, res) {
    try {
      const { id } = req.params;
      const result = await pool.query(`DELETE FROM canchas WHERE id=$1 AND ($2::int IS NULL OR creador_usuario_id=$2) RETURNING *`, [id, alcance(req)]);
      if (!result.rows.length) return sinResultado(req, res);
      return res.json({ cancha: result.rows[0] });
    } catch (error) {
      console.error("Error eliminarCancha:", error);
      return res.status(500).json({ error: "Error eliminando cancha." });
    }
  },
};

module.exports = CanchaController;
