const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

function cargarModelo() {
  const module = { exports: {} };
  const fuente = fs.readFileSync(path.join(__dirname, "../models/Eliminatoria.js"), "utf8");
  vm.runInNewContext(fuente, { module, require: () => ({}) });
  module.exports._schemaAsegurado = true;
  return module.exports;
}

function crearClasificados() {
  return {
    grupos: ["D", "A", "C", "B"].map((grupo_letra) => ({
      grupo_letra,
      clasificados: Array.from({ length: 6 }, (_, i) => ({
        equipo_id: grupo_letra.charCodeAt(0) * 10 + i,
        slot_posicion: i + 1,
        seed_ref: `${i + 1}${grupo_letra}`,
      })),
    })),
  };
}

async function generarLlave(modelo, sembrados, opciones = {}) {
  const slots = [];
  const db = {
    async query(sql, args) {
      if (sql.startsWith("DELETE")) return {};
      if (sql.includes("INSERT INTO partidos_eliminatoria")) {
        const [, ronda, partido_numero, , , slot_local_id, slot_visitante_id, , fuente] = args;
        const slot = { id: slots.length + 1, ronda, partido_numero, slot_local_id, slot_visitante_id, fuente };
        slots.push(slot);
        return { rows: [slot] };
      }
      if (sql.includes("SET equipo_local_id")) {
        const [local, visitante, seed_local_ref, seed_visitante_ref, id] = args;
        Object.assign(slots[id - 1], { local, visitante, seed_local_ref, seed_visitante_ref });
        return {};
      }
      const [seed_local_ref, seed_visitante_ref, id] = args;
      Object.assign(slots[id - 1], { seed_local_ref, seed_visitante_ref });
      return {};
    },
  };
  modelo.obtenerPorEvento = async () => slots;
  return modelo.generarBracketPlantillaMejoresPerdedores12vos(1, sembrados, opciones, db);
}

test("Interempresarial reproduce los doceavos, las fuentes de avance y los cuatro cupos MP del fixture", async () => {
  const modelo = cargarModelo();
  const plantilla = "interempresarial_12vos";
  const sembrados = modelo.construirSembradoCrucesGrupos(crearClasificados(), [], plantilla);
  const slots = await generarLlave(modelo, sembrados, {
    plantilla_llave: plantilla,
    incluir_tercer_puesto: true,
  });
  const doceavos = slots.filter((slot) => slot.ronda === "12vos");
  assert.equal(new Set(doceavos.flatMap(({ local, visitante }) => [local, visitante])).size, 24);
  assert.deepEqual(doceavos.map((slot) => [slot.partido_numero, slot.seed_local_ref, slot.seed_visitante_ref]), [
    [1, "1A", "6D"], [2, "1B", "6C"], [3, "3C", "4B"], [4, "3D", "4A"],
    [5, "2B", "5C"], [6, "2A", "5D"], [7, "2D", "5A"], [8, "2C", "5B"],
    [9, "3A", "4D"], [10, "3B", "4C"], [11, "1C", "6B"], [12, "1D", "6A"],
  ]);
  const fuentes = (ronda) => slots.filter((slot) => slot.ronda === ronda).map((slot) => [
    slots[slot.slot_local_id - 1]?.partido_numero,
    slot.fuente === "mejor_perdedor" ? slot.seed_visitante_ref : slots[slot.slot_visitante_id - 1]?.partido_numero,
  ]);
  assert.deepEqual(fuentes("8vos"), [[1, "MP1"], [2, "MP2"], [3, 5], [4, 6], [7, 9], [8, 10], [11, "MP3"], [12, "MP4"]]);
  assert.deepEqual(fuentes("4tos"), [[1, 3], [2, 4], [5, 7], [6, 8]]);
  assert.deepEqual(fuentes("semifinal"), [[1, 3], [2, 4]]);
  assert.deepEqual(fuentes("final"), [[1, 2]]);
  assert.deepEqual(fuentes("tercer_puesto"), [[1, 2]]);
  assert.equal(slots.find((slot) => slot.ronda === "tercer_puesto").fuente, "perdedor");
});

test("la plantilla genérica conserva sus fuentes y la Interempresarial exige los 24 cupos", async () => {
  const modelo = cargarModelo();
  const clasificados = crearClasificados();
  const sembrados = modelo.construirSembradoCrucesGrupos(clasificados, [["A", "D"], ["B", "C"]], "mejores_perdedores_12vos");
  const slots = await generarLlave(modelo, sembrados);
  const octavos = slots.filter((slot) => slot.ronda === "8vos");
  assert.deepEqual(octavos.slice(0, 4).map((slot) => slot.seed_visitante_ref), ["MP4", "MP3", "MP2", "MP1"]);
  assert.deepEqual(octavos.slice(4).map((slot) => slot.slot_visitante_id), [12, 11, 10, 9]);
  clasificados.grupos[0].clasificados.pop();
  const incompletos = modelo.construirSembradoCrucesGrupos(clasificados, [], "interempresarial_12vos");
  await assert.rejects(generarLlave(modelo, incompletos, { plantilla_llave: "interempresarial_12vos" }), /24 clasificados/);
  assert.throws(() => modelo.validarFormatoInterempresarial("grupos", "tabla_unica", 6, ["A", "B", "C", "D"]), /Cruces entre grupos/);
  assert.throws(() => modelo.validarFormatoInterempresarial("grupos", "cruces_grupos", 5, ["A", "B", "C", "D"]), /seis clasificados/);
  assert.doesNotThrow(() => modelo.validarFormatoInterempresarial("grupos", "cruces_grupos", 6, ["D", "A", "B", "C"]));
});

test("con los doce resultados, MP1 a MP4 entran en P1, P2, P7 y P8 aunque los marcadores pendientes sean 0–0", async () => {
  const modelo = cargarModelo();
  const plantilla = "interempresarial_12vos";
  const sembrados = modelo.construirSembradoCrucesGrupos(crearClasificados(), [], plantilla);
  const slots = await generarLlave(modelo, sembrados, { plantilla_llave: plantilla });
  const doceavos = slots.filter((slot) => slot.ronda === "12vos");
  const octavos = slots.filter((slot) => slot.ronda === "8vos");
  for (const slot of doceavos) {
    Object.assign(slot, { equipo_local_id: slot.local, equipo_visitante_id: slot.visitante, ganador_id: slot.local });
  }
  for (const slot of octavos) {
    Object.assign(slot, { estado: "pendiente", resultado_local: 0, resultado_visitante: 0 });
  }

  const ranking = doceavos.map((slot) => ({ equipo_id: slot.visitante })).reverse();
  modelo.obtenerConfiguracionPlayoff = async () => ({ configuracion: { plantilla_llave: plantilla } });
  modelo.obtenerClasificadosPorGrupo = async () => ({});
  modelo.obtenerMapaEnfrentamientosDirectosEvento = async () => new Map();
  modelo.construirRankingGlobalClasificados = () => ranking;

  const asignaciones = [];
  const db = {
    async query(sql, args) {
      if (sql.includes("SELECT pe.*")) return { rows: [...doceavos, ...octavos] };
      assert.match(sql, /SET equipo_visitante_id/);
      asignaciones.push([slots[args[1] - 1].partido_numero, args[0]]);
      return {};
    },
  };
  const resultado = await modelo.sincronizarMejoresPerdedores12vos(1, db);
  assert.equal(resultado.aplicado, true);
  assert.deepEqual(asignaciones, [
    [1, ranking[0].equipo_id], [2, ranking[1].equipo_id],
    [7, ranking[2].equipo_id], [8, ranking[3].equipo_id],
  ]);
});
