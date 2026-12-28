# Seguridad T1–T10: implementación y despliegue

Rama de trabajo: `fix/seguridad-fase0-fase1`. No fusionar automáticamente con `main`.

## Configuración de Railway

- `NODE_ENV=production`: activa las validaciones de producción.
- `JWT_SECRET`: obligatorio, privado y con al menos 32 caracteres. Conservar un valor vigente que cumpla el requisito; cambiarlo invalida los tokens de acceso existentes. No copiar secretos a este documento. Sin valor válido el servidor falla antes de escuchar peticiones.

## Migración de canchas (T1)

Aplicar `084_canchas_propietario.sql` mediante el mecanismo de migraciones del proyecto antes de usar la API actualizada. El alta registra el ID efectivo del organizador (también para co-organizadores). Las canchas existentes no se asignan por suposición: sin propietario solo las puede modificar o borrar el administrador. La lista pública y los campos visibles no cambian.

## Verificación

Cada tarea incorpora pruebas en `backend/tests/` con `node:test`, sin necesitar credenciales ni escribir datos reales. La prueba PostgreSQL optativa sigue requiriendo activación y una base local aislada.
