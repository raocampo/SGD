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
      hasta: "2026-12-27T00:00:00-05:00",
      icono: "fa-gift",
      chip: "¡Feliz Navidad!",
      eyebrow: "Felices fiestas",
      titulo: "¡Feliz Navidad de parte de LT&C!",
      texto:
        "Gracias a los equipos, organizadores, árbitros, auspiciantes e hinchas que viven el deporte con nosotros. Que esta Navidad les traiga salud, unión y alegría en familia.",
    },
    {
      id: "fin-de-anio",
      desde: "2026-12-27T00:00:00-05:00",
      hasta: "2027-01-01T00:00:00-05:00",
      icono: "fa-champagne-glasses",
      chip: "¡Rumbo al 2027!",
      eyebrow: "Próspero Año Nuevo",
      titulo: "Gracias por jugar el 2026 con nosotros",
      texto:
        "Cerramos el año agradecidos con cada equipo, organizador, árbitro, auspiciante e hincha. Les deseamos un 2027 lleno de salud, metas cumplidas y buen deporte.",
    },
    {
      id: "anio-nuevo",
      desde: "2027-01-01T00:00:00-05:00",
      hasta: "2027-01-07T00:00:00-05:00",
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
  }

  // Se decora solo con el CSS listo, para no mostrar elementos sin estilo.
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "css/temporada.css";
  css.onload = decorar;
  document.head.appendChild(css);
})();
