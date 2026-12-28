const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/loadModule');

const sinSql = { query() { assert.fail('Campo inválido no debe llegar a SQL'); } };
test('T2 categorías rechazan SQL y traslado de campeonato antes de cualquier consulta', async () => {
  for (const file of ['controllers/eventoController.js', 'controllers/eventoController1502.js']) {
    const controller = load(file, {
      '../config/database': sinSql, '../models/Grupo': {}, '../services/roleScope': {},
      '../services/organizadorScope': {}, '../services/planLimits': {}, '../services/competitionStatusService': {},
    });
    for (const key of ["nombre = 'x', id", 'x; DROP TABLE', 'campeonato_id']) {
      const res = { status(n) { this.code = n; return this; }, json() {} };
      await controller.actualizarEvento({ body: { [key]: 1 }, params: { id: 1 } }, res);
      assert.equal(res.code, 400);
    }
  }
});
test('T2 modelos Grupo y Partido bloquean columnas arbitrarias sin consultar', async () => {
  for (const file of ['models/Grupo.js', 'models/Partido.js']) {
    const model = load(file, { '../config/database': sinSql, './Finanza': {}, './Jugador': {}, './Grupo': {} });
    for (const key of ['x; DROP TABLE', "nombre = 'x', id", 'id']) {
      await assert.rejects(model.actualizar(1, { [key]: 1 }), { statusCode: 400 });
    }
  }
});
test('T2 Grupo conserva valores parametrizados y campos válidos', async () => {
  const model = load('models/Grupo.js', { '../config/database': { async query(sql, params) {
    assert.match(sql, /nombre_grupo = \$1/);
    assert.ok(!sql.includes("O'Brien")); assert.equal(params[0], "O'Brien");
    return { rows: [{ id: 1 }] };
  } } });
  assert.equal((await model.actualizar(1, { nombre_grupo: "O'Brien" })).id, 1);
});
