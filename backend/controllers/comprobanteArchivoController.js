const path = require('node:path');
const pool = require('../config/database');
const { uploadsDir } = require('../config/uploads');

async function puedeVer(user, comprobante) {
  const rol = String(user?.rol || '').toLowerCase();
  if (rol === 'administrador') return true;
  if (!['organizador', 'dirigente'].includes(rol)) return false;
  if (Number(comprobante.usuario_id) === Number(user.id)) return true;
  if (rol === 'organizador' && Number(comprobante.organizacion_titular_id) === Number(user.id)) return true;
  const query = rol === 'organizador'
    ? `SELECT 1 FROM usuario_equipos ue
       JOIN equipos e ON e.id = ue.equipo_id
       JOIN campeonatos c ON c.id = e.campeonato_id
       WHERE ue.usuario_id = $1 AND c.creador_usuario_id = $2 LIMIT 1`
    : `SELECT 1 FROM usuario_equipos propietario
       JOIN usuario_equipos dirigente ON dirigente.equipo_id = propietario.equipo_id
       WHERE propietario.usuario_id = $1 AND dirigente.usuario_id = $2 LIMIT 1`;
  const result = await pool.query(query, [comprobante.usuario_id, user.id]);
  return result.rows.length > 0;
}

async function descargarArchivo(req, res, next) {
  try {
    if (!/^\d+$/.test(String(req.params.id)) || Number(req.params.id) < 1) return res.sendStatus(400);
    const result = await pool.query(
      `SELECT cp.usuario_id, cp.archivo_url, u.organizacion_titular_id
       FROM comprobantes_pago cp JOIN usuarios u ON u.id = cp.usuario_id WHERE cp.id = $1`,
      [req.params.id]
    );
    const comprobante = result.rows[0];
    if (!comprobante) return res.sendStatus(404);
    if (!(await puedeVer(req.user, comprobante))) return res.sendStatus(403);
    // Solo el nombre de un archivo conocido por BD, nunca una ruta del cliente.
    const filename = path.posix.basename(String(comprobante.archivo_url || '').replace(/\\/g, '/'));
    if (!/^[a-zA-Z0-9_-]+\.(?:pdf|jpe?g|png|webp)$/i.test(filename)) return res.sendStatus(404);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(filename, { root: path.join(uploadsDir, 'comprobantes'), dotfiles: 'deny' }, (error) => {
      if (error) next(error);
    });
  } catch (error) { return next(error); }
}

module.exports = { descargarArchivo };
