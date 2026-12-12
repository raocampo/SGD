const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

function prepararLlave() {
  const llave = [
    { id: 11, ronda: "12vos", partido_numero: 1, equipo_local_id: 101, partido_id: 90, fecha_partido: "2026-12-19" },
    { id: 12, ronda: "12vos", partido_numero: 2, estado: "finalizado" },
    { id: 21, ronda: "8vos", partido_numero: 1, slot_local_id: 11, seed_local_ref: "GP1", seed_visitante_ref: "MP1" },
  ];
  const consultas = [];
  const client = {
    release() {},
    async query(sql, args) {
      if (sql.includes("FOR UPDATE")) {
        return { rows: llave.map((slot) => ({ ...slot, numero: slot.numero_visible ?? slot.partido_numero })) };
      }
      if (sql.includes("UPDATE partidos_eliminatoria")) {
        assert.match(sql, /SET numero_visible = NULLIF/);
        assert.doesNotMatch(sql, /SET partido_numero|SET slot_local_id|SET equipo_local_id/);
        const slot = llave.find((item) => item.id === args[0]);
        slot.numero_visible = args[1] === slot.partido_numero ? null : args[1];
      } else {
        consultas.push(sql);
      }
    },
  };
  const module = { exports: {} };
  const fuente = fs.readFileSync(path.join(__dirname, "../models/Eliminatoria.js"), "utf8");
  vm.runInNewContext(fuente, {
    module,
    require: (nombre) => nombre === "../config/database" ? { connect: async () => client } : {},
  });
  module.exports._schemaAsegurado = true;
  return { modelo: module.exports, llave, consultas };
}

test("editar un número cambia la etiqueta y su referencia visible sin tocar equipos, horario ni los enlaces", async () => {
  const { modelo, llave, consultas } = prepararLlave();
  await modelo.editarNumeroVisible(5, 11, 1, 9);
  assert.deepEqual(consultas, ["BEGIN", "COMMIT"]);
  const [editado, otro, siguiente] = llave;
  assert.deepEqual([editado.numero_visible, editado.partido_numero, otro.partido_numero, otro.numero_visible], [9, 1, 2, undefined]);
  assert.deepEqual([editado.equipo_local_id, editado.partido_id, editado.fecha_partido, siguiente.slot_local_id], [101, 90, "2026-12-19", 11]);

  const [formateado] = modelo.formatearReferenciasAvance([{ ...siguiente, fuente_local_numero: 9 }]);
  assert.equal(formateado.seed_local_ref, "GP9");
  assert.equal(formateado.seed_visitante_ref, "MP1");
  assert.equal(siguiente.seed_local_ref, "GP1");
  await modelo.editarNumeroVisible(5, 11, 9, 1);
  assert.equal(editado.numero_visible, null);
});

test("rechaza una etiqueta ocupada en la misma ronda y una lectura desactualizada", async () => {
  const { modelo, consultas } = prepararLlave();
  await assert.rejects(modelo.editarNumeroVisible(5, 11, 1, 2), /en uso/);
  await assert.rejects(modelo.editarNumeroVisible(5, 11, 2, 3), /Recárgala/);
  assert.deepEqual(consultas, ["BEGIN", "ROLLBACK", "BEGIN", "ROLLBACK"]);
});
