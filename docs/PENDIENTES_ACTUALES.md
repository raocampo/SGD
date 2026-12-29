# Pendientes para continuar LT&C

Actualizado: 2026-12-29 (America/Guayaquil). Esta lista prevalece sobre los pendientes de entradas históricas. Registrar aquí las confirmaciones nuevas y su evidencia.

## Punto de partida

- **T1–T12 integradas en `main`**: [PR #1 cerrado y fusionado](https://github.com/raocampo/SGD/pull/1), commit `04c591f` del 28-dic, confirmado el 29-dic. CI de entrega y merge aprobado. Pruebas finales registradas: **66 aprobadas, 1 omitida, 0 fallos**, guards 49/49 y jornadas PASS. La fusión ya no está pendiente; faltan confirmaciones de producción. Ver [guía de seguridad](SEGURIDAD_FASE0_FASE1.md). Las referencias siguientes al pull del 28-dic son antecedentes.
- `main` actualizado con `git pull --ff-only`: `dce1460` → `c79992f`. Los 90 archivos locales previos coincidían con el remoto; se verificaron también contra el respaldo `stash` del 28-dic, conservado como copia local. No hace falta reaplicarlo.
- Funcionalidad recibida antes del bloque de seguridad: decoración temporal de la portada, gorro y saludo diario (`c79992f`). Código previo de eliminatorias: `6b114ba`.
- Producción documentada: backend Railway y frontend Vercel. No se consultaron servicios ni bases de datos en esta sesión. La migración 081 fue confirmada en producción el 04-dic; faltan confirmaciones de 082 y 083.
- Validación local del 28-dic: backend **44 aprobadas / 1 omitida / 0 fallos**, guards frontend **49/49**, regresión de jornadas/logos **PASS** y sintaxis de `temporada.js` correcta. La omitida necesita PostgreSQL local; estas pruebas no acreditan despliegue ni QA visual de producción.

## 0. Seguridad integrada: verificar producción

- [ ] Confirmar que la versión desplegada incluye `04c591f` y comprobar la aplicación de `084_canchas_propietario.sql`.
- [ ] Confirmar la checklist de variables de la [guía](SEGURIDAD_FASE0_FASE1.md#checklist-antes-del-deploy): `NODE_ENV=production`, `TRUST_PROXY=1`, JWT de al menos 32 caracteres y orígenes CORS explícitos de LT&C/Vercel.
- [ ] Comprobar `/salud`, login web y móvil, partido en vivo por Socket.io, overlay y «Ver» de comprobantes desde admin. Completar la prueba con OBS real.
- [ ] Planificar la actualización de dependencias: el audit del 28-dic dejó 16 avisos, uno crítico; no se volvió a ejecutar al documentar el cierre.

El deploy, las variables y las migraciones no se revisaron ni modificaron en el cierre documental del 29-dic. La integración PostgreSQL optativa sigue pendiente. La [guía](SEGURIDAD_FASE0_FASE1.md) conserva los cambios visibles que se deben comunicar al cliente.

## 1. Eliminatorias: siguiente bloque funcional

Responsable: revisión técnica del despliegue y prueba con el usuario en una categoría de prueba.

- [ ] Confirmar que Railway ejecuta el código de fixture personalizado y que aplicó `082_eliminatoria_numero_original.sql` y `083_fixture_personalizado_playoff.sql`.
- [ ] Cargar la base Interempresarial, modificar un número y una fuente de avance, guardar y comparar proyección, gráfico exportable y llave generada.
- [ ] En una llave generada, editar el número por uno libre en su ronda; comprobar que conserva partido, equipos, programación, planilla y enlaces. Registrar un resultado y comprobar el destino del ganador.
- [ ] Cerrar los doceavos de 24 equipos y verificar MP1–MP4 en los cupos elegidos; programar por ronda los cruces confirmados, revisando franja diaria, horarios conservados y paso al día siguiente.

La edición vigente cambia la **etiqueta visible**; el intercambio de posiciones del 11-dic es histórico. [Guía operativa](GUIA_OPERATIVA_CLIENTE_LT_C.md#armar-y-programar-las-eliminatorias).

## 2. Portada: comprobaciones con fecha

- [ ] Confirmar visualmente en producción, escritorio y móvil, la fase `fin-de-anio` del **28 al 31-dic-2026**, el saludo diario y su cierre.
- [ ] El **1-ene-2027**, confirmar el cambio a `anio-nuevo`; el **4-ene-2027 a las 00:00 de Ecuador**, confirmar la desactivación automática y que no se carga el CSS estacional. Revisar sin parámetro `temporada`, que fuerza la vista previa.
- [ ] Confirmar que `/liga/<slug>` y `?organizador=` conservan su marca y que se respeta movimiento reducido.

Estas son verificaciones sugeridas; no se creó un recordatorio ni una tarea programada. El copyright dinámico permanece.

## 3. Finanzas y planillas

Datos a corregir por el usuario desde la app; los montos siguientes son referencias del cierre del 04-dic, pendientes de reconfirmar.

- [ ] Bimbo: registrar 3 amarillas técnicas en FORED vs Bimbo, partido 6820 (14-nov), con motivo de edición; saldo esperado entonces: $60 de inscripción.
- [ ] CONSTRUGRID, FORED y MEGA SANTIAGO: revisar los $15 registrados como arbitraje y trasladarlos al campo de mora en la planilla correspondiente. MEGA SANTIAGO: referencia de pago $22 en partido 6778.
- [ ] Revisar amarillas a favor: CICAL $4, VELOCITY $7, INDUGLAS $2, INDULOJA $2, IASA $1 y MOTRICENTRO KIA $1; confirmar si faltan tarjetas técnicas. Confirmar los $5,35 pendientes de Tesalia CBC en el walkover 6812.
- [ ] Entregar la reimpresión correcta del recibo 000014 de Banco de Loja. Su corrección ya está cerrada: 000014 es abono de $32, 000015/000016 anulados y saldo $0, según el 04-dic.
- [ ] QA en producción: formulario de movimientos, aviso de saldo, «Registrar pago», mora/técnicas, aviso de pagos mayores al cobro y «A favor» en pantalla e impresión; resumen de inscripción/premios por categoría y caso CORPORACIÓN PROAUTO si aún aparece «No es su categoría».
- [ ] Revisar cargos móviles antiguos marcados pagados sin su abono `pago_cargo:<id>`.

Decisiones pendientes: opción de arbitraje de walkover por campeonato (la regla actual es global y volver a guardar planillas viejas puede crear cargos) e impresión/PDF/XLSX de tarjetas técnicas, hoy usadas solo para cobro. [Detalle del 04-dic](BITACORA_AVANCES.md#2026-12-04---cierre-del-día-y-pendientes-para-continuar).

## 4. Transmisiones y validación operativa

- [ ] Probar una transmisión real OBS/Prism hacia YouTube, Facebook o TikTok: Reabrir, Iniciar/Finalizar, marcador automático, vista previa y Entretiempo.
- [ ] Subir imagen y video corto de anuncio; comprobar vigencia, rotación, pausa, eliminación y persistencia del volumen `UPLOADS_DIR` tras despliegue.
- [ ] En la misma computadora con OBS 28+, probar conexión WebSocket y control de fuentes multimedia locales. Hasta ahora se documentó un OBS simulado.
- [ ] Validar manual interactivo y «Partidos en vivo» en portada y landing de organizador; campeonato de básquetbol de prueba.
- [ ] Completar QA real de primer ingreso dirigente/técnico, Usuarios y Roles en celular, publicación de jornadas/resultados, guardado de categoría, permisos y vínculo de jugador por cédula.
- [ ] Ejecutar `smoke:matrix`, `smoke:roles` y E2E mobile cuando estén disponibles usuarios QA y contrato/credenciales de la app.

Seguridad de transmisiones implementada el 20-nov: propiedad del campeonato, overlay y sockets autenticados. No volver a tratarla como propuesta pendiente. TURN descartado; flujo oficial OBS/Prism con plataformas externas.

## 5. Decisiones e insumos que siguen abiertos

- Partidos pasados aún programados, con/sin planilla; posible renumeración de eventos 16, 18, 19 y 30 y cargos a equipos que aparecen solo en partidos. Confirmar datos vigentes antes de decidir.
- Código de pertenencia/invitación: en espera por instrucción del usuario; conservar asociación directa.
- Proveedor de correo compatible con Railway, credenciales PayPhone/PayPal y datos de QA mobile. SRI en pausa: se usa AELA ERP.
- Backlog sin prioridad acordada: formatos libres de importación, reportes por periodos, desempates avanzados y formatos adicionales de playoff.
- Alcance comercial del README antiguo por contrastar antes de programar: perfil/registro de organización, gestión de dirigentes/técnicos desde el portal del organizador y onboarding de planes pagados con cobro. No hay verificación nueva de ese bloque en esta sesión.
- Continuidad mobile: contrastar contrato/payload y publicación Android/iOS con el proyecto hermano y el [plan mobile](PLAN_MOBILE_LT_C.md); no se ejecutaron sus builds ni E2E.

## Continuidad entre equipos

Leer esta lista, la [memoria](MEMORIA_PROYECTO.md) y la última entrada de la [bitácora](BITACORA_AVANCES.md). Revisar `git status` antes del pull; preservar trabajo local y comparar antes de reaplicar un stash. MEGA no sincroniza `.git` ni `.env`, según el historial. Verificar destino y vigencia de la BD antes de iniciar QA; la accesibilidad de diciembre no garantiza acceso actual. Mantener secretos y respaldos fuera del repositorio. Al cerrar cada tarea, actualizar documentación, commit y push a `main`, según la preferencia registrada del usuario.
