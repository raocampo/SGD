const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

function trustProxy(env = process.env) {
  const value = String(env.TRUST_PROXY || '0').trim();
  if (!/^\d+$/.test(value) || Number(value) > 10) {
    throw new Error('TRUST_PROXY debe ser un número de saltos entre 0 y 10, nunca true.');
  }
  return Number(value) || false;
}

function securityHeaders(env = process.env) {
  const frameOrigins = String(env.CORS_ORIGINS || '').split(',').map((x) => x.trim())
    .filter((x) => /^https?:\/\/[^/]+$/.test(x) && !x.includes('*'));
  if (env.NODE_ENV !== 'production') frameOrigins.push('http://localhost:*', 'http://127.0.0.1:*');
  return helmet({
    // El director (frontend separado) incrusta el overlay; CSP define los padres.
    xFrameOptions: false,
    strictTransportSecurity: env.NODE_ENV === 'production' ? undefined : false,
    contentSecurityPolicy: { directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com', 'https://cdn.socket.io'],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
      mediaSrc: ["'self'", 'blob:', 'https:', 'http:'],
      connectSrc: ["'self'", 'https:', 'wss:', 'ws://localhost:*', 'ws://127.0.0.1:*', 'http://localhost:*', 'http://127.0.0.1:*'],
      frameSrc: ["'self'", 'https:', 'http://localhost:*', 'http://127.0.0.1:*'],
      frameAncestors: ["'self'", ...frameOrigins],
      workerSrc: ["'self'", 'blob:'],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: null,
    } },
  });
}

function authLimiter(options = {}) {
  return rateLimit({
    windowMs: 15 * 60 * 1000, limit: 10,
    standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Demasiados intentos. Intenta de nuevo en 15 minutos.' },
    ...options,
  });
}

module.exports = { trustProxy, securityHeaders, authLimiter };
