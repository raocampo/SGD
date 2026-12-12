const assert = require("node:assert/strict");
const { test } = require("node:test");
const { validarFixture, obtenerSembradoFixture } = require("../services/playoffFixture");

function fixtureCuatro() {
  return { equipos: 4, rondas: {
    semifinal: [
      { numero: 9, local: "1A", visitante: "2B" },
      { numero: 3, local: "1B", visitante: "2A" },
    ],
    final: [{ numero: 8, local: "G2", visitante: "G1" }],
    tercer_puesto: [{ numero: 4, local: "P1", visitante: "P2" }],
  } };
}

test("valida los cupos y conserva el orden de fuentes aunque los números visibles sean distintos", () => {
  const fixture = fixtureCuatro();
  const normalizado = validarFixture(fixture, ["A", "B"], 2, true);
  assert.deepEqual(normalizado, fixture);
  const grupos = ["A", "B"].map((grupo_letra, i) => ({
    grupo_letra,
    clasificados: [{ equipo_id: i + 10, slot_posicion: 1 }, { equipo_id: i + 20, slot_posicion: 2 }],
  }));
  assert.deepEqual(obtenerSembradoFixture(normalizado, grupos).map((x) => x.equipo_id), [10, 21, 11, 20]);
  assert.equal(validarFixture(fixture, ["A", "B"], 2, false).rondas.tercer_puesto, undefined);
});

test("rechaza partidos duplicados, referencias repetidas y perdedores donde corresponde un ganador", () => {
  const fixture = fixtureCuatro();
  fixture.rondas.final[0].visitante = "G2";
  assert.throws(() => validarFixture(fixture, ["A", "B"], 2, true), /cada fuente/i);
  fixture.rondas.final[0].visitante = "P1";
  assert.throws(() => validarFixture(fixture, ["A", "B"], 2, true), /cada fuente/i);
  fixture.rondas.semifinal[1].numero = 9;
  assert.throws(() => validarFixture(fixture, ["A", "B"], 2, true), /distintos/);
});

test("el fixture personalizado genera enlaces por identidad de cruce y usa GP, PP y el número visible", async () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const vm = require("node:vm");
  const module = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../models/Eliminatoria.js"), "utf8"), {
    module,
    require: () => ({}),
  });
  const modelo = module.exports;
  const slots = [];
  const db = {
    async query(sql, args) {
      if (sql.includes("INSERT INTO partidos_eliminatoria")) {
        const [, ronda, partido_numero, local, visitante, fuenteLocal, fuenteVisitante, tipoLocal, tipoVisitante] = args;
        const slot = { id: slots.length + 90, ronda, partido_numero, local, visitante, fuenteLocal, fuenteVisitante, tipoLocal, tipoVisitante };
        slots.push(slot);
        return { rows: [slot] };
      }
      const [id, numeroVisible, seedLocal, seedVisitante] = args;
      Object.assign(slots.find((slot) => slot.id === id), { numeroVisible, seedLocal, seedVisitante });
      return {};
    },
  };
  modelo.obtenerPorEvento = async () => slots;
  const fixture = validarFixture(fixtureCuatro(), ["A", "B"], 2, true);
  const entradas = [20, 30, 21, 31].map((equipo_id) => ({ equipo_id }));
  await modelo.generarFixturePersonalizado(1, fixture, entradas, db);
  assert.deepEqual(slots.slice(0, 2).map((s) => [s.partido_numero, s.numeroVisible, s.local, s.visitante]), [[1, 9, 20, 30], [2, 3, 21, 31]]);
  assert.deepEqual([slots[2].fuenteLocal, slots[2].fuenteVisitante], [91, 90]);
  assert.deepEqual([slots[3].fuenteLocal, slots[3].fuenteVisitante, slots[3].tipoLocal, slots[3].tipoVisitante], [90, 91, "perdedor", "perdedor"]);
});
