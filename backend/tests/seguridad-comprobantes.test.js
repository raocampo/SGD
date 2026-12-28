const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const load = require('./helpers/loadModule');
const privateUploads = require('../middleware/privateUploads');

test('T7 estático bloquea comprobantes directos/codificados y conserva logos', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sgd-private-'));
  fs.mkdirSync(path.join(dir, 'comprobantes')); fs.writeFileSync(path.join(dir, 'comprobantes', 'recibo.pdf'), 'privado');
  fs.writeFileSync(path.join(dir, 'logo.png'), 'publico');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const app = express(); app.use('/uploads', privateUploads, express.static(dir));
  const server = app.listen(0, '127.0.0.1'); await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/uploads/`;
  for (const route of ['comprobantes/recibo.pdf', '%63omprobantes/recibo.pdf', 'COMPROBANTES/recibo.pdf', 'comprobantes%2frecibo.pdf', 'comprobantes%5crecibo.pdf']) assert.equal((await fetch(base + route)).status, 404, route);
  assert.equal(await (await fetch(base + 'logo.png')).text(), 'publico');
});
test('T7 descarga comprueba administrador, dueño efectivo, dirigente del equipo y ajenos', async () => {
  for (const [user, related, expected] of [
    [{ id: 1, rol: 'administrador' }, false, 200],
    [{ id: 10, rol: 'organizador' }, false, 200],
    [{ id: 20, rol: 'organizador' }, false, 403],
    [{ id: 20, rol: 'organizador' }, true, 200],
    [{ id: 30, rol: 'dirigente' }, true, 200],
    [{ id: 31, rol: 'dirigente' }, false, 403],
    [{ id: 10, rol: 'jugador' }, true, 403],
  ]) {
    let sent = false;
    const controller = load('controllers/comprobanteArchivoController.js', {
      '../config/uploads': { uploadsDir: '/datos/uploads' },
      '../config/database': { async query(sql, args) {
        if (sql.includes('FROM comprobantes_pago')) return { rows: [{ usuario_id: 10, archivo_url: '/uploads/comprobantes/recibo.pdf' }] };
        assert.equal(args[0], 10); assert.equal(args[1], user.id);
        return { rows: related ? [{ existe: 1 }] : [] };
      } },
    });
    const res = {
      code: 200, sendStatus(code) { this.code = code; }, setHeader() {},
      sendFile(filename, opts) { sent = true; assert.equal(filename, 'recibo.pdf'); assert.equal(opts.root, path.join('/datos/uploads', 'comprobantes')); },
    };
    await controller.descargarArchivo({ user, params: { id: '1' } }, res, (error) => { throw error; });
    assert.equal(res.code, expected); assert.equal(sent, expected === 200);
  }
});
test('T7 ruta de archivo requiere sesión y multer no conserva extensiones HTML', async () => {
  const auth = (_req, res) => res.sendStatus(401);
  const router = load('routes/comprobanteRoutes.js', {
    '../middleware/authMiddleware': { requireAuth: auth, requireRoles: () => auth },
    '../config/multerComprobantes': { single: () => auth },
    '../controllers/comprobanteController': new Proxy({}, { get: () => auth }),
    '../controllers/comprobanteArchivoController': { descargarArchivo: () => assert.fail('Sin sesión no debe descargar') },
  });
  assert.equal(router.stack[0].route.path, '/:id/archivo');
  assert.equal(router.stack[0].route.stack[0].handle, auth);
  let storage;
  const multer = Object.assign((options) => options, { diskStorage(options) { storage = options; return options; } });
  load('config/multerComprobantes.js', { multer, './uploads': {} });
  storage.filename({}, { originalname: 'ataque.html', mimetype: 'application/pdf' }, (error, filename) => {
    assert.equal(error, null); assert.match(filename, /^[a-f0-9]{36}\.pdf$/);
  });
});
