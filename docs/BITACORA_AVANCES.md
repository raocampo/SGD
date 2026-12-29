## 2026-12-29 - Cierre del PR #1 y continuidad de seguridad T1–T12

- [PR #1: Seguridad fase 0 y 1 (T1–T12)](https://github.com/raocampo/SGD/pull/1) confirmado en GitHub como **cerrado y fusionado**, de `fix/seguridad-fase0-fase1` a `main`. Merge `04c591f2fbc09c23b74a31f7ef4d781a2f7fe72c`, realizado el **28-dic-2026 a las 13:37:24 de Ecuador** (18:37:24 UTC). El cierre del PR ya no es un pendiente.
- Entrega: doce commits, uno por tarea. T1–T10 cubren SQL/propiedad, JWT, diagnósticos, CORS, límites/cabeceras, comprobantes privados, privacidad pública, limpieza y CI. T11 (`9a6b510`) descuenta logins exitosos solo en `/login` y comprueba IPs independientes detrás del proxy; T12 (`19d144a`) documenta variables, pruebas posteriores al deploy y cambios visibles.
- Evidencia conservada del 28-dic: **66 pruebas aprobadas, 1 omitida, 0 fallos**, guards **49/49** y regresión de jornadas/logos **PASS**. CI de la entrega [aprobado](https://github.com/raocampo/SGD/actions/runs/52351645525) y CI del merge en `main` [aprobado](https://github.com/raocampo/SGD/actions/runs/52359838362), ambos comprobados al documentar este cierre.
- README, memoria, pendientes, índice, revisión técnica, estado y guía de seguridad actualizados para reflejar T1–T12 integradas. Este cierre parte de `origin/main` en `04c591f` y se publica en `docs/cierre-pr1-t1-t12`, sin modificar `main` ni reabrir el PR de seguridad.
- **Producción pendiente de comprobación:** variables `NODE_ENV`, `TRUST_PROXY=1`, `JWT_SECRET` y `CORS_ORIGINS`; aplicación de la migración 084; salud, login web/móvil, Socket.io, overlay y comprobantes. La fusión y CI no acreditan despliegue ni migraciones. Checklist en [guía de seguridad](SEGURIDAD_FASE0_FASE1.md#checklist-antes-del-deploy).
- Se conservan los pendientes anteriores: integración PostgreSQL optativa, OBS real, actualización de dependencias (16 avisos del audit del 28-dic, uno crítico), eliminatorias 082/083 y demás validaciones operativas. No se repitieron pruebas funcionales por cambios exclusivamente documentales; no se inspeccionaron `.env`, configuraciones de Railway/Vercel ni BD, ni se ejecutaron despliegues o migraciones.

## 2026-12-28 - T12: checklist de producción y revisión T1–T12

- `.env.example` conserva `TRUST_PROXY=0` local y aclara que Railway usa 1 por su proxy. Guía de seguridad con checklist de NODE_ENV/JWT/CORS/TRUST_PROXY, pruebas posteriores al deploy y cambios visibles para el cliente.
- Verificación final: `npm --prefix backend test`: **66 aprobadas, 1 omitida, 0 fallos**; `npm --prefix backend run smoke:frontend`: **49/49 PASS**; `node backend/scripts/qaPublicacionJornadas.js`: **PASS**. La omitida requiere PostgreSQL local optativo. `git diff --check` correcto.
- Merge, deploy y configuración de Railway/Vercel quedan a cargo del dueño. La entrega incluye push de la misma rama y PR hacia `main` titulado «Seguridad fase 0 y 1 (T1–T12)».

## 2026-12-28 - T11: login exitoso sin consumir el límite de fallos

- `authLimiter(options)` permite configurar el descuento de respuestas exitosas. Solo `/login` usa `skipSuccessfulRequests: true`; las otras cuatro rutas conservan su conteo completo y una instancia independiente por ruta.
- Pruebas HTTP: 12 éxitos consecutivos desde la misma IP, luego 10 fallos y bloqueo del 11.º; 12 IPs con cupos independientes mediante `X-Forwarded-For` y `TRUST_PROXY=1`; registro/bootstrap/recuperación/reseteo siguen contando éxitos. Sin cambios en Railway/Vercel ni despliegue.

## 2026-12-28 - T10: pruebas y CI; cierre de T1–T10

- npm test ya ejecuta node --test tests/*.test.js. Se adaptó el comando sugerido tests/ porque falla con MODULE_NOT_FOUND en Node 24.14.1 de Windows. Workflow CI por push/PR: Node 24, npm ci, npm test, guards y regresión de jornadas, con permisos de lectura y sin secretos/BD.
- Verificación tras npm ci: **63 aprobadas, 1 omitida, 0 fallos**; guards **49/49**; jornadas/logos **PASS**. Arranque real con configuración local existente y /salud **200**, detenido antes de limpieza; sin inspeccionar .env ni ejecutar migraciones/prestart.
- Diez tareas en rama fix/seguridad-fase0-fase1, con un commit por tarea. Revisión original y documentación de entrega/continuidad actualizadas. Sin fusión con main ni despliegue. CI remoto se consulta en GitHub Actions del commit publicado.
- Para Railway: confirmar NODE_ENV=production, JWT_SECRET privado de al menos 32 caracteres, CORS_ORIGINS explícitos y TRUST_PROXY según topología; aplicar migración 084. Pendientes de integración PostgreSQL optativa, OBS real y revisión de 16 avisos npm audit (4 moderados, 11 altos, 1 crítico), fuera de las actualizaciones de T1–T10. Las Fases 2–3 y tareas del dueño conservan su alcance.

## 2026-12-28 - T9: retirar once copias antiguas

- Búsqueda con rg sin referencias activas; la única referencia estaba en la prueba provisional de T2 y se ajustó. Retiradas las 11 copias Ant/1502 especificadas.
- Prueba node:test comprueba ausencia e inspecciona require/import/src del código activo; regresión SQL continúa aprobada. Los archivos siguen recuperables desde el historial Git.

## 2026-12-28 - T8: contacto privado de equipos

- La ficha pública deja de consultar y devolver teléfono/email. El frontend público elimina las filas dependientes; el panel autenticado de equipos conserva esos datos.
- Prueba node:test aprobada: aunque el mock de BD entregue contacto, la respuesta lo excluye y conserva datos deportivos; sin dependencia en la página pública.

## 2026-12-28 - T7: comprobantes privados

- Exclusión previa al estático (incluye rutas codificadas), descarga autenticada por ID y autorización por administrador, organización propietaria o vínculo de dirigente/equipo. Sin tokens en URL. Botón Ver del administrador descarga con Bearer y abre blob. Subidas normalizadas con extensión MIME; correo remite al panel.
- node:test: 3 aprobadas (estático, propiedad/roles/equipos, ruta autenticada y extensión). Logos públicos preservados; sintaxis del dashboard correcta. Compatibilidad de nombres legacy documentada.

## 2026-12-28 - T6: límites de autenticación y cabeceras

- Instalados express-rate-limit y helmet. Cinco rutas sensibles limitadas a 10 solicitudes/IP/15 minutos por ruta. Helmet con CSP compatible con CDN, inline actual, videos, overlay entre dominios autorizados y OBS WebSocket local. TRUST_PROXY documentado y validado, sin confianza global.
- Pruebas HTTP: intento 11 devuelve 429 sin controlador, Retry-After, cabeceras/CSP y proxies. Almacén por proceso y despliegue Vercel separado documentados; prueba OBS real pendiente. npm install informa 16 avisos de dependencias: no se aplicaron actualizaciones masivas ajenas a T1–T10.

## 2026-12-28 - T5: política CORS compartida

- Producción exige lista explícita y descarta el comodín; sin orígenes externos avisa y no emite autorización CORS. Express y Socket.io comparten la política; allowRequest también controla el handshake WebSocket. Uploads dejan de sobrescribirla con *.
- Pruebas: producción vacía/comodín, lista exacta, dominio impostor, desarrollo, cliente sin Origin y configuración de sockets. Dominios esperados documentados en .env.example y guía de seguridad.

## 2026-12-28 - T4: diagnósticos restringidos

- /testDb y /tablas requieren sesión y rol administrador, y dejan de anunciarse como rutas públicas. El módulo exporta app/httpServer para pruebas sin arrancar procesos ni conectar BD; el arranque normal se conserva.
- Prueba HTTP con middleware JWT real y BD simulada: anónimo 401, organizador 403 sin consultas, administrador 200.

## 2026-12-28 - T3: secreto JWT centralizado

- Helper único para middleware, sesiones, sockets y scripts QA. El servidor valida al arrancar: en producción falla si falta JWT_SECRET o tiene menos de 32 caracteres; desarrollo conserva el fallback con advertencia única. Ejemplo actualizado sin secreto utilizable.
- Pruebas de configuración y regresión de asociación: valores ausentes/cortos, entorno productivo, advertencia y consumidores compartidos. Railway requiere NODE_ENV=production y JWT_SECRET privado de al menos 32 caracteres; no se leyó ni modificó .env.

## 2026-12-28 - T2: listas blancas en SQL dinámico

- Categorías rechazan campos desconocidos antes del esquema/SQL y no permiten trasladar campeonato por el cuerpo. Auditoría extendida a Grupo y Partido: listas blancas y error 400. La copia histórica de categorías también se protege hasta retirarla en T9; los demás modelos interpolan campos constantes o listas filtradas.
- Pruebas node:test: 3 aprobadas, con rechazo sin consultas y valores parametrizados.

## 2026-12-28 - T1: canchas, SQL y propiedad

- Lista blanca nombre/ubicacion; claves desconocidas devuelven 400 sin SQL. Alta registra propietario efectivo; edición/borrado filtran por dueño con excepción de administrador. Migración 084: las canchas legacy sin dueño quedan reservadas al administrador.
- Pruebas node:test: 3 aprobadas (inyección, propiedad/legacy/admin y alta). Migración pendiente de aplicar al desplegar esta rama.

## 2026-12-28 - Git pull y continuidad documental

- `git pull --ff-only` completado de `dce1460` a `c79992f`. El primer intento protegió los archivos locales que habría sobrescrito. Los 64 archivos modificados y 26 nuevos coincidían con `origin/main`; se guardaron en el stash `respaldo previo a pull y continuidad 2026-12-28` y, tras el pull, se verificaron los 90 contra `HEAD`, sin diferencias. El respaldo se conserva y no necesita reaplicarse.
- Incorporado el historial de co-organizador, finanzas/planillas, transmisiones, fixture personalizado y decoración temporal de Navidad/Año Nuevo. La sincronización no confirma su despliegue actual.
- Creada la lista [Pendientes actuales](PENDIENTES_ACTUALES.md), con prioridad en migraciones 082/083 y QA integral de eliminatorias; comprobaciones fechadas de la portada; correcciones financieras por el usuario; pruebas reales de OBS y decisiones/insumos pendientes.
- Actualizados README, índice, memoria y estado. Corregidas referencias obsoletas: Banco de Loja ya corregido, seguridad de transmisiones implementada el 20-nov, TURN descartado y acceso a BD recuperado el 04-dic (sin comprobación actual).
- Verificación local: `node --test backend/tests/*.test.js` con integración PostgreSQL desactivada: **44 aprobadas, 1 omitida, 0 fallos**; `npm --prefix backend run smoke:frontend`: **49/49 PASS**; `node backend/scripts/qaPublicacionJornadas.js`: **PASS**; `node --check frontend/js/temporada.js`: **OK**.
- Sin servidores iniciados, migraciones ejecutadas ni consultas/escrituras a BD o servicios de producción. No se acreditó QA visual nuevo. Próximo bloque: confirmar despliegue/migraciones de eliminatorias y validar proyección → generación → etiqueta visible → avance → programación por ronda.

## 2026-12-24 - Decoración temporal de la portada por Navidad y Año Nuevo

- La portada LT&C muestra luces bajo el encabezado, nieve o confeti en el hero, una etiqueta de saludo y una tarjeta con mensaje y acceso a Contacto.
- Cambia sola según la hora de Ecuador: Navidad hasta el 27-dic, feliz año 2027 desde el 28-dic y Año Nuevo del 1 al 3-ene-2027. Desde el 4-ene no muestra nada ni descarga el CSS.
- El logo del encabezado lleva gorro navideño o de fiesta. Un pop-up muestra el saludo una vez al día por visitante y fase; se cierra con la X, Escape, el botón o un clic fuera.
- No aplica a las landings de organizadores (`/liga/<slug>` y `?organizador=`). Respeta la preferencia de movimiento reducido.
- Vista previa: `/?temporada=navidad`, `fin-de-anio`, `anio-nuevo` u `off`.
- Archivos: `frontend/js/temporada.js` (fechas y textos) y `frontend/css/temporada.css`. Para retirarla, borrar ambos y su `<script>` en `frontend/index.html`.
- El año del copyright de la portada ahora es dinámico. Este cambio es permanente.
- Verificado en Edge headless, escritorio y móvil, con fechas simuladas en los límites de cada fase.

## 2026-12-13 - Punto de continuidad de eliminatorias

- El código quedó publicado en `main` en `6b114ba`. Este cierre actualiza la documentación del trabajo del 11 y 12 de diciembre.
- **Fixture personalizado** se usa antes de generar la llave. El mapa guardado por categoría define la proyección y la generación. **Editar número** se usa sobre un partido existente y cambia la etiqueta sin redirigir a su ganador o perdedor. El intercambio de posiciones del 11-dic es un antecedente. [Guía operativa](GUIA_OPERATIVA_CLIENTE_LT_C.md#armar-y-programar-las-eliminatorias)
- **Verificación registrada**. 44 pruebas de backend aprobadas, una omitida por requerir PostgreSQL local y comprobación simulada del editor de 24 equipos con mejores perdedores y tercer puesto.

### Para retomar

1. Confirmar el despliegue en Railway y la aplicación de las migraciones 082 y 083. La 083 agrega la etiqueta `numero_visible` y el mapa `fixture_personalizado`.
2. En una categoría de prueba, cargar la base Interempresarial, ajustar un número y una fuente de avance, guardar y comparar la proyección y el gráfico exportable. Generar la llave con ese mapa.
3. En la llave generada, cambiar un número por uno libre. Verificar que la planilla, la programación y el enlace al cupo siguiente correspondan al mismo partido. Registrar un resultado y comprobar que el ganador avance a ese cupo.
4. En el formato de 24 equipos, cerrar los doceavos y verificar MP1 a MP4 en los cupos elegidos. Programar los cruces confirmados de la ronda siguiente.
5. Los pendientes anteriores de finanzas, planillas y transmisiones se mantienen en el cierre del 04-dic.

## 2026-12-12 - Fixture personalizado y número visible del partido

- **Editar número** guarda una etiqueta independiente. Actualiza las referencias visibles del partido y conserva sus enlaces de avance, equipos, programación y planilla. El intercambio de posiciones del 11-dic queda como antecedente histórico.
- **Fixture personalizado** permite escoger los cupos de grupo de la primera ronda, el número de cada cruce y sus fuentes para las rondas siguientes. Admite 2, 4, 8, 16, 24 o 32 equipos, con cuatro mejores perdedores en el formato de 24 y tercer puesto opcional. Incluye la base editable del fixture Interempresarial.
- El mapa se guarda por categoría y se usa tanto en la proyección como al generar los partidos. Una llave ya generada conserva sus enlaces. Las correcciones del número visible operan sobre esa llave.
- La migración 083 agrega `numero_visible` a `partidos_eliminatoria` y `fixture_personalizado` a `evento_playoff_config`. Los números y mapas históricos siguen disponibles. Pruebas de backend con 44 aprobadas y una integración local de PostgreSQL omitida. Pendiente verificar en Railway y con una categoría real. [Guía operativa](GUIA_OPERATIVA_CLIENTE_LT_C.md#diseñar-un-fixture-personalizado)

## 2026-12-11 - Cierre del trabajo de eliminatorias

### Actualización del repositorio

El primer `git pull` detectó archivos locales que la actualización habría sobrescrito. Se comprobó que coincidían con `origin/main`, incluida la migración 081, y se guardó una copia en el stash `respaldo-local-antes-de-pull-playoff-2026-12-11`. Se completó la actualización hasta `a6e2147` y se publicaron los tres cambios siguientes en `main`.

| Commit | Cambio | Comportamiento |
| --- | --- | --- |
| `f050637` | Programación por ronda | Agenda cruces con ambos equipos confirmados dentro de una franja diaria. Conserva horarios completos por defecto, evita solapes detectables en la misma llave y cancha, continúa al día siguiente e identifica los cruces que fallaron al guardar. |
| `d9cbdc7` | Fixture de la Liga Interempresarial | La plantilla reproduce los 12 cruces iniciales y sus localías para seis clasificados de cada grupo A–D. Define las fuentes de avance, los cuatro mejores perdedores en octavos y el tercer puesto opcional. La proyección, la llave generada y la gráfica usan los enlaces entre cruces. |
| `6c8f702` | Editar número | Intercambia dos posiciones de la misma ronda junto con sus enlaces de avance. Cada cruce conserva sus equipos, número general, programación y planilla. El sistema bloquea el cambio si detecta actividad en los cruces o si uno de los cupos afectados ya tiene equipo o actividad. |

### Referencias técnicas

- `frontend/eliminatorias.html` y `frontend/js/eliminatorias.js` contienen la configuración de la plantilla, el selector de ronda, el formulario de intercambio y la visualización de las fuentes de avance.
- `backend/models/Eliminatoria.js` define el fixture y sincroniza ganadores y mejores perdedores. Al programar un cruce, la creación del partido operativo y su enlace se guardan en una transacción.
- `PUT /api/eliminatorias/:id/numero` recibe `numero_actual` y `partido_numero`. Exige rol de administrador u organizador y acceso a la categoría. Valida que el número mostrado siga vigente y actualiza números y enlaces en una transacción.
- `database/migrations/082_eliminatoria_numero_original.sql` agrega `partido_numero_original` a `partidos_eliminatoria`. Este campo permite verificar la clasificación en el orden original aun cuando el organizador haya intercambiado posiciones.
- La [guía operativa](GUIA_OPERATIVA_CLIENTE_LT_C.md#armar-y-programar-las-eliminatorias) detalla la configuración, el fixture y la corrección de números. La plantilla Interempresarial se aplica al crear la llave. El intercambio se realiza directamente sobre la llave generada.

### Verificación y pendientes

- `node --test backend/tests/*.test.js` terminó con **41 aprobadas**, **1 omitida** y **0 fallos**. La prueba omitida requiere PostgreSQL local. Las pruebas enfocadas cubren cruces, fuentes de avance, cupos MP, conservación de los vínculos de los partidos e intercambio reversible.
- Las comprobaciones simuladas del programador verificaron la selección de ronda, el respeto de un horario ocupado, el cambio de día y la notificación de un fallo parcial.
- Pendiente confirmar en Railway el despliegue del código y la aplicación de la migración 082. En una categoría de prueba, verificar el intercambio, la grilla exportada, el avance a la siguiente ronda tras guardar un resultado y la programación de los nuevos cruces. Al programar, la comprobación de solapes cubre la misma llave y usa la duración ingresada.
- Los pendientes de finanzas, planillas y transmisiones continúan en el cierre del 04-dic que sigue.

## 2026-12-04 - Cierre del día y pendientes para continuar

### Estado al cerrar
- `main` = `origin/main` en `8085a82` + este cierre documental. Desplegado en Railway y verificado en producción (solo lectura): migración **`081_planilla_tecnicas_mora_arbitraje_walkover.sql`** aplicada (22:49 UTC), 6 columnas nuevas en `partido_planillas` y los **12 cargos** de arbitraje de los walkovers de la Liga InterEmpresarial creados.
- Sin cambios locales; servidor local detenido; BD local sin datos de prueba (las pruebas de finanzas corrieron en transacciones revertidas). En este equipo hay un stash `local-identico-a-remoto-2026-12-04` (copia idéntica al remoto, se puede borrar).
- Acceso a producción: `DATABASE_PUBLIC_URL` de `.env.local` funciona de nuevo (la URL vencida del 21-oct quedó resuelta). Usarla **solo en transacciones READ ONLY**; los cambios de datos van por la app o por migración.
- Preferencia nueva del usuario: **al terminar cada tarea, commit y push a `main`** sin preguntar.

### Lo realizado hoy (detalle en las dos entradas inferiores del 04-dic)
1. **Pagos registrados como cargo** (`9962428`): Banco de Loja pagó y se registraron 3 cargos (recibos 000014–000016) que subieron su deuda. Validación en backend (400 para cargo + «pago» y cargo nuevo «pagado»), formulario sin tipo por defecto con aviso de saldo, botón «Registrar pago», «Comprobante de Cargo» en el recibo de un cargo, y la app móvil crea el abono al marcar pagado un cargo. **Datos ya corregidos por el usuario:** 000014 es abono de $32 y 000015/000016 están anulados; Banco de Loja tiene saldo $0.
2. **Bimbo «debe $39»** (`c491ac5`, migración 081): el Total descontaba saldos a favor que la tabla mostraba como «Debe $0,00». Ahora:
   - El Resumen por Equipo muestra «A favor».
   - En walkover el presente paga arbitraje (regla global, decisión del usuario).
   - La planilla tiene «Multa no presentación (mora)» y «Amarillas/Rojas técnicas».
   - Antes de guardar, la planilla avisa de los pagos mayores a lo cobrado.

### Pendientes (por prioridad)

**A. Datos que corrige el usuario en la app (producción)**
1. **Bimbo**: en la planilla **FORED vs Bimbo (14-nov, partido 6820)**, poner **Amarillas técnicas = 3** en Bimbo y guardar (con motivo de edición). Hoy debe $54 y debe quedar en **$60** (solo inscripción).
2. **Moras anotadas como arbitraje**: CONSTRUGRID, FORED y MEGA SANTIAGO tienen **$15 de arbitraje a favor** y su multa por no presentación pendiente. En la planilla donde pagaron, pasar $15 de «Arbitraje» a «Multa no presentación (mora)». MEGA SANTIAGO pagó $22 de arbitraje en el 6778 (FACES vs MEGA SANTIAGO, 14-nov).
3. **Amarillas a favor pequeñas**, probablemente técnicas sin registrar: CICAL $4, VELOCITY $7, INDUGLAS $2, INDULOJA $2, IASA $1, MOTRICENTRO KIA $1. Revisar sus planillas y anotar las técnicas.
4. **Tesalia CBC** pagó $9,65 de arbitraje en su walkover (6812): ahora debe $5,35. Confirmar si es correcto.
5. Entregar a Banco de Loja la reimpresión del recibo 000014 («Recibo de Pago», abono) y descartar los PDF anteriores.

**B. Probar en producción (usuario)**
1. Finanzas → Registrar Movimiento: tipo sin valor por defecto, aviso «Hoy el equipo debe… → después de guardar…», botón «Registrar pago» en Movimientos del Equipo.
2. Planilla: campos nuevos de mora y técnicas; el aviso «Pagos mayores a lo cobrado» al guardar.
3. Resumen por Equipo e impresión: «A favor» en azul y nota explicativa.

**C. Para revisar con el usuario**
1. **Walkover en otros campeonatos**: la regla «el presente paga arbitraje» ya es global. En Copa Velocity Máster (34 walkovers) y el Barrial (17) el presente nunca pagó, y en Copa Ciudad de Loja solo 18 de 46 veces. Si se vuelve a guardar una planilla vieja de esos campeonatos, aparecerá un cargo de arbitraje nuevo. Confirmar si conviene una opción por campeonato.
2. App móvil: revisar si «marcar pagado» dejó cargos «pagado» sin abono antes del fix (saldo inflado). Son cargos con `metodo_pago = 'movil'` y estado pagado sin `pago_cargo:<id>`.
3. Planilla impresa/PDF/XLSX: las tarjetas técnicas todavía no se muestran (solo cuentan para el cobro). Decidir si se imprimen.
4. Pendientes anteriores sin cambios: pruebas del módulo de transmisiones con OBS real (lista del cierre del 24-nov), proveedor de correo, credenciales PayPhone/PayPal.

### Notas técnicas para retomar
- Consultas a producción: script de solo lectura que carga `.env.local`, abre `BEGIN TRANSACTION READ ONLY` y termina con `ROLLBACK` (se guardaba en el scratchpad, que se borra; rehacerlo con `backend/node_modules/pg`).
- QA en navegador: `puppeteer-core@23` y Brave headless en el scratchpad; token local firmado con `signAccessToken` de `services/sessionService` (el secreto JWT local es el valor por defecto) y guardado en `localStorage` (`sgd_auth_token`, `sgd_auth_user`, `sgd_auth_last_activity_at`).
- Las pruebas de planilla vía API que borran filas para restaurar el partido las bloquea la verificación de seguridad de Claude Code. Probar los modelos dentro de transacciones con ROLLBACK.

## 2026-12-04 (parte 2) - Bimbo «debe $39» con $60 de inscripción: saldos a favor, walkover, tarjetas técnicas y mora

### Qué pasaba
- Resumen por Equipo de Bimbo (Liga InterEmpresarial, Abierta): Inscripción debe $60, pero Total debe $39. El Total es todos los cargos − todos los pagos ($164 − $125), y la tabla mostraba «Debe $0,00» en rubros con **saldo a favor**: Arbitraje +$15 y T. Amarillas +$6. Así que $60 − $15 − $6 = $39.
- **Arbitraje +$15** (partido 6824, Banco de Loja no se presentó): el sistema no le cargaba arbitraje al equipo presente, pero la liga sí lo cobra (cubre la programación). Pasó en los 12 walkovers de la liga.
- **Amarillas +$6** (partido 6820 vs FORED): fueron **amarillas técnicas anotadas en mesa** (cuerpo técnico, sin jugador). La planilla no tenía dónde registrarlas, así que el pago quedó sin su cargo.
- **Mora**: el equipo que no se presentó paga su multa en la planilla de su siguiente partido. No había campo para eso y se anotaba como arbitraje (por eso CONSTRUGRID, FORED y MEGA SANTIAGO tienen arbitraje a favor y la multa pendiente).

### Decisiones del usuario
- En un walkover, **el equipo presente paga arbitraje**: regla para **todos** los campeonatos. Los cargos faltantes se crean solo en la Liga InterEmpresarial. Ojo: en Copa Velocity Máster (34 walkovers) y en el Barrial (17) el presente no pagaba; si se vuelve a guardar una planilla vieja de esos campeonatos, aparecerá ese cargo.
- Las amarillas técnicas de Bimbo las registra el usuario en la planilla del 6820.

### Cambios
- **Finanzas → Resumen por Equipo** (y su impresión): un rubro con saldo negativo muestra **«A favor $X»** en azul en vez de «Debe $0,00»; un pago sin ningún cargo ya no se oculta como «Sin cargo»; nota explicativa debajo de la tabla cuando hay saldos a favor.
- **Planilla** (`planilla.html`, `js/planilla.js`), por equipo:
  - **Multa no presentación (mora)**: abono de concepto multa (`planilla:<id>:abono:mora:<lado>`), cancela la multa por no presentación.
  - **Amarillas técnicas (cant.)** y **Rojas técnicas (cant.)**: se suman a las tarjetas del equipo para el cargo; no afectan a jugadores ni sanciones.
  - Antes de guardar, si un pago supera lo que el partido le cobra al equipo (tarjetas + técnicas, arbitraje), pide confirmación y orienta a usar los campos nuevos.
  - Los campos nuevos se bloquean y limpian con el equipo ausente, y se guardan en el borrador.
- **Backend** (`Partido.js`): walkover → ausente con multa, presente con cargo de arbitraje; técnicas en el cargo TA/TR; abono de mora; `obtenerPlanilla` devuelve costos del campeonato, técnicas y mora; snapshot de auditoría con las columnas nuevas.
- **Migración `081_planilla_tecnicas_mora_arbitraje_walkover.sql`**: 6 columnas en `partido_planillas` (también por `asegurarEsquemaPlanilla`) y los **12 cargos de arbitraje** faltantes de los walkovers de la Liga InterEmpresarial (mismo `origen_clave` que genera la planilla; protegida con `to_regclass`).

### Verificación
- Producción, solo lectura: la migración crea 12 cargos (ninguno existía). Simulado después: Bimbo queda con solo $6 de amarillas a favor (→ $0 al registrar las técnicas) y debe $60.
- Local: migración en transacción revertida; 9 pruebas de `sincronizarFinanzasPlanilla` en transacción con ROLLBACK; 7 pruebas de interfaz de la planilla y 5 del resumen (Brave headless). La prueba de punta a punta guardando una planilla vía API no se ejecutó (requería borrar filas para restaurar el partido).

### Pendiente del usuario (después del despliegue)
1. Planilla 6820 (FORED vs Bimbo): **Amarillas técnicas = 3** en Bimbo → guardar.
2. Moras anotadas como arbitraje: CONSTRUGRID, FORED y MEGA SANTIAGO (+$15 de arbitraje cada uno; fueron los ausentes de un walkover). En la planilla del partido donde pagaron, pasar $15 de «Arbitraje» a «Multa no presentación (mora)». MEGA SANTIAGO pagó $22 en el 6778.
3. Amarillas a favor pequeñas (CICAL $4, VELOCITY $7, INDUGLAS $2, INDULOJA $2, IASA $1, MOTRICENTRO KIA $1): probablemente técnicas sin registrar; revisar sus planillas.
4. Tesalia CBC pagó $9,65 de arbitraje en su walkover (6812): quedará debiendo $5,35.

## 2026-12-04 - Pago de Banco de Loja registrado como cargo: corrección de datos y bloqueo en Finanzas

### Qué pasó
- Banco de Loja (Liga InterEmpresarial 1era Edición, categoría Abierta) pagó lo que debía y se emitieron tres recibos (`MEGA/LTCOMPETENCIAS/InterEmpresas/recibos`), pero la deuda **subió** en vez de bajar.
- Los tres se registraron con **Tipo: cargo** (el valor por defecto del formulario):

| Recibo | Tipo | Concepto | Estado | Monto | Método |
|--------|------|----------|--------|-------|--------|
| REC-C001-000014 | cargo | multa | pagado | $32,00 | Transferencia |
| REC-C001-000015 | cargo | multa | pendiente | $64,00 | Transferencia |
| REC-C001-000016 | cargo | pago | pagado | $128,00 | Transferencia |

- El saldo es `cargos − abonos` (sin anulados) y el **estado de un cargo no lo descuenta**: cada «pago» sumó deuda. Los montos se duplican ($32 → $64 → $128) porque cada intento pagaba el saldo que mostraba el sistema, que crecía. Todo indica que la deuda real era **$32** y que el equipo quedó con $224 de más.
- No hubo error de cálculo: el formulario permitía guardar combinaciones sin sentido (cargo + concepto «pago», cargo + estado «pagado») e imprimía «Recibo de Pago» aunque fuera un cargo.
- Mismo defecto en la app móvil: «marcar pagado» (`PUT /api/mobile/v1/finanzas/movimientos/:id/pagar`, `Finanza.marcarMovimientoPagado`) solo cambiaba el estado del cargo y el saldo no bajaba.

### Corrección de datos en producción (la hace el usuario desde Finanzas; sin acceso a producción desde este equipo)
Finanzas → Registrar Movimiento → Equipo «Banco de Loja» → Movimientos del Equipo:
1. **Antes de tocar nada**, anotar el saldo de Banco de Loja (Estado de Cuenta) para confirmar que la deuda original era $32.
2. Recibo **000014** (cargo multa $32): ✏️ Editar → Tipo **Abono / Pago** → Actualizar. Conserva el número de recibo; al reimprimirlo sale como «Recibo de Pago» correcto.
3. Recibos **000015** y **000016**: 🗑️ Eliminar (quedan anulados, dejan de sumar y se conservan para auditoría).
4. Comprobar que Banco de Loja queda **al día** (o con el saldo real que tenía menos $32). Si la deuda original no era $32, ajustar el monto del abono 000014 a lo que realmente pagó.
5. Entregar al equipo la reimpresión del 000014 y descartar los PDF anteriores.

### Cambios en el código
- **Backend** (`backend/models/Finanza.js`): `validarCoherenciaMovimiento` rechaza (400) un cargo con concepto «pago» y crear un cargo «pagado» o convertir un abono en cargo «pagado». Al editar sí se puede marcar «pagado» un cargo existente (orden administrativo) y anular cualquier movimiento. `statusParaError` respeta `error.statusCode`.
- **App móvil** (`Finanza.marcarMovimientoPagado`): en una transacción marca el cargo y crea el **abono** por lo que falta de ese rubro (concepto + categoría), con número de recibo y `origen_clave = pago_cargo:<id>`. Si el rubro ya estaba cubierto no crea nada; repetir la llamada no duplica.
- **Formulario de Finanzas** (`finanzas.html`, `js/finanzas.js`, `css/style.css`):
  - Tipo sin valor por defecto, con etiquetas «Abono / Pago — el equipo paga (resta deuda)» y «Cargo — el equipo debe (suma deuda)».
  - Aviso en vivo: qué hace el tipo elegido y «Hoy el equipo debe $X → después de guardar: debe $Y».
  - Concepto «Pago» pasa el tipo a Abono; con Cargo, «Pago» y el estado «Pagado» quedan deshabilitados.
  - Un cargo nuevo con método de pago o referencia pide confirmación.
  - Movimientos del Equipo: resumen Cargos / Abonos / Saldo y botón **Registrar pago** (🤲$) en cargos de rubros con saldo, que deja el formulario como abono del mismo rubro por lo que falta.
  - El recibo de un cargo se titula «Comprobante de Cargo» (Tipo: «Cargo (valor por pagar)»); solo los abonos salen como «Recibo de Pago».
- Sin migración.

### Verificación (BD local, datos de prueba borrados al terminar)
- 17 pruebas de modelo: rechazos 400, saldo tras abono, corrección cargo → abono conservando el N° de recibo, anulación, abono móvil con recibo, sin duplicados y sin abono extra si el rubro ya estaba cubierto.
- 15 pruebas de interfaz (Brave headless): aviso, tipo vacío, cambios automáticos, opciones deshabilitadas, confirmación sin guardar, botón Registrar pago, sin errores JS. Títulos del recibo por tipo verificados.

### Pendiente
- **Usuario:** corregir los movimientos de Banco de Loja en producción (pasos de arriba).
- Revisar en producción si la app móvil dejó otros cargos «pagado» sin abono (saldo inflado). Consulta de solo lectura: cargos `estado = 'pagado'` con `metodo_pago = 'movil'` sin `pago_cargo:<id>`.

## 2026-11-24 - Cierre del día y pendientes para continuar

### Estado al cerrar
- `main` = `origin/main` en `40d2dd5` + este cierre documental. Sin cambios locales; servidores locales detenidos; sin datos ni archivos de prueba en la BD local (todo lo temporal se eliminó, también los archivos de `uploads/anuncios`).
- **Migración nueva: `080_transmision_anuncios.sql`.** Se aplica en el `prestart` del backend (Railway) y también la crean `TransmisionAnuncio.asegurarTabla` y `TransmisionOverlay.asegurarTabla`.

### Lo realizado hoy (detalle en las entradas inferiores del 24-nov)
1. **Página de Transmisiones rediseñada** (`411b815`): contenedor corregido (`.app-content` sin estilos → `.main-wrapper`, también en el manual), tarjetas por transmisión, filtros con contadores, selector de partido en «Nueva transmisión» y `POST /api/transmisiones/:id/reabrir`. El Panel de Director queda visible salvo en canceladas (el usuario no lo encontraba porque su transmisión estaba «Finalizada»).
2. **Panel de Director con pestañas** (`267f5c8`): estado real de la transmisión (antes siempre «EN VIVO») con Iniciar/Finalizar/Reabrir, envío automático al overlay, períodos como botones, vista previa en vivo del overlay y barra inferior en celular.
3. **Anuncios pagados con imágenes y videos/reels** (`68e561d`, migración 080): `/api/transmision-anuncios` (subida MP4/WEBM/imagen hasta 60 MB, alcance campeonato o partido, vigencia), overlay con reproductores de esquina y entretiempo, aviso por socket `overlay:publicidad`, gestión en Publicidad.
4. **Videos e imágenes locales vía OBS WebSocket** (`9b3c9f1`): `js/obs-control.js` y tarjeta en Publicidad para reproducir, mostrar y ocultar fuentes de OBS con archivos de la portátil, sin subirlos.

### Pendientes (por prioridad)

**A. Probar en producción (usuario)**
1. **Transmisiones** → Liga InterEmpresarial → ILELSA vs INDUGLAS: «Panel de Director» o «Reabrir».
2. **Panel de Director**: «+ Gol» con envío automático y la vista previa; Entretiempo; Iniciar/Finalizar desde el encabezado.
3. **Anuncios subidos** (Publicidad → Nuevo anuncio): subir una imagen y un video MP4 corto; verlos rotar en el overlay de OBS (esquina y entretiempo); pausar y eliminar. Confirmar que Railway conserva los archivos subidos (volumen de `UPLOADS_DIR`) y vigilar su espacio.
4. **Videos locales vía OBS** (solo probado contra un OBS simulado): en la portátil con OBS 28+, Herramientas → Ajustes del servidor WebSocket → Habilitar; fuentes multimedia en una escena; Panel de Director **en esa misma computadora** → Publicidad → Conectar con OBS. Brave puede pedir permiso de red local.
5. Pendientes previos sin confirmar: Finanzas → Resumen por equipo de la Liga InterEmpresarial (si «CORPORACIÓN PROAUTO» sale «Abierta · No es su categoría», cambiar la categoría del movimiento a Femenino); manual de transmisiones y sección «Partidos en vivo» de la portada y la landing; transmisión real con OBS/Prism hacia varias plataformas; campeonato de básquetbol de prueba.

**B. Necesita al usuario**
1. **URL de producción vencida** (última línea de `.env.local`, falla desde el 21-oct). Con la nueva: revisar en **solo lectura** los partidos pasados que siguen «programados» (en la copia local: 5 del Fútsala de Padres con planilla sin cerrar y 7 de Interjorgas sin planilla).
2. Decisiones: qué hacer con esos partidos; renumeración de jornadas de los eventos 16, 18, 19 y 30; cargos automáticos a equipos que solo aparecen en partidos; código de pertenencia al registrarse (en espera).
3. Mejoras ofrecidas sin respuesta: aviso de nombre parecido al crear un equipo; aviso de equipos sin categoría; quitar «URL de embed» del formulario de transmisión.

**C. Insumos externos:** proveedor de correo (Railway Hobby bloquea SMTP), credenciales PayPhone/PayPal, credenciales/contrato para QA mobile.

**D. Validaciones heredadas (lista A del 14-oct):** primer ingreso de dirigente/técnico, Usuarios y Roles en celular, resultados de la landing, póster/selector de jornadas, guardado real de categoría, permisos por rol y vínculo de jugador por cédula.

### Notas técnicas para retomar
- QA en navegador: `puppeteer-core` y Brave headless en el scratchpad (se borra entre días: `npm i puppeteer-core@23`). Backend en `:5000`, frontend con `python3 -m http.server 5500`. Detener los servidores en un comando aparte (si `kill` va junto a otros comandos, corta la ejecución).
- El `ffmpeg` del sistema no tiene H.264: para videos de prueba usar WEBM (`libvpx-vp9`).
- Para probar OBS WebSocket sin OBS: servidor simulado con `ws` (ya está en `backend/node_modules`).

## 2026-11-24 (parte 4) - Videos e imágenes locales de OBS controlados desde el Panel de Director

- **Pregunta del usuario:** ¿no sería mejor no subir los videos e imágenes, sino tomarlos de la carpeta del equipo que transmite (portátil o celular)?
- **Análisis:** los archivos subidos **no van a la BD**: se guardan en el disco del backend (`UPLOADS_DIR/anuncios`) y la BD solo guarda la ruta. Una página web (overlay o panel) **no puede leer archivos de una carpeta del equipo por su ruta**, ni siquiera dentro de OBS: el navegador lo impide. Lo viable para usar archivos locales es que **OBS** los reproduzca como fuentes y que el panel lo controle por el **servidor WebSocket de OBS** (incluido desde OBS 28). En el celular, Prism no admite este control: se usan sus propias funciones de medios. Se mantienen ambas vías: archivos locales en OBS para archivos pesados en un solo equipo, y anuncios subidos para rotación automática en cualquier equipo con fechas de campaña.
- **Implementado:** `frontend/js/obs-control.js`, cliente OBS WebSocket v5: subprotocolo `obswebsocket.json`, Hello → Identify con autenticación (`base64(sha256(base64(sha256(contraseña+salt))+challenge))`, con `crypto.subtle`), peticiones op 6/7, eventos op 5 con suscripción General, Scenes, Inputs, SceneItems y MediaInputs, y mensajes en español (contraseña incorrecta = cierre 4009, OBS cerrado, sin respuesta). En **Panel de Director → Publicidad**, tarjeta «Videos e imágenes de esta computadora (OBS)»: dirección (por defecto `ws://localhost:4455`) y contraseña, que se pueden recordar en el equipo (`localStorage`); escena elegida (recordada); lista de fuentes con tipo (video `ffmpeg_source`/`vlc_source`, imagen, presentación); **Reproducir** (`SetSceneItemEnabled` + `TriggerMediaInputAction RESTART`), **Mostrar/Ocultar**, reiniciar; ocultar el video al terminar (`MediaInputPlaybackEnded`), ocultar las imágenes tras N s, **Poner al aire** (`SetCurrentProgramScene`); refleja cambios hechos en OBS (`SceneItemEnableStateChanged`, alta o baja de fuentes). La tarjeta de anuncios pasó a llamarse «Anuncios subidos al sistema», con una nota de cuándo conviene cada opción. Manual: nueva pregunta frecuente.
- **Verificación** (no hay OBS instalado en este equipo: se probó contra un servidor que imita OBS WebSocket v5 con autenticación SHA-256 real): 13/13. Contraseña incorrecta → «Contraseña de OBS incorrecta»; conexión correcta con escenas listadas; subprotocolo y suscripción a eventos de medios; fuentes de la escena con su tipo; Reproducir muestra y reinicia el video, y al terminar se oculta solo; la imagen se oculta a los 5 s; un cambio hecho en OBS se refleja en el panel; Poner al aire cambia la escena; recuerda dirección y contraseña; si OBS se cierra, el panel lo indica; celular sin desbordes. La prueba de anuncios subidos sigue en 25/25. Guards **49/49**.
- **Para el usuario:** probarlo con OBS real (28+) en la portátil: Herramientas → Ajustes del servidor WebSocket → Habilitar y copiar la contraseña; agregar los videos como Fuente multimedia en una escena; abrir el Panel de Director **en esa misma computadora** → Publicidad → Conectar con OBS. Brave puede pedir permiso para acceder a dispositivos de la red local: aceptarlo.

## 2026-11-24 (parte 3) - Anuncios pagados con imágenes y videos/reels en las transmisiones

- **Pedido del usuario:** en la pestaña Publicidad del Panel de Director, poder agregar publicidad de quienes pagan por aparecer en las transmisiones (no solo los auspiciantes del campeonato), con imágenes y también videos cortos o reels; que la transmisión se vea profesional.
- **Migración `080_transmision_anuncios.sql`** (también la crea `TransmisionAnuncio.asegurarTabla`, y `TransmisionOverlay.asegurarTabla` agrega la columna): tabla `transmision_anuncios` (campeonato, transmisión opcional —NULL = todas las del campeonato—, anunciante, tipo `imagen|video`, `archivo_url`, ubicación `esquina|entretiempo|ambos`, `duracion_segundos` 3–120, `con_sonido`, `activo`, `orden`, `fecha_desde/hasta`) y `transmision_overlay_state.incluir_auspiciantes` (por defecto TRUE).
- **API** `/api/transmision-anuncios` (administrador u organizador dueño del campeonato vía `verificarAccesoCampeonato`): `GET ?campeonato_id&transmision_id`, `POST` multipart (`archivo`), `PUT /:id` (archivo opcional; reemplaza y borra el anterior), `DELETE /:id` (borra el archivo). La transmisión del alcance debe ser del mismo campeonato. Subida con `config/multerMedia.js`: JPG/PNG/WEBP/GIF o **MP4/WEBM** hasta **60 MB**, en `UPLOADS_DIR/anuncios` (mismo almacenamiento que los logos). Tras cada cambio se emite `overlay:publicidad` por socket (`emitOverlayEvento`) a las transmisiones del campeonato. `GET /api/public/overlay/:token` devuelve además `anuncios` activos y vigentes (hoy en hora de Ecuador).
- **Overlay** (`overlay.html`): dos reproductores, uno en la esquina durante el juego y otro en el entretiempo a pantalla completa, que mezclan anuncios y, si `incluir_auspiciantes`, los auspiciantes. Imágenes por sus segundos (auspiciantes con los segundos generales); videos hasta terminar con tope en sus segundos; un solo video se repite; reels verticales caben en ambos. El video se reproduce sin sonido salvo `con_sonido` (OBS permite sonido automático; si un navegador lo bloquea, se reproduce mudo). El reproductor oculto se detiene (sin audio de fondo). Al recibir `overlay:publicidad` recarga la publicidad.
- **Panel de Director → Publicidad:** tarjeta «Anuncios de la transmisión» con miniatura (imagen o video), anunciante, ubicación, segundos, sonido, alcance y vigencia (marca «Venció…» o «Desde…»), interruptor activar/pausar, editar y eliminar; formulario «Nuevo anuncio» con vista previa, **duración detectada del video**, alcance (todo el campeonato o solo este partido), fechas, sonido y **subida con barra de progreso**. Nuevo interruptor «Incluir a los auspiciantes del campeonato». Manual: pregunta frecuente sobre anuncios.
- **Verificación** (BD local; videos WEBM e imagen generados con ffmpeg; todo eliminado al final, filas y archivos): 25/25. API: imagen y video creados; formato no admitido, sin anunciante y vigencia invertida → 400; organizador ajeno → 403; transmisión de otro campeonato → 400; un video «solo este partido» no aparece en otra transmisión; el overlay público excluye pausados y vencidos. Overlay real a 1920×1080: la esquina rota entre video (reproduciéndose) e imagen con etiqueta «Publicidad»; en el entretiempo el video ocupa la pantalla y la esquina se detiene; un anuncio nuevo llega al overlay por socket sin recargar. Panel: lista con el vencido marcado, interruptor de auspiciantes, subida desde el formulario con duración detectada y vista previa, pausar y eliminar; celular sin desbordes. Migración validada en una transacción descartada. Guards **49/49**, asociación **12/12**, móvil **22/22**.
- **Para el usuario:** los videos se guardan en el disco del backend, igual que los logos; si se suben muchos, vigilar el espacio del volumen en Railway. Para OBS se recomienda MP4 (H.264) o WEBM de hasta ~30 s.

## 2026-11-24 (parte 2) - Panel de Director: pestañas, envío automático y vista previa

- **Pedido del usuario (captura de producción):** mejor distribución del Panel de Director, con pestañas y mejor experiencia.
- **Problemas encontrados además del diseño:** (1) el distintivo **«EN VIVO»** aparecía siempre al conectar, aunque la transmisión estuviera programada o finalizada; (2) goles, minuto y texto **no llegaban al overlay** hasta pulsar «Enviar ahora», al final de una página larga; (3) no había vista previa de lo que ve OBS.
- **Implementado** (`director.html`, nuevo `css/director.css`; se conservan ids y funciones): **encabezado fijo** con el partido, el **estado real** de la transmisión y su acción (Iniciar / Finalizar / Reabrir con confirmación), la conexión, **Envío automático** y **Enviar al overlay**. **Pestañas:** *En vivo* (marcador grande con «+ Gol» y «−», minuto con ±1, períodos como botones —Entretiempo destacado—, texto de evento con botones rápidos, reinicio a 0-0), *Publicidad*, *Overlay y OBS* (URL con Copiar, qué se ve, guía corta y enlace al manual) y *Compartir* (redes y cámara del navegador). Recuerda la última pestaña. **Envío automático** (activado por defecto, preferencia por navegador): cada cambio se envía a los 450 ms; si se apaga, aviso «Cambios sin enviar» hasta pulsar Enviar. Mientras hay cambios propios pendientes, el estado que llega por socket no los pisa. **Columna lateral fija** con la **vista previa en vivo del overlay** (iframe a 1920×1080 escalado) y el resumen del último envío. En celular, los controles van primero y hay una barra inferior con «Enviar al overlay». El manual se actualizó con los nombres nuevos.
- **Verificación** (BD local, transmisión temporal programada de la organizadora 2, eliminada al final): 15/15. Encabezado con el partido; estado «PROGRAMADA» con botón Iniciar; 4 pestañas; socket conectado; vista previa con la URL del overlay y actualizada a 2-1; tres clics de gol guardan 2-1 en la BD sin pulsar Enviar; Entretiempo guarda período y pantalla, y 2.º tiempo la quita; con el envío automático apagado aparece el aviso y no se guarda hasta pulsar Enviar; recuerda pestaña y preferencia; Iniciar desde el panel → EN VIVO en la BD y botón Finalizar; celular sin desbordes (tarjetas dentro de la pantalla) y con barra inferior. Guards **49/49**.

## 2026-11-24 - Transmisiones: nueva página, selector de partido y Reabrir

- **Reporte del usuario (producción, capturas):** la página de Transmisiones necesita mejor diseño; creó una transmisión y no encontraba el Panel de Director para probar.
- **Causas:** (1) `transmisiones.html` usaba el contenedor `.app-content`, que **no tiene estilos** en `style.css` (en ventanas medianas la barra superior y el contenido quedaban angostos a la izquierda); el mismo error estaba en `ayuda-transmisiones.html`. (2) Tabla sin formato y acciones solo con íconos. (3) El botón del Panel de Director solo aparecía en borrador, programada o en vivo; la transmisión del usuario figuraba **Finalizada** (solo el botón «Finalizar» pone ese estado, así que la finalizó en una prueba) y no había forma de reabrirla.
- **Implementado:** contenedor `.main-wrapper` en ambas páginas. Página nueva (`transmisiones.html`, `css/transmisiones.css`, `js/transmisiones.js`): encabezado con «Manual» y «Nueva transmisión», guía de 4 pasos plegable, selector de campeonato y filtros con contadores (Todas, En vivo, Programadas, Finalizadas), y **una tarjeta por transmisión** con estado, partido, título, jornada, fecha, plataformas enlazadas y botones con texto: **Panel de Director** (siempre, salvo canceladas), Iniciar / Finalizar / **Reabrir**, Editar, Cancelar y Destacar, con confirmación. Orden: en vivo, programadas por fecha, finalizadas. `POST /api/transmisiones/:id/reabrir` (`PartidoTransmision.reabrir`): finalizada o cancelada vuelve a programada, conservando enlaces y overlay; dueño o administrador; 409 en otros estados. «Nueva transmisión» abre un **selector de partido** del campeonato (búsqueda por equipo, jornada o grupo; oculta los jugados salvo que se pida; marca los que ya tienen transmisión) que abre el formulario directamente. `js/transmision.js` emite `transmision:cambio` al guardar o cambiar de estado, y la lista se refresca sola. Manual: nueva pregunta frecuente sobre «Reabrir».
- **Verificación** (BD local, transmisiones temporales de la organizadora 2 en el campeonato 8, eliminadas al final): 15/15. Barra superior a todo el ancho; tarjeta finalizada con Panel de Director y Reabrir; programada con 2 plataformas e Iniciar; contadores 2/0/1/1; reabrir desde la tarjeta → Programada; reabrir con organizador ajeno → 403 y sobre programada → 409; selector de partido con búsqueda que abre el formulario; celular sin desplazamiento horizontal; manual con el contenedor corregido. Guards **49/49**.
- **Para el usuario:** en producción, abrir Transmisiones → Liga InterEmpresarial → pestaña Finalizadas → **Reabrir** la de ILELSA vs INDUGLAS (o usar directamente **Panel de Director**, ya visible). Ahí está la URL del overlay para OBS y el control del marcador.

## 2026-11-23 - Cierre del día y pendientes para continuar

### Estado al cerrar
- `main` = `origin/main` en `080b613` + este cierre documental. Sin cambios locales; sin datos de prueba en la BD local (todo lo temporal se eliminó). Sin migraciones nuevas (última: `079`). Servidores locales detenidos.

### Lo realizado hoy (detalle en las entradas inferiores del 23-nov)
1. **Postales de posiciones por grupo** (`f471aea`): una postal por grupo con «GRUPO X», título y auspiciantes; imagen por grupo y PDF con una página por grupo. **Confirmado en producción.**
2. **Llave proyectada** (`8239b3e`): Playoff / Llave muestra la llave con la configuración guardada y las posiciones actuales antes de generarla; no guarda nada. **Confirmado en producción.**
3. **Marcas de clasificación en las postales** (`e16ff83`): verde clasifica, naranja fuera de clasificación, rojo «ELIMINADO», con leyenda. **Confirmado en producción.**
4. **Manual interactivo de transmisiones** (`1b06c21`): `ayuda-transmisiones.html`, enlazado desde Transmisiones, el formulario y el Panel de Director.
5. **Partidos en vivo en la portada y la landing** (`46facfa`): `GET /api/public/transmisiones/en-vivo` y sección «Partidos en vivo» en `index.html`.
6. **Finanzas respeta la categoría del equipo** (`1724bc9`): caso CORPORACIÓN PROAUTO (Femenino) mezclado con la Abierta.

### Pendientes (por prioridad)

**A. Revisar o corregir en producción (usuario)**
1. Finanzas → Resumen por equipo de la Liga InterEmpresarial: si «CORPORACIÓN PROAUTO» sale «Abierta · No es su categoría», cambiar la categoría de ese movimiento a **Femenino** (o anularlo si sobra). Después, la Abierta debería contar 28 equipos en el cuadro por categoría.
2. Abrir el manual de transmisiones y, al iniciar una transmisión, ver la sección «Partidos en vivo» en la portada y en la landing del organizador.
3. Recargar el Panel de Director y `broadcast.html` antes de transmitir (permisos del 20-nov).
4. Pendientes del 09-nov aún sin confirmar: transmisión real con OBS/Prism hacia YouTube, Facebook y TikTok con overlay, entretiempo y auspiciantes con logo; campeonato de básquetbol de prueba; pantallas en celular (Nuevo Campeonato por secciones, planilla de dirigente, modales de Facturación, bienvenida del jugador).

**B. Necesita al usuario**
1. **URL de producción vencida** (última línea de `.env.local`, falla desde el 21-oct). Con la nueva: revisar en **solo lectura** los partidos pasados que siguen «programados» (en la copia local: 5 del Fútsala de Padres con planilla sin cerrar y 7 de Interjorgas sin planilla).
2. Decisiones: qué hacer con esos partidos; posible renumeración de jornadas de los eventos 16, 18, 19 y 30; cargos automáticos a equipos que solo aparecen en partidos de una categoría; código de pertenencia al registrarse (en espera).
3. Mejoras ofrecidas y no pedidas aún: aviso de nombre parecido al crear un equipo; aviso de equipos sin categoría en Equipos; quitar el campo «URL de embed» del formulario de transmisión (el portal no lo usa).

**C. Insumos externos:** proveedor de correo (Railway Hobby bloquea SMTP), credenciales PayPhone/PayPal, credenciales/contrato para QA mobile.

**D. Validaciones heredadas (lista A del 14-oct):** primer ingreso de dirigente/técnico, Usuarios y Roles en celular, resultados de la landing, póster/selector de jornadas, guardado real de categoría, permisos por rol y vínculo de jugador por cédula.

## 2026-11-23 (parte 4) - Finanzas: movimientos y resumen respetan la categoría del equipo

- **Reporte del usuario (producción, Liga InterEmpresarial):** el resumen por equipo muestra «CORPORACIÓN PROAUTO» repetido junto a «CORPORACIÓN PROAUTO(MIRASOL)». Al principio se supuso un registro duplicado; el usuario aclaró que **«CORPORACIÓN PROAUTO» es un equipo de la categoría Femenino** y que el sistema lo mezcla con la Abierta. Es el caso del aviso del 12-nov (Abierta: 29 equipos contra 28 inscritos; esperado $2.850 = 28 × $100 + $50).
- **Causas encontradas en el código:** (1) el formulario de movimientos listaba **todos** los equipos del campeonato sin importar la categoría elegida, así que ambos PROAUTO aparecían juntos; (2) la categoría del formulario **conservaba la del movimiento anterior**, de modo que un movimiento del equipo del Femenino podía guardarse con la Abierta; (3) el backend solo verificaba que la categoría fuera del campeonato, **no que el equipo estuviera en ella**; (4) el resumen por equipo agrupaba por equipo y campeonato, **sin categoría**, así que el error no se veía. No se pudo confirmar en producción qué movimiento quedó con la Abierta (URL de producción vencida).
- **Corrección:** `Finanza.obtenerCategoriasEquipo` / `resolverCategoriaMovimiento`: en movimientos **manuales** la categoría debe ser una en la que el equipo participa (inscrito en `evento_equipos` o con partidos); si no, 400 «El equipo «X» no pertenece a la categoría «Y». Está en: …». Sin categoría y con una sola posible, se asigna esa. Al editar solo se valida si cambia la categoría, así que los movimientos viejos se pueden anular o editar. Los movimientos de planilla y del sistema no cambian. Formulario: con categoría elegida solo lista sus equipos; sin categoría muestra «Equipo — Categoría»; al elegir el equipo pone su categoría; al editar se conserva el equipo del movimiento. Resumen por equipo: una fila por equipo y categoría, columna **Categoría** (también en el impreso, con conteos por equipo) y aviso **«No es su categoría»** si los movimientos están en una categoría ajena. `GET /api/equipos` devuelve `evento_ids`.
- **Verificación** (BD local, categoría «QA Femenino» y equipo temporal en la Liga InterEmpresarial, todo eliminado al final): 13/13. Movimiento con categoría ajena → 400 con el mensaje; sin categoría → se asigna Femenino; el equipo real de la Abierta sigue registrando normal; un movimiento viejo mal registrado aparece en el resumen como «Abierta · No es su categoría» y el equipo real sin aviso; se corrige cambiando su categoría a Femenino; volver a la Abierta → 400; editar sin cambiar categoría → 200. Navegador: con la Abierta no aparece el equipo del Femenino; sin categoría se ve «— QA Femenino»; al elegirlo se pone su categoría; el resumen muestra la columna y el aviso. Guards **49/49**, asociación **12/12**, móvil **22/22**.
- **Para el usuario (producción):** Finanzas → Resumen por equipo de la Liga InterEmpresarial. Si «CORPORACIÓN PROAUTO» aparece en «Abierta · No es su categoría», abre ese movimiento en Movimientos y cámbiale la categoría a **Femenino** (o anúlalo si sobra). Después, la Abierta debería contar 28 equipos en el cuadro por categoría.

## 2026-11-23 (parte 3) - Manual de transmisiones y partidos en vivo en la portada

- **Confirmado por el usuario:** las postales de tablas con las marcas de clasificación funcionan (entrada inferior). Se le explicó cómo configurar una transmisión (enlace público por plataforma, clave solo en OBS/Prism, overlay, Iniciar/Finalizar) y que se pueden transmitir varios partidos a la vez (una emisión, directo y clave por partido; TikTok y Twitch, uno por cuenta; internet de subida suficiente).
- **Manual interactivo** (`1b06c21`): nueva página `ayuda-transmisiones.html` (+ `js/ayuda-transmisiones.js`, `css/ayuda-transmisiones.css`), para administrador y organizador (los demás roles quedan fuera por la regla general de `canAccessPage`). Incluye paso a paso de 7 pasos con casillas, barra de avance y apertura automática del siguiente (guardado en `localStorage`, opcional); pestañas para obtener enlace y clave en YouTube, Facebook, TikTok y Twitch; guía de OBS y Prism (PC y celular); explicación de cada campo del formulario (la «URL de embed» no la usa el portal); varios partidos a la vez con **calculadora de internet de subida** (partidos × plataformas × calidad, servicio de retransmisión, margen del 50 % y veredicto con la velocidad medida); preguntas frecuentes con buscador; y lista imprimible para el día del partido (imprime solo esa sección). Accesos: botón «Manual de transmisiones» en Transmisiones, «¿De dónde saco el enlace?» en el formulario del partido (que ahora aclara «enlace público, no la clave») y enlace en el Panel de Director. Verificado: avance persistente, pestañas, calculadora (2 partidos × 2 plataformas × 1080p = 24 Mbps; recomienda 36; con 20 medidos dice «No alcanza»), buscador, celular sin desplazamiento horizontal, un dirigente es redirigido a su portal.
- **Pedido:** ver los partidos desde la página principal y desde la landing de cada organizador. **Análisis:** el estado en vivo solo aparecía dentro del detalle de un campeonato (tarjeta del partido y una tarjeta «Próxima transmisión» con una sola transmisión destacada de todo el sistema, sin filtrar por organizador).
- **Implementado** (`46facfa`): `GET /api/public/transmisiones/en-vivo?organizador_id=` (`PartidoTransmision.listarPublicasEnVivo`): transmisiones **en vivo** y **programadas próximas** (de 3 horas atrás a 7 días, con al menos un enlace; sin fecha programada, por la fecha del partido) de campeonatos públicos (inscripción, en curso, finalizado), con equipos, logos, campeonato y categoría; sin borradores; máximo 12. `index.html`: sección «Partidos en vivo» antes de «Torneos», visible solo si hay transmisiones; tarjeta por partido con «EN VIVO» o fecha, equipos con logo o inicial, un botón por plataforma y «Ver campeonato» (abre el detalle). En la landing (`?organizador=` o `/liga/<slug>`) muestra solo los partidos de ese organizador. Se actualiza cada minuto.
- **Verificación** (BD local, transmisiones temporales creadas por la API y eliminadas al final): portada con 1 en vivo (2 plataformas) y 1 programada de otro organizador; landing de la organizadora 2 solo con la suya; el borrador no aparece; «Ver campeonato» abre el detalle; celular sin desplazamiento horizontal. Guards **49/49**.
- **Para el usuario:** al iniciar una transmisión en producción, la portada y la landing del organizador la mostrarán sola. Para que aparezca como «próxima», guárdala como programada con enlace y fecha/hora.

## 2026-11-23 (parte 2) - Postales de posiciones: clasificados, fuera y eliminados

- **Confirmado por el usuario en producción:** la llave proyectada y las postales por grupo funcionan (entrada inferior).
- **Pedido:** en las postales falta distinguir a los equipos eliminados según la configuración de la categoría.
- **Causa:** `tablasplantilla.js` ya asignaba `tblp-clasifica`, `tblp-fuera` y `tblp-eliminado`, pero `tablasplantilla.css` no tenía estilos para esas clases, así que todas las filas se veían iguales. Además «clasifica» se deducía de la posición en la lista, en lugar de usar la marca del backend.
- **Corrección:** el estado sale de las marcas que calcula `aplicarEstadoClasificacionTabla` en el backend (cupos `clasificados_por_grupo` del grupo o de la categoría, eliminados manuales o automáticos por no presentación, edición manual de la tabla), con los colores de la página de Tablas: **verde** = clasifica (borde y círculo de posición), **naranja atenuado** = fuera de clasificación, **rojo oscuro** = eliminado (fila roja, nombre tachado y rótulo «ELIMINADO» con el motivo como título). Debajo de la tabla, una leyenda «Clasifican N · Fuera de clasificación · Eliminado» (solo los estados presentes). Bordes y fondos sólidos para que html2canvas los capture igual en la imagen y el PDF.
- **Verificación** (BD local, evento 8 de Copa Ciudad de Loja: 4 grupos, 4 cupos, 7 eliminados): marcas iguales a las del backend en los 4 grupos (A: 4 clasifican, 2 eliminados; B: 4, 1 fuera, 1 eliminado; C: 2 clasifican porque 3 de 5 están eliminados; D: 4, 1, 1), motivos en los rótulos («No paga cuentas», «5 no presentaciones»…), y captura real de html2canvas con fondo Deportivo y Nocturno. Guards **49/49**.

## 2026-11-23 - Postales de posiciones por grupo y llave proyectada

- **Pedido del usuario (capturas de producción, Liga InterEmpresarial / Abierta):** (1) la postal de posiciones junta todos los grupos en una sola imagen y el rótulo dice solo «GRUPO», sin letra: debe salir una postal por grupo, con título y auspiciantes; (2) en Playoff / Llave aparece «No hay llave creada» aunque la clasificación ya está configurada: quiere verla y compartirla mientras se va formando.
- **(1) Causa del rótulo:** `tablasplantilla.js` leía `g.nombre` y `g.grupo_letra`, pero `GET /api/tablas/evento/:id/posiciones` entrega cada grupo como `{ grupo: { nombre_grupo, letra_grupo, clasificados_por_grupo }, tabla }`, así que quedaba «Grupo » vacío. Los clasificados (fondo de las filas que pasan) también se tomaban solo de la categoría.
- **(1) Corrección** (`frontend/js/tablasplantilla.js`, `tablasplantilla.html`, `css/tablasplantilla.css`): con grupos, la postal principal muestra el primero y se agrega una copia completa (cabecera, «TABLA GENERAL», «GRUPO X» en una pastilla grande, tabla y auspiciantes, con el fondo elegido) por cada grupo. Las copias se rehacen al cambiar datos, fondo o imagen personalizada. «Exportar imagen» descarga una imagen por grupo (`tabla-posiciones-evento-N-grupo-a.png`…), cada postal tiene «Descargar esta imagen», y el PDF lleva una página por grupo. Sin grupos, todo sigue como antes. Goleadores, tarjetas y fair play sin cambios.
- **(2) Llave proyectada:** `GET /api/eliminatorias/evento/:id/proyeccion` (administrador u organizador del campeonato; 403 si es ajeno). Usa la configuración guardada (`obtenerConfiguracionPlayoff`) y llama a `generarBracketDesdeGrupos` con `simular: true`: la llave se arma con la misma lógica que la real (cruces de grupos, tabla única, plantillas especiales, tercer puesto) y la transacción termina en **ROLLBACK**. El esquema se asegura antes, fuera de la transacción, para que el ROLLBACK no deshaga DDL. Con reclasificaciones pendientes también se proyecta (esos cupos quedan «Por definir»). No aplica si ya hay llave, si el playoff no sale de grupos o en modo manual asistido (responde el motivo). La respuesta devuelve solo lo necesario para dibujar, con ids negativos y `proyectado: true`.
- **Frontend** (`js/eliminatorias.js`): si no hay llave, Playoff / Llave muestra la proyectada con un aviso («Llave proyectada con la configuración guardada y las posiciones actuales…»), tarjetas punteadas con la etiqueta «Proyectado» y sin botones de resultado, programación, planilla ni edición. La proyección se guarda aparte (`eliminatoriaState.proyeccion`), así que la programación automática, la edición y el sembrado manual no la toman por una llave real. La plantilla para publicar titula «… - PLAYOFF PROYECTADO (al dd/mm/aaaa)» y se puede exportar y compartir.
- **Verificación** (BD local, backend `:5000`, frontend `:5500`, como administrador): postales del evento 27 (4 grupos) → 4 postales «Grupo A…D» con título y auspiciantes, fondo aplicado a todas, 4 descargas PNG con su letra, descarga individual y PDF. Proyección: eventos 27 y 28 → 16 cruces (tabla única: G1 vs G12…); evento 9 (ya tiene llave) → «existe llave»; evento 17 (origen evento) → motivo; organizador ajeno → 403; simulación de cruces de grupos sobre el evento 9 → 16 slots «1A vs 8B…» y la llave real intacta. Conteo antes y después: `partidos_eliminatoria` 63 y `partidos` 815, **sin cambios**. Navegador: aviso, 16 tarjetas «Proyectado», 0 botones de acción, exportación de imagen correcta. Guards **49/49**, asociación **12/12**, móvil **22/22**. En local no se ven logos de equipos ni de auspiciantes porque esos archivos solo existen en producción (404 en local).
- **Para el usuario:** en producción, abrir Postales de Tablas de la Liga InterEmpresarial / Abierta (una postal por grupo con su letra) y Playoff / Llave de esa categoría (llave proyectada). La proyección cambia con cada resultado; para programar y registrar resultados hay que generar la llave como siempre.

## 2026-11-20 - Cierre del día y pendientes para continuar

### Estado al cerrar
- `main` = `origin/main` en `7f6136a` + este cierre documental. Sin cambios locales; sin datos de prueba en la BD local (transmisiones temporales eliminadas). Sin migraciones nuevas (última: `079`).

### Lo realizado hoy
1. **Sanciones en orden cronológico** (`3c44e16`): las suspensiones se cumplen por fecha de juego, no por jornada; la planilla de un partido por jugar coincide con el Reporte de Sanciones y la tarjeta del equipo (caso LojaSystem / Melvin Quilca). **Confirmado en producción por el usuario.**
2. **Novedades por equipo en la planilla** (`3c44e16`): sancionados y saldo al día del partido (inscripción, arbitraje, multas), también en la vista previa oficial y el PDF; el dirigente/técnico ve solo el saldo de su equipo. Corregido el desborde de la captura en celular.
3. **Seguridad de transmisiones** (`bddf01c`, pendiente B.1 cerrado): propiedad del organizador en todas las rutas de transmisión y overlay, sin `overlay:update` anónimo por socket, broadcaster WebRTC con token.
4. **Revisión de BD en solo lectura** (autorizada por el usuario, sin cambios): **producción no accesible**, porque la URL de `.env.local` es del 10-oct y falla la contraseña desde la rotación del 21-oct. Se revisó la copia local (producción al 05-oct):
   - 30 partidos con fecha pasada siguen «programados». Destacan Interjorgas Financiero / Abierta (7, entre 07-jun y 30-ago, sin planilla) y 5 partidos del Fútsala de Padres (eventos 27, 29 y 30, junio) **con planilla cargada pero sin cerrar**: no cuentan para la tabla ni las sanciones. Los 11 de la Liga InterEmpresarial (02/03-oct) probablemente se jugaron después de la copia. Resto: Copa Ciudad de Loja Master (1, dic-2025), Copa Velocity U35/U40/U50 (4, ago–sep), Barrial Senior (1, jul), Fútsala Abierta Femenino (1, jun).
   - Cargos de inscripción a equipos no inscritos en la copia: solo GALÁCTICOS S.C. (campeonato 7, $20, manual, sin categoría). El caso de la Liga InterEmpresarial (29 vs 28) es posterior a la copia.

### Cómo retomar
- En otro equipo (MEGA no sincroniza `.git`): `git fetch origin`; si `git diff --stat origin/main` sale vacío, `git reset origin/main`. Si no, revisar antes.
- Leer `docs/MEMORIA_PROYECTO.md`, sección «Para retomar».

### Pendientes (por prioridad)

**A. Necesita al usuario**
1. **Actualizar la URL de producción** en la última línea de `.env.local` (Railway → Postgres → Connect → URL pública). Con eso, repetir en **solo lectura**: equipo del aviso de la Liga InterEmpresarial y su origen (manual/sistema), y la lista vigente de partidos pasados sin cerrar.
2. Recargar el Panel de Director y `broadcast.html` antes de la próxima transmisión (versión con permisos nuevos).
3. Pendientes del 09-nov aún sin confirmar: transmisión real con OBS/Prism hacia YouTube, Facebook y TikTok con overlay, entretiempo y auspiciantes con logo; TikTok con LIVE; campeonato de básquetbol de prueba; Nuevo Campeonato por secciones, planilla de dirigente en solo lectura, modales de Facturación en celular, bienvenida del jugador.
4. Revisar en producción el bloque de sancionados/saldo de la planilla con un partido real.

**B. Decisiones del usuario**
1. Cargos automáticos de inscripción a equipos que solo aparecen en partidos (según A.1).
2. Partidos pasados «programados»: cerrar los 5 del Fútsala que ya tienen planilla; decidir el resto (no jugados, reprogramar o dejar). Posible renumeración de jornadas de los eventos 16, 18, 19 y 30.
3. Código de pertenencia al registrarse (en espera).

**C. Insumos externos:** proveedor de correo (Railway Hobby bloquea SMTP), credenciales PayPhone/PayPal, credenciales/contrato para QA mobile.

**D. Validaciones heredadas (lista A del 14-oct):** primer ingreso de dirigente/técnico, Usuarios y Roles en celular, resultados de la landing, póster/selector de jornadas, guardado real de categoría, permisos por rol y vínculo de jugador por cédula.

## 2026-11-20 (parte 2) - Transmisiones: propiedad del organizador y sockets autenticados

- **Confirmado por el usuario en producción:** el Reporte de Sanciones ya muestra a los sancionados y ya no depende del número de jornada (entrada inferior). Cerrado.
- **Pendiente B.1 (seguridad del overlay), ampliado al revisar el código:** ninguna ruta de transmisiones ni de overlay comprobaba que el campeonato fuera del organizador. Cualquier organizador con sesión podía ver, editar, iniciar, finalizar, cancelar o destacar transmisiones ajenas y cambiar su marcador o publicidad, con solo probar ids (son secuenciales). Además el socket reenviaba `overlay:update` sin autenticación, y `webrtc:broadcaster-join` permitía a cualquiera reemplazar al broadcaster del modo cámara y emitir su propio video a los espectadores.
- **Corrección:** `services/transmisionAcceso.js` (nuevo): el campeonato se toma del partido de la transmisión y se valida con `organizadorPuedeAccederCampeonato` (el administrador no se restringe; el co-organizador entra con la identidad del titular). Aplicado a `GET/PUT /api/transmisiones/:id`, `iniciar`, `finalizar`, `cancelar`, `destacar`, el listado por campeonato, `GET/POST /api/partidos/:id/transmision` y `GET/PUT /api/transmisiones/:id/overlay` + `reset`: 403 si es ajena, 404 si no existe. Al crear, el campeonato sale del partido (antes se aceptaba el del cuerpo); al editar, un `campeonato_id` del cuerpo también debe ser propio. Socket: se quitó el reenvío `overlay:update` (el Director ya guarda por `PUT`, que emite el estado) y se quitó también su envío desde `director.html`. `webrtc:broadcaster-join` exige el token de sesión (misma resolución que `requireAuth`) y la propiedad; `broadcast.html` envía el token y, si lo rechazan, muestra el aviso y detiene la emisión. Sin migración. Rutas públicas (overlay por token, viewer, portal) sin cambios.
- **Verificación** (BD local, backend `:5000`, transmisión temporal en el partido 6000 del campeonato 8, eliminada al final): 29/29 comprobaciones, entre ellas: organizador ajeno (id 9) → 403 en las 12 rutas; dueña y administrador → 200; inexistente → 404; campeonato tomado del partido aunque el cuerpo diga otro; `campeonato_id` ajeno al editar → 403; `overlay:update` de un socket anónimo ya no llega al overlay; el `PUT` de la dueña sí llega; broadcaster sin token o de un organizador ajeno → rechazado, dueña → aceptado y el espectador avisado. Navegador: Panel de Director como dueña → «Enviar» guarda y el overlay muestra 3-1. Guards **49/49**, asociación **12/12**, móvil **22/22**.
- **Para el usuario:** si la app móvil u otra herramienta usaba `overlay:update` por socket, debe usar el `PUT` autenticado (en este repo nadie más lo usaba). Antes de transmitir, recargar el Panel de Director y `broadcast.html` para tomar la versión nueva.

## 2026-11-20 - Sanciones en orden cronológico y novedades por equipo en la planilla

- **Pedido del usuario (con capturas de producción):** (1) en la planilla, por cada equipo, mostrar los jugadores sancionados, las multas y el saldo al día del partido; (2) LojaSystem (Liga InterEmpresarial / Abierta) tiene a Melvin Quilca suspendido por roja directa en la planilla contra Municipio de Loja («2 partidos pendientes»), pero no aparece en el Reporte de Sanciones ni en la tarjeta del equipo.
- **Causa de (2):** las tres pantallas usan `calcularEstadoDisciplinarioEquipo`, pero la planilla corta el cálculo en el partido abierto, y los partidos se ordenaban **por número de jornada**, no por fecha. Con partidos jugados fuera de orden (aplazados), una sanción se daba por cumplida con partidos jugados antes de la tarjeta, o se seguía exigiendo en un partido que va después. En la misma captura, García Vélez (Municipio) figura suspendido en el reporte y habilitado en la planilla: mismo origen. No se consultó la BD de producción (permiso denegado); el diagnóstico sale del código y de la BD local, que tiene 76 equipos con partidos fuera del orden de jornadas.
- **Corrección** (`models/Partido.js`): `ordenarPartidosCronologicamenteDisciplina` ordena por fecha y hora; un partido sin fecha (históricos) se ubica junto al último con fecha de su jornada o anterior. En la planilla de un partido **por jugar** el estado es el del día (todos los jugados, igual que el reporte y la tarjeta, aunque la fecha programada haya quedado atrás por un aplazamiento); en uno **ya jugado**, el de los partidos jugados antes de él.
- **Efecto en la BD local:** cambian 2 de 3 303 jugadores, ambos a lo correcto: evento 21, roja directa en la J4 jugada el 20-jun después de la J5–J7 (antes 0 pendientes, ahora 2); evento 29, roja en un partido del 04-jun con un solo partido jugado después (antes 0, ahora 1). En producción, el reporte y las tarjetas pueden mostrar cambios similares.
- **Novedades por equipo en la planilla:** encima de la tabla de cada equipo, «Sancionados (n)» con número, nombre, motivo y partidos pendientes, y «Saldo al dd/mm/aaaa» por inscripción, arbitraje, multas y total. El saldo es el de la categoría a la fecha del partido (hoy si no tiene fecha) **sin los movimientos del propio partido**; los cargos de inscripción se cuentan siempre, porque la sincronización los vuelve a fechar. Un concepto pagado de más se muestra «a favor». También en la vista previa oficial y el PDF (una línea de sancionados y otra de saldo por equipo). Nuevo campo `estado_cuenta_equipos` en `GET /api/partidos/:id/planilla` (`obtenerEstadoCuentaEquiposPlanilla`); dirigente/técnico reciben solo el de su equipo y el jugador ninguno. Sin migración.
- **Corrección de paso (celular):** la tarjeta de captura crecía al ancho mínimo de la tabla y la página recortaba G/TA/TR; con `min-width: 0` la tabla se desplaza dentro de su contenedor.
- **Verificación** (BD local, frontend `:5500`, backend `:5000`): comparación del cálculo anterior y el nuevo en todos los jugadores; planilla del partido 6000 (por jugar) con el jugador suspendido y del 5234 (jugado antes de la tarjeta) sin suspensión; navegador como organizador en escritorio y en celular (sin desborde); PDF con las mismas páginas que antes (2) también con el plantel más grande (122 jugadores); saldo por rol por HTTP (dirigente: solo su equipo). Guards **49/49**, asociación **12/12**, móvil **22/22**.
- **Pendiente para el usuario:** en producción, abrir la planilla LojaSystem vs Municipio de Loja y el Reporte de Sanciones de la Abierta: deben coincidir (Melvin Quilca y García Vélez). Si un partido aplazado conserva su fecha original una vez jugado, conviene corregirle la fecha, porque ahora el orden de las sanciones depende de ella.

## 2026-11-12 - Cierre del día y pendientes para continuar

### Estado al cerrar
- `main` = `origin/main` en `5526f6d` + este cierre documental. Sin cambios locales; datos de prueba de la BD local eliminados. Sin migraciones nuevas hoy (última: `079`).

### Lo realizado hoy
1. **Inscripción y premios por categoría** (`6d2b45f`): cuadro en Finanzas → Resumen Ejecutivo con equipos, esperado, cobrado, pendiente, premios, utilidad y proyectada por categoría; endpoint `GET /api/finanzas/inscripcion-por-categoria`; incluido en «Imprimir ejecutivo». Totales iguales a la fila «Inscripción» de la Utilidad por Rubro.
2. **«Equipos» cuenta los inscritos** (`cd601c7`): por el reporte de la Liga InterEmpresarial (29 en lugar de 28). Los cargos de inscripción a equipos no inscritos se muestran en un aviso con equipo, monto, pagado y origen; no se modificó ningún movimiento.

### Cómo retomar
- En otro equipo (MEGA no sincroniza `.git`): `git fetch origin`; si `git diff --stat origin/main` sale vacío, `git reset origin/main`. Si no, revisar antes.
- Leer `docs/MEMORIA_PROYECTO.md`, sección «Para retomar».

### Pendientes (por prioridad)

**A. Revisar en producción (usuario)**
1. **Liga InterEmpresarial → Finanzas → Resumen Ejecutivo:** confirmar que «Equipos» marca 28 y ver el equipo del aviso. Si dice «registrado a mano», revisar o anular ese movimiento. Si dice «generado por el sistema», el equipo figura en partidos de la Abierta sin estar inscrito: decidir si se inscribe o si se corrige la sincronización de cargos para cobrar solo a los inscritos (cambio de código pendiente de esa decisión).
2. Revisar el cuadro por categoría con un campeonato de varias categorías y premios reales.
3. Pendientes del 09-nov aún sin confirmar: despliegue del backend en Railway; campeonato de básquetbol de prueba; transmisión real con OBS/Prism hacia YouTube, Facebook y TikTok con el overlay, el entretiempo y los auspiciantes con logo; TikTok con LIVE habilitado; Nuevo Campeonato por secciones, planilla de dirigente en solo lectura, modales de Facturación en celular y bienvenida del jugador.

**B. Decisiones del usuario**
1. **Seguridad del overlay** (recomendado antes de transmitir con publicidad): quitar el reenvío `overlay:update` por socket sin autenticación y validar que la transmisión sea del organizador.
2. Cargos automáticos de inscripción a equipos que solo aparecen en partidos (según lo que muestre el punto A.1).
3. Partidos pasados aún «programados» sin planilla; posible renumeración de jornadas de los eventos 16, 18, 19 y 30.
4. Código de pertenencia al registrarse (en espera).

**C. Insumos externos:** proveedor de correo (Railway Hobby bloquea SMTP), credenciales PayPhone/PayPal, credenciales/contrato para QA mobile.

**D. Validaciones heredadas (lista A del 14-oct):** primer ingreso de dirigente/técnico, Usuarios y Roles en celular, resultados de la landing, póster/selector de jornadas, guardado real de categoría, permisos por rol y vínculo de jugador por cédula.

## 2026-11-12 (parte 2) - Inscripción por categoría: «Equipos» cuenta los inscritos

- **Reporte del usuario (producción):** Liga InterEmpresarial / Abierta mostraba 29 equipos, pero hay 28 inscritos. La captura mostraba Esperado $2.850 con inscripción de $100: 29 × $100 sería $2.900, así que uno de los cargos es de otro monto.
- **Causa:** «Equipos» contaba cualquier equipo con cargo de inscripción en la categoría, no los inscritos. Lo más probable es un cargo registrado a mano (≈ $50) a un equipo no inscrito. La otra vía posible: la sincronización automática también genera cargos a equipos que aparecen en partidos de la categoría sin estar en `evento_equipos`. No se pudo confirmar cuál en producción (no se consultó su BD); la copia local es del 05-oct y no tiene el caso.
- **Corrección** (sin tocar movimientos de dinero): «Equipos» = inscritos en `evento_equipos` (equipos del mismo campeonato). La respuesta incluye `cargos_no_inscritos` (equipo, monto de cargos, pagado, origen manual/sistema) y Finanzas muestra un aviso debajo del cuadro: «se suman en Esperado pero no en Equipos; revísalos en Movimientos». Los totales siguen iguales a la Utilidad por Rubro.
- **Verificación:** caso reproducido en local (campeonato 20, equipo temporal con cargo manual de $50 y abono de $20): Equipos 26 (antes habría dado 27), Esperado +$50, aviso con equipo/monto/pagado/origen, totales iguales al rubro; navegador correcto. Datos temporales eliminados. Guards 49/49, asociación sin fallos.
- **Pendiente para el usuario:** en producción, abrir Finanzas → Resumen Ejecutivo de la Liga InterEmpresarial y revisar el equipo del aviso. Si su origen es «sistema», el equipo figura en partidos de la Abierta sin estar inscrito: decidir si se inscribe o se corrige la sincronización.

## 2026-11-12 - Finanzas: inscripción y premios por categoría

- **Pedido del usuario:** separar por categoría la inscripción del resumen financiero, para cruzarla con los premios, que ya se registran por categoría.
- **Análisis:** los cargos de inscripción ya se generan por categoría (`evento_id`, uno por equipo inscrito) y el formulario de premios exige categoría (02-oct). La «Utilidad por Rubro» los sumaba en una sola fila por campeonato. En la BD local todos los abonos de inscripción y los premios tienen categoría; en producción podría haber montos sin ella.
- **Backend:** `Finanza.obtenerInscripcionPorCategoria` y `GET /api/finanzas/inscripcion-por-categoria?campeonato_id=` (administrador, u organizador de sus campeonatos; 403 si es ajeno, 400 sin campeonato). Sincroniza los cargos antes de calcular y devuelve por categoría: equipos, valor de inscripción, esperado (cargos), cobrado (abonos), pendiente, premios, utilidad (cobrado − premios) y utilidad proyectada (esperado − premios). Los montos sin categoría van a una fila «Sin categoría», así que el total coincide con la fila «Inscripción» de la Utilidad por Rubro. Sin migración.
- **Frontend:** tarjeta «Inscripción y premios por categoría» en la pestaña del Resumen Ejecutivo, debajo de la Utilidad por Rubro. Se recarga siempre junto con ella (filtros, alta/edición de premios). También se incluye en «Imprimir ejecutivo» si hay un campeonato seleccionado.
- **Verificación** (BD local, datos temporales eliminados): campeonato 20 con una categoría, total igual a la Utilidad por Rubro (688 / 1 850). Campeonato 2 con 3 categorías y premios temporales en dos: cada categoría con sus premios, esperado = equipos × valor (23×85, 18×80, 8×60), fila «Sin categoría» con un abono temporal, totales iguales a la Utilidad por Rubro. Navegador como organizador, en escritorio y celular (scroll horizontal como las demás tablas); 403/400; reporte impreso con la tabla. Guards **49/49**, asociación **12/12**, móvil **22/22**, planilla **15/15**.
- Siguen vigentes los pendientes del cierre del 09-nov (entrada inferior), sobre todo verificar en producción el despliegue y la transmisión, y la decisión sobre la seguridad del overlay.

## 2026-11-09 - Cierre de sesión (Fedora) y pendientes para continuar en la oficina

### Estado al cerrar
- `main` = `origin/main` en `b768e8a` + este cierre documental. Sin cambios locales pendientes; datos de prueba de la BD local eliminados.
- 17 commits funcionales/documentales desde `dce1460`. Migraciones nuevas: `077` (co-organizador), `078` (tipo de deporte de básquet), `079` (enlaces multiplataforma y publicidad). Las tres **se aplican solas** al arrancar o en el primer uso del backend (`asegurarEsquema`/`asegurarTabla`), así que no hace falta ejecutarlas a mano en Railway.
- Detalle de cada tema en las entradas inferiores del 09-nov.

### Lo realizado hoy (resumen)
1. **Co-organizador** (`eb062be`): otro usuario con los mismos privilegios de una organización existente. **Confirmado en producción por el usuario.**
2. **Auditoría por persona** del co-organizador (`4881bed`).
3. **Frontend** (`56219f4`): planilla en solo lectura desde el inicio; modales de Facturación, Playoff y Transmisión usables en celular (Facturación no se podía cerrar); bienvenida del jugador sin finanzas.
4. **Nuevo Campeonato por secciones** (`e4cab29`) y **alta de campeonatos de básquetbol corregida** (`b46f630`; antes respondía 500).
5. **Transmisiones** (`02197ad` a `21f2191`): Director, Broadcast, Viewer y Overlay reparados (no funcionaban en producción); guía OBS/Prism; TikTok; **varias plataformas por transmisión**; **publicidad** (auspiciantes rotando en la esquina) y **pantalla de entretiempo** en el overlay 1920×1080.
6. **Cerrados por decisión o confirmación del usuario:** Excel de Induloja (funcionó), «80 FC» (no es duplicado: dos categorías del mismo club), SRI/RUC/certificado en pausa (se usa AELA ERP), servidor TURN descartado (se transmite con OBS/Prism).

### Cómo retomar en la oficina (Windows)
- MEGA sincroniza los archivos pero no `.git`: hacer `git fetch origin` y, si `git diff --stat origin/main` sale vacío, `git reset origin/main`. Si no sale vacío, revisar antes (trabajo sin subir o MEGA a medias). Procedimiento de la entrada del 15-oct.
- Leer primero `docs/MEMORIA_PROYECTO.md` (sección «Para retomar»).

### Pendientes (por prioridad)

**A. Verificar en producción tras el despliegue (los hace el usuario)**
1. Railway: despliegue del backend de hoy en SUCCESS (incluye `e393864`, `21f2191`, `b46f630`, `4881bed`).
2. Crear un campeonato de **básquetbol** de prueba y eliminarlo (comprueba la migración 078 en producción).
3. **Transmisión real:** OBS o Prism hacia YouTube + Facebook + TikTok a la vez; en el partido, «Agregar plataforma» con los 3 enlaces; overlay del Panel de Director como fuente de 1920×1080; pasar por «Entretiempo» y volver al 2T. Revisar que los **auspiciantes del campeonato tengan logo**.
4. Portal con transmisión en vivo: un botón por plataforma.
5. TikTok: confirmar que la cuenta tiene LIVE y, para OBS, clave de transmisión.
6. Revisar «Nuevo Campeonato» por secciones, planilla de un dirigente (solo lectura al entrar), cerrar los modales de Facturación en el celular y la bienvenida de un jugador.

**B. Decisiones del usuario**
1. **Seguridad del overlay (recomendado antes de transmitir con publicidad):** quitar el reenvío `overlay:update` por socket sin autenticación (hoy cualquiera con el id de la transmisión puede cambiar marcador, texto o publicidad en el directo) y validar que el organizador sea dueño de la transmisión en `/api/transmisiones/:id/overlay`. Cambio pequeño; pendiente de aprobación.
2. Partidos pasados aún «programados» sin planilla; posible renumeración de jornadas de los eventos 16, 18, 19 y 30.
3. Código de pertenencia al registrarse (en espera por instrucción del usuario).

**C. Insumos externos**
- Proveedor de correo (Railway Hobby bloquea SMTP), credenciales PayPhone/PayPal, credenciales/contrato para QA mobile.

**D. Validaciones heredadas en producción (lista A del 14-oct)**
- Primer ingreso de dirigente/técnico (organización → campeonato → categoría → equipo), Usuarios y Roles en celular, resultados de la landing, póster/selector de jornadas, guardado real de categoría, permisos por rol y vínculo de jugador por cédula.

## 2026-11-09 - Transmisión simultánea multiplataforma y publicidad en el overlay

- **Pedido del usuario:** transmitir en todas las plataformas a la vez (YouTube, Facebook, TikTok) y mostrar publicidad, también en el entretiempo.
- **Varias plataformas por transmisión** (migración `079_transmision_multiplataforma_publicidad.sql`, también en `PartidoTransmision.asegurarTabla`): `partido_transmisiones.enlaces JSONB` = `[{plataforma, url}]`. El primero se copia en `plataforma`/`url_publica`, así que el código anterior sigue funcionando; las transmisiones existentes se migran con su enlace. Solo URLs `http(s)`, sin repetidos, máximo 8; una URL inválida responde 400. Un cliente que solo envía `url_publica` genera la lista; un cambio de solo título conserva los enlaces.
- **Formulario** (`js/transmision.js`): «Plataformas del directo», una fila por plataforma con «Agregar plataforma» y quitar; la plataforma se detecta al pegar el enlace. **Portal** (`js/portal.js`): un botón por plataforma en la tarjeta del partido y en el aviso de transmisión. **Compartir** del Director lista todos los enlaces.
- **Publicidad** (auspiciantes activos del campeonato, los de `auspiciantes.html`; sin carga nueva): `GET /api/public/overlay/:token` devuelve `auspiciantes`. Estado del overlay con `mostrar_publicidad`, `pantalla_entretiempo` y `publicidad_segundos` (3–60). `overlay.html` pasa a lienzo completo (1920×1080, medidas en vh/vw): marcador arriba; durante el juego, un auspiciante a la vez en la esquina inferior derecha, rotando; en el entretiempo, pantalla completa con «ENTRETIEMPO», marcador y logos grandes rotando. Recarga los auspiciantes cada 5 min. Como OBS mezcla el overlay en el video, sale en todas las plataformas a la vez.
- **Panel de Director:** período «Entretiempo» (activa la pantalla; al pasar a otro período se quita), tarjeta «Publicidad» (auspiciantes activos, interruptores de esquina y de entretiempo, segundos por auspiciante; se envía al instante). La guía cubre la transmisión simultánea (Prism multiplataforma; OBS con complemento de salidas múltiples o servicio de retransmisión) y el overlay a 1920×1080.
- **Corrección de paso:** `.toggle-row label { flex: 1 }` estiraba también el interruptor (`label.toggle`) a todo el ancho en todo el Panel de Director; ahora mide 44 px.
- **Verificación** (frontend `:5500` y backend `:5000`, como en producción; datos de prueba eliminados): modelo (3 enlaces sin repetidos, rechazo de `javascript:`, compatibilidad con el formulario anterior, segundos limitados a 60, el reset quita el entretiempo); formulario: 3 plataformas detectadas, guardadas y recuperadas al reabrir; API pública con los 3 enlaces; Director: auspiciantes y Compartir con las 3 plataformas; overlay 1920×1080: esquina con logo cargado, rotación a los 5 s, entretiempo a pantalla completa con marcador 1-0, vuelta al 2T y apagado de la publicidad con clic real (guardado en BD). Botones del portal: un botón por plataforma, `javascript:` descartado. Guards **49/49**, asociación **12/12**, móvil **22/22**, planilla **15/15**.
- **Riesgos de seguridad detectados (sin cambiar; propuestos al usuario):** (1) el evento de socket `overlay:update` reenvía el estado sin autenticación: cualquiera que conozca el id (secuencial) de una transmisión podría cambiar marcador, texto o publicidad en un directo. El director ya guarda por `PUT` autenticado, que emite el estado, así que el reenvío por socket se puede quitar. (2) Las rutas `/api/transmisiones/:id/overlay` exigen rol, pero no que la transmisión sea del organizador.
- Pendiente para el usuario: probar en producción OBS/Prism hacia las 3 plataformas con el overlay, y revisar que los auspiciantes del campeonato tengan logo.

## 2026-11-09 - Transmisión oficial: cámaras/celular → OBS o Prism → YouTube, Facebook o TikTok

- **Definición del usuario:** las transmisiones se hacen con un sistema de cámaras o con el celular, a través de OBS Studio o Prism Live, y salen a YouTube, Facebook o TikTok. El sistema registra el enlace y lleva al público a la plataforma.
- `js/transmision.js`: «TikTok Live» como opción de plataforma. La columna `plataforma` es texto libre, sin migración.
- `js/portal.js`: el botón del portal indica la plataforma («📺 Ver en vivo en YouTube/Facebook/TikTok», «Ver en … →» si está programada), tomada de la plataforma registrada o del dominio del enlace; sin dato queda el texto anterior. Los directos de TikTok no se pueden incrustar en otras páginas, así que se abren en la plataforma, como ya ocurría con todas.
- `director.html` y `transmisiones.html`: la guía incluye cámaras (varias en OBS como *Video Capture Device*; celular con Prism), TikTok en Prism y la nota de que TikTok exige LIVE habilitado y clave de transmisión para OBS (requisitos de TikTok sujetos a cambio, no verificados aquí).
- Pruebas: textos del botón en 5 casos (plataforma registrada, deducida del enlace, en vivo/programada, sin datos), guards **49/49**, sintaxis correcta. Sin QA visual del portal con una transmisión en vivo.

## 2026-11-09 - Transmisiones: OBS/Prism en lugar de TURN y paneles reparados

- **Decisión del usuario: no se contratará servidor TURN** (el proyecto no lo puede costear). Las transmisiones se harán con **OBS Studio o Prism Live → YouTube/Facebook**, registrando el enlace del directo en el partido: la plataforma reparte el video gratis y sin límite de espectadores, y funciona con datos móviles. El modo cámara del navegador (WebRTC, `broadcast.html`) queda para pocos espectadores y en buenas redes, con una advertencia en el Panel de Director.
- **Guía en el Panel de Director** (`director.html`): «¿Cómo transmitir con OBS o Prism Live?» en dos partes: (1) transmitir a YouTube/Facebook con OBS o Prism y registrar la URL pública en Partidos; (2) marcador superpuesto (overlay) en OBS y nota para Prism (en PC, como widget web; en celular depende de la versión, no verificado). Paso 3 de `transmisiones.html` actualizado.
- **Error encontrado y corregido: Director, Broadcast, Viewer y Overlay no funcionaban con la configuración actual.**
  1. `director.html` y `broadcast.html` buscaban la sesión en `localStorage["token"]`/`["rol"]`, claves que ya nadie escribe (la sesión vive en `sgd_auth_*`). Redirigían siempre fuera del panel. Ahora usan `window.Auth`.
  2. Las 4 páginas usaban `API_BASE = location.origin` (de cuando todo estaba en un solo dominio). En producción el frontend está en `ltyc.corpsimtelec.com` y el backend en `api.ltyc.corpsimtelec.com`, y Vercel no reenvía `/api` ni `/socket.io`. Ahora la API, el socket y los logos usan `resolveBackendBaseUrl()` de `core.js`; `viewer.html`/`overlay.html`, que no cargan `core.js`, llevan la misma regla en línea. Los enlaces a `overlay.html` y `viewer.html` siguen en el dominio del frontend.
- Verificación entre dominios (frontend en `:5500`, backend en `:5000`, igual que en producción), con una transmisión de prueba borrada al final: Director carga y conecta el socket; overlay con la URL del frontend; «Enviar ahora» con 2-1 → el overlay muestra 2-1 y los equipos en tiempo real; Broadcast muestra el enlace del espectador en el dominio del frontend; Viewer consulta el backend (200). Con el código anterior, el Director no llegaba a mostrar el panel. Guards **49/49**; sintaxis de los scripts en línea correcta.
- Pendiente para el usuario: probar en producción una transmisión real (OBS o Prism → YouTube) con el overlay del Panel de Director.

## 2026-11-09 - Nuevo Campeonato por secciones, básquetbol al crear y cierre de pendientes

- **Confirmado por el usuario:** el co-organizador funciona en producción y la importación del Excel de Induloja (multihoja) funcionó. Ambos pendientes quedan cerrados.
- **Decisión del usuario:** Facturación electrónica SRI (RUC, certificado digital) queda en pausa; por ahora se usa AELA ERP.
- **«80 FC» no es un duplicado (cerrado):** los IDs 54 y 81 de Copa Ciudad de Loja son dos equipos del mismo club en categorías distintas (Abierta: 20 jugadores, 10 partidos; Master Sub +40: 15 jugadores, 9 partidos), sin jugadores en común por cédula. Es igual que «Alianza FC», que tiene 3 categorías. No se requiere ninguna acción. Datos de la BD local (copia de producción).
- **«Nuevo Campeonato» en secciones** (`campeonatos.html`): Datos generales · Deporte y competencia · Identidad visual · Inscripción de jugadores · Costos y morosidad, con los encabezados `sgd-form-section` de «Editar categoría». Fechas de inicio y fin en una fila. Se conservan los 34 ids y los botones siguen siendo el último hijo del formulario, así que la cabecera y Guardar/Cancelar quedan fijos. En el navegador, celular y escritorio: 5 secciones; Guardar y ✕ tocables arriba y a mitad del scroll.
- **Error encontrado y corregido: no se podían crear campeonatos de básquetbol.** `campeonatos.tipo_futbol` (alias de `tipo_deporte`) era `VARCHAR(10)` con un `CHECK` solo de fútbol, y el modelo escribe el mismo valor en ambas columnas: el alta respondía 500 («valor demasiado largo» o violación del CHECK). Migración `078_campeonatos_tipo_futbol_basquetbol.sql` (`VARCHAR(30)` + CHECK con los 12 tipos de `sportsConfig`). `Campeonato.asegurarColumnasDocumentos` también lo corrige, de forma condicional, al arrancar. Guardado real desde el formulario: básquet 3x3, minibasket y fútbol 7 → 201, con `tipo_futbol` = `tipo_deporte`. Registros de prueba eliminados. No se comprobó si producción tenía el mismo esquema (no se consultó su BD); el arreglo es idempotente en ambos casos.
- Pruebas: guards **49/49**, asociación **12/12**, móvil **22/22**, planilla **15/15**.
- **Servidor TURN (explicado al usuario; sin implementar):** hoy `broadcast.html` y `viewer.html` solo usan STUN de Google. Sin TURN, la transmisión por cámara falla cuando quien transmite o quien mira está en datos móviles con NAT de operador o en una red corporativa. Hace falta elegir un proveedor gestionado o un coturn propio en un VPS con UDP público (Railway no expone UDP) y entregar credenciales temporales desde el backend. Cada espectador que pasa por TURN consume la tasa de bits del video. Se puede dejar el código listo con variables de entorno.
- **Código de pertenencia (explicado; sigue en espera):** hoy, al registrarse, un dirigente, técnico o jugador elige cualquier equipo y queda asociado sin verificación. El código sería generado por el organizador por equipo y exigido al asociarse.

## 2026-11-09 - Pendientes de código: planilla, modales en celular, portal del jugador y auditoría

- **Planilla en solo lectura desde el inicio** (`js/planilla.js`): `aplicarModoSoloLecturaPlanilla()` se ejecuta al cargar la página, además de tras `cargarPlanilla()`. Antes, un dirigente/técnico veía habilitados «Estado del partido» e «Inasistencia» y sin aviso hasta elegir partido. Navegador: aviso visible y ambos selectores bloqueados al entrar.
- **Modales de Facturación, Playoff y Transmisión en celular** (`css/style.css`, `js/transmision.js`): cabecera y pie fijos, solo el cuerpo hace scroll. Facturación pasa a `z-index` 10050, como Playoff. Transmisión se reestructura en cabecera/cuerpo/pie (botones con `form="form-transmision"`, ids sin cambios) y pasa de 9000 a 10050. Causa confirmada con Brave headless a 390×844 sobre la versión anterior: la barra superior (`z-index` 10010) tapaba el cierre de Facturación y **el modal no se podía cerrar**; los botones del pie quedaban fuera de pantalla (y≈1466/844) en Facturación y sin verse en Playoff. Después: cierre y pie tocables, cierre con su botón y cuerpo con scroll en celular y escritorio (8/8 comprobaciones).
- **Portal del jugador** (`portal-tecnico.html`, `js/core.js`): el jugador ya no ve «estado financiero» en la bienvenida; ve «Consulta tu equipo, la nómina de jugadores y las tablas de posiciones.» Dirigente/técnico conservan el texto. Comprobado con un jugador real temporal: texto nuevo, sin tarjeta Finanzas ni aviso de deuda.
- **Auditoría por persona del co-organizador** (`services/contextoCuenta.js` nuevo, `middleware/authMiddleware.js`, `services/auditoria.js`): `requireAuth`/`optionalAuth` guardan la cuenta real en un `AsyncLocalStorage`. `registrar()` usa esa cuenta cuando la llamada pasa el id del titular de la sesión, y deja `organizacion_titular_id` en el detalle. Sin tocar las 22 llamadas. Comprobado: acción del socio → `usuario_id` del socio; del titular → sin cambios; fuera de una petición → sin cambios.
- Pruebas: guards **49/49**, planilla impresión **15/15**, asociación **12/12** (el cargador de la prueba declara `contextoCuenta`), móvil **22/22**, `qaCoOrganizador` **15/15**. Datos temporales de QA eliminados (usuarios y filas de auditoría). Sin migraciones.
- Siguen pendientes (requieren al usuario, producción o insumos externos): confirmar el backend del co-organizador en Railway y crear el acceso real; validaciones en producción de la lista A; decisiones de datos (partidos pasados sin planilla, «80 FC» duplicado); insumos SRI/PayPhone/PayPal/TURN; SMTP en Hobby; código de pertenencia (pospuesto por el usuario). Evaluar dividir «Nuevo Campeonato» en secciones sigue como mejora opcional.

## 2026-11-09 - Co-organizador: otro acceso para una organización existente

- Pedido: crear otro usuario con los mismos privilegios de organizador para una organización ya existente (los socios se separaron y no comparten la contraseña). Antes no era posible: con rol Organizador el formulario solo tenía texto libre y creaba una organización nueva y vacía, porque la organización es el propio usuario (`campeonatos.creador_usuario_id`).
- Migración `077_usuarios_organizacion_titular.sql`: `usuarios.organizacion_titular_id` (FK a `usuarios`, `ON DELETE SET NULL`). También se asegura en `UsuarioAuth.asegurarEsquema`, así que producción la crea sola al primer request autenticado.
- `UsuarioAuth.resolverIdentidadEfectiva`: en `requireAuth`/`optionalAuth`, login, refresh y `/me`, el co-organizador opera con id, organización, plan y landing del titular; los ~57 filtros por `creador_usuario_id` funcionan sin cambios. Conserva nombre, correo, usuario, estado, solo lectura y cambio de clave propios. Token y refresh se firman con su cuenta real (`cuenta_usuario_id`); `password/change` cambia solo su clave; login audita la cuenta real.
- Validaciones: el titular debe ser organizador principal (sin cadenas); no se vincula una cuenta con campeonatos propios ni una que ya es titular de otros accesos. Cambiar el rol desvincula. Bloquear al titular no bloquea al co-organizador y viceversa.
- No cuenta como organización aparte: excluido de métricas/MRR/tabla del dashboard admin, del backfill de `organizador_portal_config`, del catálogo de primer ingreso (`equipoAsociacionService`) y no genera landing propia. Limpieza de inactivos cuenta los campeonatos del titular.
- `usuarios.html`: con rol Organizador aparece «Organización del organizador» (`— Nueva organización —` o «<org> — acceso adicional»). Al elegir una existente se ocultan nombre, plan, contacto y logo (se heredan). En el listado, los accesos aparecen dentro de la tarjeta de su organización como «Accesos adicionales».
- Pruebas: `node backend/scripts/qaCoOrganizador.js` **15/15 PASS** (transacción con ROLLBACK). Flujo real contra BD local con usuarios temporales borrados al final: login, `requireAuth`, `/me`, cambio de clave aislado y bloqueo independiente OK. `test:equipo-asociacion` **12/12** (mock actualizado con el método nuevo), `test:mobile-planilla` **22/22**, guards **49/49**, dry-run de limpieza OK. QA visual con Brave headless + `puppeteer-core` contra backend local: con rol Organizador aparece el selector, al elegir «Loja Torneos & Competencias» se ocultan nombre/plan/contacto/logo, el alta crea el acceso (titular 2, cambio de clave pendiente), el listado lo muestra en «Accesos adicionales» sin tarjeta propia, y al ingresar el socio ve los 3 campeonatos de esa organización con plan premium y el modal de cambio obligatorio de contraseña. Usuario de prueba eliminado.
- Nota de sincronización: la `main` local de Fedora estaba 17 commits atrás; se hizo fast-forward a `dce1460` antes de publicar. El remoto ya tenía una `076`, por eso esta migración es la `077`.
- Archivos: `backend/models/UsuarioAuth.js`, `middleware/authMiddleware.js`, `services/sessionService.js`, `controllers/authController.js`, `models/OrganizadorPortal.js`, `services/equipoAsociacionService.js`, `services/limpiezaUsuariosInactivos.js`, `tests/equipo-asociacion.test.js`, `scripts/qaCoOrganizador.js` (nuevo), `database/migrations/077_usuarios_organizacion_titular.sql` (nuevo), `frontend/usuarios.html`, `frontend/js/usuarios.js`. Guía de uso para el administrador en `docs/GUIA_OPERATIVA_CLIENTE_LT_C.md` («Accesos adicionales de una organización»).
- Publicado en `origin/main`: `eb062be` (funcionalidad) y `282eb99` (QA visual). Frontend de producción comprobado: `usuarios.html` y `js/usuarios.js` ya incluyen el selector nuevo. Backend: no expone versión y la consulta de solo lectura a la BD de producción no se autorizó en esta sesión, por lo que su despliegue queda por confirmar.

### Pendientes del co-organizador
1. **Confirmar el backend en producción** (Railway): que el despliegue de `eb062be` terminó en SUCCESS. Señal: tras el primer request autenticado existe la columna `usuarios.organizacion_titular_id`. Si el frontend nuevo corre con el backend viejo, crear el acceso generaría una organización nueva vacía en lugar del co-organizador.
2. **Crear el acceso real del socio** en producción desde Usuarios (organización correspondiente → «acceso adicional») y que el socio confirme que ve sus campeonatos tras cambiar la contraseña.
3. **Opcional — auditoría por persona:** las acciones operativas del co-organizador se registran con el id del titular (solo login y cambio de clave usan la cuenta real). Si se necesita saber qué socio hizo cada cambio, agregar `actor_usuario_id` a la auditoría.
4. **Opcional — recuperación de contraseña por correo:** usa la cuenta real del socio, pero el envío SMTP sigue bloqueado en Railway Hobby (pendiente previo, ver incidente del 21-oct); con usuario sin correo, el restablecimiento lo hace el administrador.

## 2026-10-23 - Carga de equipos y numeración transaccional

- Reproducido 500 al listar campeonato 22 con administrador y organizador: renumerar durante GET colisiona con `idx_equipos_numero_campeonato` al compactar un hueco. Los 23 equipos de categoría 36 siguen inscritos (37 creados en el campeonato, 171 jugadores); endpoint de categoría responde 200. No hay evidencia de pérdida de esos equipos.
- Listado sin renumeración; alta/edición/baja y renumerado en la misma transacción. Bloqueo por campeonato, números definitivos asignados sin colisiones y rollback completo ante fallo; traslado entre campeonatos y relleno inicial de números nulos corregidos. Se conserva el índice único, sin migración ni eliminación/fusión de equipos.
- Pruebas de numeración **12/12 PASS**, con PostgreSQL local aislado (`SGD_TEST_LOCAL_DB=1 npm --prefix backend run test:equipo-numeracion`, adaptar la variable al shell), incluyendo concurrencia, cupos y reversión. Asociación **12/12 PASS**. Respaldo cifrado previo de IDs/números e inscritos; conteos generales: 213 equipos, 3.627 jugadores y 910 partidos.
- Publicado `e7d5e9b`; Railway `838e4e58-1fa2-4ae0-bb31-b933e291f159` **SUCCESS**, único activo y salud 200. API real con administrador y organizador: campeonato **200/37 equipos**, categoría **200/23**; campeonato, evento y finanzas **200**. IDs/campeonatos/números de los 213 equipos e inscritos comparados por READ ONLY: idénticos al respaldo. 910 partidos; jugadores aumentaron de 3.627 a 3.630 durante la sesión, sin escrituras de QA ni reversión de cambios concurrentes. Sin QA visual del navegador.
- Sin cambios en secretos, políticas de cuentas bloqueadas ni asociación directa; código de pertenencia sigue pospuesto. Memoria, estado e índice actualizados.

## 2026-10-22 - Planillas con filas según jugadores inscritos

- Implementada la regla solicitada: ambas columnas usan el mayor de los dos planteles reales. Con 20/15 se imprimen 20 filas y solo cinco vacías en el menor; con 15/15 se imprimen 15 sin relleno. Con 0/0 no se agregan filas de jugadores. No depende del cupo ni del deporte.
- Cambios en vista previa oficial/resumen y PDF/impresión con y sin observaciones. Se retiraron mínimos de filas por modalidad, relleno por configuración y recorte fijo a 30. Excel ajusta dinámicamente la hoja del partido y desplaza su pie, combinaciones y referencias; lista auxiliar local con cantidad real. Sin migración ni modificación de límites de inscripción o datos productivos.
- Pruebas **15/15 PASS** (`node --test frontend/tests/planilla-impresion.test.cjs`): 13 modalidades/tipos, diez combinaciones de cantidades/cupos, nulos, estadísticas, orden y Excel. Guards **49/49 PASS**. QA completo de exportación con datos sintéticos: 7 PDF generados y revisados visualmente; 6 XLSX reabiertos/verificados, sin errores de fórmula. Casos probados: una página sin observaciones y dos con observaciones. Impresión física/Excel de escritorio pendientes.
- Publicado `6351301`: `js/planilla.js` servido en producción con HTTP 200 y contenido igual al local (regla real y ajuste Excel presentes, tope anterior eliminado). Backend salud 200 y despliegue `21fce9f8-1340-4576-a75b-698060e37888` **SUCCESS**, sin reconstrucción adicional por este commit. Memoria, estado e índice actualizados. La pertenencia por código sigue pospuesta por el usuario.

## 2026-10-22 - Build documental fallido y filtro de despliegues

- Falló `e11ae716-9407-4a87-ac43-30156553c4f0` (commit documental `3578a8e`) durante `BUILD_IMAGE`, antes del despliegue. Error genérico, sin detalle adicional: solo un registro de inicio del builder. No se atribuye una causa exacta sin evidencia.
- La versión `003956f` seguía activa y saludable: API 200 con 23 inscritos sin nombres repetidos, catálogo sin sesión 401 y frontend actualizado. Conteos: 212 equipos, 3.594 jugadores, 910 partidos; verificaciones de lectura, sin reasignaciones ni cambios de datos para probar.
- Aplicados Watch Paths al backend/production para `backend/**`, `database/**`, `Dockerfile.railway`, `.dockerignore` y configuración Railway. Evitan reconstrucciones por commits solo documentales/frontend. Respaldo previo cifrado, lectura posterior coincidente y 10/10 comprobaciones de patrones. No se cambiaron variables ni otros ajustes del servicio.
- Único reintento `21fce9f8-1340-4576-a75b-698060e37888`, mismo commit `3578a8e`, **SUCCESS** y único activo. Salud 200, catálogo sin sesión 401 y autenticado 200 con 23 inscritos/23 nombres únicos; frontend vigente, patrones conservados tras el despliegue. Compatible con fallo transitorio de construcción; causa exacta no detallada. Sin cambios de código, credenciales ni datos para recuperarlo. La verificación de pertenencia/código de registro sigue en espera por instrucción del usuario.

## 2026-10-22 - Primer ingreso: equipos inscritos por categoría

- La captura mostraba nombres repetidos porque se ofrecían todos los registros del campeonato. Confirmación de solo lectura: campeonato 22, 36 creados; evento 36 «ABIERTA VARONES», 23 inscritos y 23 nombres únicos. Diez pares tenían un registro inscrito y otro sin categoría; no se borró ni fusionó ninguno.
- Implementada cascada Organización -> Campeonato -> Evento/Categoría -> Equipo en `core.js`. El catálogo mínimo usa `evento_equipos`, deduplica IDs y distingue homónimos de la misma categoría por número. La validación backend comprueba también categoría/inscripción. Catálogo plano compatible para clientes anteriores; un equipo inscrito en varias categorías requiere selección explícita de categoría al asociarlo.
- **Alcance confirmado por el usuario:** la pertenencia por teléfono, aprobación o código queda en espera. Se mantiene el registro y la asociación directa existentes; no se publican solicitudes de aprobación, verificación telefónica ni migración adicional. Pendiente definir cómo generar/entregar un código durante el registro.
- Pruebas: backend **12/12**, asociación DOM **13/13**, Usuarios y Roles DOM **14/14**, guards **49/49**, sintaxis y diff correctos. SQL nuevo probado en producción dentro de `READ ONLY`: devuelve los 23 inscritos, rechaza el registro sin categoría y una categoría incorrecta. Sin asignaciones ni jugadores reales de prueba. Pendiente QA visual y selección real por el usuario.
- Publicado `003956f` tras comprobar `origin/main` sin cambios remotos adicionales. Railway `f21f6b91-c6d6-4031-8ecb-c43f705439f3`, **SUCCESS**. API autenticada: 200 para dirigente sin equipo, 23 equipos de evento 36 y 23 nombres únicos, IDs iguales a la tabla de inscripciones; sin sesión, 401; salud, 200. Frontend publicado coincide con `core.js` local. Conteos: 212 equipos, 3.594 jugadores, 910 partidos; sin escrituras de prueba. No hay migración (última: 076). Memoria, estado e índice actualizados.

## 2026-10-22 - Despliegue de asociación y cierre de rotación de credenciales

- Tras la captura del usuario sin aviso de pausa, se comprobó el proyecto real: Hobby y backend todavía en `e3af70d`. La API aceptó `serviceInstanceDeploy(latestCommit: true)`; despliegue `077a9b8d-66d4-409e-98fe-dd2a16c14890`, fuente `e3b5ed3` que incluye `b28f702`, terminó **SUCCESS**. No se cambió de plan. El aviso público consultado aún indicaba Hobby pendiente, por lo que se priorizó el resultado real del proyecto.
- El catálogo de asociación pasó de 404 a **401 sin token / 200 autenticado**. Probado con un dirigente activo sin equipo, mediante JWT efímero y consultas de lectura: **4 organizadores, 7 campeonatos y 212 equipos**. Se verificaron `portal-tecnico.html`, `core.js` y `api.js` publicados; los scripts incluyen la cascada y el método nuevos. Sin asignar equipo, crear cuenta o registrar jugadores reales para probar.
- El JWT nuevo quedó activo y la firma anterior se rechazó. Se detectó que `.env.local` había vuelto a contener SMTP antiguo; se respaldó y reconcilió con la variable vigente de Railway y el respaldo de la clave verificada. Nueva autenticación Gmail correcta, sin enviar correos ni imprimir secretos.
- PostgreSQL: respaldo cifrado del estado del rol, variables, archivo y conteos antes de rotar. Se actualizó `POSTGRES_PASSWORD` preservando las referencias `PGPASSWORD`/URLs; se solicitó un segundo despliegue y se cambió la contraseña del rol con un verificador SCRAM al entrar en `DEPLOYING`. Conexión nueva correcta; despliegue `98c75b86-90c6-4de8-bf92-8dc93e3dce0f` **SUCCESS**. Contraseña anterior rechazada con **28P01**, sin revertir. No quedaron conexiones antiguas elegibles, aparte de la conexión de mantenimiento cerrada al terminar.
- Revocados **3 refresh tokens adicionales** con respaldo y transacción: **19 en total** junto a los 16 del 21-oct. Verificación final: **0 vigentes** y sin enlaces de recuperación pendientes. Conteos antes/después iguales: **38 usuarios, 212 equipos, 3.594 jugadores, 910 partidos**. No se modificaron datos deportivos, permisos del rol ni contraseñas de usuarios; sin migraciones nuevas.
- Valores vigentes promovidos en `.env.local`: JWT, contraseña PostgreSQL, URLs y SMTP. Secretos `_NEXT` retirados y cierre limitado a secretos conocidos de SGD/sesiones. Archivo con ACL restringida e ignorado por Git; originales y evidencia cifrados DPAPI. Auxiliar local adicional `tmp/railway-resume.cjs`, gitignored; `final-verify` permite consultar el resultado. Sin procesos ni reintentos automáticos pendientes.
- Memoria, informe, estado e índice actualizados. **Límites:** revisión de logs parcial; QA visual y elección/inscripción reales pendientes del usuario. Hobby sigue bloqueando SMTP saliente: la entrega de correos requiere API HTTPS o plan compatible, sin contratación ni cambio de plan en esta sesión.

## 2026-10-21 - Gmail: reemplazo verificado, anterior rechazado y Railway actualizado

- Resuelto el bloqueo de validación al generar la contraseña para la cuenta correcta de `SMTP_USER` y guardar en el `.env.local` raíz, abierto explícitamente en Bloc de notas. Se renovó automáticamente la sesión de Railway mediante CLI, sin pedir otro inicio de sesión al usuario.
- Prueba real desde Windows mediante TLS y autenticación SMTP: **nueva clave aceptada**, **anterior rechazada con `EAUTH/535`**. La anterior se había contrastado con la variable productiva. No se enviaron mensajes ni se imprimieron contraseñas.
- `SMTP_PASS` actualizado en Railway con `skipDeploys: true`, con lectura posterior coincidente. Tras respaldar, se promovió la clave válida a `SMTP_PASS` en `.env.local` y se retiró el campo consumido `SMTP_PASS_NEXT`. Copia local anterior únicamente en respaldos cifrados DPAPI; referencia conservada para evitar probar por error la nueva como si fuera la antigua.
- Nuevo intento de desplegar imagen existente rechazado con **`Paused temporarily`**. Estado local `PROVIDER_ROTATED_RAILWAY_CONFIGURED_RUNTIME_PENDING`: rotación Gmail completada en proveedor/configuración, **activación en el proceso backend pendiente**. Hobby sigue bloqueando SMTP saliente; autenticar desde Windows no acredita entrega desde Railway.
- Verificación final: `/salud` 200, PostgreSQL conectado, 0 refresh tokens vigentes, firma JWT antigua reconocida y nueva rechazada, catálogo de asociación 404. JWT/PostgreSQL siguen pendientes por la pausa de despliegues. No se cambiaron datos deportivos, contraseñas de usuarios ni roles/contraseñas PostgreSQL; sin migraciones.
- Memoria, estado, informe e índice actualizados. Secretos y respaldos ignorados por Git, fuera de los commits. Sin reintentos automáticos en segundo plano.

## 2026-10-21 - Validación del reemplazo Gmail: credencial rechazada

- Seguimiento posterior: el rechazo persistió con los 16 caracteres completos. La contraseña anterior autenticó correctamente y se comprobó que coincidía con la variable productiva de Railway; la revocación no era efectiva. El usuario indicó que estaba generando las claves en otra cuenta Google. Se contrastó cuál es la configurada en `SMTP_USER` y se le indicó emitir la nueva y revocar la anterior allí. Ninguna clave rechazada fue aplicada a Railway; cero mensajes enviados.
- Segundo intento: el usuario confirmó que reemplazó la clave y revocó la anterior. Gmail volvió a rechazar la autenticación (`EAUTH/535`); el nuevo valor tiene **15 letras** sin espacios ni caracteres adicionales, frente a los 16 de una contraseña de aplicación. Solicitada la copia completa. La revocación anterior se registró como confirmación del usuario, sin presentarla como una prueba SMTP todavía no realizada. Ninguna de las claves rechazadas se aplicó a Railway.
- El usuario confirmó que guardó un reemplazo en `SMTP_PASS_NEXT`. Se leyó sin mostrar valores, se respaldó cifrado con DPAPI y se verificó con Nodemailer mediante TLS y autenticación desde el equipo local, sin enviar ningún mensaje.
- Google rechazó el intento con `EAUTH`, respuesta SMTP **535**. El formato de contraseña de aplicación y su diferencia frente a la anterior no acreditan que pertenezca a la cuenta configurada ni que sea válida. No se aplicó una credencial rechazada a Railway. Se dejó el estado y el resultado en `.env.local` y se normalizó su asignación duplicada.
- Solicitado al usuario reemplazarla por otra emitida para la cuenta exacta de `SMTP_USER` y confirmar si revocó la anterior; esto último sigue sin verificarse. La comprobación fallida se hizo fuera de Railway, por lo que no debe atribuirse al bloqueo SMTP del plan Hobby.
- Reconsultado despliegue activo `e3af70d`; nuevo intento de desplegar imagen existente rechazado con `Paused temporarily`. JWT y PostgreSQL mantienen los pendientes descritos en el informe. Sin nuevas escrituras de BD, correos enviados ni cambios de credenciales productivas en este seguimiento.

## 2026-10-21 - Respuesta parcial al incidente de variables de Railway

- Autorización del usuario: realizar la remediación y guardar credenciales en `.env.local`. Renovó el inicio de sesión de Railway; se comprobó `sgd-ltc/production` con backend y Postgres. Archivo local normalizado y protegido para usuario actual/SYSTEM; secretos y respaldos ignorados por Git.
- Configuración anterior, variables, sesiones afectadas y registros respaldados mediante DPAPI de Windows en `database/backups/`. Se revocaron 16 refresh tokens activos dentro de una transacción; comprobación posterior: cero. Ningún enlace de recuperación pendiente. Sin cambios de contraseñas de usuarios ni datos deportivos.
- Generados JWT y contraseña PostgreSQL nuevos en campos `_NEXT`. JWT actualizado en variables de Railway con despliegue omitido y lectura posterior verificada. Railway rechazó el despliegue de la imagen existente (`Paused temporarily`). La prueba de firma con ID inexistente confirma que el proceso activo aún usa JWT anterior; no se presenta como una rotación terminada.
- PostgreSQL conserva su contraseña hasta poder coordinar la actualización del proceso backend. Gmail requiere revocar la contraseña de aplicación desde la cuenta Google; se pidió guardar el reemplazo directamente en `SMTP_PASS_NEXT`, sin enviarlo al chat. Todavía pendiente.
- Leídos 42 registros de Postgres, 67 del backend y dos eventos de auditoría desde el 20-oct. Muestra de errores: 47 de `/app/frontend/index.html` inexistente, 14 timeouts de correo y uno de correo ya registrado. No acredita ausencia de intrusión. Workspace Hobby confirmado: Railway bloquea SMTP en ese plan; hace falta API HTTPS o plan compatible para recuperar correo.
- Backend sigue en `e3af70d`, `/salud` 200 y conexión PostgreSQL verificada; `/api/auth/mi-equipo/opciones` 404 porque aún no se desplegó `b28f702`. Sin reintentos ni tareas automáticas programadas.
- Registrados alcance, estado real y cierre pendiente en `docs/INCIDENTE_RAILWAY_2026-10-21.md`, memoria, estado e índice. La remediación sigue incompleta: activar JWT nuevo, rotar PostgreSQL de forma coordinada, revocar Gmail y verificar credenciales anteriores rechazadas.

## 2026-10-21 - Primer ingreso: organizador, campeonato y equipo para dirigente/técnico/jugador

- Reporte: al crear una cuenta de dirigente/técnico, «¿A qué campeonato perteneces?» mostraba un selector vacío y no permitía llegar al equipo ni inscribir jugadores.
- Causa: `solicitarAsociarEquipo` consultaba `/api/campeonatos`, que desde el endurecimiento de permisos solo devuelve los campeonatos de equipos ya asociados. Una cuenta nueva todavía no tiene `usuario_equipos`; el resultado vacío era consecuencia de ese ciclo. El ajuste del 16-oct cubría el formulario administrativo de Usuarios y Roles, no este primer ingreso.
- Nuevo `GET /api/auth/mi-equipo/opciones`, autenticado y limitado a dirigente/técnico/jugador. `equipoAsociacionService.js` devuelve únicamente IDs/nombres en la jerarquía organizador -> campeonato -> equipo; incluye organizadores activos con campeonatos publicados (`inscripcion`, `en_curso`, `finalizado`) y compatibilidad legacy por nombre/organización/correo cuando falta el creador. No expone correos ni modifica datos al consultar.
- Un único diálogo en `core.js` permite elegir los tres niveles; campos de ancho completo, opciones dependientes y limpieza de selecciones al cambiar un padre. Vacíos explícitos, reintento ante fallo de carga, cierre de sesión al cancelar y conservación de la cédula opcional del jugador. El diálogo compartido admite opciones de select calculadas a partir de los campos anteriores, conservando su contrato estático.
- `POST /api/auth/mi-equipo` comprueba en servidor que el equipo siga disponible y corresponda al organizador/campeonato enviados, antes de asignarlo al usuario autenticado. Conserva clientes anteriores que solo enviaban `equipo_id`, derivando su contexto de BD. Tras confirmar la asociación, el frontend actualiza la sesión y recarga para que las pantallas consulten equipo/jugadores con el alcance nuevo.
- Verificación: `npm --prefix backend run test:equipo-asociacion` **11/11 PASS**, con servicio, rutas, autenticación JWT y controladores reales sobre datos/modelos simulados. Incluye cuentas sin equipos, rechazo de combinaciones cruzadas, compatibilidad, solo lectura, alcance operativo e inscripción permitida en el equipo propio y rechazada en otro. `smoke:frontend` **49/49 PASS**.
- QA del HTML/JS real con jsdom y API simulada: **12/12 escenarios PASS**, incluidos cascada, vacíos, reintento, cédula, errores, sesión y solicitud de recarga; arnés temporal gitignored `tmp/qa-usuarios-dom/asociacion.cjs`. Sintaxis y `git diff --check` OK.
- No se crearon cuentas ni jugadores reales de prueba; sin consultas/escrituras de BD productiva ni migraciones nuevas. Browser no tiene navegadores disponibles; QA visual y asociación real después del despliegue quedan pendientes. Deben desplegarse backend y frontend; si el frontend llega primero, el diálogo permite reintentar al estar disponible el endpoint.

## 2026-10-20 - Planilla móvil: datos del partido y reglas por modalidad

- Cabecera editable con árbitros, delegado, ciudad y número visible del partido. El contrato móvil añade `matchDetails` y `rules`; reutiliza datos web y deriva el formato desde el campeonato, sin confiar en la modalidad del cuerpo de la solicitud.
- Fútbol 11: tres árbitros en cancha y suplente; sala/5: dos en cancha y suplente; 7/6/9/8: segundo árbitro opcional. Para indor se asumió segundo árbitro opcional. No se exige completar todos los nombres para guardar borradores/planillas en elaboración.
- Faltas acumuladas visibles/editables únicamente en 7/6/5/sala. Los otros formatos conservan sus datos históricos sin aceptar nuevas faltas acumuladas. No se borran datos ocultos de arbitraje ni campos omitidos por APK antiguos.
- Nueva migración aditiva 076 para `arbitro_suplente`, con soporte de preparación de esquema, persistencia y auditoría. Sin cambios de interfaz web; su columna nueva se captura desde móvil.
- Móvil 31/31 y backend 22/22 pruebas aprobadas; TypeScript y sintaxis/modelo SQL revisados. Sin escrituras productivas de planillas de prueba. Publicar backend antes de la OTA preview 1.0.1; QA visual y guardado real pendiente.

## 2026-10-20 - Planilla móvil: faltas por tiempo

- Ajuste coordinado con `../gestionDeportivaAppMovil`: cuatro conteos por partido (local/visitante, primer/segundo tiempo) con casillas 1–6 acumuladas, selección para limpiar y pantalla sin textos instructivos redundantes.
- API móvil GET/PUT conserva los contratos de marcador, tarjetas, pagos y permisos. Añade cuatro campos dentro de `fouls`, los adapta al objeto `faltas` del modelo existente y deriva los totales. Sin cambios de esquema ni migraciones.
- Compatibilidad: las solicitudes antiguas o parciales conservan los tiempos omitidos, en lugar de ponerlos en cero. Los totales no se reparten arbitrariamente entre tiempos.
- Regresión del servicio real con dependencias simuladas: **8/8 PASS**; móvil **20/20 PASS**, TypeScript y exportación Android aprobados. Sin escrituras productivas de prueba. QA visual/guardado real pendiente; Browser no tiene navegador disponible.
- Publicar backend por commit/push según la preferencia del usuario antes de distribuir el nuevo JS de la app. La memoria móvil registra la entrega OTA y sus comprobaciones cuando se complete.

## 2026-10-16 - Usuarios y Roles: campeonato y equipos dependientes

- Solicitud: elegir un campeonato al crear un dirigente/técnico y mostrar únicamente los equipos de ese campeonato.
- Causa: el formulario ya tenía la cascada Organización -> Campeonato -> Equipo para administrador, pero ocultaba Campeonato al organizador y solo cargaba campeonatos para el administrador. El organizador veía juntos todos sus equipos.
- Implementación en `frontend/usuarios.html` y `frontend/js/usuarios.js`: selector Campeonato visible para los roles con equipo; organización adicional solo para administrador. Se cargan `/campeonatos` y `/equipos` autenticados para ambos perfiles, aprovechando el alcance existente del backend. Para organizador se conserva también la compatibilidad con campeonatos legacy devueltos por la API.
- Equipo permanece deshabilitado hasta elegir un campeonato y solo lista sus equipos. Cambiar campeonato/organización o limpiar el formulario elimina selecciones incompatibles; Recargar conserva las válidas. Se informa si no hay campeonatos/equipos o falla la carga y se impide guardar una asignación durante la carga o con un equipo de otro campeonato.
- Edición de administrador: precarga organización, campeonato y equipo desde el equipo asignado; si falta `equipos_detalle`, usa el catálogo de equipos. Se mantienen los permisos y la posibilidad del administrador de crear usuarios sin equipo.
- Verificación: **14/14 escenarios PASS** sobre el HTML y JS reales con DOM jsdom y API simulada, mediante arnés temporal `tmp/qa-usuarios-dom/qa.cjs` (gitignored). Incluye alta y reasignación, cambios de rol/campeonato/organización, estados vacíos, recarga lenta, eliminación de selecciones obsoletas, errores/reintento y rechazo de equipo ajeno. Guards frontend **49/49 PASS**; regresión de jornadas/logos **PASS**; sintaxis JS y `git diff --check` OK.
- Sin cambios de backend, esquema, migraciones ni datos reales. QA visual pendiente: Browser no tiene navegadores disponibles en esta sesión; las pruebas DOM no acreditan renderizado móvil ni guardado real en producción.
- Para confirmar tras el despliegue: ingresar como organizador a Usuarios y Roles, seleccionar cada campeonato y revisar la lista de equipos; cambiar de campeonato y comprobar que se limpia el equipo anterior. Revisar también el formulario en celular.

## 2026-10-15 - Sincronización en Windows y actualización de memoria

- `git pull --ff-only` completado en `main`: `e9e8aa4` -> `20f37d9` (tres commits). El primer intento se detuvo para proteger siete archivos modificados y dos nuevos; se creó un stash temporal y se comprobó después que los nueve archivos coincidían íntegramente con `HEAD`. Respaldo retirado tras la verificación; árbol limpio antes de esta actualización documental.
- Incorporados del remoto: consolidado de documentación (`fe01e81`), prevención de ocultar jornadas al guardar (`e9bcbdd`) y resolución de logos desde el backend (`20f37d9`). Estas correcciones ya están publicadas en Git; sigue pendiente confirmar visualmente su despliegue en producción.
- Revisados README, índice, memoria, bitácora reciente, estado de implementación, propuesta, planes de CMS/mobile/transmisión/baloncesto y scripts. README y planes iniciales conservan estados históricos; la lista A-D del consolidado del 14-oct sigue vigente, complementada por las entradas posteriores de jornadas/logos.
- Actualizada `docs/MEMORIA_PROYECTO.md`: sincronización actual, separación entre comprobaciones de hoy y evidencia histórica, pendientes funcionales aún sin implementar y distinción entre este entorno Windows y el otro equipo Fedora. Índice y estado de implementación enlazan esta continuidad.
- Pendientes inmediatos comprobados en código: modo lectura de planilla desde el inicio; scroll y botones de modales de Facturación/Playoff/Transmisión en móvil; bienvenida de jugador sin referencia financiera. Mantener además QA de producción, decisiones de datos e insumos externos de la lista A-D.
- Verificación local: `node backend/scripts/qaPublicacionJornadas.js` **PASS**; `npm --prefix backend run smoke:frontend` **49/49 PASS**. Estas pruebas no necesitan BD ni credenciales. Entorno: Windows/PowerShell, Node `v24.14.1`, npm `11.11.0`.
- Sin cambios funcionales, migraciones, arranque de servicios ni consultas o modificaciones de BD. No se ejecutaron `smoke:matrix`, `smoke:roles`, E2E mobile ni QA visual/productivo; continúan pendientes.

## 2026-10-14 - Logos de equipos en jornadas, resultados y playoff

- Causa confirmada: la API entrega rutas `/uploads/equipos/...`; `renderLogoEquipoPortal` las usaba sin normalizar, por lo que el navegador pedía los archivos a Vercel (404) en lugar del backend. Los logos estaban cargados correctamente.
- Corrección en la función compartida: usar `normalizarMediaPortal`, que resuelve rutas contra el backend y conserva URLs absolutas. El reemplazo por inicial sigue disponible para logos ausentes o con error; la inicial se lee de un atributo de datos sin interpolarla dentro del código del manejador.
- Verificación: los 27 logos distintos de los partidos de Abierta responden HTTP 200 con contenido de imagen desde el backend. Regresión ampliada para rutas relativas, absolutas, vacías y frontend/backend separados; PASS. Guards frontend 49/49; sintaxis JS y `git diff --check` OK.
- Publicación mediante commit y push a `main`; validar visualmente después del despliegue automático. Sin cambios de BD ni migraciones.

## 2026-10-14 - Cierre con commit y push

- El usuario establece realizar commit y push al terminar cada tarea; preferencia registrada en la memoria del proyecto.
- Se publica conjuntamente la corrección preventiva de jornadas, su regresión y la documentación de continuidad de esta sesión. La restauración de visibilidad en Railway ya fue aplicada y verificada.
- Validación previa: regresión de publicación PASS, guards frontend 49/49 y `git diff --check` OK. Comprobar el despliegue automático tras el push.

## 2026-10-14 - Corrección de publicación de jornadas desde el panel

- Reporte: Liga InterEmpresarial / Abierta muestra posiciones, pero no jornadas ni resultados. Consulta pública actual a `/api/public/eventos/34/partidos`: `ok: true`, `total: 0`, colecciones vacías.
- Hallazgo reproducido: el panel dibujaba todas las casillas desmarcadas cuando `portal_jornadas_habilitadas = null` (todas visibles); guardar sin cambios enviaba `[]`, ocultando fase regular y sus resultados. Confirmado también en Railway: el evento 34 tenía `[]` y 84 partidos; el evento 35 tenía `null` y 28 partidos.
- Corrección: casillas marcadas para `null`; guardar sin cambios conserva `null`, incluidas jornadas futuras. Se respetan `[]` y listas específicas; aclarado el texto del panel.
- El endpoint público indica `publicacion_restringida` cuando el filtro excluye partidos. El portal diferencia publicación restringida sin partidos de errores HTTP/JSON; ya no presenta estos últimos como ausencia de jornadas.
- Pruebas: `node backend/scripts/qaPublicacionJornadas.js` PASS (null/vacío/parcial, playoff, representación, guardado y errores); guards frontend 49/49; sintaxis de los tres JS modificados OK.
- Corrección en producción completada: la URL de Railway estaba al final de `.env.local`, fuera de las variables `DATABASE_URL`/`DB_*`; se usó sin divulgar credenciales. Respaldo previo exclusivo en `database/backups/publicacion-evento34-2026-10-14.json` (gitignored), con configuración y los 84 partidos. En una transacción se restauró únicamente `eventos.portal_jornadas_habilitadas=NULL` para el evento 34; comparación completa de partidos antes/después idéntica. Evento 35 sin cambios.
- Verificación HTTP pública posterior: `ok: true`, 84 partidos, 10 bloques de jornada, 20 finalizados con marcador. La restauración de datos ya surte efecto sin desplegar; la prevención del fallo del panel y los nuevos mensajes siguen locales, pendientes de despliegue.

## 2026-10-14 - Preparación de continuidad y memoria del proyecto

- `git pull` completado: `Already up to date.`; `main` en `fe01e81`, alineada con `origin/main`. Árbol limpio al iniciar.
- Revisados índice, bitácora reciente, estado de implementación, README y scripts disponibles. El README y partes históricas conservan estados antiguos; para pendientes vigentes usar el consolidado del 14-oct, más abajo.
- Creada `docs/MEMORIA_PROYECTO.md` y enlazada desde el índice: contexto, pendientes, decisiones externas y advertencia sobre la BD local del 10-oct según la sesión anterior.
- Verificación actual: `npm --prefix backend run smoke:frontend` -> **49/49 PASS**.
- Sin cambios funcionales, migraciones ni operaciones sobre bases de datos. No se ejecutaron `smoke:matrix`, `smoke:roles` ni QA visual en producción; continúan pendientes.

## 2026-10-14 - Estado consolidado y pendientes para continuar

> Sincronizado con `origin/main` (`e9e8aa4`) en el equipo Fedora. Sin
> migraciones nuevas (última: `075`). Sin cambios de código en esta
> entrada: solo se consolida el estado tras las sesiones del 13 y 14-oct
> en la oficina.

### Qué cambió desde el cierre del 11-oct
| Fecha | Cambio | Commit / tipo |
|---|---|---|
| 13-oct | Póster "Jornada / Resultados" muestra el marcador real (antes "? – ?") | `deb4ad4` |
| 13-oct | "Resultados de la jornada" de la landing ya no se corta en 8 partidos | `e71344a` |
| 13-oct | 2 fechas con año truncado corregidas en producción (partidos 6468, 6735) | datos |
| 13-oct | Regenerar fixture no agenda partidos nuevos antes de lo ya programado | `70adf1c` |
| 13-oct | Liga InterEmpresarial: jornadas renumeradas **por grupo** según la fecha real, con respaldo previo (`database/backups/campeonato20_partidos_backup_2026-10-13.json`) | datos |
| 14-oct | La "última jornada" de la landing se calcula por grupo | `11802ef` |
| 14-oct | Resultados de la landing con ventana de 3 días (un mismo fin de semana entra completo) y botón "Jornada / Resultados" visible en la pestaña principal de Partidos | `d99d5d7` |

Detalle: entradas del 13 y 14-oct más abajo.

### Revisión en producción (solo lectura, 14-oct)
- Lo que la entrada "2026-10-13 (parte 2)" dejó abierto quedó resuelto:
  la numeración en orden cronológico vino de la renumeración por grupo
  del 13-oct (con respaldo); el partido 6725 (CR NEUMATICOS vs
  Lactofino) ya está finalizado con planilla; las "jornadas 9 y 10" de
  LojaSystem son las últimas rondas del Grupo C en su propia numeración,
  no un error.
- Nuevo hallazgo, ver pendiente B.1: hay partidos con fecha pasada que
  siguen "programados" y sin planilla en 4 campeonatos.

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

## 2026-10-14 (parte 2) - "Resultados de la jornada" con ventana de días + botón de exportar más visible

> Commiteado y pusheado (`d99d5d7`).

El usuario compartió 5 capturas reales de planillas (partidos del 02-oct,
recién completados ese mismo día) que seguían sin verse en la landing,
aunque el fix anterior (parte 1, mismo día) ya mostraba bien los 7
resultados del 03-oct. También reportó que no encontraba dónde exportar
los resultados como imagen para el grupo de WhatsApp de los equipos.

### Resultados faltantes — la agrupación por jornada exacta era demasiado estricta
`obtenerResultadosUltimaJornadaPorCampeonato()` (parte 1) exigía que el
`jornada_key` coincidiera exacto dentro de cada grupo. Como distintos
grupos llegan a "su última jornada" en fechas ligeramente distintas (un
grupo ya en su ronda del 03-oct, otro todavía terminando la del 02-oct),
los partidos del 02-oct quedaban fuera para los grupos que ya tenían
resultados un día después — aunque fueran parte del mismo fin de semana
de juego. El propio conteo original del usuario ("12 partidos, 11 con
resultado") siempre sumó estos dos días juntos.

- `publicPortalService.js`: en vez de exigir coincidencia exacta de
  jornada, calcula por `(evento_id, grupo_id)` la fecha más reciente con
  resultado y devuelve todos los partidos de ese grupo dentro de una
  **ventana de 3 días hacia atrás** desde esa fecha (parámetro
  `ventanaDias`, configurable). Una jornada genuinamente anterior (jugada
  días o semanas antes) sigue quedando afuera por exceder la ventana.

Verificado: Liga InterEmpresarial pasa de 7 a **12 resultados** (los 7 del
03-oct + los 5 del 02-oct, exactamente las capturas compartidas).
Interjorgas Financiero (formato liga, sin grupos) da 3 — más correcto que
el 4 de antes, que incluía un resultado de una fecha distinta por una
coincidencia de `jornada_key`, no una regresión real.

### Botón de exportar — estaba escondido en una pestaña secundaria
"Jornada / Resultados" (el póster exportable como PNG para compartir,
implementado el 13-oct) vivía solo dentro de la pestaña "Plantilla
Fixture" de `partidos.html` — el usuario no lo encontraba porque la
pestaña por defecto es "Filtrar Partidos". Se duplicó el mismo botón ahí,
junto a "Buscar", visible sin tener que cambiar de pestaña.

### Verificación
`node --check`, balance de `<div>` en `partidos.html`,
`smokeFrontendRoleGuards.js` 49/49. Probado contra 2 campeonatos reales de
producción.

**Pendiente para el usuario**: confirmar que los 12 resultados se ven bien
en la landing, y que ahora encuentra el botón "Jornada / Resultados" sin
tener que buscarlo.

## 2026-10-14 - Renumeración de jornadas de Liga InterEmpresarial (datos) + fix de agrupación por grupo

> Commiteado y pusheado (`11802ef`). Cambio de DATOS en producción aplicado
> aparte (no es un commit de código): respaldo + renumeración de
> `partidos.jornada` para el campeonato 20, ver detalle abajo.

Continuación directa de la parte 2 de ayer (fix preventivo `70adf1c`): el
usuario pidió también corregir los datos ya existentes de "Liga
InterEmpresarial" (jornadas desordenadas respecto a la fecha real, por
agregar equipos después del sorteo), con la condición explícita de
respaldar antes, ser prolijo para no dañar lo ya hecho, y no afectar el
campeonato en curso.

### 1. Respaldo
Antes de tocar nada: `database/backups/campeonato20_partidos_backup_2026-10-13.json`
(gitignored) — 112 filas de `partidos`, 5 `grupos`, 36 `grupo_equipos` del
campeonato 20, completas, previas a cualquier cambio. También existe un
backup completo de toda la BD de Railway del 10-oct
(`database/backups/railway-20261010-181024.custom.backup`, de otra
sesión) como red de seguridad adicional a nivel de toda la base.

### 2. Alcance: se investigó qué tan extendido estaba el problema
Un barrido de `partidos` en toda la producción encontró **5 eventos** con
jornadas fuera de orden cronológico, no solo el de Liga InterEmpresarial:
eventos 16 y 18 (campeonato "Copa Velocity Máster", organizador Jose Luis
Guachizaca), 19 ("CAMPEONATO BARRIAL DE FUTBOL", Edwin Guerrero), 30
("TORNEO INTERINST. DE FÚTSALA...", Fernando Maurad), y 34 ("Liga
InterEmpresarial", Liliana Herrera — el del usuario). **Solo se tocó el
34** (y se confirmó que el 35 "Femenino" del mismo campeonato ya estaba
en orden, no necesitaba nada) — los otros 4 pertenecen a OTROS
organizadores y no se tocaron sin su conocimiento; quedan anotados como
pendiente si en algún momento se decide ofrecer la misma corrección.

### 3. Hallazgo clave antes de renumerar: los grupos no comparten avance
Investigando el campeonato 20 (evento 34 "Abierta", grupos A-D) se
confirmó que cada grupo tiene su **propio avance de jornadas
independiente** — ej. el Grupo C tenía partidos en "jornada 2" Y "jornada
9" programados para la MISMA fecha (16-oct), porque son rondas realmente
distintas que coincidieron en el calendario al regenerar fixture varias
veces. Por eso **no se renumeró de forma global por fecha** (eso hubiera
fusionado rondas distintas de un mismo grupo) — se renumeró **por grupo**:
dentro de cada grupo, sus propios bloques de jornada (nunca se separan ni
se fusionan entre sí) se reordenan por fecha real (ascendente, con la
jornada vieja como desempate si coinciden en fecha, y los bloques sin
fecha al final en su orden relativo previo) y se renumeran 1, 2, 3...

Vista previa revisada antes de aplicar (33 bloques en total, 26 cambiaron
de número), aplicada en una sola transacción. Verificado después: 112
partidos totales sin cambios (ninguno se perdió ni duplicó), 19
finalizados con resultado sin cambios (solo se tocó la columna
`jornada`), y los 4 grupos quedaron con numeración estrictamente
ascendente y coherente con la fecha real.

### 4. Efecto colateral encontrado y corregido: resultados de la landing
Al renumerar por grupo, `obtenerResultadosUltimaJornadaPorCampeonato()`
(el fix de ayer, parte 1) dejó de funcionar bien: agrupaba solo por
`evento_id`, así que si el Grupo A quedaba en su jornada 3 y el Grupo B en
su jornada 2 para la MISMA fecha real (cada uno con su propio avance),
la función solo mostraba el grupo cuyo número coincidía con el de mayor
`id`, dejando fuera a los demás aunque fueran de la fecha correcta.

- `publicPortalService.js`: `ultima_por_grupo` ahora agrupa por
  `(evento_id, grupo_id)` en vez de solo `evento_id` — cada grupo aporta
  su propia última jornada con resultado, sin depender de que el número
  coincida con el de otro grupo.

### Verificación
Backup confirmado antes de tocar nada. Plan de renumeración revisado en
vista previa (dry-run) antes de aplicar. Conteos de `partidos` y de
finalizados-con-resultado verificados idénticos antes/después.
`obtenerResultadosUltimaJornadaPorCampeonato(20)` vuelve a dar los mismos
7 resultados correctos que ayer (ahora vía el grupo+jornada real de cada
uno, no por coincidencia de número); campeonato 8 (Interjorgas) sin
cambios (4 resultados). `node --check`, `smokeFrontendRoleGuards.js`
49/49.

**Pendiente para el usuario**: confirmar en producción que `jornadasplantilla.html`
("Jornada / Resultados") y el selector de jornada de `partidos.html` se
ven bien con la nueva numeración para Liga InterEmpresarial.

## 2026-10-13 (parte 2) - Regenerar fixture no agenda partidos nuevos antes de lo ya programado + estado al retomar

> Commiteado y pusheado (`70adf1c`) desde la oficina, sin entrada propia
> en la bitácora. Se documenta aquí al retomar el 13-oct en el equipo
> Fedora, a partir del mensaje de commit y del diff; no verificado de
> nuevo por esta sesión.

- `Partido.js` (`regenerarFixturePreservandoJugados`): el cursor de fecha
  para los partidos NUEVOS arrancaba siempre en "hoy". Ahora parte del
  día siguiente a la fecha más reciente entre los partidos preservados
  de la categoría (finalizado, no_presentaron_ambos, programado,
  suspendido, aplazado, en_curso), o de hoy si es más tarde. Así una
  jornada de número mayor nunca queda fechada antes que una ya
  programada. Aplica a modo grupos y modo liga.
- Es el fix preventivo del desorden reportado arriba ("jornada 5 jugada
  el 26-sep, antes que la jornada 1"). El commit dice que la corrección
  de los datos existentes iría "en un commit aparte, con respaldo
  previo": ese commit no existe en el repo.

### Estado observado en producción al retomar (solo lectura, 13-oct)
> **Actualización 14-oct**: resuelto. La numeración la corrigió la
> sesión de la oficina el 13-oct, por grupo y con respaldo (ver entrada
> "2026-10-14 - Renumeración..."); 6725 ya está finalizado; las
> jornadas 9 y 10 son rondas finales del Grupo C. Se conserva el texto
> original abajo.

Liga InterEmpresarial, categoría Abierta (evento 34): 28 equipos, 84
partidos. La numeración de jornadas **ya aparece en orden cronológico**
(J1 26-sep→02-oct, J2 02→03-oct, J3 03→17-oct, J4 16→17-oct, J5
16-oct), es decir, alguien renumeró o reprogramó después del reporte;
no hay registro de cómo ni respaldo nuevo en `database/backups/`. No hay
fechas con año inválido en toda la tabla. Quedan tres cosas por revisar
con el usuario:
- Partido 6725 (CR NEUMATICOS vs Lactofino), jornada 1, sigue
  `programado` con fecha 02-oct ya pasada: falta su planilla o no se
  jugó.
- Jornadas 9 y 10 con un solo partido cada una (6821 y 6825, ambos de
  "LojaSystem", pendientes y sin fecha): efecto de agregar ese equipo y
  regenerar; las jornadas nuevas continúan después de la última.
- La jornada 3 mezcla 3 partidos jugados (03-oct) con 6 programados
  (16/17-oct).

La BD local del equipo Fedora sigue siendo el respaldo del 10-oct: no
tiene las 2 correcciones de fecha ni los equipos/partidos nuevos.

## 2026-10-13 - Póster de Jornada/Resultados + "Resultados de la jornada" incompletos en la landing

> Commiteado y pusheado (`deb4ad4`, `e71344a`). Datos de producción
> corregidos puntualmente (2 fechas), sin migración nueva.

### Parte 1 — Pedido inicial: tabla de resultados exportable como imagen

El usuario pidió agregar, dentro del sistema (no solo en la landing
pública), una tabla de resultados "de acuerdo a las planillas" exportable
como imagen. Investigando se encontró que la funcionalidad **ya existía**:
botón "Plantilla Jornada" en Partidos → `jornadasplantilla.html` (póster
con Exportar PNG/PDF vía `html2canvas`, mismo patrón que fixture/grupos/
tablas), pero con un bug que la dejaba inservible para resultados: leía
`p.goles_local`/`p.goles_visitante` — campos que no existen en el payload
de `GET /partidos/evento/:id` (el campo real es `resultado_local`/
`resultado_visitante`, confirmado contra datos reales) — así que un
partido finalizado siempre mostraba "? – ?" en vez del marcador real.

- `jornadasplantilla.js`: usa los campos correctos. El cruce de playoff
  (`renderCrucePlayoffJ`) ya los leía bien, por eso el bug solo afectaba
  al póster de jornada regular.
- Si no hay jornada con partidos "programado", el selector ya no cae por
  defecto a la jornada 1 — prioriza la última jornada ya finalizada.
- El título del póster dice "RESULTADOS JORNADA X" en vez de "JORNADA X"
  cuando todos los partidos de esa jornada ya se jugaron.
- `partidos.html`: el botón pasa de "Plantilla Jornada" a "Jornada /
  Resultados" para que se note que también sirve para compartir
  resultados.

### Parte 2 — "No me presenta todos los resultados de la última fecha jugada"

Mientras se trabajaba en la parte 1, el usuario reportó en producción (captura
de la landing, campeonato "Liga InterEmpresarial 1era Edición"): 12
partidos en la última jornada, 11 con resultado cargado, pero la landing
solo mostraba 8.

**Causa raíz**: la sección "Resultados de la jornada" de la landing (dos
copias idénticas del mismo SQL, en `authController.construirLandingOrganizador`
y `publicPortalController.listarResultadosRecientesPorCampeonato`) traía
"los últimos 8 partidos con resultado del campeonato completo" ordenados
por fecha/id, **sin agrupar por categoría ni por jornada**. Si el
campeonato tiene varios grupos/categorías, sus partidos compiten por los
mismos 8 cupos — se verificó con el campeonato real: la jornada 3 (última
con resultados) tiene 7 partidos repartidos en 4 grupos (A-D), y el
`LIMIT 8` dejaba fuera 1 de esos 7 y colaba 2 partidos de una jornada
anterior (jornada 1) para completar el cupo.

- Nueva `publicPortalService.obtenerResultadosUltimaJornadaPorCampeonato()`:
  para cada categoría del campeonato calcula su propia última jornada con
  resultado (por número de jornada; si no tiene, cae a fecha) y devuelve
  TODOS sus partidos, sin límite artificial (solo un tope de seguridad de
  60). Los dos controllers ahora llaman a esta única función en vez de
  repetir el SQL.

**El resto del "12 vs 7" era un problema de datos, no de código**: investigando
por qué el conteo del usuario no cuadraba exacto, se encontraron 2 fechas
corruptas en producción (año truncado a 3 dígitos: "0026"/"0001" en vez de
"2026") que escondían esos partidos de CUALQUIER vista ordenada por
fecha — ni el `LIMIT 8` viejo ni la nueva agrupación por jornada podían
mostrarlos mientras su fecha fuera inválida:
- Partido 6468 (NUTRIFARM 2-2 VELOCITY, jornada 1, finalizado): "0026-10-02"
  → "2026-10-02" (solo el año estaba truncado, día/mes ya coincidían con
  el resto de esa jornada).
- Partido 6735 (SERVIENTREGA vs MOTRICENTRO KIA, jornada 2, programado,
  sin resultado): fecha placeholder "0001-01-01" → "2026-10-16", alineada
  con sus 2 partidos hermanos de la misma jornada/grupo.

Se barrió toda la tabla `partidos` de producción buscando años < 2020:
no aparecieron más casos. Se confirmó además que la numeración de
`jornada` de este campeonato específico está desordenada respecto a la
fecha real (ej. jornada 5 jugada el 26-sep, ANTES que jornada 1 el 2-oct)
— efecto residual de regeneraciones de fixture anteriores (01-oct). No se
tocó esa numeración; solo se documenta como **pendiente de decisión del
usuario** si quiere que se renumeren las jornadas para que coincidan con
el orden cronológico real (afecta solo la etiqueta "Jornada N" mostrada,
no los resultados/tablas en sí).

### Verificación
`node --check` en los 5 archivos tocados, columna `resultado_local`/
`resultado_visitante` confirmada contra datos reales, balance de `<div>`,
`smokeFrontendRoleGuards.js` 49/49. La nueva función de resultados probada
contra 2 campeonatos reales de producción (7 y 4 resultados respectivamente)
y contra un `campeonato_id` inexistente (responde vacío sin error). Las 2
correcciones de fecha verificadas antes/después directamente en
producción.

## 2026-10-11 - CIERRE DE SESIÓN (3 partes) y pendientes para continuar desde la oficina

> Todo commiteado y pusheado a `origin/main`. Sin migraciones nuevas.

### Qué quedó hecho hoy (todo frontend, sin cambios de backend ni de datos)
| Parte | Cambio | Commit |
|---|---|---|
| 1 | Diálogos de formulario (`sgd-dialog`) con scroll, cabecera y botones fijos; "Editar categoría" en 6 secciones; X para cerrar; el error lleva al campo | `dde5080` |
| 2 | Ningún formulario se cierra con clic fuera (8 lugares); modales antiguos (`.modal-content`) con título, X y botones fijos; modales por encima de la barra superior en celular | `e53ad2d` |
| 3 | Editar categoría oculta los campos que no aplican (límites de cambios en "Entra y sale", juveniles, ascendentes, clasificados/llave según método) | `96d571c` |

Detalle y verificación: entradas "2026-10-11", "(parte 2)" y "(parte 3)"
más abajo.

### Criterios de formularios confirmados por el usuario
- Todo formulario debe poder recorrerse con scroll y tener Guardar /
  Cancelar siempre visibles.
- Ningún formulario se cierra por un clic fuera: solo Cancelar, X o Esc.
  Las ventanas de solo consulta y los avisos sí pueden cerrarse así.
- Los campos que no aplican según otra opción del mismo formulario se
  ocultan (o desactivan), no se dejan editables.
- Cambiar sin dañar lo que ya funciona: verificar en navegador antes de
  subir.

### Piezas reutilizables que quedaron en `core.js` (`mostrarFormularioModal`)
- `{ type: "section", label, icon, hint }` → título de sección.
- `span: 2` → campo a todo el ancho.
- `visibleWhen: (valores) => boolean` → campo dependiente; oculto no se
  valida y conserva su valor.
- `ancho: "lg"` (860px) / `"md"` (640px) / `"sm"`.

### Para continuar desde la oficina (otro equipo)
La carpeta se sincroniza por MEGA, pero MEGA **no** copia lo que empieza
con punto: `.git`, `.env`, `.vscode` son propios de cada equipo. Por eso
en la oficina los archivos llegan actualizados por MEGA mientras el
`.git` local sigue apuntando a un commit viejo, y `git status` los
muestra como "modificados" aunque sean idénticos a lo ya subido.

1. Esperar a que MEGA termine de sincronizar.
2. `git fetch origin`
3. `git diff --stat origin/main` → si no imprime nada, la carpeta ya es
   igual a `origin/main`: alinear con `git reset origin/main` (no toca
   ningún archivo, solo mueve el puntero). `git status` queda limpio.
4. Si el `diff` sí muestra archivos, **no** hacer `reset`: hay trabajo
   local sin subir o MEGA no terminó. Revisar antes de continuar.
5. `cd backend && npm install` solo si `node_modules` llegó de otro
   sistema operativo (trae binarios de `sharp` de la otra plataforma).
6. `backend/.env` es el de ese equipo; el de Fedora no viaja. Referencia:
   `backend/.env.example` y la sección "Cómo levantar el proyecto en el
   equipo Fedora" del cierre del 2026-10-10.
7. `index.html` con Live Server: abrir con la raíz en `frontend/`
   (`.vscode/settings.json` → `"liveServer.settings.root": "/frontend"`)
   o usar `http://localhost:5000/index.html` del backend.

Último commit de código: `96d571c`. Sin migraciones nuevas (última:
`075`). Producción: `https://ltyc.corpsimtelec.com/`.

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

## 2026-10-11 (parte 3) - Editar categoría: los campos que no aplican se ocultan (sustitución "Entra y sale")

> Commiteado y pusheado (`96d571c`).

El usuario mostró que, al elegir "Entra y sale (fútbol sala, sin
límite)" en Editar categoría, seguían visibles "Cambios oficiales
permitidos" y "Cambios de salvamento", que no tienen sentido con cambios
ilimitados. El formulario de **crear** categoría ya los ocultaba
(`actualizarVisibilidadSustitucion`); el de **editar** no.

- `core.js` (`mostrarFormularioModal`): nueva opción por campo
  `visibleWhen(valores)`. Se evalúa al abrir y en cada cambio; el campo
  oculto conserva su valor y no se valida (un valor inválido que quedó
  oculto no puede bloquear el guardado con un error invisible).
- `style.css`: `.sgd-field[hidden]` (el `display:flex` del campo anulaba
  el atributo `hidden`).
- `eventos.js` (`editarEvento`), mismas reglas que ya usa el formulario
  de crear y las validaciones existentes:

| Campo | Se muestra cuando |
|---|---|
| Cambios oficiales / Cambios de salvamento | Modo de sustitución = Estándar |
| Máx. ascendentes por partido | Jugadores ascendentes = Sí |
| Cupos juveniles / Máximo años menor | Categoría juvenil = Sí |
| Clasifican por grupo | Método = grupos, liga, mixto o tabla acumulada |
| Tamaño de llave eliminatoria | Método = eliminatoria, mixto o tabla acumulada |

  Al guardar en "Entra y sale" se conservan los límites que ya tenía la
  categoría (no lo que hubiera quedado escrito en los campos ocultos).
  El resto del payload no cambia.

### Verificación
Brave headless, backend local, "Editar categoría" real (evento 34), con
el `PUT` interceptado para leer el cuerpo sin escribir en la BD (11/11):
cada campo se oculta/muestra según la tabla; guardar sin tocar nada
envía los mismos valores guardados (estandar/5/1); en "Entra y sale" un
límite fuera de rango oculto no bloquea ni se envía; en Estándar el
mismo valor (99) sí se rechaza con mensaje; la fila de la BD quedó
idéntica. `node --check`, `smokeFrontendRoleGuards.js` 49/49.

No verificado: un guardado real contra el servidor desde el diálogo.

## 2026-10-11 (parte 2) - Ningún formulario se cierra con un clic fuera + botones fijos en los modales antiguos

> Commiteado y pusheado (`e53ad2d`).

Dos pedidos del usuario: (1) ningún formulario debe cerrarse al hacer
clic fuera; (2) hacer el pendiente de la entrada de abajo (botón Guardar
fijo en los modales `.modal-content`), sin dañar lo que ya funciona.

### 1. Clic fuera ya no cierra formularios
Regla aplicada: si el modal tiene formulario, solo se cierra con
Cancelar, la X o (donde ya existía) Esc. Las vistas de solo consulta y
los avisos conservan el cierre con clic fuera. Se quitó el handler en
los 8 lugares donde existía:

| Archivo | Modal |
|---|---|
| `core.js` `mostrarFormularioModal` | todos los formularios `sgd-dialog` (ayer solo se bloqueaba si había cambios; ahora siempre) |
| `planilla.js` | inscribir jugador desde planilla |
| `eliminatorias.js` | programar partido y auto-programar llave |
| `transmision.js` | crear/editar transmisión |
| `dashboard-admin.js` | plan/estado del organizador |
| `login.js` | cuenta con pago pendiente (subir comprobante) |
| `public-pricing.js` | pago de plan |
| `facturacion.html` | config del emisor y documento; `modal-detalle` (consulta) sí sigue cerrando con clic fuera |

Se verificó antes que cada uno tiene su propio botón de cerrar/cancelar.
En `core.js`, además, el clic fuera ya no le quita el foco al campo
(si no, Esc dejaba de responder). `campeonatos`, `equipos`, `jugadores`
y `finanzas` nunca tuvieron cierre por clic fuera. `app.js` (solo lo
carga `admin.html`, que no tiene `.modal`) no se tocó.

### 2. Modales antiguos (`.modal-content`): título y botones fijos
Solo CSS en `style.css`, sin tocar el HTML ni el JS de los 5 modales
(`modal-campeonato`, `modal-equipo`, `modal-jugador`,
`modal-planilla-jugador`, `modal-ver-movimiento`): título/cabecera y X
`position: sticky` arriba, y barra de botones sticky abajo con fondo y
borde, cubriendo las tres estructuras que existen (`form > .form-actions`,
`.modal-footer` directo, `.modal-body > form > .modal-footer`).

Hallazgo corregido de paso: en celular la barra superior de la página
(`z-index` 10010) tapaba el título y la X de estos modales (`z-index`
9999). `.modal` sube a 10900: sobre la barra y el menú, bajo los
diálogos de aviso/confirmación (10950).

### Verificación
Brave headless, backend local, sesión de organizadora:
- Los 4 modales con formulario, en 1366x600 y 390x700 (24/24): título, X
  y botones visibles al inicio y al final del scroll; el último campo no
  queda tapado por la barra ni el primero por el título; sin scroll
  horizontal; clic fuera no cierra. Título no tapado por la barra
  superior en ninguno de los 8 casos.
- Clic fuera: facturación config/doc siguen abiertos, detalle se cierra;
  los 2 de eliminatorias siguen abiertos; formulario `sgd-dialog` sin
  cambios sigue abierto y Esc lo cierra; un aviso informativo se cierra
  como antes.
- Flujo real: "Nuevo Campeonato" y "Nuevo Equipo" abren con su botón,
  no se cierran con clic fuera, y Cancelar (visible sin desplazar)
  cierra. Sin escrituras a la API.
- Se repitió la batería de "Editar categoría" de la entrada de abajo:
  19/19. `node --check`, `smokeFrontendRoleGuards.js` 49/49.

No verificado en pantalla: "Nuevo Jugador" abierto por su flujo real
(requiere campeonato/categoría/equipo elegidos; su diseño se probó
abriendo el modal directamente) y los modales de transmisión, pago de
plan, pago pendiente y admin de organizadores (solo se les quitó una
línea; no se abrieron en navegador).

## 2026-10-11 - Diálogos de formulario con scroll y botones siempre visibles (editar categoría)

> Commiteado y pusheado (`dde5080`).

El usuario reportó desde producción (`eventos.html`, "Editar categoría")
que el formulario no tenía scroll y no se podía llegar al botón Guardar.

### Causa
`.sgd-dialog` (el diálogo común de `mostrarAlerta` /
`mostrarConfirmacion` / `mostrarFormularioModal` / `mostrarPrompt`) no
tenía alto máximo y usa `overflow: hidden`: cualquier contenido más alto
que la pantalla quedaba recortado, botones incluidos. "Editar categoría"
tiene 24 campos y no cabe en ninguna pantalla normal. Además el ancho
`lg` nunca se aplicaba (`width: min(100%, 580px)` lo limitaba a 580px).

### Cambios
`style.css` (componente común, aplica a todos los diálogos `sgd-`):
- El diálogo se limita al alto de la pantalla (`100dvh`), con cabecera y
  barra de botones fijas; solo el cuerpo hace scroll.
- Barra de botones con fondo y borde propios; en móvil los botones
  ocupan el ancho.
- Los anchos `md` (640px) y `lg` (860px) ahora sí se aplican.
- Estilos nuevos: título de sección, campo inválido, input de color, y
  el mensaje de error queda pegado al borde inferior del cuerpo.

`core.js` (`mostrarFormularioModal`):
- Nuevo tipo de campo `{ type: "section", label, icon, hint }` para
  agrupar formularios largos.
- Botón X para cerrar en la cabecera.
- Con cambios sin guardar, el clic fuera del diálogo ya no lo cierra
  (antes descartaba todo el formulario); Cancelar, X y Esc sí cierran.
- Validación propia en vez del globo nativo del navegador: el error
  nombra el campo, hace scroll hasta él y lo resalta.

`eventos.js` (`editarEvento`): los mismos 24 campos, sin cambios de
datos, agrupados en 6 secciones — Datos generales, Formato de
competencia, Morosidad, Carné, Edades/juveniles/ascendentes y
Sustituciones. "Mostrar edad en carné" se movió a la sección Carné.

Los otros formularios que usan el mismo componente (`equipos.js`,
`jugadores.js`, `partidos.js` x3, `eliminatorias.js` x2) heredan el
scroll, la X y el comportamiento de cierre sin tocar su código.

### Verificación
Brave headless contra el backend local, sesión de organizadora, abriendo
"Editar categoría" real en 1366x700, 1280x560 y 390x780 (19/19):
diálogo dentro de la pantalla; cuerpo con scroll; cabecera y Guardar
visibles sin desplazar; último campo alcanzable; nombre vacío → no
guarda, error visible y campo resaltado; clic fuera con cambios no
cierra; la X cierra; ningún `PUT` enviado. Una confirmación corta sigue
centrada y sin scroll. Se comparó la lista de `name:` antes/después:
mismos 24 campos. `node --check`, `smokeFrontendRoleGuards.js` 49/49.

No verificado: guardar de verdad una categoría desde el diálogo nuevo
(se evitó escribir datos; el armado del payload no cambió) y los otros 7
formularios en pantalla.

**Pendiente** (resuelto en la parte 2, arriba): los modales antiguos
(`.modal-content`) tenían scroll pero el botón Guardar se iba al final.

## 2026-10-10 - CIERRE DE SESIÓN (4 partes) y pendientes para continuar

> Todo commiteado y pusheado. `origin/main` = `1548625` + el commit de
> este cierre. Sin migraciones nuevas: la última sigue siendo la `075`.

### Qué quedó hecho hoy
| Parte | Cambio | Commit |
|---|---|---|
| 1 | Entorno Fedora armado; organizador solo lee tablas de sus campeonatos; planilla solo lectura filtra cruces de playoff | `5b35f0d` |
| 2 | `GET /api/eliminatorias/evento/:id` exige sesión y scoping; QA en pantalla de planilla solo lectura | `86b6414` |
| 3 | Importar Jugadores lee todas las hojas del Excel y distingue masculino/femenino | `e32ef5d` |
| 3 | Aviso de deuda al ingresar: funciona, solo dirigente/técnico, nunca en páginas públicas | `27f9f0d` |
| 4 | Finanzas del equipo solo para dirigente y técnico; el jugador queda sin acceso (web y móvil) | `35deb9d` |

Detalle y verificación de cada una: entradas "2026-10-10 (parte 2/3/4)"
y "2026-10-10 - Entorno Fedora" más abajo.

### Reglas de negocio confirmadas por el usuario hoy
- El **organizador** ve todo lo relacionado con los torneos que
  organiza, y nada de los torneos de otro organizador.
- Las **finanzas del equipo** las ven solo **dirigente** y **técnico**
  (quienes llevan las cuentas). El **jugador** no ve nada financiero.
- Nada de deuda ni finanzas en páginas públicas.
- La captura/edición de planilla sigue siendo exclusiva del
  organizador; dirigente/técnico solo consultan la de su equipo.
- Flujo de trabajo: cambio hecho y verificado → commit y push a `main`
  sin pedir confirmación.

### Cómo levantar el proyecto en el equipo Fedora
- Carpeta en MEGA; MEGA no sincroniza archivos que empiezan con punto
  (`.git`, `.env*`, `.vscode`), así que eso vive solo en cada equipo.
- Backend: `cd backend && npm run dev` → `http://localhost:5000`
  (también sirve el frontend completo en `http://localhost:5000/index.html`).
- BD: PostgreSQL 18 local, base `gestionDeportiva`, rol del usuario del
  sistema por socket. `backend/.env`: `DB_HOST=/var/run/postgresql`,
  `DB_USER=<usuario>`, `DB_PASSWORD=` vacío.
- Datos: restaurados desde producción el 2026-10-10
  (`database/backups/railway-20261010-181024.custom.backup`). Para
  refrescar: `pg_dump "<URL pública de Railway>" -Fc --no-owner --no-acl -f <archivo>`
  y `pg_restore -d gestionDeportiva --no-owner --no-acl <archivo>` sobre
  una base vacía. La URL está en `.env.local` de la raíz (fuera de git).
  Producción solo para lectura/respaldos; las pruebas que escriben van
  contra la BD local.
- Live Server: `index.html` usa `<base href="/">` (necesario para
  `/liga/<slug>`), por eso desde `/frontend/index.html` sale sin estilos.
  Solución local: `.vscode/settings.json` con
  `"liveServer.settings.root": "/frontend"` y abrir
  `http://127.0.0.1:5500/index.html`. En `backend/.env`,
  `FRONTEND_URL=http://127.0.0.1:5500`.
- QA en navegador con sesión: funciona con `puppeteer-core` + Brave del
  sistema (`/usr/bin/brave-browser`, headless), instalados fuera del
  repo; la sesión se inyecta con un token firmado con el `JWT_SECRET`
  local (solo contra la BD local).
- `database/backups/railway-migration-20260730.custom.backup` está vacío
  (0 bytes): no sirve como respaldo.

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

## 2026-10-10 (parte 4) - Finanzas del equipo solo para dirigente y técnico (el jugador queda fuera)

> Commiteado y pusheado (`35deb9d`).

El usuario confirmó la interpretación de la parte 3 (el aviso es para
**dirigente** y técnico; el organizador ve todo lo de los torneos que
organiza, sin cambios) y definió la regla general: lo de finanzas solo
lo ven dirigente y técnico. El rol `jugador` tenía acceso de lectura en
varios puntos; se cerró en todos:

- `finanzaRoutes.js`: `movimientos`, `equipo/:id/estado-cuenta`,
  `morosidad` y `resumen-equipos` pasan a `LECTURA_FINANZAS_ROLES`
  (administrador, organizador, tecnico, dirigente).
- `mobileRoutes.js`: `GET /equipos/:id/estado-cuenta` y
  `GET /campeonatos/:id/finanzas` rechazan al jugador con 403 (antes solo
  pedían sesión). El resto de roles de la app móvil no cambia.
- `sessionService.js`: el jugador ya no recibe el permiso
  `finanzas:read` en su sesión.
- `core.js`: `finanzas.html` sale de `JUGADOR_ALLOWED_PAGES` (si entra
  por URL vuelve a Mi Portal) y se le quitan del menú y de los accesos
  directos todos los enlaces a Finanzas. Nuevo `Auth.isJugador()`.
- `equipos.js`: para el jugador no se pide morosidad ni estado de
  cuenta y no se muestra el panel "Estado de Cuenta de tu Equipo" ni el
  badge de deuda.
- De paso: el banner "Aviso financiero" de Mi Portal ahora se mantiene
  mientras exista la deuda; antes solo aparecía si Mi Portal era la
  primera página de la sesión (compartía el "una vez por sesión" de la
  notificación emergente).
- `smokeFrontendRoleGuards.js`: el caso `jugador-finanzas` pasa de
  permitido a denegado.

### Verificación
BD local, mismo usuario con equipo y deuda cambiando su rol real (y
restaurado al final):
- HTTP, 6 rutas de finanzas (4 web + 2 móvil): jugador 403 en las 6;
  dirigente y técnico 200 en las 6; administrador 200; organizadora
  dueña 200; organizador ajeno 403.
- Navegador (Brave headless): jugador → `finanzas.html` redirige a Mi
  Portal, 0 enlaces a Finanzas, sin banner, 0 llamadas a `/finanzas`
  en Mi Portal y Mi Equipo; dirigente → entra a Finanzas, conserva
  enlaces y banner.
- `node --check`, `smokeFrontendRoleGuards.js` 49/49.
- NO ejecutado: `smoke:matrix` (requiere los usuarios QA sembrados).

**Nota**: `pases.html` ya estaba negado al jugador. Las cuentas QA de
jugador que existan en producción pierden el acceso a Finanzas con este
deploy — es el efecto buscado.

## 2026-10-10 (parte 3) - Importación de jugadores lee todas las hojas (masculino/femenino) + aviso de deuda solo para dirigente/técnico

> Commiteado y pusheado (`e32ef5d`, `27f9f0d`).

### Importar Jugadores: ya no se asume "la primera hoja"
El usuario reportó que en Liga InterEmpresarial le envían un solo Excel
por empresa y, al importarlo en el equipo masculino, se cargaba la lista
del femenino. Causa confirmada con el archivo real de Induloja: trae
`Datos Mujeres Induloja` (1ra hoja), `Datos Hombres Induloja` e
`Instrucciones`, y `procesarArchivoImportacionJugadores` leía siempre
`wb.SheetNames[0]`.

`jugadores.js` (solo frontend, el endpoint `/jugadores/importar-masivo`
no cambia):
- Se analizan TODAS las hojas visibles. Una hoja cuenta como lista de
  jugadores si tiene una fila de encabezados reconocible (2+ columnas de
  identidad entre nombre/apellido/nombre completo/cédula) dentro de las
  primeras 25 filas — así `Instrucciones`/`Notas`/`Control` quedan fuera
  y se toleran hojas con título encima de la tabla.
- El género de cada hoja se deduce de su nombre (femenino/mujeres/damas…
  vs masculino/hombres/varones…). El género de destino se deduce del
  nombre de la categoría y, si no dice nada, del nombre del equipo.
- Con una sola hoja útil se importa esa. Con varias: si exactamente una
  coincide con el género de destino se elige sola; si no hay pista (caso
  real: categoría "Abierta", equipo "INDULOJA") se abre un diálogo para
  elegir la hoja, mostrando género detectado y cantidad de jugadores.
  Cancelar no importa nada.
- Si la única hoja disponible es de un género distinto al de la
  categoría, se pide confirmación antes de importar.
- El resumen final indica la hoja importada y las hojas NO importadas.
- Extras: alias de cédula adicionales (`Ced. Identidad`, `N° Cédula`…),
  número de fila real en los errores, y las columnas de foto descartan
  textos de relleno como "Dejar vacío" (venían en el archivo real y se
  habrían guardado como URL). La plantilla descargable agrega la
  instrucción 8 (una hoja por rama).

Verificación (lógica extraída de `jugadores.js` y ejecutada en Node con
SheetJS 0.18.5, la misma versión del frontend, sobre 38 archivos reales
de InterEmpresas e Interjorgas):
- Induloja: categoría sin pista → diálogo con las 2 hojas (12 mujeres /
  20 hombres); "ABIERTA MASCULINO" → hombres (20) automático; "ABIERTA
  FEMENINO" o equipo "INDULOJA FEMENINO" → mujeres (12) automático.
- 32 archivos de plantilla estándar: misma hoja y misma cantidad de
  jugadores que antes. 3 archivos con título sobre la tabla que antes
  daban 0 filas ahora se leen (ILELSA x2, Induglass).
- Siguen sin leerse 2 formatos libres (Municipio de Loja "PLANILLA
  EMPRESARIAL ML", Servientrega "NÓMINA"): no tienen columnas
  reconocibles, igual que antes.
- NO probado: el flujo completo en `jugadores.html` con clic real
  (diálogo de selección y POST de importación). Pendiente del usuario.

### Aviso de deuda al ingresar
`core.js`: el aviso "Adeudado hasta el momento: …" nunca se mostraba
(llamaba a `/finanzas/equipos/:id/estado-cuenta`, la ruta real es
`/finanzas/equipo/…` → 404 silencioso desde `6aef7cc`). Corregido, y por
indicación del usuario queda solo para quienes llevan las cuentas del
equipo: `dirigente` y `tecnico` (se quita `jugador`), y nunca en páginas
públicas (`PUBLIC_PAGES`, incluida la landing `/liga/<slug>`).

El usuario escribió "organizador y técnico"; se interpretó como
dirigente y técnico porque el aviso se arma con los equipos asociados a
la cuenta y el organizador no tiene equipos propios (ve la morosidad de
todos en Finanzas). Confirmado por el usuario (ver parte 4).

Verificación en navegador (Brave headless, BD local): dirigente con
deuda en página interna → aviso visible y `estado-cuenta` 200; técnico
→ visible; jugador → sin aviso ni llamada; dirigente en `index.html` y
`torneos.html` → sin aviso ni llamada; dirigente con saldo a favor → sin
aviso. Nota: una cuenta con cambio de contraseña obligatorio no ve el
aviso hasta cambiarla (el flujo se detiene antes, comportamiento previo).

**Pendiente menor** (resuelto en la parte 4): el jugador conservaba la
pestaña Estado de Cuenta en `finanzas.html`.

## 2026-10-10 (parte 2) - Llave de playoff interna exige sesión + QA en pantalla de planilla solo lectura

> Commiteado y pusheado (`86b6414`).

El usuario aprobó cerrar el hallazgo anotado en la entrada de abajo.

- `eliminatoriaRoutes.js`: `GET /api/eliminatorias/evento/:evento_id` ya
  no es público — `requireAuth` + `requireRoles(administrador,
  organizador, operador_sistema, tecnico, dirigente, jugador)`.
- `eliminatoriaController.obtenerPorEvento`: reutiliza
  `validarAccesoEventoGestion` (organizador solo sus campeonatos;
  tecnico/dirigente/jugador solo campeonatos donde tienen equipo).
- Confirmado antes de tocar: el portal público no usa esta ruta (va por
  `/api/public/eventos/:id/eliminatorias`) y los 4 consumidores internos
  (`partidos.js`, `planilla.js`, `eliminatorias.js`,
  `jornadasplantilla.js`) la llaman con `ApiClient`, que ya manda token.

### Verificación
- HTTP contra el backend local (BD restaurada de producción), 14/14:
  sin token / token inválido → 401; administrador → 200; organizador
  propio 200 / ajeno 403; dirigente propio 200 / ajeno 403; evento
  inexistente → 404; la ruta pública del portal sigue en 200 sin token.
- QA en pantalla (Brave headless, sesión de un dirigente real, equipo
  67 "Cuxi 4D", categoría con playoff): el selector ofrece solo sus 8
  partidos de fase regular y sus 4 cruces de playoff (0 ajenos); al
  cargar un cruce, banner de solo lectura visible, los 198 campos de
  captura deshabilitados y ningún botón Guardar. Esto cierra también el
  "no verificado" de la entrada de abajo y el caso positivo que quedó
  pendiente el 30-sep.
- `node --check`, `smokeFrontendRoleGuards.js` 49/49.

### Hallazgo aparte (resuelto en la parte 3, arriba)
El aviso de deuda al ingresar (dirigente/técnico/jugador, "Adeudado
hasta el momento: ...") nunca se muestra: `core.js`
`obtenerResumenDeudaEquipo` llama a `/finanzas/equipos/:id/estado-cuenta`
(plural) y la ruta real es `/finanzas/equipo/:id/estado-cuenta` → 404
silencioso desde el commit `6aef7cc`. El arreglo es una letra, pero
activa un aviso que hoy ningún usuario ve en producción.

## 2026-10-10 - Entorno Fedora + cierre de scoping: tablas para organizador y playoff en selector de planilla

> Commiteado y pusheado (`5b35f0d`).

Primera sesión en el equipo Fedora. La carpeta llega por MEGA sin
archivos que empiezan con punto (`.git`, `.gitignore`, `.env`), así que
hubo que rearmar el entorno antes de tocar código:

- Carpeta reconectada al repo (`git init` + `fetch` + `reset` a
  `origin/main`; el contenido era idéntico a `d09e523`, sin cambios
  locales perdidos). Node 22, PostgreSQL 18 local y `gh` instalados;
  `npm install` rehecho en Linux (el `node_modules` venía de Windows).
- `backend/.env` local apunta a PostgreSQL por socket
  (`DB_HOST=/var/run/postgresql`, usuario del sistema, sin contraseña).
- BD local restaurada desde un respaldo nuevo de producción (Railway,
  2026-10-10, solo lectura): `database/backups/railway-20261010-181024.custom.backup`
  — 6 campeonatos, 3303 jugadores, 815 partidos, migraciones hasta la
  `075` (sin pendientes al restaurar). El respaldo
  `railway-migration-20260730` de esa carpeta está vacío (0 bytes).

Con eso se cerraron los dos pendientes de código que quedaban anotados
de la auditoría de scoping (02-oct y 30-sep):

- `tablaController`: los 6 endpoints de lectura (tabla por grupo/
  campeonato/evento, goleadores, tarjetas, fair-play) ahora también
  validan propiedad para `organizador` vía
  `organizadorPuedeAccederCampeonato` — antes solo se acotaba a
  tecnico/dirigente/jugador y un organizador podía leer tablas de otro
  llamando el endpoint directo. Administrador sin cambios.
- `planilla.js`: en modo solo lectura (dirigente/técnico), el selector
  de partido filtra por equipo propio también los cruces de playoff que
  vienen de `/eliminatorias/evento/:id`, no solo los de fase regular.

### Verificación
Contra la BD local restaurada, con usuarios reales:
- Tablas: 17/17 casos — organizador con evento/campeonato/grupo propio
  → 200; ajeno → 403 en los 6 endpoints; organizador sin campeonatos →
  403; administrador → 200; dirigente propio 200 / ajeno 403; evento
  inexistente → 404.
- Playoff: para el equipo 67 (dirigente real con cruces), de 16 cruces
  de la categoría quedan visibles solo los 4 propios, 0 ajenos; usuario
  sin equipos → 0.
- `node --check`, `smokeFrontendRoleGuards.js` 49/49.

No verificado: la vista real de `planilla.html` en navegador con sesión
de dirigente (la lógica del filtro se probó sobre la respuesta real del
modelo, no en pantalla).

### Hallazgo aparte (resuelto en la parte 2, arriba)
`GET /api/eliminatorias/evento/:evento_id` (`eliminatoriaRoutes.js`) no
tenía `requireAuth` ni scoping: devolvía la llave de cualquier categoría
sin token.

## 2026-10-02 (parte 3) - Auditoría proactiva: GET de partidos/grupos sin requireAuth

> Commiteado y pusheado (`b1a9c89`).

El usuario pidió "revisa si hay otro pendiente para que sigas" — se
retomó la auditoría de scoping (que ya cubría 9 módulos) revisando los
que quedaban sin chequear explícitamente: auspiciantes, usuarios,
sorteo, facturación (todos bien — ya protegidos o intencionalmente
públicos) y **partidos/grupos**, donde apareció algo más grave que el
patrón de "tecnico sin scoping" ya conocido:

**11 endpoints GET en `partidoRoutes.js` y `grupoRoutes.js` no tenían ni
`requireAuth`** — alcanzables por cualquiera sin token, no solo por un
rol sin scoping. `GET /grupos/:grupo_id/equipos` en particular exponía
`SELECT e.*` de la tabla `equipos` (incluye teléfono/email/médico del
cuerpo técnico) sin ningún guard.

Antes de tocar nada se confirmó (grep exhaustivo) que el portal público
**no depende** de estas rutas internas — ya usa `/api/public/...`
exclusivamente — y que las páginas internas que sí las llaman
(`partidos.html`, `gruposgen.html`, `sorteo.html`, `eliminatorias.html`,
`fixture.html`, `planilla.html`, `jornadasplantilla.html`, `admin.html`)
ya mandan el token vía `ApiClient` sin excepción, así que agregar
`requireAuth` no rompe ningún flujo con sesión activa.

Se agregó `requireAuth` + `requireRoles(...)` a los 11 endpoints, y de
paso el mismo scoping por campeonato/equipo para tecnico/dirigente/
jugador que ya tenían eventos/tablas/eliminatorias/planilla (resolviendo
`evento_id`/`grupo_id` → `campeonato_id`, o equipo local/visitante para
`obtenerPartido`, igual que `obtenerPlanillaPartido`).

### Verificación
Con datos aislados en BD local (grupo + partido temporales bajo el
campeonato real de un dirigente de prueba): grupo/partido/campeonato
ajenos → 403; propios → 200 con los datos correctos; administrador sin
restricción. `node --check`, `smokeFrontendRoleGuards.js` 49/49. Datos de
prueba revertidos.

Con esto, el patrón de scoping/auth queda cerrado en los módulos
principales. Lo único que queda del lado de auditoría (bajo riesgo, no
urgente): `tablaController`'s check de ownership para organizador mismo
(hoy solo scopea tecnico/dirigente/jugador, un organizador podría en
teoría leer tablas de otro organizador llamando el endpoint directo) —
no reportado por el usuario, anotado solo como nota técnica.

## 2026-10-02 (parte 2) - Resumen Ejecutivo no debe recortarse por fecha + aclaración sobre "campeonato faltante"

> Commiteado y pusheado (`ba99828`).

El usuario probó el formulario de premios (parte 1) y reportó dos cosas:

1. **"Resumen Ejecutivo por Campeonato" y "Utilidad por Rubro" deben
   mostrar el acumulado completo del campeonato** (desde que se crea hasta
   que se da por finalizado), no recortado por mes/día — eso es para
   estadísticas, no para saber la utilidad real. Bug real confirmado:
   `cargarResumenEjecutivoFinanzas()` reenviaba el rango `fin-desde`/
   `fin-hasta` de la pestaña "Filtros" (pensado para "Movimientos
   Financieros") también a Resumen Ejecutivo — si quedaba un rango puesto
   de una búsqueda anterior, el resumen y la utilidad salían recortados.
   Se quitó `desde`/`hasta` de esa llamada. "Utilidad por Rubro" y
   "Resumen por Equipo" ya estaban bien (nunca enviaban esos parámetros,
   verificado antes de tocar nada).
2. **"No se ve el campeonato Liga InterEmpresarial"** en el selector de
   Registrar Premios — investigado contra producción Y contra BD local:
   **no es un bug**. El campeonato existe en producción con
   `creador_usuario_id` correctamente asignado a la cuenta de la
   organizadora (`puedeAccederCampeonato` lo dejaría pasar sin problema).
   Lo que pasó es que está probando contra su **BD local**, que es una
   copia de un punto anterior a cuando se creó ese campeonato en
   producción (17-sep) — por eso no existe ahí. Confirmado cruzando los
   montos exactos de los premios registrados ($1000/$500/$250/$100) y el
   `created_by` contra la BD local, no producción.

### Verificación
`node --check`, `smokeFrontendRoleGuards.js` 49/49.

## 2026-10-02 - Formulario dedicado para registrar premios por puesto

> Commiteado y pusheado (`e40aefd`).

El usuario compartió captura del formulario "Registrar gasto" (genérico,
usado también para premios vía `abrirFormularioPremios()`) y pidió uno
dedicado: Campeonato, Categoría, y el desglose real — Primer/Segundo/
Tercer lugar (monto, cada uno esperado) y Cuarto lugar (monto, opcional —
"hay campeonatos que no lo dan de forma económica"). Pidió quitar
"Partido" y "Tipo de gasto" de este flujo (no aplican: el rubro siempre
es "premios", no hay partido asociado a un premio de posición final).

- `finanzas.html`: nueva tarjeta `fin-form-premios-wrap` (Campeonato +
  Categoría + 4 inputs de monto, 4to marcado "(opcional)"), separada del
  formulario genérico de gastos. El select "Tipo de gasto" del formulario
  genérico **conserva** la opción "Premios" — necesaria para que editar
  una fila de premios ya creada (botón "editar" de la tabla) no se rompa
  silenciosamente (si se quita del `<select>`, asignarle `.value =
  "premios"` al abrir el editor no selecciona nada y se podría
  re-categorizar el gasto al guardar sin que el usuario lo note).
- `finanzas.js`: `abrirFormularioPremios()` abre el formulario nuevo en
  vez del genérico. `guardarPremios()` valida campeonato+categoría y al
  menos un monto > 0, y por cada puesto con monto > 0 hace un
  `POST /finanzas/gastos` independiente (`categoria: "premios"`,
  `descripcion: "Premio <puesto>"`) — sin cambios de backend:
  `CATEGORIAS_GASTO` ya incluía `"premios"` y `obtenerUtilidadPorRubro`
  ya suma por categoría sin importar cuántas filas haya (confirmado
  investigando antes de implementar). Se agregó `premios` a
  `GASTOS_LABELS`/`GASTOS_ICONOS` (antes caía al fallback genérico).

Verificado contra BD local: `Finanza.crearGasto()` x3 (150/90/50) con
`categoria=premios`, `obtenerUtilidadPorRubro()` confirma que los $290 se
suman correctamente (cruce inscripción↔premios ya existente). `node
--check`, balance de `<div>`, `smokeFrontendRoleGuards.js` 49/49. Datos de
prueba revertidos.

**Nota operativa**: al hacer `git status` antes de commitear se detectó
trabajo concurrente de otra sesión ya pusheado a `origin/main` (ver
entrada siguiente, "2026-10-01 (otra sesión)") — mismo patrón de checkout
compartido de siempre; se aplicó `stash` → `pull` → `pop` sin pérdida.

## 2026-10-01 (otra sesión) - Renumeración de jornadas al regenerar + bloqueo de eliminar partidos jugados

Tres commits (`9305f89`, `b44ffde`, `9e55ab6`) hechos por OTRA sesión sin
participación de esta, encontrados vía `git pull` al ir a commitear el
formulario de premios (ver entrada de arriba). Sin bitácora propia — se
documentan acá a partir de los mensajes de commit, no verificados por esta
sesión. Directamente relacionados con el fix de "Editar grupos post-fixture"
del día anterior (1cfb987): parece que al usarlo en producción con los 5
equipos nuevos salieron a la luz dos problemas reales.

- `9305f89` **Renumerar jornadas preservadas al regenerar**: al regenerar
  fixture preservando jugados, el sistema mantenía los números de jornada
  originales (ej. 1, 2, 4), dejando brechas vacías. Nueva
  `renumerarJornadasPreservadas` agrupa los partidos preservados por
  `fecha_partido` (misma fecha → misma jornada) y asigna números
  consecutivos (1, 2, 3...); las jornadas nuevas siguen desde
  `maxJornadaJugada+1` sin brechas.
- `b44ffde` **Bloquear eliminación de partidos finalizados/en_curso**:
  `Partido.eliminar()` ahora lanza 409 si el partido está `finalizado`,
  `no_presentaron_ambos` o `en_curso` (antes se podía borrar cualquier
  partido sin importar su estado). Incluye migración `075` para recrear
  un partido real (MEGA SANTIAGO vs CONSTRUGRID, Grupo B) borrado por
  accidente en producción antes de este fix, como `finalizado` con fecha
  2026-09-26.
- `9e55ab6` fix menor: la migración 075 usaba `unaccent()` (requiere
  extensión Postgres no siempre disponible) — reemplazado por `ILIKE`.

**Pendiente para el usuario**: confirmar que el partido recreado por la
migración 075 quedó bien, y que "Regenerar (preservar jugados)" ahora
numera las jornadas sin brechas al agregar equipos nuevos a un grupo.

## 2026-10-01 - Editar grupos post-fixture: permitir equipos nuevos sin afectar partidos ya jugados

> Commiteado y pusheado (`1cfb987`).

El usuario reportó en PRODUCCIÓN (captura de `sorteo.html`): se inscribieron
5 equipos después del sorteo y, al intentar agregarlos a grupos existentes,
el sistema rechazaba la operación con "No se pueden editar los grupos
porque la categoría ya tiene partidos programados... primero borra el
fixture de esta categoría". Pidió poder editar grupos sin afectar el
fixture ya generado, y que al regenerar, los partidos ya finalizados no se
muevan — solo se agreguen los enfrentamientos faltantes.

### Diagnóstico
El guard `assertGruposEditables` (del fix "Edición de grupos post-sorteo"
del 25-sep) era binario e indiscriminado: `COUNT(partidos) > 0` bloqueaba
TODA edición de grupos (agregar equipo, mover, quitar, agregar grupo) sin
distinguir si el equipo puntual que se tocaba tenía o no partidos reales.
Separadamente, ya existía "Regenerar (preservar jugados)" en Partidos
(`regenerarFixturePreservandoJugados`) — pensado justo para este caso
("útil al agregar un equipo nuevo") — pero nunca se conectó con la edición
de grupos; el propio guard de grupos no tenía forma de saber que esa
opción existía. Era fricción conocida y no resuelta: la bitácora del
25-sep ya anotaba "si Liliana necesita editar grupos con fixture ya
generado, el guard lo bloqueará a propósito" como pendiente.

### Fix
- `Grupo.js`: `assertGruposEditables` se reemplaza por un chequeo por
  EQUIPO (`_assertEquipoSinPartidos`), no por categoría completa — solo
  bloquea si el equipo puntual que se agrega/mueve/quita ya tiene partidos
  en el fixture. Agregar grupo nuevo (vacío) ya no depende de si hay
  partidos en absoluto. Eliminar un grupo completo sigue tan estricto como
  antes (sin cambios).
- `Partido.js`: se encontró y corrigió un gap real al investigar —
  `regenerarFixturePreservandoJugados` en modo "con grupos" no tenía la
  mitigación de "jornadas incompletas" que el modo liga sí tenía (al
  cambiar la cantidad de equipos de un grupo, el round-robin recalculado
  puede dejar jornadas con menos partidos de los que le tocan). Se portó
  el mismo fallback (`distribuirParesEnJornadas`), ya probado en el modo
  liga.
- `sorteo.js`: aviso de éxito al agregar/mover un equipo recuerda usar
  "Regenerar (preservar jugados)" en Partidos.

### Verificación
Con datos aislados en BD local (evento QA, grupo con 1 partido finalizado
+ otro grupo con 1 partido programado): equipo CON partido rechazado al
agregar/mover/quitar (comportamiento preservado donde corresponde); equipo
SIN partidos permitido en los 3 casos; agregar grupo nuevo permitido
aunque la categoría ya tenga partidos; `regenerarFixturePreservandoJugados`
tras agregar un equipo nuevo genera correctamente sus partidos faltantes
(2 jornadas nuevas) sin tocar ni duplicar los 2 partidos existentes.
`node --check`, `smokeFrontendRoleGuards.js` 49/49. Datos de prueba
revertidos (`COUNT=0` confirmado).

**Pendiente para el usuario**: confirmar en producción con los 5 equipos
reales — agregarlos a sus grupos, luego ir a Partidos → "Regenerar
(preservar jugados)" para generar sus partidos faltantes sin tocar los ya
jugados/programados.

## 2026-09-30 - Auditoría de scoping: eventos, eliminatorias, planilla de partido y tablas

> Commiteado y pusheado (`3a97ebb`).

Continuación directa de la parte 3 (29-sep): el usuario pidió "sigue con
los pendientes", y el primer pendiente anotado era auditar el mismo
patrón de fuga (backend sin filtrar por rol) en los módulos que faltaban
por revisar — `partidos.html`, `tablas.html`, `planilla.html`,
`eliminatorias.html`. Un agente Explore audituó los 4 backend+frontend y
encontró 4 fugas reales más, la más sensible de toda la sesión:

- **`eventoController.listarEventos`** (`GET /eventos` sin `campeonato_id`)
  no filtraba para tecnico/dirigente/jugador — devolvía las categorías de
  TODOS los organizadores, visible directo en el selector de
  `eliminatorias.html`. Se corrigió, y de paso se extendió
  `validarAccesoCampeonatoOrganizador()` (usada por
  `listarEventosPorCampeonato`, `obtenerEvento`, canchas y
  equipos-de-evento) para cubrir también a estos roles — un solo fix
  cierra 5 endpoints.
- **`eliminatoriaController` — `GET /evento/:id/configuracion`**: la ruta
  solo exige `requireAuth` (ni `requireRoles`) y el controller solo
  validaba `organizador` — cualquier dirigente/técnico/jugador podía leer
  la configuración de playoff de cualquier organizador con solo adivinar
  un `evento_id`.
- **`partidoController.obtenerPlanillaPartido` — la fuga más sensible de
  la sesión**: sin ningún chequeo de rol, exponía documentos personales
  (cédula/foto) de ambos planteles y datos financieros (morosidad, pagos
  de tarjetas/arbitraje) de CUALQUIER partido del sistema, con solo
  probar ids secuenciales pequeños. Ahora exige que el equipo local o
  visitante esté entre los equipos del usuario.
- **`tablaController`**: ninguno de sus 6 endpoints de lectura (tabla por
  grupo/campeonato/evento, goleadores, tarjetas, fair-play) validaba
  propiedad del campeonato — exponía posiciones/goleadores/tarjetas de
  competencias ajenas.
- **`partidos.html`/`partidos.js`**: botones "Generar Fixture",
  "Regenerar", "Crear Partido Manual", "Eliminar Fixture" quedaban
  visibles para dirigente/técnico/jugador (backend ya los rechazaba con
  403) — mismo ruido de UI ya corregido en `equipos.html`/`pases.html`.

### Verificación
- Probado con datos reales de la BD local (dirigente Alejandro Ocampo,
  equipo 168, campeonato 13 "Otoño 2026"): `listarEventos` devuelve
  exactamente sus 2 categorías; `obtenerConfiguracion`/
  `obtenerPlanillaPartido`/tablas dan 403 contra evento/partido ajeno
  (ids reales de otro campeonato) y 200 contra los propios;
  administrador sigue sin ninguna restricción adicional (probado
  explícitamente para no romper su acceso).
- `node --check` en los 6 archivos, balance de `<div>` en `partidos.html`,
  `smokeFrontendRoleGuards.js` 49/49.

### Cierre de la decisión pendiente (mismo día, `4efff25`)
Se le preguntó al usuario cuál era la intención real. Respuesta: la
captura/edición de planilla es y debe seguir siendo exclusiva del
organizador — pero agregó que dirigente/técnico sí deberían poder **ver**
(solo lectura) la planilla de sus propios partidos, programados o
finalizados.

Implementado:
- `core.js`: `planilla.html` se agrega a `TECNICO_ALLOWED_PAGES` (antes
  redirigía siempre a `portal-tecnico.html`, ni siquiera podían entrar) y
  se quita de la lista de páginas restringidas del sidebar — solo para
  `tecnico`/`dirigente`, no para `jugador` (que nunca tuvo permiso de
  planilla, ni siquiera el de inscribir jugadores). `volverAPartidos()`
  los manda a `portal-tecnico.html` en vez de `partidos.html` (siguen sin
  acceso a esa página).
- `planilla.js`: `puedeInscribirJugadoresEnPlanilla()` ya NO incluye
  `tecnico`/`dirigente` (antes sí, aunque el backend igual rechazaba el
  guardado) — queda 100% exclusiva de administrador/organizador/
  operador_sistema. Nueva `aplicarModoSoloLecturaPlanilla()`: deshabilita
  todo el formulario de captura (números, convocatoria, goles, tarjetas,
  cambios, pagos, observaciones, estado del partido) y oculta el botón
  Guardar para estos roles. El selector de partido se filtra client-side
  a los partidos donde participa su equipo (el backend ya lo protegía con
  403 desde el fix anterior, esto evita que intenten elegir uno ajeno).
- `planilla.html`: banner informativo cuando el modo solo-lectura está
  activo.

Verificado: `node --check`, balance de `<div>`, `smokeFrontendRoleGuards.js`
49/49. No se pudo probar el caso positivo (ver la planilla de un partido
propio) contra la BD local porque el campeonato de prueba ("Otoño 2026")
todavía no tiene fixture generado — queda para que el usuario lo confirme
cuando haya partidos reales de su equipo.

**Limitación conocida, no resuelta**: el filtro del selector de partido
solo cubre partidos de fase regular; los cruces de eliminatoria/playoff
del mismo selector no se filtran todavía por equipo (bajo riesgo — el
backend igual bloquea con 403 si intentan abrir uno ajeno, solo quedaría
visible en la lista).

## 2026-09-29 (parte 3) - Dirigente/técnico/jugador acotados a su propio equipo (campeonatos, pases, finanzas, equipos)

> Commiteado y pusheado (`8aeec3d`).

El usuario probó el flujo de registro+onboarding de la parte 2 contra su
**base de datos local** (Postgres local, migraciones 070-074 aplicadas al
día, backend levantado con `npm run dev`) logueado como un dirigente real
(equipo "Club Deportivo Embajadores", campeonato "Otoño 2026"), y fue
reportando con capturas, módulo por módulo, que veía datos/acciones que no
le correspondían — no solo problemas de UX, sino fugas de datos reales de
otros organizadores/equipos.

### 1. `jugadores.html` — selector de Campeonato sin filtrar (el hallazgo raíz)
El selector de Campeonato mostraba **los 13 campeonatos del sistema**
(de cualquier organizador, incluidos varios "QA E2E Mobile..." de
prueba), no solo los del dirigente. `campeonatoController.obtenerCampeonatos`
solo filtraba para `organizador` (`esOrganizador`); para
tecnico/dirigente/jugador no había ningún filtro.
- Nuevo `roleScope.obtenerCampeonatoIdsPermitidosTecnico(req)` — cruza
  `usuario_equipos → equipos.campeonato_id` para saber a qué campeonatos
  pertenece el usuario.
- `puedeAccederCampeonato()` (ya existía, solo cubría organizador) ahora
  también cubre tecnico/dirigente/jugador — protege tanto el listado
  (`GET /campeonatos`) como el detalle (`GET /campeonatos/:id`).
- Sidebar (`core.js`): `tecnicoRestricted` no incluía **Facturación, Mi
  Landing, Noticias, Galería, Contenido, Contacto** — quedaban visibles
  aunque el backend ya las bloqueaba (403). Se agregan a la lista de
  páginas ocultas. De paso, el link "Inicio" apuntaba a `admin.html`
  (exclusivo de administrador, redirect roto) — ahora se quita, "Mi
  Portal" ya cumple ese rol.

### 2. `finanzas.html` — pestañas de gestión del organizador visibles sin poder usarlas
Dirigente/técnico veían las 8 pestañas completas. Backend ya rechazaba con
403 varias de ellas (Gastos Operativos, Ejecutivo/Utilidad por Rubro), y
encima el código existente **ocultaba por error la pestaña útil**
(Morosidad) mientras dejaba visibles las inútiles.
- `aplicarPermisosFinanzasUI()`: ahora solo quedan **Estado de Cuenta,
  Morosidad, Sanciones** (Morosidad deja de ocultarse). Se ocultan
  Filtros, Registrar Movimiento, Ejecutivo Campeonato, Gastos Operativos
  y Premios, Movimientos Financieros, y ambos botones "Registrar
  premios". Pestaña inicial pasa de "Filtros" (oculta) a "Estado de
  Cuenta".

### 3. Pases — mismo tipo de fuga que en campeonatos, sin detectar hasta ahora
Al revisar `pases.html` se encontró que, a diferencia de Finanzas,
`paseController.listarPases` pasaba `req.query` **directo** a `Pase.listar()`
sin ningún filtro por rol — un dirigente podía ver los pases de
transferencia de jugadores de cualquier equipo del sistema.
- `Pase.listar()`: nuevo filtro `equipo_ids_alguno` (equipo origen O
  destino, `= ANY($1::int[])`). `Pase.listarHistorialEquipos()`: nuevo
  filtro `equipo_ids` (IN).
- `paseController`: `listarPases`, `obtenerPase`,
  `listarHistorialJugadores/Equipos`, `obtenerHistorialJugador/Equipo`
  ahora acotan a los equipos del usuario para tecnico/dirigente/jugador,
  reusando `roleScope.js`.
- `pases.js`: la vista de dirigente/técnico excluye "anulados" por
  defecto (solo interesan pagados/pendientes); si su equipo nunca tuvo
  un pase registrado, se reemplaza todo el tablero de filtros por un
  mensaje claro ("Tu equipo no tiene pases registrados..."). No se tocó
  el link del sidebar (seguiría requiriendo una llamada extra en cada
  página para decidir si ocultarlo).

### 4. `equipos.html` — importación masiva visible + alertas pensadas para varios equipos
- Se oculta la card "Importación de Equipos" (carga masiva sobre *todo*
  el campeonato, no aplica a quien administra un solo equipo) — antes
  solo bloqueaba el botón "Importar" con un aviso, dejando ambos botones
  visibles sin propósito.
- "Alertas Operativas" (Equipos con deuda / Saldo pendiente total /
  Equipos con suspendidos / Equipos en seguimiento TA — formato pensado
  para comparar varios equipos) se reemplaza, solo para
  dirigente/técnico, por "Estado de Cuenta de tu Equipo": desglose real
  de saldo pendiente por rubro (Inscripción / Arbitraje / Tarjetas y
  Multas / Total), reusando el endpoint `GET /finanzas/equipo/:id/estado-cuenta`
  que ya existía para Finanzas.

### Verificación
- `node --check` en los 10 archivos tocados (4 backend, 6 frontend).
- Balance de `<div>` en `equipos.html` y `pases.html`.
- `smokeFrontendRoleGuards.js`: 49/49.
- Contra la BD local, con el usuario dirigente real de la prueba:
  consultas directas confirmando que `obtenerCampeonatoIdsPermitidosTecnico`
  devuelve exactamente su campeonato (`[13]`, Otoño 2026), que el filtro
  nuevo de pases da 0 para su equipo (coincide con lo que veía en
  pantalla, dispara el estado "módulo no utilizado"), y que
  `estadoCuentaEquipo(168, campeonato 13)` devuelve el mismo desglose
  ($100 en inscripción) que mostraba el badge "Deuda $100,00" de su
  tarjeta.
- **Pendiente para el usuario**: seguir probando en local (u obligar a
  producción, que ya recibió el push) los módulos restantes con este
  mismo usuario dirigente — el patrón de "solo lo mío" puede repetirse
  en otras pantallas no revisadas todavía (partidos, tablas, planilla).

---

## 2026-09-29 (parte 2) - Registro público: dirigente/técnico/jugador ya no eligen plan, se asocian a campeonato+equipo

> Commiteado y pusheado (`91cd871`).

El usuario reportó (con captura) que el registro público mostraba "Plan
seleccionado: Demo" sin importar el rol elegido, incluso para
Dirigente/Técnico/Jugador — roles que no deberían tener plan (es una
suscripción paga exclusiva de Organizador). Pidió que estos roles "se
registren normalmente", pero que al ingresar al portal tengan una
pantalla para escoger su campeonato y equipo (asociándolos), y que "con
los datos también se lo debería vincular a como está registrado en el
sistema".

### Investigación (3 agentes Explore)
- El bug era de fondo, no solo de UI: `registerPublic()` persistía
  `plan_codigo`/`plan_estado` reales para los 4 roles por igual.
- **No existe ningún sistema de invitación por código/link** en todo el
  proyecto (grep exhaustivo, cero resultados). El flujo que sí funciona
  hoy en producción es que el organizador/admin crea a sus sub-usuarios
  desde `usuarios.html`, asignándoles equipo en el mismo acto — sin plan
  propio.
- `equipo_ids` ya viene gratis en el objeto de sesión (todas las queries
  de `UsuarioAuth` hacen `LEFT JOIN usuario_equipos` + `ARRAY_AGG`).
- El patrón de "paso obligatorio en el primer acceso" ya existía y se
  reutilizó tal cual: `debe_cambiar_password`, chequeado en el bootstrap
  compartido de `core.js` que corre en TODA página no pública.
- Jugadores ya tienen cédula (`jugadores.cedidentidad`) pero no había FK
  a `usuarios` — para dirigente/técnico no hay cédula en `equipos`
  (`director_tecnico`/`asistente_tecnico`/`medico` son solo texto libre),
  así que el "vínculo a como está registrado" solo aplica de forma
  sólida a **jugador**.

### Backend
- Migración `074_jugadores_usuario_id.sql`: `jugadores.usuario_id`
  (nullable, FK a `usuarios` ON DELETE SET NULL). Ya aplicada en
  producción.
- `authController.registerPublic`: para rol distinto de `organizador`,
  ignora cualquier `plan_codigo` del body — fuerza siempre
  `"free"`/`"activo"` (defensa en profundidad: nadie puede colar un plan
  pagado armando el payload a mano, aunque el frontend ya no lo pida).
- Nuevo `GET /equipos/campeonato/:id/para-asociar` — lista TODOS los
  equipos de un campeonato sin el filtro de "equipos ya asignados" del
  endpoint existente (ese filtro es circular para este caso).
- Nuevo `POST /auth/mi-equipo` (`asociarMiEquipo`) — el propio
  dirigente/técnico/jugador se asocia a un equipo (reutiliza
  `UsuarioAuth.asignarEquipo`, ya existente). Si es jugador y manda
  cédula, busca coincidencia en `jugadores` (cédula + equipo, sin
  `usuario_id` todavía) y vincula — sin coincidencia no es error, solo
  queda sin ficha vinculada.

### Frontend
- `register.html`/`register.js`: el bloque "Plan seleccionado" se oculta
  cuando el rol elegido no es organizador.
- `core.js`: mismo patrón ya usado para el cambio de contraseña
  obligatorio — nuevo `Auth.requiereAsociarEquipo()` +
  `Auth.promptAsociarEquipo()`, 2 modales secuenciales (Campeonato →
  Equipo, reusando `mostrarFormularioModal` ya existente). Cancelar el
  modal de Campeonato cierra sesión; cancelar el de Equipo NO cierra
  sesión (su equipo puede legítimamente no estar cargado todavía, el
  aviso vuelve a aparecer en la próxima carga de página).

### Verificación
- `node --check` en los 7 archivos tocados, cross-check de
  `getElementById()`, `smokeFrontendRoleGuards.js` 49/49.
- Probado end-to-end contra producción con datos de prueba aislados:
  registro de un jugador con `plan_codigo=premium` forzado en el
  payload → queda `activo`, no `pendiente_pago` (SMTP no configurado en
  este entorno, no se envió correo real). Asociación completa a un
  equipo real (39 equipos listados correctamente para ese campeonato)
  con vínculo por cédula a un jugador real ya cargado en planilla
  (`jugadores.usuario_id` actualizado) — todo revertido después (0
  residuos confirmados).
- **Pendiente para el usuario**: verificación visual — todo el flujo
  vive detrás de login, Puppeteer no puede probarlo.

---

## 2026-09-29 - Fix real: jornada actual se calculaba por el número de "jornada" interno, no por fechas jugadas

> Commiteado y pusheado (`9618440`). **Confirmado funcionando en producción
> por el usuario** el mismo día — la importación de jugadores de ILELSA en
> la categoría Abierta ya no bloquea. Corrige/reemplaza el fix de la parte 4
> (insuficiente).

El usuario reportó que el fix de la parte 4 **no resolvió el problema** — misma
captura, mismo error ("jornada 3... Jornada actual: 4") tras el deploy.

### Investigación con datos reales de producción
Diagnóstico previo (parte 4) asumía que el problema era partidos "programado"
con planilla precargada colándose en el cálculo. Ese fix era correcto pero
**no era la causa real de este caso** — se verificó consultando la API pública
de producción (`api.ltyc.corpsimtelec.com`) contra el campeonato real
(Liga InterEmpresarial 1era Edición, evento 34 "Abierta", equipo ILELSA):

- Los 8 partidos `finalizado` de este evento (uno por cada uno de los 8
  equipos que ya jugaron) **son TODOS del mismo y único día real de juego**,
  `2026-09-26` (fecha de inicio del campeonato).
- Pero ese único día de juego quedó repartido en el campo `partidos.jornada`
  con valores **1, 2, 3 y 4 según el partido/grupo** (ej. Grupo A: Velocity/
  Condimensa = jornada 1, Nutrifarm/Gomotors = jornada 2, Ilelsa/Induglas =
  jornada 4 — los tres partidos de ese mismo grupo, mismo día, con 3 números
  de jornada distintos).
- Ningún equipo tiene más de 1 partido jugado (`partidos_jugados: 1` en todas
  las tablas de posiciones) — confirma que solo se jugó una fecha real, tal
  como dijo el usuario.

Conclusión: `partidos.jornada` es solo un índice interno del round-robin
generado por grupo (`generarRoundRobin`/`generarFixtureEventoUnificado`), y
una vez que el organizador reprograma partidos individuales a mano (mover la
fecha de un partido puntual sin tocar su número de jornada — algo normal al
armar la fecha de inauguración con partidos "estelares" de distintas rondas
del fixture generado), ese índice deja de representar el orden real de
juego. Por eso `MAX(jornada)` entre los finalizados daba 4 aunque solo se
había jugado 1 fecha real.

### Fix
`Jugador.obtenerEstadoInscripcionPorJornada()`: en vez de
`MAX(p.jornada)`, ahora cuenta **fechas de partido distintas entre los
finalizados** (`COUNT(DISTINCT p.fecha_partido::date)`). Esto sí representa
"cuántas jornadas se jugaron" sin depender de que la numeración interna esté
sincronizada entre grupos ni de que sobreviva a reprogramaciones manuales.
Con los datos reales de evento 34: 8 finalizados, 1 sola fecha distinta →
jornada actual = 1 (antes daba 4) → ya no bloquea con límite 3.

### Verificación
- `node --check models/Jugador.js`.
- Query nueva probada contra la BD local (mismo resultado esperado, 1 fecha
  distinta → 1).
- Reconstrucción manual del caso real de producción vía la API pública
  (`/api/public/eventos/34/tablas`, `/api/public/equipos/:id/partidos`) para
  cada uno de los 16 equipos con partido jugado — confirmado que las 8
  fechas de partido finalizadas son literalmente la misma fecha
  (`2026-09-26`) pese a tener jornada 1/2/3/4 en la BD.
- `smokeFrontendRoleGuards.js` 49/49.
- **Confirmado por el usuario en producción** (2026-09-29): reintentó la
  importación de jugadores de ILELSA en Abierta y ya no bloquea.

Nota aparte para una sesión futura (no se toca ahora, no es urgente): la
numeración de `jornada` en este evento está genuinamente desincronizada
respecto al orden real de juego — si el usuario reprograma partidos a mano
seguido, vale la pena revisar si conviene renumerar `jornada` al
reprogramar, o si el criterio por fecha (este fix) ya es suficiente y no
hace falta que ese número esté sincronizado.

---

## 2026-09-28 (parte 4) - Fix: cierre de inscripción de jugadores contaba jornadas programadas, no jugadas

> Commiteado y pusheado (`28b4b95`) — insuficiente, ver fix de 2026-09-29 arriba.

Reporte del usuario (con captura): al importar jugadores del equipo ILESLA
a la categoría "Abierta", las 16 filas fallaron con "La inscripción de
jugadores se cerró al superar la jornada 3... Jornada actual: 4", pero
según el usuario **solo se había jugado la jornada 1** (la 2 era esa
semana). Cita textual: "las jornadas no son las creadas si no las
jugadas".

### Causa raíz
`Jugador.obtenerEstadoInscripcionPorJornada()` calculaba la "jornada
actual" como `MAX(p.jornada)` de partidos cuyo estado fuera
`finalizado`/`no_presentaron_ambos`/`en_curso` **O que tuvieran una fila
en `partido_planillas`** — pero esa tabla puede tener una fila para un
partido que sigue `programado` (p.ej. registro anticipado de
jugadores/alineación en la planilla antes del pitazo inicial, feature de
la sesión 8-may). Bastaba con que UN partido de una jornada futura
tuviera la planilla precargada para que esa jornada contara como
"jugada" y cerrara la inscripción jornadas antes de tiempo.

### Fix
`backend/models/Jugador.js` `obtenerEstadoInscripcionPorJornada()`: se
quitó la condición `OR EXISTS (... partido_planillas ...)` y se acotó
`p.estado` a los estados que realmente representan un partido terminado
— mismo critero que ya usa `partidoCuentaParaSuspension()` en
`Partido.js` (`finalizado`, `no_presentaron_ambos`, más
`no_presentaron_local`/`no_presentaron_visitante` por si el esquema los
usa a futuro). Se quitó también `en_curso` — un partido que se está
jugando en este momento todavía no "se jugó".

Único call site afectado: `Jugador.crearJugador()` → cubre tanto alta
individual como la importación masiva (la del reporte).

### Verificación
- `node --check models/Jugador.js`.
- Query nueva probada contra la BD local (evento "Abierta" real de
  pruebas, jornadas 1-2 en estado `programado`, jornada 3 con 2 partidos
  `finalizado`) — devuelve `jornada_actual = 3` correctamente, igual que
  antes del fix en ese caso (confirma que no rompe el caso normal); la
  diferencia solo se nota cuando hay una planilla precargada en un
  partido `programado` de una jornada futura (no reproducible en local,
  la data de prueba no tenía ese caso — el escenario del reporte es de
  producción).
- `smokeFrontendRoleGuards.js` 49/49.
- **Pendiente para el usuario**: reintentar la importación de jugadores
  de ILESLA en la categoría Abierta tras el deploy y confirmar que ya no
  bloquea con jornada 4 siendo que solo se jugó la 1.

---

## 2026-09-28 (parte 3) - Feedback tras revisión: acceso a "Registrar premios", skeleton+compartir en resultados de jornada, título de sección

> Commiteado y pusheado (`e7b78e4`).

El usuario revisó lo entregado hasta el momento y confirmó que Finanzas está
bien, pero reportó 3 puntos concretos:

1. **"No sé o no encuentro dónde ingresar los datos de los premios del
   campeonato"** — la categoría "Premios" (migración 073) y el botón
   "Registrar premios" ya existían, pero solo vivían dentro de la pestaña
   "Ejecutivo Campeonato" (6ª de 8) → tab "Gastos Operativos" (7ª de 8) →
   dropdown "Tipo de gasto" con 8 opciones. Cadena de descubribilidad
   débil. Se agregó un botón "Registrar premios" fijo en el `top-bar` de
   `finanzas.html` (visible sin importar la pestaña activa, mismo destino:
   `abrirFormularioPremios()`), y se renombró la pestaña "Gastos
   Operativos" → "Gastos Operativos y Premios" para que sea reconocible
   al ojear la barra de pestañas.

2. **Skeleton loaders y botón "Compartir" no se veían en el portal
   público** — investigado: SÍ existen (commit `b98ea3f`, 27-sep), pero
   solo en `portalCargarCampeonatos` (grid de torneos) y en
   `renderPartidoJornadaPortal` (vista de jornada dentro de un
   campeonato) — NUNCA se implementaron en la sección "Últimos partidos"
   del landing de organizador (`renderResultadosRecientesPortal`,
   `#portal-resultados-recientes`), que es donde el usuario los buscaba.
   Agregado en esta sesión:
   - `renderSkeletonResultadosRecientes()` — tarjetas skeleton con la
     misma silueta que `.portal-resultado-card` (línea meta, 2 avatares +
     marcador, línea de fecha), mostradas apenas se detecta modo landing
     de organizador (antes del fetch a `/auth/organizadores/.../landing`)
     y también al cambiar de campeonato con los tabs de filtro
     (`filtrarResultadosRecientes`, antes mostraba texto plano
     "Cargando...").
   - Botón "Compartir" (`compartirResultadoRecientePortal`) en cada
     tarjeta de `.portal-resultado-card`, mismo comportamiento que el de
     jornada (`navigator.share` con fallback a portapapeles) — extraída
     la lógica común a `compartirTextoUrlPortal()` para no duplicarla
     entre ambas variantes.

3. **Renombrar "Últimos partidos" → "Resultados de la jornada"** en el
   `<h2>` de la sección `#portal-resultados-recientes` de `index.html`.

### Verificación
- `node --check` en `portal.js`/`finanzas.js`, balance de llaves en
  `portal.css`/`style.css` (997/997, 1773/1773), balance de `<div>` en
  `index.html`/`finanzas.html` (83/83, 91/91), cross-check de IDs
  referenciados (`portal-resultados-recientes-grid` y afines existen en
  `index.html`).
- `smokeFrontendRoleGuards.js` 49/49 (sin regresión en guards de rol).
- **Pendiente para el usuario**: verificación visual — que el botón
  "Registrar premios" del header sea claro, que el skeleton se vea al
  entrar a `/liga/<slug>` (puede ser muy rápido en conexión local; más
  perceptible en producción o con throttling), que "Compartir" funcione
  (share nativo en móvil, copiar al portapapeles en desktop), y que el
  nuevo título "Resultados de la jornada" tenga sentido para el negocio
  (si el campeonato no juega por jornadas numeradas sino por fecha suelta,
  confirmar que el término sigue siendo claro).

---

## 2026-09-28 (parte 2) - Finanzas: UX del módulo (alineación, filtro en Estado de Cuenta, título, espaciado)

> Commiteado y pusheado (`eef9c3f`).

El usuario probó lo entregado en la parte 1 y compartió 3 capturas
reales con feedback concreto:

1. **"Utilidad por Rubro" se veía mal distribuida** — los números no
   coincidían visualmente con el título de su columna. Causa raíz real
   (no cosmética menor): los `<td>` de monto tenían `text-align:right`
   vía `.fin-col-monto`, pero los `<th>` del header seguían con
   `text-align:left` (heredado del default de `.tabla-estadistica`) — el
   número quedaba pegado al borde derecho de una celda ancha, lejos de
   su título, dando la sensación de pertenecer a la columna de al lado.
   Se reemplazó `tabla-estadistica(-compacta)` — pensada para listados
   largos y densos, no para un resumen de 4 filas — por una clase
   dedicada `.fin-tabla-rubros`: mejor padding, columnas de ancho fijo,
   alineación consistente por posición (afecta `th` y `td` a la vez, no
   depende de acordarse de poner una clase en cada celda).

2. **"¿En dónde se adiciona el formulario para ingresar premios?"** — la
   categoría "Premios" vivía dentro de "Registrar gasto" en Gastos
   Operativos, sin ningún acceso directo desde donde tiene sentido
   pensarlo (la propia tarjeta de utilidad). Se agregó botón "Registrar
   premios" en la tarjeta "Utilidad por Rubro" que cambia de pestaña,
   abre el formulario y preselecciona la categoría.

3. **Título y espaciado general** — "Modulo Financiero" → "Financiero".
   Más margen entre la barra de pestañas y las tarjetas, y entre
   tarjetas consecutivas dentro de una misma pestaña (antes sin margen
   propio, quedaban pegadas — `.card` global no trae `margin-bottom`).

4. **Estado de Cuenta sin forma de buscar ahí mismo** — antes dependía
   100% del filtro de la pestaña "Filtros" (`fin-campeonato`/`fin-equipo`),
   obligando a saltar de pestaña para cambiar de equipo. Se agregó un
   buscador propio (Campeonato + Equipo) dentro de la tarjeta, con sus
   propios ids (`fin-estado-campeonato`/`fin-estado-equipo`) e
   independiente del filtro global — `cargarEstadoCuentaActual()`,
   `imprimirReporteEstadoCuenta()` e `iniciarDocumentoDesdeEstadoCuenta()`
   se actualizaron para leer de estos selectores dedicados.

### Verificación
- `node --check`, balance de `<div>` y de llaves CSS, cross-check de
  `getElementById()`, `smokeFrontendRoleGuards.js` 49/49.
- **Se intentó verificación visual local** con Puppeteer (servidor
  estático propio sirviendo `frontend/` + datos simulados inyectados vía
  `page.evaluate`, para no depender de login real) — no funcionó: el
  guard de autenticación de `core.js` redirige a `login.html` incluso
  con un token con estructura de JWT válida en `localStorage` (parece
  validar contra el backend real, no solo la presencia del token).
  Documentado el intento y por qué no sirvió, para no repetir el mismo
  callejón sin salida en una sesión futura.
- **Pendiente para el usuario**: confirmar visualmente los 4 cambios,
  igual que el resto de páginas con login de esta sesión.

---

## 2026-09-28 - Finanzas: desglose de utilidad por rubro + gráfico en dashboard

> Commiteado y pusheado (`83ad50c`).

Pedido del usuario: "algo que en finanzas hay que separar, es inscripción
con premios, ingresos por arbitraje se cruza con los egresos de arbitraje
y cancha, y tarjetas amarillas con egresos de taxi o cualquier otro gasto
operativo... para saber en realidad de la utilidad del campeonato. Igual
en el dashboard sería bueno graficar estos ingresos vs los egresos."

Investigación previa (2 agentes Explore) confirmó que este cruce **no
existía en ningún lado** — lo único que había (commit `e1c5280`, 27-sep)
era una utilidad GLOBAL por campeonato (ingresos totales − gastos
totales), sin desglose por categoría. Tampoco existía la categoría de
gasto "premios".

### Backend
Migración `073_gastos_operativos_premios.sql`: agrega `'premios'` al
CHECK de `gastos_operativos.categoria` (antes: arbitraje, alquiler_cancha,
tizado, delegado, transporte, comida, otro). Aplicada ya en producción
(corrida manual de `runMigrations.js`, el mismo script que corre en cada
deploy — no hacía falta esperar al deploy de Railway para verificarlo).

`Finanza.js`: constante `CATEGORIAS_GASTO` centralizada (antes duplicada
inline dentro de `crearGasto`) + `RUBROS_UTILIDAD`, el mapeo de negocio
acordado:
- **Inscripción** (ingreso) ↔ **Premios** (egreso)
- **Arbitraje y cancha** (ingreso: arbitraje) ↔ egresos de arbitraje +
  alquiler de cancha + tizado
- **Sanciones/tarjetas** (ingreso: multas TA+TR) ↔ egresos operativos
  sueltos: transporte, comida, delegado, otro

Nuevo `Finanza.obtenerUtilidadPorRubro(filtros)`: dos queries agregadas
independientes (`finanzas_movimientos` por concepto, `gastos_operativos`
por categoría — no hay JOIN natural entre ambas, distinta granularidad)
combinadas en JS contra el mapeo. Ingreso = abonos efectivamente cobrados
(`estado <> 'anulado'`), mismo criterio que ya usaba la utilidad global.
Nueva ruta `GET /finanzas/utilidad-por-rubro`, mismo scoping por
organizador que `/finanzas/resumen-equipos` pero **sin exponerla a
técnico/dirigente/jugador** (es información gerencial de rentabilidad,
no cuenta corriente de un equipo).

### Frontend
`finanzas.html`: nueva tarjeta "Utilidad por Rubro" en la pestaña
Ejecutivo Campeonato (tabla Rubro/Ingresos/Egresos/Utilidad + fila
Total), requiere campeonato seleccionado en Filtros. Opción "Premios"
agregada al select de "Registrar gasto". Enganchada a los mismos
triggers que ya recargaban "Resumen por Equipo", y también a guardar/
eliminar gasto operativo (antes esos 2 no refrescaban ningún cálculo de
utilidad — gap que se cierra de paso).

Dashboard (`portal-admin.html` + `dashboard-organizador.js`): nuevo
gráfico de barras agrupadas (Chart.js, mismo patrón que el gráfico de
"Ingresos por concepto" ya existente — confirmado que Chart.js ya estaba
cargado, no hizo falta introducir librería nueva) con Ingresos vs
Egresos de los 4 rubros, sumado de todos los campeonatos del
organizador, mes actual.

### Verificación
- `node --check` en los 6 archivos backend/frontend tocados, balance de
  `<div>` en `finanzas.html`/`portal-admin.html`, balance de llaves en
  `style.css`, cross-check de `getElementById()`, `smokeFrontendRoleGuards.js`
  49/49.
- `obtenerUtilidadPorRubro` probado end-to-end contra producción: la
  suma de ingresos coincide EXACTAMENTE con los totales ya conocidos de
  `obtenerResumenPorEquipo` (arbitraje $7202, sanciones $83 en campeonato
  19); egresos cruzados correctamente en campeonato 20 (arbitraje $96 +
  alquiler_cancha $97.50 = $193.50, justo el cruce que pidió el usuario).
- Categoría "premios" probada con un gasto real de prueba: creado,
  cruzado contra el rubro Inscripción (egresos $55.50 / utilidad
  -$55.50), verificado, luego eliminado — 0 residuos.
- **Pendiente para el usuario**: verificación visual (Puppeteer no puede,
  ambas páginas requieren login) — confirmar que la tarjeta "Utilidad
  por Rubro" y el gráfico del dashboard se vean bien, y que el mapeo de
  rubros (qué categoría de gasto cruza contra qué ingreso) tenga sentido
  para su negocio real.

---

## 2026-09-27 - Portal público (galería/resultados/compartir) + batch de 6 fixes en Finanzas

> Commiteado y pusheado por OTRA sesión ("Claude Sonnet 4.6") entre las
> 15:27 y las 19:53 del 27-sep — 10 commits (`b98ea3f`..`279465f`), sin
> participación de esta sesión. Documentado retroactivamente el 28-sep
> tras `git pull`, porque ninguno de los 10 trajo su propia entrada de
> bitácora (a diferencia del trabajo de "Edición de grupos post-sorteo"
> del 25-sep, que sí quedó documentado). Reconstruido a partir de los
> mensajes de commit — el detalle línea por línea puede no ser exacto,
> pero el resumen técnico sí.

### Portal público

- `b98ea3f` **Skeleton loaders, compartir en partidos, imagen de
  resultados**: `renderSkeletonTarjetasTorneo` muestra placeholders
  animados (shimmer) mientras cargan los torneos; `compartirPartidoPortal`
  añade botón "Compartir" en cada card de partido (`navigator.share` con
  fallback a portapapeles); `renderResultadosImgsPortal` +
  `abrirLightboxResultado` muestran imágenes de resultado con lightbox.
  `equipo-publico.html`/`jugador-publico.html` suman tablas skeleton en
  los paneles que cargan asíncrono. Nuevo tipo `campeonato_resultado` en
  el selector de multimedia de `organizador-portal.html` — el CHECK
  constraint de `OrganizadorPortal` se amplía con un bloque `DO $$...$$`
  que se autorepara en entornos ya existentes. Migración `072_organizador_
  media_resultado.sql`. `ESTADO_IMPLEMENTACION_SGD.md` actualizado con el
  estado real de todos los módulos hasta esa sesión (sección
  "CONTINUACIÓN — Próximos pasos", auditada 2026-09-27).
- `aee370c` **Galería agrupada por tema + últimos resultados en landing**:
  `renderGaleriaPortalItems` agrupa fotos por título (un heading por
  tema, grid de imágenes con lightbox, en vez de una sola grilla plana);
  nueva sección `#portal-resultados-recientes` en `index.html`;
  `authController.construirLandingOrganizador` suma un query de los
  últimos 8 partidos finalizados como `resultados_recientes` en el
  payload de la landing.
- `0cf6b0f` **Filtro por campeonato en Últimos partidos**: la sección de
  resultados recientes se mueve de posición (ahora entre los torneos y
  "Bienvenida a equipos"); por defecto muestra el campeonato `en_curso`
  más reciente del organizador; si hay más de uno `en_curso` aparecen
  tabs de filtro que hacen fetch a `GET /public/campeonatos/:id/
  resultados-recientes` (ruta nueva); la sección se oculta por completo
  si no hay partidos finalizados.

### Finanzas — batch de 6 fixes

- `b1fa1fc` **Pagado/Debe en vez de badge+saldo**: en "Resumen por
  Equipo" cada rubro (inscripción, arbitraje, TA, TR) ahora muestra dos
  líneas claras — "Pagado $X" (verde si >0) y "Debe $Y" (rojo si >0) —
  en vez de un badge de estado + saldo ambiguo. Mismo tratamiento en el
  reporte impreso.
- `73c5a6b` **Movimientos duplicados por LEFT JOIN**: `listarMovimientos`
  y `obtenerEstadoCuentaEquipo` multiplicaban filas cuando un movimiento
  tenía más de un documento vinculado en `documentos_pagos` (`LEFT JOIN`
  plano). Corregido con `LEFT JOIN LATERAL ... ORDER BY dp2.id DESC LIMIT 1`
  para traer solo el documento más reciente.
- `99e3025` **Saldo negativo en TA/TR** (⚠️ ver nota de `69fde31` abajo,
  que revirtió la mitad de este fix): causa raíz — al rectificar una
  planilla (bajar tarjetas), el cargo bajaba pero `pago_ta_local`/
  `pago_tr_local` quedaba con el valor anterior, generando abono > cargo
  y saldo negativo. El commit agregó dos cosas: (a) capear el pago al
  cargo máximo en `Partido.js` antes de insertar en
  `finanzas_movimientos`, y (b) mostrar `Math.max(0, saldo)` en el
  frontend (tabla y reporte impreso).
- `a15b2a8` **Columna inexistente en gastos operativos**:
  `listarGastos`/`obtenerGastoPorId` referenciaban
  `p.numero_partido_visible`, columna que no existe en `partidos` — el
  nombre real es `numero_campeonato`. Corregido en `Finanza.js`.
- `69fde31` **Revert parcial de `99e3025`**: el cap en `Partido.js`
  causaba OTRA inconsistencia — `partido_planillas.pago_ta_local`
  guardaba el valor que el usuario tecleaba en el formulario, pero
  `finanzas_movimientos` guardaba el valor ya capeado (menor), así que
  el usuario veía "pago=4" en la planilla y "$2" en finanzas. Se revirtió
  el cap del backend; **la solución final que quedó viva es solo el
  `Math.max(0, saldo)` del frontend** — el saldo nunca se muestra
  negativo, pero ya no hay ningún tope silencioso del lado del servidor.
  Consecuencia práctica: si un pago de planilla quedó mal ingresado, la
  corrección es que el usuario reingrese el valor correcto en la
  planilla — no hace falta ninguna migración de datos históricos (el
  texto del commit `99e3025` sobre "volver a guardar la planilla de
  CONDIMENSA" quedó superado por este revert, no es una acción pendiente
  real — ver [[project_pending]]).
- `e1c5280` **Egresos y utilidad**: 2 KPI cards nuevos en el dashboard
  (Egresos del mes, Utilidad del mes) + panel "Egresos por categoría"
  bajo el gráfico de ingresos (`portal-admin.html` +
  `dashboard-organizador.js`, con queries nuevas en
  `GET /finanzas/dashboard`). En "Resumen Ejecutivo" de `finanzas.js`,
  `calcularResumenEjecutivoPorCampeonato` ahora recibe gastos como
  segundo argumento y la tabla suma columnas Egresos/Utilidad (ingresos
  recibidos − gastos). En "Movimientos Financieros",
  `buscarMovimientosFinanzas` mezcla los gastos operativos en la misma
  lista, con badge "Egreso" en rojo y concepto legible (Alquiler cancha,
  Arbitraje, etc.).
- `279465f` **Fechas UTC+1 + mejoras Estado de Cuenta**: el insert de
  planilla (`Partido.js`) y el cargo de inscripción (`Finanza.js`) usaban
  `CURRENT_DATE` del servidor — como Railway corre en UTC, registrar de
  noche (hora Ecuador) guardaba la fecha de "mañana". Corregido a usar la
  fecha con el offset de Ecuador explícito. "Estado de Cuenta" (resumen
  interactivo y reporte impreso) ahora muestra también la columna
  "Cargo" (antes solo Pago y Saldo) para arbitraje/TA/TR, para que se
  entienda de dónde sale el saldo; filas anuladas con tachado + opacidad;
  concepto con etiqueta legible ("multa" → "Tarjeta / Multa"); abonos en
  verde; descripción visible bajo el concepto.

### Verificación

Ninguno de los 10 commits documenta explícitamente qué verificación
corrió antes de pushear (no hay notas de `node --check`, smoke test, ni
pruebas contra producción en los mensajes).

**Actualización 28-sep (esta sesión), verificación visual con Puppeteer**
contra la landing real `https://ltyc.corpsimtelec.com/liga/interempresarial`
(organizador con 2 campeonatos `en_curso`, ideal para probar el filtro):

- ✅ **Sección "Últimos Partidos"** — confirmada en la posición correcta
  del DOM (`portal-lista-campeonatos` → `portal-resultados-recientes` →
  `equipos-bienvenida`), visible, con las 8 tarjetas de resultado del
  campeonato más reciente ("Liga InterEmpresarial 1era Edición") y los 2
  tabs de filtro ("Liga InterEmpresarial 1era Edición" / "Interjorgas
  Financiero") con sus nombres reales. Screenshot capturada, coincide
  exactamente con lo pedido en `0cf6b0f`/`aee370c`.
- ✅ **Botón "Compartir" en partidos** — confirmado presente en el DOM
  (61 instancias de `.portal-match-share-btn` en el fixture de
  "Interjorgas Financiero") y capturado visualmente en una tarjeta real
  (partido Banco del Austro 5-2 COAC Cristo Rey, botón "Compartir" en la
  esquina superior derecha). Nota técnica: para capturarlo hubo que
  forzar visibilidad vía CSS de las subtabs/acordeón de jornadas
  anidados (Puppeteer no simula bien varios niveles de tabs con estado
  interno) — el HTML/CSS/JS del botón en sí está correcto, no se probó
  el flujo completo de clics de un usuario real navegando las pestañas.
- ⚠️ **Galería agrupada por tema** y **imágenes de tipo
  `campeonato_resultado`** — no verificables todavía: el organizador de
  prueba no tiene ninguna foto de galería con `titulo` ni ninguna imagen
  de resultado subida en producción (confirmado por query de solo
  lectura). La sección "Galería del Organizador" se ve vacía (placeholders
  grises) pero no rota. Falta que algún organizador real suba fotos con
  título para confirmar la agrupación visual.
- ⚠️ **Skeleton loaders** — no verificados (son animaciones transitorias
  mientras carga; requeriría interceptar la red para retrasar la
  respuesta a propósito, no se intentó).
- Sin errores de consola/JS durante toda la navegación.

El batch de Finanzas (6 fixes, login-gated) sigue sin confirmar — ver
[[project_pending]] para el detalle completo de qué falta.

---

## 2026-09-26 - Facturación: sello y firma por organizador, embebidos en el recibo

> Commiteado y pusheado (`43d6e56`).

Pedido del usuario: "debemos subir un sello y firma para que los recibos
ya salgan firmados... debe ser configuración para cada organizador".

### Backend
Migración `071_facturacion_sello_firma.sql`: `facturacion_config.sello_url`/
`firma_url` (TEXT, URL relativa `/uploads/...`, mismo criterio que el
resto de imágenes del repo — no base64/bytea). También reflejado dentro
de `Facturacion.asegurarEsquema()` (`ALTER TABLE ADD COLUMN IF NOT
EXISTS`) para que el esquema se autorepare en cualquier entorno sin
depender de correr la migración a mano — confirmado en vivo: al llamar
`Facturacion.obtenerConfig()` contra producción, el `ALTER TABLE` corrió
solo y las columnas ya existen en la BD real desde ahora.

Nuevo `Facturacion.actualizarImagenConfig(organizadorId, campo, url)` —
upsert de una sola imagen (sello o firma) sin tocar el resto de la
config (RUC, razón social, etc.), deliberadamente separado del
`guardarConfig` existente para no arriesgar borrar la imagen al guardar
otro campo del formulario principal. Nuevas rutas `POST`/`DELETE
/facturacion/config/sello` y `/firma`, mismo patrón multer ya usado en
`auspicianteRoutes.js` (multer.diskStorage sobre `UPLOADS_DIR`, con
limpieza del archivo anterior al reemplazar/eliminar). Reutiliza
`resolverOrganizadorId` ya existente: el admin puede gestionar el
sello/firma de cualquier organizador pasando `organizador_id`, el
organizador siempre gestiona el suyo.

### Frontend
`facturacion.html`: nueva sección "Sello"/"Firma" en el modal
"Configuración del Emisor" — preview, subir, quitar. El `apiFetch()`
local de esa página solo hacía JSON; se agregó `apiFetchForm()` para
multipart (mismo patrón que `ApiClient.requestForm` de `api.js`, que esa
página no carga).

`finanzas.js`: `emitirReciboMovimiento()` resuelve el `organizador_id`
del campeonato del movimiento (`campeonato.creador_usuario_id`), pide su
`facturacion_config` (con caché en `finanzasState` para no repetir la
consulta en la misma sesión) e inyecta el sello+firma como `<img>` reales
en el lado "Firma responsable" del recibo — reutilizando
`normalizarLogoReporte()`, la misma resolución de URL que ya usan los
logos de campeonato/auspiciantes en los reportes. El lado "Firma equipo"
queda igual que antes (espacio en blanco para firma física): el
sello/firma configurado es el del organizador que emite, no el del
equipo que recibe. Si no hay nada configurado o falla la consulta, el
recibo cae de vuelta al texto plano de siempre — no rompe la emisión.

### Verificación
- `node --check` en los 4 archivos backend + `finanzas.js`, balance de
  `<div>` y de `<style>` en `facturacion.html`, cross-check de
  `getElementById()` contra ids reales del HTML.
- Probado end-to-end contra producción con datos de prueba aislados:
  subida simulada de sello/firma vía el modelo, confirmado que un admin
  puede consultar el sello/firma de OTRO organizador pasando
  `organizador_id` explícito y que un organizador ve el suyo propio sin
  pasar nada; todo revertido/limpiado después (0 residuos).
- **Pendiente para el usuario**: probar la subida real de una imagen
  (archivo real desde el navegador, no simulada) y confirmar visualmente
  que el sello+firma aparecen bien ubicados en el PDF del recibo —
  requiere login, Puppeteer no puede probarlo.

---

## 2026-09-25 (parte 2) - Finanzas: editar/eliminar movimientos + resumen por equipo solo con filtro

> Commiteado y pusheado (`905680d`).

El usuario probó lo entregado en la parte 1 y compartió dos capturas con
feedback real:

1. En "Movimientos del Equipo" encontró un movimiento duplicado
   (registrado dos veces, una desde el celular y otra desde la web) y no
   tenía forma de corregirlo — pidió botones de editar, visualizar,
   imprimir recibo y eliminar por fila.
2. En "Resumen por Equipo" (pestaña Filtros) la tabla mostraba todos los
   equipos de golpe sin agrupar por campeonato — pidió que solo se
   muestre al filtrar por campeonato.

### Backend
`Finanza.actualizarMovimiento(id, data)`: permite editar tipo, concepto,
monto, estado, fechas, método de pago, referencia, descripción y
categoría — NO permite reasignar equipo_id/campeonato_id (un movimiento
mal cargado a otro equipo se anula y se vuelve a crear, no se reasigna).
`Finanza.anularMovimiento(id)`: implementa "Eliminar" como anulación
(`estado='anulado'`) en vez de DELETE físico — decisión deliberada, no
consultada previamente: todas las consultas de saldos/morosidad/resumen
ya excluían `estado <> 'anulado'` en todo el sistema, así que anular un
movimiento lo saca de los saldos al instante sin perder el rastro de
auditoría ni romper la numeración de recibos ya emitidos de otros
movimientos del mismo campeonato. Nuevas rutas `PUT`/`DELETE
/finanzas/movimientos/:id` con el mismo scoping por campeonato que
`crearMovimiento`. Nuevas acciones de auditoría
`MOVIMIENTO_FINANCIERO_ACTUALIZADO`/`_ANULADO`.

### Frontend
"Movimientos del Equipo": cada fila tiene Ver (modal de solo lectura),
Editar (reutiliza el formulario "Registrar Movimiento" en modo edición —
equipo/campeonato quedan bloqueados, título y botón cambian a "Editar
Movimiento #N"/"Actualizar movimiento", aparece "Cancelar edición"),
Recibo (ya existía) y Eliminar (confirmación, luego anula). Las filas
anuladas se muestran tachadas, sin botones de editar/eliminar (ya no
aplica), pero conservan Ver y Recibo para trazabilidad.

"Resumen por Equipo": ya no carga con campeonato="Todos" por defecto —
ahora exige seleccionar un campeonato en Filtros antes de consultar
(mensaje "Selecciona un campeonato...").

### Verificación
- `node --check` en los 6 archivos backend/frontend tocados, balance de
  llaves en `style.css`, balance de `<div>` en `finanzas.html`,
  cross-check automatizado de todos los `getElementById()` de
  `finanzas.js` contra ids reales del HTML (sin faltantes ni duplicados),
  `smokeFrontendRoleGuards.js` 49/49.
- `actualizarMovimiento`/`anularMovimiento` probados end-to-end (modelo +
  controlador, incluyendo el caso de permiso denegado para un
  organizador ajeno al campeonato → 403) contra producción con un
  movimiento de prueba aislado, limpiado después (0 residuos
  confirmados).

### Hallazgo aparte (fuera de alcance, no tocado)
Investigando la captura del usuario se confirmó que "80 FC" en Copa
Ciudad de Loja son **dos equipos distintos** (`equipos.id` 81 y 54, no
un duplicado de movimiento) — posible alta duplicada del equipo en sí.
No se tocó: fusionar o eliminar un equipo es una decisión de datos que
afecta jugadores/partidos/tabla de posiciones, necesita que el usuario
decida cuál de los dos conservar antes de actuar.

---

## 2026-09-25 - Finanzas: reorganización en pestañas + fix de impresión en móvil

> Commiteado y pusheado (`66c929e`).

Pedido del usuario: el módulo de finanzas estaba todo en una sola
pantalla larga (9 secciones apiladas); pidió organizarlo en pestañas con
"Filtros" como la principal mostrando una tabla de todos los equipos con
su estado por rubro (inscripción, TA/TR, arbitraje, multas). También pidió
poder reimprimir el recibo de cualquier movimiento pasado desde
"Registrar Movimiento" (antes solo se podía reimprimir el último), y
reportó un bug real: en el celular, al enviar a imprimir un recibo no
sale el diálogo de impresión ni de guardar PDF — el recibo queda varado
en pantalla.

### Causa raíz del bug de impresión
Todo el módulo (recibo + 7 reportes con botón "Imprimir") usaba
`window.open("", "_blank")` → `document.write(html)` →
`setTimeout(() => w.print(), 300)`. En muchos navegadores móviles ese
popup no dispara el diálogo nativo de impresión/PDF — coincide
exactamente con lo reportado.

### Backend
Nuevo `Finanza.obtenerResumenPorEquipo(filtros)` (generaliza el `CASE
WHEN` de `obtenerEstadoCuentaEquipo` a `GROUP BY equipo`): por equipo,
cargos/abonos/saldo/estado de inscripción, arbitraje, tarjetas amarillas,
tarjetas rojas y otras multas. TA/TR se distinguen vía `origen_clave LIKE
'%:ta:%'/'%:tr:%'` (generado por `Partido.sincronizarFinanzasPlanilla`)
con fallback a texto en `descripcion`, igual que el heurístico que ya
usaba el frontend en "Consolidado de Sanciones". Nueva ruta `GET
/finanzas/resumen-equipos`.

### Frontend
`finanzas.html` pasa de una pantalla única a 8 pestañas
(`.finanzas-main-tab`/`.finanzas-tab-panel`, mismo patrón ya usado en
partidos.html/jugadores.html): Filtros → Registrar Movimiento → Estado de
Cuenta → Morosidad → Sanciones → Ejecutivo Campeonato → Gastos Operativos
→ Movimientos Financieros. La vieja sección "Resumen Ejecutivo por
Equipo" (se calculaba 100% en cliente trayendo hasta 5000 movimientos
crudos, sin split TA/TR) se retira y se reemplaza por la tabla nueva
(backend real) dentro de "Filtros". "Registrar Movimiento" ahora muestra
el historial del equipo seleccionado con un botón "🖨️ Recibo" por fila.

Fix del bug de impresión: `abrirVentanaReporteFinanzas()` ya no abre un
popup — monta el reporte en un contenedor oculto dentro de la misma
página y usa `html2canvas` + `jsPDF` para generar una descarga real de
PDF (mismo patrón ya probado en 16 archivos del repo, ej.
`exportarNodoPDFPartidos` en partidos.js). Esto arregla de una sola vez
el recibo y los 7 reportes con botón "Imprimir". `imprimirGastos()`
(implementación duplicada) se unifica al mismo camino.

### Verificación
- `node --check` en los 5 archivos JS tocados, balance de llaves en
  `style.css`, `smokeFrontendRoleGuards.js` 49/49.
- `obtenerResumenPorEquipo` probado end-to-end (modelo + controlador)
  contra producción en modo solo lectura: los totales coinciden
  exactamente con `obtenerEstadoCuentaEquipo` para equipos reales
  (ej. equipo 195: cargos 318, abonos 303, saldo 15 en ambos).
- **Pendiente para el usuario**: verificación visual del fix de
  impresión en móvil real. Puppeteer no tiene credenciales de
  organizador/admin para probar `finanzas.html` (requiere login), así
  que el mecanismo se deja documentado y validado por equivalencia
  exacta con el patrón ya probado de `partidos.js`, pero no se vio en
  pantalla. Pedir al usuario que pruebe desde el celular y confirme que
  ahora sí se genera/descarga el PDF del recibo.

---

## 2026-09-24 (parte 2) - Corrección: se quitó demasiado en Información

> Commiteado y pusheado (`cb3a72f`).

El usuario aclaró que la parte 1 se pasó de alcance: solo pedía eliminar
la fila de categoría duplicada y agregar la cantidad de jugadores — no
quitar Director técnico/Teléfono/N° campeonato/Campeonato. Se restauran
esos campos tal como estaban; la única diferencia contra el original es
que las 2 filas viejas ("Categoría actual" + "Categorías" mostrando lo
mismo) quedan en una sola fila por categoría con el formato "Categoría |
Abierta [Actual] — 15 jugadores".

Confirmado visualmente con Puppeteer contra la misma URL real
(`equipo-publico.html?id=235&evento=34`) — coincide exactamente con lo
pedido.

---

## 2026-09-24 - equipo-publico.html: pestaña Información simplificada a categorías

> Commiteado y pusheado (`61072e5`).

Pedido del usuario con captura real de `equipo-publico.html` (TELCONET
LATAM FC): la pestaña "Información" mostraba una lista de campos con
datos redundantes (Director técnico y contacto ya están en el
encabezado; "Categoría actual" y "Categorías" mostraban lo mismo dos
veces) sin desglosar en qué categorías está inscrito el equipo ni cuántos
jugadores tiene en cada una. Pidió también reordenar las pestañas:
Información → Jugadores → Partidos (antes Información → Partidos →
Jugadores).

### Backend
`publicPortalService.obtenerEquipoPublico()`: el query de eventos del
equipo suma un `LEFT JOIN` contando jugadores por `evento_id` (un jugador
queda ligado a una categoría específica del equipo — el plantel puede
variar de una categoría a otra del mismo equipo). Cada entrada de
`equipo.eventos[]` ahora trae `total_jugadores`.

### Frontend
`equipo-publico.html`: la pestaña Información ahora solo lista las
categorías en las que el equipo está inscrito, con la cantidad de
jugadores de cada una y un badge "Actual" en la que corresponde al
contexto de la URL. Pestañas reordenadas a Información → Jugadores →
Partidos.

### Verificación
- `node --check` en el script inline: OK. `smokeFrontendRoleGuards.js`
  49/49.
- Query real de solo lectura contra producción antes de tocar el
  frontend (equipo 235 TELCONET LATAM FC → categoría "Abierta", 15
  jugadores) — sin modificar datos.
- **Confirmado visualmente con Puppeteer** contra la URL exacta de la
  captura del usuario (`equipo-publico.html?id=235&evento=34`): pestañas
  en el orden correcto, tabla de Información mostrando "Abierta [Actual]
  — 15 jugadores" tal como se pidió. (Nota: el primer intento mostró "0
  jugadores" porque Railway todavía no había terminado de redesplegar el
  backend — Railway tarda más que el deploy estático de Vercel; segundo
  intento unos segundos después ya mostró el valor correcto.)

---

## 2026-09-23 — RESUMEN DE CIERRE DE SESIÓN (12 partes)

Sesión larga, 12 partes commiteadas y pusheadas. Este resumen es para
retomar mañana sin tener que releer las 12 entradas completas — el detalle
técnico de cada una sigue abajo, en orden cronológico inverso.

### Qué se hizo, agrupado por tema

**1. Sincronización y housekeeping** (partes 1-3, commits `8e06cdd`..`28c27d6`)
Pull con stash (cambios locales ya superados por otra sesión/dispositivo),
limpieza de imágenes backup del slider, script `backfillLandingSlugs.js`
(dry-run + `--apply`) ejecutado en producción para 4 organizadores reales
que no tenían `landing_slug` (`/liga/<slug>`).

**2. Fix real: landing pública del organizador** (parte 4-5, `36bfdf0`)
La tarjeta "Landing pública" en `portal-admin.html` mostraba el link viejo
`?organizador=ID` en vez de `/liga/<slug>` — corregido y confirmado
visualmente por el usuario con capturas reales.

**3. OG tags dinámicos por organizador** (parte 6, `eae54d4`)
Nuevo `frontend/middleware.js` (Vercel Edge Middleware): cuando un
organizador comparte su `/liga/<slug>` en WhatsApp/Facebook/etc., el
preview del link ahora muestra SU título/imagen, no el genérico de LT&C —
antes solo funcionaba con JS post-carga, que los crawlers de preview no
ejecutan.

**4. Titularidad y sustituciones con reglas FIFA (fútbol 11/9/8)** (partes
7-12, `ef0b0c5`..`8081cd1`) — **el bloque más grande del día**:
- Config nueva por categoría: modo "estándar" (FIFA, cambios oficiales +
  salvamento configurables) o "entra y sale" (fútbol sala, ilimitado).
- Tabla nueva `partido_cambios` + validación real al guardar la planilla
  (rechaza si se exceden los cambios permitidos o si un jugador reingresa
  en modo estándar).
- Bug preexistente encontrado y corregido de paso: `guardarPlanilla()` no
  detectaba correctamente el tipo de fútbol por un JOIN faltante — los
  checkboxes viejos de entra/sale de futbol_11 nunca se habían guardado
  bien en producción.
- UI de captura nueva en `planilla.html` ("Cambios": jugador sale/entra,
  minuto, tipo, contador en vivo).
- Visualización pública: "Titular"/"Suplente" + minuto en
  `jugador-publico.html`, cambios del equipo en `equipo-publico.html` —
  cierra el pendiente histórico de mayo.
- PDF/reporte de planilla actualizado para reflejar los cambios reales.
- **QA visual con Puppeteer** (instalado en el scratchpad de la sesión, no
  en el repo): confirmado todo lo anterior con capturas reales en
  producción, datos de prueba insertados y borrados de forma aislada sin
  tocar resultados/goleadores/tarjetas de partidos reales.
- **Bug encontrado y corregido en el camino**: el tema "clásico" de landing
  (el único claro de los 5) tenía el texto del hero ilegible sobre la foto
  de fondo — mi verificación de contraste anterior (solo color plano) no
  lo había detectado. Corregido y confirmado visualmente.

**5. Facturación — corrección de memoria, no de código**
Se había anotado (erróneamente, desde mayo) que "Facturación Fase 2/3"
estaba pendiente. Se auditó el código real: **ya estaba completo** desde
mayo (integración con finanzas, PDF/RIDE, todo funcional). Se confirmó
además que LT&C puede usar el mismo módulo para facturarle a los
organizadores por su suscripción (probado con una factura de prueba real,
borrada después) — sin necesidad de construir nada nuevo.

### Pendientes para retomar mañana

1. **Verificación visual de páginas con login** (`planilla.html` sección
   "Cambios", `eventos.html` config de modo de sustitución) — Puppeteer no
   tiene credenciales de organizador/admin. Necesita que el usuario las
   pruebe él mismo, o me pase acceso.
2. **Facturación Fase 4 (SRI electrónico)** — bloqueada, necesita
   certificado digital del cliente/organizador correspondiente.
3. **Activación automática de pago** (webhook PayPhone + PayPal capture)
   — bloqueada, necesito credenciales de esas plataformas.
4. **TURN server para WebRTC** (redes NAT estricto) — requiere elegir y
   pagar un proveedor (ej. Metered.ca), decisión de costo del usuario.
5. **LT&C-como-facturador**: falta que alguien complete los datos REALES
   de LT&C (RUC, razón social) en `facturacion.html` logueado como admin
   — la prueba de esta sesión usó datos ficticios y los borró.
6. Pendientes menores sin bloqueo (ver `project_pending.md` en memoria
   para el detalle completo, se mantiene como fuente única de verdad):
   confirmar Open Graph con Facebook Sharing Debugger, `construirLandingUrl`
   ya verificado, preview OG ya funcionando.

**Nota técnica para la próxima sesión:** Puppeteer SÍ funciona en este
entorno (headless Chrome, instalado vía `npm install puppeteer` en un
directorio fuera del repo, ej. scratchpad) — no asumir que no hay
navegador disponible antes de intentarlo. Para páginas autenticadas sigue
haciendo falta que el usuario provea credenciales o las pruebe él mismo.

---

## 2026-09-23 (parte 12) - QA visual confirmado: fix del tema clásico + titular/suplente/cambios en producción

Sin commit nuevo de código (solo verificación). Continuación directa de la
parte 11.

### Fix del tema "clásico" confirmado visualmente
Se cambió `color_tema` del organizador real de `interempresarial` a
`clasico` en producción, se capturó con Puppeteer, y **se confirmó
corregido**: título y subtítulo del hero ahora blancos y perfectamente
legibles sobre la foto (antes ilegibles). Se revirtió el `color_tema` a su
valor real (`deportivo`) inmediatamente después.

### Titular/suplente y cambios confirmados en producción (con datos reales)
Se insertaron datos de prueba MÍNIMOS Y AISLADOS (solo `partido_planillas.
registro_jugadores_local` + 1 fila en `partido_cambios`, sin tocar
`partidos.resultado/estado`, `goleadores`, `tarjetas` ni finanzas) en un
partido real de un campeonato activo (`partido_id 6023`, BORUSSIA vs
JUDESA, Copa Velocity Máster, futbol_9, `evento_id 18` -- se verificó
primero que no tenía planilla guardada, para no pisar nada real):
- `jugador-publico.html?id=2947` (titular que sale min 55): badge verde
  **"Titular (sale min 55)"** -- correcto.
- `jugador-publico.html?id=2950` (suplente que entra min 55): badge azul
  **"Suplente (entra min 55)"** -- correcto.
- `equipo-publico.html?id=107` tab Partidos: chip **"55' sale Romel
  Patricio Sánchez Cabrera, entra Kléver Patricio Romero Aguirre"** en la
  fila del partido correcto -- correcto.

Los 2 registros de prueba se borraron después (`DELETE` de
`partido_cambios` y `partido_planillas` para ese `partido_id`), verificado
con `COUNT(*) = 0` en ambas tablas -- no queda ningún rastro en el partido
real.

### Balance final de "sin verificación visual" de toda la sesión
Con esto quedan confirmados visualmente TODOS los pendientes marcados "sin
navegador" desde el 19-sep: slider de 5 imágenes, botones Registrarse/
Iniciar sesión (desktop y mobile), avatares "Bienvenida a equipos", los 5
temas de landing (1 bug real encontrado y corregido), titular/suplente en
perfil de jugador, y cambios en perfil de equipo. **Solo sigue sin
verificar** la UI de captura en `planilla.html` (selects de cambios,
contador en vivo) y el config nuevo en `eventos.html`, porque ambas son
páginas que requieren login de organizador/admin -- Puppeteer no tiene
credenciales para entrar ahí, eso sigue siendo un bloqueo real, no de
herramienta.

Nota para sesiones futuras: Puppeteer quedó instalado solo en el
scratchpad de esta sesión (temporal, no en el repo) -- si hace falta QA
visual de nuevo, hay que reinstalarlo (`npm install puppeteer` en un
directorio aislado) o pedirle al usuario acceso/credenciales para probar
las páginas autenticadas directamente.

---

## 2026-09-23 (parte 11) - QA visual real con Puppeteer + bug encontrado en tema "clásico"

> Commiteado y pusheado (`d8f9d4a`).

Toda la sesión se venía marcando "sin verificación visual (sin navegador)"
en cada pendiente. Se instaló Puppeteer en un directorio aislado del
scratchpad (no toca `package.json` del proyecto, es solo una herramienta
de QA para esta sesión) y **sí funciona en este entorno** -- se pudo lanzar
Chrome headless y navegar contra producción real.

### Verificado visualmente y CONFIRMADO OK (sin cambios necesarios)
- Slider promo de 5 imágenes en la home: crossfade correcto, sin flash/salto,
  `object-fit:contain` no corta texto en los banners `wide`.
- Botones Registrarse/Iniciar sesión en el header de la landing de
  organizador: visibles en desktop Y en el menú hamburguesa mobile (390px).
- "Bienvenida a equipos" en `/liga/interempresarial`: los 19 equipos se ven
  completos (sin corte "+N"), nombres de equipo bien ajustados, layout
  responsive limpio a 390px.
- Temas `deportivo`, `nocturno`, `verde`, `vinotinto`: buen contraste,
  layout correcto (probado cambiando temporalmente `color_tema` del
  organizador real en producción, capturando, y revirtiendo a su valor
  real `deportivo` después de cada prueba -- sin dejar cambios).

### Bug real encontrado: tema "clásico" ilegible
El tema `clasico` (el único "claro" de los 5) tenía el hero con
`heroFrom/heroTo` claros (`#f7f8f4`/`#dfe8d0`) y heading oscuro (`#313131`)
-- mi verificación anterior (solo cálculo de contraste de color, sin
navegador) había marcado esto como "OK" porque comparaba el color del
texto contra el color plano del degradado, pero el hero SIEMPRE tiene una
foto de fondo real detrás del degradado (no un color plano) -- con un
degradado casi blanco, la foto se ve demasiado a través, y el texto oscuro
+ el subtítulo (hardcodeado blanco, nunca temizado) quedaban ambos
prácticamente ilegibles sobre la foto. Se vio clarísimo en la captura real.

**Fix**: `clasico` ahora usa el mismo patrón que los otros 4 temas -- el
hero SIEMPRE es oscuro con texto claro (`heroFrom:#1c1c1a`, `heroTo:#2f2f2b`,
`heading:#ffffff`), igual que deportivo/nocturno/verde/vinotinto. La
identidad "clara" del tema se mantiene en el resto de la página
(`sectionHeading:#313131`, sin cambios, esas secciones sí son fondo blanco
plano donde el texto oscuro funciona bien). Cambiado en
`frontend/js/portal.js` (`TEMAS_LANDING_ORGANIZADOR`) y
`frontend/js/organizador-portal.js` (`TEMAS_PREVIEW`, el swatch del
selector en el CMS, para que no quede desincronizado del resultado real).

### Verificación
- `node --check` en ambos archivos: OK. `smokeFrontendRoleGuards.js` 49/49.
- Contraste calculado del nuevo esquema: heading blanco vs heroFrom 17:1,
  vs heroTo 13.4:1 (muy por encima del mínimo AA 4.5:1).
- **Pendiente**: volver a capturar el tema `clasico` real en producción
  después de este deploy para confirmar visualmente el fix (mismo método:
  cambiar `color_tema` de un organizador real temporalmente, capturar,
  revertir).

### Nota metodológica importante
Los cálculos de contraste WCAG puro (como los de la parte 6, "5 temas
predefinidos, todos pasan AA") **no son suficientes** cuando el fondo real
no es un color plano sino una foto+degradado -- hay que verificar contra
el render real. Puppeteer queda disponible (instalado en el scratchpad de
esta sesión, no en el repo) para seguir haciendo esto en pendientes
futuros de esta misma sesión.

---

## 2026-09-23 (parte 10) - PDF/reporte de planilla: entra/sale ahora reales

> Commiteado y pusheado (`1690eaf`).

Cierra el último pendiente chico que había quedado anotado ("actualizar
las columnas entra/sale del PDF/reporte para reflejar partido_cambios").

### El problema
El PDF/reporte de planilla mostraba `entra`/`sale` leyendo el booleano
suelto del JSONB viejo (`registro?.entra`) -- el mismo campo que antes de
la parte 7 nunca se guardaba de verdad (bug del JOIN faltante). Aunque ya
está corregido el guardado, ese campo sigue siendo un checkbox manual
aparte, no la fuente real (`partido_cambios`, con minuto/pareja/límite).

### Fix
- `Partido.obtenerPlanilla()`: `planilla_registro.entra`/`.sale` de cada
  jugador ahora es `checkbox viejo === true OR aparece en partido_cambios`
  (derivado, sin duplicar lógica en el frontend -- el PDF/reporte/mobile
  que ya leían este campo quedan correctos automáticamente, sin tocarlos).
- `planilla.js`: la columna entra/sale en modo captura sigue igual (solo
  futbol_11 exacto, checkboxes editables, sin cambios de comportamiento).
  En modo PDF/reporte (solo lectura) se amplía a futbol_9/8 también, para
  que coincida con el alcance real de la sección "Cambios" -- antes esas
  categorías no mostraban nada de esto en el PDF aunque ya se pudiera
  capturar.

### Verificación
- `node --check` en ambos archivos: OK. `smokeFrontendRoleGuards.js` 49/49.
- Prueba funcional real: guardado un cambio de prueba (859 sale, 855
  entra) en el partido 643, `obtenerPlanilla()` devolvió
  `sale:true/entra:false` para 859, `entra:true/sale:false` para 855, y
  `false/false` para un jugador sin cambios -- exactamente lo esperado.
  Datos de prueba limpiados.
- Sin verificación visual del PDF renderizado (sin navegador/generador
  PDF disponible en esta sesión).

Con esto se cierran TODOS los pendientes que había dejado anotados la
sesión de titularidad/sustituciones (parte 7 a 10). Quedan solo los
pendientes de más largo plazo sin tocar: Facturación Fase 2/3, Fase B de
pagos (bloqueada por credenciales) y TURN server.

---

## 2026-09-23 (parte 9) - Cambios visibles en equipo-publico.html

> Commiteado y pusheado (`105301a`).

Cierra el último punto que había quedado explícitamente fuera de la parte
8: `equipo-publico.html` (tab Partidos) ahora muestra los cambios
(sustituciones) de ese equipo en cada partido, no solo del jugador
individual como en `jugador-publico.html`.

### Backend
`publicPortalService.listarPartidosPublicosPorEquipo()`: una query nueva a
`partido_cambios` (scoped a los `partido_id` de la lista + `equipo_id` del
equipo), agrupada por partido con nombre de jugador que sale/entra, minuto
y tipo. Campo nuevo `cambios: []` por partido (vacío si no hay datos
capturados, no rompe nada existente).

### Frontend
`equipo-publico.html`: debajo de cada fila de partido, si hay cambios,
chips tipo "60' sale X, entra Y" (o "... (salvamento)"). CSS nueva
`.ep-partido-cambios`/`.ep-cambio-item`, con `flex-basis:100%` para que
la fila de cambios pase a su propia línea dentro del contenedor flex de
equipos sin romper el layout existente.

### Verificación
- `node --check` sobre el script inline + balance de llaves del `<style>`
  inline: OK. `smokeFrontendRoleGuards.js` 49/49.
- Prueba funcional real contra la base local: se guardaron 2 cambios de
  prueba (uno normal, uno de salvamento) en el partido 643 y se llamó
  `listarPartidosPublicosPorEquipo(129)` -- devolvió los 2 cambios con
  nombres reales, minuto y tipo correctos. Datos de prueba limpiados.
- Sin verificación visual en navegador (sin navegador en esta sesión).

Con esto quedan cerrados todos los pendientes de "titularidad y
sustituciones" que traía la sesión (config por categoría, validación FIFA,
captura en planilla.html, y visualización pública en ambos perfiles). Ver
`project_pending.md` para lo que sigue (Facturación Fase 2/3, Fase B de
pagos, TURN server).

---

## 2026-09-23 (parte 8) - Fase 2: Titular/Suplente en el perfil público del jugador

> Commiteado y pusheado (`0e125f2`).

Continuación directa de la parte 7. Cierra el pendiente histórico original
("mostrar en jugador-publico.html tab Partidos: Titular/Suplente + minutos",
documentado desde mayo en `ESTADO_IMPLEMENTACION_SGD.md`/`project_status.md`),
que se había dejado fuera a propósito de la sesión anterior.

### El problema al combinar las 2 fuentes
`convocatoria` (P/S) por sí sola no alcanza: un jugador con `convocatoria=S`
que después entró de cambio sigue siendo técnicamente "suplente", pero la
experiencia correcta es mostrarlo como "entró al partido", no como banca.
Se necesitaba combinar `convocatoria` (JSONB de `partido_planillas`) con
los eventos de `partido_cambios` (de la parte 7) para armar un estado
único y legible.

### Backend (`backend/services/publicPortalService.js`)
`listarParticipacionesPublicasJugador()`: por cada partido de la lista, 2
queries nuevas scoped a esos `partido_id` (una a `partido_planillas` para
sacar la `convocatoria` de ESE jugador del lado que corresponda según si
su equipo jugó de local o visitante, otra a `partido_cambios` para sus
minutos de entrada/salida) + `construirTitularidadPublica()` que las
combina en un solo campo `titularidad: { rol, ingreso, minuto_entra,
minuto_sale }` por partido (o `null` si no hay datos, ej. formatos sin
esta captura -- no rompe nada de lo que ya funcionaba).

### Frontend (`frontend/jugador-publico.html`, tab Partidos)
Nueva badge (verde "Titular"/"Titular (sale min X)", azul "Suplente (entra
min X)"/"Suplente") junto a las de gol/tarjeta ya existentes. De paso se
corrigió el texto del resumen ("... registrados (con gol o tarjeta)") que
ya estaba desactualizado -- la query trae TODOS los partidos del equipo,
no solo los que tienen gol/tarjeta (esto no es un cambio de comportamiento,
solo de texto).

### Verificación
- `node --check` sobre el bloque `<script>` inline de `jugador-publico.html`: OK.
- `smokeFrontendRoleGuards.js` 49/49.
- **Prueba funcional real contra la base local**: se guardó una planilla
  de prueba (partido 643) con 2 titulares, 2 suplentes y 1 cambio real
  (título 859 sale min 60, entra 855), y se llamó
  `listarParticipacionesPublicasJugador()` para cada jugador -- los 5
  casos devolvieron exactamente lo esperado (titular con salida, suplente
  que entra con minuto, titular sin salida, suplente en banca, jugador sin
  datos -> `null`). Datos de prueba limpiados después.
- **Sin verificación visual** de las badges nuevas en el navegador real —
  pendiente que el usuario las vea una vez desplegado, con un jugador de
  una categoría futbol_11/9/8 que ya tenga planilla con convocatoria/cambios
  capturados (los partidos viejos, guardados antes de la parte 7, no van a
  mostrar nada ahí porque nunca se capturó esa data).

### Explícitamente fuera de esta fase (para la próxima)
- `equipo-publico.html`: mostrar alineación/cambios por partido (solo se
  hizo el lado del jugador individual, que era el pendiente histórico
  explícito).

---

## 2026-09-23 (parte 7) - Titularidad y sustituciones con reglas FIFA configurables (fútbol 11/9/8)

> Commiteado y pusheado (`ef0b0c5`). Plan completo en modo plan (`radiant-tumbling-taco.md`).

Pedido del usuario: que las categorías de fútbol 11/9/8 puedan elegir entre
2 modalidades de sustitución -- "entra y sale" (estilo fútbol sala, sin
límite, reingreso libre) o estándar FIFA (cantidad de cambios oficiales
configurable + cambios de salvamento/conmoción configurable, sin
reingreso). Antes no existía nada de esto: solo un checkbox P/S de
"convocatoria" (excluido justo de futbol_11) y dos checkboxes sueltos
"entra"/"sale" (solo futbol_11, sin minuto, sin pareja, sin límite,
guardados como JSON opaco).

### Investigación previa (3 agentes en paralelo, modo plan)
Encontrado: la señal de titular/suplente y de cambio ya existía pero
desconectada (`convocatoria` P/S y `entra`/`sale` dentro del JSONB
`partido_planillas.registro_jugadores_*`), nunca llegaba al sitio público,
sin minuto ni límite. El patrón a replicar para config por categoría era
`permite_ascenso`/`max_ascendentes_por_partido` en `eventos`.

### Cambios
- **Migración `070_eventos_reglas_sustitucion.sql`**: `eventos.modo_sustitucion`
  ('estandar'|'entra_sale', default 'estandar'), `max_cambios_oficiales`
  (default 5), `max_cambios_salvamento` (default 1) + tabla nueva
  `partido_cambios` (partido_id, equipo_id, jugador_sale_id,
  jugador_entra_id, minuto, tipo 'normal'|'salvamento').
- **`backend/models/Partido.js`**: tabla `partido_cambios` también en
  `asegurarEsquemaPlanilla()` (mismo patrón cinturón-y-tirantes que
  goleadores/tarjetas). `obtenerPlanilla()` ahora también devuelve
  `cambios` (join con nombres de jugador) y los 3 campos de config.
  `guardarPlanilla()`: normaliza `datos.cambios`, valida límites +
  no-reingreso en modo estándar (nuevo `validarCambiosEquipoPlanilla`),
  persiste con DELETE+INSERT igual que goleadores/tarjetas.
- **Bug preexistente encontrado y corregido de paso**: `guardarPlanilla()`
  leía `partido.tipo_futbol` de un `SELECT * FROM partidos` que NO tiene esa
  columna (vive en `campeonatos`) -- `esFutbol11` siempre daba `false` ahí
  adentro, así que los checkboxes `entra`/`sale` de futbol_11 **nunca se
  guardaban de verdad** en producción hasta hoy. Se agregó el JOIN con
  `campeonatos` que faltaba.
- **`backend/controllers/eventoController.js`**: CRUD completo de los 3
  campos nuevos (crear + actualizar), mismo patrón que `permite_ascenso`.
- **`frontend/eventos.html` + `eventos.js`**: selector de modo +
  2 inputs numéricos en el form de crear categoría y en el modal de editar;
  toggle de visibilidad de los inputs según el modo elegido
  (`actualizarVisibilidadSustitucion`).
- **`frontend/planilla.html` + `planilla.js`**: nueva sección "Cambios" por
  equipo (selects jugador sale/entra + minuto + tipo + botón agregar),
  con contador en vivo "oficiales X/max · salvamento X/max" (o "ilimitado"
  en modo entra_sale). Se agregó **al lado** de la tabla de jugadores, sin
  tocar los checkboxes `entra`/`sale` existentes (para no arriesgar el PDF/
  reporte/API móvil que ya los leen) -- desviación consciente del plan
  original, que proponía reemplazarlos. `usaConvocatoriaPlanilla()` ahora
  incluye `futbol_11` (antes lo excluía sin motivo), unificando la marca
  de titular/suplente en 11/9/8.

### Verificación
- `node --check` en los 5 archivos JS tocados + balance de llaves de
  `style.css`: OK. `smokeFrontendRoleGuards.js` 49/49.
- **Prueba funcional real contra la base local** (partido 643, evento 19,
  futbol_11, con jugadores reales): 5 escenarios probados llamando
  `Partido.guardarPlanilla()` directo -- exceso de cambios oficiales
  (rechaza), exceso de salvamento (rechaza), combinación válida (acepta),
  reingreso explícito en modo estándar (rechaza), y modo entra_sale con
  reingresos repetidos (acepta) -- los 5 se comportaron exactamente como
  se esperaba. Round-trip verificado con `obtenerPlanilla()` (nombres de
  jugador, minuto y tipo se leen bien de vuelta).
- **Sin verificación visual** de la UI nueva en `planilla.html` (selects,
  contador, botón agregar) -- sin navegador en esta sesión, pendiente que
  el usuario la pruebe una vez desplegado.

### Explícitamente fuera de esta fase
- Mostrar titularidad/cambios en `jugador-publico.html`/`equipo-publico.html`
  (el pendiente histórico original).
- Actualizar las columnas `entra`/`sale` del PDF/reporte para reflejar
  `partido_cambios` en vez de los checkboxes viejos.
- Formatos más chicos (7/6/5/futsala/indor) -- sin cambios, el usuario pidió
  solo 11/9/8.

---

## 2026-09-23 (parte 6) - OG tags dinámicos por organizador (preview de WhatsApp/Facebook/etc.)

> Commiteado y pusheado (`eae54d4`).

Siguiente pendiente de la lista: "preview de Open Graph de la landing del
organizador al compartir el link". Confirmado con `curl` (pide el HTML
crudo, sin ejecutar JS, igual que un crawler de preview): `/liga/<slug>`
siempre devolvía `<title>LT&C | Loja Torneos & Competencias</title>` +
og:image genérico, aunque `portal.js` SÍ personaliza esos meta tags —
pero solo con JS, DESPUÉS de cargar, y los crawlers de WhatsApp/Facebook/
Twitter/Telegram/etc. no ejecutan JS. Resultado real: un organizador
comparte su link y a todo el mundo le sale el preview de LT&C genérico,
nunca su título/imagen propios.

### Fix: `frontend/middleware.js` (Vercel Edge Middleware, nuevo)
No hay backend propio sirviendo `index.html` (Vercel estático puro, Root
Directory = `frontend`, sin build) -- la solución estándar para esto es un
Edge Middleware que reescribe el HTML solo para crawlers, antes de que
llegue al bot.

- `matcher: ["/liga/:slug*"]` -- solo corre en rutas de landing de
  organizador, no en toda la home.
- Detecta bots de preview por `User-Agent` (facebookexternalhit, Twitterbot,
  WhatsApp, TelegramBot, LinkedInBot, Slackbot, Discordbot, Googlebot, etc.).
  **Si es un navegador humano normal, la función devuelve `undefined` de
  entrada y Vercel sirve el HTML de siempre, sin tocar nada ni sumar
  latencia** -- la personalización visible en pantalla la sigue haciendo el
  JS de siempre (`aplicarSeoLandingOrganizador` en portal.js), esto solo
  resuelve lo que ve un bot que nunca ejecuta ese JS.
- Para un bot: pide en paralelo el `index.html` estático y
  `/api/auth/organizadores/by-slug/<slug>/landing` (misma ruta pública que
  ya usa portal.js), arma título/descripción/imagen con el MISMO criterio
  de prioridad que `aplicarSeoLandingOrganizador()` (`hero_description ||
  about_text_1`, `hero_image_url || logo_url`, etc.) y reemplaza
  `<title>` + `og:title/description/site_name/image/url` + `meta
  name="description"` por regex antes de devolver el HTML.
- Si cualquier paso falla (API caída, timeout, slug inexistente, organizador
  sin esos campos) devuelve `undefined` y Vercel sirve el HTML original sin
  tocar -- nunca rompe la página, ni para el bot ni para nadie.
- De paso: `index.html` no tenía tag `og:url` (nada que reemplazar ahí) --
  se agregó uno con el valor de LT&C por defecto, que el middleware
  sobrescribe por organizador cuando corresponde.

### Verificación
Probado localmente importando el middleware real como módulo ES y
llamándolo con `Request` falsos (Node 24 trae `fetch`/`Request`/`Response`
nativos, misma superficie de API que el Edge Runtime) contra la API de
producción real:
- UA de WhatsApp + slug real (`interempresarial`) -> HTML devuelto con
  `<title>Loja Torneos &amp; Competencias · Torneos y competencias</title>`,
  `og:image` apuntando al hero real
  (`.../uploads/portal/organizadores/heroes/...jpg`), `&` bien escapado.
- UA de navegador normal -> `undefined` (pasa de largo).
- UA de bot + slug inexistente -> `undefined` (pasa de largo, no rompe).
- `smokeFrontendRoleGuards.js` 49/49.
- **Sin probar contra un crawler real** (Facebook Sharing Debugger,
  WhatsApp, etc.) porque requiere que el middleware esté desplegado en
  Vercel primero -- pendiente para la próxima sesión confirmar con
  https://developers.facebook.com/tools/debug/ contra una URL `/liga/<slug>`
  real una vez publicado.

---

## 2026-09-23 (parte 5) - Confirmación visual del fix de portal-admin.js

Sin commit de código, solo confirmación. Ni el usuario ni esta sesión tienen
contraseña de un organizador real (`obtenerOrganizadorObjetivo` no tiene
impersonación admin→organizador en el frontend), pero el usuario logró
entrar como Liliana Herrera (`#2`) y confirmó con captura de pantalla en
`https://ltyc.corpsimtelec.com/portal-admin.html`: la tarjeta "Landing
pública de organizador" muestra "Abrir landing" apuntando a
`https://ltyc.corpsimtelec.com/liga/interempresarial` (visible en la barra
de estado del navegador al pasar el mouse) — el fix de `36bfdf0` queda
verificado en producción con una cuenta real, no solo por código.

---

## 2026-09-23 (parte 4) - `construirLandingUrl` en portal-admin.js mostraba el enlace viejo

> Commiteado y pusheado (`36bfdf0`).

Siguiente pendiente de la lista tras el backfill. `portal-admin.html` tiene
una tarjeta "landing pública" (para organizadores con plan pagado) con un
enlace para copiar/abrir su landing y compartirla. `construirLandingUrl()`
en `portal-admin.js` construía siempre `index.html?organizador=ID` — la URL
vieja, previa al feature `/liga/<slug>` del 6-sep. `organizador-portal.js`
("Mi Landing") ya tenía el patrón correcto (`landingUrl()`, slug-first con
fallback), nunca se replicó acá.

### Fix
- `construirLandingUrl(usuarioId)` ahora es async: pide
  `OrganizadorPortalAPI.obtenerContexto()` (mismo endpoint que ya usa "Mi
  Landing"), y si el organizador tiene `landing_slug` arma
  `/liga/<slug>`; si no (cuentas viejas sin backfillear) o si la petición
  falla, cae al enlace legacy `?organizador=ID` (ahora
  `construirLandingUrlLegacy`) — nunca rompe la tarjeta.
- `renderLandingOrganizadorCard()` pasa a async/await para esperar la
  URL antes de pintarla.
- De paso: el listener de `copyBtn` se agregaba sin guardia cada vez que
  la función corría (no causaba bug hoy porque solo se llama una vez desde
  `DOMContentLoaded`, pero quedaba latente) — se agregó
  `copyBtn.dataset.bound` como en el resto del código, y el copiado lee
  `openLink.href` en el momento del click en vez de cerrar sobre la
  variable vieja.

### Verificación
- `node -c frontend/js/portal-admin.js` OK.
- `smokeFrontendRoleGuards.js` 49/49.
- **Sin verificación visual en navegador real** (no hay Puppeteer/Playwright
  en el repo) — pendiente que el usuario confirme en `portal-admin.html`
  con una cuenta de organizador con plan pagado y slug.

---

## 2026-09-23 (parte 3) - Backfill ejecutado en producción (4 organizadores)

> Commiteado y pusheado (`a5652e4`).

El usuario compartió la `DATABASE PUBLIC URL` de Railway (en `.env.local`,
raíz del repo — mezclada con credenciales viejas de Render sin usar; no se
tocó nada de eso). Con eso se corrió el script contra producción.

Dry-run inicial sin filtro: 13 organizadores sin `landing_slug` (incluía
cuentas de prueba). El usuario pidió aplicar **solo** a los usuario_id
`12, 13, 17, 22` — el resto son de pruebas.

### Cambio al script
`backfillLandingSlugs.js` no tenía forma de aplicar a un subconjunto — se
agregó el flag `--ids=12,13,17,22` (filtra sobre la misma lista de
"sin slug", no toca nada fuera de ese conjunto).

### Aplicado en producción
```
DATABASE_URL=<railway> DATABASE_SSL=true node scripts/backfillLandingSlugs.js --ids=12,13,17,22 --apply
```
- `#12 Jose Luis Guachizaca` -> `/liga/jd-cup-torneos-y-competencias`
- `#13 Edwin Guerrero` -> `/liga/liga-orillas-del-zamora`
- `#17 Fernando Maurad` -> `/liga/interecolares-de-padres-de-familia`
- `#22 Robert Ocampo` -> `/liga/torneos-r-0`

### Verificación
Se confirmó en vivo contra `api.ltyc.corpsimtelec.com/.../by-slug/<slug>/landing`:
- `#12`, `#13`, `#17`: responden `ok:true` con los datos del organizador.
- `#22`: responde `403 "La landing pública del organizador está
  suspendida."` (`authController.js` línea ~207: chequea
  `plan_estado === 'activo'`) — **no es un bug del backfill**, el slug
  quedó bien guardado; esa cuenta simplemente tiene el plan no activo. Si
  el usuario reactiva el plan, la landing va a andar sin tocar nada más.

### Pendiente
- Decidir qué hacer con los otros 9 organizadores sin slug que quedaron
  fuera (mayormente de prueba, pero revisar si alguno es cliente real:
  ver lista completa en el mensaje del usuario / re-correr el script sin
  `--ids` para refrescarla).
- `#22 Robert Ocampo`: confirmar con el usuario si esa cuenta debería
  tener el plan activo (es la cuenta `rao.ocampo77@gmail.com`, el email
  del propio usuario del sistema — parece una cuenta personal/de prueba
  también, a confirmar).

---

## 2026-09-23 (parte 2) - Script de backfill de landing_slug

> Commiteado y pusheado (`28c27d6`).

Siguiente pendiente de la lista tras el pull: "backfill de `landing_slug`
en organizadores existentes que no lo tengan seteado" — hasta ahora un
organizador solo obtiene su `landing_slug` (y por lo tanto `/liga/<slug>`)
la primera vez que abre "Mi Landing" y guarda algo (`OrganizadorPortal.
guardarConfig` lo genera on-the-fly). Un organizador que nunca entró al
CMS de su landing no tiene slug ni fila en `organizador_portal_config`.

### `backend/scripts/backfillLandingSlugs.js`
Script nuevo, mismo patrón que `limpiarUsuariosInactivos.js` (dry-run por
defecto, `--apply` para ejecutar). Para cada `usuarios` con `rol='organizador'`
sin `landing_slug` (o sin fila en `organizador_portal_config` siquiera):
genera un slug único reusando `OrganizadorPortal.generarSlugDisponible()`
(mismo algoritmo que usa el guardado normal, con manejo de colisiones y
palabras reservadas) a partir de `organizacion_nombre` o `nombre`, y hace
`UPDATE`/`INSERT` mínimo — **no toca ningún otro campo** de la config de
portal de nadie, ni sobrescribe un slug ya existente.

Probado en dry-run contra la base local (`localhost/gestionDeportiva`):
detectó 8 organizadores sin slug y generó nombres sensatos (ej.
`loja-torneos-competencias`, `chocolatosos`, `liga-independiente`).

**Importante:** la base local está desactualizada respecto a producción
(ej. localmente el usuario #2 "Liliana Herrera" figura sin slug, pero en
producción ya tiene `interempresarial` desde hace días) — el dry-run local
solo sirvió para validar que el script corre sin errores y genera slugs
razonables, **no** refleja qué organizadores de producción realmente
necesitan el backfill. Esta sesión no tiene credenciales de la base de
Railway, así que no se pudo ejecutar contra producción.

### Pendiente para la próxima sesión / para el usuario
1. **Ejecutar contra producción** (con acceso a Railway):
   `railway run node backend/scripts/backfillLandingSlugs.js` (dry-run,
   revisar la lista) y luego `... --apply` si se ve bien. Alternativa:
   correrlo localmente apuntando `DB_*`/`DATABASE_URL` del `.env` a la base
   de Railway.
2. Confirmar que cada organizador backfilleado puede abrir su
   `/liga/<slug>` nuevo.
3. Seguir con el resto de `project_pending.md`: preview Open Graph,
   `construirLandingUrl` en `portal-admin.js`, QA visual de los otros 4
   temas de landing.

---

## 2026-09-23 - Pull, limpieza de backups y QA visual confirmado por el usuario

Sin commit de código (solo housekeeping + confirmación).

### Sincronización
El working tree tenía cambios locales sin commitear (otra sesión/dispositivo
ya los había implementado y pusheado como `c2e7506`..`ab5c577`). Se comparó
archivo por archivo (`git stash push -u` → `git pull` → diff stash vs HEAD):
todo el contenido trackeado del stash era una versión **anterior/superada**
del mismo trabajo (ej. el diseño de avatares con overlap que `86568c5`
reemplazó por el de gap+flex-column) — se dropeó. Solo se rescataron del
stash las 3 imágenes backup sin trackear (`square12.png`, `wide-23.png`,
`wide12.png`) antes de dropear, para no perderlas sin confirmar con el
usuario si aún servían.

### QA visual confirmado por el usuario (primera vez desde el 19-sep)
Pendientes de las últimas 3 sesiones, todos confirmados en producción:
- Botón Iniciar sesión/Registrarse en el header de la landing del organizador: OK.
- Slider promo de 5 imágenes: funcionando.
- `/liga/<slug>` abre bien la landing del organizador.
- Avatares "Bienvenida a equipos" y tarjetas de equipo (auto-fit de nombres): se visualizan bien.

### Limpieza
Las 3 imágenes backup sin trackear se borraron del disco a pedido del
usuario (ya no servían, eran versiones previas de los banners reemplazados
el 19-sep).

### Pendientes para la próxima sesión
Ver `project_pending.md` en memoria (creado hoy, consolidando lo que las
últimas 3 bitácoras citaban sin que el archivo existiera). Quedan sin
confirmar: backfill de `landing_slug` en el resto de organizadores, preview
de Open Graph de la landing, QA visual de los otros 4 temas predefinidos
(solo se probó el de interempresarial), y los pendientes de más largo plazo
(facturación Fase 2/3, titularidad/suplencia, Fase B de pagos, TURN server).

---

## 2026-09-25 - Edición de grupos post-sorteo (pedido de Liliana Herrera)

> Commiteado y pusheado (`c94a61f`).

Pull previo: fast-forward `ab5c577..76db8f2` resuelto con el mismo patrón de
`git stash push -u` → pull → `git stash pop` → verificar identidad de los
archivos sin trackear (`backfillLandingSlugs.js`, migraciones 070/071,
`frontend/middleware.js`) antes de `git stash drop` — igual que sesiones
previas, el working tree local ya coincidía con lo pusheado por otra sesión.

**Pedido real de la organizadora de LT&C** (Liliana Herrera): después de
correr el sorteo de una categoría, se integraron equipos nuevos. Hacía falta
poder (1) crear un grupo adicional sin perder los ya sorteados y (2) mover
equipos entre los grupos existentes. Antes la única opción en `sorteo.html`
era "Reiniciar Sorteo", que **borra todos los grupos y asignaciones** — o el
modo "Manual directo", que solo sirve para equipos aún pendientes (no
permite tocar uno ya asignado a un grupo).

### Backend (`Grupo.js` / `grupoController.js` / `grupoRoutes.js`)
- `Grupo.agregarGrupoAEvento(evento_id, nombre?)` — agrega un grupo más
  usando la siguiente letra libre (A..J), sin tocar los grupos existentes.
  `POST /grupos/evento/:evento_id/agregar`.
- `Grupo.moverEquipoAGrupo(grupo_destino_id, equipo_id)` — mueve un equipo
  que ya está en OTRO grupo del mismo evento en un solo paso transaccional
  (antes `asignarEquipo()` rechazaba con "el equipo ya está asignado a Grupo
  X" porque solo esperaba equipos pendientes). `POST /grupos/:grupo_id/mover-equipo`.
- `assertSorteoEditable` se generalizó en `_assertSinPartidosNiEliminatorias()`;
  nuevo `assertGruposEditables()` con el mismo chequeo (bloquea si la
  categoría ya tiene partidos o eliminatorias generadas) — antes solo lo
  usaba `eliminar()` (borrar un grupo completo); ahora también protege
  `asignarEquipo`/`removerEquipo`/`agregarGrupoAEvento`, para que el fixture
  nunca quede desincronizado de los grupos reales sin avisar. Mensaje de
  error indica el camino correcto: borrar el fixture desde Partidos, editar
  grupos, volver a generarlo.
- `statusForGrupo` ampliado con los nuevos mensajes de validación (antes
  cualquiera no listado cae en 500 en vez de 400).

### Frontend (`sorteo.html` / `sorteo.js` / `style.css`)
- Botón **"Agregar grupo"** junto a "Grupos del Sorteo" (prompt de nombre
  opcional vía `mostrarPrompt`), visible en cuanto ya existen grupos.
- Cada equipo ya asignado a un grupo suma un `<select>` **"Mover a
  otro grupo"** (oculto si solo hay 1 grupo) y un botón **"✕ Quitar"** que lo
  regresa a pendientes.
- Cada equipo **pendiente** suma un `<select>` **"Asignar a..."** siempre
  visible una vez que existen grupos — ya no depende de cambiar "Sistema de
  Sorteo" a "Manual directo"; cubre exactamente el caso de equipos que se
  integraron después del sorteo.
- Texto de ayuda contextual que aparece junto al panel de grupos explicando
  las 3 acciones nuevas.

### Verificación
- `node -c` en los 4 archivos JS tocados (backend y frontend) OK.
- Balance de llaves `{`/`}` de `style.css` OK (1754/1754).
- **Confirmado funcional por el usuario en producción/uso real, mismo día**:
  tanto agregar un grupo nuevo como mover/reasignar equipos entre los grupos
  ya sorteados funcionaron correctamente.

### Pendientes para la próxima sesión
1. Confirmar que `gruposgen.html` (el póster/export) refleja los cambios de
   grupos al recargar (no se verificó puntualmente ese paso).
2. Si Liliana necesita editar grupos en una categoría donde YA se generó el
   fixture, el guard nuevo (`assertGruposEditables`) lo bloqueará a propósito
   — confirmar que el mensaje (Partidos → Eliminar Fixture → editar grupos →
   volver a generar fixture) se entiende bien si llega a darse ese caso.
3. Pendientes heredados sin tocar hoy — ver `project_pending.md`.

---

## 2026-09-22 (parte 2) - Fix real del auto-fit, todos los avatares y login/registro en landing

> Commiteado y pusheado (`8551c64`).

El usuario mandó una segunda captura contra el fix de `86568c5`: seguía
mostrando "+9" en vez de los 19 equipos, y los nombres se veían **peor** que
antes — partidos a mitad de palabra ("CAFRILOSA" → "CAFRILO"/"SA",
"CONDIMENSA" → "CONDIM"/"ENSA", "NUTRIFARM" → "NUTRIFA"/"RM", etc.) con un
`font-size` inconsistente (unos muy grandes, otros muy chicos).

### Causa raíz del auto-fit
El `overflow-wrap: anywhere; word-break: break-word;` que se agregó en el CSS
base de `.ltc-team-chip-name` en `86568c5` hacía que el algoritmo
`ajustarNombreEquipoFit()` (que solo verificaba "¿entra en 2 líneas?")
se conformara con la **primera** partición a mitad de palabra que lograba
2 líneas, en vez de seguir achicando el font-size hasta que la palabra
completa entrara en una sola línea. Resultado: texto grande y cortado feo.

### Fix
- `ajustarNombreEquipoFit()` reescrito en 3 pasos, en orden de preferencia:
  1. **1 sola línea sin partir palabras** (mide con `white-space:nowrap`,
     baja el font-size hasta que `scrollWidth <= clientWidth`). Nombres
     cortos quedan grandes, nombres largos de una sola palabra quedan
     chicos pero **enteros y en una línea**.
  2. Si ni al tamaño mínimo entra en 1 línea, se permite **2 líneas
     partiendo solo en espacios** (word-break normal) — para nombres de
     varias palabras largos ("DISTRIBUIDORA ROMERO RODAS").
  3. Único último recurso: una sola palabra tan larga que ni al mínimo
     entra en 2 líneas sin cortarse — recién ahí se habilita partirla.
  - Rango de tamaño ajustado a `0.58rem`–`0.92rem` (antes `0.66`–`0.98`).
- Se quita el `overflow-wrap`/`word-break` forzado del CSS base de
  `.ltc-team-chip-name` — ahora el JS lo controla como último recurso, no
  como comportamiento por defecto.
- **Avatares "Bienvenida a equipos"**: se elimina el corte `MAX_AVATARES=10`
  + badge `+N` — ahora se muestran **todos** los equipos inscritos (la fila
  ya envuelve en varias líneas con `flex-wrap`, no había necesidad real de
  ocultar ninguno; el "+9" solo escondía información).

### Login/Registro en landing de organizador (pedido nuevo, mismo turno)
El usuario recordó que la landing de cliente (`/liga/<slug>`, la misma de
las capturas) debe mostrar los botones **Registrarse** / **Iniciar sesión**
igual que la portada de LT&C. `aplicarModoLandingOrganizador()` los ocultaba
a propósito (`#ltc-nav-register`, `#ltc-nav-login`, `#ltc-head-register`,
`#ltc-head-login` → `display:none`) como parte del "de-brandeo" de la
landing. Se quita ese bloque — quedan visibles en el header (desktop y menú
hamburguesa mobile) en todas las landings de organizador.

### Verificación
- `node -c frontend/js/portal.js` OK.
- **Sin verificación visual en navegador real** (mismo motivo que en la
  parte 1: sin Puppeteer/Playwright en el repo, sin skill `/run` disponible).

### Pendientes para la próxima sesión
1. **Verificación visual real** contra el torneo de las capturas: los 19
   avatares deben verse todos (sin "+N"), los nombres de equipo sin cortes
   de palabra, y los botones Registrarse/Iniciar sesión visibles en el
   header de la landing (desktop y mobile).
2. Confirmar que el hero secundario "Iniciar sesión" (`.ltc-home-only`,
   dentro del hero) sigue oculto en landing a propósito (no se tocó) — si el
   usuario también lo quiere visible ahí, es un cambio de una línea en CSS.
3. Pendientes heredados sin tocar hoy — ver `project_pending.md`.

---

## 2026-09-22 - Avatares de equipos y auto-fit de nombres en "Bienvenida a equipos"

> Commiteado y pusheado (`86568c5`).

Pull previo: `Already up to date` (nada nuevo desde `1608dc3`).

Reporte visual del usuario (captura de la sección "BIENVENIDA A EQUIPOS" +
grilla de equipos inscritos de un torneo real, 19 equipos): los avatares
circulares de la tarjeta de bienvenida se veían apretados/superpuestos en una
esquina dejando mucho espacio vacío en el resto de la tarjeta, y los nombres
de equipo en las tarjetas de abajo (`.ltc-team-chip-card`) se veían
inconsistentes — nombres largos ("CORPORACIÓN PROAUTO(MIRA...",
"DISTRIBUIDORA ROMERO RODAS") ocupaban 2-3 líneas desparejas contra nombres
cortos en una sola línea, todos al mismo `font-size` fijo.

### Avatares — `.ltc-team-welcome-preview` / `.ltc-team-preview-avatar`
- Se quita el overlap (`margin-left: -0.6rem` apilando "monedas") → ahora
  `gap` entre círculos, tamaño 42px→46px.
- `.ltc-team-welcome-copy` pasa a `display:flex; flex-direction:column` y la
  fila de avatares usa `margin-top:auto`: aprovecha el alto completo que ya
  le da el `align-items:stretch` del grid padre (la copy card se estira a la
  altura de la imagen de al lado) en vez de quedar pegada justo debajo de la
  descripción con un vacío grande abajo.

### Nombres de equipo — auto-fit por tarjeta (`portal.js`)
Nueva función `ajustarNombreEquipoFit(el)`: por cada `.ltc-team-chip-name`
arranca en `0.98rem` (nombres cortos se ven más grandes que antes) y baja de
a `0.02rem` hasta que el texto entra en **2 líneas** (piso `0.66rem`) —
**sin** truncar ni usar elipsis, el nombre completo siempre queda visible,
solo cambia de tamaño. Se ejecuta:
- Al abrir el acordeón de un campeonato (`initTeamGroupToggles`) — el grid
  está `hidden` (display:none) hasta ese momento, así que medir antes daría
  `scrollHeight = 0` siempre.
- En `resize` (debounced 200ms) sobre las grillas actualmente visibles, para
  recalcular si cambia el ancho de columna entre breakpoints.
- `.ltc-team-chip-name` suma `overflow-wrap:anywhere; word-break:break-word`
  para que tokens largos sin espacios (ej. `"PROAUTO(MIRASOL)"`) puedan
  partirse en vez de desbordar la tarjeta.

### Verificación
- `node -c frontend/js/portal.js` OK.
- Conteo de llaves `{`/`}` de `portal.css` balanceado (934/934).
- **Sin verificación visual en navegador real** (no hay Puppeteer/Playwright
  en el repo ni skill `/run` disponible en esta sesión) — pendiente confirmar
  con el usuario contra un torneo real con muchos equipos y nombres largos.

### Pendientes para la próxima sesión
1. **Verificación visual real** de ambos cambios contra el torneo de la
   captura (19 equipos, nombres largos) — desktop y mobile.
2. Si algún nombre extremo sigue viéndose apretado en el piso de `0.66rem`,
   evaluar bajar el piso o permitir 3 líneas como último recurso.
3. Pendientes heredados de sesiones previas sin tocar hoy — ver
   `project_pending.md` (verificación `/liga/<slug>` en producción, uploader
   real para galería/noticias/CMS propuesto el 19-sep, Fase B de pagos, etc.).

---

## 2026-09-19 - Pull con stash y slides publicitarios Liga Interempresarial (5 banners)

> Commiteado y pusheado (`c2e7506`).

### Pull con conflicto resuelto por stash
El working tree tenía cambios locales sin commitear en 21 archivos (backend
auth/organizadorPortal/planLimits/auditoria, frontend admin/facturación/planes/
portal/torneos/usuarios, etc.) que chocaban con `git pull`. Se confirmó que
esos cambios eran **idénticos** a los ya publicados en remoto por otra sesión/
dispositivo (commits hasta `c12889c`, incluye `limpiarUsuariosInactivos.js` +
`limpiezaUsuariosInactivos.js`): `git stash push -u` → `git pull` (fast-forward
limpio `14a9940..c12889c`) → `git stash pop`. Tras el pop solo sobrevivieron
diferencias en `frontend/assets/ltc/home/slider/` (las imágenes no viajan en el
diff de texto). Se verificó con `git show stash@{0}^3:<archivo>` que los 2
scripts nuevos del stash eran byte-a-byte idénticos a los ya traídos por el
pull antes de `git stash drop`.

### Slides publicitarios Liga Interempresarial (`c2e7506`)
El usuario ya había copiado banners nuevos en
`frontend/assets/ltc/home/slider/` (borró `liga-interempresarial-square.png` y
`liga-interempresarial-wide-2.png`, sobrescribió `liga-interempresarial-wide.png`,
agregó `wide2.png`, `wide3.png`, `square.jpg`, `square2.jpg`) pero
`index.html` seguía apuntando a los nombres viejos ya borrados → banners rotos
en el carrusel promo de la home.
- `index.html` (`.ltc-home-promo-slider`, línea ~224): ahora usa los 5 slides
  nuevos con alt text descriptivo (premios y distinciones, transmisión en vivo,
  inscripciones abiertas, 1ra edición ×2).
- `portal.css` (`.ltc-home-promo-slider img`): estaba hardcodeado para 3
  slides (`animation: ltcHomePromoFade 18s`, delays 6s/12s por `nth-child`).
  Se amplió a **30s** con delays **0/6/12/18/24s** (`nth-child(4)`,
  `nth-child(5)` nuevos) para que las 5 imágenes hagan crossfade sin cortes.
- Quedaron en disco **sin trackear** (backups del propio usuario, no
  referenciados por ningún código, no se subieron a git para no abultar el
  repo ~2MB c/u): `liga-interempresarial-square12.png`,
  `liga-interempresarial-wide-23.png`, `liga-interempresarial-wide12.png`
  (versiones anteriores de los banners reemplazados).

### Verificación
- Server estático local: las 5 rutas nuevas de imagen responden 200 OK.
- `git diff` de `index.html` + `portal.css` revisado línea por línea antes del commit.
- **Sin verificación visual en navegador real** (crossfade de 5 slides, mobile/desktop).

### Nota colateral
Para cerrar el server de prueba se usó `taskkill /IM node.exe /F`, que mata
**todos** los procesos `node.exe` de la máquina, no solo el de prueba. Si había
un backend local (`node server.js`) u otro proceso node corriendo, quedó
terminado y hay que reiniciarlo manualmente.

### Pendientes para la próxima sesión
1. **Verificación visual del slider** (5 slides, `index.html` sección hero
   promo): que roten en crossfade sin salto ni "flash" en blanco, que el
   `object-fit: contain` no corte texto en los banners `wide` (1920×~810) ni en
   los `square` (más angostos) — probar en desktop y ≤480px.
2. **Confirmar en Vercel** que el redeploy tomó las imágenes nuevas (cache de
   CDN de imágenes; forzar hard-refresh o purge si siguen viéndose las viejas).
3. **Decidir destino de los 3 backups sueltos** en
   `frontend/assets/ltc/home/slider/` (`square12.png`, `wide-23.png`,
   `wide12.png`, sin trackear) — borrarlos del disco si ya no sirven, o
   moverlos fuera del repo de assets servidos.
4. Si el usuario tenía el backend local corriendo, **reiniciarlo** (lo mató el
   `taskkill /IM node.exe /F` de esta sesión).
5. **Pendientes heredados de sesiones previas** (ver `project_pending.md` en
   memoria y sección `2026-09-07` más abajo — no se tocaron en esta sesión):
   confirmar en producción `/liga/<slug>` por cliente + backfill de
   `landing_slug`, QA visual de los 5 temas a 390px/desktop, preview OG,
   `construirLandingUrl` en `portal-admin.js`, Fase B de activación automática
   por pago (PayPhone/PayPal, bloqueada por credenciales).

---

## 2026-09-10 - Tarjetas de portada, logo de clientes, CTA hero y enlace CorpSimtelec

> Commiteado y pusheado (`620df8d`, `8027691`).

- **Tarjetas de torneo en la portada** (`620df8d`): se veían distintas a las de
  `torneos.html` (que ya están bien). Causa: reglas antiguas
  `body.ltc-landing:not(.ltc-torneos-page) #portal-lista-campeonatos ...` (grid
  de 3 col, media de alto fijo, padding/tipografías propias) que ganaban por
  especificidad sobre `.ltc-card-grid-v2`. **Se eliminaron** → portada y landing
  usan el mismo modelo que `torneos.html`.
- **Título del hero** (`620df8d`): `.ltc-home-hero h1` pasa de `#ffe06a` (dorado)
  a `var(--ltc-home-lime)` (verde de marca; contrasta bien sobre el hero oscuro).
- **CTA "Empieza gratis"** (`8027691`): el HTML ya decía "Empieza gratis" pero el
  CMS global (`portal_contenido`) tenía `hero_cta_label='Entra'` /
  `hero_chip='EMPIEZA UNA DEMO'` por defecto y **sobreescribía** el texto. Nuevos
  defaults + **migración suave** que actualiza la fila solo si nunca se
  personalizó (`PortalContenido.asegurarEsquema`).
- **Logo de "Nuestros clientes"** (`8027691`): no se veía porque
  `cargarClientesPortal` usaba `org.logo` crudo (p. ej. `/uploads/...` → 404 en
  Vercel). Ahora usa `normalizarMediaPortal()` (igual que las tarjetas de torneo)
  + fallback a avatar si la imagen falla.
- **"Desarrollado por CorpSimtelec"** (`8027691`): enlace a
  `https://corpsimtelec.com` en `index.html`; se normaliza `www.corpsimtelec.com`
  → `corpsimtelec.com` en planes/portal/torneos.

### Pendiente
- Verificación visual: portada (tarjetas iguales a torneos, hero verde, CTA
  "Empieza gratis", clientes con logo, footer con enlace).
- Redeploy Railway para la migración de `portal_contenido` (chip/CTA).
- Si se prefiere el título del hero en **blanco** en vez de verde, es un cambio
  de una línea en `.ltc-home-hero h1`.

---

## 2026-09-09 - planes.html 4x4, facturación 404, cascada de usuarios y limpieza de cuentas inactivas

> Todo commiteado y pusheado a `origin/main` (`6468705`, `cb26595`, `b96cb8e`, `589dd5c`).

### Facturación 404 (`6468705`)
`facturacion.html` tiene su propio `apiFetch` inline que: (1) llamaba rutas
relativas `/api/...` — **404 en el frontend de Vercel** (no tiene backend);
(2) leía el token de `localStorage["token"]` (clave inexistente → 401). Ahora
usa `window.resolveBackendBaseUrl()` + `window.Auth.getToken()` /
`"sgd_auth_token"`, igual que el resto de la app.

### planes.html + admin + footer (`cb26595`)
- `planes.html`: se reemplazan las 3 familias (mensual/campeonato/anual, 9
  tarjetas) por **4 planes** Pequeño/Intermedio/Grande/Profesional con selector
  de periodo (Mensual/Trimestral/Semestral/Anual). Reutiliza `public-pricing.js`
  (`applyTarjetaPricing`) para el precio en vivo. Botones →
  `register.html?plan=base|competencia|premium`. Se quita el submenú de familias.
- Panel admin (`dashboard-admin.js`): la pestaña **Planes** ya solo muestra la
  **matriz 4x4**; se quitó el `<details>` "comparador detallado". El plan Free
  queda como nota informativa.
- `public-pricing.js`: el sufijo del precio se emite como `<span>` (compatible
  con index.html y planes.html) + regla CSS `.ltc-home-plan-price span`.
- **Footer**: el logo recibe más ancho (`width: clamp(150px,24vw,250px)`,
  `max-height: 2.6rem`, `object-fit: contain`) **sin crecer la altura** del footer.

### Usuarios — cascada Organización → Campeonato → Equipo (`b96cb8e`)
En el formulario admin, al crear/editar un técnico/dirigente/jugador (incluidos
los **sin organización**) ahora se elige: organización → campeonato al que
pertenece/participa → equipo. Filtra client-side con `/campeonatos`
(`creador_usuario_id`) y `/equipos` (`campeonato_id`); al editar se precarga
desde `equipos_detalle` del usuario. El organizador sigue acotado a sus equipos.

### Usuarios — bloqueo/eliminación de cuentas inactivas (`589dd5c`)
- Nueva columna `usuarios.ultimo_acceso_at` (init con `created_at`/`updated_at`,
  se actualiza en cada login → `UsuarioAuth.registrarAcceso`).
- `services/limpiezaUsuariosInactivos.js`:
  · organizador con **0 campeonatos**, o téc/dir/jug con **0 equipos**,
  · inactivos > `LIMPIEZA_DIAS_BLOQUEO` (30) → `activo = false`,
  · desactivados e inactivos > `LIMPIEZA_DIAS_ELIMINACION` (60) → `DELETE`
    (con re-verificación de que sigan sin vínculo).
  · Nunca toca administrador/operador/operador_sistema ni cuentas con datos.
  · Audita cada acción (`bloqueo_cuenta_inactiva` / `eliminacion_cuenta_inactiva`).
- **Runner diario** en `server.js`: DRY-RUN por defecto; **solo aplica si
  `LIMPIEZA_USUARIOS_INACTIVOS=on`**. Script manual:
  `node backend/scripts/limpiarUsuariosInactivos.js [--apply]`.
- Dry-run real actual: a bloquear 5 (organizadores sin campeonatos Ivan Itas /
  Robert Ocampo id24, y dir/téc huérfanos 18/21/23), a eliminar 0.

### Verificación
- `node -c` de todos los archivos tocados. Llaves CSS OK. `<section>`/`<div>`
  balanceados. Smoke role-guards 49/49.
- `/api/auth/planes/precios` sirve 26 entradas (16 `tarjeta_*` con `grupo_plan`).
- `applyTarjetaPricing` (eval): mensual `$4,70 /mes` … anual `$56,40 /año`.
- Matriz admin (eval): 4 filas × 4 periodos, 16 inputs `step 0.01`.
- `limpiarUsuariosInactivos.js` dry-run corre OK contra la BD real.
- **Sin verificación visual en navegador** (límite de imágenes).

### Pendientes para mañana
1. **Verificación visual**: footer (logo), `planes.html` (4 planes + tabs de
   periodo), admin → Planes (matriz), `facturacion.html` (que ya no dé 404 en
   Vercel), `usuarios.html` (cascada Org→Campeonato→Equipo al editar un huérfano).
2. **Activar la limpieza** solo tras revisar el dry-run: setear
   `LIMPIEZA_USUARIOS_INACTIVOS=on` en Railway (ojo: hoy TODAS las cuentas sin
   login reciente caen en la ventana de 30d porque `ultimo_acceso_at` arranca en
   `created_at`; el tracking real empieza desde el primer login tras el deploy).
   Ajustar `LIMPIEZA_DIAS_BLOQUEO` / `LIMPIEZA_DIAS_ELIMINACION` si se quiere.
3. **Redeploy backend Railway** (columna `ultimo_acceso_at`, catálogo de planes,
   `registrarAcceso`) + confirmar Vercel.
4. Cargar los **precios reales** de la matriz 4x4.
5. Pendientes previos: mapeo plan→límites (Profesional=premium hoy); optimizar
   hero slider (~16 MB PNG → webp); limpiar stashes viejos.

---

## 2026-09-08 - Tarjetas de torneo modelo paginaLTC, footer y planes de pago 4x4

> Todo commiteado y pusheado a `origin/main` (`d9ac5d1`, `fb21336`).

### Tarjetas de torneo (`d9ac5d1`)
- `renderCardTorneoPrincipal` (portal.js) replica el modelo de `../paginaLTC`:
  badge de estado **superpuesto sobre la imagen**, pastilla de deporte, fecha en
  **formato largo** con icono, chips de categoria (N equipos / "Por confirmar"),
  boton "Ver torneo" con icono. Aplica en portada, `torneos.html` y landing
  `/liga/<slug>` (todos usan `.ltc-card-grid-v2`).
- CSS `.ltc-card-grid-v2` reescrito para igualar paginaLTC; usa tokens
  `--ltc-home-*` -> en la landing del organizador las tarjetas recoloran segun
  su tema (`body.ltc-org-theme`). Estados: en_curso=acento, inscripcion=azul,
  finalizado=gris, borrador=ambar.
- Helpers nuevos portal.js: `formatearFechaLargaPortal`, `rangoFechaLargoPortal`,
  `etiquetaDeportePortal`. `renderMetaCardPortal` ya no se usa en la card.
- Footer: logo mas pequeno (`height: 2rem`, `max-width: 50%`, `object-fit: contain`).
- Hero CTA: "Empieza una demo" -> **"Empieza gratis"** + `register.html?plan=free`.

### Planes de pago 4x4 (`fb21336`)
Modelo nuevo: **4 planes** (Pequeño / Intermedio / Grande / Profesional) x
**4 periodos** (Mensual / Trimestral / Semestral / Anual) = 16 precios. Free sin cambios.
- Backend `planLimits.js`: `PLANES_PAGO_TARJETAS` + 16 entradas
  `tarjeta_<plan>_<periodo>` en `CATALOGO_PRECIOS_PUBLICOS` (familia `"tarjeta"`).
  Se siembran/editan por el flujo existente (`configuracion_sistema` +
  `actualizarPrecioPlan`), **sin migracion ni rutas nuevas**.
  Defaults: Pequeño 4.70/14.10/28.20/56.40 · Intermedio 6/18/36/72 ·
  Grande 7.50/22.50/45/90 · Profesional 10.30/30.90/61.80/123.60 (USD).
- Backend `authController.js`: `mapearPlanCatalogo()` compartido; propaga
  `grupo_plan`, `periodo`, `orden` a `/auth/planes/precios` y `/auth/admin/planes/precios`.
- Admin `dashboard-admin.js` + `admin.html`: pestaña **Planes** ahora muestra una
  **matriz 4x4 editable** (fila = plan, columna = periodo), `step 0.01`. Las
  familias del comparador detallado (`planes.html`) quedan en un `<details>`.
  **Bug corregido**: `guardarPrecios` leia de `#dash-admin-precios-inputs` (id
  inexistente); ahora lee de `#dash-admin-precios-wrap` -> "Guardar precios" funciona.
- Portada `index.html` + `public-pricing.js`: tarjetas `#precios` -> Pequeño /
  Intermedio / Grande / Profesional con `data-price-plan`; las pestañas
  Mensual/Trimestral/Semestral/Anual ahora **cambian el precio en vivo**
  (`applyTarjetaPricing` + `bindBillingTabs`). Botones "Suscribirse al plan" ->
  `register.html?plan=base|competencia|premium`.

### Verificacion
- `node -c` de planLimits.js, authController.js, portal.js, public-pricing.js,
  dashboard-admin.js. Llaves CSS OK. Smoke role-guards 49/49.
- `/api/auth/planes/precios` sirve las 16 entradas `tarjeta_*` con `grupo_plan`/`periodo`.
- Eval de `applyTarjetaPricing`: mensual -> `$4,70 /mes` ... anual -> `$56,40 /año` (per plan).
- Eval de `renderPreciosPlanes`: matriz 4 filas x (Plan + 4 periodos), 16 inputs, `step 0.01`.
- Eval de `renderCardTorneoPrincipal`: badge en media, "Fútbol 7", fecha larga, boton OK.
- **Sin verificacion visual en navegador** (limite de imagenes de la sesion).

### Pendientes para seguir manana
1. **Verificacion visual** en navegador real: portada (#precios con tabs de periodo,
   tarjetas de torneo), `torneos.html`, landing `/liga/raotorneos` (tarjetas con tema),
   footer, y **panel admin -> pestaña Planes** (matriz 4x4, guardar y ver que la
   portada toma los valores).
2. Definir con el cliente los **precios reales** de los 16 valores (los defaults
   son de referencia).
3. `planes.html` (comparador detallado) sigue con el modelo viejo de familias
   (mensual/campeonato/anual). Decidir si se migra al modelo de 4 planes o se retira.
4. Revisar el **mapeo plan -> limites de registro**: hoy Pequeño/Intermedio/Grande/
   Profesional -> base/competencia/premium/premium. Si Profesional debe ser un
   tier propio (ilimitado), crear el plan en `PLANES` y ajustar `register.html`.
5. Redeploy backend en Railway (para `mapearPlanCatalogo` + catalogo nuevo) y
   confirmar que Vercel tomo el frontend.
6. Pendientes previos aun vigentes: redeploy para jerarquia de Usuarios y
   `color_tema="personalizado"`; optimizar hero slider (~16 MB PNG -> webp);
   limpiar stashes viejos; `#ltc-feature-cards` del CRM global sin render en la portada.

---

## 2026-09-07 - Portada LT&C, landing de cliente, panel Usuarios jerarquico y tema personalizado

> Sesion de trabajo asistida (Claude Code). **Todo commiteado y pusheado a
> `origin/main`** (`bbf242a..1704c86`, 4 commits). Al final hay bloque
> **Pendientes para seguir manana**.

### 1. Adopcion del diseno de `paginaLTC` en la portada (`frontend/index.html`)
- Portada reconstruida con la referencia visual de `../paginaLTC`: hero con slider,
  franja de metricas en vivo, showcase de torneos, bienvenida a equipos, clientes,
  streaming, galeria, marquee de auspiciantes, planes, app movil y contacto WhatsApp.
- Assets copiados a `frontend/assets/ltc/home/` (slider, sponsors) con rutas locales
  relativas (funciona en localhost y prod).
- `frontend/css/portal.css`: capa nueva encapsulada `body.ltc-home-page` / `.ltc-home-*`.
- `frontend/js/portal.js`:
  - `actualizarResumenHomeLanding()` alimenta la franja de metricas desde los
    campeonatos publicos reales.
  - El slider del hero se conecta a `portalConfig.hero_image_url` del organizador.
- `frontend/auspiciantes.html`: cards duplicadas en el marquee para loop sin huecos.

### 2. Landing de cliente vs portada LT&C (mismo `index.html`)
- Convencion: toda seccion que sea marketing propio de la plataforma LT&C lleva
  la clase **`ltc-home-only`**.
- En modo landing (`/liga/<slug>` o `?organizador=ID`) `portal.js` agrega
  **`body.ltc-landing-mode`** (sincrono en `DOMContentLoaded` + dentro de
  `aplicarModoLandingOrganizador`); `portal.css` las oculta con
  `body.ltc-landing-mode .ltc-home-only { display:none !important }`.
- De-brandeo por JS en landing: `#ltc-about-eyebrow`, footer
  (`#ltc-footer-logo/copy/facebook/instagram/whatsapp`).
- Hero slider en landing: solo la 1ra imagen, sin animacion.

### 3. Botones del header publico
- `.ltc-head-btn` (`css/portal.css`): `display:inline-flex` + `align-items/justify-content:center`
  + `gap` + `line-height:1` para centrar icono y texto (antes quedaban pegados arriba).

### 4. Tarjetas de torneos unificadas (`torneos.html` = portada)
- Clase compartida **`.ltc-card-grid-v2`** en `#portal-lista-campeonatos` (index)
  y `#torneos-grid` (torneos). Los selectores de card del home en `portal.css`
  pasaron de `body.ltc-home-page #portal-lista-campeonatos` a `.ltc-card-grid-v2`.
- Tokens `--ltc-home-*` redeclarados dentro de `.ltc-card-grid-v2` para paginas
  que no son `body.ltc-home-page`.
- `torneos.html` `renderGrid()` ahora reutiliza `renderCardTorneoPrincipal()` de
  `portal.js` (mismo markup, badge, chips, boton "Ver torneo").
- `renderCardTorneoPrincipal`: `onerror` de la imagen con placeholder por estado.

### 5. Panel de administracion: logo, menu de usuario, icono del sidebar
- `frontend/js/core.js` `inyectarLogoSidebar()`: reemplaza el `⚽ LT&C` hardcodeado
  en `.sidebar-header` (~27 paginas) por `<img assets/ltc/Icono.png>` + texto "LT&C" en lima.
- `inyectarUsuarioTopbar` reescrito: el chip de usuario es un **disparador**;
  "Cambiar clave" y "Salir" viven en un **menu desplegable** (`.top-user-menu`)
  que abre al hacer clic y cierra con clic-fuera / `Esc`.
- `#nav-toggle` en layout con sidebar: muestra el **icono LT&C** cuando esta
  contraido y una "X" cuando esta abierto (clase `.nav-toggle-brandable` / `.is-open`).
- CSS nuevo en `css/style.css`: `.top-user-trigger`, `.top-user-menu`,
  `.sidebar-header-brand`, `.nav-toggle-brandable`.

### 6. Acceso al sistema: imagenes de marca reales
- `docs/imagenes/imagenLtyc (4).jpeg` -> `frontend/assets/ltc/marca-panel-oscuro.jpeg` (login).
- `docs/imagenes/imagenLtyc (6).jpeg` -> `frontend/assets/ltc/marca-panel-lima.jpeg` (register).
- `login.html` / `register.html`: `.auth-shape img` usa esas imagenes en vez de `bannerLTC.jpg`.
- `css/auth.css`: `.auth-shape` con fondo de respaldo, `scale(1.12)` -> `1.06`.

### 7. Panel Usuarios: jerarquia Organizador -> Campeonato -> sub-usuarios
- **Backend** `controllers/authController.js`: `adjuntarContextoJerarquiaUsuarios()`
  (solo rama admin de `listarUsuarios`). Cadena de datos:
  `usuario_equipos -> equipos.campeonato_id -> campeonatos.creador_usuario_id -> usuario organizador`.
  Agrega a cada usuario: `equipos_detalle[]`, `campeonatos[]`, `organizadores[]`,
  `organizador_id`; para organizadores `campeonatos_propios[]`. Campos previos intactos.
- **Frontend** `js/usuarios.js` `renderUsuarios()` rehecho en 3 grupos:
  1. **Plataforma LT&C** (administrador / operador / operador_sistema).
  2. **Organizadores** — card `<details>` por organizador con sus campeonatos y,
     bajo cada uno, la tabla de dirigentes/tecnicos/jugadores.
  3. **Sin organizador asignado** — sub-usuarios sin equipo o cuyo equipo no esta
     ligado a un campeonato con organizador.
  Fallback `renderUsuariosPlano()` si el backend no envia la jerarquia.
- CSS `.usuarios-tree` / `.usuarios-org-card` / `.badge-rol` en `css/style.css`.
- Validado contra BD real: los dirigentes 14/15/16 caen bajo "JD CUP Torneos y
  Competencias" -> "Copa Velocity Master"; 18/21/23 quedan en "Sin organizador".

### 8. Fixes de la landing del cliente (`/liga/<slug>`)
Diagnosticado con la landing real de "Torneos R@0" (`/liga/raotorneos`, org id 22,
plan `competencia`, 1 campeonato "Otono 2026" en estado `inscripcion`, tema `verde`).
- **No mostraba la card del campeonato**: `portalCargarCampeonatos()` trataba la
  landing como portada (`esPortadaInicio`) y filtraba a `en_curso`. Ahora
  `esPortadaInicio` excluye `body.ltc-landing-mode` -> la landing lista TODOS los
  torneos visibles del organizador (en_curso + inscripcion + finalizado). El boton
  "Ver todos" queda oculto en la landing.
- **"Sobre nosotros" (paso 4 del CRM) no aparecia**: `#nosotros` estaba anidado en
  `#galeria`, que `aplicarModoLandingOrganizador` oculta cuando el organizador no
  tiene fotos. Movido a su propia `<section class="ltc-home-about-section">`.
- **"Bienvenida a equipos" (paso 3) no aparecia**: `renderSeccionEquiposLanding` la
  ocultaba sin equipos inscritos. Ahora se muestra si el organizador configuro el
  titulo; placeholder mientras no haya equipos.
- **Los temas de color no funcionaban**: el CSS `body.ltc-org-theme` apuntaba a un
  maquetado anterior (`.ltc-hero-showcase`, `.ltc-btn-demo`...). Se agregaron reglas
  `body.ltc-org-theme .ltc-home-*` que aplican `--org-hero-from/to`, `--org-accent`,
  `--org-btn-bg/fg`, `--org-section-heading` al maquetado actual (hero, titulos,
  botones y tarjetas v2).
- **Tema "Personalizado"** (nuevo):
  - `organizador-portal.html` (Mi Landing): boton `data-tema="personalizado"`,
    3 `<input type="color">` (`#op-color-primario/secundario/acento`) y una
    **previsualizacion en vivo** (`#op-tema-preview-live`: mini hero + card).
  - `js/organizador-portal.js`: `initTemaSelector()` + `refrescarPreviewTema()` +
    `paletaTemaActual()`; carga/guarda `color_primario/secundario/acento`.
  - `js/portal.js`: `paletaPersonalizadaPortal()` + `textoLegibleSobrePortal()`
    (contraste de texto de boton por luminancia). Llamada:
    `aplicarTemaLandingOrganizador(portalConfig.color_tema, portalConfig)`.
  - **Backend** `models/OrganizadorPortal.js`: `"personalizado"` agregado a
    `TEMAS_VALIDOS`. Reutiliza las columnas `color_primario/secundario/acento`
    que YA existian en `organizador_portal_config` (sin migracion).

### Verificacion local
- `node --check` OK: `frontend/js/portal.js`, `frontend/js/core.js`,
  `frontend/js/usuarios.js`, `frontend/js/organizador-portal.js`,
  `backend/controllers/authController.js`, `backend/models/OrganizadorPortal.js`.
- Llaves balanceadas en `css/portal.css`, `css/style.css`, `css/auth.css`,
  `css/organizador-portal.css`.
- `<section>` 17/17 y `<div>` 76/76 en `frontend/index.html`.
- `node backend/scripts/smokeFrontendRoleGuards.js` -> 49/49 PASS.
- Payload real `GET /api/auth/organizadores/by-slug/raotorneos/landing`: devuelve
  `campeonatos:["Otono 2026 [inscripcion]"]`, `color_tema:"verde"`,
  `about_title:"Quienes Somos"`, `equipos_bienvenida_titulo` presente.
- Archivos servidos en `http://localhost:5000` contienen los cambios (portal.js,
  organizador-portal.js, portal.css, organizador-portal.html, index.html).
- **No se pudieron adjuntar capturas** por limite de imagenes de la sesion;
  la verificacion visual queda pendiente (ver abajo).

### Commits publicados (`origin/main`)
| Hash | Commit | Contenido |
|------|--------|-----------|
| `885c6f6` | `feat(marca): logos, favicons y paleta oficial LT&C en el frontend` | 65 archivos: rollout de marca acumulado de sesiones previas (favicon SVG -> `assets/ltc/Icono.png`, logo `.jpeg` -> `Logo.png`/`Icono.png`, paleta azul/dorado -> carbon/lima) + activos oficiales (`docs/imagenes/`, `docs/manual de marca.pdf`, `Icono.png`, `Logo.png`, favicon SVG, `torneos/Proximo*.svg`). |
| `a77736e` | `chore(deploy): dominio productivo, notas Railway/Vercel y gitignore` | `README.md`, `docs/DEPLOY_RENDER.md`, `docs/ESTADO_IMPLEMENTACION_SGD.md`, `docs/PLAN_MODULO_TRANSMISION.md`, `.gitignore` (`.vercel`, `.env*`), `frontend/.gitignore`. |
| `79f04bf` | `test(qa): cobertura de rutas /liga/<slug> en smokeFrontendRoleGuards` | Expone `getCurrentPage()` en el harness + asserts de rutas `/liga/<slug>` y `/liga/<slug>/` -> `index.html`. |
| `1704c86` | `feat: portada LT&C, landing de cliente, panel Usuarios jerarquico y tema personalizado` | 32 archivos, +4045/-839. Todo el trabajo funcional de esta sesion (secciones 1-8 de arriba). |

Archivos del commit `1704c86`:
- Backend: `controllers/authController.js`, `models/OrganizadorPortal.js`.
- Frontend JS: `js/core.js`, `js/portal.js`, `js/usuarios.js`, `js/organizador-portal.js`.
- Frontend CSS: `css/portal.css`, `css/style.css`, `css/auth.css`, `css/organizador-portal.css`.
- Frontend HTML: `index.html`, `torneos.html`, `login.html`, `register.html`,
  `organizador-portal.html`, `auspiciantes.html`.
- Assets nuevos: `frontend/assets/ltc/home/**` (~16 MB de PNG sin optimizar),
  `frontend/assets/ltc/marca-panel-oscuro.jpeg`, `frontend/assets/ltc/marca-panel-lima.jpeg`.
- `docs/BITACORA_AVANCES.md`.

### Pendientes para seguir manana

1. **Reiniciar el backend en Railway** (redeploy de `api.ltyc.corpsimtelec.com`)
   para que tomen efecto los cambios de `1704c86`:
   - `GET /auth/usuarios` (admin) devuelva la jerarquia Organizador->Campeonato
     (`adjuntarContextoJerarquiaUsuarios`).
   - Se pueda GUARDAR `color_tema="personalizado"` (`TEMAS_VALIDOS` ampliado). Los
     5 presets y los 3 colores (`color_primario/secundario/acento`) ya persisten
     sin redeploy; solo el string "personalizado" del `color_tema` lo necesita.
   - Vercel redeploya solo el frontend al detectar el push; verificar que tomo
     `1704c86`.

2. **Verificacion visual en navegador real** (no hecha esta sesion):
   - `/liga/raotorneos`: la card "Otono 2026" aparece; se ven "Sobre nosotros" y
     "Bienvenida a equipos"; el tema `verde` se aplica (hero, titulos, botones, cards).
   - `usuarios.html` como admin: 3 grupos; los 3 dirigentes bajo "JD CUP ... / Copa
     Velocity Master"; crear/editar/eliminar siguen funcionando.
   - `admin.html`: menu desplegable del usuario; icono LT&C en el toggle; logo en sidebar.
   - `login.html` / `register.html`: imagenes de marca en el panel inclinado.
   - `torneos.html`: cards identicas a la portada.

3. **Probar el flujo completo del tema Personalizado** en "Mi Landing": elegir
   colores -> ver preview -> Guardar -> abrir la landing y confirmar que los
   colores se aplican de verdad.

4. **Imagenes `/uploads/...` en local dan 404** (solo existen en prod). En local
   las cards de torneos usan el `onerror` con placeholder. Verificar en prod que
   cargan las imagenes reales de cada campeonato/organizador.

5. **Git**: los 4 commits ya estan en `origin/main` (ver tabla arriba). Sigue
   pendiente revisar/limpiar stashes de respaldo antiguos:
   `stash@{0}` `codex-pre-pull-2026-09-07`, `stash@{1}` autostash,
   `stash@{2}` `codex-pre-pull-2026-04-18` — confirmar que su contenido ya quedo
   integrado y hacer `git stash drop` de los que sobren.

6. **Pulido / decisiones abiertas**:
   - Las imagenes del hero slider de la portada pesan 2-2.3 MB c/u -> optimizar (webp).
   - Tema "Personalizado": si el color principal es muy claro el texto del hero
     puede quedar con bajo contraste -> evaluar validacion o un 4to control
     ("color de texto del hero").
   - `contenido-portal.html` (CRM global LT&C) sigue teniendo "3 Cards destacadas"
     (`cards_json` -> `#ltc-feature-cards`) que la NUEVA portada ya no renderiza.
     Decidir: recuperar esa seccion en el nuevo diseno o quitarla del CRM.
   - Revisar en mobile la portada nueva y la landing (secciones largas).

---

## 2026-09-07 - Pull al dia y cobertura QA para landing por slug

### Estado git
- Se ejecuto `git pull --ff-only` sobre `main`.
- Como habia cambios locales sin commitear, se resguardaron temporalmente con `git stash push -u -m "codex-pre-pull-2026-09-07"`.
- El pull avanzo de `68e922e` a `bbf242a`.
- Commit recibido:
  - `bbf242a feat: URL personalizada /liga/<slug> por cliente + tema visual real y SEO en la landing`.
- Al re aplicar el stash, Git conservo el stash porque `frontend/vercel.json` ya existe como archivo versionado del remoto.
- La version local de `frontend/vercel.json` guardada en el stash coincide con la version traida por `HEAD`.
- El stash `codex-pre-pull-2026-09-07` queda como respaldo temporal.
- Produccion actual para QA y operacion: `https://ltyc.corpsimtelec.com/`.

### Documentacion revisada
- `docs/INDICE_DOCUMENTACION.md`
- `docs/ESTADO_IMPLEMENTACION_SGD.md`
- `docs/BITACORA_AVANCES.md`
- `docs/PLAN_CMS_PORTAL_PUBLICO.md`
- `docs/GUIA_DESPLIEGUE_CMS_PORTAL_PUBLICO.md`
- `README.md`

### Cambio aplicado
- Se amplio `backend/scripts/smokeFrontendRoleGuards.js` para exponer `getCurrentPage()` en el harness QA.
- Se agrego cobertura directa para rutas personalizadas:
  - `/liga/loja-torneos`
  - `/liga/cliente-demo/`
- Ambas deben resolverse como `index.html`, evitando que el guard frontend trate la landing personalizada como ruta privada o desconocida.

### Ajuste de marca LT&C
- Se reviso `docs/manual de marca.pdf` como referencia visual, separando su contenido de las instrucciones del usuario.
- Paleta aplicada desde el manual:
  - Carbon: `#313131`.
  - Lima: `#b7e853`.
- Se copiaron los activos oficiales desde `docs/imagenes/` hacia `frontend/assets/ltc/`:
  - `Logo.png`
  - `Icono.png`
- Se reemplazaron las referencias publicas al logo `.jpeg` anterior por `Logo.png`/`Icono.png`.
- Se actualizaron favicon, apple-touch-icon y fallback global en `frontend/js/core.js` para usar el icono oficial PNG.
- Se alinio la base visual de:
  - layout interno (`frontend/css/style.css`),
  - login/registro (`frontend/css/auth.css`),
  - portal publico y landings (`frontend/css/portal.css`),
  - dashboards con estilos inline principales,
  - defaults visuales de plantillas/posters.
- En `Mi Landing`, el tema por defecto `deportivo` queda como `LT&C oficial` con carbon/lima.

### Verificacion local
- `node --check backend/controllers/authController.js`
- `node --check backend/models/OrganizadorPortal.js`
- `node --check backend/services/publicPortalService.js`
- `node --check backend/routes/authRoutes.js`
- `node --check frontend/js/core.js`
- `node --check frontend/js/portal.js`
- `node --check frontend/js/organizador-portal.js`
- Busqueda sin residuos de `Logo.jpeg`, favicon SVG directo y paleta anterior azul/dorada en HTML/CSS/JS.
- Servidor estatico local `http://127.0.0.1:5173`:
  - `index.html`, `portal.html`, `login.html`, `register.html` -> `200 OK`.
  - `css/style.css`, `css/portal.css`, `css/auth.css`, `js/core.js`, `js/portal.js` -> `200 OK`.
  - `assets/ltc/Logo.png`, `assets/ltc/Icono.png` -> `200 OK`.
- Activos oficiales revisados visualmente en local:
  - `frontend/assets/ltc/Logo.png`
  - `frontend/assets/ltc/Icono.png`
- No se pudo cerrar captura visual automatizada:
  - el Browser runtime no reporto navegadores conectados,
  - Edge headless cargo `index.html`, pero no genero archivo de screenshot en esta instalacion.
- `git diff --check`
- `npm --prefix backend run smoke:frontend` -> `49/49 PASS`

### Pendientes inmediatos recomendados
1. Validar en produccion una landing real por slug:
   - `https://ltyc.corpsimtelec.com/liga/<slug-real>`
   - confirmar carga de tema, SEO basico, enlaces internos y torneos del organizador.
2. Validar en Vercel/frontend separado que `frontend/vercel.json` reescribe `/liga/:slug` hacia `index.html`.
3. Probar desde `Mi Landing`:
   - editar slug,
   - guardar color/tema,
   - verificar vista previa y URL publica.
4. Mantener pendientes de QA visual publico documentados el 2026-06-12:
   - mobile `390x844`,
   - tablet `768x1024`,
   - fichas `equipo-publico.html` y `jugador-publico.html`,
   - playoff con datos reales.
5. Completar QA visual en navegador real para el rebrand LT&C:
   - `index.html`,
   - `portal.html`,
   - `login.html`,
   - `register.html`,
   - `portal-admin.html`,
   - `organizador-portal.html`.

---

## 2026-06-12 - QA responsive publico: estabilidad mobile

### Cambio aplicado
- `frontend/css/portal.css`:
  - se reforzo el header publico para evitar desbordes en anchos reducidos y para que el menu desplegable tenga alto maximo con scroll vertical tactil,
  - las cards de torneos aceptan titulos largos sin empujar la grilla,
  - la grilla de equipos usa columnas que nunca superan el ancho disponible,
  - los partidos publicos y playoff tienen `min-width: 0`, metadatos contenibles y ajuste especifico para `420px` y `360px`,
  - las tablas publicas conservan scroll horizontal tactil como respaldo cuando una combinacion de datos reales no quepa completa.
- `frontend/equipo-publico.html`:
  - los nombres largos de rivales en partidos pueden envolver en movil sin romper la fila,
  - el estado del partido baja a una linea propia en movil para evitar choques con marcador/nombres.
- `frontend/jugador-publico.html`:
  - los nombres de equipos en el historial de partidos usan clase propia: truncado en escritorio y envoltura en movil.

### Verificacion local
- Scripts inline de `frontend/equipo-publico.html` y `frontend/jugador-publico.html` validados con `new Function(...)`.
- `git diff --check` OK.
- `npm --prefix backend run smoke:frontend` -> `45/45 PASS`.
- Se intento generar capturas con Edge headless local, pero esta instalacion no produjo archivos de screenshot; queda QA visual manual pendiente.

### Pendiente
- QA visual manual en navegador real despues del deploy:
  - `390x844`: `index.html`, `portal.html`, detalle de campeonato/categoria, `equipo-publico.html` y `jugador-publico.html`,
  - `768x1024`: mismas rutas para tablet,
  - validar con nombres reales largos de equipos, categorias con muchas pestanas, playoff con varias rondas y tablas de posiciones completas,
  - confirmar en Render que no haya scroll horizontal accidental en el body.

---

## 2026-06-12 - Portal publico: playoff y fichas por categoria

### Cambio aplicado
- El endpoint publico de playoff conserva la llave generada cuando existen partidos guardados, aunque el diagnostico marque inconsistencias por cupos futuros o placeholders `Por definir`; el portal deja de ocultar octavos/cuartos ya generados.
- `GET /api/public/equipos/:id` acepta `evento_id` y devuelve estadisticas del equipo filtradas por categoria cuando la URL llega desde el portal.
- Los partidos publicos de equipo/jugador ahora incluyen metadatos de fase:
  - `Fase de grupos`,
  - `Reclasificacion`,
  - `16vos`, `Octavos`, `Cuartos`, `Semifinal`, `Final`, etc.
- `equipo-publico.html`:
  - ordena tabs como **Informacion**, **Partidos**, **Jugadores**,
  - muestra todos los partidos publicados de la categoria, no solo jugados,
  - propaga `evento` al abrir `jugador-publico.html`,
  - ajusta contraste del hero segun colores del equipo para fondos claros u oscuros.
- `jugador-publico.html`:
  - acepta `evento` en URL y filtra ficha/estadisticas/partidos por categoria,
  - ordena la ficha antes del historial de partidos,
  - muestra fase y categoria en cada partido.

### Verificacion local
- `node --check backend/services/publicPortalService.js` OK.
- `node --check backend/controllers/publicPortalController.js` OK.
- Scripts inline de `frontend/equipo-publico.html` y `frontend/jugador-publico.html` validados con `new Function(...)`.
- `npm --prefix backend run smoke:frontend` -> `45/45 PASS`.
- `npm --prefix backend run smoke` con servidor local temporal -> `9/9 PASS`.
- Prueba dirigida con API publica local:
  - ficha de equipo con `evento_id` devuelve `equipo.evento.id`,
  - partidos y jugadores por categoria responden OK,
  - jugador publico con `evento_id` y participaciones por categoria responden OK,
  - playoff publico con datos locales: evento `8` devuelve `5` rondas y `16` partidos.

### Pendiente
- Validar en Render con campeonato real:
  - pestaña Playoff mostrando la llave generada,
  - ficha de equipo con estadisticas solo de la categoria abierta,
  - partidos con fase visible,
  - contraste de texto sobre colores claros.

---

## 2026-06-12 - Portal publico: equipos primero y fichas publicas

### Cambio aplicado
- Se corrigio `frontend/js/core.js` para tratar como paginas publicas a:
  - `equipo-publico.html`,
  - `jugador-publico.html`,
  - `viewer.html`.
- Con esto, el clic en un equipo desde `portal.html` deja de activar el guard de sesion del sistema interno y abre la ficha publica correspondiente (`equipo-publico.html?id=...&evento=...&tab=partidos`).
- En el detalle publico de una categoria, el orden de pestañas ahora inicia con **Equipos**, luego **Jornadas**, y conserva el resto de pestañas en el orden existente.
- Como **Equipos** queda activo por defecto, se agrego carga automatica del listado al abrir el torneo y al cambiar de categoria, manteniendo lazy load para no repetir peticiones.
- Se amplio `backend/scripts/smokeFrontendRoleGuards.js` con casos anonimos para paginas publicas reales del portal, incluyendo fichas de equipo/jugador y viewer.

### Verificacion local
- `node --check frontend/js/core.js` OK.
- `node --check frontend/js/portal.js` OK.
- `node --check backend/scripts/smokeFrontendRoleGuards.js` OK.
- `npm --prefix backend run smoke:frontend` -> `45/45 PASS`.

### Pendiente
- Validar en produccion despues del deploy: desde `https://ltyc.corpsimtelec.com/portal.html`, abrir un torneo/categoria y confirmar que **Equipos** aparece primero, carga el listado sin clic extra y cada card entra a `equipo-publico.html` sin redirigir al sistema interno.

---

## 2026-06-02 — Cierre de sesion para continuar el 2026-06-03

### Estado git/publicacion
- Rama `main` limpia antes de documentar este cierre.
- Ultimos commits publicados en `origin/main`:
  - `e8f62af fix: compactar cards de torneos en portada`.
  - `db45378 fix: ajustar torneos visibles en portal publico`.
  - `a34f77f Implementar avances mobile y portal publico`.
- Render debe tomar los cambios desde `origin/main`.

### Resumen de lo cerrado
- Portada publica (`index.html`):
  - muestra solo torneos `en_curso`,
  - permite hasta 6 cards para composicion `3 arriba / 3 abajo`,
  - usa una grilla centrada con columnas maximas de `24rem` para evitar cards demasiado anchas en pantallas grandes,
  - conserva 2 columnas en tablet y 1 en movil.
- Pagina `torneos.html`:
  - consulta `/api/public/campeonatos?include_finalizados=true`,
  - muestra solo `en_curso`, `inscripcion` y `finalizado`,
  - excluye `borrador`, `planificacion` y `suspendido`,
  - mantiene filtros por estado y deporte.
- Header publico:
  - se compacto en anchos intermedios,
  - evita solapamiento entre enlaces y botones `Registrarse` / `Ingresar`.
- Documentacion:
  - `README.md`, `docs/BITACORA_AVANCES.md`, `docs/ESTADO_IMPLEMENTACION_SGD.md` y `docs/CAMBIOS_IMPLEMENTADOS.md` quedan como fuentes de continuidad.

### Verificacion realizada durante la sesion
- `git pull` -> `Already up to date`.
- `node --check frontend/js/portal.js` OK.
- Validacion del script inline de `frontend/torneos.html` con `new Function(...)` OK.
- `GET http://localhost:5000/api/public/campeonatos?include_finalizados=true`:
  - `NO_PERMITIDOS=0`.
  - Base local al momento de prueba: `EN_CURSO=2`, `LISTABLES=4`, `PORTADA_MUESTRA=2`.
- `npm --prefix backend run smoke:frontend` -> `39/39 PASS`.
- `git diff --check` OK.

### Pendientes para arrancar manana
1. Verificar produccion despues del deploy:
   - `https://ltyc.corpsimtelec.com/index.html`,
   - `https://ltyc.corpsimtelec.com/torneos.html`.
2. Confirmar visualmente:
   - cards compactas y centradas en escritorio grande,
   - portada solo con torneos `en_curso`,
   - `Ver todos` sin borradores/suspendidos/planificacion,
   - menu superior sin solapamientos.
3. Probar responsive en:
   - 1920px,
   - 1366px,
   - 768px,
   - 390px.
4. Si el cambio no aparece en produccion:
   - esperar deploy de produccion,
   - hacer recarga dura del navegador,
   - revisar logs de build/deploy.
5. Retomar pendientes generales:
   - QA visual de perfiles publicos `equipo-publico.html` y `jugador-publico.html` con `evento_id`,
   - QA funcional de portal publico contra campeonato real,
   - `npm run e2e:mobile-flow` con credenciales reales,
   - pruebas WebRTC en Render,
   - QA responsive de modulos operativos.

---

## 2026-06-02 — Portal publico: cards compactas en pantallas grandes

### Cambio aplicado
- `frontend/css/portal.css`:
  - La grilla de torneos de portada mantiene 3 columnas en escritorio, pero cada columna queda limitada a `24rem` para evitar cards demasiado anchas en pantallas grandes.
  - El bloque de torneos de portada queda centrado con ancho maximo de `78rem`.
  - La imagen superior y el cuerpo de cada card se compactan ligeramente para una lectura mas proporcionada.
  - En tablet se mantienen 2 columnas con ancho maximo controlado; en movil se conserva una columna centrada.

### Verificacion local
- `git diff --check` OK.

### Pendiente
- QA visual en Render despues de publicar este ajuste.

---

## 2026-06-02 — Portal publico: portada solo en curso y listado filtrado

### Estado git
- `git pull` ejecutado sobre `main`; resultado `Already up to date`.
- La rama local estaba limpia antes de cambios y se mantiene un commit local por delante de `origin/main`.

### Cambio aplicado
- `frontend/js/portal.js`:
  - La portada (`index.html`) ahora muestra solo campeonatos `en_curso`.
  - El limite de portada sube a 6 tarjetas para permitir grilla `3 arriba / 3 abajo`.
  - El listado publico permitido queda acotado a `en_curso`, `inscripcion` y `finalizado`; se excluyen `borrador`, `planificacion` y `suspendido`.
  - El boton `Ver todos los torneos` cuenta los torneos listables, no solo los destacados en portada.
  - `portalCargarCampeonatos` sale de forma segura si la pagina no tiene contenedor de torneos.
- `frontend/torneos.html`:
  - El listado dedicado consulta `/api/public/campeonatos?include_finalizados=true`.
  - Los filtros visibles quedan en `Todos`, `En curso`, `Inscripcion` y `Finalizados`.
  - Se filtran en frontend los estados permitidos para evitar mostrar borradores o suspendidos aunque lleguen en un payload externo.
- `frontend/css/portal.css`:
  - La grilla de portada queda en 3 columnas en escritorio, 2 en tablet y 1 en movil.
  - El header publico se compacta en anchos intermedios para evitar que `Contacto`, `Registrarse` e `Ingresar` se encimen.
  - Se agregan estilos de badge para estados en `torneos.html`.

### Verificacion local
- `node --check frontend/js/portal.js` OK.
- Validacion del script inline de `frontend/torneos.html` con `new Function(...)` OK.
- `GET http://localhost:5000/api/public/campeonatos?include_finalizados=true`:
  - `NO_PERMITIDOS=0`.
  - Base local actual: `EN_CURSO=2`, `LISTABLES=4`, `PORTADA_MUESTRA=2`.
- `npm --prefix backend run smoke:frontend` -> `39/39 PASS`.
- `git diff --check` OK.
- Servidor local levantado en `http://localhost:5000`.

### Pendiente
- QA visual manual en navegador real y luego en Render. Se intento captura headless con Brave, pero el navegador reutilizo una sesion existente; se limpiaron solo los procesos temporales abiertos por esta prueba y no se cerraron ventanas del usuario.

---

## 2026-05-28 - Pull al dia, portal publico endurecido y documentacion actualizada

### Estado git
- `git pull` ejecutado sobre `main` desde `frontend/`.
- Resultado: `Already up to date`.
- La rama sigue alineada con `origin/main` en `3061168 docs: registrar cierre y pendientes de oficina`.

### Documentacion actualizada
- `README.md`: estado general movido a 2026-05-28 y nueva seccion de novedades.
- `docs/ESTADO_IMPLEMENTACION_SGD.md`: se agrega estado de portal publico, mobile y pendientes actualizados.
- `docs/CAMBIOS_IMPLEMENTADOS.md`: se registra el hardening publico y robustez de jugadores/mobile.
- `docs/PLAN_MOBILE_LT_C.md`: se agrega continuidad del contrato mobile y retry de lecturas.
- `docs/PLAN_CMS_PORTAL_PUBLICO.md`: se documenta el cierre de seguridad de perfiles publicos.

### Cambio funcional documentado
- Portal publico:
  - Perfiles de equipo/jugador, nominas y partidos verifican que el campeonato sea publico y pertenezca a organizadores reales.
  - Las nominas y fichas publicas dejan de devolver `cedidentidad`.
  - Participaciones publicas de jugador aceptan `evento_id` y usan los partidos publicados de su equipo, agregando goles/tarjetas del jugador cuando existan.
- Jugadores/planilla:
  - `Jugador.asegurarColumnasAscensoEventos()` agrega `permite_ascenso` y `max_ascendentes_por_partido` en bases existentes antes de consultar o guardar planillas.
  - `Jugador.asegurarColumnasDocumentos()` queda protegido contra carreras concurrentes y limita el update de defaults a filas con valores nulos.
- Mobile:
  - `listarJugadores` incorpora retry corto ante errores transitorios PostgreSQL `40P01` y `40001`.
  - La lectura mobile de jugadores expone `eventId`, torneo/evento y URLs de fotos/carnet.

### Verificacion local
- `node --check backend/controllers/mobileController.js`
- `node --check backend/controllers/publicPortalController.js`
- `node --check backend/models/Jugador.js`
- `node --check backend/models/Partido.js`
- `node --check backend/services/mobileAccessService.js`
- `node --check backend/services/mobileOperationsService.js`
- `node --check backend/services/mobileReadService.js`
- `node --check backend/services/publicPortalService.js`
- `node --check backend/scripts/e2eMobileTournamentFlow.js`

### Pendientes siguientes
- Ejecutar `npm run e2e:mobile-flow` con credenciales reales.
- Validar visualmente perfiles publicos de equipo/jugador con `evento_id`.
- Correr QA funcional de portal publico contra un campeonato publicado real.

---

## 2026-05-27 — Pull, contrato mobile ampliado y pendientes actualizados

### Estado git
- `git pull --autostash` aplicado sobre `main`.
- La rama local quedó sincronizada con `origin/main` en `3061168 docs: registrar cierre y pendientes de oficina`.
- Antes del pull existían dos scripts QA no rastreados (`qaFacturacionFlow.js`, `qaTransmisionesFlow.js`) idénticos a los del remoto; se retiraron como no rastreados para que Git los materialice como archivos versionados.

### Cambio aplicado
- API mobile de campeonatos:
  - `createCampeonato` acepta `sportType` como alias principal de tipo deportivo.
  - Se propagan colores, bloqueo de morosidad y monto de bloqueo en el alta/lectura mobile.
- API mobile de categorias/eventos:
  - Soporte para `TABLA_ACUMULADA`, `qualifiersPerGroup`, plantilla playoff, tercer puesto y limite de inscripcion por jornada.
  - Soporte para estilo/colores de carnet, categoria juvenil, cupos/diferencia juvenil, edad visible en carnet, ascendentes y maximo de ascendentes por partido.
  - Autoasegurado de columnas mobile necesarias en `eventos` para bases existentes.
- API mobile de partidos/planilla:
  - Listados y detalle de planilla exponen `tournamentId`, `eventId`, `rawStatus` y estado de inasistencia.
  - El guardado de planilla normaliza estados (`JUGADO`, `played`) e inasistencias (`both_absent`, `home`, `away`) antes de persistir.
  - Goles enviados desde mobile pueden incluir `teamId` para conservar contexto de equipo.
- QA mobile:
  - `backend/scripts/e2eMobileTournamentFlow.js` ahora crea campeonato/categoria con el contrato ampliado y valida campos devueltos antes de continuar con sorteo, fixture, planilla, tablas y finanzas.

### Verificacion local
- `node --check backend/controllers/mobileController.js`
- `node --check backend/services/mobileAccessService.js`
- `node --check backend/services/mobileOperationsService.js`
- `node --check backend/scripts/e2eMobileTournamentFlow.js`
- `git diff --check`
- `npm --prefix backend ls --depth=0` confirma dependencias instaladas, incluido `uuid@13.0.0`.

### Pendientes siguientes
- Ejecutar `npm run e2e:mobile-flow` con `E2E_ADMIN_EMAIL` y `E2E_ADMIN_PASSWORD` sobre base local/Render con datos controlados.
- Validar con el cliente mobile el payload final de categorias: tabla acumulada, playoff, carnet, juveniles, ascendentes y morosidad.
- Mantener pendientes operativos vigentes: QA visual de equipos/portal, Liga con cupos reales, Facturacion PDF/RIDE, Transmisiones WebRTC en Render y QA responsive visual.

---

## 2026-05-24 — Cierre de jornada para continuar desde oficina

### Estado git publicado
- Rama `main` sincronizada con `origin/main`.
- Últimos commits publicados:
  - `892a7ed` — `feat: mostrar partidos jugados por equipo`
  - `82026bc` — `test: agregar qa funcional de transmisiones`
  - `8db250e` — `test: agregar qa funcional de facturacion`
  - `dfba290` — `fix: conservar cupos de liga en tablas`

### Resumen de lo cerrado hoy
- Liga: `clasificados_por_grupo` se conserva para categorías con método `Liga` y se refleja correctamente en `tablas.html`.
- Facturación: se agregó QA funcional automatizado con limpieza (`npm run qa:facturacion`).
- Transmisiones: se agregó QA funcional automatizado, autoasegurado de tablas/columnas y validación de token UUID en overlay (`npm run qa:transmisiones`).
- Equipos: clic en equipo muestra partidos jugados con fecha, jornada, marcador y resultado en sistema interno y portal público.
- Documentación actualizada en `BITACORA_AVANCES.md` y `ESTADO_IMPLEMENTACION_SGD.md`.

### Verificaciones acumuladas relevantes
- `npm run smoke` desde `backend/` → 9/9 PASS.
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS.
- `npm run qa:facturacion` → PASS completo con limpieza local.
- `npm run qa:transmisiones` → PASS completo con limpieza local.
- Checks de sintaxis aplicados en archivos backend/frontend modificados.

### Pendientes para retomar el lunes 25 de mayo de 2026 desde oficina
- QA visual en navegador de `equipos.html`: clic en nombre/botón `Partidos` y revisión del modal con datos reales.
- QA visual en navegador de `portal.html`: clic en equipo público y revisión de `equipo-publico.html?tab=partidos`.
- QA funcional en navegador de Liga: editar `Clasifican por grupo = 8`, guardar categoría y confirmar `8` en `tablas.html`.
- QA visual/funcional de Facturación Fase 3 con documento real conservado: emisión, descarga PDF/RIDE y bloqueo de doble documentación.
- Prueba end-to-end en Render de Transmisiones WebRTC: `transmisiones.html -> broadcast.html -> viewer.html?tx=<ID>`.
- Agregar TURN solo si la prueba real en Render confirma bloqueo por NAT estricto.
- QA responsive visual con datos reales en módulos operativos y portal público.

---

## 2026-05-24 — Equipos: historial de partidos jugados en sistema y portal público

### Cambio aplicado
- En `equipos.html`, el nombre del equipo y el botón `Partidos` abren un modal con los partidos ya jugados por el equipo.
- El modal muestra fecha, jornada, condición local/visita, rival, cancha, marcador y estado del resultado.
- El portal público ahora abre el perfil del equipo directamente en la pestaña `Partidos` cuando se hace clic desde el listado de equipos.
- `equipo-publico.html` filtra la pestaña para mostrar solo partidos jugados y conserva el mensaje vacío cuando todavía no hay historial.
- El endpoint público de partidos por equipo agrega `jugado`, `marcador` y resultado normalizado (`V`, `D`, `E`) para facilitar la vista pública e interna.

### Verificación local
- `node --check backend/services/publicPortalService.js`
- `node --check frontend/js/equipos.js`
- `node --check frontend/js/portal.js`
- Validación del script inline de `frontend/equipo-publico.html` con `new Function(...)` → PASS.
- `GET http://localhost:5000/api/public/equipos/24/partidos?evento_id=5` → devuelve `total = 3` y un partido `jugado: true` con marcador `0 - 0`, jornada `3` y resultado `E`.
- `npm run smoke` desde `backend/` → 9/9 PASS.
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS.

### Pendientes siguientes
- QA visual en navegador: `equipos.html` → clic en equipo/botón Partidos, y `portal.html` → clic en equipo público → pestaña Partidos.
- Prueba end-to-end en Render de Transmisiones WebRTC.
- QA visual de descarga PDF/RIDE en Facturación con documento real conservado.
- QA responsive visual con datos reales.

---

## 2026-05-24 — Transmisiones: esquema autoasegurado y QA funcional

### Cambio aplicado
- `PartidoTransmision` ahora asegura/migra `partido_transmisiones` antes de cualquier lectura o escritura, incluyendo `destacado`, `overlay_token`, `director_token` e índices.
- `TransmisionOverlay` ahora asegura `transmision_overlay_state` antes de operar el marcador/overlay.
- Los controladores que consultan transmisiones por SQL directo aseguran la tabla antes de consultar.
- El overlay público valida el formato UUID del token y devuelve `400` en vez de provocar un `500` por token inválido.
- Se agregó `backend/scripts/qaTransmisionesFlow.js` y el comando `npm run qa:transmisiones`.

### Verificación local
- `npm run qa:transmisiones` → PASS completo:
  - crea transmisión temporal,
  - valida listado privado,
  - inicia transmisión,
  - valida activas públicas,
  - valida viewer público,
  - valida overlay público,
  - actualiza overlay autenticado,
  - valida token inválido,
  - limpia transmisión y overlay QA.
- Verificación posterior en BD local: `partido_transmisiones = 0`, `transmision_overlay_state = 0`.
- Checks de sintaxis en modelos/controladores/script de transmisiones.

### Pendientes siguientes
- Prueba end-to-end en Render con `transmisiones.html -> broadcast.html -> viewer.html?tx=<ID>`.
- Agregar TURN (Metered.ca u otro) si la prueba real confirma bloqueo por NAT estricto.
- QA responsive visual con datos reales.

---

## 2026-05-24 — Facturación: QA funcional automatizado con limpieza

### Cambio aplicado
- Se agregó `backend/scripts/qaFacturacionFlow.js` y el comando `npm run qa:facturacion`.
- El QA crea por API un documento temporal tipo `recibo` usando un movimiento financiero libre, valida:
  - creación del documento,
  - detalle con ítems y movimiento vinculado,
  - bloqueo de doble documentación del mismo movimiento,
  - emisión a estado `emitido`,
  - presencia en listado de emitidos.
- Al finalizar, elimina el documento QA y restaura la configuración/secuenciales de facturación del organizador usado, salvo que se ejecute con `QA_FACT_KEEP_DOCUMENT=1`.

### Verificación local
- `npm run qa:facturacion` → PASS completo.
- Verificación posterior en BD local: `documentos_facturacion = 0`, `documentos_pagos = 0`, configuración temporal restaurada.
- `node --check backend/scripts/qaFacturacionFlow.js`

### Pendientes siguientes
- QA visual en navegador de la descarga PDF/RIDE desde `facturacion.html` con un documento real conservado.
- Transmisiones WebRTC en Render.
- QA responsive visual con datos reales.

---

## 2026-05-24 — Liga: clasificados por grupo se conserva en categorías y tablas

### Cambio aplicado
- Se corrigió el flujo de categorías con `metodo_competencia = liga` para que `clasificados_por_grupo` sí aplique igual que en grupos/mixto.
- `frontend/js/eventos.js` ahora muestra, valida y envía cupos de clasificación cuando la categoría es Liga.
- `backend/controllers/eventoController.js` ahora persiste cupos para Liga y normaliza categorías antiguas de Liga sin cupos a `2` como fallback.
- `backend/controllers/tablaController.js` ahora devuelve fallback de cupos para Liga en tablas internas, evitando que el módulo Tablas muestre un valor incoherente o “No definido”.

### Verificación local
- `git pull` quedó aplicado/alineado con `origin/main` en `37c603e`.
- `node --check frontend/js/eventos.js`
- `node --check backend/controllers/eventoController.js`
- `node --check backend/controllers/tablaController.js`
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS

### Pendientes siguientes
- QA funcional en navegador con una categoría real en Liga: editar `Clasifican por grupo` a `8`, guardar, abrir `tablas.html` y confirmar que el formulario bloqueado y la tabla muestran `8`.
- Retomar pendientes operativos vigentes: QA Facturación Fase 3 con datos reales, Transmisiones WebRTC en Render y QA responsive visual.

---

## 2026-05-15 — Facturación Fase 3: PDF/RIDE descargable

### Cambio aplicado
- Se agregó descarga PDF desde la tabla de documentos y desde el modal de detalle en `frontend/facturacion.html`.
- El PDF se genera con `jsPDF` y maqueta profesional tipo representación impresa:
  - cabecera con tipo, número y fecha,
  - datos de emisor, receptor y contexto operativo,
  - tabla de ítems con paginación automática,
  - totales, IVA/descuentos y movimientos financieros documentados,
  - pie aclaratorio mientras la autorización electrónica SRI queda para fase posterior.
- Backend:
  - `Facturacion.obtenerDocumento` devuelve los datos de emisor desde `facturacion_config` para que el PDF use la configuración real del organizador del documento.

### Verificación local
- `node --check backend/models/Facturacion.js`
- `node --check backend/controllers/facturacionController.js`
- `node --check backend/models/Finanza.js`
- Parse del script inline de `frontend/facturacion.html`
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS
- `git diff --check`

### Pendientes siguientes
- QA visual/funcional en navegador con documento real:
  - crear documento desde Finanzas,
  - emitirlo,
  - descargar PDF,
  - confirmar ítems, totales, movimientos vinculados y nombre de archivo.
- Facturación Fase 4: SRI electrónico cuando el cliente confirme certificado digital.
- Transmisiones WebRTC en Render y QA responsive visual siguen como pendientes operativos.

---

## 2026-05-15 — Facturación Fase 2: integración con Finanzas

### Cambio aplicado
- Se implementó el flujo `Finanzas -> Facturación` desde el estado de cuenta de un equipo:
  - botón `Emitir documento` en `frontend/finanzas.html`,
  - selección de movimientos no documentados en `frontend/js/finanzas.js`,
  - envío por `sessionStorage` hacia `facturacion.html`,
  - modal de documento prellenado con campeonato, equipo, receptor, ítems y movimientos vinculados.
- Backend:
  - nueva relación `documentos_pagos (documento_id, movimiento_id)`,
  - `Facturacion.js` acepta `movimiento_ids` al crear/editar documentos,
  - validación de pertenencia por campeonato/equipo y bloqueo de movimientos ya documentados,
  - `Finanza.js` devuelve `documento_id`, número, tipo y estado del documento vinculado.
- BD:
  - nueva migración `database/migrations/069_facturacion_documentos_pagos.sql` para formalizar tablas de facturación y el vínculo con movimientos financieros.

### Verificación local
- `node --check backend/models/Facturacion.js`
- `node --check backend/controllers/facturacionController.js`
- `node --check backend/models/Finanza.js`
- `node --check frontend/js/finanzas.js`
- Parse de script inline en `frontend/facturacion.html`
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS
- `git diff --check`

### Pendientes siguientes
- QA funcional con datos reales: seleccionar cargos/abonos de un equipo, crear recibo/factura, confirmar badge `Documentado` y bloqueo de doble documentación.
- Facturación Fase 3: PDF/RIDE profesional descargable.
- Facturación Fase 4: SRI electrónico cuando el cliente confirme certificado digital.

---

## 2026-05-11 — Cierre de sesión y continuidad para oficina

### Estado al cierre
- Rama `main` actualizada y publicada en GitHub.
- Sidebar del organizador corregido y publicado:
  - el rol `organizador` ya ve el menú completo desde `organizador-portal.html` y el resto de módulos.
- Reportes PDF de planilla corregidos y publicados:
  - sin observaciones: objetivo 1 página,
  - con observaciones: objetivo 2 páginas,
  - máximo 30 filas de jugadores por equipo,
  - ajuste compacto también cuando hay menos jugadores.
- Validación funcional reportada por el usuario:
  - "Ya quedó la planilla muy bien".
  - Se da por cerrado el bloque urgente de paginación PDF de planillaje.

### Commits publicados en esta sesión
- `5f13201 fix: completar sidebar del organizador`
- `976ca56 fix: ajustar paginacion PDF de planillas`

### Pendientes para retomar en oficina
1. **Facturación Fase 2 — integración con Finanzas**:
   - agregar botón `Emitir documento` desde el estado de cuenta de equipo en `finanzas.html`,
   - permitir seleccionar movimientos a documentar,
   - abrir/prellenar modal de documento en `facturacion.html`,
   - crear vínculo `documentos_pagos (documento_id, movimiento_id)`,
   - mostrar badge `Documentado` en movimientos ya vinculados.
2. **QA rápido post-deploy en Render**:
   - confirmar sidebar completo del organizador en producción,
   - confirmar PDF de planilla con un partido real sin observaciones y otro con observaciones.
3. **Transmisiones WebRTC en Render**:
   - probar `transmisiones.html` → `broadcast.html` → `viewer.html?tx=<ID>`,
   - si falla por NAT estricto, preparar TURN server.
4. **Portal público / playoff con datos reales**:
   - validar `Copa Ciudad de Loja -> Abierta`,
   - revisar que `Resultados` no oculte jornadas parciales,
   - confirmar que no reaparezca `Sin jornada` en eliminatorias públicas.
5. **QA funcional de jugadores multi inscripción**:
   - misma cédula en varias categorías,
   - misma cédula en dos equipos de la misma categoría,
   - bloqueo al intentar usarla con segundo equipo después de jugar con el primero.
6. **Responsive visual pendiente**:
   - revisión manual en 390x844 y 768x1024 de panel organizador, planilla, tablas, finanzas, facturación y transmisiones.

### Recomendación de arranque
Empezar por **Facturación Fase 2**, porque el bloque de planillaje ya quedó validado y Facturación es el siguiente flujo operativo con mayor impacto para el cliente.

---

## 2026-05-11 — Ajuste de paginación PDF de planillas

### Objetivo
Corregir los reportes PDF de planilla para que:
- sin observaciones salgan en 1 página,
- con observaciones salgan en 2 páginas,
- el plantel tenga un máximo de 30 filas por equipo,
- y los casos con menos filas se ajusten sin empujar páginas extra.

### Cambio aplicado
- `frontend/js/planilla.js`:
  - La salida PDF usa siempre maqueta compacta y pasa a modo ultra desde 24 filas.
  - Se recalibró el presupuesto de altura fija de la página 1 para reservar espacio real a encabezado, metadatos, marcador, faltas, planteles, firmas, tarjetas y pagos.
  - Se redujeron alturas, paddings y fuentes de filas altas para que 30 filas por equipo entren en la página 1.
  - Los nombres de equipos, jugadores y metadatos críticos quedan en una línea para evitar que un wrap aumente la altura de filas.
  - Pagos y resumen de tarjetas ahora tienen padding compacto en PDF.
  - Las observaciones se fuerzan siempre a página 2 cuando se exporta el PDF con observaciones.

### Verificación local
- `node --check frontend/js/planilla.js`
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS
- `git diff --check`

### Validación posterior
- Validado visualmente por el usuario después del deploy/cambio:
  - "Ya quedó la planilla muy bien".
- Estado: bloque cerrado.

---

## 2026-05-11 — Sidebar completo para rol organizador

### Objetivo
Corregir el menú lateral del organizador, donde `organizador-portal.html` mostraba solo una parte de las opciones operativas del sistema.

### Diagnóstico
- El sidebar se construye con una mezcla de HTML estático por página y ajustes dinámicos en `frontend/js/core.js`.
- Para el rol `organizador`, el ajuste dinámico solo agregaba algunos accesos (`Portal Deportivo`, `Finanzas`, `Pases`, `Mi Landing`, `Usuarios`) y dependía de la base estática de cada pantalla.
- En `organizador-portal.html`, esa base estática estaba recortada, por lo que no aparecían opciones como categorías, equipos, jugadores, sorteo, grupos, partidos, transmisiones, planillaje, tablas y playoff.

### Cambio aplicado
- `frontend/js/core.js`:
  - Se agregó renderizado ordenado del sidebar cuando el usuario autenticado tiene rol `organizador`.
  - El menú del organizador ahora muestra de forma consistente:
    - Portal Deportivo, Mi Landing, Campeonatos, Auspiciantes, Categorías, Equipos, Jugadores, Sorteo, Grupos, Partidos, Transmisiones, Planillaje, Tablas, Playoff, Usuarios, Facturación, Finanzas, Pases y Ver Portal.
  - Se elimina la dependencia del link estático viejo `admin.html` para ese rol.

### Verificación local
- `node --check frontend/js/core.js`
- `npm run smoke:frontend` desde `backend/` → 39/39 PASS
- `git diff --check`

---

## 2026-05-11 — Ajuste tabla pública y tope de planillaje

### Objetivo
Corregir la tabla de posiciones móvil para que los nombres de equipos sean legibles y asegurar que los reportes PDF de planillaje trabajen con un máximo de 30 jugadores por equipo.

### Cambio aplicado
- `frontend/css/portal.css`:
  - La columna `Equipo` en tabla de posiciones móvil recibe prioridad de ancho.
  - Los nombres de equipos permiten hasta 2 líneas en móvil en lugar de quedar truncados con puntos suspensivos.
  - Se reducen anchos/padding de `#`, `PJ`, `GD/DP` y `PTOS` para dar espacio al nombre.
- `frontend/js/planilla.js`:
  - Se agrega `MAX_JUGADORES_REPORTE_PLANILLA = 30`.
  - Vista previa e impresión PDF capan jugadores de planilla a 30 filas por equipo.
  - El PDF calcula filas usando planteles reales + configuración, pero nunca supera 30; así sin observaciones debe conservarse en 1 página y con observaciones en máximo 2 páginas.

### Verificación local
- Playwright en `portal.html?campeonato=9&evento=19`, viewport 360px:
  - `Tabla de posiciones` conserva columnas `#`, `Equipo`, `PJ`, `GD`, `PTOS`.
  - Los nombres completos de equipos se ven en 1 o 2 líneas.
  - `scrollWidth` igual al viewport y sin ofensores horizontales.

---

## 2026-05-11 — Tablas públicas compactas en móvil

### Objetivo
Reducir la densidad de columnas en tablas del portal público para que la vista responsiva muestre solo los datos más relevantes.

### Cambio aplicado
- `frontend/js/portal.js`:
  - Tabla de posiciones marca columnas primarias/secundarias.
  - En fútbol se usa `GD` y `PTOS`; en básquet se conserva `DP` para diferencia de puntos.
  - Fair play marca `Faltas` como columna secundaria móvil.
- `frontend/css/portal.css`:
  - En móvil, tabla de posiciones muestra `#`, `Equipo`, `PJ`, `GD/DP`, `PTOS`.
  - En móvil, fair play muestra `#`, `Equipo`, `TA`, `TR`, `Puntaje`.
  - Se evita overflow horizontal en las tablas densas y se ajustan anchos para 320–412px.

### Verificación local
- Playwright headless en `portal.html?campeonato=9&evento=19` con viewports 320, 360, 390 y 412 px:
  - `Tabla de posiciones` → columnas visibles `#`, `Equipo`, `PJ`, `GD`, `PTOS`.
  - `Fair play` → columnas visibles `#`, `Equipo`, `TA`, `TR`, `Puntaje`.
  - `scrollWidth` igual al viewport y sin ofensores horizontales.

---

## 2026-05-08 — Fix responsive portal público detalle de torneos

### Objetivo
Corregir el desbordamiento horizontal en `portal.html` en vista móvil, visible en todos los torneos al entrar al detalle de categorías, tabs y jornadas.

### Diagnóstico
- El detalle del torneo reutiliza `portal-detail-shell`, `portal-category-panel`, `portal-subtabs` y tarjetas de jornadas para todos los campeonatos.
- En móvil, textos largos como `Tabla de posiciones`, el resumen de categoría y los metadatos de partidos podían empujar el ancho efectivo del panel.
- Aunque los tabs tenían `overflow-x: auto`, faltaba contención con `min-width: 0`, `max-width: 100%` y wrapping en los nodos internos.

### Cambio aplicado
- `frontend/css/portal.css`:
  - Se refuerzan `portal-category-tabs` y `portal-subtabs` con ancho contenido, wrapping móvil y `overscroll-behavior-inline`.
  - Se agrega bloque mobile `max-width: 700px` para contener `portal-detalle`, `portal-detail-shell`, paneles, jornadas, partidos y tablas.
  - Se fuerza wrapping en resumen de categoría, metadatos de jornada y nombres de equipos.
  - Subtabs y selector de jornadas pasan a filas compactas en móvil para evitar botones parcialmente cortados.
  - Se compactan subtabs, cards de jornada, logos y marcador en móviles de 420px o menos.

### Verificación local
- `git diff --check`
- `node --max-old-space-size=4096 scripts/smokeFrontendRoleGuards.js` desde `backend/` → 39/39 PASS
- Playwright headless en `portal.html?campeonato=9&evento=19` con viewports 320, 360, 390 y 412 px → `scrollWidth` igual al viewport y sin ofensores horizontales.

### Pendiente
QA visual en Render con viewport aproximado 412x915 en `portal.html`, probando tabs `Jornadas`, `Resultados`, `Tabla de posiciones` y varias jornadas.

---

## 2026-05-08 — Regla multi inscripción por categoría/equipo

### Objetivo
Actualizar la regla de jugadores para permitir que una misma cédula pueda preinscribirse en varias categorías y también en varios equipos de la misma categoría, siempre que cumpla la edad de cada categoría. La participación efectiva queda bloqueada por el primer equipo con el que juegue en esa categoría.

### Regla aplicada
- Un jugador de 50 años puede estar inscrito en U35, U40 y U50 si cumple edad.
- Puede estar preinscrito en equipos diferentes, incluso dentro de la misma categoría.
- La inscripción administrativa no define el equipo final.
- Al guardar una planilla finalizada, la cédula queda asociada al primer equipo con el que participa en esa categoría.
- Si luego se intenta guardar planilla en la misma categoría con esa cédula en otro equipo, el backend bloquea la participación.

### Cambios aplicados
- `backend/models/Jugador.js`
  - `validarDireccionCategoriaPorCedula()` ya no bloquea por dirección de categoría; conserva el contexto de categoría/campeonato.
  - `verificarJugadorUnicoPorEvento()` queda como compatibilidad histórica y deja de bloquear la preinscripción en otro equipo de la misma categoría.
  - El mensaje para el índice antiguo `jugadores_cedidentidad_evento_uidx` ahora indica aplicar la migración 068.
- `backend/models/Partido.js`
  - Nuevo control al guardar planilla finalizada: detecta cédulas ya usadas en la misma categoría con otro equipo y bloquea la nueva participación.
  - También bloquea si la misma cédula aparece en dos equipos dentro de la misma planilla.
- `database/migrations/068_jugadores_cedula_multi_equipo_categoria.sql`
  - Elimina el índice único `jugadores_cedidentidad_evento_uidx`.
  - Crea índice no único de consulta para `cedidentidad + evento_id`.

### Verificación local
- `node --check backend/models/Jugador.js`
- `node --check backend/models/Partido.js`
- `node --check frontend/js/jugadores.js`
- `npm run smoke:frontend`

### Pendiente
QA en Render después del deploy: crear/editar misma cédula en U50 aunque exista en U40, registrar misma cédula en dos equipos de U50, guardar planilla con el primer equipo y confirmar bloqueo al intentar guardarla con el segundo.

---

## 2026-05-08 — Fix inscripción desde categoría inferior (jugadores)

### Objetivo
Corregir el flujo de `jugadores.html` para inscribir formalmente en una categoría superior a un jugador ya registrado en una categoría inferior del mismo campeonato, cuando cumple la edad mínima de la categoría destino.

### Diagnóstico
- La pestaña **Desde categoría inferior** sí filtraba jugadores elegibles por edad.
- Al cargar el jugador al formulario se marcaba `jugadorEsAscendente = true`.
- Pero `mostrarModalCrearJugador()` reiniciaba ese estado a `false` al abrir el modal.
- Por eso el `FormData` no enviaba `es_ascendente=true`, y el backend aplicaba la validación antigua de dirección: "Solo se permite bajar jugadores desde categorías más altas hacia categorías más bajas".

### Cambio aplicado
- `frontend/js/jugadores.js`:
  - `mostrarModalCrearJugador(opciones = {})` ahora acepta `{ esAscendente: true }`.
  - El flujo **Desde categoría inferior** abre el modal con ese contexto y conserva el flag hasta el guardado.
  - Si el modal no puede abrirse por permisos, equipo faltante o cupo máximo, el flujo se detiene sin rellenar datos.
  - Se aplicó el mismo control de apertura al flujo **Desde categoría superior**.
- El backend mantiene las validaciones de edad/documentos/cupos; cuando recibe `es_ascendente=true`, omite solo la validación direccional entre categorías.

### Verificación local
- `git pull --ff-only --autostash origin main`
- `node --check frontend/js/jugadores.js`
- `node --check backend/models/Jugador.js`
- `node --check backend/controllers/jugadorController.js`
- `npm run smoke:frontend`

### Pendiente
QA en Render con el caso real: jugador de U40 con edad válida guardado en U50 desde la pestaña **Desde categoría inferior**.

---

## 2026-05-08 — Responsive completo: admin app + portal web público

### Objetivo
Cerrar cobertura responsive de todas las páginas del sistema — tanto la app de gestión (`app-layout`) como el portal web público (`ltc-landing`).

### Admin app — `frontend/css/style.css`

**Bloque `MOBILE QA` (`@media max-width: 900px / 560px`):**
- **iOS auto-zoom** en tablas operativas: `planilla-captura-table input/select`, `planilla-penales-grid input`, `planilla-overtime-grid input`, `tabla-scroll input/select`, `list-table input/select` → `font-size: 16px !important`
- **`grupos-main-tabs` / `grupos-main-tab`** agregados a la regla general de tabs scrollables (`overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none`) — antes solo cubría `partidos-main-tabs`, `jugadores-main-tabs`

**`frontend/director.html`** — nuevo `@media (max-width: 600px)` inline:
- `.btn-gol`: 36×36 → 52×52 px (mínimo táctil Apple: 44px)
- Inputs/selects: `font-size: 16px` (iOS zoom prevention)
- `.action-row` columna, `.btn-action` full-width
- `.share-btns` grid 2×2
- Padding y tipografía compactos

### Portal web público — `frontend/css/portal.css`

**Audit completo sobre:** `index.html`, `portal.html`, `torneos.html`, `planes.html`, `blog.html`, `noticia.html`

Nuevo bloque `MOBILE CIERRE PORTAL` al final de `portal.css`:

| Problema | Breakpoint | Fix |
|----------|-----------|-----|
| iOS auto-zoom búsqueda/select torneos | 700px | `font-size: 16px` en `ltc-torneos-search-wrap input` y `ltc-torneos-select` |
| `ltc-feature-grid` salta 3→1 col (sin paso intermedio) | 980px/640px | 2-col en 980px, 1-col en 640px |
| `portal-category-tabs` sin scroll inercial iOS | 700px | `-webkit-overflow-scrolling: touch; scrollbar-width: none` |
| Hero blob demasiado alto en phones (<480px) | 480px | `ltc-hero-media min-height: 180px`, shape `min(200px, 60vw)` |
| `ltc-hero-actions` no apila en phones muy pequeños | 480px | `flex-direction: column; align-items: stretch`, botones full-width |
| `ltc-team-welcome-groups` 2-col en 390px (~165px/col) | 480px | `grid-template-columns: 1fr` |
| `ltc-about-banner` sin height cap tras 1-col a 980px | 700px | `max-height: 250px; object-fit: cover` |
| `ltc-clientes-section` con 70px padding en móvil | 700px | `padding: 40px 0` |
| `ltc-gallery-card img` 230px en layout 1-col | 700px | `height: 180px` |
| `ltc-plans-hero` padding excesivo en phones | 480px | `padding: 1.8rem 0 0.8rem` |

### Pendiente
QA visual en viewport 390×844 y 768×1024 con datos reales — no verificable en código. Ver `ESTADO_IMPLEMENTACION_SGD.md`.

---

## 2026-05-08 — Jugadores ascendentes en planilla

### Objetivo
Permitir que jugadores inscritos en categorías Sub inferiores suban a jugar en partidos de categorías superiores (Sub más alta) de cualquier equipo, siempre que cumplan la edad mínima de la categoría destino. Es el inverso de la feature "categoría juvenil" ya existente.

### Diseño adoptado
- **Planilla-level** (no inscripción formal): el jugador NO se inscribe en la categoría destino; solo se registra como presente en ese partido específico.
- Nota posterior: desde la regla multi inscripción, `validarDireccionCategoriaPorCedula` ya no bloquea dirección de categoría; las inscripciones formales se validan por edad/documentos/cupos y el bloqueo por equipo se aplica al guardar planilla.
- Los ascendentes se almacenan en el JSONB `partido_planillas.registro_jugadores_local/visitante` con `es_ascendente: true` y `evento_origen_id`.
- La categoría debe tener `permite_ascenso = true` activado por el organizador.

### Implementación aplicada

**Backend — `backend/controllers/eventoController.js`:**
- `asegurarEsquemaEventos()`: migración inline que agrega `permite_ascenso BOOLEAN DEFAULT FALSE` y `max_ascendentes_por_partido INTEGER DEFAULT 2` a la tabla `eventos`.
- `crearEvento()`: destructura y persiste los dos campos (params `$32` y `$33` en el INSERT).
- `actualizarEvento()` (PATCH): maneja `permite_ascenso` y `max_ascendentes_por_partido` con validación.

**Backend — `backend/models/Jugador.js`:**
- Nuevo método estático `buscarAscendentesDisponibles(partidoId)`:
  - Resuelve campeonato, evento destino y `edad_base_objetivo` del partido.
  - Busca todos los jugadores del mismo campeonato en eventos con `edad_base < objetivo`.
  - Filtra en JS los que tienen `calcularEdadPorAnio >= edad_base_objetivo`.
  - Devuelve `{ permite_ascenso, max_ascendentes_por_partido, jugadores[] }`.

**Backend — `backend/models/Partido.js`:**
- `normalizarRegistroJugadoresPlanilla()`: preserva `es_ascendente` y `evento_origen_id` en los registros del JSONB.
- `obtenerPlanilla()`: join con `eventos` para exponer `permite_ascenso` y `max_ascendentes_por_partido` en la respuesta de planilla.
- `guardarPlanilla()`: valida que el número de jugadores con `es_ascendente = true` no supere `max_ascendentes_por_partido` por equipo; lanza `400` si se supera.

**Backend — `backend/controllers/partidoController.js`:**
- Nuevo export `obtenerJugadoresAscendentes`: llama a `Jugador.buscarAscendentesDisponibles(id)` y retorna JSON.

**Backend — `backend/routes/partidoRoutes.js`:**
- Nueva ruta `GET /:id/jugadores-ascendentes` con auth `administrador | organizador | operador_sistema`, posicionada antes de `/:id` para evitar shadowing.

**Frontend — `frontend/eventos.html`:**
- Nuevo select `#evt-permite-ascenso` (No/Sí) con `onchange="actualizarVisibilidadAscenso()"`.
- Nuevo input `#evt-max-ascendentes-por-partido` (min 1, max 10), visible solo cuando `permite_ascenso = true`.

**Frontend — `frontend/js/eventos.js`:**
- `actualizarVisibilidadAscenso()`: muestra/oculta el campo max según el select.
- `crearEvento()`: lee y envía `permite_ascenso` + `max_ascendentes_por_partido`.
- `editarEvento()`: agrega ambos campos al modal y al payload PATCH.

**Frontend — `frontend/planilla.html`:**
- Bloque `#bloque-ascendentes` (oculto por defecto), revelado cuando `permite_ascenso = true`.
- Por cada lado (local/visitante): `<h5>`, input de búsqueda con `oninput`, resultados, y contenedor de seleccionados.

**Frontend — `frontend/css/style.css`:**
- Estilos `.planilla-asc-search`, `.planilla-asc-resultados`, `.planilla-asc-item`, `.planilla-asc-seleccionados`, `.planilla-asc-tag`, `.badge-ascendente`.

**Frontend — `frontend/js/planilla.js`:**
- Estado: `ascendentesDisponiblesCache` y `ascendentesSeleccionados { local, visitante }`.
- `cargarAscendentesDisponibles()`: GET a la API, muestra/oculta el bloque, actualiza títulos con nombres reales de equipos.
- `cargarAscendentesDesdeRegistro()`: al recargar la planilla, parsea los registros con `es_ascendente = true` y reconstituye el estado.
- `filtrarAscendentes(lado)`: búsqueda en tiempo real por nombre o cédula.
- `agregarAscendente(lado, id)` / `quitarAscendente(lado, id)`: gestión del estado.
- `renderAscendentesSeleccionados(lado)`: renderiza tags con badge `ASC` y botón quitar.
- Al guardar: merge de `ascendentesSeleccionados` en `registroJugadoresLocal/Visitante` con `es_ascendente: true`, `evento_origen_id` y `equipo_id = equipo del partido` (para pasar el filtro `equipoIdPermitido`).
- Se integra en `refrescarPlanillaPreservandoFormulario()` reseteando el estado y recargando.
- `window.filtrarAscendentes`, `window.agregarAscendente`, `window.quitarAscendente` expuestos globalmente.

### Pendientes de esta feature
- QA en Render: crear evento con `permite_ascenso = true`, confirmar que la búsqueda devuelve elegibles, agregar ascendente, guardar planilla y verificar el JSONB guardado.

---

## 2026-05-07 — Portal público: fix Equipos, landing organizador y responsive pendiente

### Bloque mobile aplicado — cierre operativo restante

- `frontend/js/core.js`: el menú lateral interno ahora sincroniza `aria-expanded` y `aria-controls`, además de mantener el guard `data-mobile-menu-bound`.
- `frontend/css/style.css`: se agrega bloque **Mobile QA** para `planilla`, `finanzas`, `sorteo`, `eliminatorias`, `pases`, `eventos` y `usuarios`: tablas con scroll táctil, formularios largos a 1 columna, botones full-width en `<=560px`, ruleta escalable, acciones financieras compactas y planilla con captura scrolleable.
- `frontend/css/grupos.css`: se cierra responsive de `gruposgen.html`: acciones, selector de tema, poster, liga, nombres largos, controles de playoff e iframe embebido.
- Verificación HTTP local: `planilla.html`, `finanzas.html`, `gruposgen.html`, `sorteo.html`, `pases.html`, `eventos.html`, `usuarios.html` y `eliminatorias.html` responden `200` desde `http://localhost:5000/`.

Pendiente del cierre:
- QA visual con datos reales en 390x844 y 768x1024. El objetivo ya no es corregir estructura base, sino ajustes finos por contenido real: columnas imprescindibles, nombres largos, botones muy densos y postales exportables.

### Bloque mobile aplicado — pantallas internas de operación

- `frontend/css/style.css`: se agrega una capa responsive común para páginas internas `app-layout` en `<=900px` y `<=560px`: topbar sticky compacta, padding táctil, tarjetas sin desborde, grillas a 1/2 columnas, tabs con scroll horizontal, tablas con scroll táctil y botones de acción a ancho completo en móvil pequeño.
- Se cubren patrones usados por `portal-admin`, `campeonatos`, `equipos`, `jugadores`, `partidos`, `tablas`, `facturacion` y `transmisiones`.
- `frontend/js/core.js`: el menú lateral interno ahora marca el botón con `data-mobile-menu-bound` para evitar doble binding.
- `frontend/facturacion.html`, `frontend/js/transmisiones.js` y `frontend/js/tablasplantilla.js`: se elimina el fallback práctico a `sidebar.open` y se alinea con `sidebar.nav-open`, respetando el binding global.
- Verificación: `node --check` OK para `core.js`, `transmisiones.js` y `tablasplantilla.js`; `npm run smoke:frontend` desde `backend/` queda en `39/39` checks OK.

Pendiente del bloque interno:
- Validación visual real en 390x844 y 768x1024, especialmente modales largos de `facturacion`, tablas anchas de `transmisiones/tablas` y poster exportable de `partidos`.

### Bloque mobile aplicado — portal público y fichas públicas

- `frontend/js/core.js`: nuevo inicializador reusable para el menú público (`ltc-nav-toggle` + `ltc-nav`), evitando que cada página tenga que duplicar lógica.
- `frontend/js/public-pricing.js` y `frontend/portal.html`: protegidos contra doble binding del menú móvil.
- `frontend/index.html`, `frontend/torneos.html`, `frontend/portal.html`, `frontend/planes.html`: botón de menú público con `aria-expanded`.
- `frontend/equipo-publico.html`: se agrega menú móvil y media queries para hero, estadísticas, tabs, nómina, partidos e información en pantallas pequeñas.
- `frontend/jugador-publico.html`: se agrega menú móvil y media queries para hero, estadísticas, tabs, participaciones y ficha.
- `frontend/css/portal.css`: ajustes mobile para contenedores públicos, header, cards de torneo, detalle de campeonato, tablas con scroll táctil y selector de jornadas.

Pendiente del bloque mobile:
- Validación visual real en 390x844 y 768x1024 después del despliegue.
- Continuar con pantallas internas de operación: `portal-admin`, `campeonatos`, `equipos`, `jugadores`, `partidos`, `planilla`, `tablas`, `finanzas`, `facturacion` y `transmisiones`.

### Fix adicional — Ver todos los torneos

- Problema: el botón **Ver todos los torneos** abría `torneos.html`, pero el guard global la trataba como página privada y redirigía a `login.html`.
- Causa: `torneos.html` no estaba incluida en `PUBLIC_PAGES` dentro de `frontend/js/core.js`.
- Solución: se agrega `torneos.html` al set de páginas públicas y se añade smoke `anon-public-torneos` en `backend/scripts/smokeFrontendRoleGuards.js`.
- Verificación: `npm run smoke:frontend` queda en `39/39` checks OK.

### Contexto

Se revisó captura de producción en `ltyc.onrender.com/portal.html`: el tab **Equipos** devolvía `500` en `/api/public/eventos/19/equipos`.

### Implementación aplicada

**Backend — `backend/services/publicPortalService.js`:**
- Se corrige la consulta pública de equipos: la BD real usa `equipos.cabeza_serie`, no `equipos.es_cabeza_serie`.
- Se mantiene la propiedad pública `es_cabeza_serie` en la respuesta para compatibilidad frontend.
- Se separa el cálculo de jugadores y estadísticas de partidos para evitar duplicar goles/PJ por el join con la nómina.

**Landing organizador — `backend/controllers/authController.js` + `frontend/js/portal.js`:**
- `equipos_participantes` ahora incluye `evento_id`, `evento_nombre` y `total_jugadores`.
- Las tarjetas de equipos en `index.html?organizador=ID` enlazan a `equipo-publico.html?id=EQUIPO_ID&evento=EVENTO_ID`.

**Postales de tablas — `frontend/tablasplantilla.html` + `frontend/css/tablasplantilla.css`:**
- Se elimina la imagen de cancha/perspectiva del poster.
- La franja inferior queda dedicada solo a auspiciantes centrados.

**Responsive web/mobile:**
- Queda registrado como pendiente prioritario real. Falta auditoría visual y cierre por módulos en móviles, especialmente para pantallas internas de operación.

### Pendientes inmediatos

- Desplegar en Render y validar que `/api/public/eventos/19/equipos` responda `200`.
- Probar en móvil real `portal.html`, `index.html?organizador=ID`, `equipo-publico.html` y `jugador-publico.html`.
- Abrir bloque de trabajo específico para responsive web/mobile por módulos.

---

## 2026-05-05/06 — Portal público: perfiles de equipo y jugador

### Objetivo

Mostrar en la landing del organizador (y en el portal general) los equipos inscritos en cada campeonato, con páginas de perfil para equipo y jugador: nómina, partidos, estadísticas, tarjetas.

### Implementación aplicada

**Backend — `backend/services/publicPortalService.js`:**
6 nuevas funciones exportadas:
- `listarEquiposPublicosPorEvento(eventoId)` — equipos con totales (jugadores, PJ, GF, GC).
- `obtenerEquipoPublico(equipoId)` — perfil de equipo + eventos + estadísticas globales (PJ/PG/PE/PP/GF/GC).
- `listarJugadoresPublicosPorEquipo(equipoId, eventoId?)` — nómina con goles y tarjetas.
- `listarPartidosPublicosPorEquipo(equipoId, eventoId?)` — partidos del equipo con resultado V/D/E y datos del rival.
- `obtenerJugadorPublico(jugadorId)` — ficha de jugador con equipo, campeonato y estadísticas.
- `listarParticipacionesPublicasJugador(jugadorId)` — partidos donde el jugador registró goles o tarjetas.

**Backend — `backend/controllers/publicPortalController.js`:**
6 nuevos controladores correspondientes.

**Backend — `backend/routes/publicRoutes.js`:**
6 nuevas rutas GET:
- `GET /api/public/eventos/:evento_id/equipos`
- `GET /api/public/equipos/:equipo_id`
- `GET /api/public/equipos/:equipo_id/jugadores`
- `GET /api/public/equipos/:equipo_id/partidos`
- `GET /api/public/jugadores/:jugador_id`
- `GET /api/public/jugadores/:jugador_id/participaciones`

**Frontend — `frontend/equipo-publico.html`** (nuevo):
- URL: `equipo-publico.html?id=EQUIPO_ID&evento=EVENTO_ID&back=URL`
- Hero con logo, colores del equipo, chip de campeonato, nombre, DT y strip de stats (PJ/PG/PE/PP/GF/GC).
- Tab **Jugadores**: grid de tarjetas con foto/avatar, número, nombre, posición, badges (Capitán, goles, amarillas, rojas). Cada tarjeta enlaza a `jugador-publico.html`.
- Tab **Partidos**: lista con fecha, resultado (V/D/E coloreado), rival, estado badge.
- Tab **Información**: tabla clave/valor con DT, staff, contacto, campeonato.

**Frontend — `frontend/jugador-publico.html`** (nuevo):
- URL: `jugador-publico.html?id=JUGADOR_ID&back=URL`
- Hero con foto circular, número badge, colores del equipo, chip con enlace al equipo, nombre y posición.
- Strip de stats: Goles, Partidos, Amarillas, Rojas.
- Tab **Partidos**: historial de partidos donde registró goles o tarjetas, con fecha, jornada, resultado, contribuciones por partido.
- Tab **Ficha**: tabla con datos personales, edad calculada, vínculos a equipo y campeonato.
- Nota informativa: "El sistema aún no lleva registro de titularidad o suplencia."

**Frontend — `frontend/js/portal.js`:**
- Nuevo subtab **Equipos** en cada categoría de evento (carga lazy al hacer clic).
- Función `cargarEquiposTabPortal(eventoId, container)` que fetcha y renderiza grilla de equipos.
- Cada tarjeta de equipo enlaza a `equipo-publico.html` con parámetro `back=` para regreso limpio.

### Limitación documentada

El sistema **no registra titularidad ni suplencia** en partidos. Solo se pueden mostrar partidos donde el jugador tiene goles (`goleadores` table) o tarjetas (`tarjetas` table). Para implementar titular/suplente se necesitará una nueva tabla `planilla_jugadores (partido_id, jugador_id, rol)`.

### Commits
| Hash | Descripción |
|---|---|
| `7fbf1a7` | feat: páginas públicas de equipo y jugador con API REST |
| `e2c3d05` | feat: tab Equipos en portal con carga lazy y enlace a ficha pública |

---

## 2026-05-04 — Módulo de Facturación: Fase 1

### Objetivo

Agregar un módulo de facturación, nota de venta y recibo para que organizadores puedan emitir documentos tributarios a clientes (equipos/participantes) cuando lo soliciten. Contexto Ecuador/SRI.

### Implementación aplicada

**Backend — `backend/models/Facturacion.js`:**
- `asegurarEsquema()` crea inline las 3 tablas si no existen:
  - `facturacion_config`: datos del emisor por organizador (RUC/RISE, razón social, dirección, establecimiento, punto de emisión, % IVA, secuenciales por tipo).
  - `documentos_facturacion`: documento maestro (tipo, serie, secuencial, número completo, datos del receptor, totales, IVA, estado: borrador/emitido/anulado).
  - `documentos_items`: líneas del documento (descripción, cantidad, precio, descuento, subtotal).
- Métodos: `obtenerConfig`, `guardarConfig`, `listarDocumentos`, `obtenerDocumento`, `crearDocumento` (transaccional, genera número secuencial), `actualizarDocumento` (solo borradores), `cambiarEstado`.
- Cálculo automático: subtotal, base imponible, IVA (solo en `factura`), total.
- `nota_venta` y `recibo` no desglosan IVA (contribuyentes RISE / uso interno).

**Backend — `backend/controllers/facturacionController.js`:**
- `obtenerConfig / guardarConfig`: configuración del emisor.
- `listar / obtener / crear / actualizar / emitir / anular`: CRUD con scope por rol (organizador ve solo los suyos).

**Backend — `backend/routes/facturacionRoutes.js`:**
- `GET/PUT /api/facturacion/config`
- `GET/POST /api/facturacion`
- `GET/PUT /api/facturacion/:id`
- `POST /api/facturacion/:id/emitir`
- `POST /api/facturacion/:id/anular`
- Roles: `administrador`, `organizador`.

**Backend — `backend/server.js`:**
- `require('./routes/facturacionRoutes')` registrado en `/api/facturacion`.

**Frontend — `frontend/facturacion.html`:**
- Sidebar con link activo `Facturación`.
- KPIs: facturas/notas/recibos emitidos y total USD.
- Filtros por tipo, estado y campeonato.
- Tabla con badge de tipo y estado, acciones por estado (editar, emitir, anular, ver).
- Modal config emisor: tipo contribuyente, RUC/CI, razón social, nombre comercial, dirección, establecimiento, punto emisión, % IVA.
- Modal nuevo/editar documento: selector de tipo, datos receptor, ítems dinámicos, cálculo en tiempo real de subtotales/IVA/total, observaciones.
- Modal detalle: vista de impresión con datos del emisor, receptor, tabla de ítems y totales.
- Link agregado al sidebar de 21 páginas internas (`admin.html`, `campeonatos.html`, `equipos.html`, etc.).

### Verificación

- `node -e "require('./backend/controllers/facturacionController.js')"` — OK
- `node -e "require('./backend/routes/facturacionRoutes.js')"` — OK
- `node -e "require('./backend/models/Facturacion.js')"` — OK
- `Facturacion.asegurarEsquema()` — tablas creadas en BD local OK
- Tablas verificadas: `facturacion_config`, `documentos_facturacion`, `documentos_items`.

### Pendientes del módulo

- **Fase 2** — Integración con finanzas:
  - Botón "Emitir documento" en estado de cuenta de equipo (`finanzas.html`).
  - Modal pre-llenado con movimientos seleccionados como ítems.
  - Nueva tabla `documentos_pagos (documento_id, movimiento_id)` en `Facturacion.js`.
  - Badge "Documentado" en movimientos ya vinculados.
- **Fase 3** — PDF oficial A4:
  - Logo emisor, datos SRI, receptor, tabla ítems, totales, QR visual.
  - Usar `jsPDF` (ya en proyecto). Botón "Descargar PDF" en modal detalle.
- **Fase 4** — SRI electrónico (futuro):
  - XML según XSD del SRI Ecuador, firma `.p12`, RIDE. Requiere certificado digital del cliente.

### Estado de la BD

- Tablas creadas con `asegurarEsquema()` en BD local (Render las creará al primer request autenticado).
- Sin migración numerada: el esquema es inline en `Facturacion.js`, igual que otros modelos del proyecto.

---

## 2026-05-04 — Resumen de sesión (continuidad desde casa)

### Commits del día
| Hash | Descripción |
|---|---|
| `b53be6b` | feat: transmisiones Fase 2+3 — WebRTC broadcaster/viewer + OBS + compartir en redes |
| `4eee71b` | feat: módulo de facturación Fase 1 — factura, nota de venta y recibo |

### Estado al cerrar sesión
- BD local: alineada, con tablas de facturación creadas.
- Render: transmisiones Fase 2 no probada aún (WebRTC puede fallar en NAT estricto).
- Facturación: operativa en local, Render la recibe al primer `GET /api/facturacion/config` autenticado.

### Dónde continuar (orden sugerido)

**1. Probar Transmisiones en Render** (prioridad inmediata):
- Ingresar a `https://ltyc.onrender.com` con cuenta organizador.
- Crear o abrir una transmisión → "Transmitir video" → compartir URL viewer con otro dispositivo.
- Si WebRTC no conecta por NAT: agregar TURN de Metered.ca en `broadcast.html` y `viewer.html`.
  ```js
  // iceServers a agregar en RTCPeerConnection:
  { urls: "turn:relay.metered.ca:80", username: "...", credential: "..." }
  ```

**2. Facturación Fase 2** (siguiente feature a implementar):
- En `frontend/finanzas.html`: agregar botón "Emitir doc." en la sección `Estado de cuenta equipo`.
- En `backend/models/Facturacion.js`: agregar tabla `documentos_pagos` en `asegurarEsquema()`.
- En `frontend/facturacion.html` o `finanzas.html`: flujo de selección de movimientos → documento.

**3. Facturación Fase 3** (PDF profesional):
- Archivo: `frontend/facturacion.html`, función `imprimirDetalle()` ya existe (usa `window.print()`).
- Reemplazar con generación `jsPDF` para PDF descargable sin depender del print del navegador.

**4. Validación portal público** (cuando haya tiempo):
- `Copa Ciudad de Loja → Abierta` en Render: verificar pestaña Playoff y Resultados.
- Revisar que ningún campeonato muestre "Sin jornada" en la vista pública de eliminatorias.

### Archivos clave del módulo de facturación
| Archivo | Descripción |
|---|---|
| `backend/models/Facturacion.js` | Modelo: esquema, config emisor, CRUD documentos |
| `backend/controllers/facturacionController.js` | Controlador REST |
| `backend/routes/facturacionRoutes.js` | Rutas `/api/facturacion` |
| `backend/server.js` línea ~107 | `app.use("/api/facturacion", facturacionRoutes)` |
| `frontend/facturacion.html` | UI completa: listado, config emisor, nuevo doc, detalle |

---

## 2026-05-03 — Transmisiones Fase 2: WebRTC broadcaster + viewer público

### Objetivo

Permitir transmitir video en vivo directamente desde el navegador (cámara o pantalla compartida) sin necesidad de OBS ni software externo. Cualquier persona con el enlace puede ver el stream en tiempo real.

### Implementación aplicada

**Backend — `backend/services/socketService.js`:**
- Se añadió el mapa `webrtcBroadcasters` (transmision_id → socket.id) para rastrear al broadcaster activo por transmisión.
- Nuevos handlers Socket.io para señalización WebRTC:
  - `webrtc:broadcaster-join` — el broadcaster anuncia presencia; el servidor notifica a viewers ya conectados.
  - `webrtc:viewer-join` — el viewer entra; el servidor notifica al broadcaster para que cree oferta y confirma al viewer si hay broadcaster.
  - `webrtc:offer / webrtc:answer / webrtc:ice` — relay genérico dirigido a socket.id destino.
  - `disconnect` — limpia el mapa y emite `webrtc:broadcaster-left` a la sala.
- `actualizarConteoViewers(transmision_id)` calcula la cantidad de viewers reales (total sala − 1 broadcaster).

**Backend — `backend/controllers/transmisionController.js`:**
- Nueva función `obtenerTransmisionViewer(req, res)` — endpoint público que devuelve únicamente datos seguros (sin overlay_token, sin director_token): id, título, descripción, plataforma, url_publica, estado, fechas, nombres y logos de equipos.

**Backend — `backend/routes/publicRoutes.js`:**
- Nueva ruta `GET /api/public/transmisiones/:id` → `obtenerTransmisionViewer`.
- Puesta ANTES de `/transmisiones/destacadas` para evitar colisión de rutas.

**Frontend — `frontend/broadcast.html`** (nuevo, requiere auth organizador/operador/administrador):
- Selector de fuente: cámara (`getUserMedia`) o pantalla (`getDisplayMedia`) con toggle de audio.
- Vista previa local en `<video>`.
- Gestión multi-peer: Map `peerConns` (viewer_id → RTCPeerConnection); para cada viewer nuevo se crea oferta independiente.
- ICE servers: STUN Google público (`stun.l.google.com:19302`).
- Al detener: cierra todos los PeerConnections, libera tracks del stream.
- Muestra URL pública de viewer (`viewer.html?tx=ID`) con botón copiar.
- Enlace de vuelta al director (`director.html?tx=ID`).

**Frontend — `frontend/viewer.html`** (nuevo, público sin auth):
- Carga info del partido vía `/api/public/transmisiones/:id` (equipos, título, plataforma).
- Badge "EN VIVO" animado cuando el stream está activo.
- Se conecta a Socket.io y emite `webrtc:viewer-join`.
- Cuando recibe oferta WebRTC: crea `RTCPeerConnection`, asigna `srcObject` al `<video>`.
- Fallback YouTube: si el broadcaster se desconecta y la transmisión tiene `url_publica` válida (YouTube), convierte a embed URL y muestra iframe automáticamente.
- `convertirAEmbed(url)` extrae el ID de video de YouTube y genera la URL de embed.

**Frontend — `frontend/director.html`** (modificado):
- Card nueva "Transmitir video en vivo" con botón `btn-ir-broadcast` → `broadcast.html?tx=ID`.
- El ID se rellena automáticamente al conectar la transmisión.

**Frontend — `frontend/js/transmisiones.js`** (modificado):
- `btnViewer`: botón rojo (ojo) que aparece únicamente en filas con estado `en_vivo`; abre `viewer.html?tx=ID` en pestaña nueva.

### Verificación

- `node -e "require('./backend/services/socketService.js')"` — OK
- `node -e "require('./backend/controllers/transmisionController.js')"` — OK (obtenerTransmisionViewer exportado)
- `node -e "require('./backend/routes/publicRoutes.js')"` — OK

---

## 2026-05-03 — Transmisiones Fase 3: instrucciones OBS + compartir en redes

### Objetivo

Añadir al panel de director dos funcionalidades complementarias: una guía colapsable para configurar OBS y botones para compartir la transmisión en redes sociales con texto auto-generado.

### Implementación aplicada

**`frontend/director.html`:**
- Card **"¿Cómo agregar a OBS?"** (colapsable):
  - Lista `<ol>` con 7 pasos: abrir OBS → Sources → Browser Source → pegar URL → dimensión 1280×180 → activar "Shutdown when not visible" → OK.
  - Nota: el overlay se actualiza automáticamente sin reiniciar OBS.
  - `toggleInstrucciones()` con chevron animado (CSS `transform: rotate(180deg)`).
- Card **"Compartir"**:
  - `actualizarSharePreview(tx)` construye el mensaje con nombre de equipos, título y URL pública (`tx.url_publica` o `location.origin`).
  - `compartir(red)` abre las URLs de share de WhatsApp, Facebook, Twitter/X, o copia al portapapeles.
  - Vista previa del texto en una `div.share-preview` que el organizador puede leer antes de compartir.
- Variable global `txInfoGlobal` para acceso desde funciones de compartir sin pasar parámetros.

---

## 2026-05-03 — Fix: parámetro `tipo` en botón "Postales" de tablas.html

### Problema detectado

Al hacer clic en el botón "Postales" en `tablas.html`, `tablasplantilla.html` siempre abría en el tab "Posiciones" sin importar en cuál de los cuatro tabs estaba el usuario (Posiciones / Goleadores / Tarjetas / Fair Play).

### Causa

`actualizarBotonPostales()` en `tablas.js` construía la URL con parámetros `campeonato` y `evento` pero no incluía el tab activo. `tablasplantilla.js` no leía ningún parámetro `tipo` en su bloque de inicialización.

### Implementación aplicada

**`frontend/js/tablas.js`:**
- Nueva variable `let tablasTabActual = "tab-posiciones"`.
- Nuevo mapa `TABLAS_TAB_A_TIPO` que convierte IDs de tab a valores `tipo` (`"tab-goleadores"` → `"goleadores"`, etc.).
- `cambiarTablasTab(tabId)` ahora actualiza `tablasTabActual` y llama `actualizarBotonPostales()` en cada cambio de tab.
- `actualizarBotonPostales()` añade `tipo` a los parámetros de la URL si no es el valor por defecto (`"posiciones"` se omite para URLs más limpias).

**`frontend/js/tablasplantilla.js`:**
- Bloque de init ahora lee `tipo` de `RouteContext` y `URLSearchParams`.
- Si el tipo es válido (`posiciones/goleadores/tarjetas/fair_play`), activa el tab correspondiente (`data-tipo="..."`) y actualiza `tipoActual` antes de cargar datos.
- La activación del tab ocurre antes de `cargarDatos()` para que `actualizarContenidoPoster()` renderice el tipo correcto desde el primer ciclo.

---

## 2026-05-02 — Planilla PDF: separación visual entre etiqueta y valor

### Problema detectado

- Al quitar líneas y placeholders, algunas celdas de cabecera quedaban con el texto pegado:
  - `Categoria:SENIOR`
  - `Jornada:Jornada 4`
- Además, en la vista previa HTML el criterio visual no estaba centralizado.

### Implementación aplicada

- `frontend/js/planilla.js`
  - Se agregó `etiquetaReportePlanilla()` para normalizar el rótulo con `:`.
  - Se agregó `renderCampoMetaReportePlanilla()` para renderizar campos de cabecera como:
    - etiqueta,
    - separación fija,
    - valor o espacio libre.
  - La cabecera oficial y la vista previa resumen ahora usan el mismo patrón de campo.
  - En el PDF, `celdaMetaPdf()` ahora:
    - alinea etiqueta y valor a la izquierda,
    - agrega separación real entre columnas internas,
    - deja el área restante de la celda disponible para llenado manual.
- `frontend/css/style.css`
  - Se agregó `.planilla-meta-field` para mantener rótulo y área de valor alineados sin pegarse.

### Verificación

- `node --check frontend/js/planilla.js`
- `git diff --check`

---

## 2026-05-02 — Planillas: campos no llenados salen vacíos en reportes

### Objetivo

Evitar que los reportes de planilla impriman líneas de relleno o textos de placeholder cuando no se llenan datos operativos.

### Implementación aplicada

- `frontend/js/planilla.js`
  - Se agregó `valorReportePlanilla()` para normalizar valores vacíos en reportes.
  - En vista previa oficial, vista previa resumen y PDF, ahora quedan vacíos:
    - fecha/hora no definidas,
    - cancha/ciudad no definidas,
    - árbitro central,
    - línea 1 / línea 2,
    - delegado,
    - número visible de partido,
    - jornada sin dato,
    - dirigente/director técnico.
  - Se eliminaron placeholders visibles tipo `________________`, `Por definir`, `--:--`, `#-`, `Jornada -` y `-` en la salida del reporte.
  - Ajuste posterior: en el PDF los rótulos de la cabecera quedan alineados a la izquierda y el resto de cada celda queda libre para llenado manual en cancha, sin imprimir líneas de relleno.
  - Las líneas de firma se conservan porque son espacios operativos para firma, no datos faltantes.

### Verificación

- `node --check frontend/js/planilla.js`
- `git diff --check`

---

## 2026-05-02 — Planillas: orden alfabético por apellido en todos los deportes

### Objetivo

Ordenar los planteles de las planillas en forma alfabética por `apellido` para todos los tipos de deporte/formato disponibles, sin priorizar capitán ni número de camiseta.

### Implementación aplicada

- `backend/models/Jugador.js`
  - `obtenerPorEquipo()` ahora devuelve jugadores ordenados por:
    - apellido normalizado,
    - nombre,
    - `id` como desempate estable.
  - Se eliminó la prioridad visual previa de `es_capitan DESC` para que el orden de planilla sea estrictamente alfabético por apellido.
- `frontend/js/planilla.js`
  - Se agregó comparador `compararJugadoresPorApellidoPlanilla()`.
  - Se agregó `ordenarJugadoresPorApellidoPlanilla()` y `ordenarPlantelesPlanilla()`.
  - El orden se refuerza en:
    - plantel lateral,
    - tabla de captura oficial,
    - vista previa resumen,
    - vista previa oficial,
    - PDF,
    - Excel/lista de jugadores.

### Verificación

- `node --check backend/models/Jugador.js`
- `node --check frontend/js/planilla.js`

---

## 2026-05-01 — Continuidad: planilla PDF, documentación y checks rápidos

### Contexto

Se retomó el proyecto revisando documentación, pendientes y cambios locales abiertos. La continuidad inmediata quedó centrada en `frontend/js/planilla.js`, con dos PDFs de prueba generados:

- `docs/planillaConObservaciones.pdf`
- `docs/planillaSinObservaciones.pdf`

### Estado revisado

- `frontend/js/planilla.js` tiene cambios locales acotados a:
  - mostrar `Categoría` en encabezado web, vista previa oficial/resumen y PDF,
  - imprimir valores reales de convocatoria (`P/S`) en vista previa/PDF cuando el formato lo permite,
  - mantener helper único `obtenerCategoriaPlanilla()` para evitar diferencias entre vistas.
- Los PDFs nuevos tienen cabecera válida `%PDF-1.3`, pero en el entorno local no hay herramientas PDF instaladas (`pdfinfo`, `pdftotext`, `mutool`, `magick` o navegador headless en PATH) para extraer texto o hacer comparación visual automatizada desde consola.
- Se validó sintaxis con:
  - `node --check frontend/js/planilla.js`
  - `node --check frontend/js/tablasplantilla.js`
  - `node --check frontend/js/transmisiones.js`
- Se reparó el smoke frontend de roles:
  - `backend/scripts/smokeFrontendRoleGuards.js` ahora simula `document.documentElement` con APIs DOM suficientes para el `core.js` actual,
  - la página por defecto del rol `administrador` se actualizó a `admin.html`,
  - verificación final: `npm run smoke:frontend` con `38/38` aserciones correctas.

### Limpieza documental aplicada

- `docs/ESTADO_IMPLEMENTACION_SGD.md` tenía 2 bytes nulos y `rg` lo detectaba como archivo binario.
- Se eliminaron esos bytes y se corrigieron las referencias dañadas:
  - `056_gastos_operativos.sql`
  - `057_fix_fk_on_delete_set_null.sql`
- Verificación posterior: 0 bytes nulos.

### Pendientes inmediatos

- [ ] Validar visualmente en navegador/Render los PDFs con y sin observaciones:
  - categoría visible,
  - columnas `P/S` según formato,
  - fútbol 7/8/9 en una hoja cuando corresponde,
  - fútbol 11 sin regresión visual.
- [ ] Decidir si los PDFs de prueba deben versionarse como evidencia o mantenerse solo como artefactos locales.
- [ ] Ejecutar QA real de postales de tablas:
  - export PNG/PDF,
  - auspiciantes reales,
  - Goleadores / Tarjetas / Fair Play,
  - tema `Torneo`.
- [ ] Probar integración real de transmisiones Fase 1:
  - crear transmisión,
  - abrir `director.html`,
  - abrir `overlay.html` como Browser Source,
  - confirmar actualización por Socket.io.

---

## 2026-04-24 — Postales de Tablas: fixes visuales y UX completos

### Contexto
Sesión de prueba y corrección del módulo de postales (`tablasplantilla.html`) en producción (`ltyc.conrender.com`). Se detectaron y corrigieron 7 problemas distintos.

### Fixes implementados

#### 1. Botón "Postales" en `tablas.html` sin parámetros (`858c033`)
**Problema:** al hacer clic en "Postales" desde `tablas.html`, se abría `tablasplantilla.html` en blanco; el usuario tenía que re-seleccionar campeonato y categoría manualmente.
**Fix (`frontend/js/tablas.js`):** nueva función `actualizarBotonPostales()` que actualiza el `href` del botón con `?campeonato=X&evento=Y`. Se llama al cambiar campeonato, al cambiar categoría, al terminar de cargar tablas y en `DOMContentLoaded`. `tablasplantilla.js` ya leía URL params para pre-seleccionar.

#### 2. Layout header roto cuando no hay logo (`e0a30f3`)
**Problema:** el logo del campeonato arrancaba con `style="display:none"`, lo que sacaba el elemento del flujo CSS Grid. Los títulos y el año se desplazaban a las columnas incorrectas.
**Fix:** nueva clase CSS `.sin-logo` con `visibility:hidden; border:transparent` en lugar de `display:none`. Se agregaron `grid-column` explícitos al logo (col 1), títulos (col 2) y año (col 3). JS usa `classList.toggle("sin-logo")`. `onerror` en el img también aplica `.sin-logo`.

#### 3. Márgenes del banner "TABLA GENERAL" (`e0a30f3`)
**Fix:** `margin: .4rem [sides] .6rem` en `.tblp-title-strip` para separar visualmente el banner del header y del contenido.

#### 4. Nombres de equipos truncados (`cc63a4c` → `7103e90`)
**Problema:** `table-layout:fixed` + `max-width` en px fijo aplastaba la columna Equipo a ~2-3 caracteres visibles.
**Fix final:**
- `table-layout: auto` → el browser calcula anchos; columnas numéricas con `white-space:nowrap` son compactas
- `.tblp-equipo-nombre`: eliminado `max-width`, reemplazado por `flex:1; min-width:0`
- `.tblp-equipo-cell`: `min-width:0` para que el flex container pueda comprimirse
- `td.col-equipo`: `max-width:1px` activa el overflow del flex

#### 5. Imagen de cancha — perspectiva incorrecta (`cc63a4c` → `7103e90`)
**Problema:** `object-position: center 35%` mostraba el cielo y graderías, no el campo/pelota.
**Fix:** `object-position: center 65%` → muestra el campo verde en perspectiva con arco y pelota.

#### 6. Imagen de cancha personalizable por el organizador (`a160d67`, `7f77b67`)
- Commiteado `frontend/assets/ltc/cancha_fondo.jpg` como imagen predeterminada
- Reemplazada decoración CSS dibujada por `<img class="tblp-field-img">` con fallback `onerror`
- Nueva fila "**Cancha:**" en controles con 3 opciones:
  - **Predeterminada** → restaura `assets/ltc/cancha_fondo.jpg`
  - **Personalizar** → upload de cualquier imagen (aplicada vía `createObjectURL`)
  - **Restablecer** → aparece tras subir imagen custom; vuelve a la predeterminada

#### 7. Auspiciantes no aparecían (`7103e90`)
**Problema:** `cargarAuspiciantes` filtraba `.filter((a) => a.logo_url)` — si los auspiciantes del campeonato no tienen logo subido, el footer quedaba oculto.
**Fix:**
- Eliminado el filtro; se itera toda la lista
- Con logo → `<img class="tblp-sponsor-logo">`
- Sin logo, con nombre → `<span class="tblp-sponsor-nombre">` (borde suave, tipografía del tema)
- Footer visible con cualquier combinación de sponsors

### Archivos modificados
| Archivo | Cambios |
|---|---|
| `frontend/js/tablas.js` | `actualizarBotonPostales()` — link dinámico a postales |
| `frontend/tablasplantilla.html` | clase `sin-logo`, fila "Cancha:", `<img>` estadio |
| `frontend/js/tablasplantilla.js` | logo visibility, cancha personalizable, sponsors sin logo |
| `frontend/css/tablasplantilla.css` | grid-column header, table-layout:auto, flex nombres, object-position, `.tblp-sponsor-nombre` |
| `frontend/assets/ltc/cancha_fondo.jpg` | imagen de estadio predeterminada (nueva) |

### Commits de la sesión
| Hash | Descripción |
|---|---|
| `858c033` | feat: botón Postales pasa campeonato+evento a tablasplantilla |
| `e0a30f3` | fix: layout header con/sin logo y márgenes title strip |
| `a160d67` | asset: imagen estadio fondo cancha |
| `cc63a4c` | fix: nombres equipo + imagen estadio desde archivo |
| `7f77b67` | feat: cancha personalizable por el organizador |
| `7103e90` | fix: nombres completos, cancha en perspectiva, auspiciantes |

### Estado al cierre
- Poster funcional en producción con: fondo amarillo/deportivo, logo campeonato, año, banner "TABLA GENERAL", tabla con nombres completos, imagen estadio en perspectiva, auspiciantes (logo o nombre)
- 7 fondos predefinidos + fondo personalizado (imagen)
- Cancha predeterminada + cancha personalizable
- Export PNG y PDF operativos

### Pendientes próxima sesión
- [ ] **Probar export PNG/PDF** con datos reales y verificar que la imagen de cancha y los logos se incrustan correctamente en el archivo descargado
- [ ] **Validar con auspiciantes reales** — confirmar que el footer de sponsors aparece al cargar el campeonato "Interjorgas Financiero"
- [ ] **Probar Goleadores, Tarjetas y Fair Play** — verificar que los 4 tipos de tabla se renderizan bien en el poster
- [ ] **Tema "Torneo"** — probar con un campeonato que tenga `color_primario/secundario/acento` configurados
- [ ] **Playoff/Eliminatorias** — validación operativa del sembrado interleaved con datos reales
- [ ] Pruebas integrales del flujo completo: `tablas.html` → Buscar → Postales → Exportar

---

## 2026-04-23 — Sesión 2: Postales de Tablas — diseño deportivo completo

### Objetivo
Implementar página `tablasplantilla.html` para crear y exportar postales visuales (PNG/PDF) de las tablas de posiciones, goleadores, tarjetas y fair play, replicando un diseño "deportivo" con fondo amarillo, banner pill, badges de posición y decoración cancha de fútbol.

### Archivos modificados

#### `frontend/tablasplantilla.html`
- Fondo inicial del poster cambiado de `fondo-nocturno` a **`fondo-deportivo`** (amarillo).
- Swatch "Deportivo" agregado como **primera opción** en el selector de fondos.
- Columna derecha del header poster: reemplazado `tblp-tipo-badge` por **`tblp-year`** (año del campeonato, llenado dinámicamente por JS).
- Añadido **`tblp-title-strip`** estático (banner pill) entre header y contenido; el JS actualiza su texto al cambiar de tab.
- Añadida **decoración cancha CSS** (`tblp-field-deco` + `tblp-field-ball`) entre contenido y footer de auspiciantes.

#### `frontend/css/tablasplantilla.css` — reescritura completa
- **7 temas** definidos con CSS variables: `deportivo` (amarillo, predeterminado), `nocturno`, `clasico`, `azul`, `vinotinto`, `verde`, `torneo`.
- Variables por tema: `--p-bg`, `--p-color`, `--p-card-bg/border/text`, `--p-accent`, `--p-row-even/odd`, `--p-badge-bg/color`, `--p-title-bg/color`, `--p-col-gf/gc/pts/dg`, `--p-sponsors-bg/color`.
- **Header 3 columnas** (logo | títulos | año): `grid-template-columns: auto 1fr auto`.
- **`.tblp-year`**: año grande en la columna derecha.
- **`.tblp-title-strip`**: franja pill `border-radius:999px` para nombre de tabla.
- **`.tblp-pos-badge`**: ovalo con `--p-badge-bg/color` en columna de posición.
- **Columnas con tono diferenciado**: `.col-gf`, `.col-gc`, `.col-pts`, `.col-dg`.
- **`.tblp-field-deco`**: campo verde CSS con líneas (gradients lineales/radiales) y círculo central.
- **`.tblp-field-ball`**: pelota de fútbol CSS centrada en la cancha.
- **`.tblp-poster-footer`**: franja auspiciantes con `--p-sponsors-bg`.

#### `frontend/js/tablasplantilla.js`
- `fondoActual` inicializado a `"deportivo"`.
- `aplicarFondo()`: array de fondos incluye `fondo-deportivo`; fallback al quitar imagen custom usa `"deportivo"`.
- `actualizarContenidoPoster()`: actualiza el texto del `#tblp-title-strip` según tab activo (`Tabla General`, `Tabla de Goleadores`, etc.).
- `actualizarHeaderPoster()`: extrae año de `camp.fecha_inicio` y rellena `#tblp-year`.
- `renderPosterPosiciones()`: usa `tblp-pos-badge`, `tblp-poster-body`, `tblp-tabla-wrap`, clases `col-pos/col-equipo/col-gf/col-gc/col-dg/col-pts`.
- `renderPosterGoleadores()`, `renderPosterTarjetas()`, `renderPosterFairPlay()`: idem — envueltos en `tblp-poster-body` + `tblp-tabla-wrap`, columnas con clases semánticas.

### Commits
| Hash | Descripción |
|------|-------------|
| `a528798` | feat: página de postales exportables de tablas (tablasplantilla) |
| `538a6df` | feat: postales de tablas con diseño deportivo completo |

### Pendientes próxima sesión
- [ ] Probar en browser con datos reales (campeonato + categoría cargada).
- [ ] Validar export PNG y PDF con los 4 tipos de tabla.
- [ ] Verificar tema "Torneo" con colores reales del campeonato (`color_primario/secundario/acento`).
- [ ] Playoff/Eliminatorias: validación operativa del sembrado interleaved con datos reales.

---

## 2026-04-23 — Módulo Liga: poster con temas visuales + verificación backlog

### Cambios implementados
- **`frontend/gruposgen.html`**: agrega card wrapper (`poster-liga-card`) con header "Equipos inscritos" y `<span id="poster-liga-count">` dentro de `poster-liga`. La exportación PNG/PDF existente (`zona-grupos-export`) ya captura esta sección sin cambios adicionales.
- **`frontend/js/gruposgen.js`** (`cargarEquiposLiga`): actualiza el contador `poster-liga-count` con el número de equipos cargados.
- **`frontend/css/grupos.css`**: añade estilos para `.poster-liga-card` y `.poster-liga-card-head` usando CSS variables del tema (`--poster-card-bg`, `--poster-card-border`, `--poster-card-text`). Agrega overrides `.poster .team-row` y `.poster .team-logo` para que los bordes y fondos sean theme-aware en los tres temas (oscuro, clásico, torneo).

### Verificaciones de backlog (sin cambio de código)
| Ítem | Estado |
|------|--------|
| auto-programar slots sin partido_id | ✅ `programarSlot` crea el registro y lo vincula |
| Playoff fecha/hora/cancha en portal | ✅ `renderEliminatoriasPortal` líneas 1716-1721 |
| Tema visual `jornadasplantilla.html` | ✅ `aplicarTemaJornada()` + CSS variables |
| Exportación PNG/PDF bracket | ✅ `exportarEliminatoriaPNG/PDF` + html2canvas/jspdf |

### Commits
`feat: poster de liga con card wrapper, conteo y temas visuales theme-aware`

---

## 2026-04-22 — Sesión 2 (noche): UX Transmisiones + fix categorías Infanto-Juveniles

### 1. Mejora UX módulo Transmisiones (`e5a864a`)

**Problema reportado:** la página `transmisiones.html` abría en el tab "En vivo" (vacío el 99% del tiempo), no había explicación del flujo, no había botón para crear ni guía.

**Cambios en `frontend/transmisiones.html` + `frontend/js/transmisiones.js`:**

- **Guía colapsable** al inicio: explica el flujo de 3 pasos (1. Configurar desde Partidos → 2. Panel Director → 3. Overlay OBS).
- **Tab por defecto cambiado a "Todas"** (antes era "Activas" / En vivo).
- **Contadores de badge** en cada tab: Todas / 🔴 En vivo / Programadas, se actualizan al cargar datos.
- **Botón "Nueva transmisión"** junto al selector de campeonato; enlaza a `partidos.html?campeonato=ID` con el campeonato ya cargado.
- **Auto-selección de campeonato** si solo existe uno en el sistema.
- **Href del botón "Nueva transmisión"** se actualiza dinámicamente al cambiar el campeonato.
- **Estados vacíos enriquecidos**: icono + título + mensaje y botón de acción contextual por tab (Todas / En vivo / Programadas).
- **Estado vacío inicial**: si no hay campeonato seleccionado, muestra mensaje claro "Selecciona un campeonato".

### 2. Fix crítico + UX: categorías Infanto-Juveniles (`8a30eea`)

**Problema reportado:** al crear una categoría "SUB 4", el campo "Fecha de corte de edad" no aparecía en el formulario. El backend rechazaba la creación con error 400.

**Causa raíz (doble bug en `frontend/js/eventos.js` línea 130):**
- Los bytes `\b` (word boundary) estaban almacenados como `0x08` (carácter de control backspace) en el archivo.
- Los `\s` (whitespace) estaban como `s` sin backslash.
- Resultado: la regex `/\b(?:sub|u)s*-?s*(4|6|8|...)\b/` nunca detectaba "SUB 4" (con espacio).

**Fix del regex:** reescritura byte a byte para dejar `/\b(?:sub|u)\s*-?\s*(4|6|8|10|12|14|16|17|18|19)\b/`.

**Reemplazo del enfoque de auto-detección por nombre → selector explícito:**

- **Nuevo selector "Tipo de categoría por edad"** al inicio del formulario:
  - `Libre / Sin restricción de edad`
  - `Infanto-Juvenil (Sub-4 a Sub-19)` → despliega sub-selector + fecha de corte
  - `Veteranos (Sub-30 a Sub-60)` → muestra cupos/diferencia juvenil
- **Selector Sub-N** (Sub-4, Sub-6, Sub-8, Sub-10, Sub-12, Sub-14, Sub-16, Sub-17, Sub-18, Sub-19): al elegir, auto-rellena el nombre con "Sub N". El usuario puede añadir sufijo (ej: "Sub 8 Varones").
- **Campo "Fecha de corte"** ahora aparece visible e inmediatamente debajo del selector Sub-N (marcada con `*` de requerido).
- Al crear exitosamente, el formulario resetea tipo, sub-edad y fecha de corte.

### Commits de esta sesión
| Hash | Descripción |
|------|-------------|
| `e5a864a` | feat: mejora UX módulo transmisiones — guía, tabs, contadores y estados vacíos |
| `8a30eea` | fix: categorías infanto-juveniles — selector explícito, regex corregida |

---

## 2026-04-22 — Transmisiones Fase 1: navegación director ↔ lista

### Cambios
- **`frontend/js/transmisiones.js`**: botón morado (ícono `fa-sliders-h`) en la tabla de transmisiones que abre `director.html?tx=ID` para estados `programada`, `borrador` o `en_vivo`.
- **`frontend/director.html`**: flecha de regreso (`fa-arrow-left`) en el header que navega a `transmisiones.html`.

### Verificación de arquitectura (sin cambios de código)
- Socket.io (`socket.io@^4.8.3`) está en las dependencias del backend.
- `overlay.html` se sirve como archivo estático sin barrera de auth.
- `/api/public/overlay/:token` registrado en `publicRoutes.js` (sin auth).
- `director.html` lee `?tx=` desde la URL y llama `cargarTransmision()` automáticamente en `DOMContentLoaded`.
- `programarSlot` crea un registro en `partidos` cuando `partido_id` es null (ítem 782 del backlog cubierto).
- La función `esPartidoConResultadoPortal` excluye correctamente `suspendido`, `pendiente` y `aplazado` del tab Resultados (ítem de filtrado verificado).

### Commit
`871b7ee` feat: acceso directo al panel de director desde lista de transmisiones

---
## 2026-04-21 — Fix: portal Copa Ciudad de Loja — 8vos pendientes y Sub+40 sin resultados

### Síntoma 1 — Abierta: 8vos de final se mostraban como "pendientes"
- En el portal, la categoría Abierta (evento 8) mostraba los 8 partidos de 8vos con `estado=pendiente`
  aunque los resultados ya estaban registrados.
- Causa: los slots en `partidos_eliminatoria` tenían `ganador_id` y resultados correctos,
  pero los registros correspondientes en `partidos` (IDs 4368-4375) seguían con `estado='pendiente'` y 0-0.
- El portal usa `partidos.estado` para decidir si mostrar como "finalizado" o "pendiente".

### Fix — migración 066 (`database/migrations/066_fix_bracket_slots_finalizado.sql`)
```sql
UPDATE partidos p
SET estado = 'finalizado',
    resultado_local = pe.resultado_local,
    resultado_visitante = pe.resultado_visitante,
    updated_at = NOW()
FROM partidos_eliminatoria pe
WHERE pe.partido_id = p.id
  AND pe.ganador_id IS NOT NULL
  AND pe.resultado_local IS NOT NULL
  AND pe.resultado_visitante IS NOT NULL
  AND p.estado = 'pendiente';
```
- Idempotente: solo actualiza partidos que aún estén `pendiente` con slot ya resuelto.
- En producción actualizará los 8 slots de Abierta 8vos (IDs 4368-4375).

### Síntoma 2 — Sub+40: tab "Resultados" no mostraba 8vos ni 4tos
- Los slots del bracket de Sub+40 (evento 9) tienen `partido_id` apuntando a registros
  de `partidos` con `evento_id` distinto de 9.
- Por eso, `/api/public/eventos/9/partidos` devuelve solo las 9 jornadas regulares (86 partidos).
- El tab "Resultados" usaba solo esos 86 partidos → no veía los 8vos/4tos finalizados.
- El tab "Playoff" SÍ los mostraba (endpoint `/eliminatorias` usa `partidos_eliminatoria.evento_id`).

### Fix — `frontend/js/portal.js` — `enriquecerColeccionesPortal` (commit `a3d9359`)
Después de construir `rondasEnriquecidas`, se recogen los slots cuyo `partido_id` no
está en el endpoint regular y se agregan como "partidos virtuales" al array de partidos:
```javascript
const slotsHuerfanos = rondasEnriquecidas.flatMap(ronda =>
  ronda.partidos
    .filter(slot => !partidosPorId.has(Number.parseInt(slot?.partido_id, 10)))
    .map(slot => ({ ...slot, id: slot?.partido_id, equipo_local_logo_url: slot?.equipo_local_logo, ... }))
);
return { partidos: [...partidosEnriquecidos, ...slotsHuerfanos], ... };
```
- Los slots con `estado='finalizado'` pasan el filtro `esPartidoConResultadoPortal` → aparecen en Resultados.
- Los slots `pendiente` (semifinal futura, etc.) también aparecen en Jornadas como partidos próximos.

### Commits de esta sesión
| Hash | Descripción |
|------|-------------|
| `a3d9359` | fix: portal Copa Loja — 8vos pendientes y resultados Sub+40 |

---

## 2026-04-21 — Fix: fechas de partidos en portal organizador (desfase UTC-5)

### Síntoma
En el dashboard del organizador (`portal-admin.html`), los partidos mostraban
la fecha un día anterior a la fecha real.

### Causa raíz
`frontend/js/dashboard-organizador.js` — función `formatearFecha()`:

```javascript
// ANTES (buggy)
const d = new Date(String(f).includes("T") ? f : f + "T00:00:00");
```

El campo `fecha_partido` (`DATE` en PostgreSQL) es serializado por el driver `pg`
como `"2025-12-27T00:00:00.000Z"`. Al contener `"T"`, el código usaba el string
completo con zona UTC (`Z`). `new Date("...Z")` = UTC medianoche = **día anterior
a las 19:00 en Ecuador (UTC-5)** → `toLocaleDateString` mostraba el día incorrecto.

### Fix (`frontend/js/dashboard-organizador.js`, commit `ebadd78`)

```javascript
// AHORA (correcto)
const ymd = String(f).slice(0, 10);           // extrae "YYYY-MM-DD" ignorando la parte T y Z
const [y, m, d] = ymd.split("-").map(Number);
const dt = new Date(y, m - 1, d);             // hora local, sin desfase UTC
return dt.toLocaleDateString("es-EC", { weekday: "short", day: "2-digit", month: "short" });
```

### Por qué solo este archivo
- `portal.js` ya tenía `parseFechaLocalPortal()` con regex que extrae `YYYY-MM-DD` → correcto.
- `partidos.js` usa `normalizarFechaISO()` que retorna el string sin construir `Date` → correcto.
- Solo `dashboard-organizador.js` tenía el patrón incorrecto.

### Patrón correcto para fechas DATE de PostgreSQL en frontend (UTC-5 Ecuador)
```javascript
// ✅ Siempre extraer YYYY-MM-DD antes de construir un Date
const [y, m, d] = String(fecha).slice(0, 10).split("-").map(Number);
const dt = new Date(y, m - 1, d); // hora local
```

---

## 2026-04-18 - Planilla PDF fútbol 8/9: modo compacto para todos los formatos no-fútbol11

### Objetivos de la sesión
Corregir desbordamiento de página en planillas PDF de fútbol 8 y fútbol 9:
- Ambos formatos usaban modo NORMAL (márgenes amplios, `_espacioFijo=490`) con < 24 filas
- En modo normal la estimación de espacio fijo era incorrecta → filas se derramaban a pág 2
- Solución: cualquier formato que no sea fútbol 11 usa siempre modo compacto

### Cambios en `frontend/js/planilla.js`

#### Modo compacto — cobertura extendida (línea ~5207)
- **Antes**: `modoCompactoPdf = esFutbol7 || totalFilasImpresion >= 24`
  → Fútbol 8/9 con 18 filas (< 24) caía en modo NORMAL → overflow
- **Ahora**: `modoCompactoPdf = !arbitraje.esFutbol11 || totalFilasImpresion >= 24`
  → Todos los formatos no-fútbol11 (f7, f8, f9, f6, f5, sala, indor, basquetbol) siempre compactos
  → Fútbol 11 con < 24 filas conserva modo NORMAL (comportamiento anterior)

#### `_alturaFilaMax` unificado
- **Antes**: compact → 20, normal → 30 (distinción compact/normal)
- **Ahora**: no-ultra → **28** (cap único; ultra sigue en 22)
- Razón: cap de 20pt dejaba ~134pt vacíos en fútbol 8/9 con 18 filas (fórmula calculaba 26.9pt → capado a 20)
- Con cap 28: fútbol 8/9 → 26.9pt × 19 filas = ~511pt → página llena correctamente

#### Verificación matemática (modo compacto, _espacioFijo=320, _margenVertical=10)
| Formato | Filas | alturaFila | Total |
|---------|-------|-----------|-------|
| Fútbol 7  | 14 | 28.0pt | 746/841pt |
| Fútbol 8/9 | 18 | 26.9pt | 837/841pt |
| Fútbol 11 custom (≤23f) | 17 | 17.1pt | 838/841pt (modo normal) |

### Formatos NO afectados
- Fútbol 11 custom (≤23 filas): sigue en modo NORMAL
- Fútbol 11 estándar (24-29 filas): modo COMPACTO (sin cambio en lógica)
- Fútbol 11 ultra (30+ filas): modo ULTRA-COMPACTO (sin cambio)

---

## 2026-04-18 - Planilla PDF fútbol 7: modo compacto, filas angostas, obs en pág 2

### Objetivos de la sesión
Ajustes a la generación de PDF de planilla para fútbol 7 (Liga y otros formatos):
1. Modo compacto siempre activo para fútbol 7 → 1 hoja sin obs, filas angostas
2. Observaciones siempre en página 2 con `pageBreak: "before"` (no más inline compacto)
3. `_alturaFilaMax` reducido (compact: 26→20, normal: 40→30) para filas más angostas
4. Fila 3 de la tabla de info: eliminar duplicación de Partido/Jornada para formatos no-fútbol11

### Cambios en `frontend/js/planilla.js`

#### Modo compacto (línea ~5207)
- **Antes**: `modoCompactoPdf = usarObservacionesCompactasPdf || totalFilasImpresion >= 24`
  (`usarObservacionesCompactasPdf` activaba modo compacto Y obs inline para fútbol 7)
- **Ahora**: `modoCompactoPdf = esFutbol7 || totalFilasImpresion >= 24`
  Fútbol 7 siempre compacto; obs nunca inline.
- `modoUltraCompactoPdf = totalFilasImpresion >= 30` (simplificado, mismo resultado)
- `_espacioFijo = modoUltraCompactoPdf ? 387 : modoCompactoPdf ? 320 : 490` (sin delta obs compactas)

#### Altura de filas (línea ~5220)
- `_alturaFilaMax`: compact 26→**20**, normal 40→**30**
- Efecto para fútbol 7 compacto con 14 filas: ~20pt por fila (más angosta que antes)

#### Tabla de información — fila 3 (línea ~5337)
- **Antes**: fila 3 col1=Partido, col3=Jornada para TODOS los formatos (duplicado con fila 2 en no-futbol11)
- **Ahora**: fila 3 col1 y col3 solo se llenan si `arbitraje.esFutbol11 = true`
- Para fútbol 7: fila 3 = `"" | "" | "" | "Liga: X"` → sin duplicación

#### Observaciones (línea ~5582)
- **Antes**: `if usarObservacionesCompactasPdf → obs inline (misma hoja)` else `pageBreak`
- **Ahora**: siempre `pageBreak: "before"` para todos los formatos
- Resultado: **sin obs = 1 hoja**, **con obs = 2 hojas** para fútbol 7 y fútbol 11

### Nota sobre etiquetas de árbitro (Árbitro central / Línea 1 / Línea 2)
Estas etiquetas solo aparecen cuando `esFutbol11 = true` (código correcto).
Si un campeonato de fútbol 7 Liga muestra etiquetas de fútbol 11, es porque su
`tipo_futbol` o `tipo_deporte` en BD tiene el valor `"futbol_11"` (default al crear sin especificar).
**Solución**: editar el campeonato y cambiar el tipo de deporte a `"futbol_7"`.

### Formatos NO afectados
- Fútbol 11 (≤23 filas custom): sigue en modo NORMAL (sin cambio)
- Fútbol 11 (24-29 filas): sigue en modo COMPACTO (misma lógica anterior, alturaFilaMax era 26, ahora 20 — filas ligeramente más angostas)
- Fútbol 11 (30+ filas): modo ULTRA-COMPACTO (sin cambio)

---

## 2026-04-17 - Módulo de Transmisión en Vivo Phase 1: Socket.io Overlay para OBS

### Objetivos de la sesión
Implementar el módulo de transmisión en vivo Phase 1 (Pendiente 2):
- Panel de director (`director.html`) para controlar marcador en tiempo real
- Overlay para OBS Browser Source (`overlay.html`) con fondo transparente
- Backend Socket.io para broadcast instantáneo del estado del marcador
- API REST para persistir estado en BD (PostgreSQL)
- Tokens únicos por transmisión para acceso público sin auth al overlay

### Archivos creados

#### Base de datos
- `database/migrations/064_transmision_overlay.sql` — tabla `transmision_overlay_state` (goles, minuto, período, toggles)
- `database/migrations/065_transmisiones_overlay_token.sql` — columnas `overlay_token` + `director_token` en `partido_transmisiones`

#### Backend
- `backend/services/socketService.js` — inicializa Socket.io 4.8.3, gestiona salas `overlay:{id}`, expone `emitOverlayState()`
- `backend/models/TransmisionOverlay.js` — CRUD para `transmision_overlay_state` con `obtenerOCrear`, `actualizar`, `reset`
- `backend/controllers/overlayController.js` — GET/PUT overlay (auth) + GET público por token (sin auth para OBS)
- `backend/routes/overlayRoutes.js` — monta rutas en `/api/transmisiones/:id/overlay`

#### Frontend
- `frontend/overlay.html` — Browser Source para OBS (fondo transparente, socket.io client, marcador animado)
- `frontend/director.html` — Panel de control completo: ajuste de goles +/-, cronómetro, período, toggles, presets de texto, URL overlay para copiar

### Cambios en archivos existentes

#### `backend/server.js`
- `app.listen` → `httpServer = createServer(app)` + `httpServer.listen`
- `initSocket(httpServer)` llamado justo antes de listen
- `require('./services/socketService')` + `require('./routes/overlayRoutes')`
- Nueva ruta: `app.use('/api/transmisiones/:id/overlay', overlayRoutes)`

#### `backend/models/PartidoTransmision.js`
- `asegurarTabla()`: agrega inline migration para `overlay_token` y `director_token`
- `limpiar()`: expone `overlay_token` y `director_token` en el JSON de respuesta

#### `backend/controllers/transmisionController.js`
- Nueva función `obtenerTransmisionPorId(req, res)` — GET transmisión por su propio ID (incluye nombres de equipo y tokens)

#### `backend/routes/transmisionRoutes.js`
- `GET /:id` → `obtenerTransmisionPorId` (para que el director panel pueda cargar datos de la transmisión)

#### `backend/routes/publicRoutes.js`
- `GET /api/public/overlay/:overlay_token` → `overlayController.getOverlayPublico` (sin auth, para overlay.html en OBS)

### Arquitectura Socket.io

```
Director Panel (director.html)
  │  PUT /api/transmisiones/:id/overlay (HTTP REST → persiste en BD)
  │  socket.emit("overlay:update", { transmision_id, state })
  ▼
Backend Socket.io (socketService.js)
  │  socket.to(`overlay:${id}`).emit("overlay:state", state)
  ▼
OBS Browser Source (overlay.html)
  socket.on("overlay:state", aplicarState)
```

### Flujo de uso
1. Organizador va a `director.html`, ingresa el ID de la transmisión y hace clic en "Conectar"
2. El sistema muestra el marcador 0-0, nombres de equipos y genera la URL del overlay
3. Copia la URL del overlay → la pega en OBS como Browser Source (1280×180px, fondo transparente)
4. Controla goles (+/-), minuto, período, toggles y texto de evento
5. Hace clic en "Enviar ahora" → el overlay en OBS se actualiza en tiempo real via Socket.io

### npm
- `socket.io@4.8.3` instalado en `backend/`

---

## 2026-04-11 - Planilla PDF: dual-mode sin/con observaciones + layout A4 completo

### Objetivos de la sesión
El usuario compartió el PDF de planillaje de Fútbol 11 y solicitó:
1. Versión **sin observaciones**: toda el acta en una hoja A4, mejor uso del espacio, logo más grande
2. Versión **con observaciones**: mismas mejoras + observaciones en página 2
3. Dos botones PDF para elegir versión
4. Logo y nombre del equipo **centrados juntos** en la sección del marcador
5. Font size de jugadores más grande

### Commits de esta sesión
- `37a9901` — feat: planilla PDF dual mode — sin/con observaciones, logo+nombre centrado apilado
- `bce2cfc` — fix: centrado logo+nombre planilla y ocupar hoja A4 completa
- `dcff480` — fix: altura de filas planilla dinámica para llenar A4 en todos los modos
- `86c4763` — fix: centrado marcador y ajuste espacioFijo para evitar overflow
- `99ee6e6` — fix: reducir 1pt altura filas ultra compact (30 jugadores)
- `4188473` — fix: restar 2pt altura filas ultra compact para entrar en 1 pagina
- `7804c71` — fix: espacio firma tecnico y evitar corte de texto en ultra compact

### Cambios en `frontend/js/planilla.js`

#### `construirCeldaMarcadorEquipoPdf()` (línea ~4778)
- **Antes**: logo + nombre en tabla horizontal lado a lado, logo pequeño [22/18/14]
- **Ahora**: tabla vertical (`widths: ["*"]`), logo arriba centrado [36/28/22], nombre centrado debajo
- Centrado real: tabla con `widths: ["*"]` para que `alignment: "center"` funcione en celdas de pdfMake

#### `imprimirPDFPlanilla(conObservaciones = true)` — nuevo parámetro
- `conObservaciones = false` → omite sección de observaciones (toda la planilla en 1 A4)
- `conObservaciones = true` → observaciones en **página 2** con `pageBreak: "before"` (aplica a todos los deportes, incluyendo Fútbol 11 que antes las ponía en la misma página)

#### Tabla del marcador
- `widths`: columnas de equipo cambiadas de `[150, ..., 150]` → `["*", ..., "*"]` → la tabla ocupa el ancho completo de la página y ambos equipos quedan perfectamente centrados y simétricos
- Altura de fila marcador: 34/28/24 → **72/46/38** pt
- Score digits: `verticalAlignment: "middle"` + `margin: [0,0,0,0]` (antes con top-margin fijo)

#### Fuentes de jugadores (aumentadas)
- `defaultStyle.fontSize`: 8.1/7.5/6.9 → **8.8/8.0/7.4**
- `tdCenter/tdLeft`: 7.3/6.4/5.9 → **8.5/7.4/6.6**
- `thCenter/thLeft`: 7.6/6.6/6.1 → **8.8/7.6/6.8**

#### Alturas de filas — cálculo dinámico (clave de la solución)
- **Problema original**: alturas hardcodeadas (5.8pt ultra, 7pt compact, 10pt normal) dejaban mucho espacio vacío porque `modoUltraCompactoPdf` se activa si `totalFilasImpresion >= 30` — incluso cuando hay solo 5 jugadores reales pero maxFilas=30
- **Solución**: cálculo dinámico que distribuye el espacio disponible:
  ```javascript
  const _espacioFijo = modoUltraCompactoPdf ? 387 : modoCompactoPdf ? 320 : 490;
  const _espacioParaFilas = 841 - margenVertical - _espacioFijo;
  const alturaFilaPlantel = clamp(min, max, _espacioParaFilas / (totalFilas + 1));
  ```
- Resultado: con 30 filas ultra compact → ~14.4pt/fila, la planilla llena ~97% de A4

#### Márgenes de página (modo normal < 24 jugadores)
- `pageMargins`: `[8,6,8,6]` → `[10,22,10,22]`

#### Separación entre bloques (modo normal)
- Header→info: 12 → 20pt
- Info→score: 5 → 14pt
- Score→plantel: 5 → 16pt
- Plantel→pagos: 6 → 18pt

#### Firma técnico (ultra compact)
- Columna label: 38 → **56pt** (evita que "Firma tecnico:" se parta en 2 líneas)
- Altura fila firma: 7 → **10pt**
- Margen DT arriba: 1 → **3pt** (respiro entre plantel y línea del director técnico)

### Cambios en `frontend/planilla.html`
- Reemplazado el botón único "Imprimir / PDF" por **dos botones**:
  - `PDF sin observaciones` (btn-danger) → `exportarPlanillaPDFSinObservaciones()`
  - `PDF con observaciones` (btn-outline rojo) → `exportarPlanillaPDF()`
- Mismo patrón en la barra de la vista previa (botones xs)

### Nuevas funciones JS expuestas en `window`
- `exportarPlanillaPDFSinObservaciones()` → llama `imprimirPDFPlanilla(false)`
- `exportarPlanillaPDF()` → llama `imprimirPDFPlanilla(true)`

---

## 2026-04-07 - Baloncesto: Planilla UI + Portal + Jugadores (Fases 3, 5, 6)

### Planilla baloncesto (Fase 3 — `219708d`)
- **`planilla.html`**: nueva sección `#grupo-overtime-planilla` (amber card, hidden) con campos de puntos en tiempo extra local/visitante.
- **`planilla.js`**:
  - `renderTablaCapturaEquipo`: detecta `esBasquetbol`; agrega selector `cap-tipo-punto` (2pts/3pts/1pt) por fila cuando es baloncesto.
  - `obtenerColumnasRegistroPlanilla`: cabeceras adaptadas → G/Gol → P/Pts, TA → Falt, TR → F.Téc para baloncesto.
  - `recolectarPayloadPlanilla`: lee `cap-tipo-punto`, incluye `tipo_punto` + `tipo_gol` en payload de goles; incluye `overtime_utilizado`, `overtime_puntos_local/visitante`.
  - `actualizarVisibilidadOvertimePlanilla` (nueva): muestra/oculta sección overtime cuando hay empate en baloncesto.
  - `adaptarLabelsBasquetbol` (nueva): renombra etiquetas del footer (Tarjetas → Faltas personales/técnicas).
- **`style.css`**: `.cap-goles-basquet` (flex selector + input), `.planilla-overtime-grid` (amber card).

### Portal baloncesto (Fase 5 — `8631034`)
- **`portal.js`**:
  - `renderCategoriaPanelPortal`: deriva `esBasquetbol` y pasa a subtabs → Goleadores → Anotadores, Tarjetas → Faltas personales/Faltas técnicas.
  - `renderGoleadoresPortal(esBasquetbol)`: columna Goles → Pts; mensaje vacío sport-aware.
  - `renderTarjetasPortal(esBasquetbol)`: columnas TA/TR → Faltas/F.Téc; mensaje sport-aware.
  - `renderResumenCategoriaPortal`: "Goleadores activos" → "Anotadores activos" para baloncesto.

### Jugadores baloncesto (Fase 6 — `8631034`)
- **`jugadores.js`**:
  - `campeonatoMeta`: agrega campo `tipo_deporte` (leído de API).
  - `obtenerEstadoDisciplinarioJugador`: badge "Acumula X TA" → "Acumula X falta(s)" para baloncesto.

## 2026-04-06 - Fase 2: Panel operativo de transmisiones + destacado en portal

- **Migración 062**: `ALTER TABLE partido_transmisiones ADD COLUMN destacado BOOLEAN DEFAULT FALSE` + índice parcial.
- **`PartidoTransmision.js`**: `listarPorCampeonato()` (JOIN con partidos/equipos), `toggleDestacado()`, `listarDestacadas()`; `limpiar()` incluye `destacado`; `crear()` acepta `estado`.
- **`transmisionController.js`**: `listarTransmisionesPorCampeonato`, `toggleDestacado`, `listarDestacadasPublicas`.
- **`transmisionRoutes.js`**: GET `/` (listar por campeonato) y POST `/:id/destacar`.
- **`publicRoutes.js`**: GET `/public/transmisiones/destacadas`.
- **`frontend/transmisiones.html`** (nuevo): página de gestión con selector de campeonato, tabs Activas/Todas/Programadas, tabla con badge de estado y botón ⭐ para destacar.
- **`frontend/js/transmisiones.js`** (nuevo): lógica completa de gestión de transmisiones.
- **`frontend/js/transmision.js`**: soporte de estado `borrador` (label, badge, botones modal).
- **`frontend/js/portal.js`**: `renderProximaTransmisionPortal()` — card de "Próxima transmisión/En vivo" en detalle de campeonato.
- **`frontend/partidos.html`** y **`frontend/campeonatos.html`**: link "Transmisiones" en sidebar.

## 2026-04-06 - Fase 1: Transmisión de partidos en vivo

- **Migración 061** (`partido_transmisiones`): tabla con `partido_id` (FK única), `campeonato_id`, `evento_id`, `titulo`, `descripcion`, `plataforma`, `url_publica`, `embed_url`, `estado` (`programada/en_vivo/finalizada/cancelada`), `fecha_inicio_programada`, `fecha_inicio_real`, `fecha_fin_real`, `thumbnail_url`, `creado_por` + timestamps.
- **`backend/models/PartidoTransmision.js`**: `asegurarTabla`, `obtenerPorPartido`, `crear`, `actualizar`, `iniciar`, `finalizar`, `cancelar`, `listarActivas`, `listarActivasPorCampeonato`.
- **`backend/controllers/transmisionController.js`**: 8 funciones (obtener, crear, actualizar, iniciar, finalizar, cancelar, pública, activas-por-campeonato).
- **`backend/routes/transmisionRoutes.js`**: PUT `/:id`, POST `/:id/iniciar|finalizar|cancelar` (auth organizador/administrador).
- **`backend/routes/partidoRoutes.js`**: GET + POST `/:id/transmision` (auth organizador/administrador).
- **`backend/routes/publicRoutes.js`**: GET `/partidos/:id/transmision` + GET `/campeonatos/:id/transmisiones-activas` (sin auth).
- **`backend/server.js`**: registro `app.use('/api/transmisiones', transmisionRoutes)`.
- **`frontend/js/transmision.js`**: modal dinámico con formulario (plataforma, URL, título, descripción, embed, fecha inicio), botones de acción por estado y mensajes de error/éxito.
- **`frontend/js/partidos.js`**: botón `Transmitir` agregado en vista card y tabla.
- **`frontend/js/portal.js`**: carga transmisiones activas por campeonato una sola vez; `renderPartidoJornadaPortal` muestra badge `🔴 EN VIVO` + botón `Ver transmisión`.

## 2026-04-06 - Auditoría fixture/planilla/finanzas + fondo personalizado en plantilla de jornadas

- **`backend/services/auditoria.js`**: 8 nuevas constantes `ACCIONES`: `FIXTURE_GENERADO`, `FIXTURE_REGENERADO`, `FIXTURE_ELIMINADO`, `PLANILLA_GUARDADA`, `RESULTADO_REGISTRADO`, `MOVIMIENTO_FINANCIERO`, `GASTO_CREADO`, `GASTO_ELIMINADO`.
- **`backend/controllers/partidoController.js`**: `registrarAuditoria` importado + llamadas en `generarFixtureEvento`, `eliminarFixtureEvento`, `regenerarFixturePreservando`, `registrarResultado`, `guardarPlanillaPartido`.
- **`backend/controllers/finanzaController.js`**: `registrarAuditoria` importado + llamadas en `crearMovimiento`, `crearGasto`, `eliminarGasto`.
- **`frontend/js/dashboard-admin.js`**: `badgeAuditoria()` extendido con 8 nuevos mapeos (fixture/planilla/finanzas).
- **`frontend/admin.html`**: 3 nuevas clases CSS `badge-audit-fixture/planilla/finanza` + 8 nuevos `<option>` en `#dash-audit-accion`.
- **`frontend/jornadasplantilla.html`**: controles de fondo personalizado (`Fondo` / `Quitar fondo` / estado) igual a `fixtureplantilla.html`.
- **`frontend/js/jornadasplantilla.js`**: `obtenerClaveFondoJ`, `aplicarFondoJ`, `restaurarFondoJGuardado`, `manejarCambioFondoJ`, `limpiarFondoJ` — la imagen se persiste en `localStorage` por `evento_id`.

## 2026-04-06 - Pestañas en admin.html + carnet individual + módulos editoriales operador

- **`frontend/admin.html`**: layout de pestañas (Dashboard, Planes, Formas de pago, Auditoría, Comprobantes). Dashboard es la pestaña activa por defecto. CSS responsive inline + JS de tabs con soporte de URL hash. Métricas globales (campeonatos/equipos/jugadores) movidas al inicio del tab Dashboard.
- **`frontend/js/dashboard-admin.js`**: cachea `_lastPorPlan` para re-renderizar Chart.js al volver al tab Dashboard. Expone `DashboardAdmin.refreshChart()`.
- **`frontend/jugadores.html`**: agrega `<select id="carnet-filtro-jugador">` en toolbar de carnés para imprimir/exportar el carné de un jugador individual.
- **`frontend/js/jugadores.js`**: `actualizarDropdownJugadorCarnet()` popula el dropdown; `obtenerIdsCarnetSeleccionados()` prioriza el dropdown sobre checkboxes; evento `change` del dropdown re-renderiza solo el carné seleccionado.
- **`frontend/portal-operador.html`**: nueva sección "Módulos editoriales" con tarjetas para Noticias, Galería, Contenido portal y Mensajes de contacto. Sidebar actualizado con sección "Editorial".

## 2026-04-05 - Activación por pago — Fase A completa (comprobante manual)

- **Migración 060** (`comprobantes_pago`): tabla con columnas `id`, `usuario_id`, `archivo_url`, `estado` (`pendiente/aprobado/rechazado`), `nota_admin`, `revisado_por`, `created_at`, `updated_at`. Aplicada en local y Render.
- **`backend/config/multerComprobantes.js`**: config Multer dedicada para comprobantes (acepta `image/*` + `application/pdf`, máx. 10 MB, carpeta `uploads/comprobantes/`).
- **`backend/controllers/comprobanteController.js`**: endpoints `subirComprobante` (valida `plan_estado='pendiente_pago'`), `listarComprobantes` (admin, filtra por estado), `activarCuenta` (activa la cuenta + aprueba comprobante), `rechazarComprobante`.
- **`backend/routes/comprobanteRoutes.js`**: `POST /api/comprobantes`, `GET /api/comprobantes/admin`, `PUT /api/comprobantes/admin/:id/activar`, `PUT /api/comprobantes/admin/:id/rechazar`.
- **`backend/services/emailService.js`**: `enviarEmailComprobanteRecibido` notifica al admin por email cuando llega un comprobante nuevo.
- **`frontend/login.html`** y **`frontend/register.html`**: modal de pago pendiente ahora incluye sección para subir comprobante (input file + botón + mensaje de estado).
- **`frontend/js/login.js`** y **`frontend/js/register.js`**: `initSubirComprobanteLogin()` / `initSubirComprobanteRegister()` — upload con FormData + Bearer token al endpoint `/api/comprobantes`.
- **`frontend/admin.html`** + **`frontend/js/dashboard-admin.js`**: panel "Comprobantes de pago" con tabla, filtro por estado, botones "Activar" (activa la cuenta del organizador en 1 clic) y "Rechazar" (con nota opcional). Todas las acciones quedan registradas en auditoría.

## 2026-04-05 - Fix: duplicate key en idx_partidos_numero_campeonato

- **Root cause**: `Eliminatoria.js` al crear un partido para un slot de llave incluía la CTE `next_num` pero no la usaba en el INSERT (la columna `numero_campeonato` estaba ausente de la lista de columnas). Esas filas quedaban con `numero_campeonato = NULL`.
- Al reiniciar el servidor (Render resetea la variable estática `_esquemaSecuenciaAsegurado`), `asegurarEsquemaSecuencia` asignaba `ROW_NUMBER()` empezando desde 1 a las filas NULL, colisionando con los valores ya existentes de otras categorías del mismo campeonato → error 500 en cualquier endpoint de partidos.
- **Fix `Eliminatoria.js`**: el INSERT del slot ahora incluye `numero_campeonato` en la lista de columnas y usa `next_num.next_num` en el SELECT.
- **Fix `Partido.js`**: `asegurarEsquemaSecuencia` ahora usa `MAX(existente) + ROW_NUMBER()` para las filas NULL en lugar de solo `ROW_NUMBER()`, garantizando que no haya colisión con valores previos.
- **Render**: 16 filas NULL saneadas directamente en producción con la query corregida.

## 2026-04-05 - Planes campeonato y anual con restricciones técnicas reales

- `backend/services/planLimits.js`: se agregaron 6 nuevos planes técnicos al objeto `PLANES`:
  - `campeonato_base`, `campeonato_competencia`, `campeonato_premium` — pago por torneo, `max_campeonatos = 1`, demás límites iguales al tier correspondiente (base/competencia/premium).
  - `anual_base`, `anual_competencia`, `anual_premium` — pago anual, mismos límites funcionales que el tier mensual equivalente.
- `PLANES_PUBLICOS` y `PLANES_PAGADOS` actualizados con los 6 nuevos códigos.
- `CATALOGO_PRECIOS_PUBLICOS`: los 6 planes cambian a `registrable: true` y `plan_registro` apunta a su propio código — el frontend ya puede registrar usuarios con estos planes.
- `backend/models/UsuarioAuth.js`: CHECK constraint inline actualizado con los 11 códigos válidos.
- `database/migrations/058_plan_codigo_ampliar.sql`: migración que actualiza `usuarios_plan_codigo_check` en BD. Aplicada en local; **pendiente en Render**.
- Efecto: `normalizarPlanCodigo('campeonato_base')` ya retorna `'campeonato_base'` (antes caía a `'demo'`); `esPlanPagado` y `esPlanPublico` los reconocen correctamente.

## 2026-04-05 - Planes y precios públicos en landing + panel admin

- `frontend/index.html`: se añadieron las cards comerciales `Plan por torneo` y `Plan anual` dentro de `Planes y precios`.
- `backend/services/planLimits.js`: se separó el catálogo público de precios (`CATALOGO_PRECIOS_PUBLICOS`) de los planes técnicos que sí gobiernan límites reales del sistema.
- `backend/controllers/authController.js`: los endpoints públicos y administrativos de precios ahora exponen también `torneo` y `anual`.
- `frontend/admin.html` + `frontend/js/dashboard-admin.js`: el administrador ya puede cambiar desde el panel los precios de `free`, `base`, `competencia`, `premium`, `plan por torneo` y `plan anual`.
- Criterio implementado: `torneo` y `anual` son ofertas comerciales públicas, no nuevos `plan_codigo` del usuario.
- Restricciones técnicas vigentes y ya operativas por plan: `max_campeonatos`, `max_categorias_por_campeonato`, `max_equipos_por_campeonato`, `max_equipos_por_categoria`, `max_jugadores_por_equipo` y `permite_carnets`.
- Los límites siguen aplicando únicamente a los planes técnicos `demo`, `free`, `base`, `competencia` y `premium`.

## 2026-04-05 - Página dedicada de planes y nuevas modalidades comerciales

- `backend/services/planLimits.js`: el plan `demo` baja de `2` a `1 campeonato`; el resto de límites se mantiene.
- Se reemplazó el catálogo público simple por modalidades detalladas:
  - `mensual_base`, `mensual_competencia`, `mensual_premium`
  - `campeonato_base`, `campeonato_competencia`, `campeonato_premium`
  - `anual_base`, `anual_competencia`, `anual_premium`
  - `free` como plan gratuito visible
- `frontend/index.html`: la portada ahora muestra 3 cards resumen (`mensual`, `campeonato`, `anual`) con precios `Desde...`, más un bloque corto de `Demo` y `Free`.
- `frontend/planes.html`: nueva página pública con el detalle completo de:
  - Demo / Free
  - Plan mensual
  - Plan campeonato
  - Plan anual
- `frontend/css/portal.css`: se añadió soporte visual para:
  - submenú de `Planes` en la navegación
  - cards resumen en portada
  - layout completo de la nueva página `planes.html`
- `frontend/js/public-pricing.js`: nuevo script compartido para:
  - cargar precios públicos desde backend
  - calcular mínimos por familia (`Desde`)
  - manejar modal de contratación / contacto
- `frontend/admin.html` + `frontend/js/dashboard-admin.js`: el panel de precios ahora se agrupa por familias (`pruebas`, `mensual`, `campeonato`, `anual`).
- El bloque `Premium` de las tres modalidades ya menciona `Módulo de transmisión (servicio streaming)` como parte de la oferta comercial.

## 2026-03-31 - Portal público: fix de playoff y tabla pública con planillas

- `frontend/js/portal.js`: se corrigió la referencia rota `formatearRondaPortal(...)` por `formatearRondaPlayoffPortal(...)`, que estaba rompiendo el detalle de torneos con playoff en el portal público.
- `backend/controllers/tablaController.js`: las tablas públicas ya consideran como partidos publicados los `finalizado / no_presentaron_ambos` y también los partidos con `partido_planillas` guardada.
- Esto corrige el caso donde la pestaña `Resultados` sí mostraba partidos y la `Tabla de posiciones` seguía vacía o en cero por depender solo de `estado='finalizado'`.
# Bitácora de Avances - LT&C

Ultima actualizacion: 2026-03-31 (sesión 20)

## 2026-03-31 - Portal público: jornadas y resultados con planilla publicada

- `backend/models/Partido.js`: se corrigió un bug en `obtenerPorEvento`, `obtenerPorEventoYJornada`, `obtenerPorCampeonato` y `obtenerPorCampeonatoYJornada` donde se seleccionaban campos de `partidos_eliminatoria` sin el `LEFT JOIN` correspondiente. Eso provocaba que algunos campeonatos aparecieran sin jornadas ni resultados en el portal.
- En esas mismas lecturas se añadió `tiene_planilla_publicada` para que el frontend pueda distinguir partidos con planilla guardada aunque no tengan `estado = 'finalizado'`.
- `backend/services/publicPortalService.js`: el resumen público de eventos ya cuenta como partidos publicados tanto los `finalizado / no_presentaron_ambos` como los partidos con `partido_planillas` guardada.
- `frontend/js/portal.js`: la subtab `Resultados` y los badges de jornada ya consideran `tiene_planilla_publicada`, evitando ocultar jornadas parciales con información deportiva ya cargada.
- Validación local: el evento `SENIOR` del campeonato `CAMPEONATO BARRIAL DE FUTBOL` volvió a exponer `55` partidos en el servicio público y el resumen pasó de `0/55` a `2/55` partidos publicados, consistente con las dos planillas guardadas.
# Bitácora de Avances - LT&C

Ultima actualizacion: 2026-03-30 (sesión 19)

## 2026-03-30 - Sembrado manual asistido de playoff

- `frontend/eliminatorias.html` y `frontend/eventos.html` agregan la plantilla `Manual asistida (definir P1..Pn)`.
- `frontend/js/eliminatorias.js` parte de una sugerencia balanceada y permite redefinir manualmente el orden `P1..Pn` con clasificados vigentes antes de generar la llave.
- `backend/models/Eliminatoria.js` valida el sembrado manual, evita repetir equipos y genera la llave exactamente con el orden elegido por el organizador.
- `backend/controllers/eventoController.js` ya normaliza `manual_asistida` como valor válido de `playoff_plantilla`.
- Pendiente inmediato: validar en operación real que la vista previa, la llave generada y la plantilla exportable respeten el mismo orden manual.

### Fix de sembrado balanceado por slot_posicion

- Se corrigió `backend/models/Eliminatoria.js` para que el armado balanceado de playoff use el `slot_posicion` real de cada clasificado y no la posición accidental del arreglo.
- Además se ordenan los clasificados de cada grupo antes de construir el sembrado.
- Esto corrige el caso donde la vista previa sugerida mostraba un orden balanceado correcto, pero la llave real se generaba corrida en `P1..P8`.

## Avances recientes (2026-03-30 — sesión 18)
### Cierre de migración 057 en local y Render

- Se aplicó y verificó formalmente `database/migrations/057_fix_fk_on_delete_set_null.sql` tanto en BD local como en PostgreSQL de Render.
- Verificación posterior:
  - `goleadores_jugador_id_fkey` -> `ON DELETE SET NULL`
  - `tarjetas_jugador_id_fkey` -> `ON DELETE SET NULL`
- Con esto queda alineado el fix estructural para eliminación de jugadores, complementando el `UPDATE ... SET jugador_id = NULL` defensivo ya incorporado en `backend/models/Jugador.js`.

## Avances recientes (2026-03-29 — sesión 17)

### Playoff — penales en planilla y publicación pública

- `frontend/planilla.html`, `frontend/js/planilla.js` y `frontend/css/style.css`: la planilla de partidos de `playoff` ya soporta captura de `penales` cuando el marcador regular termina empatado.
- `backend/models/Partido.js`: al guardar una planilla de playoff finalizada con empate, el backend ya exige penales válidos, resuelve el ganador y propaga al clasificado en la llave.
- `backend/models/Eliminatoria.js`: la sincronización de cruces/reclasificaciones ya considera `resultado_local_shootouts`, `resultado_visitante_shootouts` y `shootouts`.
- `frontend/js/portal.js` + `frontend/css/portal.css`: el portal público ya muestra debajo del resultado el resumen `Penales: X - Y • Clasifica ... por penales` cuando corresponde.

### Pendiente prioritario para la siguiente sesión

- Recomponer y validar la llave de playoff en los campeonatos afectados de producción, asegurando que los cruces recuperados queden visibles y consistentes tanto en el módulo interno como en el portal público.

## Avances recientes (2026-03-27 — sesión 16)

### Fix: admin redirige a admin.html como página inicial

- `core.js` — `getDefaultPageByRole()`: administrador ahora retorna `admin.html`, organizador retorna `portal-admin.html`.
- `core.js` — `canAccessPage()`: se bloquea explícitamente al rol `administrador` en `portal-admin.html`; si intenta acceder directamente por URL, es redirigido a `admin.html`.
- Criterio de negocio: el administrador no organiza torneos — administra la plataforma. Para organizar debe crear cuenta de organizador (trazabilidad y auditoría).

### Fix: error al eliminar jugador (violación FK en goleadores/tarjetas)

- **Causa**: el FK `goleadores_jugador_id_fkey` en Render fue creado sin `ON DELETE SET NULL` (table pre-existente antes de la migración 005). Lo mismo aplica a `tarjetas_jugador_id_fkey`.
- **Fix inmediato** — `backend/models/Jugador.js` → `static async eliminar()`: antes del `DELETE`, se nullifican las referencias en `goleadores` y `tarjetas` con `UPDATE ... SET jugador_id = NULL WHERE jugador_id = $1`. Funciona independientemente del comportamiento del FK en la BD.
- **Fix estructural** — Migración `057_fix_fk_on_delete_set_null.sql`: recrea ambos FK con `ON DELETE SET NULL`. Aplicada y verificada en BD local y Render.

### Fix: error al crear jugador ocultaba el mensaje real de PostgreSQL

- `backend/controllers/jugadorController.js`: el catch del endpoint de creación retornaba `error: 'Error creando jugador'` que no coincidía con el regex `/interno/i` de `api.js`, por lo que `detalle` (el error real de PG) nunca llegaba al usuario.
- Corregido a `error: 'Error interno del servidor'` para que `extractErrorMessage` en `api.js` exponga el `detalle` real al frontend.
- Permite diagnosticar la causa raíz si el error de creación persiste tras el redespliegue.

## Avances recientes (2026-03-27 — sesión 15)

### Finanzas — permisos correctos para gastos operativos del organizador

- Se corrigió el módulo de `gastos_operativos` para que un organizador ya no pueda listar gastos fuera de sus campeonatos cuando no envía `campeonato_id`.
- `backend/models/Finanza.js` ahora acepta `campeonato_ids` en `listarGastos(...)` y agrega `obtenerGastoPorId(...)` para recuperar un gasto puntual sin cargar toda la tabla.
- `backend/controllers/finanzaController.js` ahora:
  - usa `obtenerCampeonatoIdsOrganizador(user)` con el objeto `user` correcto,
  - restringe el listado a `campeonato_ids` permitidos cuando no se filtra un campeonato puntual,
  - valida edición y eliminación con `obtenerGastoPorId(...)` en lugar de listar todos los gastos.
- Resultado: el organizador solo puede crear, listar, editar, eliminar y resumir gastos de campeonatos propios, sin fugas de datos ni consultas innecesariamente amplias.

## Avances recientes (2026-03-27 — sesión 14)

### Alineación de migraciones entre local y Render

- Se revisó el estado documental vs. el estado real de las bases local y Render.
- Verificación realizada sobre migraciones recientes:
  - `051_roles_operador_sistema.sql`
  - `052_configuracion_sistema.sql`
  - `053_formas_pago.sql`
  - `054_formas_pago_paypal_tarjeta.sql`
  - `055_plan_estado_pendiente_pago.sql`
  - `056_gastos_operativos.sql`
- Resultado:
  - `051`, `052`, `053` y `054` ya estaban aplicadas en local y Render.
  - `055` faltaba en local y quedó aplicada.
  - `056` faltaba en local y Render y quedó aplicada en ambos entornos.
- Verificación posterior:
  - `usuarios_plan_estado_check` ya acepta `pendiente_pago` en local y Render.
  - la tabla `gastos_operativos` ya existe en local y Render.
- Se identificó además un desajuste documental previo:
  - `050_eventos_juvenil_cupos_y_carnet_edad.sql` ya estaba aplicada también en Render y no solo en local.

## Avances recientes (2026-03-26 — sesión 13)

### Formas de pago — modal en landing y configuración desde admin

- Al hacer clic en una card de plan de pago en `index.html`, ya no navega directo a `register.html`; abre un modal que muestra las formas de pago disponibles antes de continuar el registro.
- Nuevas migraciones `053_formas_pago.sql` y `054_formas_pago_paypal_tarjeta.sql` agregaron 16 claves en `configuracion_sistema` para WhatsApp, transferencia, efectivo, PayPal y tarjeta de crédito/débito.
- `backend/services/planLimits.js`: funciones `obtenerFormasPago()` y `actualizarFormasPago()` con validación de claves permitidas.
- `backend/controllers/authController.js`: endpoints `GET /auth/formas-pago` (público), `GET/PUT /auth/admin/formas-pago` (admin).
- `backend/routes/authRoutes.js`: rutas para las tres formas de pago.
- `frontend/admin.html` + `frontend/js/dashboard-admin.js`: panel "Formas de pago" con formulario completo de configuración de métodos.
- `frontend/index.html`: modal intercepción con `renderMetodosPago()`, botones de WhatsApp, PayPal, tarjeta y transferencia bancaria.

### Notificaciones por email — infraestructura completa

- `backend/services/emailService.js` ampliado con:
  - `wrapHtml()` — plantilla HTML con CSS embebido reutilizable.
  - `enviarEmail()` — helper genérico SMTP con fallback graceful a consola si no está configurado.
  - `enviarEmailBienvenida()` — bienvenida al nuevo usuario con datos de cuenta y enlace de login.
  - `enviarEmailNotificacionAdminNuevoRegistro()` — alerta al admin con ⚠️ si el plan es de pago.
  - `enviarEmailNotificacionContacto()` — notifica al admin cuando se recibe un mensaje del formulario de contacto.
- `backend/controllers/authController.js`: en `registerPublic()` dispara bienvenida + alerta admin en `Promise.allSettled()` background.
- `backend/controllers/contactoController.js`: dispara `enviarEmailNotificacionContacto()` en background tras guardar el mensaje en BD.
- Configuración requerida en producción: `ADMIN_EMAIL`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (sin estas vars solo logea en consola).

### Responsive web — módulos campeonatos, equipos, eventos, jugadores y usuarios

- Añadida clase `page-campeonatos` a `campeonatos.html`, `page-equipos` a `equipos.html`, `page-eventos` a `eventos.html`, `page-usuarios` a `usuarios.html`.
- Corrección de overflow en grid de `#lista-campeonatos` y `#lista-eventos`: cambiado `minmax(300px, 1fr)` → `minmax(min(300px, 100%), 1fr)` para evitar desborde en pantallas < 313px.
- `.usuarios-table-wrap` ya tiene `overflow-x: auto` explícito para garantizar scroll horizontal en cualquier viewport.
- Nuevos bloques `@media (max-width: 768px)` y `@media (max-width: 520px)` en `style.css`:
  - tarjetas de campeonato/equipo/jugador: padding compacto, `h3` reducido en móvil.
  - botones de `campeonato-actions`, `equipo-actions`, `jugador-actions`: pasan a `flex: 1 1 100%` en ≤ 520px.
  - `select-estado` en campeonato: ancho 100% en móvil.
  - `#lista-equipos` y `#jugadores-lista`: forzados a 1 columna en ≤ 520px.
  - `form-grid` de selección en eventos/equipos/usuarios: 1 columna en ≤ 768px.

### Spinner de carga durante verificación de sesión (UX)
- Reemplaza el `visibility: hidden` en body (pantalla en blanco) por un overlay con spinner animado y texto "Verificando sesión…" mientras se valida la sesión.
- El overlay usa `visibility: visible` para escapar del heredado `visibility: hidden` del body.
- Se elimina al completar la verificación y el sidebar + topbar están listos.
- Archivos modificados: `frontend/js/core.js`.

### Portal de organizador — alta de técnicos
- Organizador ahora puede crear usuarios con rol `técnico` además de `dirigente` desde `usuarios.html`.
- Backend `authController.crearUsuario`: acepta `rol='tecnico'` del organizador (antes forzaba `dirigente`).
- Backend `authController.eliminarUsuario`: permite eliminar tanto `dirigente` como `tecnico` para organizadores.
- Backend `listarUsuariosVisiblesPorOrganizador`: ahora incluye `tecnico` además de `dirigente`.
- Frontend `usuarios.js`: selector de rol con dos opciones, título y botón dinámicos según rol seleccionado.
- Archivos modificados: `backend/controllers/authController.js`, `frontend/js/usuarios.js`.

### Documentación de despliegue actualizada
- `docs/DEPLOY_RENDER.md`: añadidas variables `ADMIN_EMAIL` y `FRONTEND_URL` con nota explicativa.
- `backend/.env.example`: añadidas mismas variables con comentarios descriptivos.
- README §11 actualizado: dashboard de estadísticas marcado como IMPLEMENTADO.

---

## Avances recientes (2026-03-25 — sesión 12)

### Rol Operador Sistema (nuevo)
- Se divide el rol `operador` en dos perfiles distintos con responsabilidades separadas:
  - `operador` → **Operador CMS**: gestiona contenido del sitio web (noticias, galería, contenido del portal). Redirige a `portal-cms.html`.
  - `operador_sistema` → **Operador Sistema**: registra planillas de partido y consulta todos los módulos deportivos en solo lectura. Redirige a `portal-operador.html`.
- Migración `051_roles_operador_sistema.sql` aplicada en BD local y remota (Render actualiza en arranque via `asegurarEsquema`).
- Archivos modificados:
  - `backend/models/UsuarioAuth.js`: ROLES set, constraint en initTable, mensajes de error.
  - `backend/services/sessionService.js`: permisos separados por tipo de operador.
  - `backend/routes/partidoRoutes.js`: `operador_sistema` habilitado en `GET` y `PUT /planilla`; `operador` CMS eliminado de esas rutas.
  - `frontend/js/core.js`: `OPERADOR_SISTEMA_ALLOWED_PAGES`, función `esOperadorSistema()`, redirección y bloque de sidebar diferenciados por tipo.
  - `frontend/js/planilla.js`: `operador_sistema` puede inscribir jugadores de último momento en la planilla.
  - `frontend/usuarios.html` + `frontend/js/usuarios.js`: dos opciones en el selector de rol con etiquetas descriptivas.
  - `frontend/portal-operador.html` (nuevo): panel de bienvenida para `operador_sistema` con lista de partidos pendientes de planilla y accesos rápidos a módulos en solo lectura.
- Commit: `eadf562` — `feat(roles): agregar operador_sistema y separar roles de operador`

### Pendiente identificado — Dashboard de Estadísticas (próxima sesión)
- Se detecta la ausencia de un dashboard estadístico/financiero para organizadores y administrador.
- Ver sección §11 del README para el detalle completo del plan de implementación.

## Avances recientes (2026-03-25)
- Categorías / juvenil:
  - se agrega la migración `database/migrations/050_eventos_juvenil_cupos_y_carnet_edad.sql`.
  - `eventos` ahora soporta:
    - `categoria_juvenil_cupos`,
    - `categoria_juvenil_max_diferencia`,
    - `carnet_mostrar_edad`.
  - la configuración juvenil ya queda limitada a categorías `Sub/U 30` hasta `Sub/U 60`.
  - si una categoría activa juveniles, ahora debe definir:
    - cuántos cupos juveniles permite por equipo,
    - si tolera `1` o `2` años menor.
- Jugadores:
  - `backend/models/Jugador.js` ahora valida elegibilidad etaria por `evento_id` al crear y editar.
  - en categorías etarias:
    - se exige fecha de nacimiento,
    - se habilita o rechaza al jugador según la edad base,
    - y si aplica juvenil, se controlan también los cupos consumidos por equipo.
  - `frontend/js/jugadores.js` ya muestra la edad en tarjetas y tabla.
  - los jugadores juveniles se marcan con chip `Juvenil`.
  - el resumen del equipo muestra `Juveniles: X / cupos`.
- Carnés:
  - el carné ahora puede imprimir `Fecha nac.` y `Edad` cuando la categoría activa `Mostrar edad en carné`.
  - si el jugador entra como juvenil, el carné imprime además `Condición: Juvenil`.
- Planilla:
  - la posición `Arquero` ahora se resalta con color en:
    - plantel lateral,
    - tabla de captura,
    - vista previa oficial.
- Migración local:
  - `050_eventos_juvenil_cupos_y_carnet_edad.sql` aplicada y verificada en la BD local.

- Jugadores / cédula:
  - la cédula ya se normaliza y guarda como texto numérico conservando ceros iniciales.
  - creación y edición de jugadores ahora validan `10 dígitos` exactos cuando la cédula está informada.
  - el mismo criterio ya se aplica en búsqueda local, importación y flujo mobile.
- Planilla de juego:
  - `planilla.html` ahora permite editar el `Número de partido` y guardarlo desde la propia planilla.
  - la cabecera, vista previa y PDF reutilizan ese mismo número visible.
  - el guardado de planilla ya intercepta errores de duplicidad del número visible con mensaje funcional.
- Auspiciantes:
  - la planilla ahora intenta cargar primero auspiciantes activos y, si no existen, hace fallback al listado completo del campeonato.
  - la vista previa mantiene auspiciantes en cabecera y el PDF ahora también los imprime en el encabezado.

## Avances recientes (2026-03-23)
- Partidos / fixture:
  - el organizador ya puede definir el `N° visible del partido` sin tocar el identificador interno de BD.
  - el número visible se puede editar desde `Editar partido` y también se puede definir al crear un `Partido manual`.
  - el backend ahora valida este número y responde un mensaje claro si el valor se repite dentro del mismo campeonato.
  - la visualización pública/interna deja de depender del `id` interno como fallback cuando el partido no tiene número visible asignado.
- Planilla de juego / playoff:
  - `planilla.html` ya soporta dos fases:
    - `Fase regular`
    - `Playoff`
  - en modo `Playoff`:
    - se ocultan `Grupo` y `Jornada`,
    - aparece selector por `Ronda`,
    - se cargan partidos reales de `reclasificación`, `32vos`, `16vos`, `12vos`, `8vos`, `4tos`, `semifinal`, `final` y `tercer y cuarto`.
  - la cabecera, vista previa y PDF ya muestran `Llave` / `Ronda` cuando el partido pertenece a playoff.
  - cada card de `eliminatorias.html` con partido enlazado ya permite abrir su `Planilla` directa.
- Plantillas / posters:
  - `jornadasplantilla.html` ya soporta modo `playoff` además de la fase regular, con navegación por ronda.
  - `gruposgen.html` corrige la exportación duplicada:
    - se elimina el doble disparo de `html2canvas`,
    - los botones quedan bloqueados mientras la exportación está en curso,
    - ya no se generan dos archivos ni dos toasts de éxito por un solo click.

## Avances recientes (2026-03-22)
- Playoff / publicación:
  - la plantilla publicable del playoff ahora muestra también la programación del cruce (`fecha`, `hora`, `cancha`) cuando el partido ya fue agendado, reutilizando el mismo fondo del bracket.
  - se compacta el layout especial `8vos -> 4tos -> semis -> final`:
    - tarjetas más angostas,
    - conectores más cortos,
    - nombres con quiebre controlado,
    - fondo personalizado más contenido en la exportación.
- Jugadores / reportes:
  - se agrega el nuevo tipo `Nómina simple de jugadores`.
  - esta variante solo muestra:
    - nombres y apellidos,
    - cédula,
    - fecha de nacimiento.
  - `jugadores.html` incorpora botón `Exportar Excel` para:
    - nómina oficial,
    - nómina simple,
    - reporte de sanciones,
    - consolidado disciplinario por categoría,
    - ficha individual del jugador.
- Planillaje:
  - la planilla oficial ya separa observaciones por actor:
    - `observacion local`,
    - `observacion visitante`,
    - `observacion arbitro`.
  - se agrega migracion `database/migrations/048_planilla_observaciones_por_lado.sql` para persistir:
    - `partido_planillas.observaciones_local`,
    - `partido_planillas.observaciones_visitante`.
  - en impresion/PDF:
    - `Delegado` ya no se repite en la cabecera,
    - cuando el formato es `liga` se imprime `Liga` en lugar de `Grupo: Sin grupo`,
    - las observaciones pasan a una segunda hoja y ahora ocupan todo el ancho, una debajo de otra.
  - la planilla ya toma `max_jugador` como cantidad real de filas por equipo; en `futbol 11` soporta correctamente `25` jugadores cuando así fue configurado por el organizador.

## Avances recientes (2026-03-21)
- Planillaje:
  - se extiende la planilla para `futbol 11` con terna arbitral:
    - `arbitro central`,
    - `arbitro linea 1`,
    - `arbitro linea 2`.
  - se agrega `observaciones del arbitro` como campo separado de las observaciones generales del partido.
  - el guardado / recarga de planilla ya persiste estos campos en BD:
    - `partidos.arbitro_linea_1`,
    - `partidos.arbitro_linea_2`,
    - `partido_planillas.observaciones_arbitro`.
  - la vista previa oficial, el resumen y el PDF ya muestran la terna arbitral y el bloque especifico de observaciones del arbitro.
  - la exportacion XLSX mantiene compatibilidad combinando ambas observaciones en el area de observaciones de la plantilla oficial.

## Avances recientes (2026-03-20)
- Playoff / eliminatorias:
  - se corrige la herencia de `playoff_plantilla` y `playoff_tercer_puesto` desde la categoría hacia `eliminatorias.html`; la categoría pasa a ser la fuente de verdad visual aunque exista una fila previa en `evento_playoff_config`.
  - `backend/controllers/eventoController.js` ahora sincroniza una configuración `evento_playoff_config` existente cuando el organizador edita la categoría desde `eventos.html`.
  - `backend/models/Eliminatoria.js` prioriza los valores actuales del evento al leer la configuración de playoff, evitando que una configuración antigua deje la UI en `Estándar automático` cuando la categoría ya está en `balanceada`.
  - se habilita edición manual básica de cruces pendientes desde la propia llave (`Editar cruce`), reasignando equipos y `seed_ref` de forma segura.
  - la edición manual valida que:
    - el partido siga pendiente y sin resultado,
    - no se repita un equipo dentro de la misma ronda,
    - el local y visitante sean distintos.
- Operación:
  - si el playoff ya estaba generado con una plantilla anterior, ahora puede corregirse desde la llave regenerando con la plantilla heredada correcta o ajustando un cruce puntual manualmente.

## Pendientes (al 2026-03-18)

### Playoff / Eliminatorias
- [ ] Validación operativa del nuevo sembrado interleaved con datos reales de campeonato activo (confirmar que la semif siempre cruza grupos distintos).
- [x] Verificar que `auto-programar` funciona correctamente cuando hay slots sin partido_id en rounds 2+ — `programarSlot` ya crea el registro `partidos` si `partido_id` es null (verificado 2026-04-23).
- [ ] Plantilla `balanceada_8vos` con 4 grupos × 2 clasificados: actualmente cae al algoritmo estándar (interleaved). Evaluar si el usuario quiere un sembrado específico distinto para ese caso también.
- [ ] Cierre de formatos no potencia de 2 adicionales (ej: 6, 10, 12 equipos) si el cliente los confirma.

### Portal público
- [ ] Revisar subtab **Playoff** en portal: validación de llave contra clasificación vigente (equipos eliminados, vacantes pendientes).
- [x] Programación de partidos de playoff visible en portal (fecha/hora/cancha) — ya implementado en `renderEliminatoriasPortal` líneas 1716-1721 (verificado 2026-04-23).

### Plantillas de publicación
- [x] Aplicar selector de tema visual a `jornadasplantilla.html` — implementado y verificado: `aplicarTemaJornada()` aplica `--t-primario/secundario/acento` (verificado 2026-04-23).
- [x] Exportación PNG/PDF de llaves eliminatorias en "Plantilla para Publicar" — implementado (`exportarEliminatoriaPNG/PDF`) con html2canvas + jspdf (verificado 2026-04-23).

### Módulo Liga
- [ ] Verificar que la tab **Liga** en `gruposgen.html` carga correctamente los equipos (requiere test en browser con categoría liga real).
- [x] Exportación de plantilla de liga con temas visuales — implementado 2026-04-23: card wrapper (`poster-liga-card`) con header y conteo, CSS variables de tema aplicadas a `team-row`/`team-logo`, exporta vía `zona-grupos-export` existente.

### General / Infraestructura
- [ ] Pruebas integrales de flujo real con carga de datos de campeonato completo.
- [ ] Copiar histórico de `backend/uploads/` al disco persistente de Render antes de validar carga completa de imágenes/documentos en producción.
- [ ] Notificaciones (email/push) para partidos y resultados — pendiente de confirmar alcance.
- [ ] Auditoría completa y reportes ejecutivos.

---

## Objetivo
Mantener un registro vivo del progreso del proyecto para retomar trabajo sin perder contexto.

## Estado General
- Backend y frontend funcionales para flujo base de campeonatos, eventos, equipos, grupos, partidos, tablas y portal.
- Se corrigieron desalineaciones clave entre rutas, controladores, modelos y frontend.
- Modulo financiero en estado funcional inicial con cuenta corriente y morosidad.
- Pendiente continuar pruebas integrales de flujo real con carga de datos.

## Avances Recientes

### 2026-03-18 (sesión 7)
- Corrección de 3 bugs en módulo de eliminatorias/playoff:

**Bug 1: `playoff_tercer_puesto` y `playoff_plantilla` no se guardaban para método "grupos" o "liga"**
  - Causa: `frontend/js/eventos.js` líneas 749-754 tenían condición restrictiva que excluía los métodos `'grupos'` y `'liga'` al leer esos campos del formulario, asignando siempre `"estandar"` y `false`.
  - Solución: Eliminada la condición — ahora siempre se lee el valor real del formulario sin importar el `metodo_competencia`.

**Bug 2: El bracket playoff no evitaba que equipos del mismo cruce se enfrentaran en semifinal**
  - Causa: `construirSembradoCrucesGrupos` en `backend/models/Eliminatoria.js` iteraba todos los partidos de [A,C] juntos, luego todos los de [B,D]. Resultado: ambos partidos del cruce A-C quedaban en la misma mitad del bracket → semifinal entre A y C era posible.
  - Solución: El algoritmo ahora **intercala** los partidos de distintos cruces. Con cruces [[A,C],[B,D]] y 2 clasificados por grupo el resultado es:
    - QF1: 1A vs 2C | QF2: 1B vs 2D → Semi 1: ganador(A o C) vs ganador(B o D) ✓
    - QF3: 2A vs 1C | QF4: 2B vs 1D → Semi 2: ganador(A o C) vs ganador(B o D) ✓
    - Las semifinales siempre son entre cruces distintos; equipos del mismo grupo solo se pueden encontrar en la final.

**Bug 3: Botón "Programar" no visible en partidos de ronda 2+ (cuartos, semis, final)**
  - Causa: El botón solo se mostraba si `c.partido_id` era truthy. En las rondas 2+ los slots no tienen `partido_id` aún (el registro en `partidos` se crea solo en ronda 1 cuando se conocen los equipos).
  - Solución completa:
    - Nuevo endpoint `PUT /eliminatorias/:id/programar` en backend que:
      - Si el slot no tiene `partido_id`: crea un registro en `partidos` (con equipos null si aún no están definidos) y vincula `partido_id` al slot en `partidos_eliminatoria`.
      - Si ya tiene `partido_id`: actualiza `fecha_partido`, `hora_partido` y `cancha`.
    - El botón "Programar" ahora aparece en **todos** los cruces (usa `c.id` del slot, no `c.partido_id`).
    - `guardarProgPartidoEli()` y `ejecutarAutoProgEli()` llaman al nuevo endpoint `/eliminatorias/:id/programar`.
    - Auto-programar ahora incluye todos los slots (no solo los que ya tienen partido_id).
  - Archivos modificados:
    - `backend/models/Eliminatoria.js`: nuevo método estático `programarSlot()`
    - `backend/controllers/eliminatoriaController.js`: nuevo handler `programarSlot`
    - `backend/routes/eliminatoriaRoutes.js`: nueva ruta `PUT /:id/programar`
    - `frontend/js/eliminatorias.js`: botón, `guardarProgPartidoEli`, `ejecutarAutoProgEli`
    - `frontend/js/eventos.js`: condición restrictiva eliminada
  - Commit: `fix(eliminatorias): corregir 3 bugs de playoff`

---

### 2026-03-18 (sesión 6)
- Modo Liga en página de grupos (`gruposgen.html` / `gruposgen.js`):
  - Cuando `metodo_competencia = 'liga'`, el tab "Plantilla de Grupos" cambia a **"Plantilla Liga"**.
  - Se oculta el grid de grupos (`poster-grupos`) y se muestra un bloque `poster-liga` con todos los equipos del evento en lista ordenada (con logo y número).
  - `contextoGrupos` ahora almacena `metodoCompetencia`; se detecta desde `gruposEventosCache` al seleccionar la categoría.
  - Nueva función `cargarEquiposLiga(eventoId)` carga equipos via `/evento_equipos/:id`.
  - Nueva función `actualizarModoLiga(metodo)` actualiza visibilidad de elementos y label del tab.
  - CSS: `.poster-liga-equipos-grid` en `grupos.css`.
- Programación de partidos de playoff (`eliminatorias.html` / `eliminatorias.js`):
  - Cada match card del bracket ahora muestra **fecha, hora y cancha** si están asignadas (badge "Programado" en amarillo, badge "Programado" distingue de "Pendiente").
  - Botón **"Programar"** en cada card (solo admin/organizador) → abre modal con campos fecha, hora, cancha. Guarda via `PUT /partidos/:partido_id`.
  - Barra de herramientas sobre el bracket (solo admin) con botón **"Auto-programar fechas"**.
  - Modal **Auto-programar**: fecha inicio, hora inicio, hora límite, duración por partido (min), cancha, opción sobrescribir. Asigna tiempo secuencial a todos los partidos pendientes del bracket; si supera el horario límite, avanza al día siguiente.
  - CSS nuevos: `.eli-badge-programado` (amarillo), `.eli-match-schedule`, `.eli-match-actions`, `.eli-prog-toolbar`.
  - Commits de la sesión:
    - `feat(grupos+eli): modo liga en grupos y programación de partidos playoff`

### 2026-03-18 (sesión 5)
- Selección de carnets para imprimir / exportar PDF:
  - Cada carnet en `bloque-carnets-jugadores` ahora muestra un **checkbox** en la esquina superior derecha (oculto en impresión via `@media print`).
  - Barra de selección (`carnets-sel-bar`) con toggle "Seleccionar todos / ninguno" y contador `N de M seleccionados`.
  - `imprimirCarnetsJugadores()` y `exportarCarnetsPDF()` usan `obtenerIdsCarnetSeleccionados()`: si hay checkboxes marcados, solo se incluyen esos; si ninguno marcado, se imprimen todos (backward compatible).
  - El PDF lleva sufijo `_selN` en el nombre de archivo cuando hay selección parcial.
  - CSS: `.carnet-sel-overlay`, `.carnets-sel-bar`, efecto outline azul en carnets seleccionados (`:has()` selector).
- Temas visuales para posters de exportación:
  - 3 temas aplicables a todos los posters: **Oscuro** (default, gradiente navy), **Clásico** (gradiente claro), **Colores del torneo** (usa `color_primario`/`color_secundario`/`color_acento` del campeonato via CSS vars `--t-primario`, `--t-secundario`, `--t-acento`).
  - Selector de tema visible en `gruposgen.html` (poster de grupos) y en `fixtureplantilla.html`.
  - `cargarCabeceraCampeonato()` en `gruposgen.js` ya carga y aplica los CSS vars del campeonato al poster.
  - `cargarContexto()` en `fixtureplantilla.js` idem para el poster de fixture.
  - CSS de temas en `grupos.css` con variables `--poster-bg`, `--poster-color`, `--poster-card-bg`, `--poster-card-border`, `--poster-card-text`.
- Nueva página de plantilla para jornadas: `jornadasplantilla.html` + `jornadasplantilla.js`:
  - Accesible desde `partidos.html` > pestaña Plantilla Fixture > botón "Plantilla Jornada".
  - Carga el evento/campeonato por `RouteContext` (`evento`, `jornada`).
  - Renderiza un poster con: cabecera (logo, nombre torneo, categoría), selector de jornada (cuando hay más de una), y cards de partidos de la jornada seleccionada con logos, marcador, fecha, hora y cancha.
  - Auto-selecciona la primera jornada con partidos en estado `programado`.
  - Soporta exportación PNG y PDF (via `html2canvas` + `jsPDF`).
  - Soporta los 3 temas visuales.
  - CSS de cards de partido en poster: `.poster-jornada-partido`, `.poster-partido-row`, `.poster-partido-score`, `.poster-jornada-logo`, etc. (agregado en `grupos.css`).
- Commits de la sesión:
  - `feat(plantillas): selección carnets, temas poster, página jornadas`

### 2026-03-17 (sesión 3)
- Portal público / mejoras visuales y lógica de jornadas:
  - Cards de partidos en Jornadas ahora muestran **logos de equipos** (`equipo_local_logo_url` / `equipo_visitante_logo_url`) con fallback a inicial del nombre en círculo.
  - Subtab **Jornadas** separado de nuevo subtab **Resultados**: Jornadas muestra solo partidos pendientes/programados; Resultados muestra jornadas completamente finalizadas.
  - Card de jornada centrada con `max-width: 680px` para no ocupar todo el ancho del body.
  - Corrección definitiva del desfase UTC en fechas: `parseFechaLocalPortal()` ahora captura también el formato `"YYYY-MM-DDT00:00:00.000Z"` que devuelve el driver `pg` para columnas `DATE`, extrayendo solo la parte de fecha y construyendo como hora local.
  - Botones de jornada en selector: habilitado **solo si la jornada tiene partidos con `estado='programado'`**. Deshabilitados con tooltip contextual: `"Por programar"` (sin fecha) o `"Jornada finalizada"` (todas completadas). Opacity 0.38 + `cursor: not-allowed`.
  - Jornada activa auto-seleccionada: primera con al menos un partido en `estado='programado'`.
- Auto-estado de partidos (`estado` automático por programación):
  - `actualizarPartido` (backend): al asignar `fecha_partido` → `estado='programado'` automático; al borrarla → `estado='pendiente'`. Estados terminales (`finalizado`, `no_presentaron_ambos`, `suspendido`, `aplazado`, `en_curso`) no se modifican.
  - Migración inline en `asegurarEsquemaSecuencia`: al arrancar Render, partidos existentes con `fecha_partido IS NOT NULL AND estado='pendiente'` migran automáticamente a `estado='programado'`.
  - Resultado del flujo completo de estados:
    - Fixture generado sin fecha → `pendiente`
    - Se programa fecha/hora → `programado` (automático)
    - Se ingresan resultados → `finalizado` (ya existía por defecto)
    - Se borra la fecha → vuelve a `pendiente`
- Commits de la sesión:
  - `ec2727e` fix(portal): corregir desfase UTC en fechas (primera versión parcial)
  - `372dfda` feat(portal): logos de equipos, separar Jornadas/Resultados y centrar cards
  - `cfa025f` fix(portal): corregir fecha ISO de pg y deshabilitar botones de jornadas finalizadas
  - `ad0c58e` feat(partidos): auto-estado programado/pendiente y activación de jornadas por estado

### 2026-03-17 (sesión 2)
- Portal publico / tab Jornadas:
  - nueva subtab `Jornadas` agregada como primera pestaña en el panel de cada categoria del portal.
  - `portalVerCampeonato()` ahora fetcha `GET /api/public/eventos/:id/partidos` en paralelo con el resto de datos del evento.
  - `renderJornadasPortal()` mejorado:
    - selector de jornada con botones numerados (`J1`, `J2`, ...) para navegar entre fechas sin scrollear.
    - la jornada activa se determina automaticamente: primera con partidos pendientes, o ultima si todo esta finalizado.
    - cada card de jornada muestra la fecha/rango de fechas extraída de `fecha_partido` de los partidos.
    - badge de estado por jornada: `Próxima` (azul), `En curso` (amarillo), `Finalizada` (verde).
    - solo se muestra una jornada a la vez (toggled por selector), sin scroll lateral.
  - el filtro de `portal_jornadas_habilitadas` del organizador se aplica correctamente: el backend ya filtra, el frontend renderiza solo las jornadas recibidas.
  - nuevos estilos en `portal.css`:
    - `.portal-jornadas-wrap`, `.portal-jornadas-selector`, `.portal-jornada-selector-btn`
    - `.portal-jornada-badge` con variantes `badge-proxima`, `badge-en-curso`, `badge-finalizada`
    - `.portal-jornada-card-title`, `.portal-jornada-fecha`, `.portal-jornada-card-meta`
  - validacion tecnica:
    - `node --check frontend/js/portal.js` => OK

### 2026-03-17
- Fixture / gestion avanzada:
  - nuevo endpoint `DELETE /partidos/evento/:evento_id/fixture` para eliminar el fixture completo de un evento.
    - detecta partidos finalizados y exige confirmacion (`force=true`) antes de borrarlos.
    - boton `Eliminar Fixture` (rojo) en `partidos.html` > seccion Generacion de Fixture.
  - nuevo endpoint `POST /partidos/evento/:evento_id/regenerar-preservando` para regenerar el fixture conservando partidos ya jugados.
    - conserva partidos en estado `finalizado` / `no_presentaron_ambos`.
    - elimina solo partidos pendientes y regenera round-robin completo para los equipos actuales.
    - soporta modo con grupos (`grupo_equipos`) y sin grupos (`evento_equipos`).
    - continua numeracion de jornadas desde la ultima jugada + 1.
    - boton `Regenerar (preservar jugados)` (amarillo) en `partidos.html`.
  - ambos botones se muestran solo cuando existe fixture generado en el evento.
- Portal publico / control de jornadas visibles:
  - nueva columna `portal_jornadas_habilitadas JSONB` en tabla `eventos` (agregada via `ALTER TABLE IF NOT EXISTS`, sin migracion separada).
    - `null` = mostrar todas las jornadas (backward compatible).
    - `[1,2]` = solo esas jornadas visibles en el portal.
    - `[]` = ninguna jornada visible.
  - filtro aplicado en `publicPortalService` al servir partidos publicos por categoria.
  - nuevos endpoints:
    - `GET /organizador-portal/eventos/:id/jornadas-portal`
    - `PUT /organizador-portal/eventos/:id/jornadas-portal`
    - `GET /organizador-portal/campeonatos/:id/eventos`
  - UI en `organizador-portal.html`: seccion con checkboxes por jornada, botones `marcar todas`, `desmarcar todas` y `sin filtro (todas)`.
  - validacion tecnica:
    - `node --check backend/controllers/organizadorPortalController.js`
    - `node --check backend/controllers/partidoController.js`
    - `node --check backend/models/Partido.js`
    - `node --check backend/services/publicPortalService.js`
    - `node --check frontend/js/organizador-portal.js`
    - `node --check frontend/js/partidos.js`

### 2026-03-16
- Playoff / eliminatorias:
  - `eliminatorias.html` ya soporta valores de `clasificados_por_grupo` mayores a `6` en la UI de playoff.
  - se corrigio la herencia del valor guardado en la categoria para que el selector no quede vacio cuando una categoria clasifica `8` o mas por grupo.
  - `frontend/js/eliminatorias.js` ahora usa el valor persistido del evento/configuracion como fallback operativo antes de cargar clasificacion manual o generar la llave.
  - con esto la logica existente de reemplazo por equipos eliminados vuelve a aplicarse correctamente en categorias distintas a Abierta, porque el flujo deja de degradarse a `0`/`2` cupos por un problema visual del selector.
  - la plantilla `balanceada_8vos` se renombro en UI como `Evitar reencuentros tempranos de grupo (balanceada)`.
  - esa plantilla ahora cubre dos escenarios:
    - `4 grupos x 4 clasificados`: sugiere `A vs C` y `B vs D`, mostrando la vista previa `P1..P8`.
    - `2 grupos x N clasificados`: arma un sembrado espejo `A/B` siguiendo el orden deportivo solicitado por el cliente (ej. para `8` clasificados: `1A-8B`, `2B-7A`, `3A-6B`, `4B-5A`, espejo al lado derecho).
  - la vista previa ya refleja ambos casos y, cuando el playoff arranca en `8vos`, se dibuja una grilla tipo bracket para que el organizador confirme visualmente el armado antes de generarlo.
- Jugadores / roster por categoria:
  - se incorporo la migracion `045_jugadores_evento_categoria.sql`.
  - se agrego la migracion `046_jugadores_cedula_por_evento.sql` para eliminar la restriccion global `jugadores_dni_key`.
  - `jugadores` ahora soporta `evento_id` para que la nomina quede asociada a la categoria/evento y no solo al `equipo_id`.
  - `backend/models/Jugador.js` ya separa por categoria:
    - lectura de plantel,
    - conteo maximo de jugadores,
    - validacion de cédula,
    - validacion de numero de camiseta,
    - capitan por categoria.
  - `backend/models/Partido.js` arma la planilla usando `Jugador.obtenerPorEquipo(equipo_id, partido.evento_id)`, por lo que el plantel visible del partido ya queda acotado a la categoria real.
  - `frontend/js/planilla.js` y el flujo mobile ya envian `evento_id` en el alta de jugadores para que las inscripciones hechas desde planilla/app tambien queden en la categoria correcta.
  - compatibilidad:
    - equipos de una sola categoria siguen leyendo filas legacy `evento_id IS NULL` hasta completar migracion.
    - equipos de multiples categorias ya se leen solo por `evento_id` para cortar el problema de nomina compartida.
  - validacion local:
    - migracion `045` aplicada en BD local: `OK`
    - migracion `046` aplicada en BD local: `OK`
    - verificacion posterior: `733/733` jugadores con `evento_id` cargado.
    - verificacion posterior: la unicidad vieja por `cedidentidad` fue reemplazada por `jugadores_cedidentidad_evento_uidx`.
  - despliegue:
    - migraciones `045` y `046` aplicadas en Render: `OK`
    - verificacion remota:
      - restriccion vieja `jugadores_dni_key` ausente,
      - indice `jugadores_cedidentidad_evento_uidx` presente.
- Jugadores / categorías activas:
  - se corrigió la validación de cédula al crear/editar/importar jugadores para que use el `evento_id` actual enviado por la UI.
  - el bloqueo ya no se calcula con todas las categorías donde esté inscrito el equipo destino, sino con la categoría concreta desde la que se registra el jugador.
  - impacto: un jugador vuelve a poder inscribirse en distintas categorías del mismo campeonato, incluso con equipos diferentes, siempre que no repita en la misma categoría.
- Tablas manuales vs resultados reales:
  - se ajustó la invalidación automática al cargar resultados/planillas.
  - antes, un resultado nuevo en un grupo eliminaba las tablas manuales de todo el evento.
  - ahora:
    - en formato por grupos, solo se invalida la tabla manual, la clasificación manual y la reclasificación del grupo afectado,
    - la llave eliminatoria del evento se limpia completa para obligar regeneración coherente.
  - esto evita perder correcciones manuales de otros grupos no afectados.
- Eliminatorias / plantilla mejores perdedores:
  - se incorporo la nueva plantilla `Mejores perdedores (24 -> 12vos -> 8vos)` dentro de la configuracion de playoff.
  - la opcion ya queda visible en:
    - `eventos.html`,
    - `eliminatorias.html`.
  - comportamiento implementado:
    - genera una ronda inicial `12vos` con 24 clasificados,
    - clasifica automaticamente a los 12 ganadores,
    - reserva `4` cupos `MP1..MP4` para mejores perdedores,
    - al cerrarse los `12vos`, el backend calcula los mejores perdedores con las mismas reglas deportivas vigentes:
      - rendimiento/porcentaje,
      - diferencia de goles,
      - goles a favor,
      - enfrentamiento directo cuando aplique,
      - fair play final.
  - los cupos `MP` se completan automaticamente antes de `8vos` siempre que la ronda siguiente no haya empezado.
  - se agregaron etiquetas y soporte visual para la nueva ronda `12vos` en:
    - backend de eliminatorias,
    - `frontend/js/eliminatorias.js`,
    - `frontend/js/portal.js`.
  - tambien se blindo la logica de byes para que un ganador de `12vos` no avance solo mientras el slot del mejor perdedor siga pendiente.

### 2026-03-15
- Tablas manuales vs resultados reales:
  - se corrigio el desfase donde una `edicion manual activa` podia congelar puntos/posiciones antiguas despues de registrar nuevos partidos o guardar una planilla finalizada.
  - ahora, cuando cambia el resultado deportivo real de un partido (`resultado`, `estado`, `shootouts`), el sistema invalida automaticamente:
    - `tabla_posiciones_manuales`,
    - `evento_clasificados_manuales`,
    - `evento_reclasificaciones_playoff`,
    - `partidos_eliminatoria`
    del evento afectado.
  - ademas se registra auditoria automatica sobre la tabla manual removida con comentario de invalidacion por nuevo resultado real.
  - impacto funcional:
    - la tabla vuelve a calcularse con los datos reales del partido,
    - el playoff debe regenerarse despues de ese cambio para no quedar desfasado.
- Eliminatorias / llaves configurables desde categoria:
  - se agrego configuracion inicial de playoff directamente en la categoria/evento para definir:
    - `playoff_plantilla`,
    - `playoff_tercer_puesto`.
  - nuevas opciones visibles:
    - `Estandar`,
    - `Balanceada 8vos`.
  - la opcion `Balanceada 8vos` implementa el armado solicitado para 16 clasificados desde cruces de grupos, generando:
    - `8VO P1: 1A vs 4C`,
    - `8VO P2: 2B vs 3D`,
    - `8VO P3: 1D vs 4B`,
    - `8VO P4: 2C vs 3A`,
    - `8VO P5: 1B vs 4D`,
    - `8VO P6: 2A vs 3C`,
    - `8VO P7: 1C vs 4A`,
    - `8VO P8: 2D vs 3B`.
  - la configuracion tambien permite incluir `Tercer y cuarto puesto`, creando un cruce extra entre perdedores de semifinal.
  - se ajusto la rotulacion de llaves/exportaciones para mostrar:
    - `8VO P#`,
    - `4TO G#`,
    - `SEM G#`,
    - `FINAL`,
    - `TERCER Y CUARTO`.
  - nuevas migraciones:
    - `database/migrations/043_evento_playoff_templates_y_tercer_puesto.sql`
    - `database/migrations/044_partidos_eliminatoria_fuente_ganador_perdedor.sql`
  - migraciones `043` y `044` aplicadas y verificadas en:
    - BD local,
    - PostgreSQL de Render.
  - validacion tecnica:
    - `node --check backend/models/Eliminatoria.js`
    - `node --check backend/controllers/eventoController.js`
    - `node --check frontend/js/eliminatorias.js`
    - `node --check frontend/js/eventos.js`
    - `node --check frontend/js/portal.js`
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- Eliminatorias / reclasificación operativa:
  - se corrigio el flujo de `partido_extra_reclasificacion` para que, al guardar la clasificacion manual, la reclasificacion ya no quede solo como registro logico.
  - ahora cada reclasificacion genera y enlaza un `partido` real mediante `evento_reclasificaciones_playoff.partido_id`.
  - desde `eliminatorias.html` ya queda visible:
    - `Ver en partidos`,
    - `Abrir planilla`,
    - numero de partido y estado operativo.
  - ese partido extra tambien aparece en `partidos.html` con badge `Partido extra playoff`, permitiendo registrar planilla y resultado como cualquier otro partido del evento.
  - cuando la planilla deja el partido `finalizado`, el backend sincroniza automaticamente el ganador hacia la reclasificacion y libera el cupo playoff correspondiente.
  - nueva migracion:
    - `database/migrations/042_reclasificacion_playoff_partido_operativo.sql`
  - migracion `042` aplicada y verificada en:
    - BD local,
    - PostgreSQL de Render.
  - validacion tecnica:
    - `node --check backend/models/Eliminatoria.js`
    - `node --check frontend/js/eliminatorias.js`
    - `node --check frontend/js/partidos.js`
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- Portal publico / playoff:
  - se corrigio la publicacion del bloque `Playoff` en `portal.html` para que ya no muestre llaves desactualizadas.
  - el backend ahora compara la llave guardada en `partidos_eliminatoria` contra la clasificacion vigente del evento antes de publicarla.
  - si detecta equipos eliminados dentro de la llave, cambios de sembrado o cupos pendientes, el portal deja de renderizar la ronda y muestra un mensaje claro de regeneracion.
  - para eventos con cupo vacante, el portal tambien bloquea la publicacion hasta que se resuelva la reclasificacion o se regenere la llave.
  - validacion real ejecutada sobre el evento publico donde aparecian `Inter FC` y `San Rafael`:
    - resultado esperado: `inconsistente=true`, `codigo=bracket_desactualizado`,
    - detalle: `Equipos fuera de clasificación detectados: Inter FC, San Rafael. Regenera el playoff.`
  - archivos clave:
    - `backend/models/Eliminatoria.js`
    - `backend/services/publicPortalService.js`
    - `frontend/js/portal.js`

### 2026-03-14
- Tablas / auditoria / playoff:
  - se habilito edicion manual de tablas de posiciones solo para `administrador`.
  - la correccion manual exige comentario de auditoria y guarda:
    - snapshot anterior,
    - snapshot nuevo,
    - usuario responsable,
    - fecha de cambio.
  - nuevas migraciones:
    - `database/migrations/040_tablas_posiciones_manual_y_auditoria.sql`
    - `database/migrations/041_reclasificacion_playoff_vacantes.sql`
  - ambas migraciones quedaron aplicadas y verificadas en:
    - BD local,
    - PostgreSQL de Render.
  - la clasificacion a playoff ahora consume la misma tabla ajustada que ve el modulo `tablas`, por lo que:
    - los equipos eliminados no entran a los cupos playoff,
    - una correccion manual de posiciones hecha por administrador se refleja al calcular clasificados.
  - la tabla manual ahora se reordena automaticamente cuando el administrador cambia puntos o estadisticas; la `posicion manual` queda solo como desempate final si los equipos terminan igualados.
  - cuando un grupo queda con vacante real de clasificacion, el sistema ya puede abrir una `reclasificación playoff` entre los mejores opcionados externos al grupo.
  - la reclasificacion queda registrada por cupo, evita reutilizar equipos en varios cupos y exige resolver ganador antes de generar la llave definitiva.
  - validacion tecnica:
    - `node --check backend/controllers/tablaController.js`
    - `node --check backend/models/Eliminatoria.js`
    - `node --check backend/controllers/eliminatoriaController.js`
    - `node --check frontend/js/tablas.js`
    - `node --check frontend/js/eliminatorias.js`
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- QA / despliegue / migraciones:
  - se sincronizo `main` con remoto y se aplico la migracion `039_jugadores_foto_carnet_recorte.sql` en:
    - BD local,
    - PostgreSQL de Render.
  - se detecto que los scripts de validacion con dataset real tomaban por defecto un campeonato QA/admin no publico y fallaban al llegar a `/api/public/...`.
  - `backend/scripts/e2eOperationalFlowCheck.js` y `backend/scripts/qaUiDatasetCheck.js` ahora descubren automaticamente un campeonato/evento/partido/equipo visibles en portal publico antes de ejecutar las comprobaciones deportivas/publicas.
  - validacion tecnica ejecutada:
    - `npm --prefix backend run smoke:roles` => `PASS 18/18`,
    - `npm --prefix backend run smoke:frontend` => `PASS 38/38`,
    - `npm --prefix backend run smoke:matrix` => `PASS 48/48`,
    - `npm --prefix backend run e2e:ops-flow` => `OK dataset campeonato=2 evento=8 partido=65 equipo=42`,
    - `npm --prefix backend run qa:ui-dataset` => `OK dataset campeonato=2 evento=8 partido=65 equipo=42`.
- Navegacion interna / UX:
  - se implemento `RouteContext` en `frontend/js/core.js` para guardar contexto de navegacion interna en `sessionStorage`.
  - las pantallas internas ya no dependen de `?campeonato=...&evento=...&equipo=...&partido=...` visibles en la barra del navegador.
  - el sistema ahora limpia la URL al cargar y mantiene el contexto entre:
    - `campeonatos -> eventos`
    - `eventos -> equipos`
    - `equipos -> jugadores`
    - `equipos -> sorteo`
    - `sorteo -> grupos`
    - `grupos -> playoff`
    - `partidos -> planilla`
    - `partidos -> fixture plantilla`
    - `partidos -> eliminatorias`
    - `planilla -> partidos`
    - `tablas`
  - se mantiene soporte de compatibilidad para enlaces antiguos con query string: el modulo toma el contexto una vez y luego limpia la barra.
  - validacion tecnica:
    - `node --check frontend/js/core.js`
    - `node --check frontend/js/campeonatos.js`
    - `node --check frontend/js/eventos.js`
    - `node --check frontend/js/equipos.js`
    - `node --check frontend/js/jugadores.js`
    - `node --check frontend/js/sorteo.js`
    - `node --check frontend/js/gruposgen.js`
    - `node --check frontend/js/eliminatorias.js`
    - `node --check frontend/js/partidos.js`
    - `node --check frontend/js/planilla.js`
    - `node --check frontend/js/fixtureplantilla.js`
    - `node --check frontend/js/tablas.js`
  - pendiente de prueba manual:
    - verificar visualmente todos los flujos internos despues de `Ctrl + F5` para confirmar que la barra quede limpia en cada modulo.
- Jugadores / carnés:
  - se agregó soporte de recorte estable para `foto carné`.
  - el ajuste visual ahora se previsualiza con `canvas` para representar el recorte real.
  - al guardar, el sistema genera y sube una imagen recortada específica del carné (`foto_carnet_recorte_url`) sin perder la foto original.
  - el PDF y la impresión del carné ahora priorizan esa imagen recortada, evitando desfases entre preview y exportación.
  - el ajuste ahora permite arrastrar la imagen con mouse o dedo, incluye guía visual para el rostro y añade botón `Restablecer` para volver al encuadre base.
  - se agregó la migración `database/migrations/039_jugadores_foto_carnet_recorte.sql`.
  - validación técnica:
    - `node --check backend/models/Jugador.js`
    - `node --check backend/controllers/jugadorController.js`
    - `node --check backend/routes/jugadorRoutes.js`
    - `node --check frontend/js/jugadores.js`
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- Seguridad / sesion:
  - `frontend/js/core.js` ahora muestra una advertencia previa con cuenta regresiva antes del cierre automatico por inactividad.
  - el usuario puede elegir `Seguir conectado` para renovar la sesion o `Cerrar sesión ahora` si quiere salir manualmente.
  - la advertencia tambien se sincroniza correctamente con la actividad de otras pestañas.
  - validacion tecnica:
    - `node --check frontend/js/core.js`,
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- Jugadores / uploads:
  - se corrigio el guardado de jugadores con foto/documentos para que use `ApiClient.requestForm(...)` y herede el token de autenticacion.
  - `frontend/js/api.js` ahora expone mejor el `detalle` de errores HTTP cuando el backend devuelve un mensaje tecnico controlado.
  - `backend/config/multerConfig.js` amplia el limite de imagenes a `8MB`.
  - `backend/server.js` transforma errores de `multer` (por ejemplo `LIMIT_FILE_SIZE`) en respuestas `400` con mensaje claro.
  - `backend/controllers/jugadorController.js` ya responde `400` cuando el archivo no pasa la validacion de tipo (`req.fileValidationError`), evitando que llegue como error interno generico.
  - validacion tecnica:
    - `node --check frontend/js/api.js`
    - `node --check frontend/js/jugadores.js`
    - `node --check backend/config/multerConfig.js`
    - `node --check backend/controllers/jugadorController.js`
    - `node --check backend/server.js`
    - `npm --prefix backend run smoke` => `PASS 9/9`.

### 2026-03-13
- Repositorio:
  - se auditaron y consolidaron cambios locales pendientes antes de sincronizar con remoto.
  - migraciones aplicadas en BD local:
    - `database/migrations/037_eventos_clasificacion_tabla_acumulada.sql`
    - `database/migrations/038_jugadores_foto_carnet_zoom.sql`
  - validacion tecnica:
    - `node --check` sobre backend/frontend modificados,
    - `npm --prefix backend run smoke` => `PASS 9/9`.
- UX del sistema deportivo:
  - `frontend/js/core.js` y `frontend/css/style.css` ahora muestran un boton visible `Salir` junto al badge del usuario en la topbar.
  - en movil el bloque de usuario hace wrap y el boton baja debajo del nombre cuando no entra en una sola fila.
- Seguridad / sesion:
  - `frontend/js/core.js` ya fuerza cierre de sesion automatico tras `1 hora` de inactividad en cualquier dispositivo.
  - la ultima actividad se sincroniza entre pestañas con `localStorage` y `login.html` muestra aviso cuando la sesion fue cerrada por timeout.
  - `frontend/js/api.js`, `frontend/js/login.js` y `frontend/js/register.js` ya consumen `refreshToken` para acompañar el cierre de sesion y el control de actividad.
- Jugadores:
  - `backend/models/Jugador.js` ya permite reutilizar la misma cedula en distintas categorias y equipos del mismo campeonato si cumple edad; desde la migracion `068`, el bloqueo por equipo dentro de una categoria se valida al guardar planilla, con el primer equipo que juega.
  - `frontend/jugadores.html`, `frontend/js/jugadores.js` y `frontend/css/style.css` ajustaron la experiencia de fichas/tarjetas:
    - hero visual con `foto carné`,
    - fallback al logo del equipo o placeholder,
    - reubicacion de `Planilla` en la franja de acciones,
    - controles de ajuste de foto sin barras visibles, solo con botones de zoom y posicion.
  - pendiente de UX:
    - validar con datos reales si el layout final de cards de jugadores debe quedarse en `4/3/2/1` o endurecer un minimo mayor por card.

### 2026-03-12
- Usuarios / organizadores:
  - `frontend/usuarios.html` y `frontend/js/usuarios.js` ya alinean el alta/edicion del rol `organizador` con la base usada por `Mi Landing`.
  - desde el formulario de usuarios ya se puede capturar:
    - nombre de organizacion,
    - lema publico,
    - correo de contacto publico,
    - telefono / WhatsApp publico,
    - logo de la organizacion.
  - al editar un organizador, `usuarios.html` consulta su contexto real de `Mi Landing` y precarga:
    - branding,
    - contacto,
    - logo actual.
  - si el administrador sube logo desde usuarios, el archivo se sincroniza contra `organizador_portal_config` sin obligar a entrar luego a `organizador-portal.html`.
- Backend / sincronizacion:
  - `backend/controllers/authController.js` ahora sincroniza automaticamente el perfil base del organizador hacia `OrganizadorPortal` en:
    - registro publico del organizador,
    - alta de usuario organizador por administrador,
    - actualizacion de usuario organizador.
  - `backend/models/OrganizadorPortal.js` ya mantiene sincronizado `usuarios.organizacion_nombre` cuando el nombre de organizacion se cambia desde `Mi Landing`, evitando divergencia entre ambos modulos.
- Verificacion:
  - validacion de sintaxis OK en:
    - `frontend/js/usuarios.js`,
    - `frontend/js/api.js`,
    - `backend/controllers/authController.js`,
    - `backend/models/OrganizadorPortal.js`.
  - smoke backend:
    - `npm --prefix backend run smoke` => `PASS 9/9`.

### 2026-03-11
- Carnés:
  - nueva migracion:
    - `database/migrations/035_campeonato_fondo_carnet.sql`.
  - `campeonatos` ya permite gestionar un `fondo de carné / marca de agua` independiente del logo.
  - el fondo se usa como capa visual sobre el carné mezclando:
    - imagen subida,
    - colores del campeonato,
    - logo del campeonato.
  - el organizador puede:
    - subirlo,
    - reemplazarlo,
    - eliminarlo.
  - el render queda unificado para:
    - vista previa,
    - impresion,
    - exportacion PDF.
  - la migracion `035` ya fue aplicada:
    - en BD local,
    - en PostgreSQL remoto de Render.
- Portal del organizador:
  - se implemento la base de branding/media propia por organizador con nueva migracion:
    - `database/migrations/034_organizador_portal_branding.sql`.
  - nuevo modulo privado `Mi Landing` para organizadores con gestion de:
    - configuracion basica del portal,
    - auspiciantes propios,
    - media publica para landing,
    - media publica para cards/galeria de campeonatos.
  - el portal publico ya separa los auspiciantes del organizador de los auspiciantes institucionales LT&C.
  - las cards de campeonatos ahora pueden consumir primero:
    - media publica del campeonato,
    - logo del organizador,
    - y solo despues fallback LT&C.
  - la migracion `034` ya fue aplicada:
    - en BD local,
    - en PostgreSQL remoto de Render.
- Textos visibles:
  - se corrigio la ortografia visible de `carnet/carnets` a `carné/carnés` en formularios, reportes y mensajes al usuario sin tocar claves tecnicas (`foto_carnet_url`, ids internos, etc.).
- Jugadores:
  - se corrigio el bug de `fecha_nacimiento` que restaba un dia en tarjetas/listados por conversion de zona horaria del navegador.
  - ahora se puede eliminar la `foto carné` desde el modal/perfil del jugador y el backend limpia el archivo reemplazado o marcado para borrado.
  - los campos de `foto_cedula` y `foto_carnet` quedan listos para captura directa desde celular (`capture=environment` / `capture=user`), facilitando la toma de foto en cancha.
- Portal publico:
  - el listado general vuelve a mostrar torneos `borrador` / `inscripcion` cuando son campeonatos reales del organizador o registros legacy con `organizador` informado.
  - se mantiene fuera del portal cualquier campeonato de `administrador` o QA.
- Campeonatos:
  - se ampliaron los tipos de futbol soportados en backend/frontend:
    - `futbol_11`,
    - `futbol_9`,
    - `futbol_8`,
    - `futbol_7`,
    - `futbol_6`,
    - `futbol_5`,
    - `futsala`,
    - `indor`.
  - nueva migracion agregada:
    - `database/migrations/033_campeonatos_tipos_futbol_ampliados.sql`.
  - la migracion `033` ya fue aplicada:
    - en BD local,
    - en PostgreSQL de Render.
- Portal/landing:
  - `Ingresar` y `Registrarse` ahora abren en nueva ventana para no romper la navegacion del portal publico compartible.

### 2026-03-10
- Render ya quedo operativo en produccion inicial:
  - servicio `https://ltyc.onrender.com` en estado `Live`,
  - verificados endpoints:
    - `/salud`,
    - `/testDb`.
  - favicon LT&C visible en navegador.
- Sorteo endurecido para no romper integridad:
  - `backend/models/Grupo.js` ya impide reiniciar/eliminar grupos si la categoria tiene:
    - partidos programados,
    - eliminatorias generadas.
  - `backend/controllers/grupoController.js` devuelve error de negocio controlado (`400`) en vez de fallo FK/`500`.
- Portal publico refinado para operacion real:
  - `frontend/js/portal.js` ya lista todas las cards reales visibles del organizador, incluyendo torneos proximos creados en el sistema.
  - se eliminan cards estaticas/de relleno de proximos torneos.
  - las cards ahora muestran:
    - nombre del organizador sobre el nombre del campeonato,
    - fecha consistente aun cuando falte `fecha_fin`.
  - la palabra `ELIMINADO` en tablas publicas/internas se redujo visualmente para no endurecer tanto la fila.
- Auspiciantes del portal compartible reforzados:
  - `backend/services/publicPortalService.js` ya usa fallback por filesystem (`/uploads/auspiciantes`) cuando no existen relaciones cargadas en BD.
  - pendiente operativo en Render:
    - copiar tambien los archivos reales de `uploads/` al almacenamiento persistente para que el portal muestre imagenes reales.
- Proteccion visual de rutas privadas:
  - `frontend/js/core.js` ahora oculta el `body` de paginas privadas mientras se valida la sesion/rol.
  - objetivo:
    - evitar que se vea contenido interno durante la navegacion directa antes del redirect/autorizacion.

- Portal publico deportivo ajustado para operacion real:
  - `backend/services/publicPortalService.js` ahora expone solo campeonatos creados por usuarios con rol `organizador`.
  - quedan excluidos del portal general:
    - campeonatos creados por `administrador`,
    - campeonatos de QA/pruebas ligados a cuentas administrativas.
  - `backend/controllers/publicPortalController.js` y `backend/routes/publicRoutes.js` ahora protegen tambien en dominio publico:
    - `goleadores`,
    - `tarjetas`,
    - `fair play`,
    de modo que no puedan consultarse por `evento_id` oculto si el campeonato no es publico.
- Landing publica por organizador endurecida:
  - `backend/controllers/authController.js` deja de mezclar campeonatos por alias de texto,
  - la landing de organizador ahora lista solo campeonatos con `creador_usuario_id = organizador`.
- UX del detalle publico del campeonato refinada:
  - `frontend/js/portal.js` mantiene nombre del campeonato arriba y tabs por categoria,
  - las subtabs deportivas quedan alineadas a la operacion solicitada:
    - `Tabla de posiciones`,
    - `Goleadores`,
    - `Fair play`,
    - `Tarjetas amarillas`,
    - `Tarjetas rojas`.
  - se elimina de esta vista publica el foco en `Jornadas`/`Tarjetas` combinadas para simplificar lectura estadistica.
- Layout responsive de tablas publicas:
  - `frontend/css/portal.css` y `frontend/js/portal.js` ahora muestran tablas de posiciones:
    - `2` bloques por fila en desktop,
    - `1` bloque por fila en tablet/movil.

- Preparacion de despliegue en Render:
  - nuevo documento `docs/DEPLOY_RENDER.md` con:
    - variables requeridas,
    - uso de `DATABASE_URL`,
    - `render.yaml`,
    - consideraciones de `uploads/`.
  - nuevo archivo `render.yaml` para bootstrap de un solo servicio Node en Render.
- Backend listo para despliegue por URL de conexion:
  - `backend/config/database.js` ahora soporta:
    - `DATABASE_URL`,
    - `DATABASE_SSL` / `PGSSLMODE`,
    - fallback al esquema clasico `DB_*`.
- Frontend preparado para mismo origen en produccion:
  - `frontend/js/core.js` y `frontend/js/api.js` resuelven automaticamente la base de API segun entorno.
  - en local con Live Server se mantiene compatibilidad con `http://localhost:5000/api`.
  - en produccion el frontend consume `/api` sobre el mismo dominio.
- Portal publico mejorado:
  - `frontend/portal.html`, `frontend/js/portal.js` y `frontend/css/portal.css` ahora muestran:
    - detalle de campeonato con tabs por categoria,
    - subtabs por posiciones, jornadas, goleadores, tarjetas, fair play y playoff,
    - vista de jornadas agrupadas con metadatos de fecha/hora/cancha.
- Branding tecnico:
  - nuevo `frontend/favicon.svg`.
  - favicon agregado al portal y a las pantallas principales del sistema.
- Uploads estables para despliegue:
  - nuevo archivo `backend/config/uploads.js` para centralizar la ruta real de almacenamiento.
  - `backend/server.js` ahora publica `/uploads` desde `UPLOADS_DIR` si existe; en local mantiene fallback a `backend/uploads`.
  - `backend/config/multerConfig.js` escribe siempre sobre la misma ruta configurada.
  - controladores que eliminan o leen archivos (`campeonatos`, `equipos`, `auspiciantes`) ya no dependen de una ruta fija dentro del contenedor.
  - `render.yaml` queda preparado con disco persistente en `/var/data` y `UPLOADS_DIR=/var/data/uploads`.
  - documentado el paso operativo para copiar el contenido historico de `backend/uploads/` al disco persistente en Render.
- Jugadores: uploads reorganizados sin romper compatibilidad:
  - `backend/config/multerConfig.js` ahora permite carpetas por campo.
  - `backend/routes/jugadorRoutes.js` enruta:
    - `foto_cedula` -> `uploads/jugadores/cedulas`,
    - `foto_carnet` -> `uploads/jugadores/fotos`.
  - `backend/controllers/jugadorController.js` ya guarda nuevas URLs por subcarpeta manteniendo los campos existentes:
    - `foto_cedula_url`,
    - `foto_carnet_url`.
  - impacto operativo:
    - los carnets siguen reimprimiendose regenerando PDF desde BD + foto del jugador,
    - no se almacena una imagen final del carnet, por lo que no se rompe reimpresion historica.
- Seguridad de usuarios reforzada:
  - nueva migracion `database/migrations/031_usuarios_cambio_password_obligatorio.sql`.
  - `usuarios.debe_cambiar_password` ya queda disponible en backend.
  - usuarios creados por `administrador` u `organizador` quedan obligados a cambiar contraseña al primer ingreso.
  - nuevo endpoint autenticado:
    - `POST /api/auth/password/change`.
  - `frontend/js/core.js` ya fuerza el cambio al detectar una cuenta pendiente y expone accion visible `Cambiar clave` en el top bar.
  - `frontend/js/login.js` y `frontend/js/usuarios.js` ya informan al usuario/administrador cuando la cuenta exige cambio de contraseña.
  - `backend/middleware/authMiddleware.js` permite esta operacion incluso para roles en modo `solo_lectura` (`jugador`).
- Portal publico deportivo refinado para cierre visual:
  - `frontend/js/portal.js` reincorpora la subtab `Playoff` por categoria consumiendo `GET /api/public/eventos/:evento_id/eliminatorias`.
  - la llave publica ahora se muestra por rondas con tarjetas propias, manteniendo el avance del cuadro eliminatorio.
  - el portal ya replica el color de estados de la tabla interna:
    - fuera de clasificacion en naranja,
    - eliminados en rojo oscuro con causal visible.
  - `backend/controllers/tablaController.js` excluye equipos eliminados de `Fair Play`, tanto en panel interno como en portal publico.
- Usuarios internos con correo o username:
  - nueva migracion `database/migrations/032_usuarios_username_opcional.sql`.
  - `backend/models/UsuarioAuth.js` ahora acepta `email` nullable y `username` opcional/unique, con regla obligatoria de al menos un identificador.
  - `backend/controllers/authController.js` permite login por `identificador` (`correo o usuario`).
  - `frontend/login.html` y `frontend/js/login.js` cambian la UX de acceso a `Correo o usuario`.
  - `frontend/usuarios.html` y `frontend/js/usuarios.js` permiten crear/editar usuarios con:
    - correo,
    - username,
    - o ambos.
  - la recuperacion de contraseña sigue funcionando solo para cuentas con correo.

### 2026-03-09
- Configuracion compartida de clasificacion/playoff:
  - nueva persistencia `evento_playoff_config` para mantener sincronizados `tablas.html` y `eliminatorias.html`.
  - nuevos endpoints:
    - `GET /api/eliminatorias/evento/:evento_id/configuracion`,
    - `PUT /api/eliminatorias/evento/:evento_id/configuracion`,
    - `DELETE /api/eliminatorias/evento/:evento_id/configuracion`.
  - `frontend/tablas.html` y `frontend/eliminatorias.html` ahora consumen la misma fuente de verdad para:
    - `metodo_competencia`,
    - `clasificados_por_grupo`,
    - `origen_playoff`,
    - `metodo_playoff`,
    - `cruces_grupos`.
  - nueva migracion agregada:
    - `database/migrations/030_evento_playoff_config.sql`.
- Eliminacion manual por categoria:
  - nuevo servicio `backend/services/competitionStatusService.js` para centralizar estados competitivos de `evento_equipos`.
  - nuevas causales operativas soportadas:
    - `indisciplina`,
    - `deudas`,
    - `sin_justificativo_segunda_no_presentacion`.
  - nuevo endpoint `PUT /api/eventos/:evento_id/equipos/:equipo_id/estado-competencia` para eliminar o rehabilitar equipos dentro de una categoria.
- Clasificacion manual con sugerencia del sistema:
  - nuevo almacenamiento `evento_clasificados_manuales` para guardar decisiones del organizador por `grupo` y `slot_posicion`.
  - nuevos endpoints:
    - `GET /api/eliminatorias/evento/:evento_id/clasificacion`,
    - `PUT /api/eliminatorias/evento/:evento_id/clasificacion-manual`.
  - `backend/models/Eliminatoria.js` ahora:
    - excluye eliminados automaticos/manuales de llaves directas y playoff desde grupos,
    - permite sugerencia automatica por tabla y sobrescritura manual por grupo,
    - cuando un grupo queda incompleto puede proponer al mejor no clasificado elegible del evento,
    - permite guardar criterio manual por cupo:
      - `decision_organizador`,
      - `mejor_no_clasificado_evento`,
      - `partido_extra_reclasificacion`.
- UI operativa en eliminatorias:
  - `frontend/eliminatorias.html` agrega bloque `Estado competitivo de equipos`,
  - `frontend/eliminatorias.html` agrega bloque `Clasificación manual con sugerencia`,
  - `frontend/js/eliminatorias.js` permite:
    - marcar causal y detalle de eliminacion,
    - rehabilitar equipos manualmente eliminados,
    - escoger clasificados por grupo y guardar criterio del organizador,
    - usar candidatos adicionales del evento cuando no hay suficientes elegibles dentro del grupo.
- Tablas y equipos ya reflejan el nuevo estado:
  - `frontend/js/tablas.js` pinta eliminaciones manuales con su causal,
  - `frontend/js/equipos.js` muestra chips de eliminacion manual en tarjetas y tabla,
  - `backend/controllers/tablaController.js` reordena posiciones competitivas para que los eliminados bajen al final aunque tengan mejor puntaje,
  - los equipos fuera de clasificacion ahora se pintan en naranja/marron y los eliminados en rojo oscuro,
  - la leyenda de eliminacion/no presentacion ocupa mas espacio visual dentro de la celda.
- Sistema visual de avisos y dialogos unificado:
  - `frontend/js/core.js` reemplaza `alert/confirm/prompt` por dialogos reutilizables y notificaciones visuales.
  - integracion aplicada en modulos operativos:
    - usuarios,
    - campeonatos,
    - equipos,
    - sorteo,
    - grupos,
    - partidos,
    - planilla,
    - eliminatorias,
    - CMS.
- Migraciones agregadas del bloque:
  - `database/migrations/029_eliminacion_manual_y_clasificacion_manual.sql`,
  - `database/migrations/030_evento_playoff_config.sql`.
- Validacion tecnica:
  - `node --check backend/controllers/eventoController.js` (`PASS`),
  - `node --check backend/controllers/eliminatoriaController.js` (`PASS`),
  - `node --check backend/controllers/tablaController.js` (`PASS`),
  - `node --check backend/models/Eliminatoria.js` (`PASS`),
  - `node --check backend/services/competitionStatusService.js` (`PASS`),
  - `node --check frontend/js/eliminatorias.js` (`PASS`),
  - `node --check frontend/js/tablas.js` (`PASS`),
  - `node --check frontend/js/equipos.js` (`PASS`),
  - `node --check frontend/js/core.js` (`PASS`),
  - `npm --prefix backend run smoke` (`PASS`, 9/9).

### 2026-03-08
- Auditoria de edicion de planillas finalizadas:
  - `backend/models/Partido.js` incorpora control de motivo obligatorio (minimo 8 caracteres) cuando se edita una planilla ya finalizada.
  - se registra traza en `partido_planilla_ediciones` con:
    - `partido_id`,
    - `usuario_id`,
    - `motivo`,
    - `estado_anterior` (snapshot JSON),
    - `estado_nuevo` (snapshot JSON).
  - se agrega migracion `database/migrations/028_auditoria_edicion_planilla.sql`.
- API de planilla y mobile ajustadas para auditoria:
  - `backend/controllers/partidoController.js` ahora envia `usuario_id` a `Partido.guardarPlanilla` y respeta `statusCode` de errores de negocio.
  - `backend/services/mobileOperationsService.js` y `backend/services/mobileCompetitionService.js` soportan `editReason/motivoEdicion/motivo_edicion` para reapertura/edicion controlada desde clientes mobile.
- UX de planillaje:
  - en `frontend/planilla.js` al guardar una planilla finalizada se solicita motivo de edicion antes de enviar.
  - el selector de partidos resalta en amarillo estados cerrados (`finalizado` y `no_presentaron_ambos`) para evitar ediciones accidentales.

- Tablas por categoría: aislamiento por usuario y campeonato corregido.
  - `GET /api/eventos`, `GET /api/eventos/campeonato/:id` y `GET /api/eventos/:id` ahora requieren autenticación y respetan alcance de organizador por campeonato.
  - `GET /api/tablas/*` ahora es privado (autenticado) para evitar cruces de datos internos; el portal público mantiene sus endpoints propios en `/api/public/*`.
  - se reforzó control de acceso por organizador también en lectura/edición de canchas y equipos de categoría.
- Pantalla `tablas.html` mejorada para operación multi-campeonato:
  - nuevo selector de campeonato (`Campeonato -> Categoría`),
  - selección de contexto persistida por usuario en `localStorage` para evitar arrastre de contexto entre cuentas (ejemplo: administrador vs organizador),
  - nuevo bloque `Formato de Clasificación` con botón explícito `Guardar formato` para persistir `metodo_competencia` y `clasificados_por_grupo` de la categoría.
- Resultado del ajuste:
  - organizador ya no recibe categorías de campeonatos ajenos,
  - las tablas se generan sobre el campeonato/categoría seleccionados,
  - el formato de clasificación se guarda de forma explícita desde el módulo de tablas.

- Clasificacion por grupo y tablas:
  - `eventos/categorias` ahora permite configurar `clasificados_por_grupo`,
  - `tablas` muestra el cupo por grupo en el resumen,
  - los equipos fuera de clasificacion se pintan en rojo,
  - si un equipo queda eliminado automaticamente por inasistencias, tambien se marca en rojo y se etiqueta como `Eliminado`.
- No presentacion acumulada por categoria:
  - nueva persistencia en `evento_equipos` para `no_presentaciones` y `eliminado_automatico`,
  - al guardar una planilla, el backend recalcula no presentaciones por equipo dentro de la categoria,
  - con `3` no presentaciones el equipo queda eliminado automaticamente en esa categoria.
- Correccion de doble inasistencia:
  - `ambos no se presentan` ahora guarda `resultado_local/resultado_visitante = NULL`,
  - el estado del partido queda `no_presentaron_ambos`,
  - no se contabiliza como partido jugado,
  - se mantiene la multa por arbitraje/no presentacion para ambos equipos.
- Migraciones aplicadas en la BD local:
  - `database/migrations/026_ambos_no_presentes_sin_resultado.sql`,
  - `database/migrations/027_clasificacion_y_no_presentacion_automatica.sql`.
- Prueba E2E operativa agregada (solo lectura, datos reales):
  - nuevo script `backend/scripts/e2eOperationalFlowCheck.js`,
  - nuevo comando `npm run e2e:ops-flow`,
  - valida punta a punta: autenticacion -> campeonato -> categoria -> equipos -> grupos -> partidos -> planilla -> tablas -> finanzas -> portal publico.

### 2026-03-07
- Planillaje y disciplina:
  - se corrigio el tratamiento de `doble amarilla` para no perder la trazabilidad disciplinaria al guardar/reabrir planillas,
  - ahora la roja generada por `2 TA` queda marcada explicitamente como `Expulsion por doble amarilla`,
  - la suspension conserva la regla correcta:
    - `doble amarilla` -> `1 partido`,
    - `roja directa` -> `2 partidos`.
- Planilla operativa mejorada:
  - nueva inscripcion rapida de jugadores desde `planilla.html`,
  - alta por equipo sin salir del formulario del partido,
  - recarga del plantel sin perder goles/tarjetas/pagos/observaciones ya capturados en pantalla.
- Ajustes operativos de planilla:
  - faltas de `1ER` y `2DO` tiempo ahora se capturan por clic y se guardan por equipo/tiempo para alimentar fair play,
  - el encabezado de planilla mueve los logos de los equipos junto al marcador y reserva el bloque derecho para auspiciantes,
  - la no presentacion parcial ya bloquea solo el lado ausente y mantiene habilitados los pagos/evidencia del equipo que si se presenta.
- Reporteria operativa adicional de disciplina:
  - `frontend/partidos.html` incorpora nueva pestaña `Reporte Sanciones`,
  - consolidado operativo por categoria con foco en:
    - jugadores suspendidos,
    - jugadores con amarillas acumuladas,
    - resumen por equipos con novedades,
  - incluye impresion y exportacion PDF para uso previo a programacion/partidos.
- Modulo financiero ampliado en reporteria ejecutiva:
  - `frontend/finanzas.html` incorpora nuevo bloque `Resumen Ejecutivo por Equipo`,
  - consolidado por equipo con:
    - campeonato y categoria,
    - cargos, abonos y saldo actual,
    - cargos abiertos y vencidos,
    - saldo por inscripcion, arbitraje y multas,
  - incluye impresion dedicada para salida operativa/administrativa.
- Alertas operativas extendidas a gestion de equipos:
  - `frontend/equipos.html` suma bloque `Alertas Operativas`,
  - cada tarjeta/tabla de equipo ahora muestra chips de:
    - deuda pendiente,
    - jugadores suspendidos,
    - seguimiento por amarillas acumuladas,
  - la vista se alimenta con:
    - morosidad del equipo desde finanzas,
    - estado disciplinario por categoria desde jugadores/partidos.
- Alertas operativas extendidas a gestion de partidos:
  - `frontend/partidos.html` suma bloque `Alertas Operativas de los Partidos Mostrados`,
  - cada partido ahora muestra alertas separadas para local y visitante:
    - deuda,
    - suspendidos,
    - seguimiento por amarillas,
  - la tabla de partidos incorpora nueva columna `Alertas` con el mismo detalle operativo.
- Validacion tecnica del bloque:
  - `node --check backend/models/Partido.js` (`PASS`),
  - `node --check frontend/js/planilla.js` (`PASS`),
  - `node --check frontend/js/partidos.js` (`PASS`),
  - `node --check frontend/js/finanzas.js` (`PASS`),
  - `node --check frontend/js/equipos.js` (`PASS`).

### 2026-03-05
- CMS Portal Publico - Fase 6 (cierre operativo) avanzando:
  - endurecimiento de validaciones en backend para modelos CMS:
    - `Noticia`: limpieza de texto y validacion de `imagen_portada_url`,
    - `GaleriaItem`: validacion de `imagen_url` y limites de texto,
    - `PortalContenido`: validacion de email de contacto, URLs sociales y normalizacion de cards/iconos,
    - `ContactoMensaje`: validacion de formato de email y longitud minima de mensaje.
- Formulario publico de contacto reforzado contra abuso:
  - rate-limit por `IP + email` (maximo 3 envios cada 10 minutos),
  - campo honeypot `website` integrado para mitigar bots basicos,
  - respuesta `429` para exceso de solicitudes.
- Frontend landing actualizado para hardening de contacto:
  - nuevo input oculto honeypot en `index.html`,
  - envio del campo `website` desde `frontend/js/portal.js`.
- Documentacion de cierre de fases CMS agregada:
  - `docs/CHECKLIST_QA_CMS_PORTAL_PUBLICO.md`,
  - `docs/GUIA_DESPLIEGUE_CMS_PORTAL_PUBLICO.md`.
- QA automatizado ejecutado para CMS/portal publico:
  - evidencia en `docs/RESULTADO_QA_CMS_2026-03-05.md`,
  - validado:
    - endpoints publicos (`/public/portal-contenido`, `/public/noticias`),
    - proteccion de endpoints CMS privados sin token (`401`),
    - rate-limit de contacto (`3x201 + 429`),
    - honeypot `website` (aceptacion silenciosa),
    - validacion de mensaje corto (`400`).
- QA por rol ejecutado con usuarios de prueba:
  - `administrador` y `operador` con acceso CMS correcto,
  - `organizador/tecnico/dirigente/jugador` bloqueados en endpoints CMS (`403`).
- Hallazgo corregido en esta iteracion:
  - `operador` podia consultar `GET /api/campeonatos`,
  - se ajusto `backend/routes/campeonatoRoutes.js` para exigir `requireAuth + requireRoles` en `GET /` y `GET /:id`,
  - resultado post-fix: `operador` ahora recibe `403` en campeonatos.
- Panel CMS reforzado para operacion diaria:
  - `frontend/portal-cms.html` ahora muestra KPIs editoriales,
  - nuevo script `frontend/js/portal-cms.js` con metricas en tiempo real:
    - noticias publicadas,
    - imagenes activas de galeria,
    - mensajes nuevos de contacto,
    - fecha de ultima actualizacion de contenido institucional.
- Bug CMS corregido en noticias:
  - `publicar/despublicar` devolvia `500` por conflicto de tipos SQL en `Noticia.cambiarEstado`,
  - ajustado casteo explicito y validado en QA:
    - crear noticia `201`,
    - publicar `200`,
    - despublicar `200`.
- Saneamiento de integracion backend (web + mobile + CMS):
  - se agrego script reutilizable `backend/scripts/smokeIntegration.js` y comando `npm run smoke` en `backend/package.json`,
  - se agrego script de verificacion RBAC mobile `backend/scripts/smokeRoleAccess.js` con comando `npm run smoke:roles`,
  - integracion de script del equipo mobile `backend/scripts/smokeProvidedUsers.js` con comando `npm run smoke:provided`,
  - nuevo smoke de matriz RBAC multi-rol desde usuarios activos de BD: `backend/scripts/smokeRoleMatrixDb.js` (`npm run smoke:matrix`),
  - nueva auditoria automatizada de guard frontend por rol sobre `frontend/js/core.js`: `backend/scripts/smokeFrontendRoleGuards.js` (`npm run smoke:frontend`),
  - cobertura base del smoke:
    - salud/DB (`/salud`, `/testDb`),
    - portal publico (`/api/public/campeonatos`, `/api/public/noticias`),
    - endpoints privados sin token (`/api/noticias`, `/api/campeonatos`),
    - endpoints mobile sin token (`/api/mobile/v1/session`, `/api/mobile/v1/eventos/:id/sorteo`, `/api/mobile/v1/finanzas/movimientos`).
  - corrida local validada en esta sesion: `9/9` pruebas en `PASS`.
  - corrida RBAC mobile validada en esta sesion: `18/18` pruebas en `PASS` (`organizador`, `tecnico`, `dirigente`).
  - corrida auditoria frontend por roles: `38/38 PASS`.
  - corrida matriz RBAC completa por rol (DB): `48/48 PASS`.
  - corrida smoke con cuentas provistas app mobile: `27/27 PASS` (`organizador`, `tecnico`, `dirigente`).
  - con esta evidencia, Fase 6 CMS queda cerrada tecnicamente; se mantiene solo validacion visual/manual opcional en navegador como control final operativo.
- Cierre operativo formalizado:
  - nueva acta `docs/ACTA_ACEPTACION_CMS_FASE6_2026-03-05.md`,
  - nuevo comando consolidado de QA CMS en backend: `npm run qa:cms` (`smoke + smoke:frontend + smoke:matrix`).
  - corrida consolidada ejecutada en esta sesion: `95/95 PASS`.
- Modulo de pases: integracion contable completada para el flujo deportivo-financiero:
  - `backend/models/Pase.js` ahora sincroniza movimientos en `finanzas_movimientos` al aprobar/pagar/anular pases,
  - se crean/actualizan dos movimientos por pase (`cargo` equipo destino y `abono` equipo origen),
  - se usa `origen='sistema'` + `origen_clave='pase:{id}:{tipo}'` para idempotencia y trazabilidad.
- Validacion tecnica del bloque de pases-finanzas:
  - chequeo de sintaxis backend: `node --check backend/models/Pase.js` (`PASS`),
  - corrida QA consolidada: `npm run qa:cms` (`95/95 PASS`),
  - prueba controlada de pase temporal en BD: `2 movimientos` contables generados (`cargo/abono`) y limpieza posterior ejecutada.
- Modulo de pases: historial por jugador y por equipo implementado:
  - nuevos endpoints backend:
    - `GET /api/pases/historial/jugadores`
    - `GET /api/pases/historial/jugadores/:jugadorId`
    - `GET /api/pases/historial/equipos`
    - `GET /api/pases/historial/equipos/:equipoId`
  - `frontend/pases.html` ahora incluye bloque visual de historial dedicado:
    - selector de jugador y selector de equipo,
    - resumen consolidado por entidad,
    - tabla de detalle cronologico.
  - `frontend/js/pases.js` sincroniza filtros globales (`campeonato/categoria/estado`) con historial para analisis operativo.
- Validacion de coexistencia con equipo mobile:
  - nuevo script de QA de dataset UI en backend: `npm run qa:ui-dataset`,
  - corrida ejecutada en esta sesion sobre dataset real (`campeonato=6`, `evento=13`, `partido=195`, `equipo=91`) con resultado `PASS`.
- Documentacion ampliada para entrega a cliente y capacitacion:
  - nuevo manual operativo: `docs/GUIA_OPERATIVA_CLIENTE_LT_C.md`,
  - nuevo guion de tutoriales: `docs/GUIA_VIDEO_TUTORIALES_LT_C.md`,
  - actualizacion de referencias en `README.md`, `docs/INDICE_DOCUMENTACION.md` y `docs/GUIA_PRESENTACION_SISTEMA_LT_C.md`.

### 2026-03-04
- Planilla y morosidad:
  - se retiro el bloqueo por deuda al guardar planillas,
  - ahora la planilla siempre se puede registrar y el backend devuelve `aviso_morosidad` como mensaje informativo.
- Avisos de deuda por rol de equipo:
  - tecnico/dirigente/jugador reciben notificacion de deuda acumulada del equipo (toast global),
  - en `portal-tecnico.html` se muestra ademas un banner fijo con el detalle de deuda.
- Nuevo rol `jugador` incorporado:
  - alta de rol en autenticacion y validaciones de usuarios,
  - rol permitido en consultas de lectura de equipo/jugadores/finanzas/planilla,
  - usuario `jugador` forzado a `solo_lectura=true`,
  - migracion agregada: `database/migrations/024_rol_jugador.sql`.
- Coexistencia web + app movil validada para este bloque:
  - el backend principal mantiene contratos de lectura/escritura vigentes,
  - `aviso_morosidad` se entrega como dato informativo sin bloqueo de planilla.
- Modulo financiero extendido con reporte disciplinario-contable:
  - nuevo bloque `Consolidado de Sanciones (TA/TR)` en `frontend/finanzas.html`,
  - calculo agrupado por equipo en `frontend/js/finanzas.js` usando movimientos `concepto=multa`,
  - clasificacion de sanciones entre:
    - `TA` (tarjeta amarilla),
    - `TR` (tarjeta roja),
    - `otras multas`.
  - resumen de saldos por bloque (`TA`, `TR`, `otras`) y saldo total de sanciones.
- Reporteria del consolidado financiero de sanciones:
  - impresion dedicada (`Imprimir sanciones`) con membrete y pie de auspiciantes,
  - filtros integrados con campeonato/categoria/equipo y recarga conjunta con movimientos/morosidad/estado de cuenta.
- Salida ejecutiva global financiera implementada:
  - nuevo bloque `Resumen Ejecutivo por Campeonato` en `frontend/finanzas.html`,
  - consolidado por campeonato en `frontend/js/finanzas.js` con:
    - total cargos/abonos/saldo,
    - cargos de inscripcion,
    - cargos de arbitraje,
    - saldo de multas,
    - cantidad de equipos con movimiento,
  - impresion dedicada (`Imprimir ejecutivo`) con membrete y pie de auspiciantes.
- Alcance pendiente que sigue abierto en finanzas:
  - reforzar reglas de aviso/gestion de morosidad parametrizable.
- Politica de morosidad parametrizable implementada (base):
  - nueva migracion `database/migrations/023_bloqueo_morosidad_parametrizable.sql`,
  - configuracion en campeonato:
    - `bloquear_morosos`,
    - `bloqueo_morosidad_monto`,
  - override opcional por categoria/evento:
    - `bloquear_morosos` (`null` hereda),
    - `bloqueo_morosidad_monto` (`null` hereda),
  - validacion aplicada en guardado de planilla (`backend/models/Partido.js`) en modo informativo:
    - si existe deuda, no bloquea el guardado,
    - retorna aviso de deuda para web y mobile (mismo flujo backend).
- Alcance pendiente que sigue abierto para morosidad:
  - definir si se mantiene solo como aviso o se activa bloqueo en otros flujos operativos fuera de planilla (segun reglas de negocio finales).

### 2026-03-03
- Planilla directa mejorada para operacion por grupo:
  - nuevo selector `grupo` en `frontend/planilla.html`,
  - filtrado encadenado `categoria -> grupo -> jornada -> partido` en `frontend/js/planilla.js`,
  - el selector de partidos ahora muestra el grupo dentro de la etiqueta para identificar mas rapido cada encuentro.
- Estado disciplinario visible fuera de planilla:
  - `backend/models/Partido.js` centraliza el calculo de suspensiones y acumulacion de amarillas por `evento/equipo/jugador`,
  - `backend/controllers/jugadorController.js` ahora puede enriquecer `/jugadores/equipo/:id?evento_id=...` con el estado disciplinario,
  - `frontend/js/jugadores.js` muestra `habilitado`, `acumula TA` o `suspendido` en tarjetas y tabla,
  - nuevo `Reporte de sanciones` en `jugadores.html` con impresion y exportacion PDF por equipo/categoria,
  - nuevo `Consolidado sanciones categoria` en `jugadores.html` con resumen global y detalle por `equipo/jugador`, tambien imprimible y exportable a PDF sin exigir equipo seleccionado.
- Alcance pendiente que sigue abierto en disciplina:
  - ya existe reporte formal por `equipo/jugador`,
  - ya existe consolidado global por `categoria/equipo/jugador`,
  - falta seguir mostrando estas sanciones en otros reportes operativos ademas de `jugadores.html`.

### 2026-03-02
- Planillaje reforzado para escenarios disciplinarios y de inasistencia:
  - nuevo flujo de `inasistencia / walkover` en `frontend/planilla.html` y `frontend/js/planilla.js`,
  - soporte para:
    - no se presenta equipo local,
    - no se presenta equipo visitante,
    - no se presentan ambos equipos.
  - resultado automatico aplicado desde planilla:
    - local ausente -> `0-3`,
    - visitante ausente -> `3-0`,
    - ambos ausentes -> marcador vacio (`NULL/NULL`) con estado `no_presentaron_ambos`.
  - al existir inasistencia:
    - se bloquea captura por jugador,
    - se limpian pagos manuales,
    - se generan multas por arbitraje en finanzas segun corresponda.
- Persistencia backend para inasistencia de planilla:
  - `backend/models/Partido.js` ahora guarda `ambos_no_presentes` e `inasistencia_equipo`,
  - nuevas migraciones:
    - `database/migrations/021_planilla_ambos_no_presentes.sql`,
    - `database/migrations/022_planilla_inasistencia_equipo.sql`.
- Regla disciplinaria aplicada en planilla:
  - `2 tarjetas amarillas` del mismo jugador en un partido se convierten automaticamente en `1 tarjeta roja`,
  - el resumen del partido, la exportacion y finanzas ya reflejan solo roja,
  - no se cobra amarilla + roja en el mismo caso.
- Suspensiones automaticas visibles en planillaje:
  - un jugador suspendido llega marcado en rojo en la planilla y con sus campos bloqueados,
  - reglas activas:
    - doble amarilla en el partido -> suspension de `1` partido,
    - roja directa -> suspension de `2` partidos,
    - futbol 11 -> suspension de `1` partido al acumular `4` amarillas.
  - el calculo se realiza con historial del jugador dentro del `evento/categoria`, previo al partido actual.

### 2026-02-28
- Inicio formal del plan de separacion entre panel deportivo y CMS del portal publico:
  - nuevo documento maestro `docs/PLAN_CMS_PORTAL_PUBLICO.md`,
  - definicion de dos dominios de operacion:
    - gestion deportiva,
    - portal web publico / CMS.
- Fase 1 iniciada:
  - nuevo rol `operador` definido como rol exclusivo para CMS publico,
  - nueva migracion `database/migrations/016_rol_operador_cms.sql`,
  - backend actualizado para aceptar `operador` en autenticacion/permisos,
  - noticias restringidas a `administrador` y `operador`,
  - organizador removido del alcance editorial del portal institucional.
- Frontend base de CMS habilitado:
  - nueva vista `frontend/portal-cms.html`,
  - redireccion de `operador` hacia panel propio,
  - control de acceso por pagina para evitar ingreso de `operador` al panel deportivo,
  - `usuarios.html` actualizado para alta/edicion del rol `operador` por parte del administrador.
- Ajuste semantico de navegacion:
  - `portal-admin.html` pasa a identificarse como `Portal Deportivo` para diferenciarlo del CMS.
- Fase 2 iniciada para noticias/blog:
  - nueva pagina administrativa `frontend/noticias.html` con formulario y listado CRUD,
  - nuevo script `frontend/js/noticias.js`,
  - API frontend extendida con `NoticiasAPI`,
  - nuevas vistas publicas `frontend/blog.html` y `frontend/noticia.html`,
  - la landing principal consume la ultima noticia publicada desde `/api/public/noticias`,
  - nueva migracion formal `database/migrations/017_noticias_cms.sql` para versionar la tabla `noticias`.
- Fases 3, 4 y 5 iniciadas en base funcional:
  - nueva migracion `database/migrations/018_galeria_cms.sql` para galeria institucional,
  - nueva migracion `database/migrations/019_portal_contenido_cms.sql` para contenido editable del portal,
  - nueva migracion `database/migrations/020_contacto_portal.sql` para mensajes del formulario de contacto,
  - nuevos modulos backend:
    - `GaleriaItem`,
    - `PortalContenido`,
    - `ContactoMensaje`,
  - nuevas rutas administrativas:
    - `/api/galeria`,
    - `/api/portal-contenido`,
    - `/api/contacto`,
  - nuevas rutas publicas:
    - `/api/public/galeria`,
    - `/api/public/portal-contenido`,
    - `/api/public/contacto`,
  - nuevas vistas CMS:
    - `frontend/galeria-admin.html`,
    - `frontend/contenido-portal.html`,
    - `frontend/contacto-admin.html`,
  - la landing publica ahora consume contenido institucional editable para:
    - hero,
    - cards destacadas,
    - seccion nosotros,
    - galeria,
    - datos/redes/contacto,
  - el formulario `Escribenos` ya persiste mensajes en base de datos.
- Soporte para presentacion del sistema:
  - nuevo documento `docs/GUIA_PRESENTACION_SISTEMA_LT_C.md` con guion de demo por bloques, roles y flujo sugerido.

### 2026-02-27
- Cierre de lote de ajustes funcionales y de consistencia para organizadores/operacion diaria:
  - refinamientos en autenticacion/usuarios/alcances de organizador,
  - ajustes en campeonatos, categorias, equipos, grupos, partidos, planilla, tablas y registro publico,
  - continuidad del trabajo responsive/mobile en vistas administrativas.
- Configuracion flexible de inscripcion de jugadores por campeonato:
  - nuevo flag `requiere_cedula_jugador` para permitir torneos donde la cedula no sea obligatoria,
  - nuevo check en `campeonatos.html` para activar/desactivar la solicitud de cedula,
  - validacion integrada en backend y frontend para creacion, edicion e importacion de jugadores.
- Nueva migracion agregada:
  - `database/migrations/015_campeonato_cedula_opcional.sql`.
- Documentacion sincronizada para continuidad de trabajo:
  - actualizacion de bitacora,
  - actualizacion de estado de implementacion,
  - actualizacion de README con migracion 015 y estado reciente.

### 2026-02-24
- Inicio de ejecucion del plan mobile (`Fase 1`) en frontend administrativo:
  - refuerzo de layout global para evitar desbordes horizontales en `app-layout`,
  - `container` con padding fluido por viewport para mejorar lectura en movil/tablet,
  - ajuste de `top-bar` y titulo para pantallas pequenas,
  - normalizacion de barras de acciones (incluye `actions`, `action-bar`, `partidos-actions`, `reportes-actions`, etc.) para mejor uso tactil,
  - ajuste responsive dedicado para paginas con `main.container` (caso `equipos.html`).
- Navegacion responsive estabilizada:
  - sidebar responsive unificado para `<=1200px` en CSS,
  - ajuste de breakpoint en `frontend/js/core.js`:
    - paginas con sidebar: comportamiento movil hasta `1200px`,
    - paginas publicas sin sidebar: comportamiento movil hasta `768px`.
- Cierre parcial de responsive por modulo:
  - `tablas`: filtros con botones tactiles full-width en movil, ajuste de anchos minimos y correccion de `overflow-x` en cards de grupo,
  - `finanzas`: formularios en una sola columna para `<=900px`, botones de acciones de registro adaptados a movil, tablas compactadas para anchos pequenos,
  - `partidos`: acciones de generacion/exportacion ajustadas a grilla tactil y tabs apilables en movil,
  - `planilla`: barra superior de acciones responsive, tabla de captura compactada en moviles pequenos y footer de pagos adaptado a una sola columna.
- Documentacion de continuidad sincronizada:
  - `docs/PLAN_MOBILE_LT_C.md` actualizado con estado `implementacion iniciada`,
  - `docs/ESTADO_IMPLEMENTACION_SGD.md` actualizado a `adaptacion mobile web: en progreso`.

### 2026-02-23
- Correccion integral de exportaciones en `Grupos` y `Eliminatorias`:
  - se resolvio bloqueo de `Exportar imagen / PDF / Compartir` cuando existen logos faltantes (imagenes con `404`),
  - se ajusto espera de imagenes para no quedar colgado en estados de carga incompletos.
- Modulo `Grupos` reorganizado con pestanas:
  - nueva pestana `Plantilla de Grupos`,
  - nueva pestana `Clasificacion / Playoff` embebida en la misma pantalla,
  - acceso a playoff en pantalla completa desde la misma pestana.
- Navegacion del sidebar refinada:
  - se removio el item directo `Eliminatorias` del menu lateral para concentrar flujo en `Grupos -> Clasificacion/Playoff`.
- Plantilla de eliminatorias mejorada para publicacion:
  - nuevo armado de llaves con conectores reales (SVG) entre rondas,
  - correcciones de recorte horizontal para exportar el diagrama completo,
  - fondo tipo arte (linea visual similar a grupos/fixture).
- Eliminatorias ahora incluyen bloque de auspiciantes en la zona exportable.
- Diagnostico y ajuste backend para auspiciantes:
  - se detecto entorno con tabla `campeonato_auspiciantes` vacia (aunque habia logos en disco),
  - se implemento fallback en `GET /api/auspiciantes/campeonato/:id` para leer desde `backend/uploads/auspiciantes` cuando no hay registros en BD.
- Pendiente tecnico identificado para siguiente iteracion:
  - normalizar definitivamente auspiciantes por campeonato en BD (evitar depender del fallback por filesystem).

### 2026-02-22
- Categorias/eventos ahora soportan configuracion de metodo de competencia:
  - `metodo_competencia`: `grupos`, `liga`, `eliminatoria`, `mixto`.
  - `eliminatoria_equipos`: objetivo de llave (`4/8/16/32`) o automatico.
  - cambios aplicados en backend (`eventoController`) y frontend (`eventos.html/js`) incluyendo visualizacion en cards y tabla.
- Generacion de partidos conectada al metodo de competencia:
  - `POST /api/partidos/evento/:evento_id/generar-fixture` ahora resuelve `modo=auto` segun categoria.
  - si la categoria es `eliminatoria`, genera llave en `partidos_eliminatoria` en lugar de fixture de grupos.
- Eliminatorias reforzadas (backend + frontend de partidos):
  - siembra automatica de equipos inscritos al evento.
  - soporte de `byes` y propagacion automatica de clasificados.
  - actualizacion de resultados propagando ganador al siguiente cruce.
  - vista de cruces eliminatorios en `partidos.html` (cards/tabla) y accion para registrar resultado por cruce.
- Modulo de pases (fase 1 backend) implementado:
  - nueva tabla `pases_jugadores` (runtime + migracion `014_pases_jugadores.sql`).
  - nuevos endpoints:
    - `GET /api/pases`
    - `GET /api/pases/:id`
    - `POST /api/pases`
    - `PUT /api/pases/:id/estado`
  - al confirmar pase (`pagado/aprobado`) se puede aplicar transferencia de jugador al equipo destino.
- API frontend extendida con `PasesAPI` para integrar UI de pases en la siguiente iteracion.
- UI de pases implementada para pruebas operativas:
  - nueva pagina `frontend/pases.html` + `frontend/js/pases.js`,
  - registro de pase, filtros, estado y acciones de aprobacion/pago/anulacion,
  - actualizacion de estado con opcion de aplicar transferencia.
- UI dedicada de eliminatorias implementada:
  - nueva pagina `frontend/eliminatorias.html` + `frontend/js/eliminatorias.js`,
  - vista de bracket por rondas y carga por categoria,
  - generacion/regeneracion de llave (admin/organizador) y registro de resultados.
  - nuevo flujo de playoff desde grupos:
    - selector de `clasificados por grupo`,
    - metodo `cruces entre grupos` (A vs C, B vs D, etc.),
    - metodo `tabla unica` (ranking global y cruces 1 vs ultimo).
- Navegacion mejorada:
  - sidebar dinamico (`core.js`) ahora inyecta accesos a `Pases` y `Eliminatorias`.
  - desde `partidos.html` se agrego acceso directo a la vista de llave eliminatoria.

- Planes por usuario/organizador consolidados en gestion de usuarios:
  - `usuarios.html/js` ahora permite al administrador crear/editar organizadores con `plan` (`demo/free/base/competencia/premium`) y `estado del plan` (`activo/suspendido`),
  - listado de usuarios muestra columnas de plan y estado de plan,
  - para organizadores con plan pagado se muestra enlace de landing publica.
- Landing publica por organizador implementada:
  - backend: nuevo endpoint `GET /api/auth/organizadores/:id/landing`,
  - disponibilidad restringida a planes pagados (`base`, `competencia`, `premium`) y plan activo,
  - frontend: `index.html` soporta modo landing con query `?organizador=ID` y personaliza textos/contacto/torneos segun el organizador.
- Portal de organizador mejorado:
  - `portal-admin.html` incorpora bloque "Landing publica de organizador",
  - permite abrir/copiar enlace de landing cuando el plan es pagado,
  - muestra aviso de upgrade cuando el organizador esta en plan `demo/free`.
- Correccion tecnica importante en backend:
  - `backend/models/Campeonato.js` corregido en el orden de parametros SQL al crear campeonatos (`creador_usuario_id` quedaba desfasado por costos), evitando inconsistencias en ownership y filtros por organizador/plan.

### 2026-02-21
- Landing page LT&C ajustada con linea visual final:
  - branding consolidado a `LT&C (Loja Torneos & Competencias)` en textos visibles del frontend,
  - cabecera y pie de pagina en paleta LT&C (negro/amarillo/azules),
  - enlaces reales integrados (Facebook, Instagram, WhatsApp y correo oficial).
- Seccion de torneos mejorada:
  - tarjetas de torneos/proximos torneos con imagenes locales,
  - soporte visual para imagenes pequenas con fondo de respaldo `bannerLTC`,
  - ajuste de tarjeta destacada para mayor altura.
- Nueva seccion `Planes y Precios` incorporada en landing.
- Seccion de auspiciantes redisenada:
  - carrusel unico sin cards ni nombres,
  - animacion acelerada para mejor dinamica visual.
- Seccion `Escribenos` actualizada:
  - texto `Sociales` corregido,
  - formulario ajustado en ancho/alto para mejor proporcion visual.
- README actualizado para denominacion oficial del sistema:
  - de `SGD - Sistema de Gestion Deportiva` a `LT&C - Loja Torneos & Competencias`.
- Iconografia del sistema/web incorporada:
  - nuevo favicon LT&C (`frontend/assets/ltc/favicon.svg`),
  - aplicacion global desde `frontend/js/core.js`.
- Ajustes finales UX en portal admin y landing:
  - se elimino leyenda inferior en bloque `Accesos rapidos` del portal administrador,
  - hover del menu principal con linea amarilla,
  - CTA de demo convertido en texto operativo y enlace principal a `registro`.
- Plan mobile web creado:
  - nuevo documento `docs/PLAN_MOBILE_LT_C.md` con roadmap por fases, criterios de aceptacion y checklist de ejecucion.

### 2026-02-20
- Documentacion de continuidad sincronizada para evitar perdida de contexto entre sesiones:
  - `README.md` creado y estructurado para GitHub con:
    - arquitectura,
    - requisitos e instalacion,
    - scripts y endpoints,
    - modulos implementados,
    - mapa de documentacion y pendientes prioritarios.
- Documento de estado actualizado:
  - `docs/ESTADO_IMPLEMENTACION_SGD.md` sincronizado a fecha actual (`2026-02-20`) con matriz real por modulo y prioridades vigentes.
- Bitacora operativa actualizada:
  - este archivo mantiene fecha vigente y nuevo bloque de sesion para continuidad inmediata.
- Se mantiene foco operativo actual:
  - pruebas funcionales del planillaje con datos reales para capturar bugs de campo y cerrar ajustes UX/impresion.
- Ajustes de navegacion global y responsive:
  - sidebar administrativo configurado para iniciar contraido por defecto en todas las paginas con layout lateral,
  - correccion de superposicion `sidebar/overlay` para que el menu sea clickeable en movil y no se cierre al intentar usar enlaces.
- Ajustes UX en modulo financiero (`finanzas.html/js/css`):
  - formularios de filtros y registro compactados por breakpoints para evitar desbordes horizontales,
  - reordenamiento visual priorizando `Estado de Cuenta` y controles de reporte mas claros en pantallas pequenas,
  - tablas de estado/morosidad/movimientos con modo compacto y mejor legibilidad responsive,
  - toggles por seccion para expandir/colapsar `Morosidad` y `Movimientos` sin scroll excesivo.
- Ajustes funcionales en reglas financieras:
  - sincronizacion automatica de cargos de inscripcion por categoria/equipo al consultar estado/morosidad/listados,
  - sincronizacion de planilla -> finanzas por equipo con cargos de arbitraje/multas y abonos registrados en planilla,
  - estado de cuenta con resumen por concepto (inscripcion, arbitraje, multas) ademas de totales,
  - filtro de movimientos para excluir por defecto registros internos de sistema (`origen='sistema'`).
- Configuracion economica extendida:
  - campeonato ahora gestiona costos base (`costo_arbitraje`, `costo_tarjeta_amarilla`, `costo_tarjeta_roja`, `costo_carnet`),
  - categoria/evento incorpora `costo_inscripcion` para cuenta corriente por equipo.
- Compatibilidades backend reforzadas:
  - soporte de columnas de timestamp alternativas (`updated_at` / `update_at`) en actualizacion de eventos y partidos.
- Nuevos reportes operativos en modulo financiero:
  - al registrar `Movimiento` se genera recibo de pago imprimible (con opcion de reimpresion),
  - se agregaron reportes imprimibles para:
    - estado de cuenta del equipo (incluye resumen + movimientos),
    - morosidad por equipo,
    - movimientos financieros filtrados en pantalla.
- Mejora funcional en carnets de jugadores:
  - selector de fuente de foto para anverso (`automatico`, `solo carnet`, `solo cedula`),
  - se incorpora `categoria` visible en el carnet,
  - se incorpora codigo QR que direcciona al portal del torneo/categoria.
- Portal publico mejorado para QR:
  - `index.html` ahora soporta abrir campeonato/categoria por query params (`?campeonato=ID&evento=ID`).
- Ajustes solicitados en modulo de carnets y tablas:
  - carnet muestra nombre real de categoria (no `Evento X`) usando contexto activo de evento,
  - exportacion/impresion de carnets ajustada a tamano fisico por tarjeta (`8.5cm x 5.5cm`) con layout A4,
  - modulo `Tablas` reorganizado a 2 columnas para reducir scroll horizontal en posiciones.
- Fair Play ampliado por modalidad:
  - para futbol 7 / futbol 5 / sala se incorpora conteo y penalizacion por faltas,
  - para futbol 11 e indor se mantiene comportamiento anterior (sin faltas en calculo).
- Finanzas (estado de cuenta) simplificado:
  - resumen en pantalla y reporte impreso ahora priorizan valores operativos por concepto:
    - inscripcion (cargo/pago/saldo),
    - arbitraje (pago/saldo),
    - tarjetas amarillas (pago/saldo),
    - tarjetas rojas (pago/saldo),
  - se elimina visualmente del resumen el bloque confuso de `saldo total` y `cargos pendientes`.
- Campeonatos/Eventos/Equipos:
  - fechas de campeonato normalizadas para evitar textos con sufijo `T...` y conservar fechas al editar,
  - en crear evento las fechas se rellenan automaticamente desde el campeonato seleccionado,
  - selector de colores en equipos simplificado a controles tipo color (alineado al estilo de campeonatos),
  - bloque de costos del formulario de campeonato ajustado para mejor alineacion visual.
- Ajuste terminologico UX:
  - se estandariza el texto visible a `Categoria/Categorias` en pantallas clave para evitar confusion con el termino tecnico `evento`.
- Modulo de auspiciantes implementado:
  - nueva migracion `database/migrations/008_auspiciantes.sql`,
  - nueva API `api/auspiciantes` (listar por campeonato, crear, actualizar y eliminar con logo),
  - nueva pantalla administrativa `frontend/auspiciantes.html` + `frontend/js/auspiciantes.js`.
- Reporteria con membrete + pie de auspiciantes:
  - reportes financieros (recibo, estado de cuenta, morosidad, movimientos) ahora generan encabezado con membrete del campeonato/organizador,
  - recibo de pago ajustado segun observacion operativa (titulo centrado, sin subtitulo redundante, mas espacio para firmas),
  - pie de reportes financieros incorpora logos de auspiciantes activos,
  - plantillas de `Grupos` y `Fixture` ahora muestran logos de auspiciantes en pie para impresion/exportacion.

### 2026-02-19
- Correccion de bug critico en planillaje de pagos:
  - los campos `Tarjetas amarillas (pago)` y `Tarjetas rojas (pago)` ahora son independientes por equipo (local/visitante),
  - se elimino el comportamiento espejo que copiaba automaticamente el valor de un equipo al otro.
- Planillaje financiero por equipo extendido:
  - frontend usa nuevos campos separados:
    - `pago_ta_local`, `pago_ta_visitante`,
    - `pago_tr_local`, `pago_tr_visitante`,
  - backend persiste estos campos en `partido_planillas` manteniendo compatibilidad con columnas globales previas (`pago_ta`, `pago_tr`).
- Confirmacion funcional de criterio operativo:
  - los totales de tarjetas ubicados bajo nomina (`Tarjetas amarillas/rojas`) se mantienen como conteo deportivo/Fair Play,
  - pagos de tarjetas quedan exclusivamente en la seccion `Pagos y Observaciones`.
- Ajustes de reporte (vista y PDF) alineados a operacion:
  - bloque de pagos muestra importes por equipo (inscripcion, arbitraje, TA pago, TR pago),
  - bajo firma se mantienen dos filas por equipo (Tarjetas amarillas / Tarjetas rojas),
  - se elimino la linea compacta `TA | TR` para evitar ambiguedad.
- Planillaje migrado a flujo de captura directa estilo formulario oficial:
  - se elimino la dependencia operativa de seleccionar goleador/tarjeta fila por fila,
  - ahora el ingreso principal se hace por jugador (columnas `G`, `TA`, `TR`) para local y visitante.
- Marcador automatico integrado al formulario:
  - `Goles Local` y `Goles Visitante` se calculan por suma de goles ingresados en la tabla de jugadores,
  - los resultados se envian al backend dentro del mismo payload de guardado.
- Formulario de planilla redisenado con estructura tipo planilla impresa (segun referencia):
  - cabecera con organizador, tipo de futbol, logos y metadatos del partido,
  - bloque visual de faltas para futbol 7/5/sala,
  - seccion de captura por jugador en dos tablas (local/visitante),
  - footer por equipo con resumen de tarjetas, director tecnico y pagos.
- Exportacion e impresion:
  - nuevo boton `Exportar PDF` que imprime directamente el formulario oficial,
  - `Imprimir Vista Previa` mantiene impresion de la vista previa alternativa,
  - estilos de impresion separados por modo (`print-planilla-form` / `print-planilla-preview`).
- Vista previa oficial mejorada y mantenida:
  - pestañas de vista previa: `Formato PDF` y `Resumen Anterior`,
  - la vista anterior se mantiene como respaldo para comparacion y continuidad.
- Backend ajustado para soportar cabecera oficial de planilla:
  - `backend/models/Partido.js` ahora incluye en `obtenerPlanilla`:
    - `max_jugador`,
    - `campeonato_organizador`,
    - `campeonato_logo_url`.
- Se mantiene exportacion XLSX oficial ya implementada previamente, alineada con `templates/PlanillaJuego.xlsx`.

### 2026-02-18
- Modulo financiero base implementado (backend + frontend):
  - nueva migracion `database/migrations/006_finanzas_cuenta_corriente.sql`,
  - nueva API `api/finanzas` con endpoints:
    - `GET /api/finanzas/movimientos`
    - `POST /api/finanzas/movimientos`
    - `GET /api/finanzas/equipo/:equipo_id/estado-cuenta`
    - `GET /api/finanzas/morosidad`
  - nuevo modelo/controlador/rutas en backend:
    - `backend/models/Finanza.js`
    - `backend/controllers/finanzaController.js`
    - `backend/routes/finanzaRoutes.js`
  - nueva pantalla administrativa `frontend/finanzas.html` + `frontend/js/finanzas.js` para:
    - registrar cargos/abonos,
    - consultar movimientos,
    - revisar morosidad por equipo,
    - ver estado de cuenta detallado.
- Navegacion global del admin actualizada para incluir `Finanzas` en sidebar mediante `frontend/js/core.js`.
- Importacion masiva de jugadores habilitada de extremo a extremo:
  - backend: endpoint `POST /api/jugadores/importar-masivo`,
  - frontend: botones `Descargar Plantilla` e `Importar Archivo` en `jugadores.html`,
  - parser en `frontend/js/jugadores.js` para `.xlsx/.xls/.csv` con normalizacion de encabezados comunes.
- Plantilla oficial de carga de jugadores disponible para equipos:
  - archivo `.xlsx` con hoja `Datos` (columnas esperadas) y hoja `Instrucciones`,
  - validaciones previas en cliente (nombre, apellido, cedidentidad) antes de enviar.
- Resumen de importacion implementado:
  - total de filas leidas/enviadas/creadas/errores,
  - vista rapida de errores detectados por backend.
- Exportacion e impresion de nomina de jugadores:
  - nueva plantilla visual de nomina por equipo en `jugadores.html`,
  - acciones `Imprimir Nomina` y `Exportar Nomina PDF`.
- Soporte documental en importacion de jugadores:
  - plantilla de carga agrega `foto_cedula_url` y `foto_carnet_url`,
  - backend valida documentos requeridos del campeonato tambien en importacion masiva.
- Carnets de jugadores (base funcional):
  - nuevo ajuste de campeonato `genera_carnets` (crear/editar),
  - vista de carnets por equipo en modulo jugadores,
  - exportacion PDF e impresion de carnets desde plantilla predefinida.
- Ajuste UX en `jugadores.html`:
  - barra principal simplificada (accion primaria `Nuevo Jugador`),
  - nuevo bloque ordenado `Reportes e Importaciones`,
  - acciones habilitadas solo con contexto seleccionado (campeonato/categoria/equipo).
- Navegacion por pestanas en modulo de jugadores:
  - nueva pestana `Jugadores` y nueva pestana `Reportes e Importaciones`,
  - evita scroll largo para llegar a reportes/importaciones.
- Mejoras de visualizacion en listados principales:
  - `campeonatos`, `equipos` y `jugadores` ahora tienen selector de vista `Tarjetas / Tabla`,
  - preferencia guardada por modulo en `localStorage`,
  - en vista tabla se mantienen acciones clave (editar, eliminar, navegar) en columna final.
- Vista dual extendida a otros modulos:
  - `eventos` y `partidos` tambien tienen selector `Tarjetas / Tabla`,
  - filtros, acciones y flujo de fixture se mantienen sin cambios funcionales.
- Checkpoint Git de interfaz:
  - consolidado el cambio de visualizacion dual en modulos administrativos para evitar scroll extenso,
  - se mantiene preferencia de vista por modulo para continuidad de uso.
- Importacion documental avanzada:
  - nuevo flujo `ZIP + mapeo por cédula` para cargar foto de cédula/carnet en lote,
  - deteccion de tipo de documento por nombre de archivo (`cedula` / `carnet`) y asignacion automatica a jugador.

### 2026-02-17
- Se alinearon endpoints y compatibilidades de `partidos`:
  - Generacion de fixture por evento (grupos y todos contra todos).
  - Rutas de compatibilidad para frontend anterior.
  - Registro de resultados y resultados con shootouts.
- Se agregaron metodos faltantes en `backend/models/Partido.js` para evitar errores de ejecucion:
  - fixture por evento (modo auto/grupos/todos),
  - consultas por campeonato/jornada,
  - estadisticas por equipo,
  - resultado con shootouts.
- Se agrego compatibilidad por campeonato en `grupos`:
  - rutas y controladores para `GET /grupos/campeonato/:id` y `/completo`.
- Se corrigio UX visual global en admin:
  - espaciados y distribucion de contenedores/botones,
  - consistencia de tarjetas entre `admin`, `campeonatos`, `eventos`,
  - mejora de layout responsivo en dashboard y listados.
- Se ajusto layout de equipos:
  - 1 columna movil (<=768px),
  - 2 columnas base,
  - 3 columnas en pantallas grandes,
  - 4 columnas en pantallas muy grandes.
- Se separo codigo inline del portal:
  - estilos a `frontend/css/portal.css`,
  - scripts a `frontend/js/portal.js`.
- Se corrigio carga de logos en portal y campeonatos:
  - normalizacion de `logo_url` para rutas relativas/absolutas,
  - eliminacion del error 404 por resolucion incorrecta de URL.
- Se mejoro seguridad/configuracion DB:
  - `backend/config/database.js` ahora usa variables de entorno.
  - se agrego `backend/.env.example`.
- Se corrigio `database/esquema.sql`:
  - eliminada definicion duplicada de tabla `partidos`,
  - limpiado error estructural asociado.
- Se corrigio modulo de sorteo (flujo por categoria/evento):
  - se alineo `sorteo.html` con `sorteo.js` (IDs y funciones),
  - se agrego selector de categoria (evento),
  - se removio script inline duplicado que generaba conflictos,
  - se implemento flujo funcional de sorteo:
    - creacion de grupos por evento,
    - asignacion automatica,
    - asignacion con cabezas de serie,
    - modo manual con ruleta y asignacion de equipo seleccionado,
  - se corrigio el error `Cannot set properties of null (innerHTML)` y `iniciarSorteo is not defined`.
- Se mejoro modulo de equipos:
  - numeracion visual de equipos en listado,
  - resumen con cantidad de equipos inscritos por categoria,
  - boton `Ir a Sorteo` que abre `sorteo.html` con campeonato y categoria preseleccionados.
- Se reforzo backend de grupos:
  - validacion de pertenencia del equipo al evento mediante tabla pivote `evento_equipos` (en lugar de `equipos.evento_id`).
- Se mejoro la experiencia del sorteo manual:
  - ruleta con etiquetas por equipo, mejor contraste de texto y seleccion final sincronizada con la flecha,
  - mejor distribucion de botones de accion de ruleta en desktop y movil.
- Se corrigio flujo `Sorteo -> Ver grupos`:
  - `gruposgen.js` ahora soporta contexto por `evento` desde URL,
  - carga grupos por endpoint de evento cuando corresponde,
  - exportaciones (PNG/PDF/compartir) nombran archivo por evento cuando aplica,
  - cabecera del poster muestra tambien la categoria en contexto.
- Ajustes UX adicionales en sorteo:
  - nombres en ruleta orientados a lo largo del segmento para mejor lectura,
  - boton `Ver grupos` movido junto a controles de configuracion y visible solo cuando el sorteo ya finalizo.
- Correccion backend para plantilla de grupos por campeonato:
  - consultas por campeonato ahora recuperan grupos mediante `eventos.campeonato_id` (antes consultaban `grupos.campeonato_id`, que quedaba vacio en el flujo actual por evento).
- Ajustes responsive de plantilla de grupos (`grupos.css`):
  - poster adaptativo con tipografia y espaciado con `clamp`,
  - mejor centrado del bloque de titulo en pantallas grandes,
  - columnas y nombres de equipos menos sobredimensionados en pantallas amplias.
- Modulo de partidos mejorado:
  - corregido error `generarFixtureEvento is not defined` en `partidos.html/js`,
  - agregado filtro por jornada en UI,
  - agregada plantilla visual de fixture (agrupada por jornada y grupo),
  - agregado exportar fixture en PNG y PDF.
- Continuacion visual y funcional de fixture:
  - la plantilla de fixture ahora usa estilo tipo poster igual al modulo de grupos (logo organizador, encabezado completo y datos de categoria),
  - integracion de `partidos.html` con `grupos.css` para mantener lenguaje visual consistente,
  - cabecera de fixture alimentada por evento + campeonato (nombre, organizador, tipo, fechas y logo),
  - distribucion de columnas de jornada adaptable por tamano de pantalla,
  - filtros de visualizacion por grupo, jornada y fecha.
- Mejora de navegacion en plantilla de fixture:
  - agregadas pestanas de vista: `Todos`, `Por Grupo`, `Por Jornada`.
- Ajuste de formato de fecha en partidos/fixture:
  - cuando el backend retorna fecha ISO (`2026-04-11T05:00:00.000Z`), se muestra solo la parte de fecha (`2026-04-11`) sin el bloque de hora/UTC.
- Reorganizacion de pantalla de partidos:
  - la vista principal mantiene cards de partidos,
  - la plantilla poster de fixture se movio a un bloque acordeon para no saturar la pagina,
  - se agrego boton para abrir la plantilla en pantalla dedicada `fixtureplantilla.html` con filtros actuales.
- Ajuste UX solicitado en `partidos.html`:
  - reemplazo del acordeon por pestanas principales: `Filtrar Partidos` y `Plantilla Fixture`,
  - `Buscar` queda visualmente separado del bloque `Generacion de Fixture`,
  - checkboxes de configuracion alineados correctamente con sus labels.
- Correccion adicional de alineacion en `Generacion de Fixture`:
  - se encapsularon opciones en `fixture-generation-options` para orden vertical estable,
  - se forzo estilo de checkbox (`width:auto`, sin padding/border globales) para evitar desalineado por reglas generales de `input`,
  - se agrego accion rapida `Volver a Cards` desde la pestana de plantilla para editar partidos sin friccion.
- Correccion backend en edicion de partidos:
  - `backend/models/Partido.js` ahora detecta automaticamente la columna de timestamp de actualizacion en la tabla `partidos` (`updated_at` o `update_at`),
  - las operaciones `actualizar`, `actualizarResultado` y `actualizarResultadoConShootouts` ya no fallan por diferencia de nombre de columna entre entornos.
- Ajuste UX en tarjetas de equipos (`equipos.html`):
  - encabezado de card reestructurado (indice + logo + titulo) para evitar cortes raros de nombre,
  - titulo con salto de linea balanceado y alineacion consistente en nombres largos,
  - eliminado estilo inline del logo para que el tamano dependa de CSS unificado.
- Modulo `Tablas/Estadisticas` habilitado por evento:
  - backend `tablaController` reescrito para esquema actual por `evento` (sin dependencia de `grupos.campeonato_id`),
  - nuevos endpoints:
    - `GET /api/tablas/evento/:evento_id/posiciones`
    - `GET /api/tablas/evento/:evento_id/goleadores`
    - `GET /api/tablas/evento/:evento_id/tarjetas`
    - `GET /api/tablas/evento/:evento_id/fair-play`
  - compatibilidad mantenida para portal/legacy:
    - `GET /api/tablas/grupo/:grupo_id`
    - `GET /api/tablas/campeonato/:campeonato_id`
- Frontend `tablas.html` + `frontend/js/tablas.js` implementado:
  - filtro por evento y busqueda,
  - pestanas de vista: Posiciones, Goleadores, Tarjetas y Fair Play,
  - render de tablas en UI con estados vacios y mensajes utiles cuando no hay datos.
- Estilos globales agregados en `frontend/css/style.css` para `page-tablas`:
  - contenedor con `max-width` estable en desktop,
  - tablas responsive con scroll horizontal controlado en movil/tablet.
- Flujo equipos -> jugadores mejorado:
  - agregado boton `Jugadores` en cada card de equipo para navegar con contexto de campeonato/categoria.
- Gestion documental de jugadores por campeonato:
  - `campeonatos.html/js` ahora guarda y edita:
    - `requiere_foto_cedula`
    - `requiere_foto_carnet`
  - `jugadores.html/js` ahora permite cargar:
    - foto de cedula,
    - foto carnet,
    - y valida requisitos segun configuracion del campeonato.
- Planilla de juego por partido implementada:
  - nueva pantalla `frontend/planilla.html`,
  - nuevo script `frontend/js/planilla.js`,
  - integrada desde `partidos` con boton `Planilla` por card.
  - permite registrar:
    - resultado/estado,
    - goleadores,
    - tarjetas,
    - pagos (arbitraje/local/visitante),
    - observaciones.
  - exportacion de planilla en `.xlsx`.
- Backend de planilla consolidado para UI:
  - `Partido.obtenerPlanilla` ahora devuelve:
    - requisitos documentales del campeonato,
    - planteles con URLs de foto de cedula/carnet.
- Navegacion y flujo directo de jugadores mejorado:
  - agregado item global `Jugadores` en el menu lateral de modulos administrativos,
  - `jugadores.html` ahora soporta modo directo (sin venir desde equipos):
    - selector de campeonato,
    - selector de categoria/evento,
    - selector de equipo,
    - carga de jugadores por seleccion.
- Exportacion XLSX de planilla alineada al formato oficial:
  - `frontend/js/planilla.js` ahora exporta sobre `frontend/templates/PlanillaJuego.xlsx` (sin hojas genericas nuevas),
  - se completa automaticamente la hoja correcta segun `tipo_futbol` (`FUTBOL 11` o `FUTBOL 7/5/SALA`),
  - se rellenan datos de partido, equipos, resultado, planteles, goles, tarjetas, pagos y observaciones en las celdas del template,
  - se llena tambien `LISTAJUGADORES` con el plantel local.
- Vista previa en pantalla de planilla oficial:
  - `frontend/planilla.html` incorpora boton `Vista Previa` y panel dedicado,
  - `frontend/js/planilla.js` renderiza una maqueta visual tipo formato de impresion (encabezado, score, planteles, goles/tarjetas, pagos, observaciones),
  - la vista previa se actualiza en vivo al cambiar cualquier campo del formulario o filas de eventos.
- Planillaje directo y navegacion independiente:
  - `planilla.html` ahora permite acceso directo sin depender de tarjetas:
    - selector de evento,
    - selector de jornada,
    - selector de partido,
    - carga de planilla con boton dedicado.
  - se agrego item de menu lateral `Planillaje` en modulos admin para entrada directa.
- Impresion directa desde planilla:
  - nuevo boton `Imprimir` en acciones principales y en la barra de vista previa,
  - estilos `@media print` para imprimir el formato visual de la planilla (sin sidebar ni formularios).
- UX de modales mejorada (centrado global):
  - correccion en `frontend/js/core.js` para abrir modales con `display:flex` (antes `block`, causando apertura en esquina),
  - bloqueo de scroll del body mientras hay modal abierto (`body.modal-open`),
  - ajuste de `frontend/css/style.css` para mayor ancho util y mejor espaciado en modales con `h3 + form`.
  - los modales ya no se cierran al hacer click fuera; cierre solo por accion explicita (`X`, boton cancelar o `cerrarModal(...)`).
- Ajustes backend para soporte de exportacion oficial:
  - `backend/models/Partido.js` incluye `tipo_futbol`, `campeonato_nombre`, `evento_nombre` y director tecnico local/visitante en `obtenerPlanilla`,
  - `obtenerPlanilla` ahora retorna `cedidentidad` en planteles para alimentar `LISTAJUGADORES`.
- Documento de control de alcance actualizado:
  - nuevo archivo `docs/ESTADO_IMPLEMENTACION_SGD.md` con matriz:
    - modulo vs estado real (hecho/parcial/pendiente),
    - pendientes prioritarios (financiero, roles, eliminatorias, auditoria).

## En Curso
- Pruebas reales de operacion en planillaje y finanzas para cerrar ultimos bugs de consistencia contable.
- Pulido visual final de planillaje oficial (alineaciones finas, espacios y ajustes de impresion en distintos tamanos de papel).
- Ajustes UX finales en finanzas para pantallas pequenas (<= 1366 px) sin perder densidad de informacion.

## Pendientes Prioritarios
- Ejecutar pruebas end-to-end con datos reales (validar que todo el flujo quede estable).
- Validar en operacion real:
  - eliminacion manual por causal,
  - clasificacion manual con sugerencia,
  - generacion de playoff con equipos sustituidos manualmente.
- Consolidar autenticacion y roles (RBAC) minimo.
- Completar alta/edicion de usuario organizador con campos de perfil:
  - alinear `usuarios.html` con los datos base usados por `Mi Landing`,
  - nombre de la organizacion,
  - logo de la organizacion,
  - contacto minimo.
- Habilitar en el portal del organizador la gestion de usuarios internos:
  - crear usuarios con rol dirigente,
  - crear usuarios con rol tecnico.
- En formulario de registro desde cards de planes pagados, agregar:
  - nombre de la organizacion (obligatorio),
  - logo (opcional),
  - lema (opcional).
- Implementar flujo de cobro/pasarela para planes pagados:
  - seleccionar plan,
  - registrar organizador con datos de organizacion,
  - continuar a formulario/pantalla de cobro y confirmacion de pago.
- Revisar y ordenar archivos legacy/antiguos para reducir deuda tecnica.
- Continuar modulo financiero: sanciones/suspensiones por reglas deportivas, bloqueos por morosidad y reportes ejecutivos.
- Ajustar detalles de UX del nuevo formulario de planilla segun retroalimentacion de operacion en campo.
- Completar visibilidad de disciplina fuera de la planilla:
  - ya visible en `jugadores.html`,
  - ya disponible reporte/listado de sanciones por categoria/equipo/jugador,
  - pendiente extender la disciplina a otros reportes operativos.
- Completar carga inicial del disco persistente de `uploads` en Render con el contenido historico local antes de validar logos/fotos/documentos en produccion.
- Ejecutar migracion `031_usuarios_cambio_password_obligatorio.sql` en todos los entornos antes de probar el nuevo flujo de cambio obligatorio de contraseña.
- Validar en produccion Render:
  - carga real de logos/fotos/documentos desde el disco persistente,
  - reimpresion de carnets usando jugadores con foto existente.
- Validar visualmente el nuevo `fondo de carné` en:
  - vista previa,
  - impresion,
  - exportacion PDF,
  para confirmar opacidad/mezcla adecuados con logo y colores.
- Verificar en operacion real de campo la captura directa de foto desde celular para:
  - foto de cedula,
  - foto de jugador/foto carnet.
- Validar visualmente portal publico en produccion/local:
  - listado general sin campeonatos administrativos,
  - inclusion correcta de torneos `borrador` / `inscripcion` del organizador,
  - detalle por campeonato con tabs de categorias,
  - subtabs deportivas correctas por categoria,
  - tablas de posiciones en `2 columnas` desktop / `1 columna` movil.
- Reorientar plan mobile a aplicacion instalable para tiendas:
  - app Android (Play Store),
  - app iOS (App Store).

## Actualizacion 2026-03-10 (Portal publico compartible)
- Se enriquecio el listado publico de campeonatos con `categorias_resumen` para mostrar en cada card:
  - nombre de categoria,
  - cantidad de equipos por categoria.
- Se habilito vista publica compartible por campeonato en `portal.html?campeonato=<id>`:
  - header completo,
  - detalle del campeonato,
  - tabs por categoria,
  - subtabs deportivas (`Tabla de posiciones`, `Goleadores`, `Fair Play`, `Tarjetas amarillas`, `Tarjetas rojas`, `Playoff`),
  - seccion de auspiciantes,
  - footer institucional.
- Se agrego endpoint publico para auspiciantes del campeonato:
  - `GET /api/public/campeonatos/:campeonato_id/auspiciantes`
- La landing publica del organizador ahora tambien entrega `categorias_resumen`, manteniendo consistencia entre:
  - `index.html?organizador=<id>`
  - `portal.html?campeonato=<id>&organizador=<id>`

## En Curso
- Validacion visual del detalle compartible del portal en produccion (`portal.html?campeonato=<id>`), incluyendo auspiciantes, tabs y subtabs por categoria.
- Continuidad del hardening de despliegue Render:
  - carga historica de `uploads`,
  - verificacion real de logos, fotos y documentos.
- Validar en operacion real la nueva `plantilla balanceada 8vos` y la opcion `tercer y cuarto puesto` con datos de campeonato activo.

## Actualizacion 2026-03-12 (Tabla acumulada, foto carné y planilla del jugador)
- Se incorporo el tipo visible de competencia `tabla acumulada` para categorias/eventos:
  - pensado para grupos + clasificacion global por rendimiento,
  - soportado en `eventos`, `tablas`, `eliminatorias` y payloads del portal publico,
  - reutilizando la logica ya existente de `tabla_unica` sin tocar `backend/models/Eliminatoria.js`.
- Se agrego migracion formal:
  - `database/migrations/037_eventos_clasificacion_tabla_acumulada.sql`
- Se aplico/verifico en BD local:
  - columna `eventos.clasificacion_tabla_acumulada`.
- Se mejoro el ajuste de foto para carné en `jugadores.html`:
  - zoom `+/-`,
  - control direccional arriba/abajo/izquierda/derecha,
  - persistencia del zoom del jugador,
  - reubicacion del bloque informativo de `foto carné cargada` debajo del panel de ajuste.
- Se agrego migracion formal:
  - `database/migrations/038_jugadores_foto_carnet_zoom.sql`
- Se aplico/verifico en BD local:
  - columna `jugadores.foto_carnet_zoom`.
- Se implemento `Planilla del jugador` dentro de reportes:
  - selector individual,
  - vista previa,
  - impresion,
  - exportacion PDF,
  - acceso directo desde cards/listado del jugador.
- Se ajustaron cards:
  - equipos con nombre a la izquierda y logo a la derecha,
  - jugadores con layout mas ordenado en metadata/documentos.
- Se redujo visualmente la marca `ELIMINADO` en tablas internas y portal publico.
- Se agrego `Polifuncional` como posicion disponible para:
  - formulario de jugadores,
  - planilla/manual de jugador.
- Render / produccion:
  - las migraciones `037` y `038` quedaron versionadas en repo,
  - el backend ya incorpora endurecimiento de esquema para crear esas columnas al usar modulos de `eventos` / `jugadores` tras el redeploy,
  - pendiente ejecutar migracion formal directa sobre la BD de Render cuando se disponga de la cadena/console operativa del servicio.

## Checklist de Pruebas Siguiente Sesion
1. Crear/seleccionar campeonato y evento.
2. Registrar y asignar equipos al evento.
3. Generar grupos y validar distribucion.
4. Generar fixture por evento.
5. Registrar resultados.
6. Revisar tablas por grupo y portal publico.
7. Validar eliminatorias (si aplica al evento probado).

## Regla de Mantenimiento de Esta Bitacora
- Al cerrar cada sesion:
  - actualizar fecha de "Ultima actualizacion",
  - agregar bloque con cambios del dia,
  - marcar estado en "En Curso" y "Pendientes".

## 2026-03-15 - Ajuste de tabla manual derivada
- Se corrigio la edicion manual de `tablas.html` para que:
  - `PTS` ya no quede congelado ni dependa de un valor escrito manualmente,
  - `PJ` se derive automaticamente de `PG + PE + PP`,
  - `DG` siga derivandose de `GF - GC`,
  - la posicion se reordene en vivo con esos valores recalculados.
- El backend (`backend/controllers/tablaController.js`) ahora recalcula nuevamente `PTS` y `PJ` al guardar, para mantener consistencia entre local y Render aunque el navegador envie datos viejos.
- El frontend (`frontend/js/tablas.js`) marca `PJ` y `PTS` como campos derivados para evitar inconsistencias durante la correccion manual de la tabla.

## 2026-03-15 - Cierre de estabilidad tablas publicas / portal
- Se corrigio la regresion que rompia `tablas` y `playoff` publicos con el error:
  - `ReferenceError: sistema is not defined`
- La funcion `generarTablasEventoInterna()` del backend ya devuelve nuevamente:
  - tablas publicas por evento,
  - clasificacion usada por eliminatorias,
  - resumen de clasificacion manual para playoff.
- Se verifico localmente que vuelven a responder correctamente:
  - `GET /api/public/eventos/:id/tablas`
  - `GET /api/public/eventos/:id/eliminatorias`
- Render quedo alineado con el fix publicado en `origin/main`.

## Pendiente inmediato siguiente sesion
- Validar con un campeonato real de 24 clasificados la nueva plantilla `Mejores perdedores (24 -> 12vos -> 8vos)`.
- Confirmar con operacion real si el criterio de emparejamiento en `8vos` queda aprobado asi:
  - `W12-1 vs MP4`
  - `W12-2 vs MP3`
  - `W12-3 vs MP2`
  - `W12-4 vs MP1`
  - resto de cruces entre ganadores de `12vos`.
- Si el cliente pide un formato adicional para `20`, `12` u otros cupos no potencia de 2, ampliar esta misma plantilla a un modo mas general.

### 2026-03-17 (sesión 4)
- Fixture / gestión avanzada — corrección de regresión y nuevas herramientas:

  **Fix regenerarFixturePreservandoJugados (`backend/models/Partido.js`):**
  - El bug eliminaba partidos `programado` (con fecha asignada), destruyendo jornadas ya calendarizadas al regenerar tras ingresar un equipo nuevo.
  - Corrección: el DELETE ahora elimina SOLO partidos con `estado IS NULL OR estado = 'pendiente'`.
  - Se preservan: `programado`, `finalizado`, `no_presentaron_ambos`, `suspendido`, `aplazado`, `en_curso`.
  - `maxJornadaJugada` ahora toma el máximo sobre TODOS los estados preservados (no solo finalizado).
  - Las queries de `pairsJugados` (pares ya existentes) también incluyen los estados preservados para no regenerar enfrentamientos que ya existen en cualquier estado activo.
  - Efecto: si un equipo nuevo ingresa con Jornada 1 ya programada, esa jornada queda intacta y el nuevo equipo descansa automáticamente.

  **Estado manual de partidos (`backend/controllers/partidoController.js` + `frontend/js/partidos.js`):**
  - Backend: `actualizarPartido` acepta campo `estado` explícito (pendiente/programado/suspendido/aplazado/en_curso).
  - Si se envía `estado` explícito tiene precedencia sobre la auto-transición por fecha.
  - Frontend: formulario "Editar partido" incluye selector de Estado con 5 opciones.

  **Badge de estado en card de partido (`frontend/js/partidos.js`):**
  - Nueva función `renderEstadoPartidoBadge(estado)`.
  - Cada card muestra el estado actual con badge de color: azul=programado, gris=pendiente, verde=finalizado, rojo=suspendido, naranja=aplazado, amarillo=en curso.

  **Equipo que descansa (bye) por jornada:**
  - Nueva función `calcularByesPorJornada(todosPartidos)` en `partidos.js`: compara equipos del universo del evento contra los que aparecen en cada jornada; detecta automáticamente el equipo que no juega.
  - Vista de cards en `partidos.html`: agrupa por jornada con encabezado y muestra `"Descansa: [equipo]"` en morado cuando aplica.
  - Fixture exportable (vista jornada y vista todos): muestra `"☾ DESCANSA: [equipo]"` al pie de cada jornada.
  - Portal público (`frontend/js/portal.js`): nueva función `calcularByesPortal(todosPartidos)`; cada tarjeta de jornada muestra `"🌙 Descansa: [equipo]"` al pie, con estilos en `portal.css`.
  - Estilos nuevos en `style.css`: `.badge-estado-partido`, `.fixture-jornada-bloque`, `.fixture-jornada-titulo`, `.fixture-bye-notice`, `.fixture-bye-linea`.

  **Crear partido manual (`frontend/partidos.html` + `frontend/js/partidos.js`):**
  - Nuevo botón "Crear Partido Manual" en la sección de Generación de Fixture.
  - Modal con: dropdown Equipo Local, dropdown Equipo Visitante (cargados de `/eventos/:id/equipos`), Jornada, Fecha, Hora, Cancha.
  - Validación: no permite mismo equipo en local y visitante.
  - POST a `POST /partidos/` con campeonato_id, evento_id y estado automático.
  - Útil para construir jornadas parciales antes de regenerar, o para partidos especiales fuera del round-robin.

  **Edición de equipos en partido (solo Administrador):**
  - `editarPartido()` detecta `window.Auth.getUser().rol`.
  - Si es `administrador`: carga equipos del evento y muestra dropdowns de Equipo Local/Visitante en el formulario "Editar".
  - Backend `actualizarPartido`: acepta `equipo_local_id` y `equipo_visitante_id` solo si `req.user.rol === 'administrador'`.

  **Commits de la sesión:**
  - `5bec42c` feat(fixture): preservar jornadas programadas al regenerar, estados de partido y bye por jornada
  - `20d6bb7` feat(portal): mostrar equipo que descansa (bye) por jornada en portal público
  - `48b08c1` feat(fixture): crear partido manual y edición de equipos por administrador

## Pendiente inmediato sesion 5 (2026-03-18)
- Plantillas de exportación (sección 14 del ESTADO_IMPLEMENTACION):
  - **A)** Carné individual: dropdown "Jugador:" en toolbar de carnés → `jugadores.html`
  - **B)** Fondo personalizado en export de fixture → `fixtureplantilla.html`
  - **C)** Plantilla exportable de jornada (`jornadadplantilla.html`) — logo equipos, fecha/hora/cancha, para compartir en redes
  - **D)** Fondo personalizado en export de grupos → `gruposgen.js`
- Validar en operación real:
  - bye/descansa en portal público con campeonato activo real
  - botón "Crear Partido Manual" con el fixture del campeonato de 11 equipos
  - edición de equipos en partido (botón Editar como administrador)
  - regenerar fixture tras crear J1 manualmente → verifica que Academia Pedro Larrea descanse en J1
- Validar plantilla `Mejores perdedores (24 -> 12vos -> 8vos)` con campeonato real de 24 clasificados.

## 2026-03-20 - Portal playoff y plantilla publicable unificada
- Se amplió la carga pública de eliminatorias para que cada cruce exponga también su programación enlazada desde `partidos`:
  - `estado`
  - `fecha_partido`
  - `hora_partido`
  - `cancha`
  - `jornada`
  - `numero_campeonato`
- La pestaña pública `Playoff` del portal ya muestra esa metadata por encuentro cuando el cruce tiene partido operativo asociado.
- El módulo interno de `eliminatorias.html` se reorganizó en pestañas independientes:
  - `Configuración de llave`
  - `Estado competitivo`
  - `Clasificación manual`
  - `Playoff / Llave`
- La programación manual y la auto-programación de playoff ahora se trabajan en overlays reales tipo modal:
  - fondo oscurecido
  - cierre por `Esc`
  - cierre por click fuera
  - foco automático al abrir
- Se agregó el botón `Plantilla para publicar` junto a `Auto-programar fechas` para abrir/cerrar la vista exportable del playoff sin perder el contexto de la llave.
- La vista interna de `Playoff / Llave` ahora presenta:
  - `Final` en la columna central
  - `Tercer y cuarto` debajo de `Final`
  - tarjetas de tercer puesto más compactas
  - rounds en horizontal, no apilados verticalmente
- La plantilla exportable/publicable del playoff para el caso principal `8vos -> 4tos -> semifinal -> final` se rediseñó para seguir el mismo lenguaje visual del borrador:
  - layout horizontal de 7 columnas
  - fondo claro con grilla
  - tarjetas azules compactas
  - local arriba / `vs` / visitante abajo
  - logos de equipos dentro de cada nodo
  - `Final` centrada
  - `Tercer y cuarto` debajo de `Final`
- Se ajustó también la vista previa para que use el mismo esquema del arte final, evitando que la publicación se vea completamente distinta al borrador.

## Pendiente inmediato siguiente sesión
- Validar visualmente en Render la exportación `PNG/PDF` de la nueva plantilla de playoff para confirmar:
  - conectores
  - anchos finales de tarjetas
  - tamaño real de logos
  - legibilidad en móvil y escritorio
- Si el organizador lo solicita, refinar aún más el arte de conectores del playoff para acercarlo al estilo TV/gráfico compartido, manteniendo la estructura ya estabilizada.

## 2026-03-21 - Afinado visual de plantilla publicable del playoff
- La plantilla publicable `8vos -> 4tos -> semifinal -> final` se afinó para acercarse más al arte de referencia sin perder exportabilidad estable:
  - los nodos ya muestran solo `logo + nombre local`, `vs`, `nombre visitante + logo`, sin etiquetas internas tipo `8VO P1` ni sembrados `1A/4C`,
  - los títulos de ronda (`Octavos`, `Cuartos`, `Semifinal`, `Final`) se ubican sobre cada bloque de columnas,
  - el lado derecho ya alinea logos y texto desde la derecha para espejar el lado izquierdo.
- Se agregó personalización de fondo en `Plantilla para publicar`:
  - carga de imagen local,
  - persistencia por `campeonato + categoría` en `localStorage`,
  - botón para quitar el fondo,
  - overlay claro/oscuro compatible con exportación `PNG/PDF`.
- Los auspiciantes de la plantilla publicable ya no se deforman:
  - caja fija,
  - `object-fit: contain`,
  - padding y fondo estables.
- Los conectores del layout especial ahora se redibujan también justo antes de capturar/exportar, con doble trazo para ganar legibilidad sobre fondos personalizados.
- El ancho de columnas del bracket especial ahora se calcula dinámicamente según el string más largo de cada ronda, evitando que los cuadros queden demasiado estrechos o que el texto fuerce cortes innecesarios.
- `Tercer y cuarto` quedó como subbloque compacto real:
  - más pequeño,
  - centrado debajo de `Final`,
  - con reserva de espacio propia para no salirse del lienzo en la vista previa/exportación.

## 2026-03-21 - Fondo personalizado en exportación de fixture y grupos
- Se cerró el pendiente de publicación visual para `fixtureplantilla.html` y `gruposgen.html`:
  - ahora ambas vistas permiten cargar una imagen local como fondo del poster,
  - el fondo queda guardado en `localStorage` por contexto (`campeonato + evento`),
  - se puede limpiar con botón `Quitar fondo`.
- La exportación `PNG/PDF` de fixture y grupos ya respeta el fondo personalizado:
  - se retiró el `backgroundColor` fijo de `html2canvas`,
  - el poster conserva su propia capa visual durante la captura.
- La implementación reutiliza el mismo enfoque de playoff:
  - overlay por tema para mantener legibilidad,
  - imagen de fondo aplicada vía CSS variable,
  - persistencia por clave específica del contexto publicado.
- En grupos también se corrigió el markup del selector de tema/fondo para evitar comillas tipográficas inválidas en el HTML.

## Pendiente inmediato siguiente sesión
- Completar el bloque restante de plantillas de exportación:
  - dropdown `Jugador:` para carné individual
  - plantilla exportable de jornadas (`jornadasplantilla.html`) con arte listo para redes
- Validar visualmente en producción:
  - fixture con fondo personalizado
  - grupos con fondo personalizado
  - contraste de textos/logos sobre fondos cargados por el usuario

## 2026-03-22 - Landing del organizador con bienvenida a equipos y categorías juveniles
- Se incorporó un nuevo bloque público en la landing del organizador para dar la bienvenida a los equipos participantes:
  - título personalizado,
  - descripción personalizada,
  - imagen de bienvenida,
  - listado de equipos participantes visibles por campeonato.
- La configuración quedó integrada en `organizador-portal.html` y se guarda dentro de `organizador_portal_config`:
  - `equipos_bienvenida_titulo`
  - `equipos_bienvenida_descripcion`
  - `equipos_bienvenida_imagen_url`
- El landing público del organizador ahora expone `equipos_participantes` por campeonato:
  - se deduplican nombres repetidos,
  - se conservan logos cuando existan,
  - la sección solo se muestra si realmente hay equipos visibles para ese organizador.
- Se agregó la migración `049_portal_bienvenida_equipos_y_categoria_juvenil.sql`, aplicada en la BD local:
  - nuevos campos de bienvenida para `organizador_portal_config`,
  - nuevo flag `categoria_juvenil` en `eventos`.

## 2026-03-22 - Carnés con fecha de nacimiento y edad para categorías juveniles
- En la creación/edición de categorías ahora existe el selector `Categoría juvenil`.
- Cuando una categoría está marcada como juvenil:
  - los carnés de jugadores muestran fecha de nacimiento,
  - muestran también la edad calculada,
  - el resto de categorías mantiene el formato actual sin ruido extra.
- El ajuste quedó implementado en:
  - `frontend/eventos.html`
  - `frontend/js/eventos.js`
  - `frontend/js/jugadores.js`
  - `backend/controllers/eventoController.js`

## 2026-03-22 - Plan inicial para transmisión de partidos
- Se dejó documentado el plan base para un nuevo servicio de transmisión operado por el organizador:
  - administración desde SGD,
  - visibilidad pública en el portal,
  - retransmisión a redes mediante proveedor especializado,
  - recomendación de MVP con OBS / StreamYard / Restream.
- Documento nuevo:
  - `docs/PLAN_TRANSMISION_PARTIDOS.md`

## 2026-03-22 - Render alineado con migración 049 y ajuste de refresh en landing
- Se ejecutó formalmente `049_portal_bienvenida_equipos_y_categoria_juvenil.sql` en PostgreSQL de Render.
- Verificación positiva en Render:
  - `organizador_portal_config.equipos_bienvenida_titulo`
  - `organizador_portal_config.equipos_bienvenida_descripcion`
  - `organizador_portal_config.equipos_bienvenida_imagen_url`
  - `eventos.categoria_juvenil`
- También se corrigió un comportamiento molesto del portal público:
  - al hacer `refresh` en `index.html`, ya no se reabre automáticamente el último torneo visto,
  - la portada principal solo abre detalle si `campeonato` o `evento` vienen explícitamente en la URL,
  - `portal.html` mantiene su comportamiento de contexto compartible sin afectar la landing.

## Pendiente inmediato siguiente sesión
- Validar en el portal público del organizador:
  - carga de imagen de bienvenida,
  - cards/listado de equipos participantes,
  - comportamiento con organizadores sin equipos visibles.
- Diseñar la Fase 1 operativa del servicio de transmisión:
  - modelo de datos definitivo,
  - endpoints mínimos,
  - primer flujo en panel del organizador.

## 2026-03-23 - Sincronización de fechas de campeonato a categorías heredadas
- Se corrigió la actualización de campeonatos para que, cuando cambien `fecha_inicio` o `fecha_fin`, las categorías/eventos del mismo campeonato que seguían heredando esas fechas también se sincronicen automáticamente.
- La sincronización es conservadora:
  - actualiza solo eventos que mantenían la fecha anterior del campeonato,
  - no pisa categorías que ya fueron ajustadas manualmente a otra fecha.
- Implementado en:
  - `backend/controllers/campeonatoController.js`

## 2026-03-23 - Fixture con selección explícita automático/manual
- En `partidos.html` se añadió la selección explícita del modo de programación:
  - `Programación automática (fecha/hora/cancha)`
  - `Programación manual (sin fecha/hora/cancha)`
- Si el organizador no selecciona ninguna opción, el sistema ahora bloquea la generación y muestra un modal explicativo.
- Si se elige `automática`:
  - programa todos los partidos que entren dentro de la ventana del evento,
  - deja los partidos restantes sin `fecha/hora/cancha`,
  - muestra un resumen indicando cuántos quedaron para edición manual.
- También quedó aplicado a `Regenerar (preservar jugados)`.
- Implementado en:
  - `frontend/partidos.html`
  - `frontend/js/partidos.js`
  - `backend/controllers/partidoController.js`
  - `backend/models/Partido.js`
  - `backend/services/mobileCompetitionService.js`

## 2026-03-23 - Entorno local realineado con producción
- Se hizo respaldo preventivo de la BD local en:
  - `database/backups/pre-render-sync-20260323-115731.custom.backup`
- Se instaló cliente PostgreSQL 18 para compatibilidad con Render.
- Se descargó un dump actualizado de Render en:
  - `database/backups/render-sync-20260323-133148.custom.backup`
- La BD local `gestionDeportiva` fue restaurada desde ese dump para trabajar con datos reales de producción.
- Verificación posterior:
  - `campeonatos: 9`
  - `eventos: 15`
  - `equipos: 138`
  - `partidos: 414`
  - `usuarios: 18`
- El `smoke` del backend pasó `9/9` contra `http://localhost:5000`.

## 2026-03-31 - Portal público: resultados parciales y rondas de playoff
- Se corrigió el portal público para que la subtab `Resultados` ya no dependa de jornadas completamente cerradas.
- Ahora los partidos ya jugados aparecen aunque la jornada siga parcial, siempre que tengan:
  - estado `finalizado` / `no_presentaron_ambos`, o
  - planilla pública guardada.
- También se normalizó el agrupamiento de bloques en fase eliminatoria:
  - ya no se muestra `Sin jornada` para partidos de playoff,
  - el portal agrupa y rotula por ronda (`Octavos`, `Cuartos`, `Semifinal`, `Final`, `Tercer y cuarto`, `Reclasificación`).
- Se reforzó el cruce de datos entre `partidos` y `eliminatorias` para que la pestaña `Playoff` publique correctamente:
  - estado,
  - fecha,
  - hora,
  - cancha,
  - número visible del partido,
  - logos de los equipos,
  - resumen de penales cuando aplica.
- Archivos ajustados:
  - `backend/services/publicPortalService.js`
  - `frontend/js/portal.js`

## Pendiente inmediato siguiente sesión
- Validar en Render con datos reales de oficina:
  - `Copa Ciudad de Loja -> Abierta`
  - campeonatos de terceros organizadores con jornadas parciales
- Confirmar visualmente en portal público:
  - `Resultados` con ronda de playoff en vez de `Sin jornada`,
  - `Playoff` con estado `Finalizado` en cruces ya jugados,
  - publicación consistente de fecha, hora, cancha y logos.
- Revisar si conviene replicar la misma normalización de rondas en cualquier vista pública adicional que consuma `partidos` sin pasar por `portal.js`.

## 2026-04-01 - Portal público: playoff legacy y jornadas solo activas
- Se corrigió el caso real detectado en `Copa Ciudad de Loja` donde categorías con partidos de playoff legacy seguían mostrando `Sin jornada` en el portal público.
- Ahora `frontend/js/portal.js` hace una coincidencia adicional por equipos cuando el partido público no trae `playoff_ronda` ni `partido_id` enlazado en el slot de eliminatoria:
  - intenta primero por `equipo_local_id` y `equipo_visitante_id`,
  - si no existen ids confiables, hace fallback por nombres normalizados.
- Con eso, rondas como `Octavos` ya se rotulan correctamente aunque producción tenga partidos heredados con `jornada = null`.
- También se ajustó la pestaña `Jornadas` del portal:
  - solo quedan activas jornadas/rondas que todavía tengan partidos sin resultado,
  - bloques completamente cerrados se siguen consultando desde `Resultados`,
  - si no hay ninguna jornada activa, el portal lo informa explícitamente.
- En backend se añadió una sincronización correctiva para eliminatorias enlazadas a `partidos`:
  - si el partido real ya está finalizado y tiene marcador o penales,
  - pero `partidos_eliminatoria` quedó sin `resultado_local`, `resultado_visitante` o `ganador_id`,
  - el sistema ahora recompone esos datos al consultar la llave y vuelve a propagar el clasificado a la siguiente ronda.
- Esto apunta al caso observado en `Master (Sub +40)`:
  - octavos ya finalizados con planilla,
  - cuartos todavía sin armar por datos stale en `partidos_eliminatoria`.
- Implementado en:
  - `frontend/js/portal.js`
  - `backend/models/Eliminatoria.js`
- Verificación realizada:
  - `node --check frontend/js/portal.js`
  - `node --check backend/models/Eliminatoria.js`
  - simulación contra payload público real de Render para `evento 8`, confirmando detección de `8vos` en partidos legacy sin jornada.

## 2026-04-01 - BD local realineada nuevamente con Render
- Se recibió y validó la `External Database URL` de Render.
- Primero se hizo respaldo preventivo de la BD local en:
  - `database/backups/pre-render-sync-20260401-103256.custom.backup`
- Se confirmó que producción ya estaba por delante de la copia local:
  - `campeonatos: 11`
  - `eventos: 16`
  - `equipos: 144`
  - `partidos: 422`
  - `usuarios: 25`
- El primer intento de dump con `pg_dump` 17 falló por incompatibilidad con PostgreSQL 18 de Render.
- Se repitió correctamente con cliente PostgreSQL 18 y se generó:
  - `database/backups/render-sync-20260401-173728.custom.backup`
- Luego se recreó la base local `gestionDeportiva` y se restauró ese dump limpio.
- Verificación final en local, ya alineada con Render:
  - `campeonatos: 11`
  - `eventos: 16`
  - `equipos: 144`
  - `partidos: 422`
  - `usuarios: 25`

## 2026-04-03 - Compactación final de planilla oficial y nueva realineación local
- Se compactó la `planilla` oficial tanto en vista previa como en PDF para soportar mejor partidos con planteles grandes, incluyendo el caso operativo de hasta `30` registros impresos.
- Ajustes aplicados en `frontend/js/planilla.js` y `frontend/css/style.css`:
  - menor espacio entre secciones,
  - bloque de marcador más pequeño,
  - nombres y logos de los equipos centrados en el marcador,
  - columnas `P/S`, `Entra` y `Sale` impresas como casillas en blanco más pequeñas y sin corchetes,
  - impresión/PDF limitada a filas realmente cargadas, sin arrastrar filas vacías.
- También se consolidó en el mismo cierre el ajuste previo de `backend/models/Eliminatoria.js` para mantener sincronizados los partidos operativos de playoff.
- El bloque completo se publicó en:
  - `commit 3783216`
  - mensaje: `feat: compact planilla print layout and playoff match sync`
- Antes de volver a probar en oficina se hizo una nueva realineación de la BD local con la base actual de Render.
- Respaldo preventivo de la BD local:
  - `database/backups/pre-render-sync-20260403-000331.custom.backup`
- Nuevo dump traído desde Render:
  - `database/backups/render-sync-20260403-000331.custom.backup`
- Verificación posterior a la restauración local:
  - `campeonatos: 11`
  - `eventos: 16`
  - `equipos: 144`
  - `partidos: 422`
  - `usuarios: 25`

## Pendiente inmediato siguiente sesión
- Hacer deploy en Render de los cambios de `portal.js` y `Eliminatoria.js`.
- Validar visualmente en producción:
  - `Copa Ciudad de Loja -> Abierta`: playoff rotulado por ronda y no como `Sin jornada`.
  - `Copa Ciudad de Loja -> Abierta`: pestaña `Jornadas` sin rondas de playoff cerradas activas.
  - `Copa Ciudad de Loja -> Master (Sub +40)`: octavos ya finalizados reflejados y cuartos armados automáticamente.
- Confirmar en `eliminatorias.html` y en el portal público que la propagación de ganadores ya quedó consistente tras el deploy.
- Ejecutar una revisión rápida con datos reales sobre:
  - `portal público`,
  - `resultados`,
  - `playoff`,
  - `planillas` ya registradas en cruces.
- Si aparece otro caso legacy sin `playoff_ronda`, revisar si conviene mover esta normalización a una capa compartida del backend público y no solo al enriquecimiento del frontend.


## 2026-04-07 - Correcciones de bugs y revisión sistema de transmisiones

### Bugs corregidos

1. **campeonatos.js — error de sintaxis crítico**
   - La edición del widget de pestañas deportivas fusionó accidentalmente el cierre de switchSportTab con la declaración const BACKEND_BASE = (, generando SyntaxError: Unexpected token '=' que rompía toda la página de campeonatos.
   - Corregido: } separado de const BACKEND_BASE.
   - Commit: 58cc57

2. **dashboard-admin.js — ruta PUT incorrecta para cambio de plan**
   - guardarEstadoOrg llamaba a /usuarios/:id sin el prefijo /auth/, produciendo Cannot PUT /api/usuarios/17.
   - Corregido a /auth/usuarios/:id.
   - Commit: 58cc57

3. **campeonatos.html — widget de pestañas de tipo deporte**
   - Reemplazado el <select> con <optgroup> por un widget de dos pestañas (⚽ Fútbol | 🏀 Básquetbol), cada una con su propio <select>.
   - Un <input type="hidden" id="campeonato-tipo"> mantiene el valor en sync para el submit.
   - En modo edición, switchSportTab activa la pestaña correcta según el tipo guardado.
   - Commit: ef2fd9

4. **PartidoTransmision.js — columna destacado faltante en CREATE TABLE**
   - El schema CREATE TABLE IF NOT EXISTS no incluía la columna destacado, que sí existe en la migración  62_transmisiones_destacado_borrador.sql.
   - Agregada como defensa en el modelo: se incluye en CREATE TABLE y se añade un bloque DO ___BEGIN___COMMAND_DONE_MARKER___$LASTEXITCODE con ALTER TABLE ... ADD COLUMN IF NOT EXISTS.
   - Commit: 74db898

### Sistema de transmisiones — auditoría completa

Se auditó el sistema de transmisiones y se confirmó que está implementado al **95%** (Fase 1 y 2 del plan completas):

**Backend:**
- ackend/models/PartidoTransmision.js — modelo con CRUD, estado machine, destacados
- ackend/controllers/transmisionController.js — 10 funciones (create, update, iniciar, finalizar, cancelar, destacar, public/private)
- ackend/routes/transmisionRoutes.js — rutas autenticadas (/api/transmisiones)
- ackend/routes/publicRoutes.js — rutas públicas (/api/public/campeonatos/:id/transmisiones-activas, /api/public/transmisiones/destacadas)
- ackend/routes/partidoRoutes.js — integrado: GET/POST /api/partidos/:id/transmision
- Migrations:  61 (tabla base) y  62 (columna destacado + estado borrador)

**Frontend:**
- rontend/transmisiones.html — página de gestión con selector de campeonato y 3 tabs (Activas/Todas/Programadas)
- rontend/js/transmisiones.js — lógica completa de tabla, filtros, acciones
- rontend/js/transmision.js — modal flotante para editar/iniciar/finalizar transmisión desde partidos
- rontend/campeonatos.html — botón "📡 Transmisiones" en cada tarjeta de campeonato con irATransmisiones(id)
- rontend/js/campeonatos.js — función irATransmisiones() navega a 	ransmisiones.html?campeonato=ID
- rontend/js/portal.js — muestra badge EN VIVO en cada partido y card de próxima transmisión destacada
- rontend/index.html — sección de servicio de streaming en la landing page

**Pendiente Fase 3 y 4** (restream a redes sociales / ingesta propia de video) — requiere infraestructura externa.

## 2026-04-10 - Auto generación de Grupo Liga para fixture

### Contexto

- Antes de continuar se revisó la bitácora y se hizo `git fetch` para validar el estado de `origin/main`.
- No se ejecutó `git pull` porque el árbol local ya tenía cambios abiertos en el módulo de transmisiones y el remoto también avanzó; mezclar ambos frentes en este punto era riesgoso.
- Se retomó el pendiente funcional de categorías con `metodo_competencia = liga`.

### Problema detectado

- Cuando una categoría se configuraba como `liga`, la UI cambiaba a modo liga, pero backend no garantizaba la existencia de un grupo real asociado al evento.
- Eso dejaba inconsistencias entre:
  - pantalla de grupos,
  - selector de grupos en fixture,
  - y sincronización de equipos dentro de `grupo_equipos`.
- En la práctica, el sistema podía funcionar "sin grupos" para algunos cálculos de fixture, pero otros flujos seguían esperando un grupo válido y persistido.

### Implementación aplicada

- `backend/models/Grupo.js`
  - se agregó `asegurarGrupoLigaPorEvento(evento_id)`,
  - crea automáticamente `Grupo Liga` (`letra_grupo = L`) si la categoría es liga y todavía no tiene grupo,
  - sincroniza a ese grupo los equipos de `evento_equipos`,
  - actualiza `orden_sorteo` cuando la categoría trabaja con un único grupo,
  - y expone `removerEquipoDeEvento()` para limpiar asignaciones de grupo al sacar un equipo de la categoría.
- `backend/controllers/grupoController.js`
  - al consultar grupos por evento ahora primero asegura el `Grupo Liga` cuando corresponde.
- `backend/controllers/eventoController.js`
  - al crear o actualizar una categoría se asegura el `Grupo Liga` si el método competitivo quedó en liga,
  - al asignar un equipo a la categoría también se sincroniza automáticamente en el grupo liga,
  - al quitar un equipo se eliminan sus asignaciones en `grupo_equipos` para no dejar basura relacional.

### Resultado esperado

- Si se escoge `liga` para una categoría, al entrar a los flujos de grupos/fixture ya existirá un `Grupo Liga` utilizable.
- Los equipos inscritos quedarán sincronizados con ese grupo sin pasos manuales extra.
- El selector de grupos en fixture podrá mostrar el grupo de liga desde backend de forma consistente.

### Validación realizada

- `node --check backend/models/Grupo.js`
- `node --check backend/controllers/grupoController.js`
- `node --check backend/controllers/eventoController.js`

### Pendiente siguiente

- Probar en UI con una categoría real en `liga`:
  - crear o cambiar la categoría a liga,
  - inscribir equipos,
  - abrir grupos,
  - y generar fixture verificando que el selector ya ofrezca `Grupo Liga`.
- Cuando se limpie el árbol local de cambios ajenos, recién ahí evaluar `pull/rebase` contra `origin/main`.

## 2026-04-10 - Contexto persistente entre módulos + planilla por deporte afinada

### Navegación con contexto persistente

- Se ajustó la navegación entre módulos administrativos para conservar el contexto ya seleccionado:
  - si el administrador ya escogió un campeonato, al entrar a `Categorías`, `Equipos` o `Grupos` ese campeonato queda precargado;
  - si además ya estaba seleccionada una categoría, también se arrastra hacia `Equipos` y `Grupos`;
  - si no hay selección previa válida, el sistema limpia el contexto y obliga a escoger manualmente.
- Implementado en:
  - `frontend/js/core.js`
  - `frontend/js/eventos.js`
  - `frontend/js/equipos.js`

### Planilla: separación real entre fútbol y baloncesto

- Se reforzó `frontend/js/planilla.js` para normalizar el tipo de deporte con fallback entre `tipo_futbol` y `tipo_deporte`.
- Ahora la captura por jugador se comporta así:
  - `futbol_11` e `indor`: sin columna `P/S`,
  - otros modelos de fútbol: mantienen `P/S`,
  - baloncesto: conserva su lógica propia de puntos/faltas y no reutiliza labels ni bloques de fútbol.
- También se corrigió el reseteo de labels y visibilidad al cambiar entre deportes en la misma pantalla:
  - el bloque `Tiempo extra local/visitante` ya no queda visible en fútbol,
  - los textos del footer vuelven a sus etiquetas de fútbol cuando no es baloncesto.

### Planilla: ajuste visual de captura en pantalla

- Se afinó `frontend/css/style.css` para la tabla de captura:
  - `P/S`, `E` y `S` quedaron como columnas compactas solo en pantalla,
  - en fútbol 11 el encabezado ya muestra solo `E` y `S`,
  - el input del número de camiseta ya no invade la columna vecina,
  - se eliminó el cruce visual entre `N` con `P/S` o con `E/S`.
- El formato de impresión/PDF se dejó intacto donde ya estaba correcto.

### Estado validado al cierre

- `portal` y `playoff / llave eliminatoria` quedaron validados correctamente tanto en local como en Render.
- Baloncesto sigue pendiente de pruebas funcionales completas con datos reales.

### Verificación realizada

- `node --check frontend/js/core.js`
- `node --check frontend/js/eventos.js`
- `node --check frontend/js/equipos.js`
- `node --check frontend/js/planilla.js`

### Pendiente para continuar desde casa

- Probar en UI:
  - planilla `futbol_11`,
  - planilla `indor`,
  - planilla de un modelo con `P/S`,
  - y planilla de baloncesto.
- Confirmar especialmente:
  - encabezados `E` / `S` en fútbol 11,
  - ausencia total de overtime en fútbol,
  - no superposición visual entre `N` y `P/S`,
  - y consistencia del guardado/recarga de la captura por jugador.

## 2026-04-14 - Tabla de posiciones liga: resultados ya reflejan PJ/PTS aunque exista Grupo Liga

### Problema detectado

- En categorías `liga` de terceros organizadores se detectó un caso real donde:
  - los partidos y goleadores sí estaban registrados,
  - pero la `Tabla de posiciones` seguía saliendo completamente en cero.
- El caso observado fue:
  - campeonato `Copa Velocity Máster`
  - categoría `U 35`
  - con partidos históricos creados por fixture `todos contra todos`.

### Causa raíz

- El fixture `liga` todavía generaba partidos con `grupo_id = NULL`.
- Después de introducir `Grupo Liga`, algunas vistas pasaron a calcular posiciones por grupo al detectar que el evento ya tenía un grupo asociado.
- Eso producía una inconsistencia:
  - los partidos históricos seguían colgados al `evento`,
  - pero la tabla intentaba leer estadísticas desde `grupo_id`,
  - por eso `PJ`, `PG`, `GF`, `PTS`, etc. quedaban en `0`.

### Implementación aplicada

- `backend/models/Partido.js`
  - `generarFixtureEventoTodosContraTodos()` ahora asegura `Grupo Liga` cuando la categoría está en modo liga,
  - y los nuevos partidos se crean con `grupo_id` apuntando a ese grupo.
- `backend/controllers/tablaController.js`
  - `generarTablaGrupoInterna()` ahora detecta cuando el grupo pertenece a una categoría `liga`,
  - y en ese caso calcula la tabla usando el resumen por `evento` en vez de depender de `grupo_id`.
- Con esto quedan cubiertos ambos escenarios:
  - fixtures nuevos de liga ya salen ligados a `Grupo Liga`,
  - fixtures viejos con `grupo_id = NULL` siguen alimentando correctamente la tabla de posiciones.

### Verificación realizada

- `node --check backend/models/Partido.js`
- `node --check backend/controllers/tablaController.js`
- Prueba real local:
  - se aseguró `Grupo Liga` para `evento 16` (`U 35`),
  - y la tabla dejó de salir en cero.
- Resultado observado en local tras la corrección:
  - `BOCHA'S F.C.` → `PJ 1`, `PTS 3`
  - `ROMA F.C.` → `PJ 1`, `PTS 3`
  - `ALFARO VIVE CARAJO` → `PJ 1`, `PTS 1`

### Pendiente siguiente

- Validar en UI:
  - `portal` de `Copa Velocity Máster -> U 35`,
  - `tablas.html` para la misma categoría,
  - y alguna categoría `liga` adicional de otro organizador.
- Confirmar también que al regenerar nuevos fixtures de liga, los partidos recién creados ya queden guardados con `grupo_id = Grupo Liga`.

## 2026-04-14 - Inscripción cruzada de jugadores: solo se permite bajar de categoría

### Necesidad operativa

- Se solicitó permitir que un jugador ya inscrito en una categoría mayor pueda jugar también en una categoría menor del mismo campeonato.
- Ejemplos válidos:
  - `U 50 -> U 40`
  - `U 50 -> U 35`
  - `U 50 -> Abierta`
- Ejemplos que deben bloquearse:
  - `U 35 -> U 40`
  - `U 40 -> U 50`
  - `Abierta -> U 35`

### Implementación aplicada

- `backend/models/Jugador.js`
  - se agregó `inferirNivelCategoriaMovimiento()` para traducir la categoría a una jerarquía operativa:
    - `U/Sub +XX` usa el número de edad como nivel,
    - `Abierta/Libre/Open` usa nivel `0`.
  - se agregó `validarDireccionCategoriaPorCedula()`:
    - busca otras categorías donde ya participa la misma cédula dentro del mismo campeonato,
    - y bloquea la inscripción si el destino intenta subir respecto a una categoría ya registrada.
  - la validación se ejecuta tanto en `crear()` como en `actualizar()`.
- `backend/controllers/jugadorController.js`
  - `actualizarJugador` ahora devuelve `400` para este tipo de validación operativa en vez de degradarla a error `500`.

### Verificación realizada

- `node --check backend/models/Jugador.js`
- `node --check backend/controllers/jugadorController.js`
- Pruebas reales sobre `Copa Velocity Máster`:
  - cédula `1102905237`:
    - `U 40 -> U 50`: bloqueado
    - `U 50 -> U 40`: permitido
  - cédula `1103774251`:
    - `U 35 -> U 40`: bloqueado

### Notas

- La regla se apoya en la cédula para identificar que es el mismo jugador.
- Si el campeonato no exige cédula, esta restricción no puede inferirse de forma confiable con nombre/apellido solamente.
- La edición normal de una ficha ya existente no se bloquea si el jugador permanece en la misma categoría; la restricción se dispara al crear una nueva inscripción o al mover realmente la cédula a otra categoría.

## 2026-04-14 - Resultados válidos en tablas/portal y pestaña para traer jugadores desde categoría superior

### Problema detectado

- Se reportó que algunas categorías mostraban partidos `pendiente` o `suspendido` con marcador `0-0` en la pestaña de resultados del portal.
- Ese mismo tipo de registros podía contaminar:
  - la tabla de posiciones,
  - goleadores,
  - tarjetas,
  - faltas/fair play,
  - y los contadores públicos de jornadas ya jugadas.
- Además se pidió una forma operativa en `jugadores.html` para cargar en la inscripción actual a un jugador que ya exista en una categoría superior del mismo campeonato.

### Implementación aplicada

- `backend/models/Partido.js`
  - se unificó una regla de resultado computable:
    - solo cuentan `finalizado`, `no_presentaron_ambos` y `programado` con ambos marcadores presentes,
    - `pendiente`, `suspendido` y `aplazado` limpian marcador y shootouts.
  - `guardarPlanilla()` dejó de forzar `0-0` cuando los inputs llegan vacíos.
  - las lecturas públicas/admin (`obtenerPorEvento`, `obtenerPorGrupo`, etc.) ahora saneán marcadores en estados bloqueados aunque la BD vieja todavía tenga `0-0`.
  - las estadísticas de equipo ya no suman partidos bloqueados.
- `backend/controllers/tablaController.js`
  - tabla, goleadores, tarjetas y faltas/fair play ahora usan la misma condición de “resultado computable”, en vez de tomar cualquier partido con planilla.
- `backend/services/publicPortalService.js`
  - el contador `partidos_finalizados` público ya no depende de `partido_planillas`; ahora exige estado válido + marcador real.
- `frontend/js/planilla.js`
  - el payload de planilla dejó de serializar marcador vacío como `0`.
- `frontend/js/portal.js`
  - la pestaña `Resultados` dejó de usar `tiene_planilla_publicada` como sinónimo de resultado.
  - solo se muestran marcadores cuando el partido realmente califica como resultado válido.
  - los partidos `pendiente/suspendido/aplazado` ya no aparecen como resultados aunque históricamente hayan quedado con `0-0`.
- `frontend/jugadores.html`
  - se agregó la pestaña `Desde categoría superior`.
- `frontend/js/jugadores.js`
  - la nueva pestaña filtra solo categorías superiores del mismo campeonato,
  - permite escoger categoría origen, equipo origen y jugador origen,
  - y carga sus datos al formulario normal de inscripción del equipo/categoría destino.
- `frontend/css/style.css`
  - se añadieron estilos para la nueva pestaña de movimiento entre categorías.

### Verificación realizada

- `node --check backend/models/Partido.js`
- `node --check backend/controllers/tablaController.js`
- `node --check backend/services/publicPortalService.js`
- `node --check frontend/js/portal.js`
- `node --check frontend/js/planilla.js`
- `node --check frontend/js/jugadores.js`
- Validación real local:
  - se detectaron partidos `pendiente/suspendido/aplazado` con marcador persistido en BD,
  - ejemplo: partido `4383`, `evento 9`, estado `pendiente`, guardado como `0-0`,
  - al leerlo por modelo ya sale saneado como `resultado_local = null`, `resultado_visitante = null`.

### Estado operativo

- Portal/playoff:
  - el usuario confirmó que la llave eliminatoria ya está correcta tanto en local como en Render.
- Baloncesto:
  - la implementación base sigue pendiente de pruebas funcionales reales.

### Pendiente siguiente

- Probar en Render:
  - una categoría con partidos suspendidos/pedientes para confirmar que desaparecen de `Resultados`,
  - y la nueva pestaña `Desde categoría superior` en un flujo real de inscripción.
- Si la revisión visual queda conforme, hacer commit y push de este bloque.

## 2026-04-18 - Git pull seguro y ajuste PDF de planilla para fútbol 7 en una sola hoja

### Sincronización previa

- Se ejecutó `git pull --ff-only` sobre `main` antes de tocar la planilla.
- Como había trabajo local abierto, primero se resguardó temporalmente con `git stash`.
- El `pull` avanzó de `5aa40af` a `64ea8ef` e incorporó el bloque reciente de overlays/transmisiones.
- El stash quedó conservado como respaldo porque el remoto ya traía varios de esos archivos y no fue necesario reinyectar nada al árbol para continuar con este ajuste.

### Problema reportado

- El PDF oficial de la planilla para `fútbol 7` debía salir en una sola hoja.
- El cambio no debía afectar la exportación actual de:
  - `fútbol 11`
  - `fútbol 9`
  - `fútbol 8`

### Implementación aplicada

- `frontend/js/planilla.js`
  - se agregó `esPlanillaFutbol7()` para detectar ese caso de manera explícita.
  - en `imprimirPDFPlanilla()`:
    - `fútbol 7` ahora activa observaciones compactas dentro de la primera hoja,
    - se fuerza el modo compacto solo para ese escenario,
    - y se ajusta el cálculo de altura disponible para filas considerando ese bloque adicional.
  - para el resto de formatos:
    - `fútbol 11`, `fútbol 9` y `fútbol 8` mantienen su flujo anterior,
    - incluyendo el comportamiento existente de observaciones/paginación.

### Verificación realizada

- `node --check frontend/js/planilla.js`
- Revisión del diff funcional:
  - el ajuste quedó encapsulado en la rama PDF y condicionado a `fútbol 7`,
  - sin tocar las reglas de columnas, observaciones ni paginación de `fútbol 8/9/11`.

### Pendiente siguiente

- Probar visualmente en Render:
  - una planilla real de `fútbol 7` exportada a PDF y confirmar que sale en **1 hoja**,
  - comparar contra `fútbol 8`, `fútbol 9` y `fútbol 11` para confirmar que no cambiaron.

---

## 2026-04-18 — Estado del repositorio y hoja de ruta para próxima sesión

### Rama `main` sincronizada — commits en producción (Render)

| Hash | Descripción |
|------|-------------|
| `40bb99e` | fix: modo compacto para todos los formatos no-fútbol11 (f8, f9, etc.) |
| `f48070d` | fix: planilla PDF fútbol 7 — modo compacto, filas angostas, obs en pág 2 |
| `f5d39a4` | fix: PDF planilla fútbol 7 en una sola hoja con observaciones compactas |
| `64ea8ef` | feat: módulo transmisión Phase 1 — Socket.io overlay para OBS |
| `9f1fac8` | feat: valid-result filter + jugadores from superior category |

### Estado de módulos en Render

| Módulo | Estado |
|--------|--------|
| Portal público (resultados, tabla, goleadores) | Operativo |
| Planilla PDF fútbol 11 / 9 / 8 | Operativo |
| Planilla PDF fútbol 7 (1 hoja, modo compacto) | Subido — **pendiente prueba visual** |
| Planilla PDF todos los formatos no-fútbol11 (modo compacto) | Subido — **pendiente prueba visual** |
| Importación Excel (cédulas/teléfonos con cero inicial) | Operativo |
| Pestaña "Desde categoría superior" en jugadores | Subido — **pendiente prueba funcional** |
| Resultados filtrados (suspendidos/pendientes ocultos) | Subido — **pendiente prueba en Render** |
| Módulo transmisión Phase 1 (Socket.io overlay OBS) | Subido — **pendiente prueba de integración** |
| Baloncesto | Base implementada — pendiente pruebas funcionales |

### Pendientes priorizados para próxima sesión

1. **Planilla fútbol 7 y otros formatos** — exportar PDF de categorías reales:
   - fútbol 7: confirmar 1 hoja, observaciones en pág 2
   - fútbol 8/9: confirmar que también quedan en 1 hoja (modo compacto extendido)
   - fútbol 11 < 24 filas: confirmar que sigue en modo normal sin cambios

2. **Resultados filtrados** — buscar categoría con partidos `suspendido`/`pendiente` que antes aparecían en pestaña `Resultados` y confirmar que ya no salen.

3. **Jugadores desde categoría superior** — flujo real de inscripción en un campeonato activo.

4. **Módulo transmisión Phase 1** — prueba de integración completa:
   - Crear transmisión desde panel de administración
   - Abrir `frontend/director.html` con `director_token`
   - Abrir `frontend/overlay.html` como Browser Source en OBS
   - Ajustar marcador y confirmar actualización en tiempo real vía Socket.io

5. **Baloncesto** — prueba funcional básica: registro de partido y generación de planilla.

### Archivos clave por módulo

| Módulo | Archivos principales |
|--------|----------------------|
| Planilla PDF | `frontend/js/planilla.js` |
| Transmisión / Overlay | `frontend/director.html`, `frontend/overlay.html`, `backend/services/socketService.js`, `backend/controllers/overlayController.js`, `backend/models/TransmisionOverlay.js`, `backend/routes/overlayRoutes.js` |
| Transmisión BD | `database/migrations/064_transmision_overlay.sql`, `database/migrations/065_transmisiones_overlay_token.sql` |
| Jugadores categoría superior | `frontend/js/jugadores.js`, `frontend/jugadores.html` |
| Resultados / tabla pública | `frontend/js/portal.js`, `backend/models/Partido.js`, `backend/controllers/tablaController.js` |

---

## 2026-04-21 — Ajustes PDF planilla no-F11: columnas, fuente dinámica y una sola hoja

### Problema reportado (con PDFs de prueba)

Se revisaron dos PDFs (con y sin observaciones) de una categoría no-F11 y se detectaron:
1. Nombres de jugadores ocupando 2 líneas → fuente demasiado grande.
2. Planilla desbordando a una segunda hoja (pagos cortados).
3. Columnas P y S presentes en fútbol 7/8/9/indor/sala cuando no deben estar.
4. Títulos de columna muy grandes ocupando espacio excesivo en el encabezado.

### Causa raíz

- La fórmula de escala de fuente usaba `alturaFilaPlantel * 0.38` → con 17 filas el cap de 28pt ya se alcanzaba y la fuente subía a 10.5pt, desbordando los nombres.
- `_espacioFijo = 320pt` subestimaba el contenido fijo real (~343–367pt dependiendo del modelo).
- `usaConvocatoriaPlanilla()` retorna `true` para futbol_7/8/9/sala → las columnas P/S aparecían en el PDF.
- `totalFilasImpresion` siempre es igual a `maxFilas` (las filas se rellenan con null) → el ratio de fuente siempre daba 1.0, sin escala real.

### Cambios en `frontend/js/planilla.js`

#### 1. P/S eliminados del PDF para todos los formatos no-F11
```javascript
// Antes:
if (usaConvocatoria) { ... añade P/S ... }
// Ahora:
if (usaConvocatoria && modo !== "pdf") { ... añade P/S ... }
```
La UI (captura y vista previa) conserva P/S sin cambios; solo el PDF los omite.

#### 2. Fuente basada en jugadores reales (no filas de relleno)
```javascript
const totalJugadoresReales = Math.max(
  plantelLocalImpresion.filter(j => j !== null).length,
  plantelVisitanteImpresion.filter(j => j !== null).length, 0
);
const _filasRatio = maxFilas > 0 ? Math.min(1, totalJugadoresReales / maxFilas) : 1;
const _fontScaleNoF11 = !arbitraje.esFutbol11 ? (1 + (1 - _filasRatio) * 0.35) : 1.0;
const fontCeldaJugador = Math.min(9.0, _fontCeldaBase * _fontScaleNoF11);
```
- Lleno (ratio=1): fuente base (7.4pt) → nombres en 1 línea.
- Mitad (ratio=0.5): 8.7pt.
- Muy pocos (ratio~0): máx 9.0pt.

#### 3. `_espacioFijo` diferenciado por modelo
- `futbol_7_5_sala` (fútbol 7, sala): 345 + 22 = **367pt** (incluye bloque de faltas).
- `futbol_11_indor` (fútbol 8, 9, indor): **345pt**.
- Ultra-compacto (≥30 filas): **387pt** sin cambio.

#### 4. `_alturaFilaMax` aumentado de 28 → **32pt**
Da mayor altura visual a las filas cuando hay pocas inscripciones (cap se alcanza con ≤14 filas).

### Garantía 1 hoja hasta 30 jugadores

| Formato / Caso | Fila(pt) | Fuente | Resultado |
|----------------|----------|--------|-----------|
| f7 maxFilas=14, lleno | 30.9 | 7.4pt | 1 pág ✅ |
| f7 maxFilas=14, 7 reales | 30.9 | 8.7pt | 1 pág ✅ |
| sala maxFilas=20, lleno | 22.1 | 7.4pt | 1 pág ✅ |
| f9 maxFilas=18, lleno | 25.6 | 7.4pt | 1 pág ✅ |
| f8 maxFilas=17, 15 reales | 27.0 | 7.7pt | 1 pág ✅ |
| Cualquier formato maxFilas=30 | 14.4 | 6.6pt | 1 pág ✅ |

### Commits de esta sesión

| Hash | Descripción |
|------|-------------|
| `033b47a` | fix: PDF planilla no-F11 — fuente dinámica y observaciones adaptativas |
| `d8209ce` | fix: PDF planilla no-F11 — sin P/S, fuente conservadora y sin overflow |
| `69b2b40` | fix: PDF planilla no-F11 — fuente real, espacio por modelo, hasta 30 filas |

### Pendiente siguiente

- Probar en Render con un partido real de cada formato:
  - **Fútbol 7** (maxFilas=14 aprox): verificar que P/S no aparecen, nombres en 1 línea, 1 hoja.
  - **Fútbol 8/9** (maxFilas=17-18): verificar 1 hoja sin overflow.
  - **Con observaciones**: confirmar que van a página 2 cuando no caben en la primera.
  - **Pocos jugadores** (mitad del max): verificar que la fuente es visiblemente más grande.
- Si todo está correcto, cerrar este bloque de ajustes PDF.
