const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const load = require('./helpers/loadModule');

test('T8 ficha pública omite contacto incluso si la BD lo devuelve', async () => {
  const source = load('services/publicPortalService.js', {
    '../config/database': { async query(sql) {
      if (sql.includes('FROM equipos eq')) {
        assert.doesNotMatch(sql, /eq\.(telefono|email)/);
        return { rows: [{ id: 1, nombre: 'Equipo', campeonato_id: 2, campeonato_estado: 'en_curso', telefono: 'privado', email: 'privado@example.test' }] };
      }
      return { rows: [] };
    } },
    '../models/Partido': {}, '../models/Eliminatoria': {}, '../models/Auspiciante': {},
    '../models/OrganizadorPortal': {}, './planLimits': {}, '../controllers/tablaController': {},
  });
  const equipo = await source.obtenerEquipoPublico(1);
  assert.equal(equipo.nombre, 'Equipo'); assert.equal(equipo.campeonato.id, 2);
  assert.equal(Object.hasOwn(equipo, 'telefono'), false);
  assert.equal(Object.hasOwn(equipo, 'email'), false);
  const frontend = fs.readFileSync(path.resolve(__dirname, '../../frontend/equipo-publico.html'), 'utf8');
  assert.doesNotMatch(frontend, /equipo\.(telefono|email)/);
});
