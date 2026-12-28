const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const jwt = require('jsonwebtoken');
const load = require('./loadModule');
const secret = 'test-local-server-harness-sin-secretos';

module.exports = function serverHarness(pool = { query: async () => ({ rows: [] }) }, overrides = {}) {
  const auth = load('middleware/authMiddleware.js', {
    '../config/jwt': { getJwtSecret: () => secret },
    '../models/UsuarioAuth': {
      obtenerPorId: async (id) => ({ id, activo: true, rol: id === 1 ? 'administrador' : 'organizador' }),
      limpiarUsuario: (user) => user, resolverIdentidadEfectiva: async (user) => user,
    },
    '../services/contextoCuenta': { ejecutarConCuenta: (_, next) => next() },
  });
  const dependencies = {
    './config/database': pool, './config/jwt': { getJwtSecret: () => secret },
    './config/uploads': { uploadsDir: path.resolve(__dirname, '../../uploads'), ensureUploadsRoot() {} },
    './services/socketService': { initSocket() {} },
    './middleware/authMiddleware': auth,
    dotenv: { config() {} },
  };
  const source = fs.readFileSync(path.resolve(__dirname, '../../server.js'), 'utf8');
  for (const match of source.matchAll(/require\("(\.\/routes\/[^"\n]+)"\)/g)) dependencies[match[1]] = express.Router();
  const server = load('server.js', { ...dependencies, ...overrides });
  return { ...server, token: (id) => jwt.sign({ id }, secret) };
};
