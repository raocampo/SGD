# Cotejo SGD: revisión técnica y plan PRO

## Resultado de implementación T1–T12 y cierre del PR (verificado 29-dic-2026)

Implementadas en `fix/seguridad-fase0-fase1`, con doce commits, uno por tarea, y pruebas `node:test`. [PR #1](https://github.com/raocampo/SGD/pull/1) **cerrado y fusionado a `main`** el 28-dic-2026 a las 13:37:24 de Ecuador, merge `04c591f`. CI de la entrega y del merge aprobado. No se verificaron despliegue ni migraciones en este cierre. La revisión original que sigue se conserva como antecedente; sus estados pendientes de T1–T10 se sustituyen por este resultado.

| Tarea | Resultado |
| --- | --- |
| T1 | Lista blanca y propiedad en canchas; alta con dueño efectivo; migración 084. Legacy sin dueño solo para administrador. |
| T2 | Lista blanca de categorías; auditoría y protección adicional de Grupo/Partido. Claves desconocidas: 400 sin SQL. |
| T3 | Helper JWT compartido; validación al arrancar en producción; fallback advertido en desarrollo. |
| T4 | Diagnósticos con autenticación y rol administrador; fuera de anuncios públicos. |
| T5 | CORS explícito en producción, compartido con Socket.io y su handshake WebSocket. |
| T6 | express-rate-limit en cinco rutas de autenticación; Helmet/CSP y configuración explícita de proxy. |
| T7 | Comprobantes excluidos del estático; descarga autenticada por ID, propiedad/equipo y botón Ver con Bearer. |
| T8 | Sin teléfono/email en consulta y respuesta de ficha pública; frontend público ajustado. |
| T9 | Once copias retiradas tras búsqueda de referencias; regresión de imports/scripts activos. |
| T10 | npm test funcional y CI por push/PR con npm ci, pruebas, guards y regresión de jornadas. |
| T11 | Login exitoso no consume el límite; otras rutas siguen contando éxitos y fallos, con instancias propias. Pruebas de IPs independientes con TRUST_PROXY=1. |
| T12 | Checklist de variables de Railway, pruebas posteriores al deploy y cambios visibles para el cliente; valor local TRUST_PROXY=0 conservado en el ejemplo. |

Verificación final local del 28-dic tras T11–T12: `npm --prefix backend test`: **66 aprobadas, 1 omitida, 0 fallos**; guards **49/49**; jornadas/logos **PASS**. La entrega previa T1–T10 comprobó `npm ci` y el arranque real del servidor con `/salud` **200**, deteniéndolo antes de la limpieza programada. No se inspeccionaron ni editaron `.env`, ni se ejecutó `prestart` o migraciones. La suite no se repitió en el cierre documental del 29-dic.

Adaptación de T10: `node --test tests/` falla con `MODULE_NOT_FOUND` en Node 24.14.1 de este Windows. Se usa `node --test tests/*.test.js`, probado y compatible con Windows/Linux.

Entrega y configuración: [Guía de seguridad y despliegue](SEGURIDAD_FASE0_FASE1.md). Pendiente confirmar en producción la migración 084, `NODE_ENV`, `JWT_SECRET`, `CORS_ORIGINS` y `TRUST_PROXY=1`, además de la prueba con OBS real. [CI del merge aprobado](https://github.com/raocampo/SGD/actions/runs/52359838362). La integración PostgreSQL optativa no se ejecutó. El audit del 28-dic registró 16 avisos restantes (1 crítico); su actualización requiere un bloque separado. Las tareas del dueño y Fases 2–3 siguen fuera de alcance.

---

Revisión del repositorio `gestionDeportiva` (rama `main`, commit `76a117a`, 28-dic-2026).
Documento vivo: https://claude.ai/artifact/Kv7RH8nsVnLnHzkFvgtL6S

La revisión es estática: se leyó la estructura, la configuración y el código clave, sin ejecutar el sistema ni sus pruebas. Las líneas citadas corresponden al commit indicado.

---

## Instrucciones para el agente de desarrollo

**Alcance de esta tarea:** solo la Fase 0 y la Fase 1 (tareas T1 a T10). Las funciones nuevas de la Fase 2 y la Fase 3 quedan fuera de esta tarea.

**Reglas:**

- Trabaja en una rama nueva, por ejemplo `fix/seguridad-fase0`, nunca directo en `main`.
- Haz un commit por tarea, con un mensaje que cite el número de tarea (por ejemplo, `fix(seguridad): T1 lista blanca en canchas`).
- No leas, muestres ni modifiques los archivos `.env`. Si una tarea requiere una variable de entorno nueva, documéntala en `.env.example` y en `docs/`.
- No cambies el comportamiento visible para el usuario más allá de lo que pide cada tarea.
- Cada corrección debe llevar una prueba con `node:test` en `backend/tests/`.
- Registra los cambios en `docs/BITACORA_AVANCES.md`, como hace el proyecto.
- Al terminar, entrega un resumen con lo hecho, lo que no se pudo hacer y cómo se probó.

### Fase 0: urgente

**T1. Inyección SQL en la edición de canchas (crítica)**

- Archivo: `backend/controllers/canchaController.js`, función `actualizarCancha` (bucle en la línea 51).
- Problema: arma el `UPDATE` con `campos.push(\`${k} = $${i}\`)` usando las claves de `req.body` sin filtrar. El registro público (`/register-public`) permite crear organizadores, así que cualquiera puede explotarlo.
- Problema adicional: ni la edición ni el borrado verifican que la cancha pertenezca al organizador.
- Corrección:
  - Agrega una lista blanca de columnas editables e ignora o rechaza las demás con 400.
  - Verifica la propiedad del registro, siguiendo el patrón que ya usan otros controladores del proyecto. El administrador queda exento.
- Prueba: una clave como `"nombre = 'x', id"` o `"x; DROP TABLE"` debe dar 400 y no llegar al SQL. Un organizador no debe poder editar ni borrar canchas ajenas.

**T2. Mismo patrón en la edición de categorías y eventos (crítica)**

- Archivo: `backend/controllers/eventoController.js`, bucle `Object.entries(req.body)` cerca de la línea 877.
- Problema: las claves que el bucle no trata en forma especial terminan en `campos.push(\`${k} = $${i}\`)`.
- Corrección:
  - Usa una lista blanca de columnas, igual que `models/Campeonato.js` (`actualizar`, línea 295, con el Set `allowed`).
  - Busca en todo `backend/` otros `Object.entries(req.body)` o `${k} =` que armen SQL y aplica la misma corrección.
- Prueba: equivalente a la de T1.

**T3. Secreto JWT por defecto (alta)**

- Archivos:
  - `backend/middleware/authMiddleware.js:6`
  - `backend/services/socketService.js:21`
  - `backend/scripts/qaFacturacionFlow.js:8`
  - `backend/scripts/smokeRoleMatrixDb.js:9`
- Problema: si falta `JWT_SECRET`, el sistema usa `"sgd-dev-secret-change-me"`, y con eso cualquiera puede firmar un token de administrador.
- Corrección:
  - Centraliza el secreto en un único helper.
  - En producción (`NODE_ENV=production`), el servidor no debe arrancar si falta `JWT_SECRET` o si mide menos de 32 caracteres.
  - En desarrollo puede seguir con un valor local, mostrando una advertencia en consola.
  - `socketService` debe usar el mismo helper.

**T4. Endpoints de diagnóstico públicos (media)**

- Archivo: `backend/server.js`.
- Problema: `GET /testDb` (línea 186) y `GET /tablas` (línea 203) responden sin autenticación: muestran la versión de PostgreSQL y la lista de tablas.
- Corrección: elimínalos, o exige `requireAuth` y el rol `administrador`. Actualiza también la lista de rutas de la línea 142 y los `console.log` del arranque.

**T5. CORS abierto por defecto (media)**

- Archivos: `backend/server.js:15` (`CORS_ORIGINS || "*"`) y `backend/services/socketService.js:50` (`origin: "*"`).
- Corrección:
  - Sin `CORS_ORIGINS` en producción, no aceptar ningún origen externo y avisar en el log.
  - Socket.io debe usar la misma lista.
  - Documenta los dominios esperados en `.env.example`: el frontend de Vercel, `cotejosgd.com` y `app.cotejosgd.com`.

### Fase 1: blindaje

**T6. Límite de intentos y cabeceras de seguridad (alta)**

- Agrega `express-rate-limit` a login, `register-public`, recuperación y reseteo de contraseña. Sugerencia: 10 intentos cada 15 minutos por IP en login.
- Agrega `helmet` con una CSP compatible con el frontend actual. Revisa que el overlay de OBS, el WebRTC y los recursos de terceros que ya usa el proyecto sigan funcionando.

**T7. Comprobantes de pago públicos (media)**

- Archivos: `backend/config/multerComprobantes.js` y `backend/server.js` (`express.static` de `/uploads`, línea 42).
- Problema: `uploads/comprobantes` se sirve sin autenticación.
- Corrección: excluye `comprobantes` del estático público y sírvelos solo por una ruta autenticada que verifique que el usuario es el organizador dueño, el dirigente del equipo o el administrador.

**T8. Datos personales en el portal público (media)**

- Archivo: `backend/services/publicPortalService.js:897-898`.
- Problema: la ficha pública del equipo incluye `telefono` y `email`.
- Corrección: quita esos campos de la respuesta pública y revisa que el frontend del portal no dependa de ellos.

**T9. Limpieza (baja)**

- Borra del repositorio estas 11 copias antiguas, después de comprobar con `grep` que nada las importa:
  - `backend/controllers/eventoController1502.js`
  - `backend/controllers/grupoControllerAnt.js`
  - `backend/controllers/grupoControllerAnt1002.js`
  - `backend/models/GrupoAnt.js`
  - `backend/models/GrupoAnt1002.js`
  - `backend/routes/grupoRoutesAnt1002.js`
  - `backend/routes/partidoRoutesAnt.js`
  - `backend/serverAnt.js`
  - `frontend/js/api1502.js`
  - `frontend/js/apiAnt150217.js`
  - `frontend/js/eventosAnt1502.js`

**T10. Pruebas automáticas y CI (baja)**

- En `backend/package.json`, cambia `"test"` (hoy `echo ... && exit 1`) por `node --test tests/`.
- Crea `.github/workflows/ci.yml` que instale dependencias y corra `npm test` en cada push y pull request.

### Criterio de terminado

- T1 a T10 resueltas en la rama, con pruebas, y `npm test` en verde.
- El servidor arranca en local con el `.env` existente.
- Resumen final con la lista de variables de entorno nuevas o cambiadas que hay que configurar en Railway.

**Pendiente del dueño, no del agente:**

- Borrar `stash@{0}` («respaldo previo a pull…»): ya está todo en GitHub.
- Mover el repositorio fuera de la carpeta que sincroniza MEGA.
- Cambiar contraseñas de cuentas de prueba.

---

## Resumen ejecutivo

El sistema ya cubre casi toda la promesa de Cotejo y funciona en producción con un cliente real, pero tiene dos fallos de seguridad críticos que deben resolverse antes de venderlo a más ligas. El código local ya está al día con GitHub desde el pull del 28 de diciembre.

Hoy tiene:

- unas 130.000 líneas de código;
- 83 migraciones de base de datos;
- módulos de campeonatos, planillas, tablas, eliminatorias, finanzas, transmisiones con OBS y portal público.

Para ser un producto SaaS profesional le faltan seguridad, orden técnico, baloncesto y la experiencia de venta por suscripción.

**Las 5 prioridades:**

1. **Cerrar la inyección SQL** en la edición de canchas y de categorías.
2. **Respaldar el trabajo en Git.** Resuelto con el pull del 28-dic; falta sacar el repositorio de MEGA.
3. **Blindar la API:** secreto JWT obligatorio, límite de intentos de login, CORS cerrado y sin endpoints de diagnóstico públicos.
4. **Ordenar el código:** pruebas automáticas en cada cambio, borrar copias antiguas y dividir los archivos de más de 4.000 líneas.
5. **Completar el producto Cotejo:** baloncesto, app del vocal sin conexión, marcador público en tiempo real y alta de clientes por suscripción.

## Lo que hay hoy

| Capa | Tecnología | Tamaño y estado |
| --- | --- | --- |
| Backend | Node.js, Express 5, `pg`, Socket.io, JWT, Multer, Sharp, Nodemailer | 26 controladores, 21 modelos, 25 servicios |
| Frontend | HTML, CSS y JavaScript sin framework | 45 páginas; `planilla.js` tiene 7.115 líneas y `style.css` 11.033 |
| Base de datos | PostgreSQL | 83 migraciones que corren al arrancar (`prestart`) |
| Despliegue | Railway (backend y base), Vercel (frontend) | `render.yaml` quedó de un despliegue anterior |
| Pruebas | `node:test` y scripts de humo y QA | 7 archivos de prueba y 15 scripts; se corren a mano, sin CI |

## Hallazgos

Para cada hallazgo, la ubicación y la corrección están en la tarea indicada (sección «Instrucciones para el agente de desarrollo»).

| # | Severidad | Hallazgo | Tarea | Estado |
| --- | --- | --- | --- | --- |
| 1 | Crítica | Inyección SQL por nombre de campo en canchas, y sin verificación del dueño | T1 | Pendiente |
| 2 | Crítica | El mismo patrón en la edición de categorías | T2 | Pendiente |
| 3 | Alta | Trabajo sin respaldo en Git | Dueño | Resuelto (pull 28-dic); falta salir de MEGA |
| 4 | Alta | Secreto JWT por defecto | T3 | Pendiente |
| 5 | Alta | Sin límite de intentos ni cabeceras de seguridad | T6 | Pendiente |
| 6 | Media | `/testDb` y `/tablas` públicos | T4 | Pendiente |
| 7 | Media | Comprobantes de pago públicos | T7 | Pendiente |
| 8 | Media | Teléfono y email de equipos en la API pública | T8 | Pendiente |
| 9 | Media | CORS abierto por defecto, incluido Socket.io | T5 | Pendiente |
| 10 | Media | Tokens en `localStorage` y 576 usos de `innerHTML` frente a 386 escapes (riesgo XSS) | Posterior: CSP y auditoría | Pendiente |
| 11 | Baja | 11 copias antiguas «Ant» en el repositorio | T9 | Pendiente |
| 12 | Baja | Archivos gigantes: `planilla.js`, `Partido.js`, `Eliminatoria.js` | Fase 2 | Pendiente |
| 13 | Baja | `npm test` falla a propósito y no hay CI | T10 | Pendiente |
| 14 | Baja | Logs, túneles y `temp/` locales sincronizados por MEGA | Dueño | Pendiente |

**Lo que está bien:**

- Los secretos y los respaldos no están en Git.
- Las contraseñas usan bcrypt.
- La mayoría de las consultas están parametrizadas.
- Los archivos subidos se filtran por tipo y tamaño.
- Hay auditoría de planillas y tablas.
- Las transmisiones verifican al dueño y autentican el socket.

## Funciones a agregar (Fase 2 y Fase 3, fuera de esta tarea)

| Función | Qué hay hoy | Qué falta |
| --- | --- | --- |
| Baloncesto | Tipos de campeonato (migración 078, `sportsConfig.js`); planilla móvil parcial | Planilla por cuartos, puntos de 1, 2 y 3, faltas personales y de equipo, prórroga, tabla sin empates |
| Marcador público en vivo | Socket.io solo alimenta el overlay de OBS | Sala pública por partido que emita cada gol o punto al portal |
| App del vocal | API `/api/mobile/v1` y proyecto `gestionDeportivaAppMovil` | Modo sin conexión con sincronización, firma de capitanes |
| Alta de clientes (SaaS) | Registro público, planes y límites | Prueba gratuita, pago en línea de la suscripción, asistente de primer torneo |
| Marca Cotejo | Marca LTC y SGD | Identidad Cotejo; `cotejosgd.com`, `app.cotejosgd.com`, `envivo.cotejosgd.com` |
| Notificaciones | Correo de recuperación | Avisos por WhatsApp o correo |
| Estadísticas | Goleadores, tarjetas, fair play | Estadísticas por jugador, exportables |
| Operación | Respaldos manuales | Respaldos diarios automáticos, monitoreo de errores, entorno de pruebas |

## Hoja de ruta

Cada fase empieza solo cuando la anterior cumple su condición de paso.

1. **Fase 0, urgente:** T1 a T5, salir de MEGA y borrar el stash viejo. Pasa cuando no quede ningún fallo crítico abierto.
2. **Fase 1, blindaje:** T6 a T10, más respaldos diarios y monitoreo de errores. Pasa cuando CI esté en verde y un respaldo se haya restaurado con éxito.
3. **Fase 2, producto Cotejo:** marca Cotejo y subdominios, marcador público en tiempo real, baloncesto completo, y dividir `planilla.js` y `Partido.js`. Pasa cuando una liga piloto use Cotejo de punta a punta.
4. **Fase 3, SaaS:** app del vocal sin conexión, prueba gratuita y pago de suscripción, avisos por WhatsApp, estadísticas por jugador y entorno de pruebas separado.

## Decisiones pendientes del dueño

- ¿El sistema se renombra a Cotejo para todos los clientes, o LTC sigue como marca propia de un cliente?
- ¿La app del vocal será nativa o una PWA?
- ¿Qué pasarela de pago se usará para cobrar la suscripción?
- ¿Qué precios y límites tendrá cada plan?
