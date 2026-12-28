const { test } = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/serverHarness');

test('T4 diagnósticos solo responden a administrador autenticado', async (t) => {
  let queries = 0;
  const { httpServer, token } = harness({ async query() { queries++; return { rows: [{ version: 'prueba', table_name: 'prueba' }] }; } });
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => httpServer.close(resolve)));
  const base = `http://127.0.0.1:${httpServer.address().port}`;
  for (const route of ['/testDb', '/tablas']) {
    assert.equal((await fetch(base + route)).status, 401);
    assert.equal((await fetch(base + route, { headers: { Authorization: `Bearer ${token(2)}` } })).status, 403);
    assert.equal(queries, route === '/testDb' ? 0 : 1);
    assert.equal((await fetch(base + route, { headers: { Authorization: `Bearer ${token(1)}` } })).status, 200);
  }
  assert.equal(queries, 2);
});
