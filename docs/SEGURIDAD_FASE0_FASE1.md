# Seguridad T1–T10: implementación y despliegue

Rama de trabajo: `fix/seguridad-fase0-fase1`. No fusionar automáticamente con `main`.

## Configuración de Railway

- `NODE_ENV=production`: activa las validaciones de producción.
- `JWT_SECRET`: obligatorio, privado y con al menos 32 caracteres. Conservar un valor vigente que cumpla el requisito; cambiarlo invalida los tokens de acceso existentes. No copiar secretos a este documento. Sin valor válido el servidor falla antes de escuchar peticiones.

## Migración de canchas (T1)

Aplicar `084_canchas_propietario.sql` mediante el mecanismo de migraciones del proyecto antes de usar la API actualizada. El alta registra el ID efectivo del organizador (también para co-organizadores). Las canchas existentes no se asignan por suposición: sin propietario solo las puede modificar o borrar el administrador. La lista pública y los campos visibles no cambian.

## Verificación

Cada tarea incorpora pruebas en `backend/tests/` con `node:test`, sin necesitar credenciales ni escribir datos reales. La prueba PostgreSQL optativa sigue requiriendo activación y una base local aislada.

`npm ci` y `npm --prefix backend test` comprobados localmente: **63 aprobadas, 1 omitida, 0 fallos**. Guards **49/49** y regresión de jornadas/logos **PASS**. Arranque real con la configuración local existente, `/salud` 200 y proceso detenido antes de ejecutar limpieza; sin inspeccionar `.env` ni ejecutar migraciones. No se modificaron datos productivos.

## Orígenes (T5)

Configurar CORS_ORIGINS con el dominio real del frontend Vercel, https://cotejosgd.com, https://app.cotejosgd.com y el dominio vigente de LT&C. Usar orígenes exactos, separados por comas, sin rutas ni barra final. No autorizar todos los subdominios Vercel. Sin lista en producción, o con solo *, no se permiten orígenes externos; se avisa en el log. API, archivos públicos y Socket.io comparten la política; el handshake WebSocket también la verifica. Peticiones sin Origin (clientes nativos/OBS) siguen permitidas, con sus controles de autenticación habituales.

## Intentos, proxies y CSP (T6)

Login, registro público/bootstrap, recuperación y reseteo admiten 10 peticiones por IP cada 15 minutos en cada ruta. El intento 11 devuelve 429 y Retry-After. El almacén es en memoria por proceso: se reinicia al desplegar; varias réplicas necesitan un almacén compartido antes de escalar.

TRUST_PROXY=0 es el valor local. En Railway configurar el número real de proxies confiables (por ejemplo 1 si existe un único proxy y no hay acceso alternativo); confirmar que el proxy normaliza X-Forwarded-For. No usar true. Una configuración incorrecta puede agrupar clientes o permitir falsificar IP.

Helmet protege respuestas del backend, incluido el frontend cuando lo sirve Express. CSP permite scripts/estilos inline y manejadores actuales, los CDN existentes, fuentes, imágenes/medios, WebSocket local de OBS y frames de plataformas; no habilita eval ni objetos. frame-ancestors permite el propio dominio y los orígenes de CORS_ORIGINS para que el Panel de Director incruste el overlay. Actualizar ambas configuraciones antes de cambiar de dominio. La política es compatible con el código existente, pero los scripts inline siguen siendo una limitación frente a XSS. La copia estática de Vercel no recibe cabeceras de Helmet: su política del frontend es una configuración de despliegue separada. Prueba con OBS real pendiente.

Referencias de configuración: [Helmet](https://helmetjs.github.io/), [express-rate-limit](https://express-rate-limit.mintlify.app/reference/configuration) y [proxies de Express](https://expressjs.com/en/guide/behind-proxies.html).

## Comprobantes privados (T7)

/uploads/comprobantes queda bloqueado incluso con rutas codificadas. El acceso pasa por GET /api/comprobantes/:id/archivo con Bearer: administrador, organizador propietario (incluida identidad del titular/co-organizador), o dirigente vinculado al equipo propietario. Los comprobantes actuales son de cuentas/planes y no llevan equipo_id: una relación de equipo solo se concede cuando existe en usuario_equipos, nunca por nombre o por conocer la URL. Usuario ajeno recibe 403. No se exponen tokens en URLs.

El botón Ver obtiene el archivo autenticado y abre una URL blob; Cache-Control privado/no-store. Las subidas guardan rutas relativas basadas en filename y extensión según MIME. Los nombres legacy válidos siguen resolviéndose dentro del directorio comprobantes. El correo dirige al administrador al panel autenticado. Logos y demás medios públicos conservan su acceso.

## Pruebas automáticas y CI (T10)

Ejecutar `npm --prefix backend test`. Se usa `node --test tests/*.test.js`: el comando sugerido `node --test tests/` falla con MODULE_NOT_FOUND en Node 24.14.1 de Windows. El glob funciona en ambos sistemas. `.github/workflows/ci.yml` instala con `npm ci` en Node 24, ejecuta pruebas, guards y regresión de jornadas en cada push y pull request. No necesita secretos ni BD; `SGD_TEST_LOCAL_DB=0` evita la integración optativa. El resultado remoto se consulta en [GitHub Actions](https://github.com/raocampo/SGD/actions).

Referencias: [setup-node](https://github.com/actions/setup-node) y [checkout](https://github.com/actions/checkout).

## Antes de fusionar y desplegar

1. Revisar los diez commits y CI de la rama. Este trabajo no fusiona ni despliega automáticamente.
2. Confirmar en Railway `NODE_ENV=production`, `JWT_SECRET` de al menos 32 caracteres, orígenes reales de `CORS_ORIGINS` y saltos de `TRUST_PROXY`. Ver ejemplos sin secretos en `backend/.env.example`.
3. Aplicar 084 con el mecanismo de migraciones; revisar las canchas antiguas sin dueño. No se asignan automáticamente.
4. Validar una descarga con admin/propietario y rechazo de otra cuenta; revisar overlay, imágenes/exportación, WebRTC y fuentes locales de OBS en los dominios reales. Helmet solo alcanza respuestas de Express; Vercel sirve su frontend por separado.
5. Planificar la actualización de dependencias restante: `npm audit` del 28-dic informa **16 avisos (4 moderados, 11 altos, 1 crítico)**, incluido `proxy-addr`. No se aplicó `npm audit fix --force`, ni se ampliaron T1–T10 a cambios de versiones ajenos. Este cierre no certifica ausencia de otras vulnerabilidades.

Mover el repositorio fuera de MEGA, borrar el stash y cambiar contraseñas de prueba siguen siendo tareas del dueño, según la revisión original. Las funciones nuevas de Fases 2–3 no se implementaron.
