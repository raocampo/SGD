# Indice de Documentacion LT&C

Ultima actualizacion: 2026-12-29

## Documentos clave

- [Revisión técnica T1–T12](REVISION_TECNICA_COTEJO_SGD.md)
  - Alcance original y resultado final; PR #1 cerrado y fusionado a `main` en `04c591f`, doce commits, pruebas y límites.
- [Seguridad: despliegue y pruebas](SEGURIDAD_FASE0_FASE1.md)
  - PR #1 fusionado, CI aprobado, migración 084, JWT, CORS, proxies, CSP, comprobantes privados y checklist de producción pendiente de comprobación.
- [Pendientes actuales](PENDIENTES_ACTUALES.md)
  - Lista vigente para continuar: eliminatorias y migraciones 082/083, portada con fechas de cambio, datos financieros, QA de transmisiones y decisiones/insumos. Incluye validación local del 28-dic y continuidad entre equipos.
- [Último cierre documental](BITACORA_AVANCES.md#2026-12-29---cierre-del-pr-1-y-continuidad-de-seguridad-t1t12)
  - Cierre/fusión del PR #1 confirmado, CI de entrega y merge aprobado y continuidad de T1–T12; sin acceso a producción ni migraciones ejecutadas al documentar.
- [Eliminatorias en la guía operativa](GUIA_OPERATIVA_CLIENTE_LT_C.md#armar-y-programar-las-eliminatorias)
  - Configuración, fixture personalizado, base Interempresarial, edición del número visible, programación por ronda y resultados.
- [Punto de continuidad de eliminatorias](BITACORA_AVANCES.md#2026-12-13---punto-de-continuidad-de-eliminatorias)
  - Cambios publicados, migraciones 082 y 083, pruebas y pasos para retomar.
- `docs/MEMORIA_PROYECTO.md`
  - Memoria de continuidad actualizada el 29-dic: cierre del PR #1, T1–T12 integradas, verificaciones y pendientes productivos, además de antecedentes por módulo.
- `docs/INCIDENTE_RAILWAY_2026-10-21.md`
  - Respuesta al incidente y cierre del 22-oct: backend desplegado, JWT/PostgreSQL/Gmail rotados, 19 refresh tokens revocados, evidencia y límites de la revisión. Correo SMTP de Hobby y QA visual pendientes. No contiene credenciales.
- `docs/BITACORA_AVANCES.md`
  - Registro vivo por fecha de todo lo implementado y pendientes de la siguiente sesion. Última revisión del 29-dic: cierre del PR #1 y continuidad T1–T12; cierre del 28-dic: pull, respaldo verificado y pendientes consolidados; decoración estacional del 24-dic y continuidad de eliminatorias del 13-dic. Cierre del 04-dic con pendientes; saldos a favor, walkover, tarjetas técnicas y mora, migración 081 (04-dic parte 2); pago de Banco de Loja registrado como cargo (04-dic); cierre del 24-nov con pendientes; videos locales de OBS desde el Panel de Director (24-nov); anuncios con imágenes y videos/reels en las transmisiones, migración 080 (24-nov); Panel de Director con pestañas y vista previa (24-nov); Transmisiones rediseñada con Reabrir (24-nov); cierre del 23-nov con pendientes (primera entrada); Finanzas respeta la categoría del equipo (23-nov); manual de transmisiones y partidos en vivo en la portada (23-nov); postales de posiciones por grupo y llave proyectada (23-nov); cierre del 20-nov con pendientes (primera entrada); seguridad de transmisiones — propiedad del organizador y sockets autenticados (20-nov); sanciones en orden cronológico y novedades por equipo en la planilla (20-nov); cierre del 12-nov con pendientes (primera entrada); inscripción y premios por categoría en Finanzas (12-nov); cierre del 09-nov con pendientes para la oficina; transmisión simultánea multiplataforma y publicidad en el overlay, migración 079 (09-nov); transmisiones con OBS/Prism (sin TURN) y paneles Director/Broadcast/Viewer/Overlay reparados (09-nov); Nuevo Campeonato por secciones, alta de básquetbol corregida (migración 078), cierre de «80 FC»/Induloja/co-organizador (09-nov); pendientes de código cerrados — planilla, modales en celular, portal del jugador, auditoría por persona (09-nov); co-organizador / acceso adicional, migración 077 (09-nov); error de lectura por numeración de equipos (23-oct); impresión/PDF/XLSX según el mayor plantel inscrito, filtros de despliegues, categorías y código de pertenencia en espera.
  - La entrada mas reciente va arriba. La del 2026-10-22 cierra el despliegue y rotacion de credenciales; las del 2026-10-21 registran la respuesta inicial al incidente Railway y la asociacion inicial de dirigente/tecnico/jugador; las del 2026-10-20, planilla movil y migracion 076; la del 2026-10-16, el selector Campeonato en Usuarios y Roles. "2026-10-14 - Estado consolidado" trae la lista de pendientes A-D, complementada por las entradas posteriores. Los cierres del 2026-10-10/11 explican el entorno Fedora y la continuidad entre equipos (MEGA no sincroniza `.git` ni `.env`).
- `docs/ESTADO_IMPLEMENTACION_SGD.md`
  - Estado por módulo frente a la propuesta original; priorizar la entrada del 2026-12-29 y Pendientes actuales sobre las tablas y entradas históricas.
- `docs/propuestaDesarrolloSGD.md`
  - Documento base de alcance funcional del proyecto.
- `docs/CAMBIOS_IMPLEMENTADOS.md`
  - Resumen historico de cambios estructurales ya incorporados.
- `docs/PLAN_MOBILE_LT_C.md`
  - Plan maestro por fases para adaptar LT&C a uso mobile web/app y estado del contrato backend mobile.
- `docs/PLAN_CMS_PORTAL_PUBLICO.md`
  - Plan maestro por fases para separar el CMS del portal publico del panel de gestion deportiva, con estado real de fases, alcance institucional y hardening de perfiles publicos.
- `docs/PLAN_TRANSMISION_PARTIDOS.md`
  - Plan funcional inicial para habilitar transmisiones de partidos operadas por el organizador y visibles en portal/redes.
- `docs/GUIA_PRESENTACION_SISTEMA_LT_C.md`
  - Guion operativo recomendado para presentar el sistema LT&C por modulos y roles.
- `docs/GUIA_OPERATIVA_CLIENTE_LT_C.md`
  - Manual operativo para uso diario del cliente y cierre semanal/campeonato. Incluye cómo crear accesos adicionales (co-organizador) de una organización (09-nov).
- `docs/GUIA_ACTUALIZAR_CONTENIDO_WEB.md`
  - Cómo actualizar imágenes, texto y contenido de la página: qué se edita desde el panel (CMS/formularios con upload) y qué todavía requiere código + commit + deploy, con mapa completo de `index.html` y checklist de imágenes.
- `docs/GUIA_VIDEO_TUTORIALES_LT_C.md`
  - Guion maestro para grabacion de videos tutoriales y demo comercial/tecnica.
- `docs/CHECKLIST_QA_CMS_PORTAL_PUBLICO.md`
  - Lista de pruebas funcionales y de seguridad para cierre operativo del CMS.
- `docs/GUIA_DESPLIEGUE_CMS_PORTAL_PUBLICO.md`
  - Pasos de despliegue, verificacion y rollback del CMS institucional.
- `docs/DEPLOY_RENDER.md`
  - Guia de despliegue del sistema completo LT&C en Render con un solo servicio Node.
- `docs/RESULTADO_QA_CMS_2026-03-05.md`
  - Evidencia de pruebas automáticas del CMS y estado de cierre de Fase 6.
- `docs/ACTA_ACEPTACION_CMS_FASE6_2026-03-05.md`
  - Acta de aceptación técnica-operativa del cierre de Fase 6 CMS.

## Documentos de referencia operativa
- `docs/PlanillaJuego.pdf`
  - Referencia visual del formato oficial de planilla de juego.
- `docs/PlanillaJuego.xlsx`
  - Plantilla oficial en Excel para exportacion/impresion.
- `docs/PlanillaJuego.zip`
  - Paquete de soporte del formato de planilla.

## Evidencia visual
- `docs/capturaImg/`
  - Capturas funcionales y de UX usadas para ajustes.

## Regla de mantenimiento
1. Al iniciar sesion:
   - revisar `docs/BITACORA_AVANCES.md` y este indice.
2. Durante la sesion:
   - registrar decisiones y cambios relevantes.
3. Al cerrar sesion:
   - actualizar bitacora,
   - actualizar estado si cambia el alcance,
   - registrar commit con mensaje claro.
