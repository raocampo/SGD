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

async function servidorAuth(t, proxy = '0') {
  const handler = (req, res) => res.status(req.body?.valido ? 200 : 401).json({ ok: req.body?.valido === true });
  const controller = new Proxy({}, { get: () => handler });
  const router = load('routes/authRoutes.js', {
    '../controllers/authController': controller,
    '../middleware/authMiddleware': { requireAuth: handler, requireRoles: () => handler },
  });
  const app = express();
  app.set('trust proxy', trustProxy({ TRUST_PROXY: proxy }));
  app.use(express.json());
  app.use('/auth', router);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return (route, valido, ip) => fetch(`http://127.0.0.1:${server.address().port}/auth${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(ip ? { 'X-Forwarded-For': ip } : {}) },
    body: JSON.stringify({ valido }),
  });
}

test('T11 doce logins exitosos desde la misma IP no consumen el límite de fallos', async (t) => {
  const request = await servidorAuth(t);
  for (let i = 0; i < 12; i++) assert.equal((await request('/login', true)).status, 200);
  for (let i = 0; i < 10; i++) assert.equal((await request('/login', false)).status, 401);
  const blocked = await request('/login', false);
  assert.equal(blocked.status, 429);
  assert.ok(blocked.headers.get('retry-after'));
});

test('T11 con TRUST_PROXY=1 doce IPs distintas conservan límites independientes', async (t) => {
  const request = await servidorAuth(t, '1');
  // Cada IP llega hasta diez fallos; el cupo de una no consume el de las demás.
  for (let ip = 1; ip <= 12; ip++) {
    for (let attempt = 0; attempt < 10; attempt++) {
      assert.equal((await request('/login', false, `198.51.100.${ip}`)).status, 401);
    }
    assert.equal((await request('/login', false, `198.51.100.${ip}`)).status, 429);
  }
});

test('T11 registro y recuperación siguen contando éxitos con un limitador propio por ruta', async (t) => {
  const request = await servidorAuth(t);
  for (const route of ['/register-public', '/bootstrap/register', '/password/forgot', '/password/reset']) {
    for (let i = 0; i < 10; i++) assert.equal((await request(route, true)).status, 200, route);
    assert.equal((await request(route, true)).status, 429, route);
  }
});
