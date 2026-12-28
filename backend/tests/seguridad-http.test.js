const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const load = require('./helpers/loadModule');
const { securityHeaders, trustProxy } = require('../middleware/security');

test('T6 rutas de autenticación bloquean el intento 11 sin invocar el controlador', async (t) => {
  let calls = 0;
  const handler = (req, res) => { calls++; res.status(401).json({ error: 'prueba' }); };
  const controller = new Proxy({}, { get: () => handler });
  const router = load('routes/authRoutes.js', { '../controllers/authController': controller, '../middleware/authMiddleware': { requireAuth: handler, requireRoles: () => handler } });
  const app = express(); app.use('/auth', router);
  const server = app.listen(0, '127.0.0.1'); await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  for (const route of ['/login', '/register-public', '/password/forgot', '/password/reset', '/bootstrap/register']) {
    const before = calls;
    for (let i = 1; i <= 11; i++) {
      const res = await fetch(`http://127.0.0.1:${server.address().port}/auth${route}`, { method: 'POST' });
      assert.equal(res.status, i <= 10 ? 401 : 429);
      if (i === 11) assert.ok(res.headers.get('retry-after'));
    }
    assert.equal(calls - before, 10);
  }
});
test('T6 cabeceras conservan CDN, overlay, medios y OBS local; proxies explícitos', async (t) => {
  const app = express();
  app.use(securityHeaders({ NODE_ENV: 'production', CORS_ORIGINS: 'https://app.cotejosgd.com' }));
  app.get('/', (_, res) => res.send('prueba'));
  const server = app.listen(0, '127.0.0.1'); await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const res = await fetch(`http://127.0.0.1:${server.address().port}/`);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-frame-options'), null);
  const csp = res.headers.get('content-security-policy');
  for (const value of ['https://cdn.socket.io', 'https://cdn.jsdelivr.net', 'ws://localhost:*', "frame-ancestors 'self' https://app.cotejosgd.com", "object-src 'none'", 'blob:']) assert.ok(csp.includes(value), value);
  assert.equal(trustProxy({}), false); assert.equal(trustProxy({ TRUST_PROXY: '1' }), 1);
  assert.throws(() => trustProxy({ TRUST_PROXY: 'true' }));
});
