const API = window.resolveApiBaseUrl
  ? window.resolveApiBaseUrl()
  : window.API_BASE_URL || `${window.location.origin}/api`;
const BACKEND_BASE = API.replace(/\/api\/?$/, "");
const IMG_TORNEO_ACTIVO = "assets/ltc/torneos/Torneo1.jpeg";
const IMG_TORNEO_PROXIMO = "assets/ltc/torneos/ProximoTorneo.jpeg";
const IMG_TORNEO_SVG_A = "assets/ltc/torneos/ProximoA.svg";
const IMG_TORNEO_SVG_B = "assets/ltc/torneos/ProximoB.svg";
const ES_PORTAL_PAGE = /\/portal\.html$/i.test(window.location.pathname);

let portalContextoActual = null;
const RONDAS_PLAYOFF_PORTAL_ORDEN = [
  "reclasificacion",
  "32vos",
  "16vos",
  "12vos",
  "8vos",
  "4tos",
  "semifinal",
  "final",
  "tercer_puesto",
];
// Rondas que forman el árbol principal del bracket (con conectores entre partidos).
// reclasificacion y tercer_puesto se muestran aparte porque no encajan en el árbol binario.
const RONDAS_BRACKET_PRINCIPAL_PORTAL = new Set([
  "32vos",
  "16vos",
  "12vos",
  "8vos",
  "4tos",
  "semifinal",
  "final",
]);
const LIMITE_TORNEOS_PORTADA = 6;
const ESTADOS_TORNEOS_PORTADA = new Set(["en_curso"]);
const ESTADOS_TORNEOS_LISTADO_PUBLICO = new Set(["en_curso", "inscripcion", "finalizado"]);

// Slug de landing personalizada: /liga/<slug> (servido como index.html via rewrite).
function leerSlugLandingDesdePath() {
  const match = String(window.location.pathname || "").match(
    /^\/liga\/([a-z0-9-]{1,60})\/?$/i
  );
  return match ? match[1].toLowerCase() : null;
}

function leerContextoPortalDesdeUrl() {
  const params = new URLSearchParams(window.location.search);
  const tieneCampeonatoEnUrl = params.has("campeonato");
  const tieneEventoEnUrl = params.has("evento");
  const organizadorSlug = leerSlugLandingDesdePath();
  const pageKey = ES_PORTAL_PAGE ? "portal.html" : "index.html";
  const routeContext = window.RouteContext?.read?.(pageKey, [
    "campeonato",
    "evento",
    "organizador",
  ]) || {};
  const campeonato = Number.parseInt(routeContext.campeonato || "", 10);
  const evento = Number.parseInt(routeContext.evento || "", 10);
  const organizador = Number.parseInt(routeContext.organizador || "", 10);
  return {
    // En la landing principal no debemos reabrir automaticamente el ultimo
    // torneo visto solo por contexto persistido. Ahi solo se respeta torneo/evento
    // cuando vienen explicitamente en la URL.
    campeonatoId:
      Number.isFinite(campeonato) &&
      campeonato > 0 &&
      (ES_PORTAL_PAGE || tieneCampeonatoEnUrl)
        ? campeonato
        : null,
    eventoId:
      Number.isFinite(evento) &&
      evento > 0 &&
      (ES_PORTAL_PAGE || tieneEventoEnUrl)
        ? evento
        : null,
    organizadorId: Number.isFinite(organizador) && organizador > 0 ? organizador : null,
    organizadorSlug,
  };
}

function normalizarLogoUrl(logoUrl) {
  if (!logoUrl) return "";
  const s = String(logoUrl).trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/")) return `${BACKEND_BASE}${s}`;
  if (s.startsWith("uploads/")) return `${BACKEND_BASE}/${s}`;
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(s)) return `${BACKEND_BASE}/uploads/campeonatos/${s}`;
  return `${BACKEND_BASE}/${s}`;
}

function normalizarMediaPortal(url) {
  return normalizarLogoUrl(url);
}

function normalizarRondaPlayoffPortal(ronda) {
  return String(ronda || "").trim().toLowerCase();
}

function normalizarTextoCoincidenciaPortal(valor = "") {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function construirClaveCoincidenciaPlayoffPortal(item = {}) {
  const localId = Number.parseInt(item?.equipo_local_id, 10);
  const visitanteId = Number.parseInt(item?.equipo_visitante_id, 10);
  if (
    Number.isFinite(localId) &&
    localId > 0 &&
    Number.isFinite(visitanteId) &&
    visitanteId > 0
  ) {
    return `ids:${localId}-${visitanteId}`;
  }
  const local = normalizarTextoCoincidenciaPortal(item?.equipo_local_nombre);
  const visitante = normalizarTextoCoincidenciaPortal(item?.equipo_visitante_nombre);
  if (local && visitante) return `names:${local}|${visitante}`;
  return "";
}

function obtenerIndiceRondaPlayoffPortal(ronda) {
  const key = normalizarRondaPlayoffPortal(ronda);
  const idx = RONDAS_PLAYOFF_PORTAL_ORDEN.indexOf(key);
  return idx >= 0 ? idx : Number.MAX_SAFE_INTEGER;
}

function construirClaveBloquePortal(partido = {}) {
  const ronda = normalizarRondaPlayoffPortal(
    partido?.playoff_ronda || (partido?.es_reclasificacion_playoff ? "reclasificacion" : "")
  );
  if (ronda) {
    return {
      key: `playoff:${ronda}`,
      numero: null,
      playoff_ronda: ronda,
    };
  }
  return {
    key: String(partido?.jornada ?? "Sin jornada"),
    numero: partido?.jornada ?? "Sin jornada",
    playoff_ronda: "",
  };
}

function ordenarBloquesPortal(a, b) {
  const rondaA = normalizarRondaPlayoffPortal(a?.playoff_ronda);
  const rondaB = normalizarRondaPlayoffPortal(b?.playoff_ronda);
  if (rondaA && rondaB) {
    const idxA = obtenerIndiceRondaPlayoffPortal(rondaA);
    const idxB = obtenerIndiceRondaPlayoffPortal(rondaB);
    if (idxA !== idxB) return idxA - idxB;
  }
  if (rondaA !== rondaB) {
    return rondaA ? 1 : -1;
  }
  const aNum = Number.parseInt(a?.numero, 10);
  const bNum = Number.parseInt(b?.numero, 10);
  if (Number.isFinite(aNum) && Number.isFinite(bNum)) return aNum - bNum;
  return String(a?.numero ?? "").localeCompare(String(b?.numero ?? ""));
}

function normalizarPayloadEliminatoriasPortal(payload = []) {
  if (Array.isArray(payload)) return { rondas: payload };
  return payload && typeof payload === "object" ? payload : { rondas: [] };
}

function enriquecerColeccionesPortal(partidos = [], eliminatoriasPayload = []) {
  const partidosList = Array.isArray(partidos) ? partidos : [];
  const eliminatoriasData = normalizarPayloadEliminatoriasPortal(eliminatoriasPayload);
  const rondas = Array.isArray(eliminatoriasData?.rondas) ? eliminatoriasData.rondas : [];

  const slotsPorPartidoId = new Map();
  const slotsFallbackPorClave = new Map();
  rondas.forEach((ronda) => {
    const rondaRaw = normalizarRondaPlayoffPortal(ronda?.ronda);
    (Array.isArray(ronda?.partidos) ? ronda.partidos : []).forEach((slot) => {
      const partidoId = Number.parseInt(slot?.partido_id, 10);
      const slotNormalizado = {
        ...slot,
        playoff_ronda: rondaRaw || normalizarRondaPlayoffPortal(slot?.ronda),
      };
      if (Number.isFinite(partidoId) && partidoId > 0) {
        slotsPorPartidoId.set(partidoId, slotNormalizado);
        return;
      }
      const claveFallback = construirClaveCoincidenciaPlayoffPortal(slotNormalizado);
      if (claveFallback) {
        if (!slotsFallbackPorClave.has(claveFallback)) {
          slotsFallbackPorClave.set(claveFallback, []);
        }
        slotsFallbackPorClave.get(claveFallback).push(slotNormalizado);
      }
    });
  });

  const partidosEnriquecidos = partidosList.map((partido) => {
    let slot = slotsPorPartidoId.get(Number.parseInt(partido?.id, 10));
    if (!slot) {
      const jornadaRaw = partido?.jornada;
      const esLegacySinJornada =
        !normalizarRondaPlayoffPortal(partido?.playoff_ronda) &&
        (jornadaRaw === null ||
          jornadaRaw === undefined ||
          String(jornadaRaw || "").trim() === "" ||
          String(jornadaRaw || "").trim().toLowerCase() === "sin jornada");
      if (esLegacySinJornada) {
        const claveFallback = construirClaveCoincidenciaPlayoffPortal(partido);
        const candidatos = claveFallback ? slotsFallbackPorClave.get(claveFallback) : null;
        if (Array.isArray(candidatos) && candidatos.length) {
          slot = candidatos.shift();
        }
      }
    }
    if (!slot) return partido;
    return {
      ...partido,
      playoff_ronda: partido?.playoff_ronda || slot?.playoff_ronda || null,
      playoff_partido_numero:
        partido?.playoff_partido_numero ?? slot?.numero_visible ?? slot?.partido_numero ?? null,
      equipo_local_logo_url:
        partido?.equipo_local_logo_url || slot?.equipo_local_logo || null,
      equipo_visitante_logo_url:
        partido?.equipo_visitante_logo_url || slot?.equipo_visitante_logo || null,
      tiene_planilla_publicada:
        partido?.tiene_planilla_publicada === true || slot?.tiene_planilla_publicada === true,
    };
  });

  const partidosPorId = new Map(
    partidosEnriquecidos
      .map((partido) => [Number.parseInt(partido?.id, 10), partido])
      .filter(([id]) => Number.isFinite(id) && id > 0)
  );

  const rondasEnriquecidas = rondas.map((ronda) => ({
    ...ronda,
    partidos: (Array.isArray(ronda?.partidos) ? ronda.partidos : []).map((slot) => {
      const partidoRelacionado = partidosPorId.get(Number.parseInt(slot?.partido_id, 10));
      const base = {
        ...slot,
        playoff_ronda:
          normalizarRondaPlayoffPortal(ronda?.ronda) ||
          normalizarRondaPlayoffPortal(slot?.playoff_ronda),
      };
      if (!partidoRelacionado) {
        return base;
      }
      return {
        ...base,
        estado: partidoRelacionado?.estado || base?.estado || null,
        fecha_partido: partidoRelacionado?.fecha_partido || base?.fecha_partido || null,
        hora_partido: partidoRelacionado?.hora_partido || base?.hora_partido || null,
        cancha: partidoRelacionado?.cancha || base?.cancha || null,
        jornada: partidoRelacionado?.jornada ?? base?.jornada ?? null,
        numero_campeonato:
          Number.isFinite(Number(partidoRelacionado?.numero_campeonato)) &&
          Number(partidoRelacionado.numero_campeonato) > 0
            ? Number(partidoRelacionado.numero_campeonato)
            : base?.numero_campeonato ?? null,
        resultado_local:
          Number.isFinite(Number(partidoRelacionado?.resultado_local))
            ? Number(partidoRelacionado.resultado_local)
            : base?.resultado_local ?? null,
        resultado_visitante:
          Number.isFinite(Number(partidoRelacionado?.resultado_visitante))
            ? Number(partidoRelacionado.resultado_visitante)
            : base?.resultado_visitante ?? null,
        equipo_local_nombre:
          base?.equipo_local_nombre || partidoRelacionado?.equipo_local_nombre || null,
        equipo_visitante_nombre:
          base?.equipo_visitante_nombre || partidoRelacionado?.equipo_visitante_nombre || null,
        equipo_local_logo:
          base?.equipo_local_logo || partidoRelacionado?.equipo_local_logo_url || null,
        equipo_visitante_logo:
          base?.equipo_visitante_logo || partidoRelacionado?.equipo_visitante_logo_url || null,
        tiene_planilla_publicada:
          partidoRelacionado?.tiene_planilla_publicada === true ||
          base?.tiene_planilla_publicada === true,
      };
    }),
  }));

  // Slots de playoff que no tienen un partido en el endpoint regular (evento_id diferente).
  // Se agregan como partidos virtuales para que aparezcan en el tab Resultados.
  const slotsHuerfanos = rondasEnriquecidas.flatMap((ronda) =>
    (Array.isArray(ronda?.partidos) ? ronda.partidos : [])
      .filter((slot) => {
        const pid = Number.parseInt(slot?.partido_id, 10);
        return !Number.isFinite(pid) || !partidosPorId.has(pid);
      })
      .map((slot) => ({
        ...slot,
        id: Number.isFinite(Number.parseInt(slot?.partido_id, 10))
          ? Number.parseInt(slot.partido_id, 10)
          : null,
        equipo_local_logo_url: slot?.equipo_local_logo_url || slot?.equipo_local_logo || null,
        equipo_visitante_logo_url: slot?.equipo_visitante_logo_url || slot?.equipo_visitante_logo || null,
      }))
  );

  return {
    partidos: [...partidosEnriquecidos, ...slotsHuerfanos],
    eliminatorias: {
      ...eliminatoriasData,
      rondas: rondasEnriquecidas,
    },
  };
}

function obtenerUrlInicioPortalCompartible() {
  const organizadorId = Number.parseInt(portalContextoActual?.organizadorId, 10);
  if (Number.isFinite(organizadorId) && organizadorId > 0) {
    window.RouteContext?.save?.("index.html", { organizador: organizadorId });
  }
  return "index.html#torneos";
}

function abrirTorneoEnNuevaPestana(href, contexto = null) {
  let targetHref = String(href || "").trim();
  if (!targetHref && contexto?.campeonatoId) {
    targetHref = construirUrlPortalCampeonato(contexto.campeonatoId, {
      eventoId: contexto?.eventoId,
      organizadorId: contexto?.organizadorId,
    });
  }
  if (!targetHref) return;
  if (contexto && typeof contexto === "object") {
    window.RouteContext?.save?.("portal.html", {
      campeonato: Number.isFinite(Number.parseInt(contexto.campeonatoId, 10))
        ? Number.parseInt(contexto.campeonatoId, 10)
        : null,
      evento: Number.isFinite(Number.parseInt(contexto.eventoId, 10))
        ? Number.parseInt(contexto.eventoId, 10)
        : null,
      organizador: Number.isFinite(Number.parseInt(contexto.organizadorId, 10))
        ? Number.parseInt(contexto.organizadorId, 10)
        : null,
    });
  }
  window.open(targetHref, "_blank", "noopener");
}

function abrirDetallePortalCampeonato(campeonatoId, organizadorId = null) {
  const contexto = {
    campeonatoId: Number.parseInt(campeonatoId, 10) || null,
    organizadorId: Number.parseInt(organizadorId, 10) || null,
  };
  guardarContextoPortalCompartible(contexto);
  abrirTorneoEnNuevaPestana(
    construirUrlPortalCampeonato(contexto.campeonatoId, {
      organizadorId: contexto.organizadorId,
    }),
    contexto
  );
}

function obtenerImagenCardPortal(torneo) {
  const custom = normalizarMediaPortal(
    torneo?.card_image_url || torneo?.organizador_logo_url || torneo?.logo_url || ""
  );
  if (custom) return custom;
  const estado = String(torneo?.estado || "planificacion")
    .trim()
    .toLowerCase()
    .replace("planificacion", "borrador");
  return estado === "en_curso" ? IMG_TORNEO_ACTIVO : IMG_TORNEO_PROXIMO;
}

function limpiarCodigoTorneo(texto) {
  if (texto == null) return "";
  return String(texto)
    .replace(/\bT\d{2,}\s*[:\-]\s*[A-Z0-9]+\b/gi, "")
    .replace(/\bT\d{2,}[A-Z0-9]{2,}\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s\-:|]+|[\s\-:|]+$/g, "")
    .trim();
}

// Parsea una fecha evitando el desfase UTC.
// PostgreSQL/pg puede devolver DATE como "YYYY-MM-DD" o como "YYYY-MM-DDT00:00:00.000Z".
// Ambos casos representan solo una fecha sin hora real → se construyen como hora local
// para evitar que UTC-5 retroceda el display 1 día.
function parseFechaLocalPortal(valor) {
  if (!valor) return null;
  const s = String(valor).trim();
  // Extraer la parte YYYY-MM-DD si es string de solo fecha o ISO medianoche UTC
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00|$)/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  // Fecha con hora real → new Date() interpreta correctamente
  return new Date(s);
}

function formatearFechaPortal(fecha) {
  if (!fecha) return "Por definir";
  const d = parseFechaLocalPortal(fecha);
  if (!d || Number.isNaN(d.getTime())) return String(fecha);
  return d.toLocaleDateString("es-EC", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function formatearFechaLargaPortal(fecha) {
  const d = parseFechaLocalPortal(fecha);
  if (!d || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-EC", { day: "2-digit", month: "long", year: "numeric" });
}

// Rango de fechas en formato largo para las tarjetas (mismo modelo que paginaLTC).
function rangoFechaLargoPortal(torneo) {
  const ini = formatearFechaLargaPortal(torneo?.fecha_inicio);
  const fin = formatearFechaLargaPortal(torneo?.fecha_fin);
  if (ini && fin) return `${ini} - ${fin}`;
  return ini || fin || "Fechas por publicar";
}

function etiquetaDeportePortal(torneo) {
  const raw = String(torneo?.tipo_deporte || torneo?.tipo_futbol || "futbol")
    .trim()
    .toLowerCase();
  if (raw.includes("basquet")) return "Básquetbol";
  if (raw.includes("futsal") || raw.includes("sala")) return "Futsala";
  if (raw.includes("indor") || raw.includes("indoor")) return "Indor";
  if (raw.includes("11")) return "Fútbol 11";
  if (raw.includes("_9") || raw === "futbol9") return "Fútbol 9";
  if (raw.includes("_8")) return "Fútbol 8";
  if (raw.includes("_7") || raw.includes("f7")) return "Fútbol 7";
  if (raw.includes("_6")) return "Fútbol 6";
  if (raw.includes("_5")) return "Fútbol 5";
  return "Fútbol";
}

function limpiarResumenPortal(texto = "", max = 180) {
  const clean = String(texto || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}...`;
}

// Nombre corto de la plataforma de una transmisión, para el botón del portal
// ("Ver en YouTube"). Usa la plataforma registrada y, si falta, el dominio del
// enlace. Los directos se abren en la plataforma (TikTok no permite incrustarlos).
function nombrePlataformaTransmision(tx) {
  const texto = `${tx?.plataforma || ""} ${tx?.url_publica || ""}`.toLowerCase();
  if (/youtube|youtu\.be/.test(texto)) return "YouTube";
  if (/facebook|fb\.watch/.test(texto)) return "Facebook";
  if (/tiktok/.test(texto)) return "TikTok";
  if (/twitch/.test(texto)) return "Twitch";
  return "";
}

function textoBotonTransmision(tx, enVivo) {
  const plataforma = nombrePlataformaTransmision(tx);
  if (enVivo) return plataforma ? `📺 Ver en vivo en ${plataforma}` : "📺 Ver en vivo";
  return plataforma ? `Ver en ${plataforma} →` : "Ver →";
}

// Enlaces del directo (transmisión simultánea en varias plataformas). Solo
// http(s); si la transmisión es anterior a los enlaces, usa url_publica.
function enlacesTransmision(tx) {
  const lista = Array.isArray(tx?.enlaces) && tx.enlaces.length
    ? tx.enlaces
    : (tx?.url_publica ? [{ plataforma: tx.plataforma, url: tx.url_publica }] : []);
  return lista.filter((e) => /^https?:\/\//i.test(String(e?.url || "")));
}

// Un botón por plataforma; con varias, cada botón dice solo la plataforma.
function botonesTransmisionHtml(tx, enVivo, estilo) {
  const enlaces = enlacesTransmision(tx);
  return enlaces
    .map((e) => {
      const datos = { plataforma: e.plataforma, url_publica: e.url };
      const plataforma = nombrePlataformaTransmision(datos);
      const texto = enlaces.length > 1 && plataforma
        ? `${enVivo ? "📺 " : ""}${plataforma}`
        : textoBotonTransmision(datos, enVivo);
      return `<a href="${escPortal(e.url)}" target="_blank" rel="noopener noreferrer" ${estilo}>${escPortal(texto)}</a>`;
    })
    .join("");
}

function escPortal(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizarCategoriasResumenPortal(resumen) {
  const data =
    typeof resumen === "string"
      ? (() => {
          try {
            return JSON.parse(resumen);
          } catch (_) {
            return [];
          }
        })()
      : resumen;

  if (!Array.isArray(data)) return [];
  return data
    .map((item) => ({
      id: Number.parseInt(item?.id, 10),
      nombre: limpiarCodigoTorneo(item?.nombre || ""),
      total_equipos: Number.parseInt(item?.total_equipos, 10) || 0,
      modalidad: item?.modalidad || null,
      metodo_competencia: item?.metodo_competencia || "grupos",
      clasificacion_tabla_acumulada: item?.clasificacion_tabla_acumulada === true,
    }))
    .filter((item) => Number.isFinite(item.id) && item.id > 0 && item.nombre);
}

function capitalizarPortal(texto = "") {
  const clean = String(texto || "").trim();
  if (!clean) return "";
  return `${clean.charAt(0).toUpperCase()}${clean.slice(1)}`;
}

function humanizarTokenPortal(valor = "") {
  return String(valor || "")
    .trim()
    .replace(/_/g, " ")
    .replace(/\s+/g, " ");
}

function normalizarEstadoTorneoPortal(estado) {
  return String(estado || "")
    .trim()
    .toLowerCase();
}

function formatearModalidadPortal(valor = "") {
  const raw = String(valor || "").trim().toLowerCase();
  if (!raw) return "";
  const alias = {
    weekend: "Fin de semana",
    fin_de_semana: "Fin de semana",
    semanal: "Semanal",
    diario: "Diario",
  };
  return alias[raw] || capitalizarPortal(humanizarTokenPortal(raw));
}

function formatearFormatoCompetenciaPortal(valor = "") {
  const raw = String(valor || "").trim().toLowerCase();
  if (!raw) return "";
  const alias = {
    grupos: "Grupos",
    liga: "Liga",
    eliminatoria: "Eliminatoria",
    todos_contra_todos: "Todos contra todos",
    grupos_y_eliminacion: "Grupos y eliminacion",
    tabla_acumulada: "Tabla acumulada",
  };
  return alias[raw] || capitalizarPortal(humanizarTokenPortal(raw));
}

function obtenerMetodoCompetenciaVisiblePortal(item = {}) {
  if (item?.clasificacion_tabla_acumulada === true) return "tabla_acumulada";
  return String(item?.metodo_competencia || "grupos").trim().toLowerCase();
}

function renderSkeletonTarjetasTorneo(n = 4) {
  return Array.from({ length: n }, () => `
    <div class="portal-skeleton-card" aria-hidden="true">
      <div class="sk-media"></div>
      <div class="sk-body">
        <div class="sk-line sk-title"></div>
        <div class="sk-line sk-sub"></div>
        <div class="sk-line sk-meta"></div>
        <div class="sk-line sk-tags"></div>
      </div>
    </div>
  `).join("");
}

function renderSkeletonResultadosRecientes(n = 3) {
  return Array.from({ length: n }, () => `
    <div class="portal-resultado-skeleton-card" aria-hidden="true">
      <div class="sk-meta-line portal-shimmer-bg"></div>
      <div class="sk-marcador-row">
        <div class="sk-avatar-sm portal-shimmer-bg"></div>
        <div class="sk-score-box portal-shimmer-bg"></div>
        <div class="sk-avatar-sm portal-shimmer-bg"></div>
      </div>
      <div class="sk-meta-line portal-shimmer-bg" style="width:30%;align-self:center;"></div>
    </div>
  `).join("");
}

function renderMetaCardPortal(torneo) {
  const categorias = normalizarCategoriasResumenPortal(torneo?.categorias_resumen);
  if (!categorias.length) return "";

  const modalidades = [...new Set(categorias.map((item) => formatearModalidadPortal(item.modalidad)).filter(Boolean))];
  const formatos = [
    ...new Set(
      categorias
        .map((item) => formatearFormatoCompetenciaPortal(obtenerMetodoCompetenciaVisiblePortal(item)))
        .filter(Boolean)
    ),
  ];
  const resumen = [];
  if (modalidades.length) resumen.push(`Modalidad: ${modalidades.join(" / ")}`);
  if (formatos.length) resumen.push(`Formato: ${formatos.join(" / ")}`);
  if (!resumen.length) return "";
  return `<p class="portal-card-meta">${escPortal(resumen.join(" · "))}</p>`;
}

function obtenerMotivoEliminacionPortal(row = {}) {
  if (row.eliminado_manual === true) {
    return row.motivo_eliminacion_label || "Eliminado manualmente";
  }
  const noPresentaciones = Number(row.no_presentaciones || 0);
  if (row.eliminado_automatico === true && noPresentaciones > 0) {
    return `${noPresentaciones} no presentaciones`;
  }
  return row.eliminado_competencia === true ? "Equipo eliminado" : "";
}

function renderCeldaEliminadoPortal(row = {}, classes = "") {
  const motivo = obtenerMotivoEliminacionPortal(row);
  const className = [classes, "portal-tabla-posicion-eliminado-main"].filter(Boolean).join(" ");
  return `
    <td class="${className}" colspan="8" ${motivo ? `title="${escPortal(motivo)}"` : ""}>
      <div class="portal-tabla-posicion-eliminado-overlay">ELIMINADO</div>
    </td>
  `;
}

function construirUrlPortalCampeonato(campeonatoId, options = {}) {
  const params = new URLSearchParams();
  params.set("campeonato", String(campeonatoId));
  if (Number.isFinite(Number.parseInt(options?.eventoId, 10))) {
    params.set("evento", String(Number.parseInt(options.eventoId, 10)));
  }
  if (Number.isFinite(Number.parseInt(options?.organizadorId, 10))) {
    params.set("organizador", String(Number.parseInt(options.organizadorId, 10)));
  }
  return `portal.html?${params.toString()}`;
}

function guardarContextoPortalCompartible(contexto = {}) {
  const payload = {
    campeonato: Number.isFinite(Number.parseInt(contexto?.campeonatoId, 10))
      ? Number.parseInt(contexto.campeonatoId, 10)
      : null,
    evento: Number.isFinite(Number.parseInt(contexto?.eventoId, 10))
      ? Number.parseInt(contexto.eventoId, 10)
      : null,
    organizador: Number.isFinite(Number.parseInt(contexto?.organizadorId, 10))
      ? Number.parseInt(contexto.organizadorId, 10)
      : null,
  };
  window.RouteContext?.save?.("portal.html", payload);
  if (!ES_PORTAL_PAGE) {
    window.RouteContext?.save?.("index.html", payload);
  }
}

function renderCategoriasResumenCard(torneo) {
  const categorias = normalizarCategoriasResumenPortal(torneo?.categorias_resumen);
  if (!categorias.length) return "";

  return `
    <div class="portal-card-categorias">
      ${categorias
        .map((categoria) => {
          const n = Number.parseInt(categoria.total_equipos, 10) || 0;
          const valor = n > 0
            ? `<strong>${n.toLocaleString("es-EC")}</strong>`
            : `<small>Por confirmar</small>`;
          return `
            <span class="portal-card-categoria-chip">
              <span>${escPortal(categoria.nombre)}</span>
              ${valor}
            </span>`;
        })
        .join("")}
    </div>
  `;
}

function renderCardTorneoPrincipal(torneo) {
  const nombre = limpiarCodigoTorneo(torneo?.nombre) || "Torneo LT&C";
  const organizador = String(torneo?.organizador || "").trim();
  const estado = String(torneo?.estado || "planificacion")
    .trim()
    .toLowerCase()
    .replace("planificacion", "borrador");
  const labelEstado =
    { borrador: "Borrador", inscripcion: "Inscripción", en_curso: "En Curso", finalizado: "Finalizado" }[estado] ||
    "Activo";
  const imagenCard = obtenerImagenCardPortal(torneo);
  const imagenCardFallback = estado === "en_curso" ? IMG_TORNEO_ACTIVO : IMG_TORNEO_PROXIMO;
  const campeonatoId = Number.parseInt(torneo?.id, 10) || 0;
  const organizadorId = Number.parseInt(portalContextoActual?.organizadorId, 10) || 0;
  const hrefPortal = construirUrlPortalCampeonato(campeonatoId, {
    organizadorId: organizadorId || null,
  });
  const textoFecha = rangoFechaLargoPortal(torneo);
  const deporte = etiquetaDeportePortal(torneo);

  return `
    <article
      class="portal-campeonato-card"
      onclick="abrirDetallePortalCampeonato(${campeonatoId}, ${organizadorId || "null"})"
      onkeypress="if(event.key==='Enter'||event.key===' '){event.preventDefault();abrirDetallePortalCampeonato(${campeonatoId}, ${organizadorId || "null"});}"
      role="button"
      tabindex="0"
    >
      <div class="portal-card-media">
        <img src="${imagenCard}" alt="${nombre}" loading="lazy" onerror="this.onerror=null;this.src='${imagenCardFallback}';" />
        <span class="portal-card-estado estado-${estado}">${labelEstado}</span>
      </div>
      <div class="portal-card-body">
        ${organizador ? `<p class="portal-card-organizer">${escPortal(organizador)}</p>` : ""}
        <h3>${nombre}</h3>
        <div class="portal-card-sport"><i class="fas fa-medal"></i> ${escPortal(deporte)}</div>
        <div class="portal-card-date">
          <i class="fas fa-calendar-days"></i>
          <span>${escPortal(textoFecha)}</span>
        </div>
        ${renderCategoriasResumenCard(torneo)}
        <div class="portal-card-actions">
          <a
            class="portal-card-btn"
            href="${escPortal(hrefPortal)}"
            target="_blank"
            rel="noopener noreferrer"
            onclick="event.stopPropagation(); abrirDetallePortalCampeonato(${campeonatoId}, ${organizadorId || "null"}); return false;"
          ><i class="fas fa-arrow-up-right-from-square"></i> Ver torneo</a>
        </div>
      </div>
    </article>
  `;
}

function renderEquipoParticipanteLanding(equipo = {}) {
  const nombre = String(equipo?.nombre || "").trim() || "Equipo";
  const logo = normalizarMediaPortal(equipo?.logo_url || "");
  const equipoId = Number.parseInt(equipo?.id, 10);
  const eventoId = Number.parseInt(equipo?.evento_id, 10);
  const href = Number.isFinite(equipoId)
    ? `equipo-publico.html?id=${equipoId}${Number.isFinite(eventoId) ? `&evento=${eventoId}` : ""}&back=${encodeURIComponent(window.location.href)}`
    : "";
  const eventoNombre = limpiarCodigoTorneo(equipo?.evento_nombre || "");
  const totalJugadores = Number.parseInt(equipo?.total_jugadores, 10);
  const meta = [
    eventoNombre || "",
    Number.isFinite(totalJugadores) && totalJugadores > 0
      ? `${totalJugadores} jugador${totalJugadores !== 1 ? "es" : ""}`
      : "",
  ].filter(Boolean).join(" • ");
  const tag = href ? "a" : "article";
  const hrefAttr = href ? ` href="${escPortal(href)}"` : "";
  return `
    <${tag} class="ltc-team-chip-card" title="${escPortal(nombre)}"${hrefAttr}>
      <div class="ltc-team-chip-logo">
        ${
          logo
            ? `<img src="${logo}" alt="${escPortal(nombre)}" loading="lazy" />`
            : `<span>${escPortal(nombre.slice(0, 2).toUpperCase())}</span>`
        }
      </div>
      <div class="ltc-team-chip-copy">
        <div class="ltc-team-chip-name">${escPortal(nombre)}</div>
        ${meta ? `<div class="ltc-team-chip-meta">${escPortal(meta)}</div>` : ""}
      </div>
      ${href ? '<i class="fas fa-chevron-right ltc-team-chip-arrow"></i>' : ""}
    </${tag}>
  `;
}

// Avatar chico (solo logo + iniciales de respaldo) para la vista previa
// "quiénes ya están" del bloque de bienvenida -- a diferencia de
// renderEquipoParticipanteLanding() (tarjeta completa con nombre/meta),
// acá el objetivo es una fila compacta de circulos, sin texto.
function renderAvatarEquipoPreview(equipo = {}) {
  const nombre = String(equipo?.nombre || "").trim() || "Equipo";
  const logo = normalizarMediaPortal(equipo?.logo_url || "");
  return `
    <span class="ltc-team-preview-avatar" title="${escPortal(nombre)}">
      ${
        logo
          ? `<img src="${logo}" alt="${escPortal(nombre)}" loading="lazy" />`
          : `<span>${escPortal(nombre.slice(0, 2).toUpperCase())}</span>`
      }
    </span>
  `;
}

function renderBloqueEquiposParticipantesLanding(campeonato = {}) {
  const equipos = Array.isArray(campeonato?.equipos_participantes)
    ? campeonato.equipos_participantes
    : [];
  if (!equipos.length) return "";

  const nombre = limpiarCodigoTorneo(campeonato?.nombre) || "Campeonato";
  const estado = String(campeonato?.estado || "borrador")
    .trim()
    .toLowerCase()
    .replace("planificacion", "borrador");
  const total = Number.parseInt(campeonato?.total_equipos, 10) || equipos.length;
  // Colapsado por defecto: el header es un botón que despliega los equipos
  // ocupando todo el ancho de la sección (ver toggle en initTeamGroupToggles).
  return `
    <article class="ltc-team-group-card">
      <button type="button" class="ltc-team-group-head" aria-expanded="false">
        <div>
          <h3>${escPortal(nombre)}</h3>
          <p>${total} equipo(s) inscritos</p>
        </div>
        <span class="badge-estado estado-${escPortal(estado)}">${escPortal(estado.replace(/_/g, " "))}</span>
        <i class="fas fa-chevron-down ltc-team-group-chevron" aria-hidden="true"></i>
      </button>
      <div class="ltc-team-chip-grid" hidden>
        ${equipos.map((equipo) => renderEquipoParticipanteLanding(equipo)).join("")}
      </div>
    </article>
  `;
}

// Ajusta el font-size de un nombre de equipo para que siempre entre en su
// tarjeta sin recortar texto ni usar "...". Estrategia en 3 pasos, en orden
// de preferencia:
//   1) Entrar en UNA sola línea sin partir ninguna palabra (se prueba con
//      white-space:nowrap): esto es lo más legible, y cubre tanto nombres
//      cortos (les toca font-size grande) como largos de una sola palabra
//      (les toca font-size chico, pero siguen enteros en una línea).
//   2) Si ni al tamaño mínimo entra en una línea, se permite envolver en
//      2 líneas -- pero SOLO cortando en espacios (word-break normal), nunca
//      a mitad de palabra. Sirve para nombres de varias palabras largos
//      ("DISTRIBUIDORA ROMERO RODAS").
//   3) Último recurso: si hay una sola palabra tan larga que ni al tamaño
//      mínimo entra en 2 líneas, recién ahí se permite partirla (overflow-
//      wrap:anywhere) para que al menos no se salga de la tarjeta.
// Antes el paso 2 se probaba primero con word-break:break-word habilitado
// desde el CSS base, y el resultado era que el algoritmo se conformaba con
// la primera partición "a la mitad de la palabra" que entraba en 2 líneas
// (ej. "CAFRILOSA" -> "CAFRILO"/"SA") en vez de seguir achicando hasta que
// la palabra completa entrara en una sola línea.
function ajustarNombreEquipoFit(el) {
  if (!el) return;
  const MIN_REM = 0.58;
  const MAX_REM = 0.92;
  const STEP_REM = 0.02;
  const MAX_LINEAS = 2;
  const LINE_HEIGHT = 1.25; // debe coincidir con .ltc-team-chip-name

  const rootFontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

  el.style.whiteSpace = "nowrap";
  el.style.overflowWrap = "normal";
  el.style.wordBreak = "normal";

  let size = MAX_REM;
  el.style.fontSize = `${size}rem`;
  const cabeEnUnaLinea = () => el.scrollWidth <= el.clientWidth + 1;

  // Paso 1: una sola línea, palabra completa.
  while (size > MIN_REM && !cabeEnUnaLinea()) {
    size = Math.max(MIN_REM, Math.round((size - STEP_REM) * 100) / 100);
    el.style.fontSize = `${size}rem`;
  }
  if (cabeEnUnaLinea()) return;

  // Paso 2: permitir 2 líneas partiendo solo en espacios.
  el.style.whiteSpace = "normal";
  size = MAX_REM;
  el.style.fontSize = `${size}rem`;

  const noEntra = () => {
    const maxAlturaPx = size * rootFontPx * LINE_HEIGHT * MAX_LINEAS + 1;
    return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > maxAlturaPx;
  };

  while (size > MIN_REM && noEntra()) {
    size = Math.max(MIN_REM, Math.round((size - STEP_REM) * 100) / 100);
    el.style.fontSize = `${size}rem`;
  }
  if (!noEntra()) return;

  // Paso 3: una sola palabra que ni al mínimo entra en 2 líneas sin cortarse.
  el.style.overflowWrap = "anywhere";
  el.style.wordBreak = "break-word";
}

function ajustarNombresEquiposEnGrid(grid) {
  if (!grid) return;
  grid.querySelectorAll(".ltc-team-chip-name").forEach(ajustarNombreEquipoFit);
}

// Re-ajusta todas las grillas de equipos visibles (no las colapsadas, para
// no medir texto oculto -- scrollHeight da 0 con display:none) cuando cambia
// el ancho disponible de columna (breakpoints responsive).
function reajustarNombresEquiposVisibles() {
  document
    .querySelectorAll("#ltc-team-welcome-groups .ltc-team-chip-grid:not([hidden])")
    .forEach(ajustarNombresEquiposEnGrid);
}

let _reajusteNombresEquiposTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(_reajusteNombresEquiposTimer);
  _reajusteNombresEquiposTimer = setTimeout(reajustarNombresEquiposVisibles, 200);
});

// Delegación de eventos: el contenedor se re-renderiza dinámicamente, así que
// el listener se registra una sola vez en el contenedor padre.
function initTeamGroupToggles() {
  const groups = document.getElementById("ltc-team-welcome-groups");
  if (!groups || groups.dataset.toggleBound === "true") return;
  groups.dataset.toggleBound = "true";
  groups.addEventListener("click", (event) => {
    const head = event.target.closest(".ltc-team-group-head");
    if (!head || !groups.contains(head)) return;
    const card = head.closest(".ltc-team-group-card");
    const grid = card?.querySelector(".ltc-team-chip-grid");
    if (!grid) return;
    const abierto = card.classList.toggle("is-open");
    grid.hidden = !abierto;
    head.setAttribute("aria-expanded", abierto ? "true" : "false");
    // El nombre se mide recién al abrir: mientras está `hidden` (display:none)
    // scrollHeight siempre da 0 y el ajuste no serviría de nada.
    if (abierto) ajustarNombresEquiposEnGrid(grid);
  });
}

function renderSeccionEquiposLanding(payload = {}, torneosVisibles = []) {
  const section = document.getElementById("equipos-bienvenida");
  const title = document.getElementById("ltc-team-welcome-title");
  const description = document.getElementById("ltc-team-welcome-description");
  const image = document.getElementById("ltc-team-welcome-image");
  const groups = document.getElementById("ltc-team-welcome-groups");
  const stat = document.getElementById("ltc-team-welcome-stat");
  const statCount = document.getElementById("ltc-team-welcome-stat-count");
  const statLabel = document.getElementById("ltc-team-welcome-stat-label");
  const preview = document.getElementById("ltc-team-welcome-preview");
  if (!section || !title || !description || !image || !groups) return;

  const portalConfig = payload?.portal_config || {};
  // "Bienvenida a Equipos" da la bienvenida a quienes se están sumando AHORA,
  // así que solo debe contar campeonatos con inscripción abierta -- no todo
  // el historial del organizador. Sin este filtro, un torneo "finalizado" de
  // hace meses (con toda su planilla completa) o uno "en_curso" ya cerrado
  // se sumaban al mensaje/avatares de un torneo distinto que recién está
  // arrancando, mostrando un total inflado y equipos que no corresponden.
  const torneosEnInscripcion = torneosVisibles.filter(
    (item) => String(item?.estado || "").trim().toLowerCase() === "inscripcion"
  );
  const campeonatosConEquipos = torneosEnInscripcion.filter(
    (item) => Array.isArray(item?.equipos_participantes) && item.equipos_participantes.length
  );

  const tituloConfigurado = String(portalConfig.equipos_bienvenida_titulo || "").trim();

  // La sección aparece si hay equipos inscritos O si el organizador la configuró
  // desde "Mi Landing" (paso 3). Antes se ocultaba siempre que no hubiera equipos.
  if (!campeonatosConEquipos.length && !tituloConfigurado) {
    section.style.display = "none";
    return;
  }

  title.textContent = tituloConfigurado || "Bienvenida a equipos participantes";
  description.textContent =
    portalConfig.equipos_bienvenida_descripcion ||
    "Estos son los equipos que ya forman parte de los campeonatos visibles del organizador.";
  const imagenBienvenida = String(
    portalConfig.equipos_bienvenida_imagen_url || portalConfig.hero_image_url || ""
  ).trim();
  const fallbackImage =
    document.getElementById("ltc-about-image")?.getAttribute("src") || "assets/ltc/bannerLTC.jpg";
  image.src = imagenBienvenida ? normalizarMediaPortal(imagenBienvenida) : fallbackImage;

  // Todos los equipos de todos los campeonatos visibles, en un solo arreglo,
  // para el mensaje ("¡X equipos ya confirmados!") y la fila de avatares.
  // Sin esto, un organizador con 3 campeonatos y 2 equipos cada uno veía el
  // mismo aviso genérico que uno recién creado sin nadie inscrito todavía.
  const todosLosEquipos = campeonatosConEquipos.flatMap((item) => item.equipos_participantes);
  const totalEquipos = todosLosEquipos.length;

  // "Se activa" (fondo y mensaje destacados) apenas hay al menos un equipo
  // inscrito -- antes la única señal era una tarjeta plegada más abajo, así
  // que un organizador con equipos ya inscritos se veía igual de "vacío"
  // que uno sin ninguno.
  section.classList.toggle("has-teams", totalEquipos > 0);
  if (stat) stat.hidden = totalEquipos === 0;
  if (statCount) statCount.textContent = String(totalEquipos);
  if (statLabel) {
    statLabel.textContent = totalEquipos === 1 ? "equipo ya confirmado" : "equipos ya confirmados";
  }
  // Todos los avatares, sin recorte "+N": la fila envuelve en varias líneas
  // (flex-wrap) usando todo el ancho/alto de la tarjeta, así que ocultar
  // equipos detrás de un "+N" ya no hace falta y solo escondía información.
  if (preview) {
    preview.innerHTML = todosLosEquipos.map((equipo) => renderAvatarEquipoPreview(equipo)).join("");
  }

  groups.innerHTML = campeonatosConEquipos.length
    ? campeonatosConEquipos
        .map((campeonato) => renderBloqueEquiposParticipantesLanding(campeonato))
        .join("")
    : '<p class="empty-msg">Los equipos participantes aparecerán aquí conforme se inscriban en los campeonatos.</p>';
  section.style.display = "";
  initTeamGroupToggles();
}

function ordenarTorneosPortal(lista = []) {
  const prioridadEstado = {
    en_curso: 0,
    inscripcion: 1,
    planificacion: 2,
    borrador: 3,
    finalizado: 4,
  };

  return [...lista].sort((a, b) => {
    const estadoA = String(a?.estado || "").trim().toLowerCase();
    const estadoB = String(b?.estado || "").trim().toLowerCase();
    const diffEstado = (prioridadEstado[estadoA] ?? 99) - (prioridadEstado[estadoB] ?? 99);
    if (diffEstado !== 0) return diffEstado;

    const fechaA = new Date(a?.fecha_inicio || a?.created_at || 0).getTime() || 0;
    const fechaB = new Date(b?.fecha_inicio || b?.created_at || 0).getTime() || 0;
    return fechaA - fechaB;
  });
}

function estadoEsVisibleEnPortal(estado) {
  return ESTADOS_TORNEOS_LISTADO_PUBLICO.has(normalizarEstadoTorneoPortal(estado));
}

function estadoEsVisibleEnPortada(estado) {
  return ESTADOS_TORNEOS_PORTADA.has(normalizarEstadoTorneoPortal(estado));
}

function actualizarResumenHomeLanding(campeonatos = []) {
  const targets = document.querySelectorAll("[data-ltc-stat]");
  if (!targets.length) return;

  const visibles = (Array.isArray(campeonatos) ? campeonatos : []).filter((c) =>
    estadoEsVisibleEnPortal(c?.estado)
  );
  const clientes = new Set();
  let equipos = 0;
  let categorias = 0;

  visibles.forEach((item) => {
    const organizador = String(item?.organizador || item?.organizador_nombre || "").trim();
    if (organizador) clientes.add(organizador.toLowerCase());
    equipos += Number(item?.total_equipos || 0);
    const resumenCategorias = normalizarCategoriasResumenPortal(item?.categorias_resumen);
    categorias += resumenCategorias.length || Number(item?.total_eventos || item?.total_categorias || 0);
  });

  const resumen = {
    torneos: visibles.length,
    equipos,
    categorias,
    clientes: clientes.size,
  };

  targets.forEach((el) => {
    const key = el.getAttribute("data-ltc-stat");
    el.textContent = Number(resumen[key] || 0).toLocaleString("es-EC");
  });
}

function renderErrorPortal(mensaje) {
  const cont = document.getElementById("portal-lista-campeonatos");
  if (!cont) return;
  cont.innerHTML = `<p class="empty-msg">${mensaje}</p>`;
}

async function portalCargarCampeonatos(listaForzada = null, options = {}) {
  const cont = document.getElementById("portal-lista-campeonatos");
  if (!cont) return;
  if (!Array.isArray(listaForzada)) {
    cont.className = "portal-campeonatos-grid";
    cont.innerHTML = renderSkeletonTarjetasTorneo(4);
  }
  try {
    let lista = Array.isArray(listaForzada) ? listaForzada : null;
    if (!lista) {
      const incluirFinalizados = options?.includeFinalizados !== false;
      const url = incluirFinalizados
        ? `${API}/public/campeonatos?include_finalizados=true`
        : `${API}/public/campeonatos`;
      const data =
        window.PortalPublicAPI && !incluirFinalizados
          ? await window.PortalPublicAPI.listarCampeonatos()
          : await fetch(url).then((r) => r.json());
      lista = data.campeonatos || data || [];
    }
    // La landing de un organizador (/liga/<slug>) comparte index.html con la portada
    // LT&C, pero NO es la portada: debe listar TODOS los torneos del organizador
    // (en curso, inscripción y finalizados), no solo los "en curso".
    const esLandingOrganizador = document.body.classList.contains("ltc-landing-mode");
    const esPortadaInicio =
      !ES_PORTAL_PAGE &&
      !esLandingOrganizador &&
      document.body.classList.contains("ltc-landing") &&
      !document.body.classList.contains("ltc-torneos-page");
    const listables = ordenarTorneosPortal((lista || []).filter((c) => estadoEsVisibleEnPortal(c.estado)));
    const destacados = esPortadaInicio
      ? ordenarTorneosPortal((lista || []).filter((c) => estadoEsVisibleEnPortada(c.estado)))
      : listables;

    if (esPortadaInicio) {
      actualizarResumenHomeLanding(listables);
    }

    if (!destacados.length) {
      cont.innerHTML = esPortadaInicio
        ? '<p class="empty-msg">No hay torneos en curso por el momento.</p>'
        : '<p class="empty-msg">No hay torneos públicos para este organizador.</p>';
      const btnVerTodos = document.getElementById("ltc-ver-todos-torneos");
      if (btnVerTodos) {
        btnVerTodos.style.display = esPortadaInicio && listables.length > 0 ? "inline-flex" : "none";
        btnVerTodos.textContent = `Ver todos los torneos (${listables.length})`;
      }
      return;
    }

    const limite = esPortadaInicio ? LIMITE_TORNEOS_PORTADA : destacados.length;
    const visibles = destacados.slice(0, limite);

    cont.innerHTML = visibles.map((t) => renderCardTorneoPrincipal(t)).join("");

    const btnVerTodos = document.getElementById("ltc-ver-todos-torneos");
    if (btnVerTodos) {
      const totalListables = listables.length;
      const debeMostrar =
        esPortadaInicio &&
        totalListables > 0 &&
        (totalListables > visibles.length || destacados.length > visibles.length);
      btnVerTodos.style.display = debeMostrar ? "inline-flex" : "none";
      btnVerTodos.textContent = `Ver todos los torneos (${totalListables})`;
    }
  } catch (err) {
    console.error(err);
    cont.innerHTML = '<p class="empty-msg">Error cargando torneos.</p>';
  }
}

function aplicarModoLandingOrganizador(payload) {
  const organizador = payload?.organizador || {};
  const portalConfig = payload?.portal_config || {};
  document.body.classList.add("ltc-landing-mode");
  aplicarTemaLandingOrganizador(portalConfig.color_tema, portalConfig);
  aplicarSeoLandingOrganizador(organizador, portalConfig);
  const auspiciantes = Array.isArray(payload?.auspiciantes) ? payload.auspiciantes : [];
  const campeonatos = Array.isArray(payload?.campeonatos) ? payload.campeonatos : [];
  const torneosVisibles = campeonatos.filter((c) => estadoEsVisibleEnPortal(c.estado));
  const totalCategorias = campeonatos.reduce(
    (acc, c) => acc + (Number.parseInt(c.total_categorias, 10) || 0),
    0
  );
  const totalEquipos = campeonatos.reduce(
    (acc, c) => acc + (Number.parseInt(c.total_equipos, 10) || 0),
    0
  );

  const heroTitle = document.getElementById("ltc-hero-title");
  const heroDescription = document.getElementById("ltc-hero-description");
  const heroChip = document.getElementById("ltc-hero-chip");
  const heroCta = document.getElementById("ltc-hero-cta");
  const torneosTitle = document.getElementById("ltc-torneos-title");
  const torneosSubtitle = document.getElementById("ltc-torneos-subtitle");
  const newsTitle = document.getElementById("ltc-news-title");
  const newsDescription = document.getElementById("ltc-news-description");
  const newsAuthor = document.getElementById("ltc-news-author");
  const contactEmail = document.getElementById("ltc-contact-email");
  const contactPhone = document.getElementById("ltc-contact-phone");
  const contactTitle = document.getElementById("ltc-contact-title");
  const contactDescription = document.getElementById("ltc-contact-description");
  const aboutEyebrow = document.getElementById("ltc-about-eyebrow");
  const aboutTitle = document.getElementById("ltc-about-title");
  const aboutText1 = document.getElementById("ltc-about-text-1");
  const aboutText2 = document.getElementById("ltc-about-text-2");
  const aboutImage = document.getElementById("ltc-about-image");
  const footerLogo = document.getElementById("ltc-footer-logo");
  const footerCopy = document.getElementById("ltc-footer-copy");
  const footerFacebook = document.getElementById("ltc-footer-facebook");
  const footerInstagram = document.getElementById("ltc-footer-instagram");
  const footerWhatsapp = document.getElementById("ltc-footer-whatsapp");
  const heroMediaImage = document.querySelector(".ltc-hero-media-shape img");
  const homeHeroSliderImage = document.querySelector(".ltc-home-hero-slider img");
  const socialFacebook = document.getElementById("ltc-social-facebook");
  const socialInstagram = document.getElementById("ltc-social-instagram");
  const socialWhatsapp = document.getElementById("ltc-social-whatsapp");
  const gallerySection = document.getElementById("galeria");
  const galleryTitle = document.getElementById("ltc-gallery-title");
  const gallerySubtitle = document.getElementById("ltc-gallery-subtitle");
  const galleryGrid = document.getElementById("ltc-gallery-grid");
  const sponsorsSection = document.getElementById("auspiciantes");
  const sponsorsTitle = document.getElementById("ltc-sponsors-title");
  const sponsorsSubtitle = document.getElementById("ltc-sponsors-subtitle");
  const sponsorsTrack = document.getElementById("ltc-sponsors-track");
  const brandImages = document.querySelectorAll(".ltc-header-brand img");
  const banner = document.getElementById("ltc-organizador-banner");
  const preciosSection = document.getElementById("precios");
  const navPrecios = document.getElementById("ltc-nav-link-precios");

  if (heroTitle) {
    heroTitle.textContent =
      portalConfig.hero_title || `Torneos de ${organizador.organizacion_nombre || organizador.nombre || "Organizador"}`;
  }
  if (heroDescription) {
    heroDescription.textContent =
      portalConfig.hero_description ||
      "Landing pública del organizador con campeonatos activos, categorías, fixture y tablas actualizadas.";
  }
  if (heroChip) heroChip.textContent = portalConfig.hero_chip || "LANDING OFICIAL";
  if (heroCta) {
    heroCta.textContent = portalConfig.hero_cta_label || "Ver torneos";
    heroCta.href = "#torneos";
  }
  if (torneosTitle) {
    torneosTitle.textContent = `CAMPEONATOS DE ${String(
      portalConfig.organizacion_nombre || organizador.organizacion_nombre || organizador.nombre || "ORGANIZADOR"
    ).toUpperCase()}`;
  }
  if (torneosSubtitle) {
    torneosSubtitle.textContent =
      "Competencias visibles para equipos, jugadores y audiencia del campeonato.";
  }

  if (newsTitle) newsTitle.textContent = "Información del organizador";
  if (newsDescription) {
    newsDescription.textContent = `Actualmente tiene ${torneosVisibles.length} torneo(s) visible(s), ${totalCategorias} categoría(s) y ${totalEquipos} equipo(s) registrados.`;
  }
  if (newsAuthor) {
    newsAuthor.textContent =
      portalConfig.organizacion_nombre || organizador.organizacion_nombre || organizador.nombre || "Organizador";
  }

  if (contactEmail) {
    const mail = String(portalConfig.contact_email || organizador.email || "").trim();
    if (mail) {
      contactEmail.textContent = mail;
      contactEmail.href = `mailto:${mail}`;
    }
  }
  if (contactPhone) {
    const phone = String(portalConfig.contact_phone || "").trim();
    if (phone) {
      contactPhone.textContent = phone;
    }
  }
  if (contactTitle && portalConfig.contact_title) {
    contactTitle.textContent = portalConfig.contact_title;
  }
  if (contactDescription && portalConfig.contact_description) {
    contactDescription.textContent = portalConfig.contact_description;
  }

  if (aboutTitle && portalConfig.about_title) {
    aboutTitle.textContent = portalConfig.about_title;
  }
  if (aboutText1 && portalConfig.about_text_1) {
    aboutText1.textContent = portalConfig.about_text_1;
  }
  if (aboutText2 && portalConfig.about_text_2) {
    aboutText2.textContent = portalConfig.about_text_2;
  }
  if (aboutImage && portalConfig.hero_image_url) {
    aboutImage.src = normalizarMediaPortal(portalConfig.hero_image_url);
  }
  if (heroMediaImage && portalConfig.hero_image_url) {
    heroMediaImage.src = normalizarMediaPortal(portalConfig.hero_image_url);
  }
  if (homeHeroSliderImage && portalConfig.hero_image_url) {
    homeHeroSliderImage.src = normalizarMediaPortal(portalConfig.hero_image_url);
  }
  if (socialFacebook && portalConfig.facebook_url) {
    socialFacebook.href = portalConfig.facebook_url;
  }
  if (socialInstagram && portalConfig.instagram_url) {
    socialInstagram.href = portalConfig.instagram_url;
  }
  if (socialWhatsapp && portalConfig.whatsapp_url) {
    socialWhatsapp.href = portalConfig.whatsapp_url;
  }

  const nombreOrganizador =
    portalConfig.organizacion_nombre ||
    organizador.organizacion_nombre ||
    organizador.nombre ||
    "Organizador";

  const brandLogo = normalizarMediaPortal(portalConfig.logo_url);
  if (brandLogo) {
    brandImages.forEach((img) => {
      img.src = brandLogo;
      img.alt = nombreOrganizador;
    });
  }

  // De-brandeo del resto de la portada para que la landing no se lea como la web de LT&C.
  if (aboutEyebrow) aboutEyebrow.textContent = nombreOrganizador;
  if (footerLogo && brandLogo) {
    footerLogo.src = brandLogo;
    footerLogo.alt = nombreOrganizador;
  }
  if (footerCopy) {
    footerCopy.textContent = `${nombreOrganizador} © ${new Date().getFullYear()}. Portal deportivo impulsado por LT&C.`;
  }
  if (footerFacebook && portalConfig.facebook_url) footerFacebook.href = portalConfig.facebook_url;
  if (footerInstagram && portalConfig.instagram_url) footerInstagram.href = portalConfig.instagram_url;
  if (footerWhatsapp && portalConfig.whatsapp_url) footerWhatsapp.href = portalConfig.whatsapp_url;

  if (gallerySection) {
    const landingGallery = Array.isArray(payload?.landing_gallery) ? payload.landing_gallery : [];
    if (landingGallery.length && galleryGrid) {
      if (galleryTitle) galleryTitle.textContent = "GALERÍA DEL ORGANIZADOR";
      if (gallerySubtitle) {
        gallerySubtitle.textContent = `Imágenes públicas de ${
          portalConfig.organizacion_nombre || organizador.organizacion_nombre || organizador.nombre || "este organizador"
        }.`;
      }
      galleryGrid.innerHTML = renderGaleriaPortalItems(
        landingGallery,
        "Este organizador todavía no ha publicado imágenes en su landing."
      );
      gallerySection.style.display = "";
    } else {
      gallerySection.style.display = "none";
    }
  }

  if (banner) {
    const plan = String(organizador.plan_nombre || organizador.plan_codigo || "").trim();
    banner.innerHTML = `
      <strong>${portalConfig.organizacion_nombre || organizador.organizacion_nombre || organizador.nombre || "Organizador"}</strong> •
      Plan: <strong>${plan || "N/D"}</strong> •
      Torneos visibles: <strong>${torneosVisibles.length}</strong>
    `;
    banner.style.display = "block";
  }

  if (preciosSection) preciosSection.style.display = "none";
  if (navPrecios) navPrecios.style.display = "none";

  // Registrarse/Iniciar sesión se mantienen visibles también en la landing
  // del organizador (antes se ocultaban acá) -- el visitante de una landing
  // de cliente debe poder llegar al login/registro de la plataforma igual
  // que en la portada de LT&C.

  if (sponsorsSection) {
    if (auspiciantes.length && sponsorsTrack) {
      if (sponsorsTitle) sponsorsTitle.textContent = "AUSPICIANTES DEL ORGANIZADOR";
      if (sponsorsSubtitle) {
        sponsorsSubtitle.textContent = `Marcas que respaldan ${
          portalConfig.organizacion_nombre || organizador.organizacion_nombre || organizador.nombre || "este organizador"
        }.`;
      }
      sponsorsTrack.innerHTML = renderTrackAuspiciantesPortal(auspiciantes);
      sponsorsSection.style.display = "";
      sponsorsSection.hidden = false;
    } else {
      sponsorsSection.style.display = "none";
      sponsorsSection.hidden = true;
    }
  }

  renderSeccionEquiposLanding(payload, torneosVisibles);

  const resultadosSection = document.getElementById("portal-resultados-recientes");
  const resultadosGrid = document.getElementById("portal-resultados-recientes-grid");
  const resultadosFiltros = document.getElementById("portal-resultados-filtros");
  if (resultadosSection && resultadosGrid) {
    const recientes = Array.isArray(payload?.resultados_recientes) ? payload.resultados_recientes : [];
    const campeonatosEnCurso = Array.isArray(payload?.campeonatos_en_curso) ? payload.campeonatos_en_curso : [];
    const campeonatoActivoId = payload?.campeonato_activo_id || null;
    if (recientes.length) {
      if (resultadosFiltros && campeonatosEnCurso.length > 1) {
        resultadosFiltros.innerHTML = campeonatosEnCurso
          .map(
            (c) => `
            <button class="portal-resultado-filtro-btn${c.id === campeonatoActivoId ? " active" : ""}"
                    data-campeonato-id="${c.id}"
                    onclick="filtrarResultadosRecientes(${c.id}, this)">
              ${escPortal(c.nombre)}
            </button>
          `
          )
          .join("");
        resultadosFiltros.style.display = "";
      } else if (resultadosFiltros) {
        resultadosFiltros.style.display = "none";
      }
      resultadosGrid.innerHTML = renderResultadosRecientesPortal(recientes);
      resultadosSection.style.display = "";
    } else {
      resultadosSection.style.display = "none";
    }
  }
}

async function filtrarResultadosRecientes(campeonatoId, btnEl) {
  const grid = document.getElementById("portal-resultados-recientes-grid");
  if (!grid) return;
  document.querySelectorAll(".portal-resultado-filtro-btn").forEach((b) => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  grid.innerHTML = renderSkeletonResultadosRecientes(3);
  try {
    const resp = await fetch(`${API}/public/campeonatos/${campeonatoId}/resultados-recientes`);
    const data = await resp.json().catch(() => ({}));
    const resultados = Array.isArray(data?.resultados) ? data.resultados : [];
    grid.innerHTML = resultados.length
      ? renderResultadosRecientesPortal(resultados)
      : '<p class="empty-msg" style="padding:2rem 0">No hay partidos finalizados en este campeonato.</p>';
  } catch {
    grid.innerHTML = '<p class="empty-msg" style="padding:2rem 0">No se pudo cargar los resultados.</p>';
  }
}

// ── Partidos en vivo en la portada y en la landing del organizador ────────
let partidosEnVivoTimer = null;
let partidosEnVivoOrganizadorId = null;

function formatearHoraTransmisionPortal(tx) {
  try {
    if (tx.fecha_inicio_programada) {
      return new Date(tx.fecha_inicio_programada).toLocaleString("es-EC", {
        weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
      });
    }
    if (tx.fecha_partido) {
      const fecha = String(tx.fecha_partido).slice(0, 10);
      const hora = tx.hora_partido ? String(tx.hora_partido).slice(0, 5) : "";
      const [y, m, d] = fecha.split("-");
      return `${d}/${m}/${y}${hora ? ` · ${hora}` : ""}`;
    }
  } catch (_) {}
  return "";
}

function renderEquipoEnVivoPortal(nombre, logo) {
  const src = normalizarMediaPortal(logo);
  const inicial = escPortal(String(nombre || "?").trim().charAt(0).toUpperCase() || "?");
  return `
    <div class="ltc-envivo-equipo">
      ${src
        ? `<img src="${escPortal(src)}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" /><span class="ltc-envivo-inicial" style="display:none;">${inicial}</span>`
        : `<span class="ltc-envivo-inicial">${inicial}</span>`}
      <strong>${escPortal(nombre || "Por definir")}</strong>
    </div>`;
}

function renderTarjetaEnVivoPortal(tx) {
  const enVivo = tx.estado === "en_vivo";
  const botones = botonesTransmisionHtml(tx, enVivo, `class="ltc-envivo-btn${enVivo ? " is-live" : ""}"`);
  const meta = [tx.campeonato_nombre, tx.evento_nombre].filter(Boolean).map(escPortal).join(" · ");
  const cuando = enVivo ? "" : formatearHoraTransmisionPortal(tx);
  const campeonatoId = Number(tx.campeonato_id) || 0;
  const eventoId = Number(tx.evento_id) || 0;
  return `
    <article class="ltc-envivo-card${enVivo ? " is-live" : ""}">
      <div class="ltc-envivo-card-top">
        ${enVivo
          ? '<span class="ltc-envivo-badge is-live"><span class="ltc-envivo-dot"></span> EN VIVO</span>'
          : `<span class="ltc-envivo-badge"><i class="fas fa-calendar"></i> ${escPortal(cuando || "Próximamente")}</span>`}
        ${tx.jornada ? `<span class="ltc-envivo-jornada">Jornada ${escPortal(tx.jornada)}</span>` : ""}
      </div>
      <div class="ltc-envivo-vs">
        ${renderEquipoEnVivoPortal(tx.equipo_local_nombre, tx.equipo_local_logo)}
        <span class="ltc-envivo-vs-sep">VS</span>
        ${renderEquipoEnVivoPortal(tx.equipo_visitante_nombre, tx.equipo_visitante_logo)}
      </div>
      ${meta ? `<p class="ltc-envivo-meta">${meta}${tx.cancha ? ` · ${escPortal(tx.cancha)}` : ""}</p>` : ""}
      <div class="ltc-envivo-acciones">
        ${botones || '<span class="ltc-envivo-sin-enlace">Enlace próximamente</span>'}
      </div>
      ${campeonatoId
        ? `<button type="button" class="ltc-envivo-link" onclick="portalVerCampeonato(${campeonatoId}, { eventoId: ${eventoId || "null"} })">
             <i class="fas fa-trophy"></i> Ver campeonato
           </button>`
        : ""}
    </article>`;
}

async function cargarPartidosEnVivoPortal(organizadorId = null) {
  const seccion = document.getElementById("partidos-en-vivo");
  const grid = document.getElementById("ltc-envivo-grid");
  if (!seccion || !grid) return;
  partidosEnVivoOrganizadorId = Number.parseInt(organizadorId, 10) || null;

  const query = partidosEnVivoOrganizadorId ? `?organizador_id=${partidosEnVivoOrganizadorId}` : "";
  let lista = [];
  try {
    const data = await fetch(`${API}/public/transmisiones/en-vivo${query}`).then((r) => r.json());
    lista = Array.isArray(data?.transmisiones) ? data.transmisiones : [];
  } catch (_) {
    lista = [];
  }

  if (!lista.length) {
    seccion.style.display = "none";
    grid.innerHTML = "";
  } else {
    const enVivo = lista.filter((tx) => tx.estado === "en_vivo").length;
    const titulo = document.getElementById("ltc-envivo-title");
    const subtitulo = document.getElementById("ltc-envivo-subtitle");
    const proximos = lista.length - enVivo;
    if (titulo) {
      const textoVivo = enVivo === 1 ? "Partido en vivo" : `${enVivo} partidos en vivo`;
      titulo.textContent = enVivo
        ? (proximos ? `${textoVivo} y próximos directos` : textoVivo)
        : "Próximas transmisiones";
    }
    if (subtitulo) {
      subtitulo.textContent = enVivo
        ? "Elige la plataforma para ver el directo. Se actualiza solo."
        : "Estos partidos se transmitirán pronto. Vuelve a la hora del partido.";
    }
    grid.innerHTML = lista.map(renderTarjetaEnVivoPortal).join("");
    seccion.style.display = "";
  }

  // Refresco automático cada minuto (sin duplicar temporizadores).
  if (partidosEnVivoTimer) clearTimeout(partidosEnVivoTimer);
  partidosEnVivoTimer = setTimeout(() => cargarPartidosEnVivoPortal(partidosEnVivoOrganizadorId), 60000);
}

async function procesarPayloadLandingOrganizador(data) {
  // Si entramos por /liga/<slug> no teniamos el id; lo fijamos ahora para que los
  // enlaces internos (cards de campeonato, "volver al portal del organizador") lo lleven.
  const orgId = Number.parseInt(data?.organizador?.id, 10);
  if (Number.isFinite(orgId) && orgId > 0 && portalContextoActual) {
    portalContextoActual.organizadorId = orgId;
    portalContextoActual.organizadorSlug =
      data?.organizador?.landing_slug || portalContextoActual.organizadorSlug || null;
  }
  aplicarModoLandingOrganizador(data);
  await portalCargarCampeonatos(data.campeonatos || [], { mostrarProximos: false });
  // Solo los partidos de este organizador.
  if (Number.isFinite(orgId) && orgId > 0) cargarPartidosEnVivoPortal(orgId);
  return data;
}

async function cargarLandingOrganizador(organizadorId) {
  const resp = await fetch(`${API}/auth/organizadores/${organizadorId}/landing`);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error || "No se pudo cargar la landing del organizador");
  }
  return procesarPayloadLandingOrganizador(data);
}

async function cargarLandingOrganizadorPorSlug(slug) {
  const resp = await fetch(
    `${API}/auth/organizadores/by-slug/${encodeURIComponent(slug)}/landing`
  );
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error || "No se pudo cargar la landing del organizador");
  }
  return procesarPayloadLandingOrganizador(data);
}

// Paletas por tema visual elegido en "Mi Landing". Aplican sobre body.ltc-org-theme.
const TEMAS_LANDING_ORGANIZADOR = {
  deportivo: {
    heroFrom: "#313131", heroTo: "#252525", heading: "#b7e853",
    accent: "#b7e853", btnBg: "#313131", btnFg: "#b7e853", sectionHeading: "#313131",
  },
  nocturno: {
    heroFrom: "#1f1f1f", heroTo: "#080808", heading: "#b7e853",
    accent: "#b7e853", btnBg: "#b7e853", btnFg: "#313131", sectionHeading: "#313131",
  },
  verde: {
    heroFrom: "#45651f", heroTo: "#233414", heading: "#ffffff",
    accent: "#b7e853", btnBg: "#313131", btnFg: "#b7e853", sectionHeading: "#313131",
  },
  vinotinto: {
    heroFrom: "#5b1a2b", heroTo: "#7a1f2f", heading: "#f2d98c",
    accent: "#e5c76b", btnBg: "#7a1f2f", btnFg: "#ffffff", sectionHeading: "#4a1f28",
  },
  // El hero SIEMPRE lleva de fondo la foto+degradado (igual que los otros 4
  // temas) -- por eso, aunque "clasico" es el tema "claro" del resto de la
  // página (sectionHeading se mantiene oscuro para las secciones de fondo
  // blanco), el hero usa colores oscuros + texto claro como los demás. Con
  // heroFrom/heroTo claros y heading oscuro (como estaba antes), el texto
  // quedaba ilegible sobre la foto real del hero -- confirmado visualmente
  // con capturas reales, no solo por contraste de color aislado.
  clasico: {
    heroFrom: "#1c1c1a", heroTo: "#2f2f2b", heading: "#ffffff",
    accent: "#b7e853", btnBg: "#313131", btnFg: "#b7e853", sectionHeading: "#313131",
  },
};

// Devuelve "#ffffff" o "#141414" según el contraste sobre el color de fondo dado.
function textoLegibleSobrePortal(hex) {
  const c = String(hex || "").replace("#", "");
  if (c.length !== 6) return "#141414";
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const lin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.45 ? "#141414" : "#ffffff";
}

function oscurecerHexPortal(hex, factor = 0.72) {
  const c = String(hex || "").replace("#", "");
  if (c.length !== 6) return hex;
  const ch = (i) =>
    Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * factor)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch(0)}${ch(2)}${ch(4)}`;
}

// Construye la paleta del tema "personalizado" a partir de los 3 colores que el
// organizador eligió en "Mi Landing" (color_primario / secundario / acento).
function paletaPersonalizadaPortal(cfg = {}) {
  const primario = String(cfg.color_primario || "").trim() || "#313131";
  const secundario = String(cfg.color_secundario || "").trim() || oscurecerHexPortal(primario, 0.7);
  const acento = String(cfg.color_acento || "").trim() || "#b7e853";
  return {
    heroFrom: primario,
    heroTo: secundario,
    heading: acento,
    accent: acento,
    btnBg: acento,
    btnFg: textoLegibleSobrePortal(acento),
    sectionHeading: "#313131",
  };
}

function aplicarTemaLandingOrganizador(tema, portalConfig = {}) {
  const clave = String(tema || "deportivo").trim().toLowerCase();
  const paleta =
    clave === "personalizado"
      ? paletaPersonalizadaPortal(portalConfig)
      : TEMAS_LANDING_ORGANIZADOR[clave] || TEMAS_LANDING_ORGANIZADOR.deportivo;
  const root = document.documentElement;
  root.style.setProperty("--org-hero-from", paleta.heroFrom);
  root.style.setProperty("--org-hero-to", paleta.heroTo);
  root.style.setProperty("--org-hero-heading", paleta.heading);
  root.style.setProperty("--org-accent", paleta.accent);
  root.style.setProperty("--org-btn-bg", paleta.btnBg);
  root.style.setProperty("--org-btn-fg", paleta.btnFg);
  root.style.setProperty("--org-section-heading", paleta.sectionHeading);
  document.body.classList.add("ltc-org-theme");
  document.body.dataset.orgTheme = clave;
}

function upsertMetaLanding(selector, attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function aplicarSeoLandingOrganizador(organizador = {}, portalConfig = {}) {
  const nombre =
    portalConfig.organizacion_nombre ||
    organizador.organizacion_nombre ||
    organizador.nombre ||
    "Organizador";
  const titulo = `${nombre} · Torneos y competencias`;
  const descripcion =
    portalConfig.hero_description ||
    portalConfig.about_text_1 ||
    `Landing oficial de ${nombre}: campeonatos, categorias, fixture, tabla de posiciones y goleadores en tiempo real.`;
  const imagen = normalizarMediaPortal(
    portalConfig.hero_image_url || portalConfig.logo_url || ""
  );
  const url =
    window.location.origin +
    (organizador.landing_url || window.location.pathname + window.location.search);

  document.title = titulo;
  upsertMetaLanding('meta[name="description"]', "name", "description", descripcion);
  upsertMetaLanding('meta[property="og:title"]', "property", "og:title", titulo);
  upsertMetaLanding('meta[property="og:description"]', "property", "og:description", descripcion);
  upsertMetaLanding('meta[property="og:url"]', "property", "og:url", url);
  upsertMetaLanding('meta[property="og:site_name"]', "property", "og:site_name", nombre);
  if (imagen) {
    upsertMetaLanding('meta[property="og:image"]', "property", "og:image", imagen);
  }
}

async function cargarNoticiasPublicasPortal() {
  const newsTitle = document.getElementById("ltc-news-title");
  const newsDescription = document.getElementById("ltc-news-description");
  const newsAuthor = document.getElementById("ltc-news-author");
  const newsLink = document.getElementById("ltc-news-link");

  try {
    const resp = await fetch(`${API}/public/noticias`);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.error || "No se pudo cargar noticias");
    const noticia = Array.isArray(data?.noticias) && data.noticias.length ? data.noticias[0] : null;
    if (!noticia) {
      if (newsLink) {
        newsLink.textContent = "Ver blog";
        newsLink.href = "blog.html";
      }
      return;
    }

    if (newsTitle) newsTitle.textContent = noticia.titulo || "Últimas noticias";
    if (newsDescription) {
      newsDescription.textContent = limpiarResumenPortal(noticia.resumen || noticia.contenido || "", 220);
    }
    if (newsAuthor) {
      const fecha = formatearFechaPortal(noticia.publicada_at || noticia.created_at);
      const autor = noticia.autor_nombre || "LT&C";
      newsAuthor.textContent = `${autor} • ${fecha}`;
    }
    if (newsLink) {
      newsLink.textContent = "Leer noticia";
      newsLink.href = noticia.slug ? `noticia.html?slug=${encodeURIComponent(noticia.slug)}` : "blog.html";
    }
  } catch (error) {
    console.error(error);
    if (newsLink) {
      newsLink.textContent = "Ver blog";
      newsLink.href = "blog.html";
    }
  }
}

function aplicarContenidoPortal(contenido) {
  if (!contenido) return;

  const heroTitle = document.getElementById("ltc-hero-title");
  const heroDescription = document.getElementById("ltc-hero-description");
  const heroChip = document.getElementById("ltc-hero-chip");
  const heroCta = document.getElementById("ltc-hero-cta");
  const aboutTitle = document.getElementById("ltc-about-title");
  const aboutText1 = document.getElementById("ltc-about-text-1");
  const aboutText2 = document.getElementById("ltc-about-text-2");
  const aboutImage = document.getElementById("ltc-about-image");
  const homeHeroSliderImage = document.querySelector(".ltc-home-hero-slider img");
  const contactTitle = document.getElementById("ltc-contact-title");
  const contactDescription = document.getElementById("ltc-contact-description");
  const contactEmail = document.getElementById("ltc-contact-email");
  const contactPhone = document.getElementById("ltc-contact-phone");
  const socialFacebook = document.getElementById("ltc-social-facebook");
  const socialInstagram = document.getElementById("ltc-social-instagram");
  const socialWhatsapp = document.getElementById("ltc-social-whatsapp");
  const featureCards = document.getElementById("ltc-feature-cards");

  if (heroTitle) heroTitle.textContent = contenido.hero_title || heroTitle.textContent;
  if (heroDescription) {
    heroDescription.textContent = contenido.hero_description || heroDescription.textContent;
  }
  if (heroChip) heroChip.textContent = contenido.hero_chip || heroChip.textContent;
  if (heroCta) heroCta.textContent = contenido.hero_cta_label || heroCta.textContent;

  if (aboutTitle) aboutTitle.textContent = contenido.about_title || aboutTitle.textContent;
  if (aboutText1) aboutText1.textContent = contenido.about_text_1 || aboutText1.textContent;
  if (aboutText2) aboutText2.textContent = contenido.about_text_2 || aboutText2.textContent;
  if (aboutImage && contenido.about_image_url) {
    aboutImage.src = normalizarMediaPortal(contenido.about_image_url);
  }
  if (homeHeroSliderImage && (contenido.hero_image_url || contenido.about_image_url)) {
    homeHeroSliderImage.src = normalizarMediaPortal(contenido.hero_image_url || contenido.about_image_url);
  }

  if (contactTitle) contactTitle.textContent = contenido.contact_title || contactTitle.textContent;
  if (contactDescription) {
    contactDescription.textContent = contenido.contact_description || contactDescription.textContent;
  }
  if (contactEmail && contenido.contact_email) {
    contactEmail.textContent = contenido.contact_email;
    contactEmail.href = `mailto:${contenido.contact_email}`;
  }
  if (contactPhone && contenido.contact_phone) {
    contactPhone.textContent = contenido.contact_phone;
    contactPhone.href = contenido.whatsapp_url || "#";
  }
  if (socialFacebook && contenido.facebook_url) socialFacebook.href = contenido.facebook_url;
  if (socialInstagram && contenido.instagram_url) socialInstagram.href = contenido.instagram_url;
  if (socialWhatsapp && contenido.whatsapp_url) socialWhatsapp.href = contenido.whatsapp_url;

  if (featureCards && Array.isArray(contenido.cards_json) && contenido.cards_json.length) {
    featureCards.innerHTML = contenido.cards_json
      .map(
        (item) => `
          <article class="ltc-feature-card">
            <i class="fas ${escPortal(item.icono || "fa-star")}"></i>
            <h3>${escPortal(item.titulo || "")}</h3>
            <p>${escPortal(item.descripcion || "")}</p>
          </article>
        `
      )
      .join("");
  }
}

async function cargarContenidoPortalPublico() {
  try {
    const resp = await fetch(`${API}/public/portal-contenido`);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.error || "No se pudo cargar contenido del portal");
    aplicarContenidoPortal(data?.contenido || null);
  } catch (error) {
    console.error(error);
  }
}

async function cargarGaleriaPublica() {
  const cont = document.getElementById("ltc-gallery-grid");
  if (!cont) return;
  try {
    const resp = await fetch(`${API}/public/galeria`);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.error || "No se pudo cargar la galería");
    const items = Array.isArray(data?.items) ? data.items : [];
    if (!items.length) {
      cont.innerHTML = '<p class="empty-msg">No hay imágenes publicadas.</p>';
      return;
    }
    cont.innerHTML = items
      .map(
        (item) => `
          <article class="ltc-gallery-card">
            <img src="${escPortal(item.imagen_url || "")}" alt="${escPortal(item.titulo || "")}" onerror="this.src='assets/ltc/bannerLTC.jpg'" />
            <div class="ltc-gallery-card-copy">
              <h3>${escPortal(item.titulo || "")}</h3>
              <p>${escPortal(item.descripcion || "")}</p>
            </div>
          </article>
        `
      )
      .join("");
  } catch (error) {
    console.error(error);
    cont.innerHTML = '<p class="empty-msg">No se pudo cargar la galería.</p>';
  }
}

function initFormularioContactoPublico() {
  const form = document.getElementById("ltc-contact-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      nombre: String(document.getElementById("ltc-contact-name-input")?.value || "").trim(),
      telefono: String(document.getElementById("ltc-contact-phone-input")?.value || "").trim(),
      email: String(document.getElementById("ltc-contact-email-input")?.value || "").trim(),
      mensaje: String(document.getElementById("ltc-contact-message-input")?.value || "").trim(),
      website: String(document.getElementById("ltc-contact-website-input")?.value || "").trim(),
    };

    if (!payload.nombre || !payload.email || !payload.mensaje) {
      mostrarNotificacion("Nombre, email y mensaje son obligatorios", "warning");
      return;
    }

    const btn = document.getElementById("ltc-contact-submit");
    try {
      if (btn) btn.disabled = true;
      const resp = await fetch(`${API}/public/contacto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data?.error || "No se pudo enviar el mensaje");
      form.reset();
      mostrarNotificacion("Mensaje enviado correctamente", "success");
    } catch (error) {
      console.error(error);
      mostrarNotificacion(error.message || "No se pudo enviar el mensaje", "error");
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function renderTablasPortal(tablas = [], tipoDeporte = "") {
  if (!Array.isArray(tablas) || !tablas.length) {
    return '<p class="empty-msg">No hay tablas de posicion disponibles.</p>';
  }

  const esBasquetbol = String(tipoDeporte || "").toLowerCase().includes("basquet");
  const labelGF = esBasquetbol ? "PF" : "GF";
  const labelGC = esBasquetbol ? "PC" : "GC";
  const labelDG = esBasquetbol ? "DP" : "GD";

  const bloques = tablas
    .map((grupoData) => {
      const grupo = grupoData?.grupo || {};
      const filas = Array.isArray(grupoData?.tabla) ? grupoData.tabla : [];
      if (!filas.length) return "";
      const titulo = grupo.nombre_grupo || grupo.letra_grupo || "Tabla";
      const cuposGrupo = Number.parseInt(grupo?.clasificados_por_grupo, 10);
      const rowsHtml = filas
        .map((row, index) => {
          const est = row.estadisticas || {};
          const fuera = row.fuera_clasificacion === true;
          const eliminado = row.eliminado_competencia === true || row.eliminado_manual === true;
          const classes = [fuera ? "portal-tabla-posicion-fuera" : "", eliminado ? "portal-tabla-posicion-eliminado" : ""]
            .filter(Boolean)
            .join(" ");
          const statsHtml = eliminado
            ? renderCeldaEliminadoPortal(row, classes)
            : `
                <td class="${classes} portal-table-stat-main">${est.partidos_jugados || 0}</td>
                <td class="${classes} portal-table-col-secondary">${est.partidos_ganados || 0}</td>
                <td class="${classes} portal-table-col-secondary">${est.partidos_empatados || 0}</td>
                <td class="${classes} portal-table-col-secondary">${est.partidos_perdidos || 0}</td>
                <td class="${classes} portal-table-col-secondary">${est.goles_favor || 0}</td>
                <td class="${classes} portal-table-col-secondary">${est.goles_contra || 0}</td>
                <td class="${classes} portal-table-stat-main">${(est.goles_favor || 0) - (est.goles_contra || 0)}</td>
                <td class="${classes} portal-table-points"><strong>${row.puntos || 0}</strong></td>
              `;
          return `<tr>
            <td class="${classes} portal-table-rank">${row.posicion || index + 1}</td>
            <td class="${classes} portal-table-team">
              <div class="portal-tabla-posicion-equipo">
                <span>${escPortal(row.equipo?.nombre || "-")}</span>
                ${renderEstadoPosicionPortal(row)}
              </div>
            </td>
            ${statsHtml}
          </tr>`;
        })
        .join("");

      return `
        <div class="portal-stat-block">
          <p><strong>${titulo}</strong></p>
          ${
            Number.isFinite(cuposGrupo) && cuposGrupo > 0
              ? '<p class="portal-tabla-clasificacion-help">Se pintan en naranja los equipos fuera de clasificación y en rojo oscuro los equipos eliminados.</p>'
              : ""
          }
          <div class="portal-table-wrap">
            <table class="tabla-posicion portal-tabla-posiciones">
              <thead>
                <tr>
                  <th class="portal-table-rank">#</th>
                  <th class="portal-table-team">Equipo</th>
                  <th class="portal-table-stat-main">PJ</th>
                  <th class="portal-table-col-secondary">PG</th>
                  <th class="portal-table-col-secondary">PE</th>
                  <th class="portal-table-col-secondary">PP</th>
                  <th class="portal-table-col-secondary">${labelGF}</th>
                  <th class="portal-table-col-secondary">${labelGC}</th>
                  <th class="portal-table-stat-main">${labelDG}</th>
                  <th class="portal-table-points">PTOS</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>
      `;
    })
    .filter(Boolean)
    .join("");

  if (!bloques) {
    return '<p class="empty-msg">No hay tablas de posicion disponibles.</p>';
  }

  return `<div class="portal-stat-grid">${bloques}</div>`;
}

function renderEstadoPosicionPortal(row = {}) {
  const noPresentaciones = Number(row.no_presentaciones || 0);

  if (noPresentaciones > 0) {
    return `
      <div class="portal-tabla-posicion-status">
        <span class="portal-tabla-posicion-chip is-neutral">NP ${noPresentaciones}</span>
      </div>
    `;
  }

  return "";
}

function formatearHoraPortal(hora) {
  if (!hora) return "";
  const raw = String(hora).trim();
  const match = raw.match(/^(\d{2}:\d{2})/);
  if (match) return match[1];
  const fecha = new Date(raw);
  if (!Number.isNaN(fecha.getTime())) {
    return fecha.toLocaleTimeString("es-EC", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return raw;
}

/**
 * Calcula qué equipos descansan (bye) en cada jornada del portal.
 * Un equipo descansa si aparece en otras jornadas pero no en ésta.
 * @param {Array} todosPartidos - todos los partidos del evento
 * @returns {Map<string, Array<string>>} jornada (string) -> nombres de equipos que descansan
 */
function calcularByesPortal(todosPartidos = []) {
  const equiposMap = new Map(); // id -> nombre
  for (const p of todosPartidos) {
    const lid = p.equipo_local_id   || p.local_id;
    const vid = p.equipo_visitante_id || p.visitante_id;
    const ln  = p.equipo_local_nombre   || p.local_nombre   || p.nombre_local   || "";
    const vn  = p.equipo_visitante_nombre || p.visitante_nombre || p.nombre_visitante || "";
    if (lid) equiposMap.set(String(lid), ln || String(lid));
    if (vid) equiposMap.set(String(vid), vn || String(vid));
  }
  const todosEquipos = new Set(equiposMap.keys());

  const enJornada = new Map();
  for (const p of todosPartidos) {
    const j = String(p.jornada ?? "");
    if (!enJornada.has(j)) enJornada.set(j, new Set());
    const lid = p.equipo_local_id   || p.local_id;
    const vid = p.equipo_visitante_id || p.visitante_id;
    if (lid) enJornada.get(j).add(String(lid));
    if (vid) enJornada.get(j).add(String(vid));
  }

  const byes = new Map();
  for (const [j, presentes] of enJornada.entries()) {
    const descansam = [];
    for (const eqId of todosEquipos) {
      if (!presentes.has(eqId)) {
        descansam.push(equiposMap.get(eqId) || eqId);
      }
    }
    if (descansam.length) byes.set(j, descansam);
  }
  return byes;
}

function normalizarJornadasPortal(jornadas = [], partidos = []) {
  const partidosList = Array.isArray(partidos) ? partidos : [];
  const hayPlayoff = partidosList.some((partido) => normalizarRondaPlayoffPortal(partido?.playoff_ronda));

  if (Array.isArray(jornadas) && jornadas.length && !hayPlayoff) {
    return jornadas
      .map((item) => ({
        ...item,
        numero: item?.numero ?? "Sin jornada",
        playoff_ronda: item?.playoff_ronda || "",
        partidos: Array.isArray(item?.partidos) ? item.partidos : [],
      }))
      .sort(ordenarBloquesPortal);
  }

  const jornadasMap = new Map();
  partidosList.forEach((partido) => {
    const bloque = construirClaveBloquePortal(partido);
    if (!jornadasMap.has(bloque.key)) {
      jornadasMap.set(bloque.key, {
        numero: bloque.numero,
        playoff_ronda: bloque.playoff_ronda,
        partidos: [],
      });
    }
    jornadasMap.get(bloque.key).partidos.push(partido);
  });

  return Array.from(jornadasMap.values()).sort(ordenarBloquesPortal);
}

function resolverEstadoNormalizadoPortal(partido = {}) {
  const estado = String(partido?.estado || "").trim().toLowerCase();
  if (estado) return estado;
  const resultadoLocal = Number(partido?.resultado_local);
  const resultadoVisitante = Number(partido?.resultado_visitante);
  const tieneResultado = Number.isFinite(resultadoLocal) && Number.isFinite(resultadoVisitante);
  const tienePartidoReal =
    (Number.isFinite(Number.parseInt(partido?.partido_id, 10)) && Number.parseInt(partido?.partido_id, 10) > 0) ||
    (Number.isFinite(Number.parseInt(partido?.id, 10)) && Number.parseInt(partido?.id, 10) > 0);

  const shootoutsActivos = partido?.shootouts === true || partido?.shootouts === "t";
  const penalesLocal = Number(partido?.resultado_local_shootouts);
  const penalesVisitante = Number(partido?.resultado_visitante_shootouts);

  if (
    shootoutsActivos &&
    Number.isFinite(penalesLocal) &&
    Number.isFinite(penalesVisitante) &&
    penalesLocal !== penalesVisitante
  ) {
    return "finalizado";
  }

  if (tieneResultado && (resultadoLocal !== 0 || resultadoVisitante !== 0)) {
    return "finalizado";
  }
  if (tienePartidoReal && tieneResultado) {
    return "programado";
  }
  return tienePartidoReal ? "programado" : "pendiente";
}

function esEstadoBloqueadoPortal(estado = "") {
  return ["pendiente", "suspendido", "aplazado"].includes(String(estado || "").trim().toLowerCase());
}

function normalizarMarcadorPortal(valor) {
  if (valor === null || valor === undefined || String(valor).trim() === "") return null;
  const numero = Number.parseInt(String(valor), 10);
  return Number.isFinite(numero) ? numero : null;
}

function tieneMarcadorComputablePortal(partido = {}) {
  const resultadoLocal = normalizarMarcadorPortal(partido?.resultado_local);
  const resultadoVisitante = normalizarMarcadorPortal(partido?.resultado_visitante);
  return Number.isFinite(resultadoLocal) && Number.isFinite(resultadoVisitante);
}

function esPartidoConResultadoPortal(partido = {}) {
  const estado = resolverEstadoNormalizadoPortal(partido);
  if (esEstadoBloqueadoPortal(estado)) return false;
  if (!["finalizado", "no_presentaron_ambos"].includes(estado)) return false;
  return tieneMarcadorComputablePortal(partido);
}

function obtenerMarcadorVisiblePortal(partido = {}) {
  if (!esPartidoConResultadoPortal(partido)) return "vs";
  const resultadoLocal = normalizarMarcadorPortal(partido?.resultado_local) ?? 0;
  const resultadoVisitante = normalizarMarcadorPortal(partido?.resultado_visitante) ?? 0;
  return `${resultadoLocal} - ${resultadoVisitante}`;
}

function obtenerEstadoPartidoPortal(partido) {
  const estado = resolverEstadoNormalizadoPortal(partido);
  const mapa = {
    finalizado: "Finalizado",
    programado: "Programado",
    pendiente: "Pendiente",
    en_curso: "En curso",
    suspendido: "Suspendido",
    aplazado: "Aplazado",
    no_presentaron_ambos: "No se presentaron",
  };
  return mapa[estado] || (estado ? estado.replace(/_/g, " ") : "Programado");
}

function renderLogoEquipoPortal(logoUrl, nombre) {
  const logo = normalizarMediaPortal(logoUrl);
  const inicial = (nombre || "?")[0].toUpperCase();
  if (logo) {
    return `<img src="${escPortal(logo)}" alt="${escPortal(nombre || "")}" class="portal-match-logo" loading="lazy" data-inicial="${escPortal(inicial)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'portal-match-logo-placeholder',textContent:this.dataset.inicial}))">`;
  }
  return `<span class="portal-match-logo-placeholder">${escPortal(inicial)}</span>`;
}

function construirUrlCompartirPartido(partido = {}) {
  const ctx = portalContextoActual || {};
  const base = `${location.origin}${location.pathname.replace(/index\.html$/, "")}portal.html`;
  const params = new URLSearchParams();
  const campId = ctx.campeonatoId || partido.campeonato_id;
  const evtId = ctx.eventoId || partido.evento_id;
  if (campId) params.set("campeonato", campId);
  if (evtId) params.set("evento", evtId);
  return params.toString() ? `${base}?${params}` : base;
}

async function compartirTextoUrlPortal(btn, texto, url) {
  const completo = `${texto}\n${url}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: texto, text: texto, url });
      return;
    }
  } catch {}
  await navigator.clipboard.writeText(completo).catch(() => {});
  const prev = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Copiado';
  btn.disabled = true;
  setTimeout(() => { btn.innerHTML = prev; btn.disabled = false; }, 2000);
}

async function compartirPartidoPortal(btn) {
  const art = btn.closest("article.portal-jornada-match");
  const local = art?.dataset?.local || "";
  const visitante = art?.dataset?.visitante || "";
  const marcador = art?.dataset?.marcador || "";
  const url = construirUrlCompartirPartido({ campeonato_id: art?.dataset?.campeonato, evento_id: art?.dataset?.evento });
  const texto = marcador
    ? `⚽ ${local} ${marcador} ${visitante}`
    : `🏆 ${local} vs ${visitante}`;
  await compartirTextoUrlPortal(btn, texto, url);
}

async function compartirResultadoRecientePortal(btn) {
  const card = btn.closest(".portal-resultado-card");
  const local = card?.dataset?.local || "";
  const visitante = card?.dataset?.visitante || "";
  const marcador = card?.dataset?.marcador || "";
  const url = construirUrlCompartirPartido({ campeonato_id: card?.dataset?.campeonato, evento_id: card?.dataset?.evento });
  const texto = marcador
    ? `⚽ ${local} ${marcador} ${visitante}`
    : `🏆 ${local} vs ${visitante}`;
  await compartirTextoUrlPortal(btn, texto, url);
}

function renderPartidoJornadaPortal(partido = {}) {
  const fecha = formatearFechaPortal(partido.fecha_partido || partido.fecha || partido.fecha_programada);
  const hora = formatearHoraPortal(partido.hora_partido || partido.hora || partido.hora_programada);
  const cancha = String(partido.cancha || partido.escenario || "").trim();
  const meta = [fecha, hora ? `Hora ${hora}` : "", cancha].filter(Boolean).join(" • ");
  const estadoNormalizado = resolverEstadoNormalizadoPortal(partido);
  const marcador = obtenerMarcadorVisiblePortal(partido);
  const estado = obtenerEstadoPartidoPortal(partido);
  const estadoClass = estadoNormalizado.replace(/[^a-z_]/gi, "_").toLowerCase();

  const transmision = window._portalTransmisionesPorPartido?.get(Number(partido.id));
  const enVivo = transmision?.estado === "en_vivo";
  const badgeEnVivo = enVivo
    ? `<span class="badge-en-vivo" style="background:#e53e3e;color:#fff;font-weight:700;font-size:.8rem;padding:.2em .55em;border-radius:4px;margin-left:.4rem;vertical-align:middle;">&#128308; EN VIVO</span>`
    : "";
  const botonesEnVivo = enVivo
    ? botonesTransmisionHtml(transmision, true, 'class="btn btn-danger" style="font-size:.82rem;padding:.25em .7em;"')
    : "";
  const btnVerTransmision = botonesEnVivo
    ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:.35rem;margin-top:.5rem;">${botonesEnVivo}</div>`
    : "";

  const localNombre = partido.equipo_local_nombre || "";
  const visitanteNombre = partido.equipo_visitante_nombre || "";
  const btnShare = `<button type="button" class="portal-match-share-btn" onclick="compartirPartidoPortal(this)" aria-label="Compartir resultado"><i class="fas fa-share-alt"></i> Compartir</button>`;

  return `
    <article class="portal-jornada-match"
      data-local="${escPortal(localNombre)}"
      data-visitante="${escPortal(visitanteNombre)}"
      data-marcador="${escPortal(marcador)}"
      data-campeonato="${escPortal(String(partido.campeonato_id || ""))}"
      data-evento="${escPortal(String(partido.evento_id || ""))}">
      <div class="portal-jornada-match-head">
        <span class="portal-jornada-match-status estado-${estadoClass}">${escPortal(estado)}</span>${badgeEnVivo}
        ${meta ? `<span class="portal-jornada-match-meta">${escPortal(meta)}</span>` : ""}
        ${btnShare}
      </div>
      <div class="partido-publico">
        <div class="equipo-col equipo-local">
          ${renderLogoEquipoPortal(partido.equipo_local_logo_url, partido.equipo_local_nombre)}
          <div class="equipo-nombre">${escPortal(partido.equipo_local_nombre || "-")}</div>
        </div>
        <div class="marcador-col">
          <div class="marcador">${escPortal(marcador)}</div>
        </div>
        <div class="equipo-col equipo-visitante">
          ${renderLogoEquipoPortal(partido.equipo_visitante_logo_url, partido.equipo_visitante_nombre)}
          <div class="equipo-nombre">${escPortal(partido.equipo_visitante_nombre || "-")}</div>
        </div>
      </div>
      ${btnVerTransmision}
    </article>
  `;
}

function extraerFechasJornada(partidos = []) {
  const fechas = partidos
    .map((p) => p.fecha_partido || p.fecha || p.fecha_programada)
    .filter(Boolean)
    .map((f) => parseFechaLocalPortal(f))
    .filter((d) => d && !Number.isNaN(d.getTime()))
    .sort((a, b) => a - b);
  return fechas;
}

function esJornadaFinalizada(partidos = []) {
  if (!partidos.length) return false;
  return partidos.every((p) => esPartidoConResultadoPortal(p));
}

function renderBadgeJornadaPortal(partidos = []) {
  const total = partidos.length;
  if (!total) return "";
  const jugados = partidos.filter((p) => esPartidoConResultadoPortal(p)).length;
  const enCurso = partidos.some((p) => String(p.estado || "").toLowerCase() === "en_curso");
  if (enCurso) return '<span class="portal-jornada-badge badge-en-curso">En curso</span>';
  if (jugados === total) return '<span class="portal-jornada-badge badge-finalizada">Finalizada</span>';
  if (jugados > 0) return '<span class="portal-jornada-badge badge-parcial">En curso</span>';
  return '<span class="portal-jornada-badge badge-proxima">Próxima</span>';
}

// modo: "proximas" muestra jornadas publicadas; "resultados" muestra partidos ya jugados aunque la jornada siga parcial
function renderJornadasPortal(jornadas = [], partidos = [], modo = "proximas") {
  const byesPorJornada = calcularByesPortal(partidos);
  const bloques = normalizarJornadasPortal(jornadas, partidos);

  const bloquesVista = (modo === "resultados"
    ? bloques
        .map((b) => ({
          ...b,
          partidosOriginales: Array.isArray(b.partidos) ? b.partidos : [],
          partidos: Array.isArray(b.partidos) ? b.partidos.filter((p) => esPartidoConResultadoPortal(p)) : [],
        }))
        .filter((b) => b.partidos.length > 0)
    : bloques
  ).map((bloque) => {
    const partidosBloque = Array.isArray(bloque?.partidos) ? bloque.partidos : [];
    const partidosOriginales = Array.isArray(bloque?.partidosOriginales)
      ? bloque.partidosOriginales
      : partidosBloque;
    return {
      ...bloque,
      partidos: partidosBloque,
      partidosOriginales,
      tieneActivos:
        modo === "resultados"
          ? true
          : partidosBloque.some((partido) => !esPartidoConResultadoPortal(partido)),
      esFinalizada: esJornadaFinalizada(partidosOriginales),
    };
  });

  if (!bloquesVista.length) {
    const msg = modo === "resultados"
      ? "No hay resultados registrados aún para esta categoría."
      : "No hay jornadas publicadas para esta categoría.";
    return `<p class="empty-msg">${msg}</p>`;
  }

  let jornadaActivaIndex = -1;
  if (modo === "resultados") {
    jornadaActivaIndex = bloquesVista.length - 1;
  } else {
    jornadaActivaIndex = bloquesVista.findIndex((bloque) => bloque.tieneActivos);
  }

  const bloques_ = bloquesVista;

  const selectorHtml = bloques_.length > 1
    ? `<div class="portal-jornadas-selector" role="tablist" aria-label="Seleccionar jornada">
        ${bloques_.map((j, i) => {
          const ps = Array.isArray(j.partidos) ? j.partidos : [];
          const psOriginales = Array.isArray(j.partidosOriginales) ? j.partidosOriginales : ps;
          const metaBloque = resolverMetaBloquePortal(j);
          const tieneActivos = modo === "resultados" ? true : j.tieneActivos === true;
          const tooltip = !tieneActivos
            ? (j.esFinalizada ? "Jornada finalizada" : "Jornada por programar")
            : "";
          const isActive = i === jornadaActivaIndex;
          return `<button
            class="portal-jornada-selector-btn${isActive ? " active" : ""}${!tieneActivos ? " disabled" : ""}"
            type="button"
            data-jornada-btn="${i}"
            aria-selected="${isActive ? "true" : "false"}"
            ${!tieneActivos ? "disabled" : ""}
            title="${escPortal(tooltip)}"
          >${escPortal(metaBloque.boton)}</button>`;
        }).join("")}
      </div>`
    : "";

  const tarjetasHtml = bloques_
    .map((jornada, i) => {
      const ps = Array.isArray(jornada.partidos) ? jornada.partidos : [];
      const psOriginales = Array.isArray(jornada.partidosOriginales) ? jornada.partidosOriginales : ps;
      const metaBloque = resolverMetaBloquePortal(jornada);
      const fechas = extraerFechasJornada(ps);
      let subtituloFecha = "";
      if (fechas.length === 1) {
        subtituloFecha = fechas[0].toLocaleDateString("es-EC", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      } else if (fechas.length > 1) {
        const primera = fechas[0].toLocaleDateString("es-EC", { day: "2-digit", month: "short" });
        const ultima = fechas[fechas.length - 1].toLocaleDateString("es-EC", { day: "2-digit", month: "short", year: "numeric" });
        subtituloFecha = `${primera} – ${ultima}`;
      }
      const badge = renderBadgeJornadaPortal(psOriginales);
      const byesJornada = modo === "resultados" ? [] : (byesPorJornada.get(String(jornada.numero)) || []);
      const byeHtml = byesJornada.length
        ? `<div class="portal-jornada-bye"><span class="portal-jornada-bye-icon">🌙</span> <strong>Descansa:</strong> ${byesJornada.map(escPortal).join(", ")}</div>`
        : "";
      const countLabel = modo === "resultados"
        ? `${ps.length} resultado${ps.length !== 1 ? "s" : ""}`
        : `${ps.length} partido${ps.length !== 1 ? "s" : ""}`;
      const isActive = i === jornadaActivaIndex && jornadaActivaIndex >= 0;
      return `
        <section class="portal-jornada-card${isActive ? " portal-jornada-activa" : ""}" data-jornada-card="${i}" ${isActive ? "" : "hidden"}>
          <div class="portal-jornada-card-head">
            <div class="portal-jornada-card-title">
              <h4>${escPortal(metaBloque.titulo)}</h4>
              ${subtituloFecha ? `<span class="portal-jornada-fecha">${escPortal(subtituloFecha)}</span>` : ""}
            </div>
            <div class="portal-jornada-card-meta">
              ${badge}
              <span class="portal-jornada-count">${countLabel}</span>
            </div>
          </div>
          <div class="portal-jornada-card-body">
            ${ps.map((partido) => renderPartidoJornadaPortal(partido)).join("") || '<p class="empty-msg">Sin partidos en esta jornada.</p>'}
            ${byeHtml}
          </div>
        </section>
      `;
    })
    .join("");

  return `
    <div class="portal-jornadas-wrap">
      ${selectorHtml}
      <div class="portal-jornadas-cards" data-jornadas-cards>
        ${
          jornadaActivaIndex >= 0 || modo === "resultados"
            ? tarjetasHtml
            : '<p class="empty-msg">No hay jornadas activas en esta categoría. Revisa la pestaña Resultados.</p>'
        }
      </div>
    </div>
  `;
}

function formatearRondaPlayoffPortal(ronda) {
  const key = String(ronda || "").toLowerCase();
  if (key === "32vos") return "32vos de final";
  if (key === "16vos") return "16vos de final";
  if (key === "12vos") return "12vos de final";
  if (key === "8vos") return "Octavos";
  if (key === "4tos") return "Cuartos";
  if (key === "semifinal") return "Semifinal";
  if (key === "final") return "Final";
  if (key === "tercer_puesto") return "Tercer y cuarto";
  if (key === "reclasificacion") return "Reclasificación";
  return String(ronda || "").trim() || "Playoff";
}

function resolverMetaBloquePortal(jornada = {}) {
  const rondaDirecta = normalizarRondaPlayoffPortal(jornada?.playoff_ronda);
  if (rondaDirecta) {
    return {
      esPlayoff: true,
      rondaRaw: rondaDirecta,
      titulo: formatearRondaPlayoffPortal(rondaDirecta),
      boton: formatearRondaPlayoffPortal(rondaDirecta),
    };
  }

  const partidosBloque = Array.isArray(jornada?.partidosOriginales)
    ? jornada.partidosOriginales
    : (Array.isArray(jornada?.partidos) ? jornada.partidos : []);
  const rondas = Array.from(new Set(partidosBloque.map((p) => String(p?.playoff_ronda || "").trim()).filter(Boolean)));
  if (rondas.length === 1) {
    const rondaRaw = rondas[0];
    return {
      esPlayoff: true,
      rondaRaw,
      titulo: formatearRondaPlayoffPortal(rondaRaw),
      boton: formatearRondaPlayoffPortal(rondaRaw),
    };
  }
  return {
    esPlayoff: false,
    rondaRaw: "",
    titulo: `Jornada ${jornada?.numero ?? "Sin jornada"}`,
    boton: `J${jornada?.numero ?? "-"}`,
  };
}

function renderResultadosPortal(jornadas = [], partidos = []) {
  return renderJornadasPortal(jornadas, partidos, "resultados");
}

function resolverNombreSeedPortal(partido, lado = "local") {
  const sideKey = lado === "visitante" ? "visitante" : "local";
  const nombre = partido?.[`equipo_${sideKey}_nombre`] || null;
  if (nombre) return nombre;
  const seedRef = String(partido?.[`seed_${sideKey}_ref`] || "").trim().toUpperCase();
  if (/^MP\d+$/.test(seedRef)) {
    return `Mejor perdedor ${seedRef.replace("MP", "")}`;
  }
  return "Por definir";
}

function resolverGanadorLadoPortal(partido = {}) {
  const ganadorId = Number.parseInt(partido?.ganador_id, 10);
  if (!Number.isFinite(ganadorId) || ganadorId <= 0) return null;
  const localId = Number.parseInt(partido?.equipo_local_id, 10);
  const visitanteId = Number.parseInt(partido?.equipo_visitante_id, 10);
  if (Number.isFinite(localId) && localId === ganadorId) return "local";
  if (Number.isFinite(visitanteId) && visitanteId === ganadorId) return "visitante";
  return null;
}

function construirFilaEquipoBracketPortal(partido, lado, ladoGanador) {
  const nombre = resolverNombreSeedPortal(partido, lado);
  const logo =
    lado === "visitante"
      ? partido.equipo_visitante_logo || partido.equipo_visitante_logo_url
      : partido.equipo_local_logo || partido.equipo_local_logo_url;
  let marcadorTxt = "";
  if (esPartidoConResultadoPortal(partido)) {
    const resultado = Number.parseInt(partido?.[lado === "visitante" ? "resultado_visitante" : "resultado_local"], 10);
    const shootoutsActivos = partido?.shootouts === true || partido?.shootouts === "t";
    const shootout = Number.parseInt(
      partido?.[lado === "visitante" ? "resultado_visitante_shootouts" : "resultado_local_shootouts"],
      10
    );
    if (Number.isFinite(resultado)) {
      marcadorTxt = String(resultado);
      if (shootoutsActivos && Number.isFinite(shootout)) {
        marcadorTxt += ` (${shootout})`;
      }
    }
  }
  const claseResultado = ladoGanador === lado ? " pb-team-ganador" : ladoGanador ? " pb-team-perdedor" : "";

  return `
    <div class="pb-team${claseResultado}">
      <span class="pb-team-icon">${renderLogoEquipoPortal(logo, nombre)}</span>
      <span class="pb-team-name">${escPortal(nombre)}</span>
      <span class="pb-team-score">${escPortal(marcadorTxt)}</span>
    </div>
  `;
}

function construirTarjetaPartidoBracketPortal(partido = {}) {
  const estadoNormalizado = resolverEstadoNormalizadoPortal(partido);
  const fecha = formatearFechaPortal(partido.fecha_partido || null);
  const hora = formatearHoraPortal(partido.hora_partido || null);
  const tieneFecha = fecha !== "Por definir";
  const fechaHtml = tieneFecha
    ? `<span>${escPortal(fecha)}</span>${hora ? `<span>${escPortal(hora)}</span>` : ""}`
    : `<span>Por programar</span>`;
  const ladoGanador = estadoNormalizado === "finalizado" ? resolverGanadorLadoPortal(partido) : null;
  const shootoutsActivos = partido?.shootouts === true || partido?.shootouts === "t";
  const etiquetaEstado =
    estadoNormalizado === "finalizado" && shootoutsActivos
      ? `${obtenerEstadoPartidoPortal(partido)} (P)`
      : obtenerEstadoPartidoPortal(partido);
  const numero = partido.numero_visible ?? partido.partido_numero;
  const matchId = escPortal(String(partido?.id ?? ""));
  const slotLocalId = escPortal(String(partido?.slot_local_id ?? ""));
  const slotVisitanteId = escPortal(String(partido?.slot_visitante_id ?? ""));

  return `
    <div class="pb-card" data-match-id="${matchId}" data-slot-local="${slotLocalId}" data-slot-visitante="${slotVisitanteId}">
      <div class="pb-card-head">
        <span class="pb-card-date">${numero ? `<strong>P${escPortal(String(numero))}</strong>` : ""}${fechaHtml}</span>
        <span class="pb-status estado-${escPortal(estadoNormalizado)}">${escPortal(etiquetaEstado)}</span>
      </div>
      ${construirFilaEquipoBracketPortal(partido, "local", ladoGanador)}
      ${construirFilaEquipoBracketPortal(partido, "visitante", ladoGanador)}
    </div>
  `;
}

function renderEliminatoriasPortal(payload = []) {
  const data = normalizarPayloadEliminatoriasPortal(payload);
  const rondasValidas = Array.isArray(data?.rondas)
    ? data.rondas.filter((item) => Array.isArray(item?.partidos) && item.partidos.length)
    : [];
  if (!rondasValidas.length) {
    const mensaje = data?.detalle || data?.mensaje || "No hay llave eliminatoria generada.";
    return `<p class="empty-msg">${escPortal(mensaje)}</p>`;
  }

  const rondasPrincipales = rondasValidas.filter((ronda) =>
    RONDAS_BRACKET_PRINCIPAL_PORTAL.has(normalizarRondaPlayoffPortal(ronda.ronda))
  );
  const rondasExtra = rondasValidas.filter(
    (ronda) => !RONDAS_BRACKET_PRINCIPAL_PORTAL.has(normalizarRondaPlayoffPortal(ronda.ronda))
  );

  const construirColumnaRondaHtml = (ronda) => `
    <section class="portal-bracket-round" data-bracket-round-col="${escPortal(
      normalizarRondaPlayoffPortal(ronda.ronda)
    )}">
      <h4 class="portal-bracket-round-title">${escPortal(formatearRondaPlayoffPortal(ronda.ronda))}</h4>
      <div class="portal-bracket-round-body">
        ${ronda.partidos.map((partido) => construirTarjetaPartidoBracketPortal(partido)).join("")}
      </div>
    </section>
  `;

  const extraHtml = rondasExtra.length
    ? `<div class="portal-bracket-extra">${rondasExtra.map((ronda) => construirColumnaRondaHtml(ronda)).join("")}</div>`
    : "";

  if (rondasPrincipales.length < 2) {
    // Sin suficientes rondas para armar un árbol con conectores: se listan como tarjetas simples.
    if (!rondasPrincipales.length && !rondasExtra.length) return "";
    return `
      <div class="portal-bracket portal-bracket-simple">
        <div class="portal-bracket-extra">
          ${rondasPrincipales.map((ronda) => construirColumnaRondaHtml(ronda)).join("")}
        </div>
        ${extraHtml}
      </div>
    `;
  }

  const tabsHtml = rondasPrincipales
    .map((ronda, idx) => {
      const claveRonda = escPortal(normalizarRondaPlayoffPortal(ronda.ronda));
      return `
        <button type="button" class="portal-bracket-tab${idx === 0 ? " active" : ""}" data-bracket-round="${claveRonda}">
          ${escPortal(formatearRondaPlayoffPortal(ronda.ronda))}
        </button>
      `;
    })
    .join("");

  const columnasHtml = rondasPrincipales.map((ronda) => construirColumnaRondaHtml(ronda)).join("");

  return `
    <div class="portal-bracket" data-bracket>
      <div class="portal-bracket-toolbar">
        <button type="button" class="portal-bracket-nav-btn" data-bracket-nav="prev" aria-label="Ronda anterior">
          <i class="fas fa-chevron-left"></i>
        </button>
        <div class="portal-bracket-tabs" data-bracket-tabs>${tabsHtml}</div>
        <button type="button" class="portal-bracket-nav-btn" data-bracket-nav="next" aria-label="Ronda siguiente">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
      <div class="portal-bracket-scroll" data-bracket-scroll>
        <div class="portal-bracket-track" data-bracket-track>
          <svg class="portal-bracket-lines" data-bracket-svg aria-hidden="true"></svg>
          ${columnasHtml}
        </div>
      </div>
      ${extraHtml}
    </div>
  `;
}

// Ubica cada partido de la ronda N a la altura media de los dos partidos de la
// ronda N-1 que lo alimentan (usando slot_local_id / slot_visitante_id), para que
// las líneas conectoras del bracket se dibujen de forma coherente.
function maquetarBracketPortal(root) {
  const track = root?.querySelector?.("[data-bracket-track]");
  if (!track) return;
  const columnas = Array.from(track.querySelectorAll("[data-bracket-round-col]"));
  if (!columnas.length) return;

  columnas.forEach((col) => {
    const body = col.querySelector(".portal-bracket-round-body");
    if (body) {
      body.style.position = "";
      body.style.minHeight = "";
    }
    col.querySelectorAll("[data-match-id]").forEach((m) => {
      m.style.position = "";
      m.style.top = "";
    });
  });

  if (columnas.length < 2) {
    dibujarConectoresBracketPortal(root);
    return;
  }

  const centerYRelTrack = (el) => {
    const r = el.getBoundingClientRect();
    const t = track.getBoundingClientRect();
    return r.top - t.top + r.height / 2;
  };

  const primerBody = columnas[0].querySelector(".portal-bracket-round-body");
  const alturaBase = primerBody ? primerBody.scrollHeight : 0;

  let centros = new Map();
  let elementosRonda = Array.from(columnas[0].querySelectorAll("[data-match-id]"));
  elementosRonda.forEach((m) => {
    centros.set(m.dataset.matchId, centerYRelTrack(m));
    m._pbFeeders = null;
  });

  for (let i = 1; i < columnas.length; i += 1) {
    const body = columnas[i].querySelector(".portal-bracket-round-body");
    if (!body) continue;
    body.style.position = "relative";
    body.style.minHeight = `${alturaBase}px`;

    const matches = Array.from(body.querySelectorAll("[data-match-id]"));
    const elementosPrevios = elementosRonda;
    const tieneFuentes = matches.some((m) => m.dataset.slotLocal || m.dataset.slotVisitante);
    const posiciones = matches.map((m, idx) => {
      const elLocal = elementosPrevios.find((e) => e.dataset.matchId === m.dataset.slotLocal);
      const elVisitante = elementosPrevios.find((e) => e.dataset.matchId === m.dataset.slotVisitante);
      let feederA = elLocal || null;
      let feederB = elVisitante || null;
      if (!feederA && !feederB && !tieneFuentes) {
        // Sin slot_local_id/slot_visitante_id (llaves antiguas o sembradas manualmente):
        // se asume emparejamiento por orden (partido i toma los partidos 2i y 2i+1 de la ronda anterior).
        feederA = elementosPrevios[idx * 2] || null;
        feederB = elementosPrevios[idx * 2 + 1] || null;
      }
      m._pbFeeders = [feederA, feederB].filter(Boolean);

      const yA = feederA ? centros.get(feederA.dataset.matchId) : null;
      const yB = feederB ? centros.get(feederB.dataset.matchId) : null;
      let centerY = null;
      if (Number.isFinite(yA) && Number.isFinite(yB)) centerY = (yA + yB) / 2;
      else if (Number.isFinite(yA)) centerY = yA;
      else if (Number.isFinite(yB)) centerY = yB;
      const altura = m.getBoundingClientRect().height;
      const bodyTop = body.getBoundingClientRect().top - track.getBoundingClientRect().top;
      return { m, altura, top: (centerY ?? centerYRelTrack(m)) - bodyTop - altura / 2 };
    });
    let minimo = 0;
    posiciones.sort((a, b) => a.top - b.top).forEach(({ m, altura, top }) => {
      top = Math.max(minimo, top);
      minimo = top + altura + 8;
      m.style.position = "absolute";
      m.style.left = "0";
      m.style.right = "0";
      m.style.top = `${top}px`;
    });
    body.style.minHeight = `${Math.max(alturaBase, minimo)}px`;

    const nuevos = new Map();
    matches.forEach((m) => nuevos.set(m.dataset.matchId, centerYRelTrack(m)));
    centros = nuevos;
    elementosRonda = matches;
  }

  dibujarConectoresBracketPortal(root);
}

function dibujarConectoresBracketPortal(root) {
  const track = root?.querySelector?.("[data-bracket-track]");
  const svg = root?.querySelector?.("[data-bracket-svg]");
  if (!track || !svg) return;

  const rectTrack = track.getBoundingClientRect();
  svg.innerHTML = "";

  const matches = Array.from(track.querySelectorAll("[data-match-id]"));
  if (matches.length < 2) return;
  const porId = new Map(matches.map((m) => [m.dataset.matchId, m]));

  const puntoDerecho = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.right - rectTrack.left, y: r.top - rectTrack.top + r.height / 2 };
  };
  const puntoIzquierdo = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - rectTrack.left, y: r.top - rectTrack.top + r.height / 2 };
  };

  const ns = "http://www.w3.org/2000/svg";
  matches.forEach((m) => {
    const destino = puntoIzquierdo(m);
    // _pbFeeders lo calcula maquetarBracketPortal (incluye el fallback posicional
    // cuando no hay slot_local_id/slot_visitante_id); si no corrió, se cae a los
    // atributos de datos directamente.
    const feeders = Array.isArray(m._pbFeeders)
      ? m._pbFeeders
      : [m.dataset.slotLocal, m.dataset.slotVisitante].map((id) => (id ? porId.get(id) : null)).filter(Boolean);
    feeders.forEach((feeder) => {
      if (!feeder || feeder === m) return;
      const origen = puntoDerecho(feeder);
      const midX = origen.x + (destino.x - origen.x) / 2;
      const d = `M ${origen.x} ${origen.y} H ${midX} V ${destino.y} H ${destino.x}`;
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "portal-bracket-line");
      svg.appendChild(path);
    });
  });
}

function configurarNavegacionBracketPortal(root) {
  if (!root || root.dataset.bracketNavBound === "1") return;
  root.dataset.bracketNavBound = "1";

  const scrollWrap = root.querySelector("[data-bracket-scroll]");
  const tabs = Array.from(root.querySelectorAll("[data-bracket-round]"));
  if (!scrollWrap || !tabs.length) return;

  const marcarActiva = (ronda) => {
    tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.bracketRound === ronda));
  };

  const irARonda = (ronda) => {
    const columna = root.querySelector(`[data-bracket-round-col="${ronda}"]`);
    if (!columna) return;
    scrollWrap.scrollTo({ left: columna.offsetLeft - 8, behavior: "smooth" });
  };

  root.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-bracket-round]");
    if (tabBtn) {
      marcarActiva(tabBtn.dataset.bracketRound);
      irARonda(tabBtn.dataset.bracketRound);
      return;
    }
    const navBtn = event.target.closest("[data-bracket-nav]");
    if (navBtn) {
      const activa = tabs.find((t) => t.classList.contains("active")) || tabs[0];
      const idx = tabs.indexOf(activa);
      const delta = navBtn.dataset.bracketNav === "next" ? 1 : -1;
      const siguiente = tabs[Math.min(tabs.length - 1, Math.max(0, idx + delta))];
      if (siguiente) {
        marcarActiva(siguiente.dataset.bracketRound);
        irARonda(siguiente.dataset.bracketRound);
      }
    }
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibles = entries.filter((e) => e.isIntersecting);
        if (!visibles.length) return;
        const masVisible = visibles.sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const ronda = masVisible?.target?.dataset?.bracketRoundCol;
        if (ronda) marcarActiva(ronda);
      },
      { root: scrollWrap, threshold: [0.5] }
    );
    root.querySelectorAll("[data-bracket-round-col]").forEach((col) => observer.observe(col));
  }
}

function inicializarBracketPortal(panelEl) {
  const root = panelEl?.classList?.contains("portal-bracket")
    ? panelEl
    : panelEl?.querySelector?.(".portal-bracket");
  if (!root) return;
  configurarNavegacionBracketPortal(root);

  let rafPendiente = null;
  const recalcular = () => {
    if (rafPendiente) cancelAnimationFrame(rafPendiente);
    rafPendiente = requestAnimationFrame(() => {
      rafPendiente = null;
      maquetarBracketPortal(root);
    });
  };

  recalcular();

  // La ronda base (columna 0) nunca se reposiciona a sí misma, así que observarla
  // no genera loops: si su alto natural cambia (fuente web que termina de cargar,
  // imagen que llega tarde, texto que reajusta), se vuelve a maquetar el bracket.
  // Esto es necesario porque en producción los recursos (CDN de íconos, logos)
  // pueden tardar más que en desarrollo local y llegar después del primer cálculo.
  if (!root._pbResizeObserver && "ResizeObserver" in window) {
    const primerBody = root.querySelector(".portal-bracket-round-body");
    const observer = new ResizeObserver(() => recalcular());
    if (primerBody) observer.observe(primerBody);
    root._pbResizeObserver = observer;
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(recalcular).catch(() => {});
  }

  root.querySelectorAll("img").forEach((img) => {
    if (img.complete) return;
    img.addEventListener("load", recalcular, { once: true });
  });
}

let bracketPortalResizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(bracketPortalResizeTimer);
  bracketPortalResizeTimer = setTimeout(() => {
    document.querySelectorAll(".portal-bracket").forEach((root) => {
      if (root.offsetParent !== null) maquetarBracketPortal(root);
    });
  }, 200);
});

function renderGoleadoresPortal(goleadores = [], esBasquetbol = false) {
  const rows = Array.isArray(goleadores) ? goleadores.slice(0, 10) : [];
  if (!rows.length) {
    return `<p class="empty-msg">No hay datos de ${esBasquetbol ? "anotadores" : "goleadores"} para esta categoría.</p>`;
  }

  const rowsHtml = rows
    .map((row, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escPortal(row.jugador_nombre || "-")}</td>
        <td>${escPortal(row.equipo_nombre || "-")}</td>
        <td><strong>${Number(row.goles || 0)}</strong></td>
      </tr>
    `)
    .join("");

  return `
    <div class="portal-table-wrap">
      <table class="tabla-posicion">
        <tr><th>#</th><th>Jugador</th><th>Equipo</th><th>${esBasquetbol ? "Pts" : "Goles"}</th></tr>
        ${rowsHtml}
      </table>
    </div>
  `;
}

function renderTarjetasPortal(tarjetas = [], tipo = "amarillas", esBasquetbol = false) {
  const rows = Array.isArray(tarjetas) ? [...tarjetas] : [];
  const labelVacio = esBasquetbol
    ? (tipo === "rojas" ? "faltas técnicas" : "faltas personales")
    : (tipo === "rojas" ? "tarjetas rojas" : "tarjetas amarillas");
  if (!rows.length) {
    return `<p class="empty-msg">No hay datos de ${labelVacio} para esta categoría.</p>`;
  }

  const labelColumna = esBasquetbol
    ? (tipo === "rojas" ? "F.Téc" : "Faltas")
    : (tipo === "rojas" ? "TR" : "TA");
  rows.sort((a, b) => {
    const valorA = Number(a?.[tipo] || 0);
    const valorB = Number(b?.[tipo] || 0);
    if (valorB !== valorA) return valorB - valorA;
    const secundarioA = Number(a?.[tipo === "rojas" ? "amarillas" : "rojas"] || 0);
    const secundarioB = Number(b?.[tipo === "rojas" ? "amarillas" : "rojas"] || 0);
    if (secundarioB !== secundarioA) return secundarioB - secundarioA;
    return String(a?.equipo_nombre || "").localeCompare(String(b?.equipo_nombre || ""));
  });

  const rowsHtml = rows
    .map((row, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escPortal(row.equipo_nombre || "-")}</td>
        <td>${Number(row[tipo] || 0)}</td>
      </tr>
    `)
    .join("");

  return `
    <div class="portal-table-wrap">
      <table class="tabla-posicion">
        <tr><th>#</th><th>Equipo</th><th>${labelColumna}</th></tr>
        ${rowsHtml}
      </table>
    </div>
  `;
}

function renderFairPlayPortal(fairPlay = []) {
  const rows = Array.isArray(fairPlay) ? fairPlay.slice(0, 10) : [];
  if (!rows.length) {
    return '<p class="empty-msg">No hay datos de fair play para esta categoría.</p>';
  }

  const rowsHtml = rows
    .map((row) => `
      <tr>
        <td class="portal-table-rank">${Number(row.posicion || 0)}</td>
        <td class="portal-table-team">${escPortal(row.equipo_nombre || "-")}</td>
        <td class="portal-fair-play-main">${Number(row.amarillas || 0)}</td>
        <td class="portal-fair-play-main">${Number(row.rojas || 0)}</td>
        <td class="portal-fair-play-secondary">${Number(row.faltas || 0)}</td>
        <td class="portal-table-points"><strong>${Number(row.puntaje_fair_play || 0)}</strong></td>
      </tr>
    `)
    .join("");

  return `
    <div class="portal-table-wrap">
      <table class="tabla-posicion portal-fair-play-table">
        <tr>
          <th class="portal-table-rank">#</th>
          <th class="portal-table-team">Equipo</th>
          <th class="portal-fair-play-main">TA</th>
          <th class="portal-fair-play-main">TR</th>
          <th class="portal-fair-play-secondary">Faltas</th>
          <th class="portal-table-points">Puntaje</th>
        </tr>
        ${rowsHtml}
      </table>
    </div>
  `;
}

function renderResumenCategoriaPortal(evento, data) {
  const tipoDeporte = String(evento?.tipo_deporte || evento?.tipo_futbol || "").toLowerCase();
  const esBasquetbol = tipoDeporte.includes("basquet");
  const labelGoleadores = esBasquetbol ? "Anotadores activos" : "Goleadores activos";
  const resumen = [
    evento?.modalidad ? `Modalidad: ${formatearModalidadPortal(evento.modalidad)}` : "",
    evento?.metodo_competencia
      ? `Formato: ${formatearFormatoCompetenciaPortal(obtenerMetodoCompetenciaVisiblePortal(evento))}`
      : "",
    `Equipos: ${Number(evento?.total_equipos || 0)}`,
    Number(evento?.total_grupos || 0) > 0 ? `Grupos: ${Number(evento.total_grupos || 0)}` : "",
    `Partidos: ${Number(evento?.partidos_finalizados || 0)}/${Number(evento?.total_partidos || 0)}`,
    Number(data?.goleadores?.length || 0) > 0 ? `${labelGoleadores}: ${Number(data.goleadores.length)}` : "",
  ].filter(Boolean);

  return `
    <div class="portal-category-summary">
      <div>
        <h3>${limpiarCodigoTorneo(evento?.nombre) || "Categoría"}</h3>
        <p>${escPortal(resumen.join(" • "))}</p>
      </div>
    </div>
  `;
}

async function cargarPartidosPublicosPortal(eventoId) {
  try {
    const respuesta = await fetch(`${API}/public/eventos/${eventoId}/partidos`);
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const data = await respuesta.json();
    if (data.ok === false || !Array.isArray(data.jornadas) || !Array.isArray(data.partidos)) {
      throw new Error("Respuesta de partidos inválida");
    }
    return data;
  } catch (error) {
    console.error("Error cargando partidos públicos:", error);
    return { jornadas: [], partidos: [], errorCarga: true };
  }
}

function renderCategoriaPanelPortal(data, index = 0) {
  const evento = data?.evento || {};
  const panelId = `portal-category-panel-${evento.id}`;
  const tipoDeporte = String(evento.tipo_deporte || evento.tipo_futbol || "").toLowerCase();
  const esBasquetbol = tipoDeporte.includes("basquet");
  const avisoPartidos = data?.errorPartidos
    ? '<p class="empty-msg" role="alert">No se pudieron cargar las jornadas y los resultados. Vuelve a intentar recargando la página.</p>'
    : data?.publicacionRestringida && !data?.partidos?.length
      ? '<p class="empty-msg">El organizador no ha habilitado la publicación de jornadas y resultados para esta categoría.</p>'
      : null;
  const subtabs = [
    { key: "equipos", label: "Equipos", html: `<div class="portal-equipos-lazy" data-evento-id="${evento.id}" data-loaded=""><p class="portal-empty-msg"><i class="fas fa-spinner fa-spin"></i> Cargando equipos...</p></div>` },
    { key: "jornadas", label: "Jornadas", html: avisoPartidos || renderJornadasPortal(data?.jornadas || [], data?.partidos || [], "proximas") },
    { key: "resultados", label: "Resultados", html: avisoPartidos || renderResultadosPortal(data?.jornadas || [], data?.partidos || []) },
    { key: "posiciones", label: "Tabla de posiciones", html: renderTablasPortal(data?.tablas || [], tipoDeporte) },
    { key: "goleadores", label: esBasquetbol ? "Anotadores" : "Goleadores", html: renderGoleadoresPortal(data?.goleadores || [], esBasquetbol) },
    { key: "fair-play", label: "Fair play", html: renderFairPlayPortal(data?.fairPlay || []) },
    { key: "tarjetas-amarillas", label: esBasquetbol ? "Faltas personales" : "Tarjetas amarillas", html: renderTarjetasPortal(data?.tarjetas || [], "amarillas", esBasquetbol) },
    { key: "tarjetas-rojas", label: esBasquetbol ? "Faltas técnicas" : "Tarjetas rojas", html: renderTarjetasPortal(data?.tarjetas || [], "rojas", esBasquetbol) },
    { key: "playoff", label: "Playoff", html: renderEliminatoriasPortal(data?.eliminatorias || []) },
  ];

  return `
    <section id="${panelId}" class="portal-category-panel ${index === 0 ? "active" : ""}" ${index === 0 ? "" : "hidden"}>
      ${renderResumenCategoriaPortal(evento, data)}
      <div class="portal-subtabs" role="tablist" aria-label="Secciones de ${escPortal(evento?.nombre || "categoría")}">
        ${subtabs
          .map(
            (subtab, subIndex) => `
              <button
                class="portal-subtab ${subIndex === 0 ? "active" : ""}"
                type="button"
                data-portal-tab="subcategoria"
                data-target="${panelId}-${subtab.key}"
                aria-selected="${subIndex === 0 ? "true" : "false"}"
              >
                ${subtab.label}
              </button>
            `
          )
          .join("")}
      </div>
      ${subtabs
        .map(
          (subtab, subIndex) => `
            <div id="${panelId}-${subtab.key}" class="portal-subtab-panel ${subIndex === 0 ? "active" : ""}" ${subIndex === 0 ? "" : "hidden"}>
              ${subtab.html}
            </div>
          `
        )
        .join("")}
    </section>
  `;
}

async function cargarEquiposTabPortal(eventoId, container) {
  try {
    const r = await fetch(`${API}/public/eventos/${eventoId}/equipos`);
    if (!r.ok) throw new Error(`Error ${r.status}`);
    const data = await r.json();
    const equipos = Array.isArray(data.equipos) ? data.equipos : [];
    if (!equipos.length) {
      container.innerHTML = '<p class="portal-empty-msg">No hay equipos registrados en esta categoría.</p>';
      return;
    }
    const backUrl = encodeURIComponent(window.location.href);
    const cards = equipos.map((eq) => {
      const rawLogo = eq.logo_url || "";
      const logoUrl = rawLogo ? (rawLogo.startsWith("http") ? rawLogo : `${BACKEND_BASE}/${rawLogo.replace(/^\//, "")}`) : null;
      const logoHtml = logoUrl
        ? `<img src="${logoUrl}" class="portal-equipo-card-logo" alt="${escPortal(eq.nombre)}" onerror="this.style.display='none'">`
        : `<div class="portal-equipo-card-logo portal-equipo-card-logo-empty"><i class="fas fa-shield-halved"></i></div>`;
      const meta = [
        eq.total_jugadores > 0 ? `${eq.total_jugadores} jugador${eq.total_jugadores !== 1 ? "es" : ""}` : null,
        eq.partidos_jugados > 0 ? `${eq.partidos_jugados} PJ` : null,
      ].filter(Boolean).join(" · ");
      return `<a href="equipo-publico.html?id=${eq.id}&evento=${eventoId}&tab=partidos&back=${backUrl}"
        class="portal-equipo-card">
        ${logoHtml}
        <div class="portal-equipo-card-copy">
          <div class="portal-equipo-card-name">${escPortal(eq.nombre)}</div>
          ${meta ? `<div class="portal-equipo-card-meta">${meta}</div>` : ""}
        </div>
        <i class="fas fa-chevron-right portal-equipo-card-arrow"></i>
      </a>`;
    }).join("");
    container.innerHTML = `<div class="portal-equipos-grid">${cards}</div>`;
  } catch (e) {
    container.innerHTML = '<p class="portal-empty-msg"><i class="fas fa-exclamation-triangle"></i> Error cargando equipos.</p>';
  }
}

function cargarEquiposLazyPortal(lazy) {
  if (!lazy || lazy.dataset.loaded !== "") return;
  lazy.dataset.loaded = "1";
  cargarEquiposTabPortal(lazy.dataset.eventoId, lazy);
}

function cargarEquiposPanelActivoPortal(scope = document) {
  if (!scope?.querySelectorAll) return;
  const selector = scope.classList?.contains("portal-category-panel")
    ? ".portal-subtab-panel.active .portal-equipos-lazy"
    : ".portal-category-panel.active .portal-subtab-panel.active .portal-equipos-lazy";
  scope
    .querySelectorAll(selector)
    .forEach((lazy) => cargarEquiposLazyPortal(lazy));
}

function renderProximaTransmisionPortal(contenedor) {
  if (!contenedor) return;
  fetch(`${API}/public/transmisiones/destacadas`)
    .then((r) => r.json())
    .catch(() => ({ transmisiones: [] }))
    .then((data) => {
      const lista = Array.isArray(data.transmisiones) ? data.transmisiones : [];
      if (!lista.length) return;
      const tx = lista[0];
      const enVivo = tx.estado === "en_vivo";
      const dotHtml = enVivo
        ? `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#e53e3e;margin-right:6px;vertical-align:middle;animation:ptPulse 1s infinite;"></span>`
        : "";
      const label = enVivo ? "🔴 En vivo ahora" : "📅 Próxima transmisión";
      const plat = escPortal(tx.plataforma || "");
      const titulo = escPortal(tx.titulo || tx.plataforma || "Transmisión");
      let fechaHtml = "";
      if (!enVivo && tx.fecha_inicio_programada) {
        try {
          fechaHtml = `<span style="font-size:.82rem;opacity:.8;margin-left:.5rem;">${new Date(tx.fecha_inicio_programada).toLocaleString("es-EC", { dateStyle: "short", timeStyle: "short" })}</span>`;
        } catch (_) {}
      }
      const botones = botonesTransmisionHtml(
        tx,
        enVivo,
        `style="background:${enVivo ? "#e53e3e" : "#3182ce"};color:#fff;padding:.35em .85em;border-radius:6px;text-decoration:none;font-weight:700;font-size:.88rem;white-space:nowrap;"`
      );
      const verBtn = botones
        ? `<div style="display:flex;flex-wrap:wrap;gap:.4rem;">${botones}</div>`
        : "";
      const card = document.createElement("div");
      card.id = "portal-proxima-tx-card";
      card.style.cssText = "margin-bottom:1rem;padding:.85rem 1.1rem;border-radius:9px;background:linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%);color:#fff;box-shadow:0 3px 14px rgba(0,0,0,.22);display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;";
      card.innerHTML = `
        <span style="font-size:1.35rem;">📡</span>
        <div style="flex:1;min-width:0;">
          <div style="font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.75;">${dotHtml}${label}</div>
          <div style="font-weight:700;font-size:.97rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${titulo}${plat ? `<span style="font-weight:400;opacity:.75;font-size:.85rem;margin-left:.4rem;">· ${plat}</span>` : ""}</div>
          ${fechaHtml}
        </div>
        ${verBtn}
      `;
      if (!document.getElementById("portal-proxima-tx-style")) {
        const s = document.createElement("style");
        s.id = "portal-proxima-tx-style";
        s.textContent = "@keyframes ptPulse{0%,100%{opacity:1}50%{opacity:.25}}";
        document.head.appendChild(s);
      }
      const existente = contenedor.querySelector("#portal-proxima-tx-card");
      if (existente) existente.remove();
      contenedor.insertAdjacentElement("afterbegin", card);
    })
    .catch(() => {});
}

function renderDetalleCampeonatoPortal(campeonato, eventosData = []) {
  const nombre = limpiarCodigoTorneo(campeonato?.nombre) || "Torneo";
  const base = `
    <div class="portal-card portal-detail-header">
      <div class="portal-detail-heading">
        ${campeonato?.logo_url ? `<img class="portal-detail-logo" src="${normalizarLogoUrl(campeonato.logo_url)}" alt="${escPortal(nombre)}" />` : ""}
        <div>
          <h2>${nombre}</h2>
          <p>${escPortal(campeonato?.organizador || "")}</p>
          <span>${formatearFechaPortal(campeonato?.fecha_inicio)} - ${formatearFechaPortal(campeonato?.fecha_fin)}</span>
        </div>
      </div>
    </div>
  `;

  if (!Array.isArray(eventosData) || !eventosData.length) {
    return `${base}<p class="empty-msg">Este campeonato no tiene categorías públicas disponibles.</p>`;
  }

  return `
    ${base}
    <div class="portal-detail-shell">
      <div class="portal-category-tabs" role="tablist" aria-label="Categorías del campeonato">
        ${eventosData
          .map(
            (item, index) => `
              <button
                class="portal-category-tab ${index === 0 ? "active" : ""}"
                type="button"
                data-portal-tab="categoria"
                data-target="portal-category-panel-${item.evento.id}"
                aria-selected="${index === 0 ? "true" : "false"}"
              >
                ${escPortal(limpiarCodigoTorneo(item?.evento?.nombre) || "Categoría")}
              </button>
            `
          )
          .join("")}
      </div>
      ${eventosData.map((item, index) => renderCategoriaPanelPortal(item, index)).join("")}
      <section id="portal-detail-resultados-imgs-${campeonato?.id}" class="portal-results-gallery" hidden>
        <div class="portal-results-gallery-title"><i class="fas fa-trophy"></i> Imágenes de resultados</div>
        <div id="portal-detail-resultados-grid-${campeonato?.id}" class="portal-results-gallery-grid"></div>
      </section>
      <section id="portal-detail-galeria-${campeonato?.id}" class="ltc-gallery-section portal-detail-gallery" hidden>
        <div class="ltc-section-title">
          <h2>GALERÍA DEL TORNEO</h2>
          <p id="portal-detail-galeria-description-${campeonato?.id}">Imágenes públicas del campeonato.</p>
        </div>
        <div id="portal-detail-galeria-grid-${campeonato?.id}" class="ltc-gallery-grid"></div>
      </section>
      <section id="portal-detail-auspiciantes-${campeonato?.id}" class="portal-detail-sponsors" hidden>
        <div class="portal-detail-sponsors-head">
          <h3>Auspiciantes</h3>
          <p id="portal-detail-auspiciantes-description-${campeonato?.id}">Marcas que respaldan ${escPortal(nombre)}.</p>
        </div>
        <div class="ltc-sponsors-strip portal-detail-sponsors-strip" aria-label="Auspiciantes del campeonato">
          <div id="portal-detail-auspiciantes-track-${campeonato?.id}" class="ltc-sponsors-track portal-detail-sponsors-track"></div>
        </div>
      </section>
    </div>
  `;
}

async function cargarMediaCampeonatoPublica(campeonatoId, campeonatoNombre = "") {
  const section = document.getElementById(`portal-detail-galeria-${campeonatoId}`);
  const grid = document.getElementById(`portal-detail-galeria-grid-${campeonatoId}`);
  const description = document.getElementById(`portal-detail-galeria-description-${campeonatoId}`);
  if (!section || !grid) return;

  section.hidden = true;
  grid.innerHTML = "";
  if (description) {
    description.textContent = campeonatoNombre
      ? `Imágenes públicas de ${campeonatoNombre}.`
      : "Imágenes públicas del campeonato.";
  }

  const sectionResultados = document.getElementById(`portal-detail-resultados-imgs-${campeonatoId}`);
  const gridResultados = document.getElementById(`portal-detail-resultados-grid-${campeonatoId}`);
  if (sectionResultados) sectionResultados.hidden = true;

  try {
    const data = window.PortalPublicAPI
      ? await window.PortalPublicAPI.listarMediaPorCampeonato(campeonatoId)
      : await (async () => {
          const resp = await fetch(`${API}/public/campeonatos/${campeonatoId}/media`);
          const payload = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(payload?.error || "No se pudo cargar la galería del campeonato");
          return payload;
        })();
    const media = Array.isArray(data?.media) ? data.media : [];
    const resultadosMedia = Array.isArray(data?.resultados_media) ? data.resultados_media : [];

    if (resultadosMedia.length && sectionResultados && gridResultados) {
      gridResultados.innerHTML = renderResultadosImgsPortal(resultadosMedia);
      sectionResultados.hidden = false;
    }

    if (!media.length) return;
    grid.innerHTML = renderGaleriaPortalItems(media, "No hay imágenes públicas del campeonato.");
    section.hidden = false;
  } catch (error) {
    console.error(error);
  }
}

function renderTrackAuspiciantesPortal(auspiciantes = [], options = {}) {
  const unicos = [];
  const vistos = new Set();
  (Array.isArray(auspiciantes) ? auspiciantes : []).forEach((item) => {
    const nombre = String(item?.nombre || "")
      .trim()
      .toLowerCase();
    const logo = String(item?.logo_url || "")
      .trim()
      .toLowerCase();
    const clave = `${nombre}|${logo}`;
    if ((!nombre && !logo) || vistos.has(clave)) return;
    vistos.add(clave);
    unicos.push(item);
  });
  const items = unicos.filter((item) => item?.logo_url || item?.nombre);
  if (!items.length) return "";
  const repetir = options?.repeat === true;
  const repetidos = repetir && items.length > 1 ? [...items, ...items] : items;
  return repetidos
    .map(
      (item, index) => `
        ${
          item?.logo_url
            ? `<img
                src="${escPortal(normalizarLogoUrl(item.logo_url))}"
                alt="${index < items.length ? escPortal(item.nombre || "Auspiciante") : ""}"
                ${index >= items.length ? 'aria-hidden="true"' : ""}
              />`
            : `<span class="ltc-sponsor-text-chip" ${index >= items.length ? 'aria-hidden="true"' : ""}>${escPortal(
                item?.nombre || "Auspiciante"
              )}</span>`
        }
      `
    )
    .join("");
}

function renderResultadosImgsPortal(items = []) {
  const rows = Array.isArray(items) ? items.filter((i) => i?.imagen_url) : [];
  if (!rows.length) return "";
  return rows.map((item) => {
    const src = escPortal(normalizarMediaPortal(item.imagen_url));
    const titulo = escPortal(item.titulo || "Resultados");
    return `
      <div class="portal-result-img-card" role="button" tabindex="0"
           onclick="abrirLightboxResultado('${src}', '${titulo}')"
           onkeydown="if(event.key==='Enter')abrirLightboxResultado('${src}', '${titulo}')">
        <img src="${src}" alt="${titulo}" loading="lazy" />
        ${item.titulo ? `<div class="portal-result-img-label">${titulo}</div>` : ""}
      </div>
    `;
  }).join("");
}

function abrirLightboxResultado(src, alt) {
  const prev = document.getElementById("portal-result-lightbox");
  if (prev) prev.remove();
  const lb = document.createElement("div");
  lb.id = "portal-result-lightbox";
  lb.className = "portal-result-lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", alt || "Imagen de resultados");
  lb.innerHTML = `
    <button class="portal-result-lightbox-close" onclick="this.closest('#portal-result-lightbox').remove()" aria-label="Cerrar">&#215;</button>
    <img src="${src}" alt="${alt || "Imagen de resultados"}" />
  `;
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.remove(); });
  document.body.appendChild(lb);
  lb.focus();
  const onKey = (e) => { if (e.key === "Escape") { lb.remove(); document.removeEventListener("keydown", onKey); } };
  document.addEventListener("keydown", onKey);
}

function renderGaleriaPortalItems(items = [], emptyMessage = "No hay imágenes públicas disponibles.") {
  const rows = Array.isArray(items) ? items.filter((item) => item?.imagen_url) : [];
  if (!rows.length) {
    return `<p class="empty-msg">${escPortal(emptyMessage)}</p>`;
  }
  // Agrupar por titulo manteniendo el orden de primera aparición
  const grupos = new Map();
  rows.forEach((item) => {
    const tema = item.titulo || "";
    if (!grupos.has(tema)) grupos.set(tema, []);
    grupos.get(tema).push(item);
  });
  return Array.from(grupos.entries())
    .map(([tema, fotos]) => `
      <div class="portal-gallery-group">
        ${tema ? `<div class="portal-gallery-group-title">${escPortal(tema)}</div>` : ""}
        <div class="portal-gallery-group-grid">
          ${fotos
            .map((item) => `
              <figure onclick="abrirLightboxResultado('${escPortal(normalizarMediaPortal(item.imagen_url))}','${escPortal(item.titulo || "")}')">
                <img src="${escPortal(normalizarMediaPortal(item.imagen_url))}" alt="${escPortal(item.titulo || "Galería pública")}" loading="lazy" />
              </figure>
            `)
            .join("")}
        </div>
      </div>
    `)
    .join("");
}

function renderResultadosRecientesPortal(partidos = []) {
  if (!Array.isArray(partidos) || !partidos.length) return "";
  return partidos
    .map((p) => {
      const rl = p.resultado_local ?? "?";
      const rv = p.resultado_visitante ?? "?";
      const localLogo = p.equipo_local_logo_url
        ? `<img src="${escPortal(normalizarMediaPortal(p.equipo_local_logo_url))}" alt="${escPortal(p.equipo_local_nombre || "")}" onerror="this.style.display='none'" />`
        : "";
      const visitanteLogo = p.equipo_visitante_logo_url
        ? `<img src="${escPortal(normalizarMediaPortal(p.equipo_visitante_logo_url))}" alt="${escPortal(p.equipo_visitante_nombre || "")}" onerror="this.style.display='none'" />`
        : "";
      const fecha = p.fecha_partido ? formatearFechaPortal(p.fecha_partido) : "";
      const evento = p.evento_nombre ? escPortal(p.evento_nombre) : "";
      const localNombre = p.equipo_local_nombre || "Local";
      const visitanteNombre = p.equipo_visitante_nombre || "Visitante";
      const btnShare = `<button type="button" class="portal-match-share-btn" onclick="compartirResultadoRecientePortal(this)" aria-label="Compartir resultado"><i class="fas fa-share-alt"></i> Compartir</button>`;
      return `
        <div class="portal-resultado-card"
          data-local="${escPortal(localNombre)}"
          data-visitante="${escPortal(visitanteNombre)}"
          data-marcador="${escPortal(`${rl} - ${rv}`)}"
          data-campeonato="${escPortal(String(p.campeonato_id || ""))}"
          data-evento="${escPortal(String(p.evento_id || ""))}">
          <div class="portal-resultado-card-meta">
            <span>${evento}</span>
            <span class="portal-resultado-card-badge">Finalizado</span>
          </div>
          <div class="portal-resultado-marcador">
            <div class="portal-resultado-equipo">
              ${localLogo}
              <span>${escPortal(localNombre)}</span>
            </div>
            <div class="portal-resultado-score">${rl} – ${rv}</div>
            <div class="portal-resultado-equipo">
              ${visitanteLogo}
              <span>${escPortal(visitanteNombre)}</span>
            </div>
          </div>
          <div class="portal-resultado-card-footer">
            <span>${fecha}</span>
            ${btnShare}
          </div>
        </div>
      `;
    })
    .join("");
}

async function cargarAuspiciantesCampeonatoPublico(campeonatoId, campeonatoNombre = "") {
  const section = document.getElementById("portal-auspiciantes-section");
  const track = document.getElementById("portal-auspiciantes-track");
  const description = document.getElementById("portal-auspiciantes-description");
  const detailSection = document.getElementById(`portal-detail-auspiciantes-${campeonatoId}`);
  const detailTrack = document.getElementById(`portal-detail-auspiciantes-track-${campeonatoId}`);
  const detailDescription = document.getElementById(`portal-detail-auspiciantes-description-${campeonatoId}`);
  if (!section && !detailSection) return;

  if (section) section.hidden = true;
  if (track) track.innerHTML = "";
  if (detailSection) detailSection.hidden = true;
  if (detailTrack) detailTrack.innerHTML = "";
  if (description) {
    description.textContent = campeonatoNombre
      ? `Marcas que respaldan ${campeonatoNombre}.`
      : "Marcas que respaldan esta competencia.";
  }
  if (detailDescription) {
    detailDescription.textContent = campeonatoNombre
      ? `Marcas que respaldan ${campeonatoNombre}.`
      : "Marcas que respaldan esta competencia.";
  }

  try {
    const data = window.PortalPublicAPI
      ? await window.PortalPublicAPI.listarAuspiciantesPorCampeonato(campeonatoId)
      : await (async () => {
          const resp = await fetch(`${API}/public/campeonatos/${campeonatoId}/auspiciantes`);
          const payload = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(payload?.error || "No se pudieron cargar auspiciantes");
          return payload;
        })();
    const auspiciantes = Array.isArray(data?.auspiciantes) ? data.auspiciantes : [];
    if (!auspiciantes.length) return;
    const html = renderTrackAuspiciantesPortal(auspiciantes, { repeat: true });
    if (!html) return;
    if (detailTrack) detailTrack.innerHTML = html;
    if (detailSection) detailSection.hidden = false;
    if (!detailSection) {
      if (track) track.innerHTML = html;
      if (section) section.hidden = false;
    }
  } catch (error) {
    console.error(error);
  }
}

function prepararVistaDetallePortal(campeonato = null, options = {}) {
  const backBtn = document.getElementById("portal-back-btn");
  const esVistaCompartible = options?.detalleCompartible === true;

  if (backBtn) {
    if (esVistaCompartible || ES_PORTAL_PAGE) {
      backBtn.style.display = "";
      backBtn.dataset.href = obtenerUrlInicioPortalCompartible();
      backBtn.innerHTML = portalContextoActual?.organizadorId
        ? '<i class="fas fa-arrow-left"></i> Volver al portal del organizador'
        : '<i class="fas fa-arrow-left"></i> Volver al inicio';
    } else {
      backBtn.style.display = "";
      delete backBtn.dataset.href;
      backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Volver al listado';
    }
  }

  if (esVistaCompartible && campeonato?.nombre) {
    document.title = `${limpiarCodigoTorneo(campeonato.nombre)} | LT&C`;
  }
}

function activarPortalTab(scope, buttonSelector, panelSelector, targetId) {
  if (!scope || !targetId) return;
  scope.querySelectorAll(buttonSelector).forEach((button) => {
    const activo = button.dataset.target === targetId;
    button.classList.toggle("active", activo);
    button.setAttribute("aria-selected", activo ? "true" : "false");
  });
  scope.querySelectorAll(panelSelector).forEach((panel) => {
    const activo = panel.id === targetId;
    panel.classList.toggle("active", activo);
    panel.hidden = !activo;
  });
}

async function portalVerCampeonato(campeonatoId, options = {}) {
  const inicio = document.getElementById("portal-inicio");
  const detalle = document.getElementById("portal-detalle");
  const cont = document.getElementById("portal-detalle-contenido");
  if (!inicio || !detalle || !cont) return;

  inicio.classList.remove("active");
  detalle.classList.add("active");
  cont.innerHTML = "<p>Cargando...</p>";

  try {
    const [campRes, eventosRes] = await Promise.all([
      window.PortalPublicAPI
        ? window.PortalPublicAPI.obtenerCampeonato(campeonatoId)
        : fetch(`${API}/public/campeonatos/${campeonatoId}`).then((r) => r.json()),
      window.PortalPublicAPI
        ? window.PortalPublicAPI.listarEventosPorCampeonato(campeonatoId)
        : fetch(`${API}/public/campeonatos/${campeonatoId}/eventos`).then((r) => r.json()),
    ]);
    const camp = campRes.campeonato || campRes;
    const eventos = eventosRes.eventos || eventosRes || [];

    // Cargar transmisiones activas para este campeonato (una sola petición)
    const txRes = await fetch(`${API}/public/campeonatos/${campeonatoId}/transmisiones-activas`)
      .then((r) => r.json())
      .catch(() => ({ transmisiones: [] }));
    window._portalTransmisionesPorPartido = new Map(
      (txRes.transmisiones || []).map((t) => [Number(t.partido_id), t])
    );
    const eventoObjetivo = Number.parseInt(options?.eventoId || "", 10);
    const eventosFiltrados =
      Number.isFinite(eventoObjetivo) && eventoObjetivo > 0
        ? eventos.filter((ev) => Number(ev.id) === eventoObjetivo)
        : eventos;

    const eventosData = await Promise.all(
      eventosFiltrados.map(async (ev) => {
        const [tablasRes, goleadoresRes, tarjetasRes, fairPlayRes, eliminatoriasRes, partidosRes] = await Promise.all([
          (
            window.PortalPublicAPI
              ? window.PortalPublicAPI.obtenerTablasPorEvento(ev.id)
              : fetch(`${API}/public/eventos/${ev.id}/tablas`).then((r) => r.json())
          ).catch(() => ({ grupos: [] })),
          (
            window.PortalPublicAPI
              ? window.PortalPublicAPI.obtenerGoleadoresPorEvento(ev.id)
              : fetch(`${API}/public/eventos/${ev.id}/goleadores`).then((r) => r.json())
          ).catch(() => ({ goleadores: [] })),
          (
            window.PortalPublicAPI
              ? window.PortalPublicAPI.obtenerTarjetasPorEvento(ev.id)
              : fetch(`${API}/public/eventos/${ev.id}/tarjetas`).then((r) => r.json())
          ).catch(() => ({ tarjetas: [] })),
          (
            window.PortalPublicAPI
              ? window.PortalPublicAPI.obtenerFairPlayPorEvento(ev.id)
              : fetch(`${API}/public/eventos/${ev.id}/fair-play`).then((r) => r.json())
          ).catch(() => ({ fair_play: [] })),
          (
            window.PortalPublicAPI
              ? window.PortalPublicAPI.obtenerEliminatoriasPorEvento(ev.id)
              : fetch(`${API}/public/eventos/${ev.id}/eliminatorias`).then((r) => r.json())
          ).catch(() => ({ rondas: [] })),
          cargarPartidosPublicosPortal(ev.id),
        ]);

        const coleccionesPortal = enriquecerColeccionesPortal(
          partidosRes.partidos || [],
          eliminatoriasRes || { rondas: [] }
        );

        return {
          evento: ev,
          tablas: tablasRes.grupos || [],
          goleadores: goleadoresRes.goleadores || [],
          tarjetas: tarjetasRes.tarjetas || [],
          fairPlay: fairPlayRes.fair_play || [],
          eliminatorias: coleccionesPortal.eliminatorias,
          jornadas: partidosRes.jornadas || [],
          partidos: coleccionesPortal.partidos,
          errorPartidos: partidosRes.errorCarga === true,
          publicacionRestringida: partidosRes.publicacion_restringida === true,
        };
      })
    );

    cont.innerHTML = renderDetalleCampeonatoPortal(camp, eventosData);
    cargarEquiposPanelActivoPortal(cont);
    prepararVistaDetallePortal(camp, options);
    renderProximaTransmisionPortal(cont);
    if (options?.cargarAuspiciantes !== false) {
      await cargarAuspiciantesCampeonatoPublico(campeonatoId, limpiarCodigoTorneo(camp?.nombre || ""));
    }
    await cargarMediaCampeonatoPublica(campeonatoId, limpiarCodigoTorneo(camp?.nombre || ""));
  } catch (err) {
    console.error(err);
    cont.innerHTML = '<p class="empty-msg">Error cargando datos.</p>';
  }
}
function portalVolver() {
  const backBtn = document.getElementById("portal-back-btn");
  const hrefRetorno = String(backBtn?.dataset?.href || "").trim();
  if (hrefRetorno) {
    window.location.href = hrefRetorno;
    return;
  }
  const detalle = document.getElementById("portal-detalle");
  const inicio = document.getElementById("portal-inicio");
  const section = document.getElementById("portal-auspiciantes-section");
  if (detalle) detalle.classList.remove("active");
  if (inicio) inicio.classList.add("active");
  if (section) section.hidden = true;
  if (backBtn) backBtn.style.display = "";
  document.title = "Portal Público - LT&C";
}

window.abrirTorneoEnNuevaPestana = abrirTorneoEnNuevaPestana;
window.abrirDetallePortalCampeonato = abrirDetallePortalCampeonato;
window.portalVerCampeonato = portalVerCampeonato;
window.portalVolver = portalVolver;

document.addEventListener("click", (event) => {
  const categoryButton = event.target.closest("[data-portal-tab='categoria']");
  if (categoryButton) {
    const scope = categoryButton.closest(".portal-detail-shell");
    activarPortalTab(scope, ".portal-category-tab", ".portal-category-panel", categoryButton.dataset.target);
    cargarEquiposPanelActivoPortal(document.getElementById(categoryButton.dataset.target));
    return;
  }

  const subtabButton = event.target.closest("[data-portal-tab='subcategoria']");
  if (subtabButton) {
    const scope = subtabButton.closest(".portal-category-panel");
    activarPortalTab(scope, ".portal-subtab", ".portal-subtab-panel", subtabButton.dataset.target);
    if (subtabButton.dataset.target && subtabButton.dataset.target.endsWith("-equipos")) {
      const panel = document.getElementById(subtabButton.dataset.target);
      cargarEquiposLazyPortal(panel?.querySelector(".portal-equipos-lazy"));
    }
    if (subtabButton.dataset.target && subtabButton.dataset.target.endsWith("-playoff")) {
      inicializarBracketPortal(document.getElementById(subtabButton.dataset.target));
    }
    return;
  }

  // Selector de jornada dentro del tab Jornadas
  const jornadaBtn = event.target.closest("[data-jornada-btn]");
  if (jornadaBtn) {
    const wrap = jornadaBtn.closest(".portal-jornadas-wrap");
    if (!wrap) return;
    const targetIdx = Number(jornadaBtn.dataset.jornadaBtn);
    wrap.querySelectorAll("[data-jornada-btn]").forEach((btn) => {
      const activo = Number(btn.dataset.jornadaBtn) === targetIdx;
      btn.classList.toggle("active", activo);
      btn.setAttribute("aria-selected", activo ? "true" : "false");
    });
    wrap.querySelectorAll("[data-jornada-card]").forEach((card) => {
      const activo = Number(card.dataset.jornadaCard) === targetIdx;
      card.hidden = !activo;
      card.classList.toggle("portal-jornada-activa", activo);
    });
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const contexto = leerContextoPortalDesdeUrl();
  portalContextoActual = contexto;
  guardarContextoPortalCompartible(contexto);

  const tieneLandingOrganizador = !!(contexto.organizadorId || contexto.organizadorSlug);
  // Marca sincrona: evita el "flash" de las secciones de marketing propias de LT&C
  // (planes, deportes que gestionamos, streaming, app, etc.) antes de que resuelva el fetch.
  if (tieneLandingOrganizador) {
    document.body.classList.add("ltc-landing-mode");
    const resultadosGridPre = document.getElementById("portal-resultados-recientes-grid");
    const resultadosSectionPre = document.getElementById("portal-resultados-recientes");
    if (resultadosGridPre && resultadosSectionPre) {
      resultadosGridPre.innerHTML = renderSkeletonResultadosRecientes(3);
      resultadosSectionPre.style.display = "";
    }
  }
  const cargarLandingDelContexto = () =>
    contexto.organizadorSlug
      ? cargarLandingOrganizadorPorSlug(contexto.organizadorSlug)
      : cargarLandingOrganizador(contexto.organizadorId);

  if (ES_PORTAL_PAGE) {
    const cargarListado = async () => {
      if (tieneLandingOrganizador) {
        const landing = await cargarLandingDelContexto();
        return landing;
      }
      await portalCargarCampeonatos(null, { mostrarProximos: false });
      return null;
    };

    try {
      const landing = tieneLandingOrganizador ? await cargarListado() : null;
      if (!tieneLandingOrganizador && !contexto.campeonatoId) {
        await portalCargarCampeonatos(null, { mostrarProximos: false });
      }
      if (contexto.campeonatoId) {
        if (landing && Array.isArray(landing?.campeonatos) && landing.campeonatos.length) {
          const permitido = landing.campeonatos.some((item) => Number(item.id) === Number(contexto.campeonatoId));
          if (!permitido) {
            renderErrorPortal("El campeonato solicitado no esta disponible en esta landing.");
            return;
          }
        }
        await portalVerCampeonato(contexto.campeonatoId, {
          eventoId: contexto.eventoId,
          detalleCompartible: true,
          cargarAuspiciantes: true,
        });
      }
    } catch (error) {
      console.error(error);
      renderErrorPortal(error.message || "No se pudo cargar el portal publico.");
    }
    return;
  }

  await cargarContenidoPortalPublico();
  await cargarGaleriaPublica();
  initFormularioContactoPublico();

  if (tieneLandingOrganizador) {
    try {
      const landing = await cargarLandingDelContexto();
      if (contexto.campeonatoId) {
        const lista = Array.isArray(landing?.campeonatos) ? landing.campeonatos : [];
        const permitido = lista.some((c) => Number(c.id) === Number(contexto.campeonatoId));
        if (permitido) {
          portalVerCampeonato(contexto.campeonatoId, { eventoId: contexto.eventoId });
        }
      }
      return;
    } catch (error) {
      console.error(error);
      renderErrorPortal(error.message || "No se pudo cargar la landing del organizador.");
      return;
    }
  }

  await cargarNoticiasPublicasPortal();
  await portalCargarCampeonatos();
  cargarPartidosEnVivoPortal(null);
  await cargarClientesPortal();
  if (contexto.campeonatoId) {
    portalVerCampeonato(contexto.campeonatoId, { eventoId: contexto.eventoId });
  }
});

async function cargarClientesPortal() {
  const cont = document.getElementById("ltc-clientes-grid");
  if (!cont) return;
  try {
    const data = await fetch(`${API}/public/campeonatos`).then((r) => r.json());
    const campeonatos = Array.isArray(data.campeonatos) ? data.campeonatos : [];

    // Agrupar por organizador único (preferimos id; el nombre es el fallback histórico)
    const mapaOrg = new Map();
    for (const c of campeonatos) {
      const nombre = String(c.organizador || "").trim();
      const orgId = Number.parseInt(c.organizador_id, 10) || null;
      const clave = orgId ? `id:${orgId}` : nombre ? `n:${nombre.toLowerCase()}` : null;
      if (!clave || !nombre) continue;
      if (!mapaOrg.has(clave)) {
        mapaOrg.set(clave, {
          nombre,
          logo: c.organizador_logo_url || null,
          organizadorId: orgId,
          landingSlug: c.landing_slug || null,
          landingHabilitada: c.landing_habilitada === true,
          total: 0,
        });
      }
      const reg = mapaOrg.get(clave);
      reg.total += 1;
      if (!reg.logo && c.organizador_logo_url) reg.logo = c.organizador_logo_url;
      if (!reg.landingSlug && c.landing_slug) reg.landingSlug = c.landing_slug;
      if (c.landing_habilitada === true) reg.landingHabilitada = true;
    }

    const lista = [...mapaOrg.values()].sort((a, b) => b.total - a.total);

    if (!lista.length) {
      cont.innerHTML = '<p class="empty-msg">Próximamente.</p>';
      return;
    }

    const hrefLanding = (org) => {
      if (!org.landingHabilitada) return null;
      if (org.landingSlug) return `/liga/${encodeURIComponent(org.landingSlug)}`;
      if (org.organizadorId) return `index.html?organizador=${org.organizadorId}`;
      return null;
    };

    cont.innerHTML = lista
      .map((org) => {
        const href = hrefLanding(org);
        const logoUrl = normalizarMediaPortal(org.logo);
        const interior = `
          ${
            logoUrl
              ? `<img src="${escPortal(logoUrl)}" alt="${escPortal(org.nombre)}" class="ltc-cliente-logo" loading="lazy"
                   onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='';" />
                 <div class="ltc-cliente-avatar" style="display:none;"><i class="fas fa-users"></i></div>`
              : `<div class="ltc-cliente-avatar"><i class="fas fa-users"></i></div>`
          }
          <p class="ltc-cliente-nombre">${escPortal(org.nombre)}</p>
          <span class="ltc-cliente-torneos">${org.total} torneo${org.total !== 1 ? "s" : ""}</span>
          ${href ? '<span class="ltc-cliente-landing-hint">Ver landing <i class="fas fa-arrow-right"></i></span>' : ""}`;
        return href
          ? `<a class="ltc-cliente-card ltc-cliente-card-link" href="${escPortal(href)}">${interior}</a>`
          : `<div class="ltc-cliente-card">${interior}</div>`;
      })
      .join("");
  } catch (err) {
    console.error("Error cargando clientes:", err);
    if (cont) cont.innerHTML = "";
  }
}
