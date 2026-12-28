const path = require('node:path');

// Se monta antes de express.static para cubrir también rutas codificadas.
module.exports = function privateUploads(req, res, next) {
  let decoded;
  try { decoded = decodeURIComponent(req.path).replace(/\\/g, '/'); }
  catch (_) { return res.sendStatus(400); }
  const normalized = path.posix.normalize('/' + decoded).toLowerCase();
  if (normalized === '/comprobantes' || normalized.startsWith('/comprobantes/')) {
    return res.sendStatus(404);
  }
  return next();
};
