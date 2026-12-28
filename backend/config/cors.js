function crearPoliticaCors(env = process.env, logger = console) {
  const produccion = env.NODE_ENV === 'production';
  const configurados = String(env.CORS_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean);
  const comodin = !produccion && (!configurados.length || configurados.includes('*'));
  const origenes = configurados.filter((x) => x !== '*');
  if (produccion && (!origenes.length || configurados.includes('*'))) {
    logger.warn('CORS: configure orígenes explícitos en producción; el comodín está deshabilitado.');
  }
  const esPermitido = (origin) => !origin || comodin || origenes.includes(origin);
  return {
    esPermitido,
    origin(origin, callback) { callback(null, esPermitido(origin)); },
  };
}

let politica;
function getCorsPolicy() {
  if (!politica) politica = crearPoliticaCors();
  return politica;
}
module.exports = { crearPoliticaCors, getCorsPolicy };
