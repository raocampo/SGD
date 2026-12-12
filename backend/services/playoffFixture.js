const RONDAS = {
  2: ["final"],
  4: ["semifinal", "final"],
  8: ["4tos", "semifinal", "final"],
  16: ["8vos", "4tos", "semifinal", "final"],
  24: ["12vos", "8vos", "4tos", "semifinal", "final"],
  32: ["16vos", "8vos", "4tos", "semifinal", "final"],
};

function validarFixture(fixture, letras, porGrupo, tercerPuesto) {
  const rondas = Number.isInteger(fixture?.equipos) ? RONDAS[fixture.equipos] : null;
  const error = (mensaje) => Object.assign(new Error(mensaje), { statusCode: 400 });
  if (!rondas || !fixture?.rondas) throw error("Selecciona un tamaño y arma el fixture.");
  const orden = tercerPuesto && rondas.includes("semifinal") ? [...rondas, "tercer_puesto"] : rondas;
  const disponibles = new Set(letras.flatMap((letra) =>
    Array.from({ length: Math.min(32, Math.max(0, porGrupo || 0)) }, (_, i) => `${i + 1}${letra}`)
  ));
  let cantidad = fixture.equipos / 2;
  let fuentes = disponibles;
  const resultado = {};
  for (const [indice, ronda] of orden.entries()) {
    const filas = fixture.rondas[ronda];
    if (!Array.isArray(filas) || filas.length !== cantidad) throw error(`Completa los ${cantidad} partidos de ${ronda}.`);
    const usados = new Set();
    const numeros = new Set();
    resultado[ronda] = filas.map((fila) => {
      const { numero, local, visitante } = fila || {};
      if (!Number.isInteger(numero) || numero < 1 || numero > 2147483647 || numeros.has(numero)) {
        throw error(`Asigna números positivos y distintos en ${ronda}.`);
      }
      numeros.add(numero);
      for (const fuente of [local, visitante]) {
        if (!fuentes.has(fuente) || usados.has(fuente)) {
          throw error(`Revisa los cupos de ${ronda}. Cada fuente debe ser válida y se usa una sola vez por ronda.`);
        }
        usados.add(fuente);
      }
      return { numero, local, visitante };
    });
    fuentes = new Set(filas.map((_, i) => `G${i + 1}`));
    if (indice === 0 && fixture.equipos === 24) {
      ["MP1", "MP2", "MP3", "MP4"].forEach((cupo) => fuentes.add(cupo));
    }
    if (ronda === "final") fuentes = new Set(["P1", "P2"]);
    cantidad = ronda === "12vos" ? 8 : Math.max(1, cantidad / 2);
  }
  return { equipos: fixture.equipos, rondas: resultado };
}

function obtenerSembradoFixture(fixture, grupos) {
  const equipos = new Map(grupos.flatMap((grupo) => grupo.clasificados.map((fila) => [
    `${fila.slot_posicion}${String(grupo.grupo_letra).toUpperCase()}`, fila.equipo_id,
  ])));
  return Object.values(fixture.rondas)[0].flatMap(({ local, visitante }) =>
    [local, visitante].map((seed_ref) => ({ seed_ref, equipo_id: equipos.get(seed_ref) || null }))
  );
}

module.exports = { validarFixture, obtenerSembradoFixture };
