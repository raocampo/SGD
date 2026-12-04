let finanzasState = {
  campeonatos: [],
  eventos: [],
  equipos: [],
  ultimoRecibo: null,
  ultimoMovimientos: [],
  ultimoMorosidad: [],
  ultimoEstadoCuenta: null,
  ultimoSanciones: {
    filas: [],
    resumen: null,
  },
  ultimoEjecutivo: {
    filas: [],
    resumen: null,
  },
  ultimoResumenEquipos: [],
  ultimaUtilidadPorRubro: null,
  ultimaInscripcionPorCategoria: null,
  ultimoMovimientosEquipo: {
    equipo_id: null,
    equipo_nombre: "",
    movimientos: [],
  },
  facturacionConfigPorOrganizador: {},
  esTecnico: false,
};

function obtenerNumeroSecuencial(valor, fallback = null) {
  const n = Number.parseInt(valor, 10);
  if (Number.isFinite(n) && n > 0) return n;
  const f = Number.parseInt(fallback, 10);
  if (Number.isFinite(f) && f > 0) return f;
  return null;
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.location.pathname.endsWith("finanzas.html")) return;
  await inicializarFinanzas();
});

async function inicializarFinanzas() {
  finanzasState.esTecnico = !!window.Auth?.isTecnico?.();
  aplicarPermisosFinanzasUI();
  bindEventosFinanzas();
  inicializarTogglesReportes();
  await cargarCatalogosFinanzas();
  inicializarGastosOperativos();
  inicializarFormPremios();
  poblarSelectCampeonatosGasto();
  await Promise.all([
    buscarMovimientosFinanzas(),
    cargarMorosidadFinanzas(),
    cargarSancionesFinancieras(),
    cargarResumenEjecutivoFinanzas(),
    cargarResumenPorEquipoFinanzas(),
    cargarUtilidadPorRubroFinanzas(),
    cargarEstadoCuentaActual(),
    cargarGastosOperativos(),
  ]);
}

function aplicarPermisosFinanzasUI() {
  if (!finanzasState.esTecnico) return;

  // Dirigente/tecnico (el jugador no entra a Finanzas) solo consultan lo de su propio
  // equipo: Estado de Cuenta, Morosidad y Sanciones (el backend ya acota
  // esos datos a sus equipos). El resto es gestion financiera exclusiva
  // del organizador -- el backend tambien la bloquea con 403, asi que
  // mostrarla aqui solo generaba pestañas rotas/confusas.
  const pestanasOcultas = [
    "fin-tab-filtros",
    "fin-tab-movimiento",
    "fin-tab-ejecutivo",
    "fin-tab-gastos",
    "fin-tab-movimientos",
  ];
  pestanasOcultas.forEach((tabId) => {
    const btn = document.querySelector(`.finanzas-main-tab[data-tab-target="${tabId}"]`);
    if (btn) btn.style.display = "none";
    const panel = document.getElementById(tabId);
    if (panel) panel.style.display = "none";
  });

  const btnRegistrarPremiosHeader = document.getElementById("btn-fin-header-registrar-premios");
  if (btnRegistrarPremiosHeader) btnRegistrarPremiosHeader.style.display = "none";

  const btnEmitirDocumento = document.getElementById("btn-fin-emitir-documento");
  if (btnEmitirDocumento) btnEmitirDocumento.style.display = "none";

  // "Filtros" (la pestaña activa por defecto) queda oculta -- arrancar en
  // Estado de Cuenta, que es donde de verdad pueden ver algo util.
  actualizarPestanasFinanzas("fin-tab-estado-cuenta");
}

function bindEventosFinanzas() {
  document
    .getElementById("btn-fin-buscar")
    ?.addEventListener("click", async () => {
      await Promise.all([
        buscarMovimientosFinanzas(),
        cargarMorosidadFinanzas(),
        cargarSancionesFinancieras(),
        cargarResumenEjecutivoFinanzas(),
        cargarResumenPorEquipoFinanzas(),
        cargarUtilidadPorRubroFinanzas(),
        cargarEstadoCuentaActual(),
      ]);
    });

  document.getElementById("btn-fin-recargar")?.addEventListener("click", async () => {
    await cargarCatalogosFinanzas();
    await Promise.all([
      buscarMovimientosFinanzas(),
      cargarMorosidadFinanzas(),
      cargarSancionesFinancieras(),
      cargarResumenEjecutivoFinanzas(),
      cargarResumenPorEquipoFinanzas(),
      cargarUtilidadPorRubroFinanzas(),
      cargarEstadoCuentaActual(),
      cargarGastosOperativos(),
    ]);
    mostrarNotificacion("Datos financieros recargados", "success");
  });

  document
    .getElementById("fin-campeonato")
    ?.addEventListener("change", () => {
      sincronizarSelectoresPorCampeonato();
      buscarMovimientosFinanzas();
      cargarMorosidadFinanzas();
      cargarSancionesFinancieras();
      cargarResumenEjecutivoFinanzas();
      cargarResumenPorEquipoFinanzas();
      cargarUtilidadPorRubroFinanzas();
      cargarEstadoCuentaActual();
      cargarGastosOperativos();
      poblarSelectCampeonatosGasto();
    });

  document
    .getElementById("fin-evento")
    ?.addEventListener("change", () => {
      buscarMovimientosFinanzas();
      cargarMorosidadFinanzas();
      cargarSancionesFinancieras();
      cargarResumenEjecutivoFinanzas();
      cargarResumenPorEquipoFinanzas();
      cargarUtilidadPorRubroFinanzas();
      cargarEstadoCuentaActual();
    });

  document
    .getElementById("fin-estado-campeonato")
    ?.addEventListener("change", () => {
      sincronizarSelectorEstadoCuenta();
      cargarEstadoCuentaActual();
    });
  document
    .getElementById("fin-estado-equipo")
    ?.addEventListener("change", () => cargarEstadoCuentaActual());

  document
    .getElementById("fin-form-movimiento")
    ?.addEventListener("submit", guardarMovimientoFinanzas);

  document
    .getElementById("mov-campeonato")
    ?.addEventListener("change", sincronizarFormularioMovimiento);

  document
    .getElementById("mov-evento")
    ?.addEventListener("change", sincronizarFormularioMovimiento);

  document
    .getElementById("mov-equipo")
    ?.addEventListener("change", () => {
      ajustarCategoriaSegunEquipoMovimiento();
      actualizarAvisoTipoMovimiento();
      cargarMovimientosEquipoFinanzas();
    });

  ["mov-tipo", "mov-concepto", "mov-estado"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", (ev) => actualizarAvisoTipoMovimiento(ev.target.id));
  });
  document.getElementById("mov-monto")?.addEventListener("input", () => actualizarAvisoTipoMovimiento());
  actualizarAvisoTipoMovimiento();

  document
    .getElementById("btn-fin-recibo-ultimo")
    ?.addEventListener("click", () => emitirReciboMovimiento(finanzasState.ultimoRecibo, true));
  document
    .getElementById("btn-fin-cancelar-edicion")
    ?.addEventListener("click", cancelarEdicionMovimientoFinanzas);
  document
    .getElementById("btn-fin-imprimir-estado")
    ?.addEventListener("click", imprimirReporteEstadoCuenta);
  document
    .getElementById("btn-fin-emitir-documento")
    ?.addEventListener("click", iniciarDocumentoDesdeEstadoCuenta);
  document
    .getElementById("btn-fin-imprimir-morosidad")
    ?.addEventListener("click", imprimirReporteMorosidad);
  document
    .getElementById("btn-fin-imprimir-movimientos")
    ?.addEventListener("click", imprimirReporteMovimientos);
  document
    .getElementById("btn-fin-imprimir-sanciones")
    ?.addEventListener("click", imprimirReporteSancionesFinancieras);
  document
    .getElementById("btn-fin-imprimir-ejecutivo")
    ?.addEventListener("click", imprimirReporteEjecutivoFinanzas);
  document
    .getElementById("btn-fin-imprimir-resumen-equipos")
    ?.addEventListener("click", imprimirReporteResumenEquipos);
  document
    .getElementById("btn-fin-registrar-premios")
    ?.addEventListener("click", abrirFormularioPremios);
  document
    .getElementById("btn-fin-header-registrar-premios")
    ?.addEventListener("click", abrirFormularioPremios);
}

// Atajo desde "Utilidad por Rubro": lleva a Gastos Operativos y abre el
// formulario DEDICADO de premios (campeonato + categoría + 1er/2do/3er/4to
// lugar) -- separado del formulario genérico de gastos, que ya no ofrece
// "premios" como tipo de gasto (partido y tipo de gasto no aplican acá:
// el rubro siempre es "premios").
function abrirFormularioPremios() {
  actualizarPestanasFinanzas("fin-tab-gastos");
  const wrapGasto = document.getElementById("fin-form-gasto-wrap");
  if (wrapGasto) wrapGasto.style.display = "none";
  limpiarFormPremios();
  const wrap = document.getElementById("fin-form-premios-wrap");
  if (wrap) wrap.style.display = "block";
  wrap?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const PREMIOS_PUESTOS = [
  { id: "premio-1", label: "Primer lugar" },
  { id: "premio-2", label: "Segundo lugar" },
  { id: "premio-3", label: "Tercer lugar" },
  { id: "premio-4", label: "Cuarto lugar" },
];

function inicializarFormPremios() {
  document.getElementById("premios-campeonato")?.addEventListener("change", sincronizarFormPremios);
  document.getElementById("btn-premios-cancelar")?.addEventListener("click", () => {
    limpiarFormPremios();
    document.getElementById("fin-form-premios-wrap").style.display = "none";
  });
  document.getElementById("fin-form-premios")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await guardarPremios();
  });
}

function limpiarFormPremios() {
  PREMIOS_PUESTOS.forEach((p) => {
    const el = document.getElementById(p.id);
    if (el) el.value = "";
  });

  const campSel = document.getElementById("premios-campeonato");
  const finCamp = document.getElementById("fin-campeonato");
  if (campSel) {
    campSel.innerHTML = "";
    (finanzasState.campeonatos || []).forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nombre;
      if (finCamp?.value && String(c.id) === String(finCamp.value)) opt.selected = true;
      campSel.appendChild(opt);
    });
  }
  sincronizarFormPremios();
}

function sincronizarFormPremios() {
  const campId = document.getElementById("premios-campeonato")?.value;
  const evSel = document.getElementById("premios-evento");
  if (!evSel) return;

  const eventos = (finanzasState.eventos || []).filter(
    (e) => String(e.campeonato_id) === String(campId)
  );
  evSel.innerHTML = '<option value="">Selecciona categoría</option>';
  eventos.forEach((ev) => {
    const opt = document.createElement("option");
    opt.value = ev.id;
    opt.textContent = ev.nombre;
    evSel.appendChild(opt);
  });
}

async function guardarPremios() {
  const campeonato_id = document.getElementById("premios-campeonato")?.value;
  const evento_id = document.getElementById("premios-evento")?.value;

  if (!campeonato_id) {
    mostrarNotificacion("Selecciona el campeonato", "warning");
    return;
  }
  if (!evento_id) {
    mostrarNotificacion("Selecciona la categoría", "warning");
    return;
  }

  const entradas = PREMIOS_PUESTOS.map((p) => ({
    ...p,
    monto: Number(document.getElementById(p.id)?.value || 0),
  })).filter((p) => p.monto > 0);

  if (!entradas.length) {
    mostrarNotificacion("Ingresa al menos un monto de premio", "warning");
    return;
  }

  try {
    await Promise.all(
      entradas.map((p) =>
        ApiClient.post("/finanzas/gastos", {
          campeonato_id,
          evento_id,
          categoria: "premios",
          descripcion: `Premio ${p.label.toLowerCase()}`,
          monto: p.monto,
        })
      )
    );
    document.getElementById("fin-form-premios-wrap").style.display = "none";
    limpiarFormPremios();
    await Promise.all([cargarGastosOperativos(), cargarUtilidadPorRubroFinanzas()]);
    const total = entradas.reduce((acc, p) => acc + p.monto, 0);
    mostrarNotificacion(`Premios registrados: $${total.toFixed(2)}`, "success");
  } catch (err) {
    mostrarNotificacion(err.message || "Error al guardar los premios", "error");
  }
}

function cambiarPestanaFinanzas(tabId) {
  actualizarPestanasFinanzas(tabId);
}

function actualizarPestanasFinanzas(tabId) {
  const objetivo = tabId || "fin-tab-filtros";

  document.querySelectorAll(".finanzas-main-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab-target") === objetivo);
  });

  document.querySelectorAll(".finanzas-tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === objetivo);
  });
}

function inicializarTogglesReportes() {
  configurarToggleReporte("btn-toggle-morosidad", "fin-morosidad-contenido", true);
  configurarToggleReporte("btn-toggle-movimientos", "fin-movimientos-contenido", true);
  configurarToggleReporte("btn-toggle-sanciones", "fin-sanciones-contenido", true);
  configurarToggleReporte("btn-toggle-ejecutivo", "fin-ejecutivo-contenido", true);
  configurarToggleReporte("btn-toggle-gastos", "fin-gastos-contenido", true);
}

function configurarToggleReporte(btnId, targetId, expandedInicial = true) {
  const btn = document.getElementById(btnId);
  const target = document.getElementById(targetId);
  if (!btn || !target) return;

  const icon = () => btn.querySelector("i");

  const renderEstado = (expanded) => {
    target.style.display = expanded ? "" : "none";
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    const i = icon();
    if (i) i.className = expanded ? "fas fa-times" : "fas fa-plus";
  };

  let expanded = expandedInicial;
  renderEstado(expanded);

  btn.addEventListener("click", () => {
    expanded = !expanded;
    renderEstado(expanded);
  });
}

async function cargarCatalogosFinanzas() {
  try {
    const [campR, evR, eqR] = await Promise.all([
      ApiClient.get("/campeonatos"),
      ApiClient.get("/eventos"),
      ApiClient.get("/equipos"),
    ]);

    finanzasState.campeonatos = campR.campeonatos || campR || [];
    finanzasState.eventos = evR.eventos || evR || [];
    finanzasState.equipos = eqR.equipos || eqR || [];

    llenarSelectCampeonatos("fin-campeonato", true);
    llenarSelectCampeonatos("mov-campeonato", false);
    llenarSelectCampeonatos("fin-estado-campeonato", false);
    if (finanzasState.esTecnico && finanzasState.equipos.length > 0) {
      const campeonatoUnico = Number(finanzasState.equipos[0].campeonato_id || 0);
      if (Number.isFinite(campeonatoUnico) && campeonatoUnico > 0) {
        const filtroCamp = document.getElementById("fin-campeonato");
        const movCamp = document.getElementById("mov-campeonato");
        const estadoCamp = document.getElementById("fin-estado-campeonato");
        if (filtroCamp) {
          filtroCamp.value = String(campeonatoUnico);
          filtroCamp.disabled = true;
        }
        if (movCamp) {
          movCamp.value = String(campeonatoUnico);
          movCamp.disabled = true;
        }
        if (estadoCamp) {
          estadoCamp.value = String(campeonatoUnico);
          estadoCamp.disabled = true;
        }
      }
    }
    sincronizarSelectoresPorCampeonato();
    sincronizarFormularioMovimiento();
    sincronizarSelectorEstadoCuenta();
  } catch (error) {
    console.error(error);
    mostrarNotificacion("Error cargando catalogos financieros", "error");
  }
}

function llenarSelectCampeonatos(id, includeAll) {
  const select = document.getElementById(id);
  if (!select) return;
  select.innerHTML = includeAll
    ? '<option value="">Todos</option>'
    : '<option value="">Selecciona campeonato</option>';

  finanzasState.campeonatos.forEach((c) => {
    const op = document.createElement("option");
    op.value = String(c.id);
    op.textContent = c.nombre || "Campeonato";
    select.appendChild(op);
  });
}

function sincronizarSelectoresPorCampeonato() {
  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const eventoSelect = document.getElementById("fin-evento");
  const equipoSelect = document.getElementById("fin-equipo");
  if (!eventoSelect || !equipoSelect) return;

  const eventosFiltrados = Number.isFinite(campeonatoId)
    ? finanzasState.eventos.filter((e) => Number(e.campeonato_id) === campeonatoId)
    : finanzasState.eventos;

  const equiposFiltrados = Number.isFinite(campeonatoId)
    ? finanzasState.equipos.filter((e) => Number(e.campeonato_id) === campeonatoId)
    : finanzasState.equipos;

  const prevEvento = eventoSelect.value;
  const prevEquipo = equipoSelect.value;

  eventoSelect.innerHTML = '<option value="">Todos</option>';
  eventosFiltrados.forEach((e) => {
    const op = document.createElement("option");
    op.value = String(e.id);
    op.textContent = e.nombre || "Categoría";
    eventoSelect.appendChild(op);
  });

  equipoSelect.innerHTML = '<option value="">Todos</option>';
  equiposFiltrados.forEach((e) => {
    const op = document.createElement("option");
    op.value = String(e.id);
    op.textContent = e.nombre || "Equipo";
    equipoSelect.appendChild(op);
  });

  if ([...eventoSelect.options].some((x) => x.value === prevEvento)) {
    eventoSelect.value = prevEvento;
  }
  if ([...equipoSelect.options].some((x) => x.value === prevEquipo)) {
    equipoSelect.value = prevEquipo;
  }

  if (finanzasState.esTecnico) {
    const equipoOpciones = [...equipoSelect.options].filter((x) => x.value);
    if (equipoOpciones.length === 1) {
      equipoSelect.value = equipoOpciones[0].value;
    }
  }
}

function sincronizarFormularioMovimiento() {
  const campeonatoId = Number.parseInt(
    document.getElementById("mov-campeonato")?.value || "",
    10
  );

  const eventoSelect = document.getElementById("mov-evento");
  const equipoSelect = document.getElementById("mov-equipo");
  if (!eventoSelect || !equipoSelect) return;

  const eventosFiltrados = Number.isFinite(campeonatoId)
    ? finanzasState.eventos.filter((e) => Number(e.campeonato_id) === campeonatoId)
    : [];

  const equiposCampeonato = Number.isFinite(campeonatoId)
    ? finanzasState.equipos.filter((e) => Number(e.campeonato_id) === campeonatoId)
    : [];

  const prevEvento = eventoSelect.value;
  const prevEquipo = equipoSelect.value;

  eventoSelect.innerHTML = '<option value="">Sin categoría</option>';
  eventosFiltrados.forEach((e) => {
    const op = document.createElement("option");
    op.value = String(e.id);
    op.textContent = e.nombre || "Categoría";
    eventoSelect.appendChild(op);
  });
  if ([...eventoSelect.options].some((x) => x.value === prevEvento)) {
    eventoSelect.value = prevEvento;
  }

  // Con una categoría elegida, solo sus equipos inscritos: evita registrar a
  // un equipo de otra categoría con nombre parecido. Sin categoría, todos,
  // con su categoría al lado del nombre.
  const eventoId = Number.parseInt(eventoSelect.value || "", 10);
  const nombresEvento = new Map(eventosFiltrados.map((e) => [Number(e.id), e.nombre || "Categoría"]));
  const categoriasDe = (eq) => (Array.isArray(eq.evento_ids) ? eq.evento_ids.map(Number) : []);
  const equiposFiltrados = Number.isFinite(eventoId)
    ? equiposCampeonato.filter((eq) => {
        const cats = categoriasDe(eq);
        return !cats.length || cats.includes(eventoId);
      })
    : equiposCampeonato;

  equipoSelect.innerHTML = '<option value="">Selecciona equipo</option>';
  equiposFiltrados.forEach((e) => {
    const op = document.createElement("option");
    op.value = String(e.id);
    const cats = categoriasDe(e).map((id) => nombresEvento.get(id)).filter(Boolean);
    op.textContent = !Number.isFinite(eventoId) && cats.length
      ? `${e.nombre || "Equipo"} — ${cats.join(", ")}`
      : e.nombre || "Equipo";
    equipoSelect.appendChild(op);
  });

  // Editando (equipo bloqueado): el equipo del movimiento no cambia aunque se
  // elija otra categoría, así que siempre se conserva en la lista.
  if (prevEquipo && equipoSelect.disabled && ![...equipoSelect.options].some((x) => x.value === prevEquipo)) {
    const equipo = equiposCampeonato.find((e) => String(e.id) === String(prevEquipo));
    const op = document.createElement("option");
    op.value = String(prevEquipo);
    op.textContent = `${equipo?.nombre || "Equipo"} (no es de esta categoría)`;
    equipoSelect.appendChild(op);
  }
  if ([...equipoSelect.options].some((x) => x.value === prevEquipo)) {
    equipoSelect.value = prevEquipo;
  }
}

// Al elegir equipo: si la categoría está vacía o no es una del equipo, se
// pone la del equipo (si tiene una sola). Así no queda la categoría del
// movimiento anterior.
function ajustarCategoriaSegunEquipoMovimiento() {
  const eventoSelect = document.getElementById("mov-evento");
  const equipoSelect = document.getElementById("mov-equipo");
  if (!eventoSelect || !equipoSelect) return;
  const equipo = finanzasState.equipos.find((e) => String(e.id) === String(equipoSelect.value));
  const cats = Array.isArray(equipo?.evento_ids) ? equipo.evento_ids.map(Number) : [];
  if (!equipo || !cats.length) return;
  const actual = Number.parseInt(eventoSelect.value || "", 10);
  if (Number.isFinite(actual) && cats.includes(actual)) return;
  if (cats.length === 1 && [...eventoSelect.options].some((o) => o.value === String(cats[0]))) {
    eventoSelect.value = String(cats[0]);
    sincronizarFormularioMovimiento();
    equipoSelect.value = String(equipo.id);
  }
}

// ─── Cargo vs Abono ─────────────────────────────────────────────────────────
// El saldo de un equipo es cargos - abonos (sin anulados); el estado de un
// cargo no lo descuenta. El 04-dic-2026 un pago de Banco de Loja se registró
// tres veces como «cargo» (con estado pagado y método de pago) y la deuda
// subió en vez de bajar. Estas ayudas lo hacen visible antes de guardar.

const ESTADOS_CARGO_POR_COBRAR = new Set(["pendiente", "parcial", "vencido"]);

function calcularSaldoMovimientosEquipo(movimientos = [], { excluirId = null, filtro = null } = {}) {
  let cargos = 0;
  let abonos = 0;
  (Array.isArray(movimientos) ? movimientos : []).forEach((m) => {
    if (String(m.estado || "").toLowerCase() === "anulado") return;
    if (excluirId && Number(m.id) === Number(excluirId)) return;
    if (filtro && !filtro(m)) return;
    const monto = Number(m.monto) || 0;
    if (m.tipo_movimiento === "cargo") cargos += monto;
    else if (m.tipo_movimiento === "abono") abonos += monto;
  });
  const r = (n) => Math.round(n * 100) / 100;
  return { cargos: r(cargos), abonos: r(abonos), saldo: r(cargos - abonos) };
}

function describirSaldoEquipo(saldo) {
  if (saldo > 0.004) return `debe ${formatoMoneda(saldo)}`;
  if (saldo < -0.004) return `saldo a favor ${formatoMoneda(-saldo)}`;
  return "al día";
}

function obtenerMovimientoEnEdicionId() {
  const id = Number.parseInt(document.getElementById("mov-id")?.value || "", 10);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function actualizarAvisoTipoMovimiento(origenCambio = "") {
  const tipoSel = document.getElementById("mov-tipo");
  const conceptoSel = document.getElementById("mov-concepto");
  const estadoSel = document.getElementById("mov-estado");
  const aviso = document.getElementById("mov-aviso-saldo");
  if (!tipoSel || !conceptoSel || !estadoSel) return;

  const enEdicionId = obtenerMovimientoEnEdicionId();

  // Un pago siempre es abono.
  if (origenCambio === "mov-concepto" && conceptoSel.value === "pago" && tipoSel.value !== "abono") {
    tipoSel.value = "abono";
    mostrarNotificacion("Concepto «Pago»: se registra como Abono, que descuenta la deuda del equipo.", "info");
  }
  const esCargo = tipoSel.value === "cargo";

  const optPago = conceptoSel.querySelector('option[value="pago"]');
  if (optPago) optPago.disabled = esCargo;
  if (origenCambio === "mov-tipo" && esCargo && conceptoSel.value === "pago") {
    conceptoSel.value = "otro";
    mostrarNotificacion("Un cargo no puede tener concepto «Pago». Si el equipo está pagando, usa Abono / Pago.", "warning");
  }

  // Crear un cargo «pagado» no descuenta nada; solo se permite marcar
  // pagado un cargo que ya existía (orden administrativo, al editar).
  const optPagado = estadoSel.querySelector('option[value="pagado"]');
  const permiteCargoPagado = Boolean(enEdicionId) && tipoSel.dataset.tipoOriginal === "cargo";
  if (optPagado) optPagado.disabled = esCargo && !permiteCargoPagado;
  if (optPagado?.disabled && estadoSel.value === "pagado") estadoSel.value = "";

  if (!aviso) return;
  aviso.hidden = false;
  if (!tipoSel.value) {
    aviso.className = "fin-mov-aviso-saldo";
    aviso.innerHTML =
      "Elige el <strong>Tipo</strong>: <strong>Abono / Pago</strong> si el equipo está pagando; " +
      "<strong>Cargo</strong> si se le cobra algo nuevo (multa, inscripción, arbitraje).";
    return;
  }

  let detalleSaldo = "";
  const equipoId = Number.parseInt(document.getElementById("mov-equipo")?.value || "", 10);
  const datos = finanzasState.ultimoMovimientosEquipo;
  if (Number.isFinite(equipoId) && Number(datos?.equipo_id) === equipoId) {
    const { saldo } = calcularSaldoMovimientosEquipo(datos.movimientos, { excluirId: enEdicionId });
    const monto = Number.parseFloat(document.getElementById("mov-monto")?.value || "") || 0;
    const despues = esCargo ? saldo + monto : saldo - monto;
    detalleSaldo = ` Hoy el equipo <strong>${describirSaldoEquipo(saldo)}</strong>`;
    if (monto > 0) detalleSaldo += ` → después de guardar: <strong>${describirSaldoEquipo(despues)}</strong>`;
    detalleSaldo += ".";
    if (!esCargo && monto > 0 && despues < -0.004) {
      detalleSaldo += "<br>Atención: el abono supera lo que debe el equipo; quedará saldo a favor.";
    }
  }

  aviso.className = `fin-mov-aviso-saldo ${esCargo ? "es-cargo" : "es-abono"}`;
  aviso.innerHTML = esCargo
    ? `<strong>Cargo:</strong> aumenta lo que debe el equipo. No lo uses para registrar un pago.${detalleSaldo}`
    : `<strong>Abono / Pago:</strong> descuenta lo que debe el equipo y emite el recibo de pago.${detalleSaldo}`;
}

// «Pagar» desde Movimientos del Equipo: deja el formulario listo como abono
// del mismo rubro, por lo que falta pagar de él.
function prepararPagoDeCargoFinanzas(movimientoId) {
  const movimientos = finanzasState.ultimoMovimientosEquipo?.movimientos || [];
  const cargo = movimientos.find((m) => Number(m.id) === Number(movimientoId));
  if (!cargo || cargo.tipo_movimiento !== "cargo") {
    mostrarNotificacion("No se encontró el cargo para registrar su pago", "warning");
    return;
  }

  const { saldo: saldoRubro } = calcularSaldoMovimientosEquipo(movimientos, {
    filtro: (m) =>
      m.concepto === cargo.concepto && String(m.evento_id || "") === String(cargo.evento_id || ""),
  });
  if (saldoRubro <= 0) {
    mostrarNotificacion(
      `El rubro «${cargo.concepto}» de este equipo ya está cubierto por abonos (saldo ${formatoMoneda(saldoRubro)}).`,
      "info"
    );
    return;
  }

  cancelarEdicionMovimientoFinanzas();
  document.getElementById("mov-campeonato").value = String(cargo.campeonato_id || "");
  sincronizarFormularioMovimiento();
  document.getElementById("mov-evento").value = String(cargo.evento_id || "");
  sincronizarFormularioMovimiento();
  const equipoSelect = document.getElementById("mov-equipo");
  if (![...equipoSelect.options].some((o) => o.value === String(cargo.equipo_id))) {
    const op = document.createElement("option");
    op.value = String(cargo.equipo_id || "");
    op.textContent = cargo.equipo_nombre || "Equipo";
    equipoSelect.appendChild(op);
  }
  equipoSelect.value = String(cargo.equipo_id || "");

  document.getElementById("mov-tipo").value = "abono";
  document.getElementById("mov-concepto").value = cargo.concepto || "otro";
  document.getElementById("mov-monto").value = Math.min(Number(cargo.monto) || 0, saldoRubro).toFixed(2);
  document.getElementById("mov-estado").value = "";
  document.getElementById("mov-fecha").value = new Date().toLocaleDateString("en-CA");
  document.getElementById("mov-descripcion").value =
    `Pago de ${cargo.concepto}${cargo.descripcion ? ` — ${cargo.descripcion}` : ""}`;
  actualizarAvisoTipoMovimiento();

  actualizarPestanasFinanzas("fin-tab-movimiento");
  document.getElementById("fin-card-movimiento")?.scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("mov-metodo")?.focus();
}

// Filtro dedicado de la pestaña "Estado de Cuenta": independiente del
// filtro global de "Filtros" (fin-campeonato/fin-equipo), para poder
// buscar el estado de cuenta de un equipo sin tener que ir a otra
// pestaña primero.
function sincronizarSelectorEstadoCuenta() {
  const campeonatoId = Number.parseInt(
    document.getElementById("fin-estado-campeonato")?.value || "",
    10
  );
  const equipoSelect = document.getElementById("fin-estado-equipo");
  if (!equipoSelect) return;

  const equiposFiltrados = Number.isFinite(campeonatoId)
    ? finanzasState.equipos.filter((e) => Number(e.campeonato_id) === campeonatoId)
    : [];

  const prevEquipo = equipoSelect.value;

  equipoSelect.innerHTML = '<option value="">Selecciona equipo</option>';
  equiposFiltrados.forEach((e) => {
    const op = document.createElement("option");
    op.value = String(e.id);
    op.textContent = e.nombre || "Equipo";
    equipoSelect.appendChild(op);
  });

  if ([...equipoSelect.options].some((x) => x.value === prevEquipo)) {
    equipoSelect.value = prevEquipo;
  }

  if (finanzasState.esTecnico) {
    const equipoOpciones = [...equipoSelect.options].filter((x) => x.value);
    if (equipoOpciones.length === 1) {
      equipoSelect.value = equipoOpciones[0].value;
      equipoSelect.disabled = true;
    }
  }
}

async function buscarMovimientosFinanzas() {
  const params = {
    campeonato_id: document.getElementById("fin-campeonato")?.value || "",
    evento_id: document.getElementById("fin-evento")?.value || "",
    equipo_id: document.getElementById("fin-equipo")?.value || "",
    tipo_movimiento: document.getElementById("fin-tipo")?.value || "",
    estado: document.getElementById("fin-estado")?.value || "",
    desde: document.getElementById("fin-desde")?.value || "",
    hasta: document.getElementById("fin-hasta")?.value || "",
    limit: 500,
  };

  const cont = document.getElementById("fin-movimientos-contenido");
  if (cont) cont.innerHTML = renderCargando("Cargando movimientos...");

  try {
    const gastosMovParams = new URLSearchParams();
    if (params.campeonato_id) gastosMovParams.append("campeonato_id", params.campeonato_id);
    if (params.desde) gastosMovParams.append("desde", params.desde);
    if (params.hasta) gastosMovParams.append("hasta", params.hasta);

    const [resp, gastosMovResp] = await Promise.all([
      FinanzasAPI.listarMovimientos(params),
      (params.tipo_movimiento && params.tipo_movimiento !== "egreso")
        ? Promise.resolve({ gastos: [] })
        : ApiClient.get(`/finanzas/gastos${gastosMovParams.toString() ? "?" + gastosMovParams.toString() : ""}`).catch(() => ({ gastos: [] })),
    ]);

    const movimientos = resp.movimientos || [];
    const gastosMov = (gastosMovResp.gastos || []).map((g) => ({
      id: `gasto_${g.id}`,
      fecha_movimiento: g.fecha_gasto,
      campeonato_nombre: g.campeonato_nombre,
      evento_nombre: g.evento_nombre || "—",
      equipo_nombre: "—",
      tipo_movimiento: "egreso",
      concepto: g.categoria,
      monto: g.monto,
      estado: "registrado",
      descripcion: g.descripcion || "—",
      _es_gasto: true,
    }));

    const todos = !params.tipo_movimiento || params.tipo_movimiento === "egreso"
      ? [...movimientos, ...gastosMov].sort((a, b) => {
          const fa = new Date(a.fecha_movimiento || 0);
          const fb = new Date(b.fecha_movimiento || 0);
          return fb - fa;
        })
      : movimientos;

    finanzasState.ultimoMovimientos = todos;
    renderTablaMovimientos(todos);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoMovimientos = [];
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo cargar");
  }
}

async function cargarMorosidadFinanzas() {
  const params = {
    campeonato_id: document.getElementById("fin-campeonato")?.value || "",
    evento_id: document.getElementById("fin-evento")?.value || "",
  };
  const cont = document.getElementById("fin-morosidad-contenido");
  if (cont) cont.innerHTML = renderCargando("Calculando morosidad...");

  try {
    const resp = await FinanzasAPI.morosidad(params);
    const equipos = resp.equipos || [];
    finanzasState.ultimoMorosidad = equipos;
    renderMorosidad(equipos);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoMorosidad = [];
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo calcular morosidad");
  }
}

function clasificarMultaSancion(mov = {}) {
  const origenClave = String(mov.origen_clave || "").toLowerCase();
  const descripcion = String(mov.descripcion || "").toLowerCase();
  const referencia = String(mov.referencia || "").toLowerCase();
  const combinado = `${origenClave} ${descripcion} ${referencia}`;

  if (
    origenClave.includes(":ta:") ||
    combinado.includes("amarilla") ||
    combinado.includes("tarjeta amarilla") ||
    combinado.includes("ta ")
  ) {
    return "ta";
  }

  if (
    origenClave.includes(":tr:") ||
    combinado.includes("roja") ||
    combinado.includes("tarjeta roja") ||
    combinado.includes("tr ")
  ) {
    return "tr";
  }

  return "otras";
}

function calcularConsolidadoSanciones(movimientos = []) {
  const mapa = new Map();

  (Array.isArray(movimientos) ? movimientos : []).forEach((mov) => {
    if (String(mov.estado || "").toLowerCase() === "anulado") return;
    if (String(mov.concepto || "").toLowerCase() !== "multa") return;

    const equipoId = Number.parseInt(mov.equipo_id, 10);
    const equipoNombre = String(mov.equipo_nombre || "Equipo").trim() || "Equipo";
    const clave = Number.isFinite(equipoId) && equipoId > 0 ? `id:${equipoId}` : `nombre:${equipoNombre}`;

    if (!mapa.has(clave)) {
      mapa.set(clave, {
        equipo_id: Number.isFinite(equipoId) ? equipoId : null,
        equipo_nombre: equipoNombre,
        ta: { cargo: 0, abono: 0, saldo: 0 },
        tr: { cargo: 0, abono: 0, saldo: 0 },
        otras: { cargo: 0, abono: 0, saldo: 0 },
      });
    }

    const fila = mapa.get(clave);
    const bucket = clasificarMultaSancion(mov);
    const tipo = String(mov.tipo_movimiento || "").toLowerCase();
    const monto = Number.parseFloat(mov.monto || 0);
    if (!Number.isFinite(monto) || monto <= 0) return;

    if (tipo === "abono") fila[bucket].abono += monto;
    else fila[bucket].cargo += monto;
  });

  const filas = Array.from(mapa.values()).map((fila) => {
    ["ta", "tr", "otras"].forEach((k) => {
      fila[k].cargo = Number(fila[k].cargo.toFixed(2));
      fila[k].abono = Number(fila[k].abono.toFixed(2));
      fila[k].saldo = Number(Math.max(fila[k].cargo - fila[k].abono, 0).toFixed(2));
    });

    fila.total_saldo = Number((fila.ta.saldo + fila.tr.saldo + fila.otras.saldo).toFixed(2));
    fila.total_cargos = Number((fila.ta.cargo + fila.tr.cargo + fila.otras.cargo).toFixed(2));
    fila.total_abonos = Number((fila.ta.abono + fila.tr.abono + fila.otras.abono).toFixed(2));
    return fila;
  });

  filas.sort((a, b) => {
    if (b.total_saldo !== a.total_saldo) return b.total_saldo - a.total_saldo;
    return String(a.equipo_nombre || "").localeCompare(String(b.equipo_nombre || ""), "es", {
      sensitivity: "base",
    });
  });

  const resumen = filas.reduce(
    (acc, fila) => {
      acc.equipos += 1;
      acc.ta.cargo += fila.ta.cargo;
      acc.ta.abono += fila.ta.abono;
      acc.tr.cargo += fila.tr.cargo;
      acc.tr.abono += fila.tr.abono;
      acc.otras.cargo += fila.otras.cargo;
      acc.otras.abono += fila.otras.abono;
      return acc;
    },
    {
      equipos: 0,
      ta: { cargo: 0, abono: 0, saldo: 0 },
      tr: { cargo: 0, abono: 0, saldo: 0 },
      otras: { cargo: 0, abono: 0, saldo: 0 },
      total_saldo: 0,
    }
  );

  ["ta", "tr", "otras"].forEach((k) => {
    resumen[k].cargo = Number(resumen[k].cargo.toFixed(2));
    resumen[k].abono = Number(resumen[k].abono.toFixed(2));
    resumen[k].saldo = Number(Math.max(resumen[k].cargo - resumen[k].abono, 0).toFixed(2));
  });
  resumen.total_saldo = Number((resumen.ta.saldo + resumen.tr.saldo + resumen.otras.saldo).toFixed(2));

  return { filas, resumen };
}

async function cargarSancionesFinancieras() {
  const params = {
    campeonato_id: document.getElementById("fin-campeonato")?.value || "",
    evento_id: document.getElementById("fin-evento")?.value || "",
    equipo_id: document.getElementById("fin-equipo")?.value || "",
    concepto: "multa",
    incluir_sistema: "true",
    limit: 2000,
  };

  const cont = document.getElementById("fin-sanciones-contenido");
  if (cont) cont.innerHTML = renderCargando("Cargando consolidado de sanciones...");

  try {
    const resp = await FinanzasAPI.listarMovimientos(params);
    const movimientos = resp.movimientos || [];
    const consolidado = calcularConsolidadoSanciones(movimientos);
    finanzasState.ultimoSanciones = consolidado;
    renderTablaSancionesFinancieras(consolidado.filas, consolidado.resumen);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoSanciones = { filas: [], resumen: null };
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo cargar sanciones financieras");
  }
}

function calcularResumenEjecutivoPorCampeonato(movimientos = [], gastos = []) {
  const mapa = new Map();

  (Array.isArray(movimientos) ? movimientos : []).forEach((mov) => {
    if (String(mov.estado || "").toLowerCase() === "anulado") return;

    const campId = Number.parseInt(mov.campeonato_id, 10);
    const campNombre = String(mov.campeonato_nombre || "Campeonato").trim() || "Campeonato";
    const clave = Number.isFinite(campId) && campId > 0 ? `id:${campId}` : `nombre:${campNombre}`;

    if (!mapa.has(clave)) {
      mapa.set(clave, {
        campeonato_id: Number.isFinite(campId) ? campId : null,
        campeonato_nombre: campNombre,
        equipos_ids: new Set(),
        total_cargos: 0,
        total_abonos: 0,
        inscripcion_cargos: 0,
        arbitraje_cargos: 0,
        multas_saldo: 0,
        total_gastos: 0,
      });
    }

    const fila = mapa.get(clave);
    const equipoId = Number.parseInt(mov.equipo_id, 10);
    const equipoNombre = String(mov.equipo_nombre || "").trim();
    if (Number.isFinite(equipoId) && equipoId > 0) fila.equipos_ids.add(`id:${equipoId}`);
    else if (equipoNombre) fila.equipos_ids.add(`nombre:${equipoNombre}`);

    const monto = Number.parseFloat(mov.monto || 0);
    if (!Number.isFinite(monto) || monto <= 0) return;

    const tipo = String(mov.tipo_movimiento || "").toLowerCase();
    const concepto = String(mov.concepto || "").toLowerCase();
    const esCargo = tipo !== "abono";

    if (esCargo) fila.total_cargos += monto;
    else fila.total_abonos += monto;

    if (concepto === "inscripcion" && esCargo) fila.inscripcion_cargos += monto;
    if (concepto === "arbitraje" && esCargo) fila.arbitraje_cargos += monto;

    if (concepto === "multa") {
      if (esCargo) fila.multas_saldo += monto;
      else fila.multas_saldo -= monto;
    }
  });

  // Acumular gastos por campeonato
  (Array.isArray(gastos) ? gastos : []).forEach((g) => {
    const campId = Number.parseInt(g.campeonato_id, 10);
    const campNombre = String(g.campeonato_nombre || "Campeonato").trim() || "Campeonato";
    const clave = Number.isFinite(campId) && campId > 0 ? `id:${campId}` : `nombre:${campNombre}`;
    if (mapa.has(clave)) {
      mapa.get(clave).total_gastos += Number(g.monto || 0);
    } else {
      mapa.set(clave, {
        campeonato_id: Number.isFinite(campId) ? campId : null,
        campeonato_nombre: campNombre,
        equipos_ids: new Set(),
        total_cargos: 0,
        total_abonos: 0,
        inscripcion_cargos: 0,
        arbitraje_cargos: 0,
        multas_saldo: 0,
        total_gastos: Number(g.monto || 0),
      });
    }
  });

  const filas = Array.from(mapa.values()).map((fila) => {
    const equipos = fila.equipos_ids.size;
    const totalCargos = Number(fila.total_cargos.toFixed(2));
    const totalAbonos = Number(fila.total_abonos.toFixed(2));
    const saldo = Number(Math.max(totalCargos - totalAbonos, 0).toFixed(2));
    const multasSaldo = Number(Math.max(fila.multas_saldo, 0).toFixed(2));
    const totalGastos = Number(fila.total_gastos.toFixed(2));
    const utilidad = Number((totalAbonos - totalGastos).toFixed(2));

    return {
      campeonato_id: fila.campeonato_id,
      campeonato_nombre: fila.campeonato_nombre,
      equipos,
      total_cargos: totalCargos,
      total_abonos: totalAbonos,
      saldo,
      inscripcion_cargos: Number(fila.inscripcion_cargos.toFixed(2)),
      arbitraje_cargos: Number(fila.arbitraje_cargos.toFixed(2)),
      multas_saldo: multasSaldo,
      total_gastos: totalGastos,
      utilidad,
    };
  });

  filas.sort((a, b) => {
    if (b.saldo !== a.saldo) return b.saldo - a.saldo;
    return String(a.campeonato_nombre || "").localeCompare(
      String(b.campeonato_nombre || ""),
      "es",
      { sensitivity: "base" }
    );
  });

  const resumen = filas.reduce(
    (acc, fila) => {
      acc.campeonatos += 1;
      acc.equipos += fila.equipos;
      acc.total_cargos += fila.total_cargos;
      acc.total_abonos += fila.total_abonos;
      acc.saldo += fila.saldo;
      acc.multas_saldo += fila.multas_saldo;
      acc.total_gastos += fila.total_gastos;
      acc.utilidad += fila.utilidad;
      return acc;
    },
    {
      campeonatos: 0,
      equipos: 0,
      total_cargos: 0,
      total_abonos: 0,
      saldo: 0,
      multas_saldo: 0,
      total_gastos: 0,
      utilidad: 0,
    }
  );

  Object.keys(resumen).forEach((k) => {
    if (k === "campeonatos" || k === "equipos") return;
    resumen[k] = Number(resumen[k].toFixed(2));
  });

  return { filas, resumen };
}

async function cargarResumenEjecutivoFinanzas() {
  // El Resumen Ejecutivo es el acumulado COMPLETO del campeonato (desde que
  // se crea hasta que se da por finalizado) -- a propósito NO se filtra por
  // fecha, aunque el usuario haya puesto un rango Desde/Hasta en "Filtros"
  // para otra vista (ej. Movimientos Financieros). Un corte por mes/día es
  // util para estadísticas, no para saber la utilidad real del campeonato.
  const params = {
    campeonato_id: document.getElementById("fin-campeonato")?.value || "",
    evento_id: document.getElementById("fin-evento")?.value || "",
    tipo_movimiento: document.getElementById("fin-tipo")?.value || "",
    estado: document.getElementById("fin-estado")?.value || "",
    incluir_sistema: "true",
    limit: 5000,
  };

  const cont = document.getElementById("fin-ejecutivo-contenido");
  if (cont) cont.innerHTML = renderCargando("Cargando resumen ejecutivo...");

  try {
    const gastosParams = new URLSearchParams();
    if (params.campeonato_id) gastosParams.append("campeonato_id", params.campeonato_id);

    const [resp, gastosResp] = await Promise.all([
      FinanzasAPI.listarMovimientos(params),
      ApiClient.get(`/finanzas/gastos${gastosParams.toString() ? "?" + gastosParams.toString() : ""}`).catch(() => ({ gastos: [] })),
    ]);
    const movimientos = resp.movimientos || [];
    const gastos = gastosResp.gastos || [];
    const consolidado = calcularResumenEjecutivoPorCampeonato(movimientos, gastos);
    finanzasState.ultimoEjecutivo = consolidado;
    renderResumenEjecutivoFinanzas(consolidado.filas, consolidado.resumen);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoEjecutivo = { filas: [], resumen: null };
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo cargar el resumen ejecutivo.");
  }
}

async function cargarResumenPorEquipoFinanzas() {
  const campeonatoId = document.getElementById("fin-campeonato")?.value || "";
  const cont = document.getElementById("fin-resumen-equipos-contenido");

  if (!campeonatoId) {
    finanzasState.ultimoResumenEquipos = [];
    if (cont) {
      cont.innerHTML = renderVacio(
        "Selecciona un campeonato en los filtros para ver el resumen por equipo."
      );
    }
    return;
  }

  const params = {
    campeonato_id: campeonatoId,
    evento_id: document.getElementById("fin-evento")?.value || "",
    equipo_id: document.getElementById("fin-equipo")?.value || "",
  };

  if (cont) cont.innerHTML = renderCargando("Cargando resumen por equipo...");

  try {
    const resp = await FinanzasAPI.resumenEquipos(params);
    const equipos = resp.equipos || [];
    finanzasState.ultimoResumenEquipos = equipos;
    renderTablaResumenEquipos(equipos);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoResumenEquipos = [];
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo cargar el resumen por equipo.");
  }
}

async function cargarUtilidadPorRubroFinanzas() {
  // La tabla por categoría se recarga siempre junto con la utilidad por rubro
  // (cambio de filtros, alta/edición de premios), así ambas cuadran.
  cargarInscripcionPorCategoriaFinanzas();
  const campeonatoId = document.getElementById("fin-campeonato")?.value || "";
  const cont = document.getElementById("fin-utilidad-rubro-contenido");

  if (!campeonatoId) {
    finanzasState.ultimaUtilidadPorRubro = null;
    if (cont) {
      cont.innerHTML = renderVacio(
        "Selecciona un campeonato en los filtros para ver la utilidad por rubro."
      );
    }
    return;
  }

  if (cont) cont.innerHTML = renderCargando("Calculando utilidad por rubro...");

  try {
    const resp = await FinanzasAPI.utilidadPorRubro({ campeonato_id: campeonatoId });
    finanzasState.ultimaUtilidadPorRubro = resp;
    renderUtilidadPorRubro(resp);
  } catch (error) {
    console.error(error);
    finanzasState.ultimaUtilidadPorRubro = null;
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo calcular la utilidad por rubro.");
  }
}

function renderUtilidadPorRubro(data) {
  const cont = document.getElementById("fin-utilidad-rubro-contenido");
  if (!cont) return;

  const rubros = Array.isArray(data?.rubros) ? data.rubros : [];
  if (!rubros.length) {
    cont.innerHTML = renderVacio("No hay datos para calcular la utilidad por rubro.");
    return;
  }

  const rows = rubros
    .map((r) => {
      return `
        <tr>
          <td>${escaparHtml(r.label || r.clave || "-")}</td>
          <td>${formatoMoneda(r.ingresos)}</td>
          <td>${formatoMoneda(r.egresos)}</td>
          <td class="${r.utilidad > 0 ? "fin-saldo-ok" : r.utilidad < 0 ? "fin-saldo-deuda" : ""}">${formatoMoneda(r.utilidad)}</td>
        </tr>
      `;
    })
    .join("");

  const total = data?.total || { ingresos: 0, egresos: 0, utilidad: 0 };

  cont.innerHTML = `
    <table class="fin-tabla-rubros">
      <thead>
        <tr>
          <th>Rubro</th>
          <th>Ingresos</th>
          <th>Egresos</th>
          <th>Utilidad</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr>
          <td>Total</td>
          <td>${formatoMoneda(total.ingresos)}</td>
          <td>${formatoMoneda(total.egresos)}</td>
          <td class="${total.utilidad > 0 ? "fin-saldo-ok" : total.utilidad < 0 ? "fin-saldo-deuda" : ""}">${formatoMoneda(total.utilidad)}</td>
        </tr>
      </tfoot>
    </table>
  `;
}

async function cargarInscripcionPorCategoriaFinanzas() {
  const campeonatoId = document.getElementById("fin-campeonato")?.value || "";
  const cont = document.getElementById("fin-inscripcion-categoria-contenido");
  if (!cont) return;

  if (!campeonatoId) {
    finanzasState.ultimaInscripcionPorCategoria = null;
    cont.innerHTML = renderVacio(
      "Selecciona un campeonato en los filtros para ver la inscripción por categoría."
    );
    return;
  }

  cont.innerHTML = renderCargando("Calculando inscripción por categoría...");
  try {
    const resp = await FinanzasAPI.inscripcionPorCategoria({ campeonato_id: campeonatoId });
    finanzasState.ultimaInscripcionPorCategoria = resp;
    renderInscripcionPorCategoria(resp);
  } catch (error) {
    console.error(error);
    finanzasState.ultimaInscripcionPorCategoria = null;
    cont.innerHTML = renderVacio(error.message || "No se pudo calcular la inscripción por categoría.");
  }
}

function claseUtilidadFinanzas(valor) {
  return valor > 0 ? "fin-saldo-ok" : valor < 0 ? "fin-saldo-deuda" : "";
}

function renderInscripcionPorCategoria(data) {
  const cont = document.getElementById("fin-inscripcion-categoria-contenido");
  if (!cont) return;

  const categorias = Array.isArray(data?.categorias) ? data.categorias : [];
  if (!categorias.length) {
    cont.innerHTML = renderVacio("Este campeonato no tiene categorías con inscripción ni premios.");
    return;
  }

  const celdas = (c) => `
    <td class="num">${Number(c.equipos || 0)}</td>
    <td>${formatoMoneda(c.esperado)}</td>
    <td>${formatoMoneda(c.cobrado)}</td>
    <td class="${c.pendiente > 0 ? "fin-saldo-deuda" : ""}">${formatoMoneda(c.pendiente)}</td>
    <td>${formatoMoneda(c.premios)}</td>
    <td class="${claseUtilidadFinanzas(c.utilidad)}">${formatoMoneda(c.utilidad)}</td>
    <td class="${claseUtilidadFinanzas(c.utilidad_proyectada)}">${formatoMoneda(c.utilidad_proyectada)}</td>
  `;

  const rows = categorias
    .map((c) => `
      <tr>
        <td>${escaparHtml(c.categoria || "-")}${c.costo_inscripcion > 0 ? `<br><small>Inscripción: ${formatoMoneda(c.costo_inscripcion)}</small>` : ""}</td>
        ${celdas(c)}
      </tr>
    `)
    .join("");

  cont.innerHTML = `
    <table class="fin-tabla-rubros">
      <thead>
        <tr>
          <th>Categoría</th>
          <th>Equipos</th>
          <th>Esperado</th>
          <th>Cobrado</th>
          <th>Pendiente</th>
          <th>Premios</th>
          <th>Utilidad</th>
          <th>Proyectada</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr>
          <td>Total</td>
          ${celdas(data?.total || {})}
        </tr>
      </tfoot>
    </table>
    ${renderAvisoCargosNoInscritos(data?.cargos_no_inscritos)}
  `;
}

// "Equipos" cuenta los inscritos en la categoría. Si hay cargos de inscripción
// a equipos que no están inscritos, el Esperado los incluye: se listan para
// que se puedan revisar o anular en Movimientos.
function renderAvisoCargosNoInscritos(lista) {
  const items = Array.isArray(lista) ? lista : [];
  if (!items.length) return "";
  const origenTexto = (origen) => {
    const o = String(origen || "");
    if (o.includes("manual") && o.includes("sistema")) return "registrado a mano y por el sistema";
    if (o.includes("manual")) return "registrado a mano";
    if (o.includes("sistema")) return "generado por el sistema (el equipo figura en partidos de la categoría)";
    return o ? `origen: ${escaparHtml(o)}` : "";
  };
  const filas = items
    .map((x) => `
      <li>
        <strong>${escaparHtml(x.categoria)}</strong>: «${escaparHtml(x.equipo_nombre)}» tiene cargos de inscripción por
        ${formatoMoneda(x.cargos)}${x.cobrado > 0 ? ` (pagado ${formatoMoneda(x.cobrado)})` : ""}, ${origenTexto(x.origen)}.
      </li>
    `)
    .join("");
  return `
    <div class="fin-aviso-no-inscritos" style="margin-top:12px;padding:10px 14px;border:1px solid #fcd34d;background:#fffbeb;border-radius:8px;color:#78350f;font-size:13px;">
      <strong><i class="fas fa-triangle-exclamation"></i> Cargos de inscripción a equipos no inscritos en la categoría</strong>
      <p style="margin:4px 0 6px;">Se suman en «Esperado» pero no en «Equipos». Revísalos en Movimientos (anúlalos si no corresponden).</p>
      <ul style="margin:0;padding-left:18px;">${filas}</ul>
    </div>
  `;
}

function clasificarMovimientoCuenta(mov = {}) {
  const concepto = String(mov.concepto || "").toLowerCase();
  const descripcion = String(mov.descripcion || "").toLowerCase();
  const origenClave = String(mov.origen_clave || "").toLowerCase();
  const combinado = `${concepto} ${descripcion} ${origenClave}`;

  if (concepto === "inscripcion" || combinado.includes("inscripcion")) return "inscripcion";
  if (concepto === "arbitraje" || combinado.includes("arbitraje")) return "arbitraje";
  if (combinado.includes("amarilla") || origenClave.includes(":ta:")) return "ta";
  if (combinado.includes("roja") || origenClave.includes(":tr:")) return "tr";
  return null;
}

function calcularResumenCuentaPorConcepto(movimientos = []) {
  const base = () => ({ cargo: 0, abono: 0, saldo: 0 });
  const resumen = {
    inscripcion: base(),
    arbitraje: base(),
    ta: base(),
    tr: base(),
  };

  movimientos.forEach((mov) => {
    if (String(mov.estado || "").toLowerCase() === "anulado") return;
    const bucket = clasificarMovimientoCuenta(mov);
    if (!bucket || !resumen[bucket]) return;

    const monto = Number.parseFloat(mov.monto || 0);
    if (!Number.isFinite(monto) || monto <= 0) return;

    if (String(mov.tipo_movimiento || "").toLowerCase() === "abono") {
      resumen[bucket].abono += monto;
    } else {
      resumen[bucket].cargo += monto;
    }
  });

  Object.keys(resumen).forEach((k) => {
    const item = resumen[k];
    item.cargo = Number(item.cargo.toFixed(2));
    item.abono = Number(item.abono.toFixed(2));
    item.saldo = Number(Math.max(item.cargo - item.abono, 0).toFixed(2));
  });

  return resumen;
}

async function cargarEstadoCuentaActual() {
  const equipoId = document.getElementById("fin-estado-equipo")?.value || "";
  const resumen = document.getElementById("fin-estado-cuenta-resumen");
  const movimientos = document.getElementById("fin-estado-cuenta-movimientos");

  if (!equipoId) {
    finanzasState.ultimoEstadoCuenta = null;
    if (resumen) {
      resumen.className = "fin-resumen-vacio";
      resumen.textContent = "Selecciona un campeonato y un equipo para visualizar su estado de cuenta.";
    }
    if (movimientos) movimientos.innerHTML = "";
    return;
  }

  if (movimientos) movimientos.innerHTML = renderCargando("Cargando estado de cuenta...");

  try {
    const params = {
      campeonato_id: document.getElementById("fin-estado-campeonato")?.value || "",
    };
    const resp = await FinanzasAPI.estadoCuentaEquipo(equipoId, params);
    const r = resp.resumen || {};
    const resumenConceptos = calcularResumenCuentaPorConcepto(resp.movimientos || []);
    finanzasState.ultimoEstadoCuenta = {
      equipo: resp.equipo || null,
      resumen: r,
      movimientos: resp.movimientos || [],
    };

    if (resumen) {
      resumen.className = "fin-resumen-cuenta";
      resumen.innerHTML = `
        <div><strong>Equipo:</strong> ${escaparHtml(resp?.equipo?.nombre || "-")}</div>
        <div><strong>Cargo inscripción:</strong> ${formatoMoneda(resumenConceptos.inscripcion.cargo)}</div>
        <div><strong>Pago inscripción:</strong> ${formatoMoneda(resumenConceptos.inscripcion.abono)}</div>
        <div><strong>Saldo inscripción:</strong> <span class="${resumenConceptos.inscripcion.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumenConceptos.inscripcion.saldo)}</span></div>
        <div><strong>Cargo arbitraje:</strong> ${formatoMoneda(resumenConceptos.arbitraje.cargo)}</div>
        <div><strong>Pago arbitraje:</strong> ${formatoMoneda(resumenConceptos.arbitraje.abono)}</div>
        <div><strong>Saldo arbitraje:</strong> <span class="${resumenConceptos.arbitraje.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumenConceptos.arbitraje.saldo)}</span></div>
        <div><strong>Cargo tarjetas amarillas:</strong> ${formatoMoneda(resumenConceptos.ta.cargo)}</div>
        <div><strong>Pago tarjetas amarillas:</strong> ${formatoMoneda(resumenConceptos.ta.abono)}</div>
        <div><strong>Saldo tarjetas amarillas:</strong> <span class="${resumenConceptos.ta.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumenConceptos.ta.saldo)}</span></div>
        <div><strong>Cargo tarjetas rojas:</strong> ${formatoMoneda(resumenConceptos.tr.cargo)}</div>
        <div><strong>Pago tarjetas rojas:</strong> ${formatoMoneda(resumenConceptos.tr.abono)}</div>
        <div><strong>Saldo tarjetas rojas:</strong> <span class="${resumenConceptos.tr.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumenConceptos.tr.saldo)}</span></div>
      `;
    }
    renderTablaEstadoCuenta(resp.movimientos || []);
  } catch (error) {
    console.error(error);
    finanzasState.ultimoEstadoCuenta = null;
    if (resumen) {
      resumen.className = "fin-resumen-vacio";
      resumen.textContent = error.message || "No se pudo cargar estado de cuenta";
    }
    if (movimientos) movimientos.innerHTML = "";
  }
}

async function guardarMovimientoFinanzas(e) {
  e.preventDefault();
  if (finanzasState.esTecnico) {
    mostrarNotificacion("No autorizado para registrar movimientos", "warning");
    return;
  }

  const movimientoIdEdicion = Number.parseInt(document.getElementById("mov-id")?.value || "", 10);
  const esEdicion = Number.isFinite(movimientoIdEdicion) && movimientoIdEdicion > 0;

  const payload = {
    campeonato_id: document.getElementById("mov-campeonato")?.value || "",
    evento_id: document.getElementById("mov-evento")?.value || null,
    equipo_id: document.getElementById("mov-equipo")?.value || "",
    tipo_movimiento: document.getElementById("mov-tipo")?.value || "",
    concepto: document.getElementById("mov-concepto")?.value || "",
    monto: document.getElementById("mov-monto")?.value || "",
    estado: document.getElementById("mov-estado")?.value || "",
    fecha_movimiento: document.getElementById("mov-fecha")?.value || "",
    fecha_vencimiento: document.getElementById("mov-vencimiento")?.value || "",
    metodo_pago: document.getElementById("mov-metodo")?.value || "",
    referencia: document.getElementById("mov-referencia")?.value || "",
    descripcion: document.getElementById("mov-descripcion")?.value || "",
  };

  if (!payload.campeonato_id || !payload.equipo_id) {
    mostrarNotificacion("Selecciona campeonato y equipo", "warning");
    return;
  }
  if (!payload.tipo_movimiento) {
    mostrarNotificacion("Elige el tipo: Abono / Pago si el equipo paga, Cargo si se le cobra algo", "warning");
    return;
  }
  // Un método de pago o una referencia en un cargo casi siempre es un pago
  // mal registrado: como cargo aumentaría la deuda.
  if (
    !esEdicion &&
    payload.tipo_movimiento === "cargo" &&
    (payload.metodo_pago.trim() || payload.referencia.trim()) &&
    !confirm(
      "Estás registrando un CARGO con método de pago o referencia.\n\n" +
        "Un cargo AUMENTA lo que debe el equipo. Si el equipo está pagando, cancela y elige «Abono / Pago».\n\n" +
        "¿Registrar de todas formas como cargo?"
    )
  ) {
    return;
  }

  const contexto = capturarContextoFormularioMovimiento(payload);
  const equipoIdGuardado = Number.parseInt(payload.equipo_id, 10);

  try {
    if (esEdicion) {
      // No se permite reasignar campeonato/equipo desde el editor: solo se
      // envían los campos que el backend acepta actualizar.
      const { campeonato_id, equipo_id, ...payloadEdicion } = payload;
      const resp = await FinanzasAPI.actualizarMovimiento(movimientoIdEdicion, payloadEdicion);
      const movimiento = resp?.movimiento || resp || {};
      mostrarNotificacion("Movimiento actualizado", "success");
      cancelarEdicionMovimientoFinanzas();
      await Promise.all([
        buscarMovimientosFinanzas(),
        cargarMorosidadFinanzas(),
        cargarSancionesFinancieras(),
        cargarResumenEjecutivoFinanzas(),
        cargarResumenPorEquipoFinanzas(),
        cargarUtilidadPorRubroFinanzas(),
        cargarEstadoCuentaActual(),
        cargarMovimientosEquipoFinanzas(Number(movimiento.equipo_id) || equipoIdGuardado),
      ]);
    } else {
      const resp = await FinanzasAPI.crearMovimiento(payload);
      const movimiento = resp?.movimiento || resp || {};

      finanzasState.ultimoRecibo = construirReciboMovimiento(movimiento, contexto);
      mostrarNotificacion("Movimiento registrado", "success");
      emitirReciboMovimiento(finanzasState.ultimoRecibo, true);

      document.getElementById("fin-form-movimiento")?.reset();
      sincronizarFormularioMovimiento();
      actualizarAvisoTipoMovimiento();
      await Promise.all([
        buscarMovimientosFinanzas(),
        cargarMorosidadFinanzas(),
        cargarSancionesFinancieras(),
        cargarResumenEjecutivoFinanzas(),
        cargarResumenPorEquipoFinanzas(),
        cargarUtilidadPorRubroFinanzas(),
        cargarEstadoCuentaActual(),
        cargarMovimientosEquipoFinanzas(equipoIdGuardado),
      ]);
    }
  } catch (error) {
    console.error(error);
    mostrarNotificacion(error.message || "No se pudo guardar el movimiento", "error");
  }
}

function editarMovimientoFinanzas(movimientoId) {
  const movimientos = finanzasState.ultimoMovimientosEquipo?.movimientos || [];
  const movimiento = movimientos.find((m) => Number(m.id) === Number(movimientoId));
  if (!movimiento) {
    mostrarNotificacion("No se encontró el movimiento para editar", "warning");
    return;
  }

  document.getElementById("mov-id").value = movimiento.id;
  document.getElementById("mov-campeonato").value = movimiento.campeonato_id || "";
  document.getElementById("mov-campeonato").disabled = true;
  sincronizarFormularioMovimiento();

  setTimeout(() => {
    const equipoSelect = document.getElementById("mov-equipo");
    document.getElementById("mov-evento").value = movimiento.evento_id || "";
    // Se bloquea y se fija el equipo antes de volver a filtrar por la
    // categoría del movimiento, para que se conserve aunque no sea suya.
    equipoSelect.disabled = true;
    if (![...equipoSelect.options].some((o) => o.value === String(movimiento.equipo_id))) {
      const op = document.createElement("option");
      op.value = String(movimiento.equipo_id || "");
      op.textContent = movimiento.equipo_nombre || "Equipo";
      equipoSelect.appendChild(op);
    }
    equipoSelect.value = movimiento.equipo_id || "";
    sincronizarFormularioMovimiento();
    actualizarAvisoTipoMovimiento();
  }, 100);

  document.getElementById("mov-tipo").dataset.tipoOriginal = movimiento.tipo_movimiento || "";
  document.getElementById("mov-tipo").value = movimiento.tipo_movimiento || "";
  document.getElementById("mov-concepto").value = movimiento.concepto || "otro";
  document.getElementById("mov-monto").value = movimiento.monto || "";
  document.getElementById("mov-estado").value = movimiento.estado || "";
  document.getElementById("mov-fecha").value = (movimiento.fecha_movimiento || "").slice(0, 10);
  document.getElementById("mov-vencimiento").value = (movimiento.fecha_vencimiento || "").slice(0, 10);
  document.getElementById("mov-metodo").value = movimiento.metodo_pago || "";
  document.getElementById("mov-referencia").value = movimiento.referencia || "";
  document.getElementById("mov-descripcion").value = movimiento.descripcion || "";
  // Sin origen de cambio: muestra el aviso sin corregir valores guardados
  // (p. ej. un cargo viejo con concepto «pago», que se debe pasar a Abono).
  actualizarAvisoTipoMovimiento();

  document.getElementById("fin-form-movimiento-titulo").textContent = `Editar Movimiento #${movimiento.id}`;
  document.getElementById("btn-fin-guardar-movimiento").innerHTML =
    '<i class="fas fa-save"></i> Actualizar movimiento';
  document.getElementById("btn-fin-cancelar-edicion").style.display = "";

  actualizarPestanasFinanzas("fin-tab-movimiento");
  document.getElementById("fin-card-movimiento")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function cancelarEdicionMovimientoFinanzas() {
  document.getElementById("fin-form-movimiento")?.reset();
  document.getElementById("mov-id").value = "";
  delete document.getElementById("mov-tipo").dataset.tipoOriginal;
  document.getElementById("mov-campeonato").disabled = false;
  document.getElementById("mov-equipo").disabled = false;
  sincronizarFormularioMovimiento();
  actualizarAvisoTipoMovimiento();
  document.getElementById("fin-form-movimiento-titulo").textContent = "Registrar Movimiento";
  document.getElementById("btn-fin-guardar-movimiento").innerHTML =
    '<i class="fas fa-plus"></i> Guardar movimiento';
  document.getElementById("btn-fin-cancelar-edicion").style.display = "none";
}

async function eliminarMovimientoFinanzas(movimientoId) {
  if (!confirm("¿Eliminar este movimiento? Quedará anulado y dejará de sumar en los saldos, pero se conserva para auditoría.")) {
    return;
  }
  try {
    await FinanzasAPI.eliminarMovimiento(movimientoId);
    mostrarNotificacion("Movimiento eliminado", "success");
    const equipoId = finanzasState.ultimoMovimientosEquipo?.equipo_id;
    await Promise.all([
      buscarMovimientosFinanzas(),
      cargarMorosidadFinanzas(),
      cargarSancionesFinancieras(),
      cargarResumenEjecutivoFinanzas(),
      cargarResumenPorEquipoFinanzas(),
      cargarUtilidadPorRubroFinanzas(),
      cargarEstadoCuentaActual(),
      cargarMovimientosEquipoFinanzas(equipoId),
    ]);
  } catch (error) {
    console.error(error);
    mostrarNotificacion(error.message || "No se pudo eliminar el movimiento", "error");
  }
}

function verMovimientoFinanzas(movimientoId) {
  const movimientos = finanzasState.ultimoMovimientosEquipo?.movimientos || [];
  const movimiento = movimientos.find((m) => Number(m.id) === Number(movimientoId));
  if (!movimiento) {
    mostrarNotificacion("No se encontró el movimiento", "warning");
    return;
  }

  const filas = [
    ["N° recibo", movimiento.numero_recibo_campeonato || "-"],
    ["Equipo", movimiento.equipo_nombre || "-"],
    ["Campeonato", movimiento.campeonato_nombre || "-"],
    ["Categoría", movimiento.evento_nombre || "Sin categoría"],
    ["Tipo", movimiento.tipo_movimiento || "-"],
    ["Concepto", movimiento.concepto || "-"],
    ["Monto", formatoMoneda(movimiento.monto)],
    ["Estado", movimiento.estado || "-"],
    ["Fecha movimiento", formatearFechaFinanzas(movimiento.fecha_movimiento)],
    ["Vencimiento", movimiento.fecha_vencimiento ? formatearFechaFinanzas(movimiento.fecha_vencimiento) : "-"],
    ["Método pago", movimiento.metodo_pago || "-"],
    ["Referencia", movimiento.referencia || "-"],
    ["Descripción", movimiento.descripcion || "-"],
  ];

  const cuerpo = document.getElementById("modal-ver-movimiento-cuerpo");
  if (cuerpo) {
    cuerpo.innerHTML = `<dl class="fin-modal-ver-cuerpo">${filas
      .map(([k, v]) => `<dt>${escaparHtml(k)}</dt><dd>${escaparHtml(String(v))}</dd>`)
      .join("")}</dl>`;
  }

  document.getElementById("modal-ver-movimiento")?.classList.add("open");
}

function cerrarModalVerMovimiento() {
  document.getElementById("modal-ver-movimiento")?.classList.remove("open");
}

async function cargarMovimientosEquipoFinanzas(equipoIdOverride) {
  const hint = document.getElementById("fin-movimientos-equipo-hint");
  const cont = document.getElementById("fin-movimientos-equipo-contenido");
  const equipoId = Number.isFinite(Number(equipoIdOverride)) && Number(equipoIdOverride) > 0
    ? Number(equipoIdOverride)
    : Number.parseInt(document.getElementById("mov-equipo")?.value || "", 10);

  if (!Number.isFinite(equipoId) || equipoId <= 0) {
    finanzasState.ultimoMovimientosEquipo = { equipo_id: null, equipo_nombre: "", movimientos: [] };
    if (hint) {
      hint.textContent = 'Selecciona un equipo en "Registrar Movimiento" para ver su historial y reimprimir cualquier recibo.';
      hint.style.display = "";
    }
    if (cont) cont.innerHTML = "";
    return;
  }

  if (hint) hint.style.display = "none";
  if (cont) cont.innerHTML = renderCargando("Cargando movimientos del equipo...");

  try {
    // Límite alto: el saldo del aviso y del resumen se calcula con esta lista.
    const resp = await FinanzasAPI.listarMovimientos({ equipo_id: equipoId, limit: 1000 });
    const movimientos = resp.movimientos || [];
    const equipoNombre = movimientos[0]?.equipo_nombre || obtenerTextoSeleccion("mov-equipo", "");
    finanzasState.ultimoMovimientosEquipo = { equipo_id: equipoId, equipo_nombre: equipoNombre, movimientos };
    renderMovimientosEquipoFinanzas(movimientos, equipoNombre);
    actualizarAvisoTipoMovimiento();
  } catch (error) {
    console.error(error);
    finanzasState.ultimoMovimientosEquipo = { equipo_id: equipoId, equipo_nombre: "", movimientos: [] };
    if (cont) cont.innerHTML = renderVacio(error.message || "No se pudo cargar el historial del equipo.");
  }
}

function renderMovimientosEquipoFinanzas(movimientos = [], equipoNombre = "") {
  const cont = document.getElementById("fin-movimientos-equipo-contenido");
  if (!cont) return;

  if (!Array.isArray(movimientos) || !movimientos.length) {
    cont.innerHTML = renderVacio(
      equipoNombre
        ? `${escaparHtml(equipoNombre)} no tiene movimientos registrados.`
        : "Este equipo no tiene movimientos registrados."
    );
    return;
  }

  // «Pagar» solo donde el rubro (concepto + categoría) aún tiene saldo: los
  // cargos de planilla quedan «pendiente» aunque su abono ya exista.
  const puedePagar = !finanzasState.esTecnico;
  const claveRubro = (m) => `${m.concepto || ""}|${m.evento_id || ""}`;
  const saldosRubro = new Map();
  movimientos.forEach((m) => {
    const k = claveRubro(m);
    if (saldosRubro.has(k)) return;
    saldosRubro.set(
      k,
      calcularSaldoMovimientosEquipo(movimientos, { filtro: (x) => claveRubro(x) === k }).saldo
    );
  });
  const rows = movimientos
    .map((m) => {
      const anulado = String(m.estado || "").toLowerCase() === "anulado";
      const porCobrar =
        puedePagar &&
        m.tipo_movimiento === "cargo" &&
        ESTADOS_CARGO_POR_COBRAR.has(String(m.estado || "").toLowerCase()) &&
        (saldosRubro.get(claveRubro(m)) || 0) > 0.004;
      return `
        <tr${anulado ? ' class="fin-mov-fila-anulado"' : ""}>
          <td class="fin-col-fecha">${escaparHtml(formatearFechaFinanzas(m.fecha_movimiento))}</td>
          <td>${escaparHtml(m.evento_nombre || "-")}</td>
          <td><span class="badge">${escaparHtml(m.tipo_movimiento || "-")}</span></td>
          <td>${escaparHtml(m.concepto || "-")}</td>
          <td class="fin-col-monto">${formatoMoneda(m.monto)}</td>
          <td>${escaparHtml(m.estado || "-")}</td>
          <td class="fin-col-no-tachar">
            <div class="fin-mov-acciones">
              ${
                porCobrar
                  ? `<button type="button" class="fin-mov-accion-btn fin-mov-accion-pagar" data-pagar-mov-id="${m.id}" title="Registrar pago (abono) de este cargo">
                       <i class="fas fa-hand-holding-dollar"></i>
                     </button>`
                  : ""
              }
              <button type="button" class="fin-mov-accion-btn" data-ver-mov-id="${m.id}" title="Visualizar">
                <i class="fas fa-eye"></i>
              </button>
              ${
                anulado
                  ? ""
                  : `<button type="button" class="fin-mov-accion-btn" data-editar-mov-id="${m.id}" title="Editar">
                       <i class="fas fa-pen"></i>
                     </button>`
              }
              <button type="button" class="fin-mov-accion-btn" data-recibo-mov-id="${m.id}" title="Imprimir recibo">
                <i class="fas fa-receipt"></i>
              </button>
              ${
                anulado
                  ? ""
                  : `<button type="button" class="fin-mov-accion-btn fin-mov-accion-eliminar" data-eliminar-mov-id="${m.id}" title="Eliminar">
                       <i class="fas fa-trash"></i>
                     </button>`
              }
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  const resumen = calcularSaldoMovimientosEquipo(movimientos);
  const claseSaldo = resumen.saldo > 0.004 ? "fin-saldo-deuda" : "fin-saldo-ok";
  const textoSaldo = describirSaldoEquipo(resumen.saldo);

  cont.innerHTML = `
    <div class="fin-mov-saldo-equipo">
      <span>Cargos: <strong>${formatoMoneda(resumen.cargos)}</strong></span>
      <span>Abonos: <strong>${formatoMoneda(resumen.abonos)}</strong></span>
      <span>Saldo: <span class="${claseSaldo}">${escaparHtml(textoSaldo)}</span></span>
    </div>
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Categoría</th>
          <th>Tipo</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  cont.querySelectorAll("[data-recibo-mov-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number.parseInt(btn.getAttribute("data-recibo-mov-id"), 10);
      reimprimirReciboMovimiento(id);
    });
  });
  cont.querySelectorAll("[data-pagar-mov-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number.parseInt(btn.getAttribute("data-pagar-mov-id"), 10);
      prepararPagoDeCargoFinanzas(id);
    });
  });
  cont.querySelectorAll("[data-ver-mov-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number.parseInt(btn.getAttribute("data-ver-mov-id"), 10);
      verMovimientoFinanzas(id);
    });
  });
  cont.querySelectorAll("[data-editar-mov-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number.parseInt(btn.getAttribute("data-editar-mov-id"), 10);
      editarMovimientoFinanzas(id);
    });
  });
  cont.querySelectorAll("[data-eliminar-mov-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number.parseInt(btn.getAttribute("data-eliminar-mov-id"), 10);
      eliminarMovimientoFinanzas(id);
    });
  });
}

function reimprimirReciboMovimiento(movimientoId) {
  const movimientos = finanzasState.ultimoMovimientosEquipo?.movimientos || [];
  const movimiento = movimientos.find((m) => Number(m.id) === Number(movimientoId));
  if (!movimiento) {
    mostrarNotificacion("No se encontró el movimiento para reimprimir", "warning");
    return;
  }

  const contexto = {
    campeonato_id: movimiento.campeonato_id || null,
    campeonato_numero: obtenerNumeroSecuencial(
      obtenerCampeonatoPorId(movimiento.campeonato_id)?.numero_organizador
    ),
    campeonato_nombre: movimiento.campeonato_nombre || "-",
    evento_nombre: movimiento.evento_nombre || "Sin categoría",
    equipo_nombre: movimiento.equipo_nombre || "-",
  };

  const recibo = construirReciboMovimiento(movimiento, contexto);
  emitirReciboMovimiento(recibo, true);
}

function obtenerMovimientosSeleccionadosEstadoCuenta() {
  const checks = Array.from(document.querySelectorAll(".fin-mov-doc-check:checked"));
  const ids = new Set(
    checks
      .map((chk) => Number.parseInt(chk.value, 10))
      .filter((id) => Number.isFinite(id) && id > 0)
  );
  const movimientos = finanzasState.ultimoEstadoCuenta?.movimientos || [];
  return movimientos.filter((mov) => ids.has(Number(mov.id)));
}

function labelConceptoFinanzas(concepto) {
  return {
    inscripcion: "Inscripción",
    arbitraje: "Arbitraje",
    multa: "Multa",
    pago: "Pago",
    ajuste: "Ajuste",
    otro: "Otro",
  }[String(concepto || "").toLowerCase()] || concepto || "Movimiento";
}

function describirMovimientoParaDocumento(mov) {
  const tipo = String(mov.tipo_movimiento || "").toLowerCase() === "abono"
    ? "Pago"
    : "Cargo";
  const partes = [
    `${tipo} ${labelConceptoFinanzas(mov.concepto)}`,
    mov.descripcion,
    mov.evento_nombre ? `Categoría: ${mov.evento_nombre}` : "",
    mov.fecha_movimiento ? `Fecha: ${formatearFechaFinanzas(mov.fecha_movimiento)}` : "",
  ].filter(Boolean);
  return partes.join(" - ");
}

function iniciarDocumentoDesdeEstadoCuenta() {
  if (finanzasState.esTecnico) {
    mostrarNotificacion("No autorizado para emitir documentos", "warning");
    return;
  }

  const data = finanzasState.ultimoEstadoCuenta;
  if (!data?.equipo) {
    mostrarNotificacion("Selecciona un equipo para emitir el documento", "warning");
    return;
  }

  const movimientos = obtenerMovimientosSeleccionadosEstadoCuenta();
  if (!movimientos.length) {
    mostrarNotificacion("Selecciona al menos un movimiento no documentado", "warning");
    return;
  }

  const campeonatoId = (
    document.getElementById("fin-estado-campeonato")?.value ||
    data.equipo.campeonato_id ||
    ""
  );

  const payload = {
    origen: "finanzas_estado_cuenta",
    campeonato_id: campeonatoId,
    equipo_id: data.equipo.id,
    receptor_nombre: data.equipo.nombre || "",
    movimiento_ids: movimientos.map((mov) => Number(mov.id)),
    movimientos: movimientos.map((mov) => ({
      id: Number(mov.id),
      fecha_movimiento: mov.fecha_movimiento,
      tipo_movimiento: mov.tipo_movimiento,
      concepto: mov.concepto,
      descripcion: mov.descripcion,
      evento_nombre: mov.evento_nombre,
      monto: Number(mov.monto || 0),
      item_descripcion: describirMovimientoParaDocumento(mov),
    })),
  };

  sessionStorage.setItem("ltc_facturacion_prefill", JSON.stringify(payload));
  window.location.href = "facturacion.html?prefill=finanzas";
}

function capturarContextoFormularioMovimiento(payload) {
  const campeonatoId = Number.parseInt(payload.campeonato_id, 10);
  const campeonato = finanzasState.campeonatos.find(
    (c) => Number(c.id) === Number(campeonatoId)
  );
  const campeonatoNombre = obtenerTextoSeleccion("mov-campeonato", payload.campeonato_id);
  const eventoNombre = obtenerTextoSeleccion("mov-evento", "Sin categoría");
  const equipoNombre = obtenerTextoSeleccion("mov-equipo", payload.equipo_id);

  return {
    campeonato_id: Number.isFinite(campeonatoId) ? campeonatoId : null,
    campeonato_numero: obtenerNumeroSecuencial(campeonato?.numero_organizador),
    campeonato_nombre: campeonatoNombre,
    evento_nombre: payload.evento_id ? eventoNombre : "Sin categoría",
    equipo_nombre: equipoNombre,
  };
}

function construirReciboMovimiento(movimiento = {}, contexto = {}) {
  const id = Number(movimiento.id || 0);
  const numeroReciboSec = obtenerNumeroSecuencial(
    movimiento.numero_recibo_campeonato,
    movimiento.id
  );
  const numeroRecibo = generarNumeroRecibo(numeroReciboSec, contexto.campeonato_numero);

  return {
    numero_recibo: numeroRecibo,
    id,
    fecha_emision: new Date().toISOString(),
    fecha_movimiento: movimiento.fecha_movimiento || new Date().toISOString().slice(0, 10),
    campeonato_id: contexto.campeonato_id || null,
    campeonato_nombre: contexto.campeonato_nombre || "-",
    evento_nombre: contexto.evento_nombre || "Sin categoría",
    equipo_nombre: contexto.equipo_nombre || "-",
    tipo_movimiento: movimiento.tipo_movimiento || "-",
    concepto: movimiento.concepto || "-",
    estado: movimiento.estado || "-",
    monto: movimiento.monto,
    metodo_pago: movimiento.metodo_pago || "-",
    referencia: movimiento.referencia || "-",
    descripcion: movimiento.descripcion || "-",
  };
}

function obtenerCampeonatoPorId(campeonatoId) {
  const id = Number.parseInt(campeonatoId, 10);
  if (!Number.isFinite(id) || id <= 0) return null;
  return finanzasState.campeonatos.find((c) => Number(c.id) === id) || null;
}

function normalizarLogoReporte(url) {
  if (!url) return "";
  const texto = String(url).trim();
  if (!texto) return "";
  if (/^https?:\/\//i.test(texto)) return texto;
  const base = (
    window.resolveApiBaseUrl
      ? window.resolveApiBaseUrl()
      : window.API_BASE_URL || `${window.location.origin}/api`
  ).replace(/\/api\/?$/, "");
  return texto.startsWith("/") ? `${base}${texto}` : `${base}/${texto}`;
}

async function cargarAuspiciantesActivosReporte(campeonatoId) {
  const id = Number.parseInt(campeonatoId, 10);
  if (!Number.isFinite(id) || id <= 0) return [];
  try {
    const data = await AuspiciantesAPI.listarPorCampeonato(id, true);
    return Array.isArray(data?.auspiciantes) ? data.auspiciantes : [];
  } catch (error) {
    console.warn("No se pudieron cargar auspiciantes para reporte:", error);
    return [];
  }
}

function renderMembreteReporte(campeonato, fallbackTitulo = "") {
  const nombre = campeonato?.nombre || fallbackTitulo || "Campeonato";
  const organizador = campeonato?.organizador || "";
  const logo = normalizarLogoReporte(campeonato?.logo_url || "");

  return `
    <div class="fin-membrete">
      <div class="fin-membrete-left">
        ${
          logo
            ? `<img src="${escaparHtml(logo)}" alt="Logo campeonato" class="fin-membrete-logo" />`
            : `<div class="fin-membrete-logo-fallback">LT&C</div>`
        }
      </div>
      <div class="fin-membrete-center">
        ${organizador ? `<div class="fin-membrete-org">${escaparHtml(organizador)}</div>` : ""}
        <div class="fin-membrete-camp">${escaparHtml(nombre)}</div>
      </div>
    </div>
  `;
}

function renderPieAuspiciantes(auspiciantes = []) {
  if (!Array.isArray(auspiciantes) || !auspiciantes.length) return "";
  const logos = auspiciantes
    .map((a) => {
      const nombre = escaparHtml(a?.nombre || "Auspiciante");
      const logo = normalizarLogoReporte(a?.logo_url || "");
      return `
        <div class="fin-sponsor-item">
          ${
            logo
              ? `<img src="${escaparHtml(logo)}" alt="${nombre}" class="fin-sponsor-logo" />`
              : `<span class="fin-sponsor-name">${nombre}</span>`
          }
        </div>
      `;
    })
    .join("");

  return `
    <div class="fin-sponsors">
      <div class="fin-sponsors-title">Auspician</div>
      <div class="fin-sponsors-grid">${logos}</div>
    </div>
  `;
}

async function obtenerFacturacionConfigParaOrganizador(organizadorId) {
  const id = Number.parseInt(organizadorId, 10);
  if (!Number.isFinite(id) || id <= 0) return null;

  const cache = finanzasState.facturacionConfigPorOrganizador;
  if (Object.prototype.hasOwnProperty.call(cache, id)) return cache[id];

  try {
    const config = await ApiClient.get(`/facturacion/config?organizador_id=${id}`);
    cache[id] = config && (config.sello_url || config.firma_url) ? config : null;
  } catch (error) {
    console.warn("No se pudo cargar sello/firma del organizador:", error);
    cache[id] = null;
  }
  return cache[id];
}

function renderBloqueFirmaResponsable(config) {
  const sello = normalizarLogoReporte(config?.sello_url || "");
  const firma = normalizarLogoReporte(config?.firma_url || "");
  if (!sello && !firma) {
    return `
      <div class="fin-sign-block">
        <div class="fin-sign-slot"></div>
        <div class="fin-sign">Firma responsable</div>
      </div>
    `;
  }
  return `
    <div class="fin-sign-block">
      <div class="fin-sign-slot">
        ${firma ? `<img src="${escaparHtml(firma)}" alt="Firma" class="fin-sign-img-firma" />` : ""}
        ${sello ? `<img src="${escaparHtml(sello)}" alt="Sello" class="fin-sign-img-sello" />` : ""}
      </div>
      <div class="fin-sign">Firma responsable</div>
    </div>
  `;
}

async function emitirReciboMovimiento(recibo, autoPrint = true) {
  if (!recibo) {
    mostrarNotificacion("No hay recibo reciente para imprimir", "warning");
    return;
  }

  const campeonato = obtenerCampeonatoPorId(recibo.campeonato_id);
  const auspiciantes = await cargarAuspiciantesActivosReporte(recibo.campeonato_id);
  const facturacionConfig = await obtenerFacturacionConfigParaOrganizador(
    campeonato?.creador_usuario_id
  );

  // Solo un abono es un pago recibido; un cargo es lo que el equipo debe.
  const esAbono = String(recibo.tipo_movimiento || "").toLowerCase() === "abono";
  const tituloRecibo = esAbono ? "Recibo de Pago" : "Comprobante de Cargo";
  const tipoTexto = esAbono ? "Abono (pago recibido)" : "Cargo (valor por pagar)";

  const html = `
    <div class="fin-report-wrap fin-report-wrap-recibo">
      <div class="fin-report-header">
        <h1>${tituloRecibo}</h1>
      </div>
      <div class="fin-report-meta">
        <div><strong>N° recibo:</strong> ${escaparHtml(recibo.numero_recibo)}</div>
        <div><strong>Fecha emisión:</strong> ${escaparHtml(formatearFechaHoraReporte(recibo.fecha_emision))}</div>
      </div>
      <div class="fin-report-grid">
        <div><strong>Campeonato:</strong> ${escaparHtml(recibo.campeonato_nombre)}</div>
        <div><strong>Categoría:</strong> ${escaparHtml(recibo.evento_nombre || "Sin categoría")}</div>
        <div><strong>Equipo:</strong> ${escaparHtml(recibo.equipo_nombre)}</div>
        <div><strong>Fecha mov.:</strong> ${escaparHtml(formatearFechaFinanzas(recibo.fecha_movimiento))}</div>
        <div><strong>Tipo:</strong> ${escaparHtml(tipoTexto)}</div>
        <div><strong>Concepto:</strong> ${escaparHtml(recibo.concepto)}</div>
        <div><strong>Estado:</strong> ${escaparHtml(recibo.estado)}</div>
        <div><strong>Monto:</strong> <span class="fin-report-amount">${formatoMoneda(recibo.monto)}</span></div>
        <div><strong>Método pago:</strong> ${escaparHtml(recibo.metodo_pago || "-")}</div>
        <div><strong>Referencia:</strong> ${escaparHtml(recibo.referencia || "-")}</div>
      </div>
      <div class="fin-report-box">
        <strong>Descripción:</strong>
        <div>${escaparHtml(recibo.descripcion || "-")}</div>
      </div>
      <div class="fin-report-signatures">
        ${renderBloqueFirmaResponsable(facturacionConfig)}
        <div class="fin-sign-block">
          <div class="fin-sign-slot"></div>
          <div class="fin-sign">Firma equipo</div>
        </div>
      </div>
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, recibo.campeonato_nombre),
    tituloVentana: tituloRecibo,
    cuerpoHtml: html,
    autoPrint,
  });
}
async function imprimirReporteEstadoCuenta() {
  const data = finanzasState.ultimoEstadoCuenta;
  if (!data?.equipo) {
    mostrarNotificacion("Selecciona un equipo para imprimir el estado de cuenta", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-estado-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  const movimientos = data.movimientos || [];
  const resumenConceptos = calcularResumenCuentaPorConcepto(movimientos);
  const CONCEPTO_RPT_LABEL = {
    inscripcion: "Inscripción", arbitraje: "Arbitraje", multa: "Tarjeta / Multa",
    pago: "Pago", ajuste: "Ajuste", otro: "Otro",
  };
  const filas = movimientos
    .map((m) => {
      const tipo = String(m.tipo_movimiento || "").toLowerCase();
      const anulado = String(m.estado || "").toLowerCase() === "anulado";
      const cargo = tipo === "cargo" ? formatoMoneda(m.monto) : "";
      const abono = tipo === "abono" ? formatoMoneda(m.monto) : "";
      const rowStyle = anulado ? ' style="opacity:0.4;text-decoration:line-through"' : "";
      return `
        <tr${rowStyle}>
          <td>${escaparHtml(formatearFechaFinanzas(m.fecha_movimiento))}</td>
          <td>${escaparHtml(m.evento_nombre || "-")}</td>
          <td>${escaparHtml(CONCEPTO_RPT_LABEL[m.concepto] || m.concepto || "-")}</td>
          <td>${escaparHtml(m.descripcion || "-")}</td>
          <td class="num">${cargo}</td>
          <td class="num">${abono}</td>
          <td>${escaparHtml(m.estado || "-")}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Reporte Estado de Cuenta</h1>
        <div class="fin-report-sub">Equipo: ${escaparHtml(data.equipo.nombre || "-")}</div>
      </div>
      <div class="fin-report-grid">
        <div><strong>Cargo inscripción:</strong> ${formatoMoneda(resumenConceptos.inscripcion.cargo)}</div>
        <div><strong>Pago inscripción:</strong> ${formatoMoneda(resumenConceptos.inscripcion.abono)}</div>
        <div><strong>Saldo inscripción:</strong> <span class="${resumenConceptos.inscripcion.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumenConceptos.inscripcion.saldo)}</span></div>
        <div><strong>Cargo arbitraje:</strong> ${formatoMoneda(resumenConceptos.arbitraje.cargo)}</div>
        <div><strong>Pago arbitraje:</strong> ${formatoMoneda(resumenConceptos.arbitraje.abono)}</div>
        <div><strong>Saldo arbitraje:</strong> <span class="${resumenConceptos.arbitraje.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumenConceptos.arbitraje.saldo)}</span></div>
        <div><strong>Cargo tarjetas amarillas:</strong> ${formatoMoneda(resumenConceptos.ta.cargo)}</div>
        <div><strong>Pago tarjetas amarillas:</strong> ${formatoMoneda(resumenConceptos.ta.abono)}</div>
        <div><strong>Saldo tarjetas amarillas:</strong> <span class="${resumenConceptos.ta.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumenConceptos.ta.saldo)}</span></div>
        <div><strong>Cargo tarjetas rojas:</strong> ${formatoMoneda(resumenConceptos.tr.cargo)}</div>
        <div><strong>Pago tarjetas rojas:</strong> ${formatoMoneda(resumenConceptos.tr.abono)}</div>
        <div><strong>Saldo tarjetas rojas:</strong> <span class="${resumenConceptos.tr.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumenConceptos.tr.saldo)}</span></div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Categoría</th>
            <th>Concepto</th>
            <th>Descripción</th>
            <th class="num">Cargo</th>
            <th class="num">Abono</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${filas || `<tr><td colspan="7" class="fin-report-empty">Sin movimientos.</td></tr>`}
        </tbody>
      </table>
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Estado de Cuenta"),
    tituloVentana: "Estado de Cuenta",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

async function imprimirReporteMorosidad() {
  const equipos = finanzasState.ultimoMorosidad || [];
  if (!equipos.length) {
    mostrarNotificacion("No hay datos de morosidad para imprimir", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  const filas = equipos
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td>${escaparHtml(x.campeonato_nombre || "-")}</td>
          <td class="num">${formatoMoneda(x.total_cargos)}</td>
          <td class="num">${formatoMoneda(x.total_abonos)}</td>
          <td class="num ${Number(x.saldo || 0) > 0 ? "deuda" : "ok"}">${formatoMoneda(x.saldo)}</td>
          <td class="num">${formatoMoneda(x.saldo_vencido)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Reporte de Morosidad</h1>
        <div class="fin-report-sub">Corte: ${escaparHtml(formatearFechaHoraReporte(new Date().toISOString()))}</div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Equipo</th>
            <th>Campeonato</th>
            <th class="num">Cargos</th>
            <th class="num">Abonos</th>
            <th class="num">Saldo</th>
            <th class="num">Vencido</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Morosidad por Equipo"),
    tituloVentana: "Morosidad por Equipo",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

async function imprimirReporteMovimientos() {
  const movimientos = finanzasState.ultimoMovimientos || [];
  if (!movimientos.length) {
    mostrarNotificacion("No hay movimientos para imprimir con los filtros actuales", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  const filas = movimientos
    .map((m) => {
      return `
        <tr>
          <td>${escaparHtml(formatearFechaFinanzas(m.fecha_movimiento))}</td>
          <td>${escaparHtml(m.campeonato_nombre || "-")}</td>
          <td>${escaparHtml(m.evento_nombre || "-")}</td>
          <td>${escaparHtml(m.equipo_nombre || "-")}</td>
          <td>${escaparHtml(m.tipo_movimiento || "-")}</td>
          <td>${escaparHtml(m.concepto || "-")}</td>
          <td class="num">${formatoMoneda(m.monto)}</td>
          <td>${escaparHtml(m.estado || "-")}</td>
          <td>${escaparHtml(m.descripcion || "-")}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Reporte de Movimientos</h1>
        <div class="fin-report-sub">Total registros: ${movimientos.length}</div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Campeonato</th>
            <th>Categoría</th>
            <th>Equipo</th>
            <th>Tipo</th>
            <th>Concepto</th>
            <th class="num">Monto</th>
            <th>Estado</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Movimientos Financieros"),
    tituloVentana: "Movimientos Financieros",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

async function imprimirReporteSancionesFinancieras() {
  const data = finanzasState.ultimoSanciones || {};
  const filasData = Array.isArray(data.filas) ? data.filas : [];
  const resumen = data.resumen || null;

  if (!filasData.length || !resumen) {
    mostrarNotificacion("No hay datos de sanciones para imprimir", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  const filas = filasData
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td class="num">${formatoMoneda(x.ta.cargo)}</td>
          <td class="num">${formatoMoneda(x.ta.abono)}</td>
          <td class="num ${x.ta.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(x.ta.saldo)}</td>
          <td class="num">${formatoMoneda(x.tr.cargo)}</td>
          <td class="num">${formatoMoneda(x.tr.abono)}</td>
          <td class="num ${x.tr.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(x.tr.saldo)}</td>
          <td class="num">${formatoMoneda(x.otras.saldo)}</td>
          <td class="num ${x.total_saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(x.total_saldo)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Consolidado de Sanciones Financieras</h1>
        <div class="fin-report-sub">Equipos con registros: ${resumen.equipos}</div>
      </div>
      <div class="fin-report-grid">
        <div><strong>TA cargos:</strong> ${formatoMoneda(resumen.ta.cargo)}</div>
        <div><strong>TA abonos:</strong> ${formatoMoneda(resumen.ta.abono)}</div>
        <div><strong>TA saldo:</strong> <span class="${resumen.ta.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumen.ta.saldo)}</span></div>
        <div><strong>TR cargos:</strong> ${formatoMoneda(resumen.tr.cargo)}</div>
        <div><strong>TR abonos:</strong> ${formatoMoneda(resumen.tr.abono)}</div>
        <div><strong>TR saldo:</strong> <span class="${resumen.tr.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumen.tr.saldo)}</span></div>
        <div><strong>Otras multas saldo:</strong> ${formatoMoneda(resumen.otras.saldo)}</div>
        <div><strong>Saldo total sanciones:</strong> <span class="${resumen.total_saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumen.total_saldo)}</span></div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Equipo</th>
            <th class="num">TA Cargos</th>
            <th class="num">TA Abonos</th>
            <th class="num">TA Saldo</th>
            <th class="num">TR Cargos</th>
            <th class="num">TR Abonos</th>
            <th class="num">TR Saldo</th>
            <th class="num">Otras multas</th>
            <th class="num">Saldo total</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Consolidado de Sanciones"),
    tituloVentana: "Consolidado de Sanciones",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

// Tabla "Inscripción y premios por categoría" para el reporte impreso; solo
// si los datos cargados son del campeonato seleccionado.
function renderTablaReporteInscripcionPorCategoria(campeonatoId) {
  const data = finanzasState.ultimaInscripcionPorCategoria;
  const categorias = Array.isArray(data?.categorias) ? data.categorias : [];
  if (!categorias.length || Number(data?.campeonato_id) !== Number(campeonatoId)) return "";
  const celdas = (c) => `
    <td class="num">${Number(c.equipos || 0)}</td>
    <td class="num">${formatoMoneda(c.esperado)}</td>
    <td class="num">${formatoMoneda(c.cobrado)}</td>
    <td class="num ${c.pendiente > 0 ? "deuda" : ""}">${formatoMoneda(c.pendiente)}</td>
    <td class="num">${formatoMoneda(c.premios)}</td>
    <td class="num ${c.utilidad < 0 ? "deuda" : "ok"}">${formatoMoneda(c.utilidad)}</td>
    <td class="num ${c.utilidad_proyectada < 0 ? "deuda" : "ok"}">${formatoMoneda(c.utilidad_proyectada)}</td>
  `;
  const filas = categorias
    .map((c) => `<tr><td>${escaparHtml(c.categoria || "-")}</td>${celdas(c)}</tr>`)
    .join("");
  return `
    <h2 style="margin:18px 0 6px;font-size:15px;">Inscripción y premios por categoría</h2>
    <table class="fin-report-table">
      <thead>
        <tr>
          <th>Categoría</th>
          <th class="num">Equipos</th>
          <th class="num">Esperado</th>
          <th class="num">Cobrado</th>
          <th class="num">Pendiente</th>
          <th class="num">Premios</th>
          <th class="num">Utilidad</th>
          <th class="num">Proyectada</th>
        </tr>
      </thead>
      <tbody>${filas}</tbody>
      <tfoot><tr><td><strong>Total</strong></td>${celdas(data.total || {})}</tr></tfoot>
    </table>
  `;
}

async function imprimirReporteEjecutivoFinanzas() {
  const data = finanzasState.ultimoEjecutivo || {};
  const filasData = Array.isArray(data.filas) ? data.filas : [];
  const resumen = data.resumen || null;
  if (!filasData.length || !resumen) {
    mostrarNotificacion("No hay datos del resumen ejecutivo para imprimir", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  const filas = filasData
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.campeonato_nombre || "-")}</td>
          <td class="num">${x.equipos}</td>
          <td class="num">${formatoMoneda(x.total_cargos)}</td>
          <td class="num">${formatoMoneda(x.total_abonos)}</td>
          <td class="num ${x.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(x.saldo)}</td>
          <td class="num">${formatoMoneda(x.inscripcion_cargos)}</td>
          <td class="num">${formatoMoneda(x.arbitraje_cargos)}</td>
          <td class="num">${formatoMoneda(x.multas_saldo)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Resumen Ejecutivo Financiero</h1>
        <div class="fin-report-sub">Corte: ${escaparHtml(formatearFechaHoraReporte(new Date().toISOString()))}</div>
      </div>
      <div class="fin-report-grid">
        <div><strong>Campeonatos:</strong> ${resumen.campeonatos}</div>
        <div><strong>Equipos con mov.:</strong> ${resumen.equipos}</div>
        <div><strong>Total cargos:</strong> ${formatoMoneda(resumen.total_cargos)}</div>
        <div><strong>Total abonos:</strong> ${formatoMoneda(resumen.total_abonos)}</div>
        <div><strong>Saldo global:</strong> <span class="${resumen.saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumen.saldo)}</span></div>
        <div><strong>Saldo multas:</strong> <span class="${resumen.multas_saldo > 0 ? "deuda" : "ok"}">${formatoMoneda(resumen.multas_saldo)}</span></div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Campeonato</th>
            <th class="num">Equipos</th>
            <th class="num">Cargos</th>
            <th class="num">Abonos</th>
            <th class="num">Saldo</th>
            <th class="num">Cargos inscripción</th>
            <th class="num">Cargos arbitraje</th>
            <th class="num">Saldo multas</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
      ${renderTablaReporteInscripcionPorCategoria(campeonatoId)}
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Resumen Ejecutivo Financiero"),
    tituloVentana: "Resumen Ejecutivo Financiero",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

async function imprimirReporteResumenEquipos() {
  const filasData = Array.isArray(finanzasState.ultimoResumenEquipos)
    ? finanzasState.ultimoResumenEquipos
    : [];
  if (!filasData.length) {
    mostrarNotificacion("No hay datos del resumen por equipo para imprimir", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(
    document.getElementById("fin-campeonato")?.value || "",
    10
  );
  const campeonato = obtenerCampeonatoPorId(campeonatoId);
  const auspiciantes = await cargarAuspiciantesActivosReporte(campeonatoId);

  // «A favor» en vez de $0,00 cuando el equipo pagó de más en un rubro, para
  // que la suma de las columnas cuadre con el Total.
  const celdaSaldo = (rubro) => {
    const s = describirSaldoRubroFinanzas(rubro);
    const prefijo = s.etiqueta === "A favor" ? "A favor " : "";
    return `<td class="num ${s.claseImpresion}">${prefijo}${formatoMoneda(s.monto)}</td>`;
  };
  let hayFavorImpresion = false;
  const filas = filasData
    .map((x, idx) => {
      const ins = describirSaldoRubroFinanzas(x.inscripcion);
      const tot = describirSaldoRubroFinanzas(x.total);
      if (
        ["inscripcion", "arbitraje", "tarjetas_amarillas", "tarjetas_rojas", "multas_otras"].some(
          (k) => describirSaldoRubroFinanzas(x[k]).etiqueta === "A favor"
        )
      ) {
        hayFavorImpresion = true;
      }
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td>${escaparHtml(x.evento_nombre || "Sin categoría")}${x.equipo_en_categoria === false ? ' <strong class="deuda">(no es su categoría)</strong>' : ""}</td>
          <td class="num">
            <div>Pagado: <span class="${x.inscripcion.abonos > 0 ? "ok" : ""}">${formatoMoneda(x.inscripcion.abonos || 0)}</span></div>
            <div>${ins.etiqueta}: <span class="${ins.claseImpresion}">${formatoMoneda(ins.monto)}</span></div>
          </td>
          ${celdaSaldo(x.arbitraje)}
          ${celdaSaldo(x.tarjetas_amarillas)}
          ${celdaSaldo(x.tarjetas_rojas)}
          ${celdaSaldo(x.multas_otras)}
          <td class="num ${tot.claseImpresion}">${tot.etiqueta === "A favor" ? "A favor " : ""}${formatoMoneda(tot.monto)}</td>
        </tr>
      `;
    })
    .join("");

  // Una fila por equipo y categoría: los conteos son por equipo.
  const equiposDeudores = new Set(filasData.filter((x) => x.total.saldo > 0).map((x) => x.equipo_id)).size;
  const totalEquiposResumen = new Set(filasData.map((x) => x.equipo_id)).size;

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Resumen por Equipo</h1>
        <div class="fin-report-sub">Corte: ${escaparHtml(formatearFechaHoraReporte(new Date().toISOString()))}</div>
      </div>
      <div class="fin-report-grid">
        <div><strong>Equipos:</strong> ${totalEquiposResumen}</div>
        <div><strong>Equipos con saldo pendiente:</strong> ${equiposDeudores}</div>
      </div>
      <table class="fin-report-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Equipo</th>
            <th>Categoría</th>
            <th class="num">Inscripción</th>
            <th class="num">Arbitraje</th>
            <th class="num">T. Amarillas</th>
            <th class="num">T. Rojas</th>
            <th class="num">Otras multas</th>
            <th class="num">Total</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
      ${
        hayFavorImpresion
          ? `<div class="fin-report-sub">«A favor»: pagó más de lo cargado en ese rubro; se descuenta del Total (todos los cargos menos todos los pagos).</div>`
          : ""
      }
    </div>
    ${renderPieAuspiciantes(auspiciantes)}
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Resumen por Equipo"),
    tituloVentana: "Resumen por Equipo",
    cuerpoHtml: html,
    autoPrint: true,
  });
}

let finPrintStylesInjected = false;

function asegurarEstilosImpresionFinanzas() {
  if (finPrintStylesInjected) return;
  const style = document.createElement("style");
  style.id = "fin-print-styles";
  style.textContent = `
      #fin-print-offscreen {
        position: fixed;
        left: -9999px;
        top: 0;
        width: 820px;
        background: #ffffff;
        padding: 16px;
        font-family: "Segoe UI", Arial, sans-serif;
        color: #242424;
      }
      #fin-print-offscreen * { box-sizing: border-box; }
      .fin-doc {
        max-width: 980px;
        margin: 0 auto;
      }
      .fin-membrete {
        border: 1px solid #d1dae8;
        border-radius: 8px;
        padding: 8px 10px;
        margin-bottom: 12px;
        display: grid;
        grid-template-columns: 74px 1fr;
        align-items: center;
        gap: 10px;
      }
      .fin-membrete-left {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .fin-membrete-logo,
      .fin-membrete-logo-fallback {
        width: 62px;
        height: 62px;
        border-radius: 8px;
        object-fit: contain;
        border: 1px solid #d1dae8;
        background: #fff;
      }
      .fin-membrete-logo-fallback {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        color: #334155;
      }
      .fin-membrete-center {
        text-align: center;
      }
      .fin-membrete-org {
        font-size: 0.95rem;
        font-weight: 700;
        color: #242424;
      }
      .fin-membrete-camp {
        font-size: 1.12rem;
        font-weight: 900;
        color: #242424;
      }
      .fin-report-wrap {
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 12px;
      }
      .fin-report-wrap-recibo {
        max-width: 760px;
        margin: 0 auto;
      }
      .fin-report-header {
        margin-bottom: 10px;
        text-align: center;
      }
      .fin-report-header h1 {
        margin: 0;
        font-size: 1.12rem;
      }
      .fin-report-sub {
        margin-top: 4px;
        color: #334155;
        font-size: 0.9rem;
      }
      .fin-report-meta {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 10px;
      }
      .fin-report-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px 14px;
        margin-bottom: 10px;
      }
      .fin-report-box {
        border: 1px solid #dbe4ef;
        border-radius: 6px;
        padding: 8px;
        margin-bottom: 14px;
      }
      .fin-report-amount {
        font-weight: 800;
        font-size: 1.05rem;
      }
      .fin-report-signatures {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 22px;
        margin-top: 28px;
      }
      .fin-sign-block {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .fin-sign-slot {
        min-height: 50px;
        width: 100%;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 8px;
      }
      .fin-sign-img-firma {
        max-height: 46px;
        max-width: 150px;
        object-fit: contain;
      }
      .fin-sign-img-sello {
        max-height: 50px;
        max-width: 50px;
        object-fit: contain;
        opacity: 0.85;
      }
      .fin-sign {
        border-top: 1px solid #334155;
        padding-top: 6px;
        text-align: center;
        width: 100%;
        font-size: 0.9rem;
      }
      .fin-report-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.84rem;
      }
      .fin-report-table th,
      .fin-report-table td {
        border: 1px solid #cbd5e1;
        padding: 5px 6px;
        text-align: left;
        vertical-align: top;
      }
      .fin-report-table th {
        background: #eef4fb;
      }
      .fin-report-table td.num,
      .fin-report-table th.num {
        text-align: right;
        white-space: nowrap;
      }
      .fin-report-empty {
        text-align: center;
        color: #64748b;
      }
      .fin-sponsors {
        margin-top: 10px;
        border: 1px solid #d1dae8;
        border-radius: 8px;
        padding: 8px;
      }
      .fin-sponsors-title {
        text-transform: uppercase;
        text-align: center;
        font-size: 0.75rem;
        font-weight: 800;
        color: #334155;
        margin-bottom: 6px;
      }
      .fin-sponsors-grid {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 2px;
      }
      .fin-sponsor-item {
        flex: 0 1 90px;
        width: 90px;
        min-height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2px;
      }
      .fin-sponsor-logo {
        width: 100%;
        max-width: 84px;
        max-height: 32px;
        object-fit: contain;
      }
      .fin-sponsor-name {
        font-size: 0.68rem;
        text-align: center;
        font-weight: 700;
        line-height: 1.05;
      }
      .ok { color: #15803d; font-weight: 700; }
      .deuda { color: #b91c1c; font-weight: 700; }
      .favor { color: #1d4ed8; font-weight: 700; }
      #fin-print-offscreen .acciones-gasto { display: none !important; }
      #fin-print-offscreen table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
      #fin-print-offscreen th,
      #fin-print-offscreen td {
        border: 1px solid #cbd5e1;
        padding: 5px 6px;
        text-align: left;
      }
      #fin-print-offscreen th { background: #eef4fb; }
  `;
  document.head.appendChild(style);
  finPrintStylesInjected = true;
}

async function exportarNodoPDFFinanzas(node, nombreArchivo) {
  if (!node || !window.html2canvas || !window.jspdf?.jsPDF) {
    throw new Error("No se pudo preparar la exportación PDF");
  }

  const canvas = await window.html2canvas(node, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    windowWidth: Math.max(node.scrollWidth, node.clientWidth),
    windowHeight: Math.max(node.scrollHeight, node.clientHeight),
  });

  const imgData = canvas.toDataURL("image/png");
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(nombreArchivo);
}

function esperarImagenesReporteFinanzas(container, timeoutMs = 4000) {
  const imgs = Array.from(container.querySelectorAll("img"));
  if (!imgs.length) return Promise.resolve();
  const promesas = imgs.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  });
  return Promise.race([
    Promise.all(promesas),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

function slugArchivoFinanzas(texto) {
  const slug = String(texto || "reporte")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return slug || "reporte";
}

async function abrirVentanaReporteFinanzas({
  membreteHtml = "",
  tituloVentana = "Reporte",
  cuerpoHtml,
}) {
  asegurarEstilosImpresionFinanzas();

  const contenedor = document.createElement("div");
  contenedor.id = "fin-print-offscreen";
  contenedor.innerHTML = `
    <div class="fin-doc">
      ${membreteHtml || ""}
      ${cuerpoHtml}
    </div>
  `;
  document.body.appendChild(contenedor);

  try {
    await esperarImagenesReporteFinanzas(contenedor);
    const fecha = new Date().toISOString().slice(0, 10);
    const nombreArchivo = `${slugArchivoFinanzas(tituloVentana)}_${fecha}.pdf`;
    await exportarNodoPDFFinanzas(contenedor, nombreArchivo);
    mostrarNotificacion("PDF generado correctamente", "success");
  } catch (error) {
    console.error(error);
    mostrarNotificacion(error.message || "No se pudo generar el PDF del reporte", "error");
  } finally {
    contenedor.remove();
  }
}

function obtenerTextoSeleccion(id, fallback = "-") {
  const select = document.getElementById(id);
  if (!select) return fallback;
  const opt = select.options?.[select.selectedIndex];
  const texto = opt?.textContent?.trim();
  return texto || fallback;
}

function generarNumeroRecibo(id, campeonatoNumero = null) {
  const consecutivo = String(Number(id) || 0).padStart(6, "0");
  if (!Number.isFinite(Number(id)) || Number(id) <= 0) return "REC-000000";
  const campNum = obtenerNumeroSecuencial(campeonatoNumero);
  if (campNum) {
    return `REC-C${String(campNum).padStart(3, "0")}-${consecutivo}`;
  }
  return `REC-${consecutivo}`;
}

function formatearFechaHoraReporte(valor) {
  if (!valor) return "-";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return String(valor);
  return d.toLocaleString("es-EC", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderResumenEjecutivoFinanzas(filas = [], resumen = null) {
  const cont = document.getElementById("fin-ejecutivo-contenido");
  if (!cont) return;
  if (!Array.isArray(filas) || !filas.length || !resumen) {
    cont.innerHTML = renderVacio("No hay datos ejecutivos para los filtros actuales.");
    return;
  }

  const rows = filas
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.campeonato_nombre || "-")}</td>
          <td>${x.equipos}</td>
          <td>${formatoMoneda(x.total_cargos)}</td>
          <td>${formatoMoneda(x.total_abonos)}</td>
          <td class="${x.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(x.saldo)}</td>
          <td>${formatoMoneda(x.inscripcion_cargos)}</td>
          <td>${formatoMoneda(x.arbitraje_cargos)}</td>
          <td>${formatoMoneda(x.multas_saldo)}</td>
          <td class="fin-saldo-deuda">${formatoMoneda(x.total_gastos)}</td>
          <td class="${x.utilidad >= 0 ? "fin-saldo-ok" : "fin-saldo-deuda"}">${formatoMoneda(x.utilidad)}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <div class="fin-sanciones-resumen">
      <div><strong>Campeonatos:</strong> ${resumen.campeonatos}</div>
      <div><strong>Equipos con movimiento:</strong> ${resumen.equipos}</div>
      <div><strong>Total cargos:</strong> ${formatoMoneda(resumen.total_cargos)}</div>
      <div><strong>Total abonos:</strong> ${formatoMoneda(resumen.total_abonos)}</div>
      <div><strong>Saldo global:</strong> <span class="${resumen.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumen.saldo)}</span></div>
      <div><strong>Saldo multas:</strong> <span class="${resumen.multas_saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumen.multas_saldo)}</span></div>
      <div><strong>Total egresos:</strong> <span class="fin-saldo-deuda">${formatoMoneda(resumen.total_gastos)}</span></div>
      <div><strong>Utilidad:</strong> <span class="${resumen.utilidad >= 0 ? "fin-saldo-ok" : "fin-saldo-deuda"}">${formatoMoneda(resumen.utilidad)}</span></div>
    </div>
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>#</th>
          <th>Campeonato</th>
          <th>Equipos</th>
          <th>Cargos</th>
          <th>Abonos</th>
          <th>Saldo</th>
          <th>Cargos inscripción</th>
          <th>Cargos arbitraje</th>
          <th>Saldo multas</th>
          <th>Egresos</th>
          <th>Utilidad</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderBadgeEstadoFinanzas(estado) {
  const clave = String(estado || "").toLowerCase();
  const etiquetas = {
    pagado: "Pagado",
    abonado: "Abonado",
    pendiente: "Pendiente",
    sin_cargo: "Sin cargo",
    al_dia: "Al día",
    deudor: "Debe",
  };
  const texto = etiquetas[clave] || estado || "-";
  return `<span class="fin-badge-estado fin-badge-${escaparHtml(clave)}">${escaparHtml(texto)}</span>`;
}

// Saldo de un rubro: cargos - abonos. Si es negativo el equipo pagó de más
// en ese rubro («a favor») y eso descuenta del Total; antes se mostraba
// «Debe $0,00» y el Total parecía no cuadrar (caso Bimbo, 04-dic-2026).
function describirSaldoRubroFinanzas(rubro) {
  const saldo = Number(rubro?.saldo ?? Number(rubro?.cargos || 0) - Number(rubro?.abonos || 0)) || 0;
  if (saldo < -0.004) return { etiqueta: "A favor", monto: -saldo, clase: "fin-saldo-favor", claseImpresion: "favor" };
  return { etiqueta: "Debe", monto: Math.max(0, saldo), clase: saldo > 0.004 ? "fin-saldo-deuda" : "fin-saldo-ok", claseImpresion: saldo > 0.004 ? "deuda" : "ok" };
}

function renderCeldaRubroFinanzas(rubro, { esTotal = false } = {}) {
  if (!rubro) return `<span class="fin-badge-estado fin-badge-sin_cargo">Sin cargo</span>`;
  const pagado = Number(rubro.abonos || 0);
  // Sin cargos y sin pagos: nada que mostrar. Con pagos sin cargo (p. ej.
  // tarjetas cobradas en la planilla pero no registradas) se muestra el saldo
  // a favor en vez de ocultarlo.
  if (Number(rubro.cargos || 0) === 0 && pagado === 0) {
    return `<span class="fin-badge-estado fin-badge-sin_cargo">Sin cargo</span>`;
  }
  const s = describirSaldoRubroFinanzas(rubro);
  const ayuda = esTotal
    ? ' title="Total = todos los cargos − todos los pagos. Un saldo a favor en un rubro descuenta del total."'
    : s.etiqueta === "A favor"
    ? ' title="Pagó más de lo que se le cargó en este rubro. Revisa la planilla o los movimientos."'
    : "";
  return `
    <div class="fin-rubro-fila">
      <span class="fin-rubro-lbl">Pagado</span>
      <span class="${pagado > 0 ? "fin-saldo-ok" : "fin-rubro-cero"}">${formatoMoneda(pagado)}</span>
    </div>
    <div class="fin-rubro-fila"${ayuda}>
      <span class="fin-rubro-lbl">${s.etiqueta}</span>
      <span class="${s.clase}">${formatoMoneda(s.monto)}</span>
    </div>
  `;
}

// Categoría de la fila del resumen. Si los movimientos están registrados con
// una categoría en la que el equipo no participa, se avisa para corregirlos.
function renderCategoriaResumenEquipo(x = {}) {
  const nombre = escaparHtml(x.evento_nombre || "Sin categoría");
  if (x.equipo_en_categoria === false) {
    return `${nombre}<br><span class="fin-badge-estado fin-badge-pendiente" title="Corrige la categoría de estos movimientos en Movimientos">No es su categoría</span>`;
  }
  return nombre;
}

function renderTablaResumenEquipos(equipos = []) {
  const cont = document.getElementById("fin-resumen-equipos-contenido");
  if (!cont) return;
  if (!Array.isArray(equipos) || !equipos.length) {
    cont.innerHTML = renderVacio("No hay equipos con movimientos financieros para los filtros actuales.");
    return;
  }

  const hayFavor = equipos.some((x) =>
    ["inscripcion", "arbitraje", "tarjetas_amarillas", "tarjetas_rojas", "multas_otras"].some(
      (k) => describirSaldoRubroFinanzas(x[k]).etiqueta === "A favor"
    )
  );
  const rows = equipos
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td>${renderCategoriaResumenEquipo(x)}</td>
          <td>${renderCeldaRubroFinanzas(x.inscripcion)}</td>
          <td>${renderCeldaRubroFinanzas(x.arbitraje)}</td>
          <td>${renderCeldaRubroFinanzas(x.tarjetas_amarillas)}</td>
          <td>${renderCeldaRubroFinanzas(x.tarjetas_rojas)}</td>
          <td>${renderCeldaRubroFinanzas(x.multas_otras)}</td>
          <td>${renderCeldaRubroFinanzas(x.total, { esTotal: true })}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>#</th>
          <th>Equipo</th>
          <th>Categoría</th>
          <th>Inscripción</th>
          <th>Arbitraje</th>
          <th>T. Amarillas</th>
          <th>T. Rojas</th>
          <th>Otras multas</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    ${
      hayFavor
        ? `<p class="fin-resumen-equipos-hint">«A favor»: el equipo pagó más de lo cargado en ese rubro (p. ej. un pago anotado en la planilla sin su tarjeta o sin su cargo de arbitraje). Ese valor se descuenta del <strong>Total</strong>, que es todos los cargos menos todos los pagos.</p>`
        : ""
    }
  `;
}

function renderTablaMovimientos(movimientos) {
  const cont = document.getElementById("fin-movimientos-contenido");
  if (!cont) return;
  if (!movimientos.length) {
    cont.innerHTML = renderVacio("No hay movimientos para los filtros actuales.");
    return;
  }

  const CONCEPTO_MOV_LABEL = {
    inscripcion: "Inscripción", arbitraje: "Arbitraje", multa: "Multa",
    pago: "Pago", ajuste: "Ajuste", otro: "Otro",
    alquiler_cancha: "Alquiler cancha", tizado: "Tizado",
    delegado: "Delegado", transporte: "Transporte", comida: "Comida",
  };
  const TIPO_MOV_LABEL = { cargo: "Cargo", abono: "Abono", egreso: "Egreso" };

  const rows = movimientos
    .map((m) => {
      const esGasto = m._es_gasto === true;
      const tipoBadge = esGasto
        ? `<span class="badge" style="background:#fee2e2;color:#b91c1c">Egreso</span>`
        : `<span class="badge">${escaparHtml(TIPO_MOV_LABEL[m.tipo_movimiento] || m.tipo_movimiento || "-")}</span>`;
      const montoClass = esGasto ? "fin-saldo-deuda" : (m.tipo_movimiento === "abono" ? "fin-saldo-ok" : "");
      return `
        <tr${esGasto ? ' style="background:#fff5f5"' : ""}>
          <td class="fin-col-fecha">${escaparHtml(formatearFechaFinanzas(m.fecha_movimiento))}</td>
          <td>${escaparHtml(m.campeonato_nombre || "-")}</td>
          <td>${escaparHtml(m.evento_nombre || "-")}</td>
          <td>${escaparHtml(m.equipo_nombre || "-")}</td>
          <td>${tipoBadge}</td>
          <td>${escaparHtml(CONCEPTO_MOV_LABEL[m.concepto] || m.concepto || "-")}</td>
          <td class="fin-col-monto ${montoClass}">${formatoMoneda(m.monto)}</td>
          <td>${escaparHtml(m.estado || "-")}</td>
          <td class="fin-col-descripcion">${escaparHtml(m.descripcion || "-")}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Campeonato</th>
          <th>Categoría</th>
          <th>Equipo</th>
          <th>Tipo</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Estado</th>
          <th>Descripción</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderTablaSancionesFinancieras(filas = [], resumen = null) {
  const cont = document.getElementById("fin-sanciones-contenido");
  if (!cont) return;
  if (!Array.isArray(filas) || !filas.length || !resumen) {
    cont.innerHTML = renderVacio("No hay sanciones financieras registradas con los filtros actuales.");
    return;
  }

  const rows = filas
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td>${formatoMoneda(x.ta.cargo)}</td>
          <td>${formatoMoneda(x.ta.abono)}</td>
          <td class="${x.ta.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(x.ta.saldo)}</td>
          <td>${formatoMoneda(x.tr.cargo)}</td>
          <td>${formatoMoneda(x.tr.abono)}</td>
          <td class="${x.tr.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(x.tr.saldo)}</td>
          <td>${formatoMoneda(x.otras.saldo)}</td>
          <td class="${x.total_saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(x.total_saldo)}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <div class="fin-sanciones-resumen">
      <div><strong>Equipos:</strong> ${resumen.equipos}</div>
      <div><strong>TA saldo:</strong> <span class="${resumen.ta.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumen.ta.saldo)}</span></div>
      <div><strong>TR saldo:</strong> <span class="${resumen.tr.saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumen.tr.saldo)}</span></div>
      <div><strong>Otras multas saldo:</strong> ${formatoMoneda(resumen.otras.saldo)}</div>
      <div><strong>Saldo total sanciones:</strong> <span class="${resumen.total_saldo > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(resumen.total_saldo)}</span></div>
    </div>
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>#</th>
          <th>Equipo</th>
          <th>TA Cargos</th>
          <th>TA Abonos</th>
          <th>TA Saldo</th>
          <th>TR Cargos</th>
          <th>TR Abonos</th>
          <th>TR Saldo</th>
          <th>Otras multas</th>
          <th>Saldo total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderMorosidad(equipos) {
  const cont = document.getElementById("fin-morosidad-contenido");
  if (!cont) return;
  if (!equipos.length) {
    cont.innerHTML = renderVacio("No hay equipos morosos en el contexto seleccionado.");
    return;
  }

  const rows = equipos
    .map((x, idx) => {
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escaparHtml(x.equipo_nombre || "-")}</td>
          <td>${escaparHtml(x.campeonato_nombre || "-")}</td>
          <td>${formatoMoneda(x.total_cargos)}</td>
          <td>${formatoMoneda(x.total_abonos)}</td>
          <td class="${Number(x.saldo || 0) > 0 ? "fin-saldo-deuda" : "fin-saldo-ok"}">${formatoMoneda(x.saldo)}</td>
          <td>${formatoMoneda(x.saldo_vencido)}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>#</th>
          <th>Equipo</th>
          <th>Campeonato</th>
          <th>Cargos</th>
          <th>Abonos</th>
          <th>Saldo</th>
          <th>Vencido</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderTablaEstadoCuenta(items) {
  const cont = document.getElementById("fin-estado-cuenta-movimientos");
  if (!cont) return;
  if (!items.length) {
    cont.innerHTML = renderVacio("Sin movimientos para este equipo.");
    return;
  }

  const CONCEPTO_EC_LABEL = {
    inscripcion: "Inscripción", arbitraje: "Arbitraje", multa: "Tarjeta / Multa",
    pago: "Pago", ajuste: "Ajuste", otro: "Otro",
  };
  const TIPO_EC_COLOR = { cargo: "#fef3c7;color:#92400e", abono: "#d1fae5;color:#065f46" };

  const rows = items
    .map((m) => {
      const documentado = Boolean(m.documento_id);
      const estadoMov = String(m.estado || "").toLowerCase();
      const estadoDoc = String(m.documento_estado || "").toLowerCase();
      const anulado = estadoMov === "anulado";
      const puedeSeleccionar = !documentado && !anulado;
      const docNumero = m.documento_numero || (m.documento_id ? `#${m.documento_id}` : "");
      const docBadge = documentado
        ? `<span class="${estadoDoc === "anulado" ? "badge-estado-pendiente" : "badge-estado-activo"}">
            ${estadoDoc === "anulado" ? "Doc. anulada" : "Documentado"} ${escaparHtml(docNumero)}
          </span>`
        : '<span style="color:#94a3b8;">—</span>';
      const tipoBg = TIPO_EC_COLOR[m.tipo_movimiento] || "";
      const tipoBadge = `<span class="badge" style="background:${tipoBg}">${escaparHtml(m.tipo_movimiento || "-")}</span>`;
      const conceptoLabel = CONCEPTO_EC_LABEL[m.concepto] || m.concepto || "-";
      const descripcionMov = m.descripcion ? `<span style="color:#64748b;font-size:0.82em">${escaparHtml(m.descripcion)}</span>` : "";

      return `
        <tr${anulado ? ' style="opacity:0.45;text-decoration:line-through"' : ""}>
          <td>
            <input
              type="checkbox"
              class="fin-mov-doc-check"
              value="${escaparHtml(m.id)}"
              ${puedeSeleccionar ? "" : "disabled"}
              aria-label="Seleccionar movimiento para documento"
            />
          </td>
          <td class="fin-col-fecha">${escaparHtml(formatearFechaFinanzas(m.fecha_movimiento))}</td>
          <td>${tipoBadge}</td>
          <td>${escaparHtml(conceptoLabel)}<br>${descripcionMov}</td>
          <td class="fin-col-monto${m.tipo_movimiento === "abono" && !anulado ? " fin-saldo-ok" : ""}">${formatoMoneda(m.monto)}</td>
          <td>${escaparHtml(m.estado || "-")}</td>
          <td>${escaparHtml(m.evento_nombre || "-")}</td>
          <td>${docBadge}</td>
        </tr>
      `;
    })
    .join("");

  cont.innerHTML = `
    <table class="tabla-estadistica tabla-estadistica-compacta">
      <thead>
        <tr>
          <th>Doc.</th>
          <th>Fecha</th>
          <th>Tipo</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Estado</th>
          <th>Categoría</th>
          <th>Documento</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function formatoMoneda(v) {
  const n = Number(v || 0);
  if (!Number.isFinite(n)) return "$0.00";
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
}

function formatearFechaFinanzas(valor) {
  if (!valor) return "-";
  const texto = String(valor).trim();
  if (!texto) return "-";
  if (texto.includes("T")) return texto.split("T")[0];
  return texto.slice(0, 10);
}

function renderCargando(texto) {
  return `
    <div class="empty-state">
      <i class="fas fa-spinner fa-spin"></i>
      <p>${escaparHtml(texto)}</p>
    </div>
  `;
}

function renderVacio(texto) {
  return `
    <div class="empty-state">
      <i class="fas fa-circle-info"></i>
      <p>${escaparHtml(texto)}</p>
    </div>
  `;
}

function escaparHtml(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ─── Gastos Operativos ────────────────────────────────────────────────────────

const GASTOS_LABELS = {
  arbitraje:      "Arbitraje",
  delegado:       "Delegado / Vocal",
  alquiler_cancha:"Alquiler cancha",
  tizado:         "Tizado",
  transporte:     "Transporte",
  comida:         "Comida",
  premios:        "Premios",
  otro:           "Otro",
};

const GASTOS_ICONOS = {
  arbitraje:       "fas fa-whistle",
  delegado:        "fas fa-user-tie",
  alquiler_cancha: "fas fa-futbol",
  tizado:          "fas fa-spray-can",
  transporte:      "fas fa-bus",
  comida:          "fas fa-utensils",
  premios:         "fas fa-trophy",
  otro:            "fas fa-tag",
};

function inicializarGastosOperativos() {
  configurarToggleReporte("btn-toggle-gastos", "fin-gastos-contenido", true);

  document.getElementById("btn-toggle-form-gasto")?.addEventListener("click", () => {
    limpiarFormGasto();
    const wrap = document.getElementById("fin-form-gasto-wrap");
    if (wrap) wrap.style.display = wrap.style.display === "none" ? "block" : "none";
  });

  document.getElementById("btn-gasto-cancelar")?.addEventListener("click", () => {
    limpiarFormGasto();
    const wrap = document.getElementById("fin-form-gasto-wrap");
    if (wrap) wrap.style.display = "none";
  });

  document.getElementById("fin-form-gasto")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await guardarGasto();
  });

  document.getElementById("btn-fin-imprimir-gastos")?.addEventListener("click", imprimirGastos);

  // Sincronizar partidos al cambiar categoría/evento en el form de gasto
  document.getElementById("gasto-campeonato")?.addEventListener("change", () => {
    sincronizarFormGasto();
  });
  document.getElementById("gasto-evento")?.addEventListener("change", () => {
    cargarPartidosParaGasto();
  });
}

function sincronizarFormGasto() {
  const campId = document.getElementById("gasto-campeonato")?.value;
  const evSel = document.getElementById("gasto-evento");
  if (!evSel) return;

  const eventos = (finanzasState.eventos || []).filter(
    (e) => String(e.campeonato_id) === String(campId)
  );
  evSel.innerHTML = '<option value="">Sin categoría</option>';
  eventos.forEach((ev) => {
    const opt = document.createElement("option");
    opt.value = ev.id;
    opt.textContent = ev.nombre;
    evSel.appendChild(opt);
  });

  cargarPartidosParaGasto();
}

async function cargarPartidosParaGasto() {
  const campId = document.getElementById("gasto-campeonato")?.value;
  const evId = document.getElementById("gasto-evento")?.value;
  const sel = document.getElementById("gasto-partido");
  if (!sel) return;

  sel.innerHTML = '<option value="">Sin partido</option>';
  if (!campId) return;

  try {
    const params = new URLSearchParams({ campeonato_id: campId });
    if (evId) params.append("evento_id", evId);
    const data = await ApiClient.get(`/partidos?${params.toString()}`);
    const partidos = data.partidos || data || [];
    partidos.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      const num = p.numero_partido_visible ? `P${p.numero_partido_visible} - ` : "";
      const local = p.equipo_local_nombre || "?";
      const visit = p.equipo_visitante_nombre || "?";
      opt.textContent = `${num}${local} vs ${visit}`;
      sel.appendChild(opt);
    });
  } catch (_) {}
}

function limpiarFormGasto() {
  ["gasto-id", "gasto-referencia", "gasto-descripcion"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const monto = document.getElementById("gasto-monto");
  if (monto) monto.value = "";
  const fecha = document.getElementById("gasto-fecha");
  if (fecha) fecha.value = new Date().toISOString().slice(0, 10);
  document.getElementById("gasto-categoria").value = "arbitraje";
  document.getElementById("gasto-partido").value = "";
  document.getElementById("btn-gasto-guardar").innerHTML =
    '<i class="fas fa-save"></i> Guardar gasto';

  // Precargar campeonato activo
  const campSel = document.getElementById("gasto-campeonato");
  const finCamp = document.getElementById("fin-campeonato");
  if (campSel && finCamp?.value) {
    campSel.innerHTML = "";
    (finanzasState.campeonatos || []).forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nombre;
      if (String(c.id) === String(finCamp.value)) opt.selected = true;
      campSel.appendChild(opt);
    });
    sincronizarFormGasto();
  }
}

function poblarSelectCampeonatosGasto() {
  const sel = document.getElementById("gasto-campeonato");
  if (!sel) return;
  sel.innerHTML = "";
  (finanzasState.campeonatos || []).forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.nombre;
    sel.appendChild(opt);
  });
  sincronizarFormGasto();
}

async function guardarGasto() {
  const id = document.getElementById("gasto-id")?.value;
  const body = {
    campeonato_id: document.getElementById("gasto-campeonato")?.value || null,
    evento_id:     document.getElementById("gasto-evento")?.value     || null,
    partido_id:    document.getElementById("gasto-partido")?.value    || null,
    categoria:     document.getElementById("gasto-categoria")?.value,
    monto:         document.getElementById("gasto-monto")?.value,
    fecha_gasto:   document.getElementById("gasto-fecha")?.value      || null,
    referencia:    document.getElementById("gasto-referencia")?.value || null,
    descripcion:   document.getElementById("gasto-descripcion")?.value || null,
  };

  try {
    if (id) {
      await ApiClient.put(`/finanzas/gastos/${id}`, body);
    } else {
      await ApiClient.post("/finanzas/gastos", body);
    }
    document.getElementById("fin-form-gasto-wrap").style.display = "none";
    limpiarFormGasto();
    await Promise.all([cargarGastosOperativos(), cargarUtilidadPorRubroFinanzas()]);
    mostrarNotificacion("Gasto guardado", "success");
  } catch (err) {
    mostrarNotificacion(err.message || "Error al guardar gasto", "error");
  }
}

async function eliminarGasto(id) {
  if (!confirm("¿Eliminar este gasto?")) return;
  try {
    await ApiClient.delete(`/finanzas/gastos/${id}`);
    await Promise.all([cargarGastosOperativos(), cargarUtilidadPorRubroFinanzas()]);
    mostrarNotificacion("Gasto eliminado", "success");
  } catch (err) {
    mostrarNotificacion(err.message || "Error al eliminar", "error");
  }
}

function editarGasto(gasto) {
  document.getElementById("gasto-id").value = gasto.id;
  document.getElementById("gasto-campeonato").value = gasto.campeonato_id;
  sincronizarFormGasto();
  // Pequeño delay para que se carguen los selects dependientes
  setTimeout(() => {
    if (gasto.evento_id) document.getElementById("gasto-evento").value = gasto.evento_id;
    cargarPartidosParaGasto().then(() => {
      if (gasto.partido_id) document.getElementById("gasto-partido").value = gasto.partido_id;
    });
  }, 100);
  document.getElementById("gasto-categoria").value = gasto.categoria;
  document.getElementById("gasto-monto").value = gasto.monto;
  document.getElementById("gasto-fecha").value = gasto.fecha_gasto?.slice(0, 10) || "";
  document.getElementById("gasto-referencia").value = gasto.referencia || "";
  document.getElementById("gasto-descripcion").value = gasto.descripcion || "";
  document.getElementById("btn-gasto-guardar").innerHTML =
    '<i class="fas fa-save"></i> Actualizar gasto';

  const wrap = document.getElementById("fin-form-gasto-wrap");
  if (wrap) wrap.style.display = "block";
  wrap?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function cargarGastosOperativos() {
  const cont = document.getElementById("fin-gastos-contenido");
  if (!cont) return;

  const campId = document.getElementById("fin-campeonato")?.value;
  const params = new URLSearchParams();
  if (campId) params.append("campeonato_id", campId);

  try {
    const data = await ApiClient.get(`/finanzas/gastos?${params.toString()}`);
    const gastos = data.gastos || [];

    if (!gastos.length) {
      cont.innerHTML = renderVacio("No hay gastos registrados para este campeonato.");
      return;
    }

    // Totales por categoría
    const totalesCat = {};
    let totalGeneral = 0;
    gastos.forEach((g) => {
      totalesCat[g.categoria] = (totalesCat[g.categoria] || 0) + Number(g.monto);
      totalGeneral += Number(g.monto);
    });

    const resumenHtml = Object.entries(totalesCat)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, tot]) => `
        <span class="gasto-badge-resumen">
          <i class="${GASTOS_ICONOS[cat] || "fas fa-tag"}"></i>
          ${GASTOS_LABELS[cat] || cat}: <strong>$${Number(tot).toFixed(2)}</strong>
        </span>`)
      .join("");

    const filasHtml = gastos.map((g) => `
      <tr>
        <td>${g.fecha_gasto?.slice(0, 10) || "-"}</td>
        <td><span class="badge-categoria-gasto badge-${g.categoria}">
          <i class="${GASTOS_ICONOS[g.categoria] || "fas fa-tag"}"></i>
          ${GASTOS_LABELS[g.categoria] || g.categoria}
        </span></td>
        <td>${escaparHtml(g.evento_nombre || "-")}</td>
        <td>${escaparHtml(g.partido_numero ? `P${g.partido_numero}` : "-")}</td>
        <td>${escaparHtml(g.descripcion || "-")}</td>
        <td>${escaparHtml(g.referencia || "-")}</td>
        <td class="monto-gasto"><strong>$${Number(g.monto).toFixed(2)}</strong></td>
        <td>${escaparHtml(g.registrado_por || "-")}</td>
        <td class="acciones-gasto">
          <button class="btn btn-xs btn-outline" onclick="editarGasto(${JSON.stringify(g).replace(/"/g, "&quot;")})">
            <i class="fas fa-pencil"></i>
          </button>
          <button class="btn btn-xs btn-danger" onclick="eliminarGasto(${g.id})">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`).join("");

    cont.innerHTML = `
      <div class="gastos-resumen-badges">${resumenHtml}
        <span class="gasto-badge-total">
          Total: <strong>$${totalGeneral.toFixed(2)}</strong>
        </span>
      </div>
      <table class="tabla-finanzas gastos-tabla">
        <thead>
          <tr>
            <th>Fecha</th><th>Tipo</th><th>Categoría</th><th>Partido</th>
            <th>Descripción</th><th>Referencia</th><th>Monto</th>
            <th>Registrado por</th><th>Acciones</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>`;
  } catch (err) {
    cont.innerHTML = renderVacio("No se pudieron cargar los gastos.");
    console.warn("Error cargando gastos:", err.message);
  }
}

async function imprimirGastos() {
  const cont = document.getElementById("fin-gastos-contenido");
  if (!cont || !cont.innerHTML.trim()) {
    mostrarNotificacion("No hay gastos para imprimir", "warning");
    return;
  }

  const campeonatoId = Number.parseInt(document.getElementById("gasto-campeonato")?.value || "", 10);
  const campeonato = obtenerCampeonatoPorId(campeonatoId);

  const html = `
    <div class="fin-report-wrap">
      <div class="fin-report-header">
        <h1>Gastos Operativos</h1>
        <div class="fin-report-sub">Corte: ${escaparHtml(formatearFechaHoraReporte(new Date().toISOString()))}</div>
      </div>
      ${cont.innerHTML}
    </div>
  `;

  await abrirVentanaReporteFinanzas({
    membreteHtml: renderMembreteReporte(campeonato, "Gastos Operativos"),
    tituloVentana: "Gastos Operativos",
    cuerpoHtml: html,
  });
}
