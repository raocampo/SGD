// Decoración TEMPORAL de la portada LT&C (Navidad 2026 / Año Nuevo 2027).
//
// - Se activa y se apaga sola según FASES (hora de Ecuador, UTC-5). Fuera de
//   esas fechas no agrega nada ni descarga el CSS.
// - Solo portada LT&C: las landings de organizadores conservan su marca.
// - Vista previa: index.html?temporada=navidad | fin-de-anio | anio-nuevo | off
// - Para retirarla: borrar este archivo, css/temporada.css y su <script> en index.html.
(function () {
  const FASES = [
    {
      id: "navidad",
      desde: "2026-12-01T00:00:00-05:00",
      hasta: "2026-12-28T00:00:00-05:00",
      icono: "fa-gift",
      chip: "¡Feliz Navidad!",
      eyebrow: "Felices fiestas",
      titulo: "¡Feliz Navidad de parte de LT&C!",
      texto:
        "Gracias a los equipos, organizadores, árbitros, auspiciantes e hinchas que viven el deporte con nosotros. Que esta Navidad les traiga salud, unión y alegría en familia.",
    },
    {
      id: "fin-de-anio",
      desde: "2026-12-28T00:00:00-05:00",
      hasta: "2027-01-01T00:00:00-05:00",
      icono: "fa-champagne-glasses",
      chip: "¡Feliz Año 2027!",
      eyebrow: "Gracias por jugar el 2026 con nosotros",
      titulo: "¡Les deseamos un feliz año 2027!",
      texto:
        "Cerramos el año agradecidos con cada equipo, organizador, árbitro, auspiciante e hincha. Que el 2027 llegue lleno de salud, metas cumplidas y buen deporte.",
    },
    {
      id: "anio-nuevo",
      desde: "2027-01-01T00:00:00-05:00",
      hasta: "2027-01-04T00:00:00-05:00",
      icono: "fa-champagne-glasses",
      chip: "¡Feliz Año Nuevo 2027!",
      eyebrow: "Bienvenido 2027",
      titulo: "¡Feliz Año Nuevo 2027!",
      texto:
        "Empieza una nueva temporada. Que este año venga con salud, compañerismo y muchos goles y canastas para celebrar juntos.",
    },
  ];

  const params = new URLSearchParams(window.location.search);
  if (/^\/liga\//i.test(window.location.pathname) || params.has("organizador")) return;

  const forzada = params.get("temporada");
  const ahora = Date.now();
  const fase = forzada
    ? FASES.find((f) => f.id === forzada)
    : FASES.find((f) => ahora >= Date.parse(f.desde) && ahora < Date.parse(f.hasta));
  if (!fase) return;

  // "ltc-home-only" las oculta si portal.js activa el modo landing de organizador.
  function crear(etiqueta, clase, html = "") {
    const el = document.createElement(etiqueta);
    el.className = `${clase} ltc-home-only`;
    el.innerHTML = html;
    return el;
  }

  const GORRO_NAVIDAD = `<svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M8 40C10 18 24 5 38 6c11 1 18 11 19 24l-7 2c-1-6-4-10-8-11 6 6 9 12 9 19z" fill="#d7263d"/>
    <path d="M42 21c6 6 9 12 9 19h-9c1-7 1-13 0-19z" fill="#a4182c"/>
    <rect x="3" y="37" width="52" height="12" rx="6" fill="#fff"/>
    <circle cx="54" cy="32" r="6.5" fill="#fff"/>
  </svg>`;
  const GORRO_FIESTA = `<svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M31 8 50 46H12z" fill="#ffd166"/>
    <path d="m25.5 19 13.5 5 4 8-22-7zM18 34l29 6 3 6h-8l-27-6z" fill="#7d1128"/>
    <rect x="9" y="43" width="44" height="6" rx="3" fill="#fff6db"/>
    <circle cx="31" cy="8" r="6" fill="#fff6db"/>
  </svg>`;

  function ponerGorro(contenedor) {
    contenedor.classList.add("ltc-temporada-logo");
    contenedor.appendChild(
      crear("span", "ltc-temporada-gorro", fase.id === "navidad" ? GORRO_NAVIDAD : GORRO_FIESTA)
    );
  }

  // Pop-up de saludo: una vez al día por fase (en vista previa, siempre).
  function mostrarPopup() {
    if (document.body.classList.contains("ltc-landing-mode")) return;
    const clave = "ltc-temporada-popup";
    const valor = `${fase.id}:${new Date().toDateString()}`;
    try {
      if (!forzada && localStorage.getItem(clave) === valor) return;
      localStorage.setItem(clave, valor);
    } catch (_) {}

    const popup = crear(
      "dialog",
      "ltc-temporada-popup",
      `<button type="button" class="ltc-temporada-cerrar" aria-label="Cerrar saludo">
        <i class="fas fa-xmark" aria-hidden="true"></i>
      </button>
      <div class="ltc-temporada-popup-logo">
        <img src="assets/ltc/home/ltc-logo-dark-horizontal-crop.jpeg" alt="LT&amp;C Loja Torneo &amp; Competencias" />
      </div>
      <p class="ltc-home-eyebrow">${fase.eyebrow}</p>
      <h2 id="ltc-temporada-popup-titulo">${fase.titulo.replace("&", "&amp;")}</h2>
      <p>${fase.texto}</p>
      <a class="ltc-home-btn ltc-home-btn-lime" href="#contacto">
        <i class="fas fa-calendar-plus" aria-hidden="true"></i>
        Planifica tu torneo 2027
      </a>`
    );
    popup.setAttribute("aria-labelledby", "ltc-temporada-popup-titulo");
    ponerGorro(popup.querySelector(".ltc-temporada-popup-logo"));
    // Cierra con la X, el botón o un clic fuera; Escape ya lo maneja <dialog>.
    popup.addEventListener("click", (event) => {
      if (event.target === popup || event.target.closest("button, a")) popup.close();
    });
    document.body.appendChild(popup);
    popup.showModal();

    // Si portal.js pasa a modo organizador, no dejar la página bloqueada por el modal.
    const observador = new MutationObserver(() => {
      if (document.body.classList.contains("ltc-landing-mode")) popup.close();
    });
    observador.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    popup.addEventListener("close", () => {
      observador.disconnect();
      popup.remove();
    });
  }

  function decorar() {
    const header = document.querySelector(".ltc-site-header");
    const hero = document.querySelector(".ltc-home-hero");
    const heroCopy = document.querySelector(".ltc-home-hero-copy");
    const resumen = document.querySelector(".ltc-home-live-strip");
    if (!header || !hero || !heroCopy || !resumen) return;

    document.body.classList.add("ltc-temporada", `ltc-temporada-${fase.id}`);

    const luces = crear("div", "ltc-temporada-luces");
    luces.setAttribute("aria-hidden", "true");
    header.prepend(luces);

    const marca = header.querySelector(".ltc-home-brand-link");
    if (marca) ponerGorro(marca);

    const particulas = crear(
      "div",
      "ltc-temporada-particulas",
      Array.from({ length: 36 }, () => {
        const azar = (min, max) => (min + Math.random() * (max - min)).toFixed(2);
        return `<i style="left:${azar(0, 100)}%;--tam:${azar(4, 10)}px;--dur:${azar(9, 18)}s;--ini:-${azar(0, 18)}s;--deriva:${azar(-40, 40)}px;--reposo:${azar(5, 85)}%"></i>`;
      }).join("")
    );
    particulas.setAttribute("aria-hidden", "true");
    hero.querySelector(".ltc-home-hero-shade").after(particulas);

    heroCopy.prepend(
      crear("p", "ltc-temporada-chip", `<i class="fas ${fase.icono}" aria-hidden="true"></i> ${fase.chip}`)
    );

    const saludo = crear(
      "section",
      "ltc-temporada-saludo",
      `<div class="container">
        <div class="ltc-temporada-tarjeta">
          <i class="fas ${fase.icono} ltc-temporada-icono" aria-hidden="true"></i>
          <div>
            <p class="ltc-home-eyebrow">${fase.eyebrow}</p>
            <h2>${fase.titulo.replace("&", "&amp;")}</h2>
            <p>${fase.texto}</p>
          </div>
          <a class="ltc-home-btn ltc-home-btn-lime" href="#contacto">
            <i class="fas fa-calendar-plus" aria-hidden="true"></i>
            Planifica tu torneo 2027
          </a>
        </div>
      </div>`
    );
    saludo.setAttribute("aria-label", "Saludo de temporada");
    resumen.after(saludo);

    setTimeout(mostrarPopup, 900);
  }

  // Se decora solo con el CSS listo, para no mostrar elementos sin estilo.
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "css/temporada.css";
  css.onload = decorar;
  document.head.appendChild(css);
})();
