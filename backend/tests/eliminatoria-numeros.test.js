const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

function prepararLlave() {
  const llave = [
    { id: 11, ronda: "12vos", partido_numero: 1, equipo_local_id: 101, equipo_visitante_id: 102, partido_id: 90, fecha_partido: "2026-12-19" },
    { id: 12, ronda: "12vos", partido_numero: 2, equipo_local_id: 103, equipo_visitante_id: 104, partido_id: 91 },
    { id: 21, ronda: "8vos", partido_numero: 1, slot_local_id: 11, seed_local_ref: "GP1", seed_visitante_ref: "MP1" },
    { id: 22, ronda: "8vos", partido_numero: 2, slot_visitante_id: 12, seed_visitante_ref: "GP2" },
  ];
  const consultas = [];
  const client = {
    release() { consultas.push("release"); },
    async query(sql, args) {
      if (sql.startsWith("SELECT")) {
        assert.match(sql, /FOR UPDATE OF pe/);
        return { rows: llave };
      }
      if (sql.includes("SET partido_numero_original")) {
        const [id, numero] = args;
        const slot = llave.find((item) => item.id === id);
        assert.ok(!llave.some((item) => item.ronda === slot.ronda && item.partido_numero === numero));
        slot.partido_numero_original ??= slot.partido_numero;
        slot.partido_numero = numero;
        consultas.push("numero");
      } else if (sql.includes("SET slot_local_id")) {
        const [a, b, siguientes] = args;
        assert.match(sql, /CASE slot_local_id/);
        assert.match(sql, /CASE slot_visitante_id/);
        const intercambio = new Map([[a, b], [b, a]]);
        for (const slot of llave.filter((item) => siguientes.includes(item.id))) {
          slot.slot_local_id = intercambio.get(slot.slot_local_id) ?? slot.slot_local_id;
          slot.slot_visitante_id = intercambio.get(slot.slot_visitante_id) ?? slot.slot_visitante_id;
        }
        consultas.push("avance");
      } else {
        consultas.push(sql);
      }
      return {};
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

test("intercambia números y enlaces en la misma ronda, conservando la programación y las referencias de avance", async () => {
  const { modelo, llave, consultas } = prepararLlave();
  await modelo.intercambiarNumeros(5, 11, 1, 2);
  assert.deepEqual(consultas, ["BEGIN", "numero", "numero", "numero", "avance", "COMMIT", "release"]);
  const [origen, destino, siguienteA, siguienteB] = llave;
  assert.deepEqual([origen.partido_numero, destino.partido_numero], [2, 1]);
  assert.deepEqual([origen.partido_numero_original, destino.partido_numero_original], [1, 2]);
  assert.deepEqual([origen.equipo_local_id, origen.partido_id, origen.fecha_partido], [101, 90, "2026-12-19"]);
  assert.deepEqual([siguienteA.slot_local_id, siguienteA.seed_local_ref, siguienteA.seed_visitante_ref], [12, "GP1", "MP1"]);
  assert.deepEqual([siguienteB.slot_visitante_id, siguienteB.seed_visitante_ref], [11, "GP2"]);

  const esperado = [101, 102, 103, 104].map((equipo_id) => ({ equipo_id }));
  assert.equal(modelo.construirDiagnosticoInconsistenciaBracket({ partidos: llave, esperado }).consistente, true);
  esperado[3].equipo_id = 105;
  assert.equal(modelo.construirDiagnosticoInconsistenciaBracket({ partidos: llave, esperado }).consistente, false);

  await modelo.intercambiarNumeros(5, 11, 2, 1);
  assert.deepEqual([origen.partido_numero, destino.partido_numero], [1, 2]);
  assert.deepEqual([siguienteA.slot_local_id, siguienteB.slot_visitante_id], [11, 12]);
});

test("rechaza un número ajeno, una pantalla desactualizada o un cupo posterior ya definido", async () => {
  const { modelo, llave, consultas } = prepararLlave();
  await assert.rejects(modelo.intercambiarNumeros(5, 11, 1, 3), /misma ronda/);
  await assert.rejects(modelo.intercambiarNumeros(5, 11, 2, 1), /Recarga la llave/);
  llave[1].estado = "finalizado";
  await assert.rejects(modelo.intercambiarNumeros(5, 11, 1, 2), /sin resultado/);
  llave[1].estado = "pendiente";
  llave[3].equipo_visitante_id = 102;
  await assert.rejects(modelo.intercambiarNumeros(5, 11, 1, 2), /cupo.*definido/);
  assert.deepEqual(consultas, Array.from({ length: 4 }, () => ["BEGIN", "ROLLBACK", "release"]).flat());
});
