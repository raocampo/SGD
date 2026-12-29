## 2026-12-29 - Seguridad T1–T12 integrada; PR #1 cerrado

- [PR #1](https://github.com/raocampo/SGD/pull/1) confirmado cerrado y fusionado a `main`: `04c591f`, 28-dic-2026 a las 13:37:24 de Ecuador. CI de la entrega y del merge aprobado. Doce commits, uno por tarea; T11 evita consumir límite con logins exitosos y T12 consolida la checklist productiva.
- Verificación final del 28-dic: **66 pruebas aprobadas / 1 omitida / 0 fallos**, guards **49/49** y jornadas/logos **PASS**. La integración PostgreSQL optativa quedó omitida; no se repitió la suite en este cierre exclusivamente documental.
- No hay fusión pendiente del bloque. Siguen por confirmar despliegue, migración 084, variables de Railway y QA web/móvil/Socket.io/overlay/comprobantes; detalle en [guía de seguridad](SEGURIDAD_FASE0_FASE1.md) y [pendientes actuales](PENDIENTES_ACTUALES.md). No se modificaron servicios ni datos de producción.

## 2026-12-28 - Estado vigente y siguientes pasos al cierre de esa fecha

- Repositorio actualizado con `git pull --ff-only` hasta `c79992f`; 90 archivos locales previos verificados idénticos al remoto y conservados en respaldo stash. Documentación de continuidad actualizada.
- Portada: decoración temporal implementada, con fase de fin de año del 28 al 31-dic, Año Nuevo del 1 al 3-ene y desactivación el 4-ene (hora de Ecuador). Pendiente confirmar visualmente en producción; copyright dinámico permanente.
- Eliminatorias: fixture personalizado, etiqueta visible independiente y programación por ronda implementados. Siguen pendientes la confirmación del despliegue, migraciones 082/083 y QA integral con una categoría de prueba.
- Pruebas locales del 28-dic: backend **44 PASS / 1 omitida / 0 fallos**, guards **49/49 PASS**, regresión de publicación/logos **PASS** y sintaxis estacional **OK**. Sin acceso a BD ni producción; no acreditan despliegue ni QA visual.
- Lista vigente: [Pendientes actuales](PENDIENTES_ACTUALES.md). Las entradas inferiores conservan el estado histórico de su fecha: Banco de Loja fue corregido el 04-dic, seguridad de transmisiones implementada el 20-nov y TURN descartado.

## 2026-12-13 - Estado de eliminatorias al cierre de esa fecha

- **Fixture personalizado**. El organizador elige números, cupos y fuentes por ronda. El mapa guardado se usa en la proyección y al generar una llave.
- **Numeración visible**. Se puede corregir la etiqueta de cada partido con un número libre en la misma ronda. Los enlaces de avance siguen asociados al mismo partido. Esta es la operación vigente desde `6b114ba`.
- **Verificación**. 44 pruebas aprobadas y una integración con PostgreSQL omitida. Pendientes el despliegue, las migraciones 082 y 083 en Railway y la validación integral en una categoría. [Punto de continuidad](BITACORA_AVANCES.md#2026-12-13---punto-de-continuidad-de-eliminatorias)

## 2026-12-11 - Eliminatorias y fixture Interempresarial

- **Programación**. Implementados el agendamiento individual y el agendamiento por ronda para cruces con equipos confirmados. El asistente valida la franja diaria y conserva los horarios completos por defecto.
- **Llave**. Implementado el fixture oficial de 24 equipos de la Liga Interempresarial, con proyección, gráfico exportable, mejores perdedores y tercer puesto opcional.
- **Numeración**. Implementado el intercambio P1…Pn de cruces pendientes en una misma ronda. Los cupos de avance siguen al nuevo número y cada partido conserva su programación y planilla.
- **Publicación y validación**. Cambios en `main` hasta `6c8f702`. Suite local con 41 pruebas aprobadas y una integración con PostgreSQL omitida. Pendientes la confirmación del despliegue y de la migración 082 en Railway y la prueba integral en una categoría. [Detalle del cierre](BITACORA_AVANCES.md#2026-12-11---cierre-del-trabajo-de-eliminatorias)

## 2026-12-04 - Cierre del día

- Publicado y desplegado hasta `8085a82` (migración 081 aplicada en producción): pagos como cargo bloqueados, «A favor» en el Resumen por Equipo, arbitraje del presente en walkover, tarjetas técnicas y mora en la planilla.
- Pendientes: correcciones de datos del usuario (Bimbo técnicas, moras como arbitraje de CONSTRUGRID/FORED/MEGA SANTIAGO) y decidir el walkover en otros campeonatos. Lista completa en el cierre del 04-dic de la bitácora.

## 2026-12-04 (parte 2) - Saldos a favor, walkover, tarjetas técnicas y mora

- Resumen por Equipo muestra «A favor» por rubro. Planilla con «Multa no presentación (mora)» y «Amarillas/Rojas técnicas». En walkover el presente paga arbitraje (todos los campeonatos). Migración 081 con 12 cargos faltantes de la Liga InterEmpresarial. Pendientes del usuario en el cierre del 04-dic de la bitácora.

## 2026-12-04 - Finanzas: pagos registrados como cargo

- Banco de Loja pagó y se registraron tres «cargos» (recibos 000014–000016) que subieron la deuda en $224. El código ahora rechaza cargo + concepto «pago» y cargos nuevos «pagado», el formulario no trae tipo por defecto y avisa el saldo antes/después, «Registrar pago» en cargos con saldo, y un cargo imprime «Comprobante de Cargo». La app móvil, al marcar pagado un cargo, crea su abono.
- Pendiente del usuario: corregir los tres movimientos en producción (pasos en la entrada del 04-dic sobre Banco de Loja).

## 2026-11-24 - Cierre del día

- Publicado hasta `40d2dd5`: Transmisiones rediseñada con Reabrir, Panel de Director con pestañas, anuncios con imágenes y videos (migración 080) y control de videos locales vía OBS WebSocket.
- Pendientes: probar todo el módulo de transmisiones en producción (OBS real); URL de producción vencida. Lista completa en la primera entrada de la bitácora.

## 2026-11-24 (parte 4) - Videos locales vía OBS

- El Panel de Director controla los videos e imágenes que están en la computadora que transmite, como fuentes de OBS y vía OBS WebSocket, sin subirlos. Convive con los anuncios subidos al sistema.

## 2026-11-24 (parte 3) - Anuncios en las transmisiones

- Publicidad pagada con imágenes y videos/reels por campeonato o por partido, con vigencia, gestionada desde el Panel de Director y reproducida en el overlay (esquina y entretiempo). Migración `080`.

## 2026-11-24 (parte 2) - Panel de Director rediseñado

- Panel de Director con pestañas, estado real de la transmisión, envío automático al overlay y vista previa en vivo.

## 2026-11-24 - Transmisiones rediseñada

- Página de Transmisiones con tarjetas, filtros, selector de partido y acción «Reabrir»; Panel de Director siempre accesible salvo en canceladas.

## 2026-11-23 - Cierre del día

- Publicado hasta `080b613`: postales por grupo con marcas de clasificación, llave proyectada, manual de transmisiones, partidos en vivo en la portada y Finanzas por categoría.
- Pendientes: corregir en producción el movimiento de CORPORACIÓN PROAUTO si aparece «No es su categoría»; URL de producción vencida. Lista completa en la primera entrada de la bitácora.

## 2026-11-23 (parte 4) - Finanzas por categoría

- Los movimientos manuales y el resumen por equipo respetan la categoría del equipo (validación, filtro en el formulario y aviso «No es su categoría»).

## 2026-11-23 (parte 3) - Manual de transmisiones y partidos en vivo

- Manual interactivo de transmisiones dentro del sistema (`ayuda-transmisiones.html`).
- La portada y la landing de cada organizador muestran los partidos en vivo y los próximos directos, con un botón por plataforma.

## 2026-11-23 (parte 2) - Postales: estado de clasificación

- Las postales de posiciones distinguen clasificados, fuera de clasificación y eliminados según la configuración de la categoría, con leyenda. Llave proyectada y postales por grupo confirmadas en producción.

## 2026-11-23 - Postales por grupo y llave proyectada

- Postales de posiciones: una por grupo con su letra, título y auspiciantes (imagen por grupo, PDF con una página por grupo).
- Playoff: llave proyectada (configuración guardada + posiciones actuales) visible y publicable antes de generarla; no guarda nada (transacción descartada).

## 2026-11-20 - Cierre del día

- Publicado hasta `7f6136a`: sanciones cronológicas (confirmadas en producción), novedades por equipo en la planilla y seguridad de transmisiones.
- Pendientes: URL de producción vencida (pedir la nueva para revisar en solo lectura la Liga InterEmpresarial y los partidos pasados sin cerrar); decisiones sobre esos partidos. Lista completa en la primera entrada de la bitácora.

## 2026-11-20 - Seguridad de transmisiones

- Transmisiones y overlay restringidos al organizador dueño del campeonato; sin reenvío de overlay por socket sin autenticación; broadcaster WebRTC con token. Sanciones cronológicas confirmadas en producción.

## 2026-11-20 - Sanciones cronológicas y novedades en la planilla

- Las suspensiones se cumplen por fecha de juego, no por jornada; la planilla de un partido por jugar coincide con el Reporte de Sanciones y la tarjeta del equipo.
- La planilla muestra por equipo los sancionados y el saldo al día del partido (inscripción, arbitraje, multas), también en la impresión y el PDF. Sin migración.

## 2026-11-12 - Cierre del día

- Publicado hasta `5526f6d`: inscripción y premios por categoría en Finanzas, con «Equipos» = inscritos y un aviso de cargos a equipos no inscritos.
- Pendientes: revisar en producción el caso de la Liga InterEmpresarial y los pendientes del 09-nov; decisión sobre la seguridad del overlay. Lista completa en la primera entrada de la bitácora.

## 2026-11-12 - Finanzas: inscripción y premios por categoría

- Nuevo cuadro por categoría en el Resumen Ejecutivo: esperado, cobrado, pendiente, premios, utilidad y proyectada; también en el reporte impreso. Endpoint `GET /api/finanzas/inscripcion-por-categoria`. Totales iguales a la fila «Inscripción» de Utilidad por Rubro. Sin migración.
- Pendiente: revisarlo en producción con un campeonato real de varias categorías y premios cargados.

## 2026-11-09 - Cierre del día y pendientes

- Publicado hasta `b768e8a`: co-organizador (confirmado en producción), auditoría por persona, correcciones de planilla/modales/portal del jugador, Nuevo Campeonato por secciones, alta de básquetbol, paneles de transmisión reparados, transmisión multiplataforma y publicidad en el overlay. Migraciones 077–079, que se aplican solas.
- Pendientes: verificar en producción (despliegue, básquet, transmisión real con overlay y publicidad), decisión sobre la seguridad del overlay, partidos pasados sin planilla y código de pertenencia. Lista completa en la primera entrada de la bitácora.

## 2026-11-09 - Transmisión multiplataforma y publicidad

- Una transmisión registra varios enlaces (YouTube, Facebook, TikTok…); el portal muestra un botón por plataforma. Migración `079`.
- Overlay de OBS a lienzo completo: marcador, auspiciantes rotando en la esquina y pantalla de entretiempo con publicidad, controlados desde el Panel de Director (período «Entretiempo»).
- Verificado entre dominios con datos de prueba eliminados. Pendiente: prueba real en producción. Propuesto: cerrar el reenvío de estado sin autenticación por socket y validar la propiedad de la transmisión en las rutas del overlay.

## 2026-11-09 - Transmisiones con OBS/Prism; paneles reparados

- TURN descartado por costo: se transmite con OBS/Prism Live a YouTube/Facebook y se registra el enlace en el partido. Guía en el Panel de Director.
- Corregido: Director, Broadcast, Viewer y Overlay leían la sesión de claves obsoletas y llamaban a la API en el dominio del frontend; en producción no funcionaban. Verificado entre dominios con transmisión de prueba (marcador en vivo en el overlay).
- Pendiente: una transmisión real en producción con el overlay.

## 2026-11-09 - Nuevo Campeonato por secciones y alta de básquetbol corregida

- «Nuevo Campeonato» organizado en 5 secciones con botones fijos (verificado en celular y escritorio).
- Corregido: crear campeonatos de básquetbol fallaba con 500 por `tipo_futbol VARCHAR(10)`/CHECK de fútbol. Migración `078` y ajuste automático en el modelo; altas reales de básquet y fútbol probadas.
- Cerrados: co-organizador (funciona en producción), Excel de Induloja, «80 FC» (no es duplicado: dos categorías del mismo club). SRI en pausa: se usa AELA ERP.
- Abiertos: servidor TURN (pendiente de elegir proveedor), código de pertenencia (en espera), SMTP en Hobby, decisiones de partidos pasados sin planilla y validaciones restantes de la lista A.

## 2026-11-09 - Pendientes de código cerrados

- Planilla en solo lectura desde el inicio para dirigente/técnico.
- Modales de Facturación, Playoff y Transmisión usables en celular: cabecera y pie fijos, y cierre por encima de la barra superior. Facturación no se podía cerrar en celular porque la barra tapaba su botón.
- Bienvenida del jugador sin mención financiera.
- Auditoría por persona del co-organizador, vía contexto de petición (sin migración).
- Verificado con pruebas automáticas y en navegador headless (celular y escritorio). Los pendientes que quedan dependen de producción, decisiones del usuario o insumos externos; ver bitácora del 09-nov.

## 2026-11-09 - Usuarios: co-organizador de una organización existente

- Implementado: el administrador puede crear otro acceso de organizador para una organización existente (`usuarios.organizacion_titular_id`, migración `077`). El acceso opera la misma organización (campeonatos, equipos, finanzas, landing y plan) con usuario y contraseña propios; cada cuenta se bloquea por separado.
- Resolución centralizada en el middleware de auth (`UsuarioAuth.resolverIdentidadEfectiva`); sin cambios en los filtros por `creador_usuario_id`. Excluido de conteos del dashboard, de la landing, del catálogo de primer ingreso y protegido en la limpieza de inactivos.
- Verificado: QA de modelo 15/15, flujo de auth real con BD local, asociación 12/12, móvil 22/22 y guards 49/49. QA visual local en navegador OK (alta desde el formulario, listado e ingreso del socio). Publicado `eb062be`/`282eb99`; frontend de producción con el selector comprobado.
- Pendientes: confirmar el despliegue del backend en Railway (si no, el alta crearía una organización nueva vacía), crear el acceso real del socio y validar su ingreso. Opcional: auditoría por persona (`actor_usuario_id`). Guía de uso en `docs/GUIA_OPERATIVA_CLIENTE_LT_C.md`.
- Limitación: la auditoría de acciones operativas sigue registrando el id del titular (login y cambio de clave sí registran la cuenta real).

## 2026-10-23 - Equipos: error de lectura y numeración

- Causa del 500 de campeonato 22 confirmada en API: la lectura renumeraba y violaba `idx_equipos_numero_campeonato` al compactar un hueco. Categoría 36 «ABIERTA VARONES» mantiene 23 inscritos; campeonato con 37 creados y 171 jugadores. El organizador está activo.
- Implementado listado sin renumerar, renumeración sin colisiones y alta/edición/baja atómicas, con bloqueo de campeonatos para concurrencia/traslados y rollback completo. Inicialización de números nulos conserva los existentes. Índice único conservado, sin migración ni reparación manual productiva.
- Numeración **12/12 PASS** en PostgreSQL local aislado, asociación **12/12 PASS**, sintaxis y diff correctos. Respaldo previo cifrado de IDs/números e inscritos.
- Publicado `e7d5e9b`; Railway `838e4e58-1fa2-4ae0-bb31-b933e291f159` **SUCCESS**, salud 200. Listado **200/37** y categoría **200/23** con administrador/organizador; demás consultas de esa carga **200**. Comparación READ ONLY: IDs/campeonatos/números de 213 equipos y 23 inscripciones conservados, 910 partidos. Conteo de jugadores varió de 3.627 a 3.630 durante la sesión, sin escrituras de QA. Sin QA visual del navegador.
- Verificación de pertenencia por código continúa en espera; asociación directa sin cambios.

## 2026-10-22 - Impresión de planillas según planteles reales

- Implementado para vista previa oficial/resumen, PDF con/sin observaciones e impresión: número de filas = mayor plantel inscrito del partido, independiente de cupo/deporte. 20/15 -> 20 filas, cinco vacías solo en el menor; 15/15 -> 15 sin relleno. Sin mínimos ni recorte fijo a 30.
- XLSX ajusta las filas de la hoja del partido y reubica el pie; lista auxiliar del local con sus inscritos reales. La plantilla base y los límites de inscripción se conservan; sin backend, migraciones ni escrituras productivas.
- Pruebas **15/15**, guards **49/49**, 7 PDF renderizados/revisados y 6 XLSX reabiertos con datos sintéticos. Una página sin observaciones y dos con observaciones en los casos probados; sin impresión física ni QA en Excel de escritorio. Publicado `6351301`: `js/planilla.js` en producción, HTTP 200 y contenido igual al local; backend salud 200, sin nuevo build por estos archivos.

## 2026-10-22 - Fallo documental de build y Watch Paths

- El intento documental `e11ae716-9407-4a87-ac43-30156553c4f0` falló antes del despliegue; registros sin causa detallada. La versión funcional `003956f` permanece disponible y verificada (salud 200, 23 inscritos sin nombres repetidos, frontend actualizado).
- Watch Paths del backend aplicados a código, base de datos y archivos de construcción/configuración; commits solo documentales/frontend ya no deben disparar builds del backend. Comprobadas lectura posterior y coincidencia de patrones. Sin cambios de credenciales, datos deportivos ni aplicación.
- Reintento único `21fce9f8-1340-4576-a75b-698060e37888`, mismo commit `3578a8e`, **SUCCESS**, único activo. Salud 200; catálogo autenticado 200 con 23 inscritos sin nombres repetidos; sin token 401; frontend vigente y Watch Paths conservados. Recuperado sin cambios de código/credenciales/datos. La pertenencia por código sigue pospuesta por el usuario.

## 2026-10-22 - Asociación: categoría y equipos inscritos

- Corregida la lista del primer ingreso: Organización -> Campeonato -> Evento/Categoría -> Equipo. Solo ofrece equipos inscritos mediante `evento_equipos`; IDs repetidos se deduplican y homónimos distintos conservan identidad. Cambiar selección limpia las dependientes. Backend valida la categoría recibida.
- Causa confirmada en producción sin escrituras: campeonato 22 con 36 creados, categoría 36 «ABIERTA VARONES» con 23 inscritos y 23 nombres únicos. Los registros sin inscripción ya no se ofrecen. No se elimina ni fusiona información, no hay migración.
- **Verificación de pertenencia pospuesta por el usuario:** registro y asociación directa siguen vigentes; pendiente diseñar generación de código al registrarse. Sin aprobación de solicitudes, comprobación telefónica ni OTP en este cambio.
- Backend **12/12**, asociación DOM **13/13**, Usuarios y Roles DOM **14/14**, guards **49/49**. Consulta real en `READ ONLY` confirma los 23 equipos y rechazo de equipo sin categoría/categoría incorrecta. Publicado código `003956f`, Railway `f21f6b91-c6d6-4031-8ecb-c43f705439f3` **SUCCESS**: API autenticada devuelve los 23 inscritos sin nombres repetidos; frontend actualizado, salud 200 y catálogo sin token 401. QA visual y carga real de jugadores pendientes.

## 2026-10-22 - Backend desplegado y credenciales rotadas

- `sgd-ltc` Hobby aceptó despliegues reales: `077a9b8d` y `98c75b86`, ambos **SUCCESS**, fuente `e3b5ed3` con asociación `b28f702`. Salud 200. Sin cambio de plan ni migraciones nuevas.
- Catálogo autenticado probado con un dirigente sin equipo: **200, 4 organizadores, 7 campeonatos, 212 equipos**; sin token, 401. Frontend publicado incluye la selección dependiente. Resuelta la ausencia del endpoint en producción; falta QA visual y selección/carga real del usuario.
- JWT nuevo activo y firma antigua rechazada. PostgreSQL: contraseña real y variables sincronizadas, conexión nueva correcta y antigua rechazada con **28P01**. SMTP válido incluido en el despliegue. `.env.local` contiene los valores vigentes; anteriores solo en respaldos locales cifrados. No contiene campos de secretos `_NEXT` pendientes.
- **19 refresh tokens revocados** (16 + 3), 0 vigentes al cierre, sin enlaces de recuperación pendientes. Conteos conservados: 38 usuarios, 212 equipos, 3.594 jugadores, 910 partidos. Sin cambios de contraseñas de usuarios ni datos deportivos.
- Rotación de secretos conocidos de SGD completada, con alcance explícito y revisión de registros parcial. **Correo sigue pendiente:** Hobby bloquea SMTP saliente; requiere API HTTPS o plan compatible. No se enviaron correos ni se contrató servicio/cambió el plan.
- Continuidad y evidencia: `docs/INCIDENTE_RAILWAY_2026-10-21.md` y `docs/MEMORIA_PROYECTO.md`. No quedan tareas automáticas de rotación. Los demás pendientes funcionales conservan su alcance.

## 2026-10-21 - Incidente Railway: contención parcial

- `.env.local` raíz normalizado, con ACL restringida y exclusión de Git. Respaldos de configuración y evidencia cifrados DPAPI en `database/backups/`.
- Revocados 16 refresh tokens, comprobados 0 vigentes. JWT nuevo guardado y configurado en Railway, pero **sin activar en el proceso actual**: despliegue rechazado por `Paused temporarily`. PostgreSQL nuevo preparado, sin cambiar aún la contraseña de la base ni las variables del servicio. Gmail rotado y configurado en Railway, pendiente de recoger por el proceso activo.
- Backend activo `e3af70d`, salud 200 y BD disponible. Endpoint de asociación de `b28f702` todavía 404; el modal seguirá fallando hasta desplegarlo.
- Plan Hobby confirmado: no admite SMTP saliente. Hay timeouts de correo y errores de archivo frontend en los registros revisados; esa muestra parcial no permite descartar intrusión.
- Prioridad: cerrar rotación PostgreSQL/JWT y verificar rechazo de credenciales anteriores cuando Railway permita desplegar; activar la nueva configuración SMTP, resolver la entrega de correos y confirmar el catálogo/asociación real. Evidencia y procedimiento en `docs/INCIDENTE_RAILWAY_2026-10-21.md`. No se cambiaron contraseñas de usuarios ni datos deportivos.
- Cierre de Gmail en proveedor/configuración: contraseña nueva autenticada por TLS y anterior rechazada (`EAUTH/535`), sin mensajes enviados. `SMTP_PASS` actualizado en Railway y lectura posterior verificada; en `.env.local` quedó el valor válido en `SMTP_PASS` y se retiró `SMTP_PASS_NEXT`. La copia local anterior solo queda en respaldo cifrado. El despliegue sigue rechazado por la pausa de Railway; SMTP del proceso activo y entrega de correos aún pendientes. El rechazo inicial se resolvió al generar la clave en la cuenta correcta y guardar el archivo raíz.

## 2026-10-21 - Asociación de equipo al primer ingreso

- Corregido el ciclo de permisos que dejaba vacío el selector de campeonatos para una cuenta nueva de dirigente/técnico/jugador. El primer ingreso usa un catálogo autenticado mínimo independiente de `/api/campeonatos`; las lecturas operativas siguen acotadas a equipos asociados.
- Selección dependiente Organizador -> Campeonato -> Equipo en un diálogo, con vacíos y reintento explícitos. El servidor valida la relación antes de asignar y la sesión se actualiza; recarga para consultar e inscribir jugadores del equipo propio.
- Endpoint nuevo `GET /api/auth/mi-equipo/opciones`; `POST /api/auth/mi-equipo` compatible con el cuerpo anterior de solo `equipo_id`. Sin migración. Última migración del repositorio: `076_partidos_arbitro_suplente.sql`, incorporada el 20-oct para la app móvil.
- Verificación: **11/11 pruebas de servicio/HTTP PASS**, **12/12 escenarios DOM PASS** con datos simulados, guards frontend **49/49 PASS**. Incluye inscripción permitida para dirigente/técnico en el equipo propio y rechazada en otro; sin cuentas/jugadores reales de prueba.
- Pendiente: confirmar en producción el catálogo, la asociación real y la carga de jugadores con una cuenta nueva; QA visual en móvil/escritorio. Browser sin navegadores disponibles en esta sesión. Memoria y bitácora actualizadas.

## 2026-10-16 - Usuarios y Roles: filtro de equipos por campeonato

- Organizador: el formulario ahora muestra Campeonato para crear dirigentes/técnicos; Equipo se habilita después y solo muestra los equipos del campeonato elegido. Administrador conserva Organización -> Campeonato -> Equipo para técnico/dirigente/jugador, incluida la precarga al editar.
- Cambio de campeonato u organización limpia el equipo anterior. Recargar conserva selecciones válidas y elimina las obsoletas; estados vacíos y errores de carga explícitos. Validación de correspondencia equipo/campeonato antes del guardado.
- Cambios acotados a `frontend/usuarios.html` y `frontend/js/usuarios.js`; se reutilizan `/api/campeonatos` y `/api/equipos` con sus permisos actuales. Sin backend ni migraciones.
- Validación: **14/14 escenarios DOM PASS** con datos simulados, guards frontend **49/49 PASS**, regresión de jornadas/logos **PASS**, sintaxis y diff OK. QA visual y guardado real en producción pendientes; Browser sin navegadores disponibles.
- Memoria y bitácora actualizadas. Los demás pendientes del consolidado del 14-oct permanecen vigentes.

## 2026-10-15 - Continuidad verificada en Windows

- `main` actualizada mediante `git pull --ff-only` de `e9e8aa4` a `20f37d9`; los cambios locales previos coincidían íntegramente con los nueve archivos incorporados del remoto. Sin migraciones nuevas; última disponible: `075_recrear_partido_mega_construgrid.sql`.
- La prevención de ocultar jornadas al guardar (`e9bcbdd`) y los logos resueltos desde el backend (`20f37d9`) ya están publicados en `origin/main`. Confirmación visual del despliegue pendiente; esta sesión no consultó producción.
- Validación local actual: regresión `qaPublicacionJornadas.js` **PASS**, incluidos logos con dominios separados; guards de frontend **49/49 PASS**. No se verificaron BD, flujos E2E ni UI visual.
- Continúa vigente la lista A-D del consolidado del 14-oct. Candidatos de código aún pendientes: modo lectura de planilla al iniciar, modales de Facturación/Playoff/Transmisión en celular y bienvenida de jugador sin mención financiera. Revisados contra el código; no implementados en esta sesión.
- Para retomar: `docs/MEMORIA_PROYECTO.md` y primera entrada de `docs/BITACORA_AVANCES.md`. La advertencia de BD local del respaldo del 10-oct corresponde al equipo Fedora; la antigüedad de la BD de este Windows no se comprobó.
- Alcance de esta sesión: sincronización y documentación de continuidad. Las secciones históricas inferiores se conservan como referencia; no describen por sí solas el estado vigente.

## 2026-10-14 - Estado para continuar (resultados de jornada y datos de Liga InterEmpresarial)

### Estado actualizado
- Proyecto sincronizado con `origin/main` (`e9e8aa4`). Producción se
  redespliega sola desde `main`. Sin migraciones nuevas (última: `075`).
- Desde el 11-oct (detalle en `docs/BITACORA_AVANCES.md`, entradas 13 y
  14-oct):
  1. **Póster "Jornada / Resultados"** (`jornadasplantilla.html`)
     muestra el marcador real y prioriza la última jornada jugada; botón
     visible en la pestaña principal de `partidos.html`.
  2. **"Resultados de la jornada" en la landing**: una sola función en
     `publicPortalService` (antes SQL duplicado con `LIMIT 8`); toma la
     última fecha con resultado de cada grupo y una ventana de 3 días.
  3. **Regenerar fixture (preservar jugados)**: los partidos nuevos
     arrancan después de la fecha más reciente ya programada.
  4. **Datos de producción** (Liga InterEmpresarial, con respaldo): 2
     fechas corruptas corregidas y jornadas renumeradas por grupo según
     la fecha real.

### Verificación realizada (según las entradas de la oficina)
- Funciones de resultados probadas contra campeonatos reales de
  producción; renumeración aplicada en una transacción tras vista
  previa, con conteos de partidos y resultados idénticos antes/después.
- `smokeFrontendRoleGuards.js` 49/49.
- Revisión de solo lectura en producción el 14-oct desde Fedora (ver
  bitácora): lo abierto del 13-oct quedó resuelto.

### Pendientes para retomar

**A. Por confirmar en producción (los hace el usuario; no bloquean código)**
1. Landing de Liga InterEmpresarial: que "Resultados de la jornada"
   muestre los 12 resultados del fin de semana 02/03-oct, y que el botón
   "Jornada / Resultados" se encuentre en Partidos sin cambiar de
   pestaña (14-oct).
2. Con la nueva numeración por grupo de Liga InterEmpresarial: revisar
   el póster "Jornada / Resultados" y el selector de jornada en
   `partidos.html` (14-oct).
3. Editar una categoría y **guardar de verdad** (cambiar "Modo de
   sustitución" y comprobar que se ocultan los límites). Abrir en
   celular Nuevo Campeonato / Equipo / Jugador (11-oct).
4. Abrir una vez los modales de transmisión, pago de plan, pago
   pendiente (login) y plan/estado de organizador (`admin.html`); deben
   cerrar con su botón (11-oct).
5. Del 10-oct: importar el Excel de Induloja (2 hojas); aviso de deuda
   como dirigente/técnico y jugador sin Finanzas; Tablas/Partidos/
   Playoff como organizador; planilla en solo lectura con un dirigente.
6. Del 01/02-oct: vínculo de jugador por cédula al registrarse.

**B. Datos que requieren decisión del usuario**
1. **Partidos con fecha pasada que siguen "programados" y sin planilla**
   (consulta en producción del 14-oct): Interjorgas Financiero 7,
   CAMPEONATO BARRIAL 1, Copa Ciudad de Loja 1, Torneo Interinst. de
   Fútsala 1. O se jugaron y falta cargar la planilla, o se
   suspendieron/aplazaron y conviene cambiarles el estado. Interjorgas es
   de Liliana Herrera.
2. **Jornadas fuera de orden cronológico en otros organizadores**
   (eventos 16 y 18 Copa Velocity Máster, 19 Campeonato Barrial, 30
   Torneo Interinst. de Fútsala): no se tocaron por ser de otros
   organizadores. Decidir si se ofrece la misma renumeración por grupo
   (con respaldo previo, como se hizo con el evento 34).
3. Equipo duplicado "80 FC" en Copa Ciudad de Loja (`equipos.id` 81 y
   54): decidir cuál conservar.

**C. Código sin bloqueo (candidatos para la próxima sesión)**
1. Formularios: revisar los modales de Facturación (`.modal-box`),
   Playoff (`.modal-overlay`) y Transmisión (CSS propio) para que también
   tengan botones fijos y se vean bien en celular; evaluar pasar "Nuevo
   Campeonato" (el más largo) a secciones.
2. `planilla.html` en solo lectura: aplicar el modo lectura desde el
   inicio, no solo al pulsar "Cargar Planilla".
3. Importación de jugadores: decidir si se soportan los 2 formatos
   libres que no se leen (Municipio de Loja, Servientrega).
4. `portal-tecnico.html`: texto de bienvenida menciona "estado
   financiero" también para el jugador. Cosmético.
5. Ejecutar `npm run smoke:matrix` y `npm run smoke:roles` (requieren
   usuarios QA sembrados).
6. Reporte ejecutivo financiero por periodos; desempates avanzados;
   formatos de playoff no potencia de 2; QA responsive con datos reales.
7. Actualizar la tabla "Resumen por Módulo" de
   `docs/ESTADO_IMPLEMENTACION_SGD.md` (sigue con fecha 2026-05-28).

**D. Bloqueados por insumos externos**
1. Datos reales de LT&C (RUC, razón social) en Facturación.
2. Facturación Fase 4 (SRI electrónico): certificado digital.
3. Activación automática de pago: credenciales PayPhone / PayPal.
4. TURN para WebRTC: elegir proveedor; antes, prueba real de
   transmisiones en producción.
5. App móvil: `npm run e2e:mobile-flow` con credenciales reales y
   congelar el contrato con el cliente mobile.

**Entorno**: la BD local del equipo Fedora es el respaldo del 10-oct
(sin la renumeración de jornadas, las 2 fechas corregidas ni los equipos
nuevos de Liga InterEmpresarial). Refrescarla desde producción antes de
probar algo de ese campeonato.

---

## 2026-10-11 - Estado para continuar (experiencia de formularios)

### Estado actualizado
- Proyecto sincronizado con `origin/main`; último commit de código
  `96d571c`. Producción se redespliega sola desde `main`. Sin
  migraciones nuevas (última: `075`). Los cambios del día son solo de
  frontend (`style.css`, `core.js`, `eventos.js` y la eliminación del
  cierre por clic fuera en 7 archivos más).
- Trabajo cerrado el 2026-10-11 (detalle en `docs/BITACORA_AVANCES.md`):
  1. **Diálogos de formulario**: scroll en el cuerpo con cabecera y
     botones fijos; antes "Editar categoría" (24 campos) no dejaba
     llegar a Guardar. Ancho `lg` real, X para cerrar, y el error de
     validación lleva al campo y lo resalta.
  2. **Clic fuera**: ningún modal con formulario se cierra así. Las
     vistas de consulta y los avisos lo conservan.
  3. **Modales antiguos** (campeonato, equipo, jugador, inscripción en
     planilla): título, X y barra de botones fijos; ya no quedan bajo la
     barra superior en celular.
  4. **Editar categoría**: 6 secciones y campos dependientes que se
     ocultan cuando no aplican (igual que el formulario de crear).

### Verificación realizada
- Navegador real (Brave headless) contra backend y BD locales, en
  escritorio y celular: Editar categoría 19/19, modales antiguos 24/24,
  campos dependientes 11/11 (con el guardado interceptado: la BD no se
  modificó), flujo real de Nuevo Campeonato y Nuevo Equipo.
- `npm --prefix backend run smoke:frontend` -> `49/49 PASS`.
- No ejecutado: un guardado real desde el diálogo nuevo; abrir en
  pantalla los modales de transmisión, pago de plan, pago pendiente y
  administración de organizadores; `smoke:matrix` y `smoke:roles`.

### Pendientes para retomar

**A. Por confirmar en producción (los hace el usuario; no bloquean código)**
1. Editar categoría: abrir, comprobar scroll y botones fijos, cambiar
   "Modo de sustitución" a "Entra y sale" (desaparecen los límites) y
   **guardar de verdad** una categoría. El guardado real desde el diálogo
   nuevo es lo único de hoy que no se ejecutó contra un servidor.
2. Abrir en celular Nuevo Campeonato / Nuevo Equipo / Nuevo Jugador:
   título, X y botones a la vista, y que un clic fuera no los cierre.
3. Abrir una vez los modales a los que solo se les quitó el cierre por
   clic fuera y no se vieron en pantalla: transmisión, pago de plan
   (`planes.html`), cuenta con pago pendiente (login) y plan/estado de
   organizador (`admin.html`). Deben cerrar con su botón.
4. Del 10-oct, aún sin confirmar: importar el Excel de Induloja (2
   hojas) en Jugadores; aviso de deuda como dirigente/técnico y jugador
   sin Finanzas; Tablas/Partidos/Playoff como organizador; planilla en
   solo lectura con un dirigente real.
5. Del 01/02-oct: los 5 equipos nuevos + "Regenerar (preservar
   jugados)"; partido MEGA SANTIAGO vs CONSTRUGRID (migración `075`);
   vínculo de jugador por cédula al registrarse.

**B. Código sin bloqueo (candidatos para la próxima sesión)**
1. Formularios, siguiente paso: los modales de Facturación
   (`.modal-box`), Playoff (`.modal-overlay`) y Transmisión tienen su
   propio CSS; revisar que también tengan botones fijos y se vean bien
   en celular. Evaluar pasar "Nuevo Campeonato" (el más largo, ~1900px
   de alto) a secciones como Editar categoría.
2. `planilla.html` en solo lectura: aplicar el modo lectura desde el
   inicio, no solo al pulsar "Cargar Planilla".
3. Importación de jugadores: decidir si se soportan los 2 formatos
   libres que no se leen (Municipio de Loja, Servientrega).
4. `portal-tecnico.html`: el texto de bienvenida menciona "estado
   financiero" también para el jugador. Cosmético.
5. Ejecutar `npm run smoke:matrix` y `npm run smoke:roles` (requieren
   los usuarios QA sembrados).
6. Reporte ejecutivo financiero por periodos; desempates avanzados;
   formatos de playoff no potencia de 2; QA responsive con datos reales.
7. Actualizar la tabla "Resumen por Módulo" de
   `docs/ESTADO_IMPLEMENTACION_SGD.md` (sigue con fecha 2026-05-28).

**C. Bloqueados por decisión o insumos externos**
1. Equipo duplicado "80 FC" en Copa Ciudad de Loja (`equipos.id` 81 y
   54): decidir cuál conservar.
2. Datos reales de LT&C (RUC, razón social) en Facturación.
3. Facturación Fase 4 (SRI electrónico): certificado digital.
4. Activación automática de pago: credenciales PayPhone / PayPal.
5. TURN para WebRTC: elegir proveedor; antes, prueba real de
   transmisiones en producción.
6. App móvil: `npm run e2e:mobile-flow` con credenciales reales y
   congelar el contrato con el cliente mobile.

---

## 2026-10-10 - Estado para continuar (permisos por rol, importación multi-hoja, finanzas por rol)

### Estado actualizado
- Proyecto sincronizado con `origin/main`. Producción (Railway backend +
  Vercel frontend) se redespliega sola desde `main`. Sin migraciones
  nuevas; la última es `075_recrear_partido_mega_construgrid.sql`.
- Trabajo cerrado el 2026-10-10 (detalle en `docs/BITACORA_AVANCES.md`,
  entradas "2026-10-10"):
  1. **Permisos**: `tablaController` valida propiedad del campeonato
     también para organizador; `GET /api/eliminatorias/evento/:id` exige
     sesión y scoping; el selector de planilla en solo lectura filtra
     cruces de playoff por equipo. Con esto la auditoría de scoping
     iniciada el 29-sep queda sin pendientes conocidos.
  2. **Importar Jugadores** (`jugadores.html`): lee todas las hojas del
     Excel, deduce masculino/femenino por nombre de hoja y de
     categoría/equipo, y pregunta qué hoja importar cuando no hay una
     única coincidencia. Tolera títulos sobre la tabla.
  3. **Finanzas por rol**: el aviso de deuda al ingresar funciona y es
     solo para dirigente/técnico, nunca en páginas públicas; el rol
     jugador pierde todo acceso a finanzas (rutas web, 2 rutas móviles,
     página, enlaces y panel de Mi Equipo).
- Matriz de acceso a finanzas vigente:

| Rol | Finanzas |
|---|---|
| administrador | Todo |
| organizador | Todo lo de sus campeonatos; nada de campeonatos ajenos |
| dirigente / tecnico | Solo lectura de su equipo: Estado de Cuenta, Morosidad, Sanciones + aviso de deuda |
| jugador | Sin acceso |
| público | Sin acceso |

### Verificación realizada
- Contra BD local restaurada de producción el mismo día: pruebas HTTP
  por rol (tablas 17/17, llave 14/14, finanzas 6 rutas x 3 roles) y QA
  en navegador con sesión real (planilla solo lectura, aviso de deuda,
  finanzas por rol).
- Importación: lógica ejecutada sobre 38 archivos Excel reales.
- `npm --prefix backend run smoke:frontend` -> `49/49 PASS`.
- No ejecutado: `smoke:matrix`, `smoke:roles`, y el clic real de la
  importación multi-hoja en `jugadores.html`.

### Pendientes para retomar

**A. Por confirmar en producción (los hace el usuario; no bloquean código)**
1. Importar Jugadores con el Excel real de Induloja (2 hojas) en
   `jugadores.html`: debe abrir el diálogo "¿Qué hoja quieres importar?",
   cargar solo la hoja elegida y nombrarla en el resumen. Es lo único de
   hoy que no se probó con clic real.
2. Entrar como dirigente o técnico de un equipo con deuda: aviso
   "Adeudado hasta el momento" y banner en Mi Portal. Entrar como
   jugador: sin Finanzas en el menú y sin saldos en Mi Equipo.
3. Entrar como organizador y abrir Tablas, Partidos, Playoff y la
   plantilla de jornadas de un campeonato propio: deben cargar igual
   que antes (hoy se endurecieron permisos en tablas y en la llave).
4. Planilla en solo lectura con una cuenta de dirigente real.
5. Heredados del 01/02-oct, aún sin confirmar: agregar los 5 equipos
   nuevos a sus grupos y usar "Regenerar (preservar jugados)"; revisar
   el partido MEGA SANTIAGO vs CONSTRUGRID recreado por la migración
   `075`; vínculo automático de jugador por cédula al registrarse.

**B. Código sin bloqueo (candidatos para la próxima sesión)**
1. `planilla.html` en solo lectura: antes de pulsar "Cargar Planilla"
   los selectores Estado e Inasistencia se ven habilitados y el banner
   no aparece (no permite guardar; es solo confuso). Aplicar el modo
   lectura desde el inicio.
2. Importación de jugadores: dos formatos libres siguen sin leerse
   ("PLANILLA EMPRESARIAL ML 2026" y "SERVIENTREGA - NÓMINA
   JUGADORES") porque no tienen columnas reconocibles. Decidir si se
   agregan alias o se pide usar la plantilla.
3. `portal-tecnico.html`: el texto de bienvenida menciona "estado
   financiero" también para el jugador, que ya no lo ve. Cosmético.
4. Ejecutar `npm run smoke:matrix` y `npm run smoke:roles` (requieren
   los usuarios QA sembrados; no se corrieron hoy).
5. Reporte ejecutivo financiero comparativo por periodos; desempates
   avanzados en tablas; formatos de playoff no potencia de 2.
6. QA visual responsive (390x844, 768x1024) con datos reales.
7. Poner al día el resumen por módulo de
   `docs/ESTADO_IMPLEMENTACION_SGD.md` (la tabla sigue con fecha
   2026-05-28).

**C. Bloqueados por decisión o insumos externos**
1. Equipo duplicado "80 FC" en Copa Ciudad de Loja (`equipos.id` 81 y
   54): decidir cuál conservar antes de fusionar.
2. Datos reales de LT&C (RUC, razón social) en Facturación.
3. Facturación Fase 4 (SRI electrónico): requiere certificado digital.
4. Activación automática de pago: credenciales PayPhone / PayPal.
5. TURN para WebRTC: elegir y pagar proveedor; antes, prueba real de
   transmisiones en producción.
6. App móvil: `npm run e2e:mobile-flow` con credenciales reales y
   congelar el contrato con el cliente mobile.

---

## 2026-09-29 - Sincronizacion y estado para continuar (registro/onboarding + scoping por equipo)

### Estado actualizado
- Proyecto sincronizado con `origin/main` hasta:
  - `83cba8f docs(bitacora): registrar fixes de scoping por equipo (campeonatos, pases, finanzas, equipos)`.
- Push ya aplicado a produccion (Railway backend + Vercel frontend se redespliegan solos desde `main`). No hizo falta ninguna migracion nueva en esta ronda — la ultima migracion sigue siendo `074_jugadores_usuario_id.sql`, ya aplicada en produccion.
- **Se puede probar contra BD local** (confirmado y usado en esta sesion): `backend/.env` ya esta configurado para Postgres local (`gestionDeportiva`). Pasos: `node scripts/runMigrations.js` desde `backend/` (sin `DATABASE_URL`, toma las vars `DB_*` locales) + `npm run dev`. El frontend servido con Live Server (puerto 5500, ver `.env.example` -> `FRONTEND_URL`) o abierto por `file://` detecta solo y apunta a `http://localhost:5000/api` (`resolveApiBaseUrl()` en `frontend/js/api.js`), sin configuracion manual.
- Trabajo cerrado esta sesion:
  1. **Registro publico + onboarding** (`91cd871`): dirigente/tecnico/jugador ya no eligen plan al registrarse (antes mostraba "Plan seleccionado: Demo" sin sentido para esos roles); al primer ingreso al portal sin equipo asociado, 2 modales para elegir Campeonato -> Equipo, con vinculo automatico a la ficha de jugador por cedula cuando aplica.
  2. **4 fixes de scoping por equipo para dirigente/tecnico/jugador** (`8aeec3d`), encontrados por el usuario probando en BD local con una cuenta real de dirigente (Alejandro Ocampo, equipo "Club Deportivo Embajadores", campeonato "Otoño 2026") — no eran solo problemas de UX, sino fugas reales de datos de otros equipos/organizadores:
     - `campeonatoController`: `GET /campeonatos`/`:id` devolvia TODOS los campeonatos del sistema a estos roles (solo `organizador` estaba filtrado) -> nuevo `roleScope.obtenerCampeonatoIdsPermitidosTecnico()`.
     - `core.js` (sidebar): Facturacion, Mi Landing, Noticias, Galeria, Contenido, Contacto quedaban visibles en el menu aunque el backend ya las bloqueaba con 403.
     - `finanzas.js`: pestañas de dirigente/tecnico/jugador acotadas a Estado de Cuenta/Morosidad/Sanciones (antes Morosidad se ocultaba por error mientras las pestañas de gestion del organizador quedaban visibles sin poder usarse).
     - `paseController`/`Pase.js`: `GET /pases` y los endpoints de historial no filtraban por equipo EN ABSOLUTO para estos roles (a diferencia de Finanzas) -> nuevo filtro `equipo_ids_alguno`/`equipo_ids`; la vista tambien excluye pases anulados por defecto y muestra un estado vacio claro si el equipo nunca tuvo un pase.
     - `equipos.js`: se oculta la carga masiva de equipos (accion de organizador sobre todo el campeonato); "Alertas Operativas" (pensada para comparar varios equipos) se reemplaza, para estos roles, por el desglose real de saldo pendiente del propio equipo por rubro (Inscripcion/Arbitraje/Tarjetas y Multas).
  - Detalle linea por linea de cada fix: `docs/BITACORA_AVANCES.md`, secciones "2026-09-29 (parte 2)" y "2026-09-29 (parte 3)".

### Verificacion realizada
- `node --check` en los 10+7 archivos tocados entre ambas rondas.
- Balance de `<div>` en los HTML editados.
- `npm --prefix backend run smoke:frontend` -> `49/49 PASS`.
- Pruebas con datos reales contra BD local (usuario dirigente real, ver arriba): consultas directas confirmando que cada filtro nuevo devuelve exactamente lo esperado para su equipo/campeonato (campeonatos permitidos = `[13]`, pases de su equipo = 0 -> dispara el estado "modulo no utilizado", estado de cuenta = $100 en inscripcion, coincide con el badge de deuda que ya mostraba la UI).
- Pendiente: verificacion visual mas amplia con otros roles/pantallas — Puppeteer no puede probarlo (todo vive detras de login), sigue haciendo falta que el usuario lo pruebe el mismo.

### Pendientes para retomar (desde casa u otra sesion)
1. **Auditar el mismo patron de scoping** en modulos NO revisados todavia: `partidos.html`, `tablas.html`, `planilla.html`, `eliminatorias.html`. No hay garantia de que esten libres de la misma fuga (backend filtrando por rol en unos endpoints si y en otros no).
2. Confirmar el flujo de **Jugador con cedula** (vinculo automatico a su ficha de planilla via `jugadores.usuario_id`) — implementado en la parte 2 pero no se volvio a probar en esta ronda.
3. Resto de pendientes heredados de sesiones anteriores (equipo duplicado "80 FC", datos reales de LT&C en facturacion, Facturacion Fase 4/SRI, activacion automatica de pago PayPhone/PayPal, TURN server para WebRTC) — ver memoria `project_pending` / bitacora para el detalle de cada uno, no se tocaron esta sesion.

---

## 2026-09-07 - Sincronizacion y estado para continuar

### Estado actualizado
- Proyecto sincronizado con `origin/main` hasta:
  - `bbf242a feat: URL personalizada /liga/<slug> por cliente + tema visual real y SEO en la landing`.
- La landing publica de organizador ahora puede abrirse por ruta personalizada `/liga/<slug>`.
- `frontend/vercel.json` queda versionado para reescribir `/liga/:slug` y `/liga/:slug/` hacia `index.html`.
- El guard frontend reconoce `/liga/<slug>` como `index.html`.
- `portal.js` resuelve slug desde el path, carga la landing por endpoint publico y conserva el contexto de organizador para enlaces internos.
- `Mi Landing` permite editar slug/tema y guardar claves de configuracion visual que antes no se persistian correctamente.
- Se agrego cobertura QA al smoke frontend para verificar que `/liga/<slug>` resuelva como pagina publica.
- Produccion actual para QA y operacion: `https://ltyc.corpsimtelec.com/`.
- Se aplico el manual de marca LT&C al frontend:
  - paleta base `#313131` / `#b7e853`,
  - logo e icono oficiales desde `docs/imagenes/`,
  - favicon PNG oficial,
  - login/registro, portal publico, dashboard base, tema de landing y defaults de plantillas/posters alineados.

### Verificacion local
- Checks de sintaxis backend/frontend sobre los archivos tocados por el pull.
- Busqueda sin residuos de `Logo.jpeg`, favicon SVG directo y paleta anterior azul/dorada en HTML/CSS/JS.
- Verificacion HTTP local con servidor estatico:
  - paginas base, CSS/JS criticos y PNG oficiales responden `200 OK`.
- Activos oficiales `Logo.png` e `Icono.png` revisados visualmente en local.
- Captura visual automatizada queda pendiente porque no hubo navegador conectado en Browser runtime y Edge headless no genero archivo de screenshot.
- `git diff --check` OK.
- `npm --prefix backend run smoke:frontend` -> `49/49 PASS`.

### Pendientes inmediatos
1. Validar en produccion una URL real `https://ltyc.corpsimtelec.com/liga/<slug-real>`.
2. Validar el mismo flujo en frontend separado/Vercel, confirmando el rewrite de `frontend/vercel.json`.
3. Probar desde `organizador-portal.html` el alta/edicion de slug y tema visual.
4. Revisar SEO basico en navegador real: `title`, `description`, Open Graph y enlaces compartidos.
5. Continuar QA visual pendiente de portal publico en mobile/tablet y fichas por categoria con datos reales.
6. Completar QA visual del rebrand LT&C en navegador real para portada, portal, login/registro y dashboards.

---

## 2026-06-02 - Cierre portal publico y pendientes para continuar el 2026-06-03

### Estado actualizado
- Proyecto publicado en `origin/main` hasta:
  - `e8f62af fix: compactar cards de torneos en portada`.
  - `db45378 fix: ajustar torneos visibles en portal publico`.
- Portal publico:
  - La portada (`index.html`) muestra solo torneos `en_curso`.
  - La portada permite hasta 6 cards y conserva composicion esperada `3 arriba / 3 abajo` cuando hay suficientes torneos activos.
  - Las cards de portada quedan centradas y limitadas a `24rem` en pantallas grandes para evitar una experiencia visual demasiado ancha.
  - `torneos.html` muestra solo torneos `en_curso`, `inscripcion` y `finalizado`.
  - Se excluyen de listados publicos los estados `borrador`, `planificacion` y `suspendido`.
  - El header publico se ajusto para evitar solapamientos en anchos intermedios.

### Verificacion local
- `node --check frontend/js/portal.js`.
- Script inline de `frontend/torneos.html` validado con `new Function(...)`.
- `GET http://localhost:5000/api/public/campeonatos?include_finalizados=true` sin estados no permitidos (`NO_PERMITIDOS=0`).
- `npm --prefix backend run smoke:frontend` -> `39/39 PASS`.
- `git diff --check` OK.

### Pendientes inmediatos para el 2026-06-03
1. Revisar deploy en produccion:
   - `https://ltyc.corpsimtelec.com/index.html`,
   - `https://ltyc.corpsimtelec.com/torneos.html`.
2. Validar que la portada muestre solo `en_curso` y que `torneos.html` no muestre `borrador`, `planificacion` ni `suspendido`.
3. Validar composicion visual en escritorio grande: cards centradas, no demasiado anchas, con lectura equilibrada.
4. Validar header publico en escritorio/laptop: enlaces y botones sin encimarse.
5. Probar responsive en 1920px, 1366px, 768px y 390px.
6. Si produccion no refleja el cambio, confirmar estado del deploy y hacer recarga dura por cache del navegador.

---

## 2026-05-28 - Pull al dia y hardening de portal publico

### Estado actualizado
- `git pull` ejecutado sobre `main`; resultado `Already up to date`.
- `HEAD` local se mantiene en `3061168 docs: registrar cierre y pendientes de oficina`.
- El portal publico refuerza filtros de publicacion en perfiles de equipo/jugador, nominas y partidos: solo responde campeonatos publicos asociados a organizadores reales.
- Las fichas y nominas publicas dejan de exponer `cedidentidad`.
- Las participaciones publicas de jugador aceptan `evento_id` y ahora devuelven el calendario publicado del equipo, agregando goles/tarjetas del jugador cuando existan.
- La planilla y consultas de jugadores aseguran columnas de ascendentes en `eventos` para bases existentes.
- La lectura mobile de jugadores agrega retry ante errores transitorios PostgreSQL `40P01` y `40001`.

### Verificacion local
- `node --check` ejecutado sobre controladores, modelos, servicios backend modificados y `backend/scripts/e2eMobileTournamentFlow.js`.

### Pendiente agregado
- Validar en navegador las paginas `equipo-publico.html` y `jugador-publico.html` con `evento_id` real.
- Ejecutar QA de portal publico contra un campeonato publicado real.
- Mantener pendiente `npm run e2e:mobile-flow` con credenciales reales para cerrar el contrato app.

---

## 2026-05-27 — API mobile ampliada y sincronizacion de proyecto

### Estado actualizado
- Proyecto sincronizado con `origin/main` en `3061168`.
- El contrato backend mobile queda ampliado para que la app pueda crear campeonatos con tipo deportivo (`sportType`), colores, politica de morosidad y montos.
- La creacion/listado mobile de categorias expone configuracion avanzada: tabla acumulada, cupos, playoff, tercer puesto, limite de inscripcion, carnet, juveniles y ascendentes.
- El guardado de planilla mobile normaliza estados (`JUGADO`, `played`) e inasistencias (`both_absent`, `home`, `away`) antes de persistirlos.
- El E2E mobile se actualizo para validar el contrato ampliado durante el flujo campeonato -> categoria -> equipos -> sorteo -> fixture -> planilla -> competencia -> finanzas.

### Pendiente agregado
- Ejecutar `npm run e2e:mobile-flow` con credenciales reales (`E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`) contra base controlada.
- Confirmar con el cliente mobile los nombres definitivos de payload antes de congelar contrato para build de tiendas.

---

## 2026-05-24 — Cierre operativo para oficina

### Estado para continuar el lunes 25 de mayo de 2026
- Código actualizado y publicado en `origin/main`.
- Último commit publicado: `892a7ed feat: mostrar partidos jugados por equipo`.
- La jornada dejó cerrados y documentados cuatro frentes: cupos de Liga, QA Facturación, QA Transmisiones e historial de partidos por equipo.
- Servidor local validado en `http://localhost:5000` durante las pruebas.

### Orden recomendado para continuar
1. QA visual de la nueva función de partidos por equipo:
   - Sistema interno: `equipos.html`, clic en nombre del equipo o botón `Partidos`.
   - Portal público: `portal.html`, clic en equipo, confirmar que abre `equipo-publico.html?tab=partidos`.
2. Validación manual de Liga:
   - Guardar `Clasifican por grupo = 8`.
   - Entrar a `tablas.html`.
   - Confirmar que se conserva y se muestra `8`, no `2`.
3. Facturación Fase 3:
   - Crear o conservar documento real.
   - Emitir.
   - Descargar PDF/RIDE.
   - Confirmar bloqueo de doble documentación del mismo movimiento.
4. Transmisiones en Render:
   - Crear transmisión.
   - Abrir `broadcast.html`.
   - Abrir `viewer.html?tx=<ID>`.
   - Revisar señal, overlay y comportamiento en red real.
5. QA responsive visual con datos reales en portal público y módulos operativos.

### Referencias de commits publicados
- `892a7ed` — Historial de partidos jugados por equipo.
- `82026bc` — QA funcional de transmisiones.
- `8db250e` — QA funcional de facturación.
- `dfba290` — Cupos de clasificación persistentes para Liga.

---

## 2026-05-24 — Equipos: partidos jugados visibles por clic

### Estado actualizado
- En el sistema interno, `equipos.html` permite hacer clic en el nombre del equipo o en el botón `Partidos` para abrir el historial jugado de ese equipo.
- El historial muestra fecha, jornada, rival, local/visita, cancha, marcador y resultado.
- En el portal público, el clic sobre un equipo desde la pestaña de equipos abre `equipo-publico.html` directamente en `tab=partidos`.
- El perfil público de equipo muestra solo partidos jugados, no los programados pendientes.
- El endpoint público `GET /api/public/equipos/:equipo_id/partidos` ahora entrega `jugado`, `marcador` y resultado normalizado.

### Verificación local
- Checks de sintaxis backend/frontend OK.
- Endpoint público probado en `localhost:5000` con equipo real: devuelve partidos y marca correctamente el jugado.
- `npm run smoke` desde `backend/` → 9/9 PASS.
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS.

### Siguiente foco recomendado
1. QA visual en navegador de modal interno y perfil público de equipo.
2. Prueba end-to-end en Render de Transmisiones WebRTC.
3. QA visual en navegador de descarga PDF/RIDE desde `facturacion.html` con documento real conservado.
4. QA responsive visual con datos reales.

---

## 2026-05-24 — Transmisiones: QA funcional local automatizado

### Estado actualizado
- `PartidoTransmision` y `TransmisionOverlay` ya autoaseguran sus tablas/columnas antes de leer o escribir, cubriendo bases existentes donde las migraciones fueron registradas sin ejecutar el esquema de transmisiones.
- El endpoint privado `GET /api/transmisiones?campeonato_id=...` deja de fallar con `500` cuando falta `partido_transmisiones`; el modelo crea/migra la tabla y devuelve listado vacío o datos reales.
- El overlay público valida tokens UUID mal formados y responde `400`, evitando errores de PostgreSQL visibles como `500`.
- Queda disponible `npm run qa:transmisiones` para validar el flujo funcional local sin dejar datos QA persistidos.
- Verificación local: `npm run qa:transmisiones` PASS; posterior a la limpieza, `partido_transmisiones = 0` y `transmision_overlay_state = 0`.

### Siguiente foco recomendado
1. Prueba end-to-end en Render: `transmisiones.html -> broadcast.html -> viewer.html?tx=<ID>`.
2. Agregar TURN (Metered.ca u otro) solo si la prueba real confirma bloqueo por NAT estricto.
3. QA visual en navegador de descarga PDF/RIDE desde `facturacion.html` con un documento real conservado.
4. QA responsive visual con datos reales.

---

## 2026-05-24 — Facturación: QA funcional automatizado

### Estado actualizado
- Queda disponible `npm run qa:facturacion` para validar el flujo funcional de facturación sin dejar datos QA persistidos.
- El script crea un documento temporal, vincula un movimiento financiero libre, valida detalle, evita doble documentación, emite el documento y limpia el documento/configuración temporal.
- Verificación local: `npm run qa:facturacion` PASS; posterior a la limpieza, `documentos_facturacion = 0` y `documentos_pagos = 0`.

### Siguiente foco recomendado
1. QA visual en navegador de descarga PDF/RIDE desde `facturacion.html` con un documento real conservado.
2. Transmisiones WebRTC en Render.
3. QA responsive visual con datos reales.

---

## 2026-05-24 — Liga: cupos de clasificación persistentes

### Estado actualizado
- Las categorías en formato `Liga` ya tratan `clasificados_por_grupo` como configuración válida.
- El modal de categoría permite guardar valores como `8` y el backend deja de convertirlos a `null`.
- El módulo `tablas.html` recibe fallback coherente para Liga, por lo que no debe volver a mostrar `2` si la categoría fue guardada con otro cupo.
- Verificación local: checks de sintaxis y `npm run smoke:frontend` con 39/39 PASS.

### Siguiente foco recomendado
1. QA en navegador con categoría Liga real: guardar `Clasifican por grupo = 8` y validar `tablas.html`.
2. QA visual/funcional de Facturación Fase 3 con documento real.
3. Transmisiones WebRTC en Render.
4. QA responsive visual con datos reales.

---

## 2026-05-15 — Facturación Fase 3 PDF/RIDE descargable

### Estado actualizado
- `facturacion.html` ya permite descargar PDF desde la tabla y desde el modal de detalle.
- El PDF incluye cabecera tipo RIDE interno, emisor, receptor, contexto de campeonato/equipo, ítems, descuentos, IVA, total y movimientos financieros vinculados.
- `Facturacion.obtenerDocumento` devuelve los datos de `facturacion_config` asociados al organizador del documento, evitando depender solo de la configuración cargada en pantalla.

### Siguiente foco recomendado
1. QA visual/funcional con datos reales: documento creado desde Finanzas, emisión, descarga PDF y bloqueo de doble documentación.
2. Facturación Fase 4: SRI electrónico cuando el cliente entregue certificado digital.
3. Transmisiones WebRTC en Render.
4. QA responsive visual con datos reales.

---

## 2026-05-15 — Facturación Fase 2 integrada con Finanzas

### Estado actualizado
- La integración entre estado de cuenta financiero y facturación quedó implementada:
  - `finanzas.html` permite seleccionar movimientos no documentados y emitir un documento.
  - `facturacion.html` abre el modal prellenado desde Finanzas.
  - `documentos_pagos` conserva trazabilidad entre documento y movimiento financiero.
  - Finanzas muestra badge/metadata de movimientos ya documentados.
- Se agregó migración formal `069_facturacion_documentos_pagos.sql`.

### Verificación
- Checks de sintaxis backend/frontend OK.
- `npm run smoke:frontend` → 39/39 PASS.

### Siguiente foco recomendado
1. QA funcional en Render/local con movimientos reales.
2. Facturación Fase 3: PDF/RIDE profesional descargable.
3. Transmisiones WebRTC en Render.
4. QA responsive visual con datos reales.

---

## 2026-05-11 — Cierre operativo: planilla PDF validada y próximos pendientes

### Estado cerrado
- Planillaje PDF:
  - sin observaciones: ajustado para 1 página,
  - con observaciones: ajustado para 2 páginas,
  - máximo 30 filas por equipo,
  - compactación estable también para planteles menores.
- Validación de usuario:
  - "Ya quedó la planilla muy bien".
- Sidebar del organizador:
  - menú completo publicado para rol `organizador`.

### Siguiente foco recomendado
1. Facturación Fase 2 integrada con Finanzas.
2. QA rápido post-deploy en Render de sidebar organizador y PDF de planilla.
3. Prueba de transmisiones WebRTC en Render.
4. Validación pública de playoff/resultados con datos reales.
5. QA de multi inscripción de jugadores por categoría/equipo.
6. Auditoría responsive visual de pantallas operativas.

---

## 2026-05-11 — Ajuste tabla pública y tope de planillaje

### Cambios aplicados
- La tabla de posiciones móvil del portal público ahora reserva más ancho para `Equipo` y muestra nombres hasta en 2 líneas.
- Se mantienen columnas compactas `#`, `Equipo`, `PJ`, `GD/DP`, `PTOS`.
- Reportes PDF de planillaje usan tope duro de 30 jugadores por equipo para todos los tipos de fútbol.
- El cálculo de filas de PDF usa planteles reales más configuración, capado a 30 para sostener el objetivo: sin observaciones 1 página; con observaciones máximo 2 páginas.

### Verificación local
- Playwright en 360px sobre `portal.html?campeonato=9&evento=19` → nombres de equipos legibles, sin overflow horizontal.

---

## 2026-05-11 — Tablas públicas compactas en móvil

### Cambios aplicados
- `frontend/js/portal.js` y `frontend/css/portal.css` compactan tablas densas del portal público en móvil.
- Tabla de posiciones móvil queda con `#`, `Equipo`, `PJ`, `GD/DP`, `PTOS`.
- Fair play móvil queda con `#`, `Equipo`, `TA`, `TR`, `Puntaje`.
- Las columnas secundarias permanecen disponibles en escritorio.

### Verificación local
- Playwright headless en 320, 360, 390 y 412 px sobre `portal.html?campeonato=9&evento=19` → sin overflow horizontal en `Tabla de posiciones` ni `Fair play`.

---

## 2026-05-08 — Fix responsive portal público detalle de torneos

### Cambios aplicados
- `frontend/css/portal.css` corrige overflow horizontal en `portal.html` para móvil.
- Los contenedores del detalle (`portal-detail-shell`, `portal-category-panel`, subtabs, jornadas, partidos y tablas) ahora quedan contenidos con `min-width: 0` y `max-width: 100%`.
- Tabs de categorías, subtabs y selector de jornadas se acomodan en filas compactas en móvil para no quedar cortados.
- Resumen de categoría, metadatos de jornada y nombres de equipos ahora hacen wrap en móvil.
- Se compacta el layout en `<=420px` para viewport tipo Pixel/iPhone pequeño.

### Verificación local
- `git diff --check`
- `node --max-old-space-size=4096 scripts/smokeFrontendRoleGuards.js` desde `backend/` → 39/39 PASS
- Playwright headless en viewports 320, 360, 390 y 412 px sobre `portal.html?campeonato=9&evento=19` → sin overflow horizontal.

### Pendiente agregado
- QA visual en Render con viewport 412x915 en detalle de torneo, especialmente tabs `Jornadas`, `Resultados`, `Tabla de posiciones`, selector de jornadas y cards de partidos.

---

## 2026-05-08 — Regla multi inscripción y bloqueo por primer equipo

### Cambios aplicados
- Se actualiza la regla de jugadores: una misma cédula puede preinscribirse en distintas categorías y en distintos equipos de la misma categoría si cumple edad.
- La preinscripción ya no bloquea por dirección de categoría ni por otro equipo de la misma categoría.
- El bloqueo pasa a planilla: al guardar una planilla finalizada, la cédula queda asociada al primer equipo con el que participa en esa categoría.
- Si la misma cédula intenta participar luego en la misma categoría con otro equipo, el backend responde error 400 y bloquea el guardado.
- Se agrega migración `068_jugadores_cedula_multi_equipo_categoria.sql` para reemplazar el índice único `cedidentidad + evento_id` por un índice no único de consulta.

### Verificación local
- `node --check backend/models/Jugador.js`
- `node --check backend/models/Partido.js`
- `node --check frontend/js/jugadores.js`
- `npm run smoke:frontend`

### Pendiente agregado
- QA en Render después del deploy con el caso real U40/U50 y con dos equipos dentro de U50.

---

## 2026-05-08 — Fix inscripción formal desde categoría inferior

### Cambios aplicados
- Corregido `frontend/js/jugadores.js` para que la pestaña **Desde categoría inferior** conserve el estado `jugadorEsAscendente` al abrir el modal de nuevo jugador.
- El guardado vuelve a enviar `es_ascendente=true` al backend, evitando que se dispare la validación antigua de "solo bajar" cuando el jugador sube de una categoría inferior a una superior y cumple edad.
- El modal ahora devuelve si logró abrirse; los flujos de categorías superior/inferior se detienen si hay bloqueo por permisos, equipo faltante o cupo máximo.

### Verificación local
- `git pull --ff-only --autostash origin main`
- `node --check frontend/js/jugadores.js`
- `node --check backend/models/Jugador.js`
- `node --check backend/controllers/jugadorController.js`
- `npm run smoke:frontend`

### Pendiente agregado
- QA en Render con caso real: seleccionar jugador desde U40 hacia U50, guardar y confirmar que no aparezca el error de dirección de categoría.

---

## 2026-05-08 — Responsive completo: admin app + portal web público

### Cambios aplicados

**`frontend/css/style.css` — MOBILE QA:**
- iOS auto-zoom prevention: `font-size: 16px !important` en `planilla-captura-table`, `tabla-scroll` y `list-table` inputs/selects a `max-width: 900px`
- `grupos-main-tabs` / `grupos-main-tab` añadidos a la regla general de tabs scrollables (`body.app-layout`) — cubre `gruposgen.html`
- `director.html`: nuevo bloque `@media (max-width: 600px)` inline — botones gol 52×52px, iOS zoom prevention, acciones full-width, share buttons 2-col

**`frontend/css/portal.css` — MOBILE CIERRE PORTAL:**
- Feature-grid: 3-col → 2-col a 980px → 1-col a 640px
- iOS auto-zoom torneos: `font-size: 16px` en búsqueda y select de filtros
- Portal category tabs: `-webkit-overflow-scrolling: touch; scrollbar-width: none`
- Hero media: reducido a `min-height: 180px` y shape `min(200px, 60vw)` en phones <480px
- Hero actions: apila a columna y full-width en phones <480px
- Team welcome groups: 1-col a ≤480px
- About banner: `max-height: 250px` a ≤700px
- Clientes section: padding 70px → 40px a ≤700px
- Gallery card img: 230px → 180px a ≤700px
- Plans hero: padding reducido a ≤480px

### Estado responsive por hoja de estilos

| Archivo CSS | Cobertura mobile | Estado |
|------------|-----------------|--------|
| `style.css` | Todas las páginas `app-layout` (~28 páginas) | ✅ Completo |
| `portal.css` | `index.html`, `portal.html`, `torneos.html`, `planes.html`, `blog.html`, `noticia.html` | ✅ Completo |
| `tablasplantilla.css` | `tablasplantilla.html` | ✅ Completo (900px + 600px) |
| `organizador-portal.css` | `organizador-portal.html` (admin CMS) | ✅ Completo (900px + 560px) |
| `grupos.css` | `gruposgen.html` | ✅ Completo (640px + 780px + 900px + 560px, propio) |
| `director.html` inline | `director.html` | ✅ Completo (600px inline) |
| `equipo-publico.html` inline | público | ✅ Tiene 700px + 390px propios |
| `jugador-publico.html` inline | público | ✅ Tiene 600px + 700px + 390px propios |

### Pendiente

**QA visual** (requiere browser real, no verificable en código):
- Viewport 390×844 (iPhone 14): hero `index.html`, torneos filtros, portal category tabs, plan cards `planes.html`, director.html botones gol
- Viewport 768×1024 (iPad): feature-grid 2-col, portal detail, dashboard admin shortcuts
- Viewport 1024×768 (landscape tablet): sidebar comportamiento, grids 2/3 cols

---

## 2026-05-08 — Jugadores ascendentes en planilla

### Cambios aplicados
- Nueva feature: jugadores de categorías Sub inferiores pueden jugar en partidos de categorías Sub superiores del mismo campeonato, si cumplen la edad mínima de la categoría destino (inverso del sistema de juveniles).
- Se activa por categoría con los campos `permite_ascenso` (boolean) y `max_ascendentes_por_partido` (integer, default 2) en la tabla `eventos`.
- Los ascendentes se registran a nivel de planilla (JSONB `partido_planillas`) con `es_ascendente: true` y `evento_origen_id`, sin inscripción formal.
- Backend: migración inline en `asegurarEsquemaEventos`, nuevo método `Jugador.buscarAscendentesDisponibles`, nuevo endpoint `GET /api/partidos/:id/jugadores-ascendentes`, validación de límite en `Partido.guardarPlanilla`.
- Frontend: campos en form de categorías (crear + editar), sección "Jugadores Ascendentes" en planilla.html con búsqueda en tiempo real, badges ASC, y merge automático al guardar.

### Pendiente agregado
- QA en Render: verificar flujo completo (activar categoría → buscar elegibles → agregar en planilla → guardar → recargar).

---

## 2026-05-07 — Ajustes portal público, landing organizador y responsive

### Cambios aplicados
- Se corrige el tab público **Equipos**: el endpoint `/api/public/eventos/:evento_id/equipos` usaba la columna inexistente `eq.es_cabeza_serie`; la BD real usa `eq.cabeza_serie`. La API mantiene la salida `es_cabeza_serie` para no romper frontend.
- Se mejora el cálculo público de equipos por evento para no duplicar goles cuando un equipo tiene varios jugadores cargados.
- La landing pública del organizador ahora incluye tarjetas de equipos clicables hacia `equipo-publico.html`, con categoría base y conteo de jugadores cuando existe.
- La postal de tablas ya no muestra imagen de cancha en perspectiva; queda una franja de auspiciantes centrada.
- Se aplica segundo bloque responsive web/mobile para pantallas internas: layout `app-layout`, topbar, acciones, tabs, grids, tablas, modales y sidebar en `portal-admin`, `campeonatos`, `equipos`, `jugadores`, `partidos`, `tablas`, `facturacion` y `transmisiones`.
- Se aplica tercer bloque responsive de cierre operativo: `planilla`, `finanzas`, `gruposgen`, `sorteo`, `pases`, `eventos`, `usuarios` y `eliminatorias`, incluyendo ruleta escalable, tablas contenidas y acciones táctiles.

### Pendiente responsive agregado
- El sistema web aún requiere un bloque formal de **responsive operativo mobile**. Aunque existen ajustes parciales en portal público, `style.css`, tablas, finanzas, partidos y planilla, falta una revisión pantalla por pantalla en móvil real.
- Prioridad sugerida: auditar y cerrar primero vistas de uso diario (`portal.html`, `index.html?organizador`, `login/register`, `portal-admin`, `campeonatos`, `equipos`, `jugadores`, `partidos`, `planilla`, `tablas`, `finanzas`, `facturacion`, `transmisiones`) en 390x844 y 768x1024.
- Primer bloque cerrado: menú público reusable en `core.js`, navegación mobile en páginas públicas, fichas públicas `equipo/jugador` compactadas y ajustes de `portal.css` para cards, tablas y selector de jornadas en móvil.
- Segundo bloque cerrado: capa responsive común para pantallas internas y menú lateral sin doble binding. Pendiente validar visualmente con datos reales antes de dar el responsive por cerrado.
- Tercer bloque cerrado: módulos operativos restantes con reglas responsive específicas. El pendiente principal pasa a ser QA visual con datos reales y ajustes finos, no estructura base.

---

## 2026-05-05/06 — Sesión actual: Portal público — perfiles de equipo y jugador

### Commits de esta sesión
- **7fbf1a7** — `feat: páginas públicas de equipo y jugador con API REST` — 6 endpoints `/api/public/`, `equipo-publico.html`, `jugador-publico.html`.
- **e2c3d05** — `feat: tab Equipos en portal con carga lazy` — `portal.js` agrega subtab "Equipos" por categoría con fetch lazy.

### Nuevas rutas API (sin auth, read-only)
| Ruta | Descripción |
|---|---|
| `GET /api/public/eventos/:id/equipos` | Equipos inscritos en evento con stats básicas |
| `GET /api/public/equipos/:id` | Perfil completo del equipo + estadísticas globales |
| `GET /api/public/equipos/:id/jugadores` | Nómina del equipo con goles/tarjetas |
| `GET /api/public/equipos/:id/partidos` | Partidos del equipo con resultado V/D/E |
| `GET /api/public/jugadores/:id` | Ficha del jugador + estadísticas |
| `GET /api/public/jugadores/:id/participaciones` | Partidos publicados del equipo del jugador, con goles/tarjetas del jugador cuando existan; acepta `evento_id` opcional |

### Nuevas páginas frontend
| Archivo | URL | Descripción |
|---|---|---|
| `equipo-publico.html` | `?id=X&evento=Y&back=URL` | Tabs: Jugadores / Partidos / Información |
| `jugador-publico.html` | `?id=X&back=URL` | Tabs: Partidos / Ficha |

### Limitación conocida y documentada
El sistema **no registra titularidad ni suplencia**. Para implementarlo se necesita una nueva tabla `planilla_jugadores(partido_id, jugador_id, rol)`. Mientras tanto, el historial publico del jugador muestra los partidos publicados de su equipo y marca goles/tarjetas solo cuando existen registros a su nombre.

---

## Pendientes para continuar — (al 2026-05-08)

### 🔴 Prioridad inmediata

| # | Tarea | Archivo(s) clave |
|---|---|---|
| 1 | **QA jugadores ascendentes en Render** — crear categoría con `permite_ascenso=true`, confirmar que `GET /api/partidos/:id/jugadores-ascendentes` devuelve elegibles, agregar en planilla y guardar | `Jugador.buscarAscendentesDisponibles`, `planilla.js`, `planilla.html` |
| 2 | **Probar fix tab "Equipos" en Render** — verificar que `/api/public/eventos/:id/equipos` responde OK y que `equipo-publico.html` + `jugador-publico.html` cargan correctamente | `publicPortalService.js`, `portal.js`, `index.html` |
| 3 | **Responsive web/mobile operativo** — auditoría visual por pantallas principales en 390x844 y 768x1024 | `frontend/css/style.css`, `frontend/css/portal.css` |
| 4 | **Probar WebRTC en Render** — organizador crea transmisión, otro dispositivo recibe stream en `viewer.html` | `broadcast.html`, `viewer.html` |

### 🟡 Próximos features (orden sugerido)

| # | Tarea | Detalle |
|---|---|---|
| 5 | **Titularidad / suplencia en partidos** | Nueva tabla `planilla_jugadores(partido_id, jugador_id, rol)`. UI en `planilla.html`. Mostrar en `jugador-publico.html` tab Partidos. |
| 6 | **Facturación Fase 2 — integración finanzas** | Botón "Emitir doc." en `finanzas.html`. Tabla `documentos_pagos(documento_id, movimiento_id)` en `Facturacion.js`. |
| 7 | **Facturación Fase 3 — PDF profesional** | Reemplazar `window.print()` por `jsPDF` descargable en `facturacion.html`. |
| 8 | **TURN server para WebRTC** | Agregar TURN (Metered.ca free tier) en `broadcast.html` + `viewer.html` para NAT simétrico. |
| 9 | **Botones compartir en viewer.html** | WhatsApp, Facebook, Copiar link — para que espectadores compartan el stream. |

### 🟢 Futuro / Roadmap

| # | Tarea | Detalle |
|---|---|---|
| 10 | **Facturación Fase 4 — SRI electrónico** | XML según XSD del SRI Ecuador, firma `.p12`, RIDE. Requiere certificado digital del cliente. |
| 11 | **Activación automática por pago (Fase B)** | PayPhone webhook + PayPal capture → activar cuenta automáticamente. |
| 12 | **App móvil** | React Native o PWA para Play Store / App Store. |
| 13 | **Reporte ejecutivo financiero** | Histórico/comparativo por periodos en `finanzas.html`. |

### Notas técnicas para retomar

- **Jugadores ascendentes**: la feature se activa por categoría (`permite_ascenso`). El método `Jugador.buscarAscendentesDisponibles` infiere la edad mínima del nombre del evento (e.g. "Sub 40") y filtra por `calcularEdadPorAnio`. Los registros se guardan en el JSONB con `equipo_id = equipo del partido` (no el real del jugador) para pasar el filtro `equipoIdPermitido`.
- Las rutas públicas de equipos/jugadores ya están en producción (Render). No requieren auth adicional — prefijo `/api/public/`.
- `equipo-publico.html` y `jugador-publico.html` usan `back=` en URL para navegación de regreso limpia.
- La última migración numerada conocida es la **067** (`eventos_fecha_corte_edad`). Las migraciones de ascendentes son inline en `asegurarEsquemaEventos` — no requieren archivo numerado.
- `js/core.js` exporta `window.resolveBackendBaseUrl()` y `window.resolveApiBaseUrl()` — usar siempre estos en páginas nuevas.

---

## 2026-05-04 — Sesión actual: Facturación Fase 1 + commit Transmisiones

### Commits de esta sesión
- **b53be6b** — `feat: transmisiones Fase 2+3` — WebRTC broadcaster/viewer, señalización Socket.io, instrucciones OBS colapsables, compartir en redes (WhatsApp/Facebook/Twitter/Copiar), fix parámetro `tipo` en postales de tablas.
- **4eee71b** — `feat: módulo de facturación Fase 1` — factura / nota de venta / recibo, config emisor SRI, UI completa con ítems dinámicos y cálculo IVA en tiempo real, link en sidebar de 21 páginas internas.

### Lo que quedó funcionando hoy
- Módulo Facturación Fase 1 operativo en local (BD, backend, frontend).
- Transmisiones Fase 2 (WebRTC) implementado pero **pendiente prueba en Render**.
- Sidebar de 21 páginas internas actualizado con link a `facturacion.html`.

---

## 2026-05-03 — Estado módulo Transmisiones en vivo

### Fase 1 — Overlay tiempo real (OBS): COMPLETO
- Socket.io + sala `overlay:{id}` operativa.
- `overlay.html` servido como estático sin auth, para OBS Browser Source.
- `director.html` panel de control: marcador, cronómetro, período, texto evento, visibilidad, presets.
- Migraciones 064 + 065 aplicadas en local y Render.
- Navegación director ↔ lista de transmisiones.

### Fase 2 — WebRTC broadcaster/viewer: IMPLEMENTADO (pendiente prueba en Render)
- `socketService.js`: señalización WebRTC via Socket.io (broadcaster-join, viewer-join, offer/answer/ICE relay, conteo viewers, limpieza en disconnect).
- `broadcast.html` (auth requerida): cámara o pantalla, multi-peer, vista previa local, URL para espectadores.
- `viewer.html` (público): recibe stream WebRTC, fallback YouTube embed si broadcaster se desconecta.
- `GET /api/public/transmisiones/:id` endpoint público sin tokens para que viewer.html cargue info del partido.
- Botón "Transmitir video" en `director.html` → `broadcast.html?tx=ID`.
- Botón rojo "Ver" (ojo) en `transmisiones.html` para filas `en_vivo` → `viewer.html?tx=ID`.
- ICE servers: STUN Google público. TURN pendiente para redes NAT estricto.

### Fase 3 — UX director: COMPLETO
- Card instrucciones OBS (colapsable, 7 pasos).
- Card "Compartir": WhatsApp, Facebook, Twitter/X, Copiar texto. Preview auto-generado con nombres de equipos y URL pública.
- UX lista transmisiones: guía 3 pasos, tab "Todas" por defecto, badges contadores, estados vacíos contextuales, auto-select campeonato único.

### Fase 4 — WebRTC STUN/TURN avanzado + social Fase 3: pendiente
- TURN server (Metered.ca free tier) para redes con NAT simétrico.
- Botones de redes sociales también en `viewer.html` para que espectadores compartan.

---

## 2026-04-05 - Estado del sistema (sesión 22)

### Módulo de auditoría — completo
- Tabla `auditoria` con índices. Panel en `admin.html` con filtros por acción/fecha y paginación.
- Acciones auditadas: login, logout, registro, cambio de contraseña, cambio de plan/estado, activación de cuenta, cambio de precios, eliminación de campeonatos/equipos/jugadores.

### Activación por pago — Fase A completa
- Organizadores en estado `pendiente_pago` pueden subir comprobante desde el modal de login/registro.
- Admin activa la cuenta con 1 clic desde el panel "Comprobantes de pago" en `admin.html`.
- Migración 060 aplicada. Email de notificación al admin operativo.
- **Fase B pendiente**: activación automática vía PayPhone webhook y PayPal capture.

### Bug fixture duplicate key — resuelto
- `Eliminatoria.js` ya incluye `numero_campeonato` en todos los INSERT a `partidos`.
- `asegurarEsquemaSecuencia` ya es segura ante reinicios con filas NULL preexistentes.
- Producción (Render) saneada.

## 2026-04-05 - Estado de planes

- El sistema sí tiene restricciones reales entre planes.
- Planes técnicos activos hoy:
  - `demo`
  - `free`
  - `base`
  - `competencia`
  - `premium`
- Restricciones ya aplicadas por backend según plan:
  - máximo de campeonatos
  - máximo de categorías por campeonato
  - máximo de equipos por campeonato
  - máximo de equipos por categoría
  - máximo de jugadores por equipo
  - habilitación o no de carnés
- El plan `demo` ya quedó ajustado a `1 campeonato`.
- La capa pública/comercial quedó separada en:
  - `free`
  - `mensual_base`, `mensual_competencia`, `mensual_premium`
  - `campeonato_base`, `campeonato_competencia`, `campeonato_premium`
  - `anual_base`, `anual_competencia`, `anual_premium`
- Estas modalidades comerciales públicas son editables desde administración, pero los límites técnicos del sistema siguen gobernados por `demo/free/base/competencia/premium`.
- Las modalidades `campeonato` y `anual` todavía no funcionan como `plan_codigo` técnico del usuario; operan como catálogo comercial y flujo de contratación/contacto.

## 2026-03-31 - Portal público: fix de playoff y tabla pública con planillas

- `frontend/js/portal.js`: se corrigió la referencia rota `formatearRondaPortal(...)` por `formatearRondaPlayoffPortal(...)`, que estaba rompiendo el detalle de torneos con playoff en el portal público.
- `backend/controllers/tablaController.js`: las tablas públicas ya consideran como partidos publicados los `finalizado / no_presentaron_ambos` y también los partidos con `partido_planillas` guardada.
- Esto corrige el caso donde la pestaña `Resultados` sí mostraba partidos y la `Tabla de posiciones` seguía vacía o en cero por depender solo de `estado='finalizado'`.
# Estado de Implementacion SGD - LT&C

Ultima actualizacion: 2026-03-31 (sesión 20)

## Portal público - ajuste reciente

- Resuelto el fallo que dejaba campeonatos sin jornadas/resultados por una consulta incompleta en `Partido.obtenerPorEvento...` al referenciar `pe.*` sin `JOIN`.
- El portal público ahora reconoce partidos con `planilla` guardada como información deportiva publicada, incluso si el organizador todavía no cerró el `estado` en `finalizado`.
- Impacto esperado en Render: vuelven a aparecer las jornadas y la subtab `Resultados` ya no se queda vacía en categorías con planillas registradas.
# Estado de Implementacion vs Propuesta LT&C

Ultima actualizacion: 2026-05-28 (pull, portal publico y mobile API)
Documento base revisado: `docs/propuestaDesarrolloSGD.md`

## Resumen por Modulo

| Modulo | Estado | Avance actual |
|---|---|---|
| 3.1 Gestion de Torneos/Campeonatos | Parcial-Alto | CRUD y estados operativos, organizador/logo/colores; tipos de futbol ampliados (`futbol_11`, `futbol_9`, `futbol_8`, `futbol_7`, `futbol_6`, `futbol_5`, `futsala`, `indor`) y fondo de carné configurable por campeonato; pendiente reglamento PDF/bases y sedes multiples. |
| 3.2 Categorias por torneo | Alto | Eventos/categorias por campeonato funcionales con asignacion de equipos, parametro `clasificados_por_grupo`, configuracion inicial de playoff (`playoff_plantilla`, `playoff_tercer_puesto`) y reglas etarias por categoría (`categoria_juvenil`, cupos juveniles, diferencia máxima permitida y control de edad visible en carné). |
| 3.3 Gestion de Equipos | Alto | Registro completo con logo/contacto/colores, asignacion por evento, flujo hacia sorteo y vista Tarjetas/Tabla. |
| 3.4 Gestion de Jugadores | Alto | CRUD por equipo y acceso global; la misma cedula puede preinscribirse en distintas categorias y en varios equipos de la misma categoria si cumple la edad. La validacion toma el `evento_id` actual enviado por la UI y `jugadores` separa la nomina por categoria real; lectura de plantel, conteo maximo, numero de camiseta, capitania y planilla se resuelven con ese contexto. La restriccion vieja `jugadores_dni_key UNIQUE (cedidentidad)` y el indice unico `cedidentidad + evento_id` quedan reemplazados por un indice no unico de consulta; el bloqueo pasa a planilla: al guardar una planilla finalizada, la cedula queda asociada al primer equipo con el que participa en esa categoria y se bloquea si intenta participar luego por otro equipo de la misma categoria. Para equipos de una sola categoria se mantiene compatibilidad legacy con filas `evento_id IS NULL`; para equipos de multiples categorias, la lectura se fuerza al `evento_id` actual para evitar compartir roster. Documentos opcionales/requeridos segun campeonato; cedula configurable como obligatoria/opcional por campeonato; importacion masiva y reportes. Uploads reorganizados por tipo (`jugadores/cedulas`, `jugadores/fotos`) sin romper carnés ni reporteria; fecha de nacimiento ya no sufre desfase por zona horaria, la `foto carné` puede borrarse desde el perfil del jugador y las cards/fichas ya usan hero con foto o logo de equipo como fallback. El guardado multipart ya usa cliente autenticado, el backend responde errores amigables de subida y el limite de imagenes se amplio a `8MB`. Los carnés ya soportan fondo configurable por campeonato mezclando imagen, logo y colores institucionales, y ahora guardan un recorte estable (`foto_carnet_recorte_url`) para evitar desfases entre preview y PDF; el ajuste de encuadre ya soporta arrastre directo, guía visual y restablecimiento rapido. La gestion etaria por categoria ya valida jugadores juveniles para categorias `Sub/U 30` a `Sub/U 60`, controla cupos juveniles por equipo y permite que tarjetas, tabla y carné muestren edad/condicion juvenil cuando corresponde. Modulo de pases con UI operativa, sincronizacion contable integrada (cargo/abono por pase) e historial visual por jugador/equipo. `jugadores.html` ya incorpora `Nómina simple de jugadores` y exportacion `Excel` para nomina oficial/simple, sanciones y ficha individual. |
| 3.5 Creacion de Grupos | Alto | Modo aleatorio, cabezas de serie y manual con ruleta funcionando. |
| 3.6 Generacion de Fixture | Alto | Generacion por evento, filtros por grupo/jornada/fecha, vista plantilla y exportaciones. Eliminacion de fixture con confirmacion ante partidos finalizados. Regeneracion preservando partidos jugados: ahora preserva tambien `programado`, `suspendido`, `aplazado`, `en_curso`; elimina solo `pendiente`; las jornadas ya calendarizadas no se tocan al agregar un equipo nuevo. Creacion de partido manual por administrador (modal con dropdowns de equipos del evento, jornada, fecha, hora, cancha y `N° visible del partido`). Edicion de equipos de un partido (solo administrador, via dropdowns en modal Editar) y edición del número visible operativo sin tocar el identificador interno de auditoría. Badge de estado coloreado en cada card de partido. Equipo que descansa (bye) calculado automaticamente y mostrado en: listing de gestion, fixture exportable y portal publico. Auto-estado: al programar fecha pasa a `programado`; al borrarla vuelve a `pendiente`; estado manual explícito disponible (suspendido/aplazado/en_curso). |
| 3.7 Resultados/Tablas/Clasificados | Alto | Tablas por evento (posiciones, goleadores, tarjetas, fair play) con selector de campeonato en UI y guardado explícito del formato de clasificación (`metodo_competencia` + `clasificados_por_grupo`). Planillaje ya alimenta resultado + estadisticas. Clasificacion por grupo parametrizable; equipos eliminados ya bajan al final aunque tengan mayor puntaje y los fuera de cupo quedan diferenciados visualmente en naranja. El administrador ya puede corregir manualmente la tabla con comentario obligatorio y auditoria persistente; si cambia puntos/estadisticas, la posicion se recalcula automaticamente y la posicion manual queda como desempate final. La invalidacion automática por nuevos resultados ahora respeta el grupo afectado: ya no elimina tablas manuales de otros grupos del mismo evento. Pendiente refinamiento de desempates avanzados. |
| 3.8 Eliminatorias | Alto | Configuracion por categoria (`metodo_competencia`) y generacion automatica de llave integrada en `partidos`; soporte de siembra/byes/progresion de ganador; UI dedicada de llaves en `eliminatorias.html`; playoff desde grupos con `clasificados por grupo`, `cruces de grupos` o `tabla unica`; configuracion compartida con `tablas.html`; nueva clasificacion manual sugerida por grupo con candidatos externos del evento cuando el grupo queda incompleto, exclusion de equipos eliminados manualmente y reclasificacion por vacante real antes de cerrar la llave. La reclasificacion ya genera un `partido` operativo enlazado para verse en `partidos.html` y registrar `planilla.html`, sincronizando el ganador al cerrar el partido. Tambien quedan disponibles las plantillas `Evitar reencuentros tempranos de grupo (balanceada)` y `Mejores perdedores (24 -> 12vos -> 8vos)`, ademas de la opcion de `Tercer y cuarto puesto` enlazando perdedores de semifinal. La UI de playoff ya soporta `clasificados_por_grupo` mayores a `6`, hereda correctamente valores altos (ej. `8`) desde la categoria y muestra una vista previa del orden real de partidos cuando aplica la plantilla balanceada, tanto para `4 grupos x 4 clasificados` (sugiriendo `A-C / B-D`) como para `2 grupos x N clasificados` con sembrado espejo `A/B` (ej. `1A-8B`, `2B-7A`, `3A-6B`, `4B-5A`). Cuando el playoff arranca en `8vos`, la vista previa ya se dibuja como grilla tipo bracket para acercarse al diagrama operativo que usa organización. La categoría pasó a ser la fuente de verdad para `playoff_plantilla` y `playoff_tercer_puesto`; si existe una fila antigua en `evento_playoff_config`, ya no pisa visualmente la configuración actual del evento. Además, la propia llave ya permite edición manual básica de cruces pendientes (`Editar cruce`) con validación para no repetir equipos en la misma ronda y mantener los `seed_ref` alineados con la nueva asignación. La plantilla publicable ya incorpora fondo personalizable, conectores SVG reforzados, anchos dinámicos por el nombre más largo y un bloque `Tercer y cuarto` compacto debajo de `Final` para exportar `PNG/PDF` sin desbordes; cuando los cruces ya están programados, la imagen publicable ahora incluye `fecha`, `hora` y `cancha` dentro del nodo. `planilla.html` ya soporta fase `Playoff` con selector por ronda y lectura real de partidos de llave/reclasificación. La planilla de playoff ya soporta desempate por penales y el portal público ya muestra el resumen del desempate cuando corresponde. Pendiente validación operativa real en campeonatos activos, recomposición de llaves afectadas en producción y cierre de formatos no potencia de 2 adicionales si el cliente los confirma. |
| 4 Portal publico | Alto | Portal operativo con vistas publicas deportivas e institucionales; el listado general expone campeonatos de organizadores reales y tambien registros legacy con `organizador` informado, manteniendo fuera `administrador`/QA. La landing publica de organizador ya no mezcla torneos por alias de texto y ya muestra todas las cards reales visibles del organizador, incluidos torneos proximos/inscripcion. El detalle del campeonato muestra tabs por categoria con subtabs de `Jornadas`, `Resultados`, `Tabla de posiciones`, `Goleadores`, `Fair play`, `Tarjetas amarillas`, `Tarjetas rojas` y `Playoff`. Las tablas de posiciones publicas ya salen en grid `2 columnas` desktop / `1 columna` movil, replican estados competitivos (fuera de clasificacion / eliminado) y excluyen eliminados del ranking de `Fair Play`. La pestaña `Playoff` ahora valida la llave guardada contra la clasificacion vigente y deja de publicarla si detecta equipos eliminados, vacantes o reclasificaciones pendientes. Ademas queda operativa la base de branding/publicidad por organizador (`Mi Landing`) con auspiciantes y media publica separados de LT&C. Control de jornadas visibles por evento: el organizador puede habilitar/deshabilitar jornadas especificas desde el portal de organizador (`portal_jornadas_habilitadas`); `null` muestra todas (backward compat), lista vacia oculta todo. Subtab Jornadas: muestra partidos pendientes/programados con logos de equipos, selector J1..Jn (deshabilitado si no tiene programados o si ya esta finalizada), card centrada max-width 680px. Subtab Resultados: muestra jornadas completamente finalizadas. Auto-seleccion de jornada activa: primera con partidos en `estado='programado'`. Fechas corregidas: `parseFechaLocalPortal()` captura tanto `YYYY-MM-DD` como `YYYY-MM-DDT00:00:00.000Z` (formato pg) para evitar desfase UTC. |
| 5 Roles y permisos (RBAC) | Medio-Alto | Autenticacion operativa; fase 1 de separacion de dominios iniciada con rol `operador` para CMS publico; rol `jugador` agregado para consulta de equipo en modo solo lectura; noticias, galeria, contenido y contacto institucional fuera del alcance de organizadores; smokes RBAC (`npm run smoke:roles`, `npm run smoke:matrix`, `npm run smoke:frontend`) operativos para validacion rapida por rol. Se agrega bandera `debe_cambiar_password`, cambio obligatorio de clave al primer ingreso para cuentas creadas por admin/organizador y accion de cambio de contraseña propio desde UI. Las cuentas internas ya pueden autenticarse con `correo o username`; la recuperacion de contraseña sigue limitada a cuentas con correo. `usuarios.html` ya quedo alineado con la base de `Mi Landing` para organizadores (organizacion, lema, contacto publico y logo). La web ya fuerza cierre de sesion por inactividad tras 1 hora, sincroniza ese timeout entre pestañas del navegador y ahora avisa antes de expulsar la sesion. |
| 6 Extras profesionales | Parcial-Alto | Exportaciones (PNG/PDF/XLSX) en modulos clave. Plantillas de publicacion con 3 temas visuales (Oscuro/Clasico/Colores del torneo) aplicables a posters de grupos y fixture. Nueva pagina `jornadasplantilla.html` para exportar programacion de jornada como poster (PNG/PDF), incluyendo modo `playoff` por ronda. Se corrige la exportación de grupos para evitar doble render/doble descarga con `html2canvas`. Seleccion individual de carnets para imprimir/exportar. Pendiente notificaciones, auditoria completa y reportes ejecutivos. |
| 7 Modulo financiero | Medio-Alto | Cuenta corriente por equipo (cargos/abonos), estado de cuenta y morosidad operativos con sincronizacion de inscripcion por categoria y conciliacion desde planilla; consolidado TA/TR, resumen ejecutivo por campeonato e impresion dedicadas; politica de morosidad parametrizable (campeonato + override por categoria) aplicada en planilla en modo aviso (sin bloqueo). El modulo de `gastos_operativos` ya quedó endurecido para organizadores: listar, editar, eliminar y resumir se limita solo a campeonatos propios, incluso cuando la UI no envía un `campeonato_id` puntual. Pendiente cierre de reglas avanzadas y reporteria ejecutiva adicional. |
| 9 Facturacion | Fase 3 funcional | Modulo de facturacion, nota de venta y recibo para clientes y organizadores. Tablas `facturacion_config`, `documentos_facturacion`, `documentos_items` y `documentos_pagos` operativas, con migración formal `069_facturacion_documentos_pagos.sql`. Backend: `facturacionController.js` + `facturacionRoutes.js` + `/api/facturacion`, creación/edición con `movimiento_ids` y validación de movimientos por campeonato/equipo. Frontend: `facturacion.html` con listado filtrable, KPIs de documentos emitidos, config de emisor (RUC/RISE, datos SRI, % IVA), modal de nuevo/editar documento con ítems dinámicos, cálculo automático de subtotales/IVA/total, modal de detalle con descarga PDF/RIDE interno y movimientos documentados. `finanzas.html` permite seleccionar movimientos desde estado de cuenta y prellenar el documento; movimientos vinculados muestran metadata/badge `Documentado`. Tipos soportados: `factura` (con IVA 15%), `nota_venta` (RISE, sin desglose IVA), `recibo`. Estados: `borrador` → `emitido` → `anulado`. Numeración secuencial por tipo y por emisor (`001-001-000000001`). Link en sidebar de 21 páginas internas. QA funcional automatizado disponible con `npm run qa:facturacion`. Pendiente: QA visual PDF con documento real conservado y Fase 4 (SRI electrónico). |
| 8 Adaptacion mobile web/app | En progreso | Plan mobile documentado en `docs/PLAN_MOBILE_LT_C.md`; fase responsive web retomada 2026-05-07 con bloque publico (`index`, `torneos`, `portal`, `planes`, fichas públicas de equipo/jugador) y bloque interno (`app-layout`, topbar, acciones, tabs, grids, tablas, modales y sidebar sin doble binding) para `portal-admin`, `campeonatos`, `equipos`, `jugadores`, `partidos`, `tablas`, `facturacion` y `transmisiones`. Al 2026-05-28 el backend mobile acepta y devuelve configuracion ampliada para campeonatos/categorias (colores, morosidad, tabla acumulada, playoff, carnet, juveniles y ascendentes), normaliza estados de planilla enviados por app y reintenta lecturas de jugadores ante errores transitorios de BD. Queda pendiente QA visual en 390x844 y 768x1024, ejecutar `npm run e2e:mobile-flow` con credenciales reales y congelar contrato con el cliente mobile. |

## Navegacion Interna y Seguridad Visual
- El sistema deportivo ya oculta el contexto operativo principal de la barra del navegador para los modulos internos.
- La navegacion ahora usa `RouteContext` en `sessionStorage` para mantener:
  - campeonato,
  - evento,
  - equipo,
  - partido,
  - filtros de fixture/playoff.
- Flujos ya cubiertos:
  - `campeonatos -> eventos -> equipos -> jugadores`
  - `equipos -> sorteo -> grupos -> playoff`
  - `partidos -> planilla / fixture plantilla / eliminatorias`
  - `planilla -> partidos`
  - `tablas`
- Aclaracion tecnica:
  - ocultar la query string mejora UX y reduce exposicion visual de IDs,
  - la seguridad real sigue dependiendo del backend (token, rol y permisos sobre campeonato/evento/equipo).

## Infraestructura de Despliegue
- Render:
  - backend y frontend ya operan por mismo origen en un solo servicio Node.
  - la conexion a PostgreSQL remoto por `DATABASE_URL` y `DATABASE_SSL` ya fue validada en `/salud` y `/testDb`.
  - servicio activo verificado: `https://ltyc.onrender.com`.
- Uploads:
  - el backend ya soporta `UPLOADS_DIR` para desacoplar logos/fotos/documentos del contenedor efimero.
  - `render.yaml` queda preparado para usar disco persistente en `/var/data` con `UPLOADS_DIR=/var/data/uploads`.
  - la migracion `033_campeonatos_tipos_futbol_ampliados.sql` ya fue aplicada en Render para alinear el `CHECK` de `campeonatos.tipo_futbol` con las nuevas modalidades.
  - la migracion `034_organizador_portal_branding.sql` ya fue aplicada en Render para habilitar branding/media/auspiciantes propios por organizador.
  - la migracion `035_campeonato_fondo_carnet.sql` ya fue aplicada en Render para habilitar fondo de carné configurable por campeonato.
- la migracion `039_jugadores_foto_carnet_recorte.sql` ya fue aplicada en Render para persistir el recorte estable de foto de carné.
- las migraciones `040_tablas_posiciones_manual_y_auditoria.sql` y `041_reclasificacion_playoff_vacantes.sql` ya fueron aplicadas en Render para alinear:
  - edicion manual de tablas con auditoria,
  - reclasificaciones playoff por vacante real.
- la migracion `042_reclasificacion_playoff_partido_operativo.sql` ya fue aplicada en Render para enlazar cada reclasificacion playoff con un partido real y su planilla operativa.
- las migraciones `043_evento_playoff_templates_y_tercer_puesto.sql` y `044_partidos_eliminatoria_fuente_ganador_perdedor.sql` ya fueron aplicadas en Render para alinear:
  - configuracion inicial de plantilla de playoff por categoria,
  - partido de tercer puesto,
  - propagacion de ganador/perdedor en slots de eliminatoria.
- la migracion `045_jugadores_evento_categoria.sql` ya fue aplicada en BD local y Render para separar la nomina por categoria.
- la migracion `046_jugadores_cedula_por_evento.sql` ya fue aplicada en BD local y Render para reemplazar la unicidad global de cédula por una unicidad `cedidentidad + evento_id`.
- la migracion `050_eventos_juvenil_cupos_y_carnet_edad.sql` ya fue aplicada en BD local y Render para habilitar:
  - cupos juveniles por categoría,
  - diferencia máxima juvenil,
  - impresión de edad en carné.
- las migraciones `051_roles_operador_sistema.sql`, `052_configuracion_sistema.sql`, `053_formas_pago.sql` y `054_formas_pago_paypal_tarjeta.sql` ya están alineadas en BD local y Render.
- la migracion `055_plan_estado_pendiente_pago.sql` ya fue aplicada en BD local y Render para permitir el estado `pendiente_pago` en usuarios.
- la migracion `056_gastos_operativos.sql` ya fue aplicada en BD local y Render para habilitar el registro de gastos operativos del organizador.
- la migracion `057_fix_fk_on_delete_set_null.sql` ya fue aplicada y verificada en BD local y Render para asegurar ON DELETE SET NULL en `goleadores.jugador_id` y `tarjetas.jugador_id`.
- pendiente operativo: copiar el contenido historico de `backend/uploads/` al disco persistente antes de validar carga completa de imagenes/documentos en produccion.

## Estado Detallado del Alcance Actual

1. Planillaje oficial de partido:
- La planilla de `playoff` ya soporta captura de `penales`; si el partido termina empatado, el sistema exige el desempate, clasifica al ganador y refleja ese resumen en cabecera, vista previa y PDF.
- Flujo directo por `evento -> grupo -> jornada -> partido` con filtro adicional por grupo para carga operativa rapida.
- Captura oficial por jugador (`G`, `TA`, `TR`) para local/visitante.
- Captura de faltas por `1ER` y `2DO` tiempo con persistencia por equipo para tablas de fair play.
- Resultado calculado automaticamente por suma de goles capturados.
- Registro de pagos y observaciones dentro del mismo formulario.
- En `futbol 11`, la planilla ya soporta terna arbitral:
  - `arbitro central`,
  - `arbitro linea 1`,
  - `arbitro linea 2`.
- Las observaciones ya quedan separadas por actor:
  - `observacion local`,
  - `observacion visitante`,
  - `observacion arbitro`.
- En impresion/PDF oficial:
  - `Delegado` ya no se repite,
  - `liga` se imprime como `Liga`,
  - las observaciones ya salen en una segunda hoja, una debajo de otra y a ancho completo.
- La cantidad de filas del plantel ya usa `max_jugador` del campeonato/categoria, soportando `25` jugadores en `futbol 11` cuando así fue configurado.
- Inscripcion rapida de jugadores desde la misma planilla, por equipo y sin perder la captura en curso.
- Doble amarilla preservada como evento disciplinario explicito al guardar/reabrir la planilla.
- No presentacion parcial aplicada por lado: solo se bloquea el equipo ausente y el equipo presente mantiene pagos/captura habilitados.
- Doble no presentacion corregida: marcador vacio (`NULL/NULL`), estado `no_presentaron_ambos`, sin sumar partido jugado y manteniendo la multa financiera.
- Edicion de planilla cerrada con auditoria:
  - si la planilla ya esta finalizada, exige motivo de edicion,
  - se registra auditoria con snapshot antes/despues en `partido_planilla_ediciones`.
- Exportacion en XLSX (template oficial) y PDF.
- Vista previa con dos modos: `Formato PDF` y `Resumen anterior`.

2. Jugadores y documentos:
- Gestion por equipo y tambien desde modulo global de jugadores.
- Configuracion por campeonato para requerir o no la cedula de identidad del jugador.
- Configuracion por campeonato para requerir foto de cedula/carnet.
- Nuevos uploads por tipo de documento:
  - `uploads/jugadores/cedulas`,
  - `uploads/jugadores/fotos`.
- La `fecha_nacimiento` ya se renderiza sin desplazar el dia por zona horaria del navegador.
- La `foto carné` puede eliminarse desde el perfil del jugador.
- La `foto carné` ahora puede generar y guardar una version recortada especifica para el carné (`foto_carnet_recorte_url`) sin perder la foto original.
- La misma cedula puede registrarse en distintas categorias del mismo campeonato; el bloqueo solo se aplica cuando intenta quedar en dos equipos de la misma categoria/evento.
- Las cards de jugadores ya muestran hero con `foto carné` o logo del equipo como fallback.
- El ajuste de foto para el carné ya se opera con controles visuales de zoom/posicion sin sliders visibles y la vista previa ahora representa el recorte real mediante `canvas`.
- El ajuste del recorte ya permite arrastrar la imagen con mouse o dedo, muestra guía visual del rostro y permite restablecer el encuadre base en un clic.
- Los formularios ya permiten apertura directa de camara en celular cuando el navegador soporta `capture`.
- Los carnets se reimprimen regenerando el PDF desde BD + foto/documentos del jugador; no se persiste una imagen final del carnet.
- Los carnets ahora pueden usar un fondo configurable por campeonato como marca de agua, manteniendo el mismo diseño en preview, impresion y PDF.
- Importacion masiva por archivo con normalizacion de encabezados.
- Flujo de importacion de documentos por lote (`ZIP + mapeo por cedula`).

3. Operacion deportiva:
- Sorteo funcional en modos aleatorio, manual y con cabezas de serie.
- Generacion de grupos por evento.
- Generacion de fixture por evento y filtros de consulta.
- Generacion eliminatoria por categoria segun metodo configurado.
- Tablas/estadisticas por evento consumiendo resultados reales.
- Correccion manual de tabla de posiciones solo para `administrador`, con comentario obligatorio y auditoria por snapshot en:
  - `tabla_posiciones_manuales`,
  - `tabla_posiciones_auditoria`.
- Parametro `clasificados_por_grupo` operativo en categoria/evento y reflejado visualmente en tablas.
- Eliminacion automatica por `3` no presentaciones dentro de la categoria (`evento_equipos.no_presentaciones` / `eliminado_automatico`).
- Eliminacion manual por categoria con causales:
  - `indisciplina`,
  - `deudas`,
  - `sin_justificativo_segunda_no_presentacion`.
- Clasificacion manual sugerida por grupo para definir playoff cuando el organizador necesita resolver cupos manualmente.
- Si un clasificado deportivo queda eliminado, el sistema promueve automaticamente al siguiente elegible del grupo.
- Si el grupo no alcanza cupos con sus propios elegibles, el sistema propone mejores no clasificados del evento y permite guardar el criterio del organizador (`decision`, `mejor no clasificado`, `partido extra/reclasificacion`).
- Si el criterio elegido es `partido extra/reclasificacion` y existe una vacante real, el sistema crea una reclasificacion formal por cupo en `evento_reclasificaciones_playoff`, exige resolver su ganador y bloquea la generacion de la llave hasta cerrar ese cupo.
- Cada reclasificacion por vacante ya crea y enlaza un partido real (`partido_id`) para que el organizador pueda:
  - verlo en `partidos.html`,
  - abrir la `planilla`,
  - registrar el resultado del partido extra sin resolverlo manualmente fuera del flujo deportivo.
- Nuevo reporte operativo de sanciones en `partidos.html` por categoria:
  - suspendidos,
  - acumulacion de amarillas,
  - impresion y exportacion PDF.
- Nueva capa de alertas rapidas en `equipos.html`:
  - resumen operativo de deuda y disciplina,
  - chips por equipo para deuda, suspendidos y seguimiento por TA.
- Nueva capa de alertas rapidas en `partidos.html`:
  - resumen operativo de los equipos de los partidos mostrados,
  - alertas separadas para local y visitante en tarjetas/tabla.

4. Financiero base:
- Registro de movimientos (cargo/abono).
- Estado de cuenta por equipo.
- Reporte de morosidad operativo.
- Sincronizacion automatica de cargos de inscripcion por categoria/equipo.
- Sincronizacion de planilla a finanzas (arbitraje, multas y abonos por equipo).
- Resumen de estado de cuenta por concepto (inscripcion/arbitraje/multas) y total.
- Resumen ejecutivo por campeonato y nuevo consolidado ejecutivo por equipo:
  - saldo actual,
  - abiertos/vencidos,
  - saldo por inscripcion/arbitraje/multas,
  - impresion dedicada.

5. RBAC y separacion de dominios:
- Roles deportivos operativos: `administrador`, `organizador`, `tecnico`, `dirigente`.
- Nuevo rol objetivo para CMS publico: `operador`.
- Fase 1 iniciada para separar:
  - `portal deportivo`,
  - `portal web publico / CMS`.
- Cambio de contraseña propio disponible para cuentas autenticadas.
- Boton visible `Salir` agregado a la topbar del sistema deportivo, junto al badge del usuario, manteniendo tambien la accion en sidebar.
- Timeout de sesion por inactividad de `1 hora` operativo en web, con advertencia previa y aviso al volver a login.
- Cuentas creadas por administrador/organizador quedan en estado `debe_cambiar_password` hasta que el usuario defina su clave.
- Noticias quedan definidas como contenido institucional del portal, no como modulo del organizador.
- Nuevo modulo `Mi Landing` para organizadores con gestion de branding y publicidad publica.

6. CMS del portal publico:
- Noticias/blog con CRUD base, vistas publicas y detalle por `slug`.
- Galeria institucional con base de administracion y render publico en landing.
- Contenido institucional editable:
  - hero principal,
  - seccion Nosotros,
  - cards del home,
  - datos y redes de contacto.
- Formulario de contacto persistente con seguimiento basico por estado.

7. Portal deportivo publico:
- El listado general ya muestra campeonatos de cuentas `organizador` y registros legacy con `organizador` informado.
- Quedan fuera del portal general:
  - campeonatos creados por `administrador`,
  - campeonatos de QA ligados a cuentas administrativas.
- La landing publica del organizador ya muestra:
  - cards reales visibles del organizador,
  - torneos proximos/inscripcion creados desde el sistema,
  - nombre del organizador sobre el nombre del campeonato.
- Los auspiciantes del organizador ya quedan separados de los auspiciantes institucionales LT&C.
- Las cards y el detalle publico del campeonato ya pueden consumir media publica propia del organizador/campeonato.
- Los endpoints publicos de:
  - `goleadores`,
  - `tarjetas`,
  - `fair play`,
  ya quedaron encapsulados bajo `publicPortalController` para respetar el mismo filtro publico por campeonato/evento.
- La vista publica del torneo ya usa navegacion por:
  - tabs de categoria,
  - subtabs deportivas separadas,
  - tablas de posiciones agrupadas en layout `2x1` en escritorio y `1x1` en movil.
- Las cards del portal ya muestran resumen de categorias con cantidad de equipos.
- El detalle publico compartible del campeonato ya puede abrirse de forma directa en:
  - `portal.html?campeonato=<id>`
- La pagina compartible ya incluye:
  - header completo,
  - tabs/subtabs deportivas,
  - auspiciantes del campeonato,
  - footer institucional.
- El endpoint publico de auspiciantes ya soporta fallback por filesystem cuando no existen relaciones cargadas en BD.
- Endpoint publico agregado para auspiciantes:
  - `/api/public/campeonatos/:campeonato_id/auspiciantes`

## Pendientes Prioritarios Recomendados

0. Despliegue inicial (prioridad inmediata):
- Base tecnica ya preparada para Render con:
  - `docs/DEPLOY_RENDER.md`,
  - `render.yaml`,
  - soporte `DATABASE_URL` + mismo origen en frontend.
- Pendiente operativo:
  - desplegar servicio,
  - cargar BD remota,
  - definir estrategia persistente para `uploads`.

1. Cierre de planillaje oficial (prioridad alta):
- Pulido UX final del formulario para operacion en campo.
- Ajustes finos de impresion A4 en ambos modelos.
- Extender visibilidad de sanciones/suspendidos fuera de `planilla.html`:
  - listado por jugador en `jugadores.html` ya visible,
  - reporte disciplinario por equipo ya disponible en `jugadores.html`,
  - consolidado global de sanciones/suspensiones por categoria/equipo ya disponible en `jugadores.html`,
  - reporte operativo adicional ya disponible en `partidos.html`,
  - alertas rapidas en `equipos.html` ya disponibles,
  - alertas rapidas en listado de `partidos.html` ya disponibles,
  - pendiente seguir llevandolo a otros reportes/alertas donde haga falta.

2. Pruebas E2E con datos reales (prioridad alta):
- Flujo completo: campeonato -> evento -> equipos -> sorteo -> grupos -> fixture -> planilla -> tablas.
- Script operativo disponible (solo lectura): `npm run e2e:ops-flow` para validar rapidamente el dataset real sin modificar datos.
- `npm run qa:ui-dataset` tambien queda operativo para validar dataset mobile/web/publico sobre un campeonato visible.
- Ambos scripts ya autodetectan un campeonato/evento publico valido cuando el primer campeonato del administrador corresponde a QA o entorno interno.

3. Modulo financiero completo (prioridad alta):
- Reglas base ya incorporadas desde planilla para:
  - walkover / no presentacion,
  - doble amarilla convertida en roja,
  - roja directa y acumulacion de amarillas en futbol 11 para suspensiones visibles en planilla.
- Pendiente completar:
  - consolidado financiero/disciplinario por sanciones ya disponible en `finanzas.html` (bloque `Consolidado de Sanciones TA/TR` + impresion),
  - salida ejecutiva global por campeonato ya disponible en `finanzas.html` (bloque `Resumen Ejecutivo por Campeonato` + impresion),
  - salida ejecutiva por equipo ya disponible en `finanzas.html` (bloque `Resumen Ejecutivo por Equipo` + impresion),
  - politica por morosidad parametrizable ya aplicada en guardado de planilla (campeonato + override categoria) en modo aviso,
  - pendiente definir si se mantiene solo informativo o se aplica bloqueo en otros flujos operativos,
  - pendiente extender a reportes ejecutivos historicos/comparativos por periodos si el cliente lo requiere.

4. Seguridad y roles:
- Consolidar separacion final entre roles deportivos y CMS institucional.
- Completar panel propio del `operador` con modulos editoriales.
- Completar pruebas reales por rol para `administrador` y `operador` en:
  - noticias,
  - galeria,
  - contenido portal,
  - contacto.
- Validar con usuarios reales si la advertencia previa de inactividad (actualmente `5 minutos`) necesita otro umbral.
- Validar con usuarios reales si el nuevo flujo de recorte por arrastre + guía visual cubre casos difíciles de rostro inclinado o si conviene sumar rotación/reencuadre avanzado.
- Ejecutar la migracion `031_usuarios_cambio_password_obligatorio.sql` en todos los entornos y validar el flujo de primer ingreso con cambio obligatorio.
- Extender portal de organizador para gestion de usuarios internos:
  - alta de dirigentes,
  - alta de tecnicos.
- Mantener fuera del organizador los modulos:
  - noticias,
  - galeria,
  - nosotros,
  - contacto institucional.
- Completar onboarding comercial de planes pagados:
  - desde card de plan -> registro con datos de organizacion (`nombre organizacion` obligatorio, `logo` opcional, `lema` opcional),
  - paso a formulario/pagina de cobro,
  - integracion con pasarela de pago y confirmacion de activacion de plan.
- Revisar si la proteccion visual de rutas privadas debe extenderse con skeleton/spinner para evitar pantalla en blanco mientras se valida sesion.

5. Eliminatorias:
- Recomponer y validar la llave de playoff en los campeonatos afectados de producción antes de continuar la operación deportiva, asegurando que los cruces recuperados queden visibles y consistentes en módulo interno y portal público.
- Validar con datos reales la nueva clasificacion manual sugerida, la promocion automatica de elegibles y el reemplazo manual de clasificados antes de cierre definitivo del modulo.
- Validar con usuarios reales si la reclasificacion por vacante debe seguir resolviendose desde `eliminatorias.html` o si conviene dar el siguiente paso y generar un partido operativo programable en fixture/planilla.
- Consolidar reglas avanzadas de desempate y cierre visual final del bracket.
- `tabla acumulada` ya quedo disponible como metodo visible para eventos:
  - pendiente validar con dataset real el flujo completo `grupos -> ranking global -> llaves`.
- `playoff_plantilla=balanceada_8vos` ya cubre formato balanceado en:
  - `4 grupos x 4 clasificados` con vista previa `P1..P8`,
  - `2 grupos x N clasificados` usando sembrado espejo `A/B`.
  - pendiente validar con datos reales de campeonato activo si hace falta sumar mas plantillas predefinidas (por ejemplo 32avos balanceados u otros cruces personalizados).
- `playoff_tercer_puesto` ya puede activarse por categoria:
  - pendiente validar con usuarios reales si siempre debe mostrarse o si conviene condicionarlo por etapa/cantidad de equipos.
- `eliminatorias.html` ya fue reorganizado en pestañas (`Configuración de llave`, `Estado competitivo`, `Clasificación manual`, `Playoff / Llave`) y la programación abre en modal real:
  - pendiente QA visual de flujo completo con organizadores reales.
- La plantilla publicable del playoff ya quedó alineada con el borrador para el caso `8vos -> 4tos -> semifinal -> final`:
  - pendiente validar en producción la exportación `PNG/PDF` y decidir si hace falta un nivel extra de detalle en conectores estilo broadcast.

6. Modulo de pases (nuevo):
- Pantalla de gestion (`pases.html`) implementada con filtros, registro y aprobacion/anulacion de pase.
- Salida contable en finanzas integrada (ingreso/egreso por pase) con movimientos idempotentes por `origen_clave`.
- Historial de pases por jugador y por equipo implementado (resumen + detalle, con filtros por campeonato/categoria/estado).

7. Auditoria y trazabilidad:
- Registro de cambios en fixture, planilla, sanciones y finanzas.

8. Roadmap mobile:
- Reorientar ejecucion de `docs/PLAN_MOBILE_LT_C.md` a app movil publicable en tiendas.
- Objetivo de salida:
  - Android (Play Store),
  - iOS (App Store).

9. Auspiciantes (calidad de datos):
- Migrar/cargar auspiciantes por campeonato en tabla `campeonato_auspiciantes` para no depender de fallback por filesystem.
- Mantener consistencia entre logos en `uploads` y registros de BD (nombre, orden, activo, campeonato).
- Validar visualmente la nueva seccion publica de auspiciantes por campeonato en `portal.html?campeonato=<id>`.
- En Render, copiar el contenido real de `uploads/auspiciantes` al almacenamiento persistente para que el fallback muestre logos en produccion.

10. Jugadores / carnés:
- La `Planilla del jugador` ya esta disponible en reportes de `jugadores.html`.
- El ajuste de foto para carné ya soporta:
  - horizontal,
  - vertical,
  - zoom,
  - control direccional.
- Pendiente:
  - validar visualmente en pruebas de campo la comodidad del ajuste desde movil,
  - ejecutar la migracion formal `038_jugadores_foto_carnet_zoom.sql` sobre la BD de Render si se requiere dejarla sincronizada sin depender del endurecimiento de esquema por uso.

11. Migraciones recientes:
- `037_eventos_clasificacion_tabla_acumulada.sql` — columna `clasificacion_tabla_acumulada` manejada via `ALTER TABLE IF NOT EXISTS` inline en `eventoController.js`; aplicada automaticamente en Render al primer uso.
- `038_jugadores_foto_carnet_zoom.sql` — columna `foto_carnet_zoom` manejada via `ALTER TABLE IF NOT EXISTS` inline en `Jugador.js`; aplicada automaticamente en Render al primer uso.
- `043_evento_playoff_templates_y_tercer_puesto.sql`
- `044_partidos_eliminatoria_fuente_ganador_perdedor.sql`
- Estado:
  - `037` y `038`: aplicadas en BD local y en Render (via inline ALTER TABLE IF NOT EXISTS; no requieren ejecucion manual).
  - `043` y `044`: aplicadas formalmente en BD local y en PostgreSQL de Render.
  - `045` y `046`: aplicadas formalmente en BD local y en Render.
  - `portal_jornadas_habilitadas` (sin numero de migracion): inline en `organizadorPortalController.js`; aplicada automaticamente en Render.

12. Tablas manuales:
- La correccion manual de posiciones ya recalcula automaticamente:
  - `PJ`
  - `DG`
  - `PTS`
- Esto evita que una tabla manual quede con `PG/PE/PP` actualizados pero `PTS` viejo.
- El recalculo vive tanto en frontend como en backend para mantener consistencia entre entorno local y Render.
- Quedo corregida ademas la regresion publica posterior al ajuste:
  - `portal.html`, tablas publicas y calculo de clasificados vuelven a responder correctamente,
  - tanto en local como en Render.

13. Eliminatorias - siguiente validacion ya definida:
- Validar en torneo real la nueva plantilla `Mejores perdedores (24 -> 12vos -> 8vos)`.
- Confirmar si el emparejamiento de `8vos` queda aprobado con este criterio:
  - `W12-1 vs MP4`
  - `W12-2 vs MP3`
  - `W12-3 vs MP2`
  - `W12-4 vs MP1`
  - el resto entre ganadores de `12vos`.
- Si el cliente necesita plantillas equivalentes para `20`, `12` u otros cupos no potencia de 2, extender la misma logica sin romper el flujo ya estable de 24 equipos.

14. Portal público / plantillas de exportación (pendiente sesión 5):
- **A) Carnet individual**: agregar dropdown "Jugador:" en toolbar de carnets para filtrar e imprimir solo el carnet de un jugador específico (en lugar de todo el equipo). Simple cambio en `jugadores.html` + `jugadores.js`.
- **B) Tema/fondo para exportación de fixture**: ya implementado con carga local, persistencia por contexto y exportación compatible con `PNG/PDF`.
- **C) Plantilla exportable de jornadas**: nueva página `jornadadplantilla.html` similar a `fixtureplantilla.html` mostrando partidos de una jornada con logo de equipos, fecha/hora/cancha, lista para compartir en redes.
- **D) Tema aplicado a grupos**: ya implementado con carga local, persistencia por contexto y exportación/compartir con fondo personalizado.

15. Fixture / validación operativa con campeonato real (pendiente sesión 5):
- Verificar bye/descansa en portal público con campeonato activo real (11 equipos, Academia Pedro Larrea en J1).
- Probar botón "Crear Partido Manual" para construir J1 completa.
- Probar edición de equipos en partido como administrador.
- Confirmar que "Regenerar (preservar jugados)" respeta J1 programada y genera J2-Jn correctamente.

16. Portal público / playoff:
- La subtab pública `Playoff` ya muestra la metadata del partido enlazado:
  - estado,
  - fecha,
  - hora,
  - cancha,
  - jornada.
- Pendiente:
  - confirmar con operación real que todos los cruces relevantes estén efectivamente programados antes de publicar,
  - validar que la nueva plantilla publicable mantenga legibilidad con logos largos o equipos con nombres extensos,
  - revisar si conviene incorporar una variante adicional de arte para `12vos` / `32avos`.

17. Publicación visual de posters:
- `fixtureplantilla.html` y `gruposgen.html` ya soportan fondo personalizado por imagen local:
  - guardado en `localStorage`,
  - aplicado por contexto,
  - exportable a `PNG/PDF`.
- Pendiente:
  - validar contraste con fondos reales cargados por usuarios,
  - revisar si conviene agregar presets de overlay claro/oscuro además del tema actual,
  - decidir si este mismo patrón se replica luego a más posters del sistema.

18. Landing del organizador:
- Ya existe un bloque público para bienvenida a equipos participantes:
  - título,
  - descripción,
  - imagen,
  - listado de equipos visibles por campeonato.
- Estado:
  - implementado en backend y frontend,
  - validado en local,
  - migración `049` aplicada formalmente también en Render,
  - ajustado el refresh de `index.html` para no reabrir el último torneo por contexto persistido.

19. Categorías juveniles / carnés:
- Ya existe el flag `categoria_juvenil` en eventos.
- Cuando la categoría es juvenil, el carné muestra:
  - fecha de nacimiento,
  - edad.
- Estado:
  - implementado y validado en local.

20. Servicio de transmisión de partidos:
- Plan funcional en `docs/PLAN_TRANSMISION_PARTIDOS.md`.
- Estado al 2026-05-03:
  - **Fase 1 COMPLETA**: `partido_transmisiones`, endpoints CRUD, Socket.io overlay, `director.html`, `overlay.html`, migraciones 064+065, UX lista transmisiones, navegación director↔lista.
  - **Fase 2 IMPLEMENTADA (pendiente prueba en Render)**: WebRTC broadcaster (`broadcast.html`) + viewer público (`viewer.html`), señalización Socket.io, endpoint público `/api/public/transmisiones/:id`, botón "Ver" en lista, botón "Transmitir" en director.
  - **Fase 3 COMPLETA**: instrucciones OBS colapsables, compartir en redes (WhatsApp/Facebook/Twitter/Copiar) con texto auto-generado.
  - **QA local 2026-05-24**: `npm run qa:transmisiones` valida creación temporal, listado, inicio, activas públicas, viewer, overlay público, actualización autenticada y limpieza.
  - **Pendiente**: prueba end-to-end en Render, TURN server para NAT estricto (Metered.ca).

21. Fixture / sincronización de fechas:
- Ya quedó corregida la sincronización de fechas de campeonato a categorías que seguían heredando esas fechas.
- Ya existe selección explícita de:
  - programación automática,
  - programación manual.
- En automático, cuando la ventana no alcanza:
  - se programan los partidos posibles,
  - el resto queda sin fecha/hora/cancha para edición manual,
  - el sistema informa el resumen de capacidad.
- La BD local fue realineada con un dump actualizado de Render para seguir validando sobre datos reales de producción.

22. Portal público / resultados y playoff:
- Ya quedó corregido el caso donde `Resultados` ocultaba partidos jugados de jornadas parciales.
- Ya se normalizó el agrupamiento de partidos eliminatorios para mostrar la ronda real de playoff en vez de `Sin jornada`.
- La pestaña pública `Playoff` ya cruza la información de:
  - `partidos`,
  - `eliminatorias`
  para publicar estado, fecha, hora, cancha, logos y penales.
- Pendiente inmediato:
  - validar en producción con `Copa Ciudad de Loja -> Abierta`,
  - revisar campeonatos de otros organizadores con jornadas parciales,
  - confirmar que no haya otra vista pública heredando el rotulado viejo de `Sin jornada`.

23. Planilla oficial compacta y BD local alineada:
- La `planilla de juego` oficial quedó compactada en vista previa y PDF.
- Ahora la impresión:
  - reduce espacios entre secciones,
  - centra mejor logos y nombres del marcador,
  - usa casillas pequeñas en blanco para `P/S`, `E` y `S`,
  - imprime solo filas con jugadores realmente cargados.
- Se dejó lista para casos de planteles altos, apuntando a `30` filas útiles con firmas técnicas incluidas.
- El bloque fue publicado en `commit 3783216`.
- Además, la BD local quedó nuevamente realineada con Render usando:
  - `database/backups/pre-render-sync-20260403-000331.custom.backup`
  - `database/backups/render-sync-20260403-000331.custom.backup`
- Estado:
  - implementado,
  - publicado,
  - datos locales alineados con producción.
24. Módulo de Facturación — Fases pendientes:

- **Fase 2 — Integración con finanzas** (próxima sesión):
  - Agregar botón "Emitir documento" en el estado de cuenta de un equipo dentro de `finanzas.html`.
  - Al hacer clic, abrir modal de nuevo documento con ítems pre-llenados desde los movimientos seleccionados.
  - Nueva tabla de enlace `documentos_pagos (documento_id, movimiento_id)` para trazabilidad.
  - Mostrar badge "Documentado" en movimientos ya vinculados a un documento.

- **Fase 3 — PDF oficial A4** (sesión posterior):
  - Plantilla PDF con: logo del emisor, datos tributarios, número de documento, tabla de ítems, totales desglosados.
  - QR visual con número y datos clave del documento (no SRI, solo referencia visual).
  - Botón "Descargar PDF" desde el modal de detalle.
  - Envío por email (requiere integración SMTP).

- **Fase 4 — SRI electrónico** (futuro, requiere certificado del cliente):
  - Generación de XML según esquema XSD del SRI Ecuador.
  - Firma digital con certificado `.p12` del contribuyente.
  - Envío al ambiente de pruebas → producción SRI.
  - Descarga del RIDE (PDF oficial autorizado por SRI).
  - Requiere: RUC activo, certificado digital vigente, clave de firma.

---

## CONTINUACIÓN — Próximos pasos para la siguiente sesión

> Última actualización: 2026-09-29. Los ítems marcados ✅ ya están implementados en `main`.

### Estado real de módulos (auditado 2026-09-29)

| Módulo | Estado |
|--------|--------|
| Facturación Fase 2 — integración con finanzas | ✅ Implementado desde 2026-05-15 |
| Facturación Fase 3 — PDF/RIDE descargable | ✅ Implementado desde 2026-05-15 |
| Finanzas en pestañas + editar/eliminar movimientos | ✅ Implementado 2026-09-25 |
| Facturación sello y firma por organizador | ✅ Implementado 2026-09-26 |
| Edición de grupos post-sorteo | ✅ Implementado 2026-09-25, confirmado en producción |
| Finanzas: utilidad por rubro + gráfico dashboard | ✅ Implementado 2026-09-27/28 — **pendiente confirmación visual** |
| Finanzas: acceso directo "Registrar premios" desde header | ✅ Implementado 2026-09-28 — **pendiente confirmación visual** |
| Portal: skeleton loader + botón Compartir en "Resultados de la jornada" | ✅ Implementado 2026-09-28 — **pendiente confirmación visual** |
| Fix cierre de inscripción por jornada (contaba jornada interna, no fechas jugadas) | ✅ Implementado y **confirmado en producción** 2026-09-29 |
| Transmisiones Fase 2 (WebRTC broadcaster/viewer) | ✅ Implementado — **pendiente prueba en Render** |
| Transmisiones Fase 3 (UX director, compartir redes) | ✅ Implementado |
| Portal público (resultados, tabla, goleadores, playoff) | ✅ Operativo |
| Titularidad y sustituciones con reglas FIFA | ✅ Implementado 2026-09-23 |
| OG tags dinámicos por organizador (`/liga/<slug>`) | ✅ Implementado 2026-09-23 |
| Backfill de `landing_slug` para organizadores | ✅ Ejecutado en producción 2026-09-23 |

### Pendientes que requieren acción del usuario

1. **Finanzas — confirmar visualmente** (sesión 27/28-sep, ver BITACORA):
   tarjeta "Utilidad por Rubro" + gráfico del dashboard, botón "Registrar
   premios" en el header de `finanzas.html`, y los 4 fixes de UX (alineación
   tabla rubros, buscador en Estado de Cuenta, título "Financiero",
   espaciado). Puppeteer no puede verificarlo (el guard de login valida
   contra el backend real).

2. **Portal público — confirmar visualmente** (sesión 28-sep): que el
   skeleton loader se perciba al entrar a `/liga/<slug>` y que el botón
   "Compartir" funcione en cada tarjeta de "Resultados de la jornada"
   (share nativo en móvil, copiar enlace en desktop). Confirmar además si
   el título "Resultados de la jornada" tiene sentido para el negocio real.

3. **Probar Transmisiones Fase 2 en Render**:
   - Abrir `transmisiones.html` en producción → crear transmisión → botón "Transmitir video" → `broadcast.html`.
   - Desde otro dispositivo: abrir `viewer.html?tx=<ID>` y verificar stream WebRTC.
   - Si falla por NAT estricto → configurar TURN server (ver ítem 5 abajo).

4. **Sello y firma facturación** — subir imagen real desde el navegador en `facturacion.html` y confirmar que el sello+firma aparecen correctamente en el PDF del recibo.

5. **Datos reales de LT&C** — completar RUC, razón social y datos tributarios en `facturacion.html` logueado como admin (la prueba de implementación usó datos ficticios).

6. **Open Graph / WhatsApp preview** — confirmar con Facebook Sharing Debugger que `/liga/<slug>` muestra el preview correcto del organizador.

7. **QA visual con login** — verificar `planilla.html` sección "Cambios" y `eventos.html` configuración de modo de sustitución (Puppeteer no tiene credenciales de organizador).

### Pendientes bloqueados por dependencia externa

- **Facturación Fase 4 — SRI electrónico**: requiere certificado digital `.p12` del cliente/organizador. No iniciar sin él.
- **PayPhone / PayPal webhooks**: requiere credenciales de producción de esas plataformas.
- **TURN server** para redes con NAT simétrico: requiere decisión de costo (Metered.ca free tier — 10 GB/mes gratis; pago a partir de ahí).

### Roadmap implementable (próximas sesiones)

1. **Mejoras portal público** — animaciones, fichas de equipo/jugador más ricas, SEO avanzado.
2. **Baloncesto QA** — prueba funcional completa: registro de partido, planilla, tabla de posiciones.
3. **TURN server** — cuando se decida el proveedor, agregar `iceServers` en `broadcast.html` y `viewer.html`.
4. **App móvil** — React Native / PWA publicable en Play Store / App Store.
5. **Onboarding comercial** — integración PayPhone / PayPal para activación automática de planes.

---

## Documentacion Operativa Vinculada
- Bitacora de sesion y continuidad: `docs/BITACORA_AVANCES.md`
- Historial de cambios implementados: `docs/CAMBIOS_IMPLEMENTADOS.md`
- Propuesta funcional original: `docs/propuestaDesarrolloSGD.md`
- Plan mobile web: `docs/PLAN_MOBILE_LT_C.md`
- Plan CMS del portal publico: `docs/PLAN_CMS_PORTAL_PUBLICO.md`
