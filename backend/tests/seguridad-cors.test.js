const { test } = require('node:test');
const assert = require('node:assert/strict');
const { crearPoliticaCors } = require('../config/cors');
const load = require('./helpers/loadModule');

test('T5 producción sin lista o con comodín no habilita orígenes externos', () => {
  for (const value of ['', '*']) {
    let warns = 0;
    const policy = crearPoliticaCors({ NODE_ENV: 'production', CORS_ORIGINS: value }, { warn() { warns++; } });
    assert.equal(policy.esPermitido('https://intruso.example'), false);
    assert.equal(policy.esPermitido(undefined), true); assert.equal(warns, 1);
  }
});
test('T5 lista exacta compartida por CORS y handshake WebSocket', () => {
  const policy = crearPoliticaCors({ NODE_ENV: 'production', CORS_ORIGINS: 'https://app.cotejosgd.com, https://cotejosgd.com' });
  let options;
  const sockets = load('services/socketService.js', {
    'socket.io': { Server: class { constructor(_, opts) { options = opts; } on() {} } },
    '../config/cors': { getCorsPolicy: () => policy },
  });
  sockets.initSocket({});
  for (const [origin, allowed] of [['https://app.cotejosgd.com', true], ['https://app.cotejosgd.com.evil.example', false], [undefined, true]]) {
    options.cors.origin(origin, (error, actual) => { assert.equal(error, null); assert.equal(actual, allowed); });
    options.allowRequest({ headers: { origin } }, (error, actual) => { assert.equal(error, null); assert.equal(actual, allowed); });
  }
  assert.equal(crearPoliticaCors({ NODE_ENV: 'development' }).esPermitido('http://localhost:5500'), true);
});
