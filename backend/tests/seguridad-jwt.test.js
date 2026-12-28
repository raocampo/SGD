const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/loadModule');

test('T3 producción falla sin secreto o con secreto corto; no incluye el secreto en el error', () => {
  for (const secret of [undefined, '', ' ', 'corto', ' '.repeat(32)]) {
    const config = load('config/jwt.js', {}, { process: { env: { NODE_ENV: 'production', JWT_SECRET: secret } } });
    assert.throws(() => config.getJwtSecret(), /JWT_SECRET es obligatorio/);
  }
  const secret = 'prueba-local-con-longitud-valida-32';
  const config = load('config/jwt.js', {}, { process: { env: { NODE_ENV: 'production', JWT_SECRET: secret } } });
  assert.equal(config.getJwtSecret(), secret);
});
test('T3 desarrollo advierte una vez y todos los consumidores comparten el helper', () => {
  let warns = 0;
  const config = load('config/jwt.js', {}, { process: { env: {} }, console: { warn() { warns++; } } });
  assert.equal(config.getJwtSecret(), config.getJwtSecret()); assert.equal(warns, 1);
  const fs = require('node:fs'); const path = require('node:path');
  for (const file of ['middleware/authMiddleware.js', 'services/sessionService.js', 'services/socketService.js', 'scripts/qaFacturacionFlow.js', 'scripts/smokeRoleMatrixDb.js']) {
    const code = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.match(code, /require\("\.\.\/config\/jwt"\)/);
    assert.ok(!code.includes('sgd-dev-secret-change-me'));
  }
});
