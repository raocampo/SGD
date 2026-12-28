let advertido = false;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' &&
      (typeof secret !== 'string' || secret.trim().length < 32)) {
    throw new Error('JWT_SECRET es obligatorio en producción y debe tener al menos 32 caracteres.');
  }
  if (!secret || !secret.trim()) {
    if (!advertido) {
      console.warn('JWT_SECRET ausente: usando un secreto solo para desarrollo. No usar en producción.');
      advertido = true;
    }
    return 'sgd-dev-secret-change-me';
  }
  return secret;
}

module.exports = { getJwtSecret };
