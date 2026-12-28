const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/loadModule');

function response() { return { statusCode: 200, status(n) { this.statusCode = n; return this; }, json(body) { this.body = body; return this; } }; }
test('T1 rechaza identificadores SQL y columnas de propiedad antes de consultar', async () => {
  const controller = load('controllers/canchaController.js', { '../config/database': { query() { assert.fail('No debe consultar SQL'); } } });
  for (const key of ["nombre = 'x', id", 'x; DROP TABLE', 'creador_usuario_id', 'id']) {
    const res = response();
    await controller.actualizarCancha({ body: { [key]: 'ataque' }, params: { id: 1 } }, res);
    assert.equal(res.statusCode, 400);
  }
});
test('T1 editar y borrar respetan propiedad, administrador y canchas legacy', async () => {
  for (const method of ['actualizarCancha', 'eliminarCancha']) {
    for (const [user, owner, status] of [
      [{ id: 10, rol: 'organizador' }, 10, 200],
      [{ id: 20, rol: 'organizador' }, 10, 403],
      [{ id: 10, rol: 'organizador' }, null, 403],
      [{ id: 1, rol: 'administrador' }, null, 200],
    ]) {
      const controller = load('controllers/canchaController.js', { '../config/database': { async query(sql, args) {
        if (sql.startsWith('SELECT')) return { rows: [{ id: 1 }] };
        assert.match(sql, /creador_usuario_id\s*=/);
        const scope = args.at(-1);
        return { rows: scope === null || scope === owner ? [{ id: 1 }] : [] };
      } } });
      const res = response();
      await controller[method]({ user, body: { nombre: "O'Brien" }, params: { id: 1 } }, res);
      assert.equal(res.statusCode, status);
    }
  }
});
test('T1 alta registra la identidad efectiva del organizador', async () => {
  const controller = load('controllers/canchaController.js', { '../config/database': { async query(sql, args) {
    assert.match(sql, /creador_usuario_id/); assert.equal(args[2], 10); return { rows: [{ id: 1 }] };
  } } });
  const res = response();
  await controller.crearCancha({ user: { id: 10 }, body: { nombre: 'Cancha' } }, res);
  assert.equal(res.statusCode, 200);
});
