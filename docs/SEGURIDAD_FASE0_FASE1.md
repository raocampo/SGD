# Seguridad T1–T12: implementación y despliegue

Rama de implementación: `fix/seguridad-fase0-fase1`. [PR #1](https://github.com/raocampo/SGD/pull/1) **cerrado y fusionado a `main`** el 28-dic-2026 a las 13:37:24 de Ecuador, commit `04c591f`. Cierre documental verificado el 29-dic-2026. El despliegue y la aplicación de migraciones no se han comprobado en este cierre.

## Entrega integrada

T1–T10 incorporan listas blancas SQL y propiedad de canchas, JWT centralizado, diagnósticos restringidos, CORS compartido con Socket.io, límites y Helmet/CSP, comprobantes privados, privacidad de equipos, retiro de copias antiguas y CI. T11 evita que los logins exitosos consuman el límite; T12 documenta la configuración productiva y los cambios visibles. Son doce commits, uno por tarea, hasta `19d144a` antes del merge.

CI confirmado: [entrega de la rama](https://github.com/raocampo/SGD/actions/runs/52351645525) y [merge en main](https://github.com/raocampo/SGD/actions/runs/52359838362), ambos aprobados. Las verificaciones locales registradas abajo corresponden al 28-dic; este cierre del 29-dic solo modifica documentación.

## Configuración de Railway

- `NODE_ENV=production`: activa las validaciones de producción.
- `JWT_SECRET`: obligatorio, privado y con al menos 32 caracteres. Conservar un valor vigente que cumpla el requisito; cambiarlo invalida los tokens de acceso existentes. No copiar secretos a este documento. Sin valor válido el servidor falla antes de escuchar peticiones.

## Migración de canchas (T1)

Aplicar `084_canchas_propietario.sql` mediante el mecanismo de migraciones del proyecto antes de usar la API actualizada. El alta registra el ID efectivo del organizador (también para co-organizadores). Las canchas existentes no se asignan por suposición: sin propietario solo las puede modificar o borrar el administrador. La lista pública y los campos visibles no cambian.

## Verificación

Cada tarea incorpora pruebas en `backend/tests/` con `node:test`, sin necesitar credenciales ni escribir datos reales. La prueba PostgreSQL optativa sigue requiriendo activación y una base local aislada.

Verificación original de T1–T10: `npm ci` y `npm --prefix backend test` comprobados localmente: **63 aprobadas, 1 omitida, 0 fallos**. Guards **49/49** y regresión de jornadas/logos **PASS**. Arranque real con la configuración local existente, `/salud` 200 y proceso detenido antes de ejecutar limpieza; sin inspeccionar `.env` ni ejecutar migraciones. No se modificaron datos productivos.

Verificación tras T11–T12: `npm --prefix backend test`: **66 aprobadas, 1 omitida, 0 fallos**; `npm --prefix backend run smoke:frontend`: **49/49 PASS**; `node backend/scripts/qaPublicacionJornadas.js`: **PASS**. La prueba omitida es la integración PostgreSQL optativa. Estos ajustes no incluyen un nuevo arranque, merge ni deploy.

## Orígenes (T5)

Para la producción actual de LT&C, usar los dominios de la checklist inferior y agregar el dominio real del frontend Vercel si se utiliza. Los dominios futuros de Cotejo se incorporarán cuando estén en uso. Usar orígenes exactos, separados por comas, sin rutas ni barra final. No autorizar todos los subdominios Vercel. Sin lista en producción, o con solo *, no se permiten orígenes externos; se avisa en el log. API, archivos públicos y Socket.io comparten la política; el handshake WebSocket también la verifica. Peticiones sin Origin (clientes nativos/OBS) siguen permitidas, con sus controles de autenticación habituales.

## Intentos, proxies y CSP (T6 y T11)

`authLimiter(options)` crea una instancia independiente por ruta. Solo `/login` usa `skipSuccessfulRequests: true`: los logins exitosos no consumen el cupo de 10 fallos por IP cada 15 minutos. `/register-public`, `/bootstrap/register`, `/password/forgot` y `/password/reset` siguen contando todas las peticiones, incluidas las exitosas. Al agotar el cupo, el siguiente intento devuelve 429 y Retry-After. El almacén es en memoria por proceso: se reinicia al desplegar; varias réplicas necesitan un almacén compartido antes de escalar.

`TRUST_PROXY=0` es el valor local. En Railway usar `TRUST_PROXY=1` porque hay un proxy delante; con 0 todos los usuarios comparten el mismo límite de login. Confirmar que el proxy normaliza X-Forwarded-For y revisar esta configuración si cambia la infraestructura. No usar true.

Pruebas T11: 12 logins exitosos consecutivos desde una IP; 10 fallos y bloqueo del 11.º; 12 IPs distintas en X-Forwarded-For con cupos independientes al usar TRUST_PROXY=1; las otras cuatro rutas siguen contando éxitos y mantienen su limitador propio.

Helmet protege respuestas del backend, incluido el frontend cuando lo sirve Express. CSP permite scripts/estilos inline y manejadores actuales, los CDN existentes, fuentes, imágenes/medios, WebSocket local de OBS y frames de plataformas; no habilita eval ni objetos. frame-ancestors permite el propio dominio y los orígenes de CORS_ORIGINS para que el Panel de Director incruste el overlay. Actualizar ambas configuraciones antes de cambiar de dominio. La política es compatible con el código existente, pero los scripts inline siguen siendo una limitación frente a XSS. La copia estática de Vercel no recibe cabeceras de Helmet: su política del frontend es una configuración de despliegue separada. Prueba con OBS real pendiente.

Referencias de configuración: [Helmet](https://helmetjs.github.io/), [express-rate-limit](https://express-rate-limit.mintlify.app/reference/configuration) y [proxies de Express](https://expressjs.com/en/guide/behind-proxies.html).

## Comprobantes privados (T7)

/uploads/comprobantes queda bloqueado incluso con rutas codificadas. El acceso pasa por GET /api/comprobantes/:id/archivo con Bearer: administrador, organizador propietario (incluida identidad del titular/co-organizador), o dirigente vinculado al equipo propietario. Los comprobantes actuales son de cuentas/planes y no llevan equipo_id: una relación de equipo solo se concede cuando existe en usuario_equipos, nunca por nombre o por conocer la URL. Usuario ajeno recibe 403. No se exponen tokens en URLs.

El botón Ver obtiene el archivo autenticado y abre una URL blob; Cache-Control privado/no-store. Las subidas guardan rutas relativas basadas en filename y extensión según MIME. Los nombres legacy válidos siguen resolviéndose dentro del directorio comprobantes. El correo dirige al administrador al panel autenticado. Logos y demás medios públicos conservan su acceso.

## Pruebas automáticas y CI (T10)

Ejecutar `npm --prefix backend test`. Se usa `node --test tests/*.test.js`: el comando sugerido `node --test tests/` falla con MODULE_NOT_FOUND en Node 24.14.1 de Windows. El glob funciona en ambos sistemas. `.github/workflows/ci.yml` instala con `npm ci` en Node 24, ejecuta pruebas, guards y regresión de jornadas en cada push y pull request. No necesita secretos ni BD; `SGD_TEST_LOCAL_DB=0` evita la integración optativa. El resultado remoto se consulta en [GitHub Actions](https://github.com/raocampo/SGD/actions).

Referencias: [setup-node](https://github.com/actions/setup-node) y [checkout](https://github.com/actions/checkout).

## Checklist antes del deploy

Configuración que aplica el dueño en Railway; estos cambios no modifican variables de Railway ni Vercel:

- [ ] `NODE_ENV=production`.
- [ ] `TRUST_PROXY=1`.
- [ ] `JWT_SECRET` privado de **32 caracteres o más**. Si se cambia, todos deben volver a iniciar sesión.
- [ ] `CORS_ORIGINS=https://ltyc.corpsimtelec.com,https://api.ltyc.corpsimtelec.com`. Agregar el dominio exacto `.vercel.app` si se usa; sin `*`, sin rutas y sin barra final.

Pruebas después del deploy:

- [ ] `/salud` responde correctamente.
- [ ] El login funciona en web y móvil.
- [ ] Un partido en vivo se actualiza mediante Socket.io.
- [ ] El overlay se ve correctamente.
- [ ] Un comprobante se abre con «Ver» desde el panel admin.

### Cambios visibles para el cliente

- Las canchas antiguas solo las edita o borra el administrador.
- La ficha pública del equipo ya no muestra teléfono ni correo.
- Los enlaces directos a comprobantes ya no abren; se usa «Ver» desde el panel admin con sesión autenticada.

## Continuidad tras la fusión

1. Fusión completada en el PR #1, commit `04c591f`, con CI aprobado. No volver a tratar el merge como pendiente. Confirmar por separado qué versión está desplegada.
2. Completar la checklist de variables de producción anterior. Ver ejemplos sin secretos en `backend/.env.example`; `TRUST_PROXY=0` se conserva para desarrollo local.
3. Aplicar 084 con el mecanismo de migraciones; revisar las canchas antiguas sin dueño. No se asignan automáticamente.
4. Validar una descarga con admin/propietario y rechazo de otra cuenta; revisar overlay, imágenes/exportación, WebRTC y fuentes locales de OBS en los dominios reales. Helmet solo alcanza respuestas de Express; Vercel sirve su frontend por separado.
5. Planificar la actualización de dependencias restante: `npm audit` del 28-dic informa **16 avisos (4 moderados, 11 altos, 1 crítico)**, incluido `proxy-addr`. No se aplicó `npm audit fix --force`, ni se ampliaron T1–T10 a cambios de versiones ajenos. Este cierre no certifica ausencia de otras vulnerabilidades.

Mover el repositorio fuera de MEGA, borrar el stash y cambiar contraseñas de prueba siguen siendo tareas del dueño, según la revisión original. Las funciones nuevas de Fases 2–3 no se implementaron.
