const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('T10 CI usa instalación reproducible y pruebas sin secretos en push y PR', () => {
  const root = path.resolve(__dirname, '../..');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'backend/package.json'), 'utf8'));
  assert.equal(pkg.scripts.test, 'node --test tests/*.test.js');
  const ci = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
  for (const expected of ['push:', 'pull_request:', 'npm ci', 'npm test', 'working-directory: backend', "SGD_TEST_LOCAL_DB: '0'", 'contents: read', 'persist-credentials: false']) assert.ok(ci.includes(expected), expected);
  assert.doesNotMatch(ci, /secrets\./);
});
