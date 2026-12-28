# Seguridad T1–T10: implementación y despliegue

Rama de trabajo: `fix/seguridad-fase0-fase1`. No fusionar automáticamente con `main`.

## Configuración de Railway

- `NODE_ENV=production`: activa las validaciones de producción.
- `JWT_SECRET`: obligatorio, privado y con al menos 32 caracteres. Conservar un valor vigente que cumpla el requisito; cambiarlo invalida los tokens de acceso existentes. No copiar secretos a este documento. Sin valor válido el servidor falla antes de escuchar peticiones.

## Migración de canchas (T1)

Aplicar `084_canchas_propietario.sql` mediante el mecanismo de migraciones del proyecto antes de usar la API actualizada. El alta registra el ID efectivo del organizador (también para co-organizadores). Las canchas existentes no se asignan por suposición: sin propietario solo las puede modificar o borrar el administrador. La lista pública y los campos visibles no cambian.

## Verificación

Cada tarea incorpora pruebas en `backend/tests/` con `node:test`, sin necesitar credenciales ni escribir datos reales. La prueba PostgreSQL optativa sigue requiriendo activación y una base local aislada.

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
