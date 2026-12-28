const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('T9 copias antiguas retiradas y sin imports o scripts activos', () => {
  const root = path.resolve(__dirname, '../..');
  const legacy = [
    'backend/controllers/eventoController1502.js', 'backend/controllers/grupoControllerAnt.js',
    'backend/controllers/grupoControllerAnt1002.js', 'backend/models/GrupoAnt.js', 'backend/models/GrupoAnt1002.js',
    'backend/routes/grupoRoutesAnt1002.js', 'backend/routes/partidoRoutesAnt.js', 'backend/serverAnt.js',
    'frontend/js/api1502.js', 'frontend/js/apiAnt150217.js', 'frontend/js/eventosAnt1502.js',
  ];
  for (const file of legacy) assert.equal(fs.existsSync(path.join(root, file)), false, file);
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', 'uploads', '.git', 'tests'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(full);
      else if (/\.(js|html)$/.test(entry.name)) {
        const code = fs.readFileSync(full, 'utf8');
        for (const match of code.matchAll(/(?:require\s*\(\s*|from\s+|src\s*=\s*)["']([^"']+)["']/g)) {
          for (const file of legacy) assert.notEqual(path.basename(match[1], '.js'), path.basename(file, '.js'), full);
        }
      }
    }
  }
  scan(path.join(root, 'backend')); scan(path.join(root, 'frontend'));
});
