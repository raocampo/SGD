# Guia Operativa para Cliente - LT&C

Ultima actualizacion: 2026-12-12

## Objetivo
Entregar una guia practica para operar LT&C (Loja Torneos & Competencias) en un campeonato real, sin depender del equipo tecnico.

## Perfiles y alcance
- `administrador`: configura todo el sistema, usuarios, CMS institucional y operacion deportiva completa.
- `operador`: administra solo portal publico (noticias, galeria, contenido y contacto).
- `organizador`: administra solo sus campeonatos/categorias/equipos/jugadores/sorteo/partidos/planilla/tablas/finanzas.
  - Una organizacion puede tener varios accesos de organizador (ver "Accesos adicionales de una organizacion").
- `tecnico` y `dirigente`: gestion limitada de su equipo y consulta de informacion autorizada.
- `jugador`: consulta de informacion de su equipo en modo solo lectura.

## Flujo operativo recomendado (inicio de torneo)
1. Crear campeonato:
   - definir fechas, costos, reglamento operativo y configuracion de cedula/documentos.
2. Crear categorias:
   - una categoria por division/modalidad.
3. Registrar equipos:
   - cargar datos de contacto y logo.
4. Registrar jugadores:
   - manual o importacion masiva.
5. Generar sorteo y grupos:
   - aleatorio, manual o cabezas de serie.
6. Generar fixture:
   - por categoria con jornadas.
7. Ejecutar planilla en cada partido:
   - resultado, goles, tarjetas, observaciones y pagos.
8. Revisar tablas y reportes:
   - posiciones, goleadores, tarjetas, fair play.
9. Revisar financiero:
   - movimientos, estado de cuenta y morosidad por equipo.

## Armar y programar las eliminatorias

1. Abre **Playoff**, selecciona el campeonato y la categoría y entra a **Configuración de llave**.
2. Si el torneo comienza por eliminación, selecciona **Directo por equipos inscritos**. Si el playoff sigue a una fase de grupos, selecciona **Desde fase de grupos**, indica cuántos clasifican y elige **Cruces entre grupos** o **Tabla única**, según el reglamento. Cierra las planillas pendientes y revisa los clasificados en **Clasificación manual** cuando el playoff se basa en resultados previos.
3. Elige la plantilla. **Estándar automático** aplica los cruces del sistema. **Balanceada** busca evitar reencuentros tempranos entre equipos de un mismo grupo. **Manual asistida** te deja ordenar los puestos P1, P2 y siguientes en la clasificación desde grupos. **Mejores perdedores** empieza con 24 equipos, juega 12 cruces y completa los octavos con 12 ganadores y 4 mejores perdedores. Activa **Tercer y cuarto puesto** si corresponde.
4. Guarda la configuración. Pulsa **Cargar llave** para revisar una llave existente o **Generar / Regenerar llave** para crearla. Revisa los cruces antes de asignar horarios.
5. En **Playoff / Llave**, usa **Programar** en un cruce para fijar fecha, hora y cancha. Para varios cruces, elige **Auto-programar fechas**, selecciona la ronda y completa la fecha inicial, las horas de inicio y cierre, la duración y la cancha.
6. La programación automática toma los cruces con ambos equipos confirmados y conserva los horarios completos, a menos que marques **Sobrescribir partidos ya programados**. Cuando el siguiente partido no cabe, continúa al día calendario siguiente. Usa **Programar** para reservar manualmente un horario de una ronda con equipos por definir.
7. Verifica los horarios en **Jornada del playoff** o **Abrir en partidos**. El cálculo usa la duración indicada para detectar horarios ocupados por cruces de la misma llave en la cancha elegida. Comprueba la disponibilidad de la cancha frente a otros torneos, categorías y jornadas antes de publicar.
8. Registra los resultados en **Planilla**, con penales cuando corresponda. Revisa qué equipos avanzaron y repite la programación en la siguiente ronda.

### Corregir P1…Pn en una llave generada

En **Playoff / Llave**, abre **Editar número** en la tarjeta y escribe un número libre en esa ronda. Se actualizan la etiqueta y las referencias visibles como «Ganador de P9». Se conservan la posición del partido en la llave, los equipos, el horario, la planilla y el cupo al que avanza su ganador. El número general del campeonato se conserva.

### Diseñar un fixture personalizado

1. En **Configuración de llave**, elige **Desde fase de grupos**, **Cruces entre grupos** y **Fixture personalizado**.
2. Selecciona 2, 4, 8, 16, 24 o 32 equipos y pulsa **Preparar rondas**. Si quieres partir de la distribución del fixture de Interempresarial, pulsa **Cargar base Interempresarial** y verifica que existan seis clasificados en cada grupo A–D.
3. En la primera ronda define el número, el local y el visitante de cada partido con cupos como 1A o 6D. En las siguientes rondas elige las fuentes de cada lado. Por ejemplo, para un partido de octavos puedes elegir al ganador del P3 como local y al ganador del P5 como visitante. Para 24 equipos, ubica también MP1 a MP4 en octavos.
4. Activa **Tercer y cuarto puesto** para elegir dónde van los perdedores de semifinales. Dentro de una ronda, cada número y fuente debe usarse una sola vez.
5. Pulsa **Guardar fixture** para cargar la proyección. Revisa el recorrido en **Plantilla para publicar** antes de pulsar **Generar / Regenerar llave**. Configura el mapa antes de generar la llave de la categoría.

### Fixture de la Liga Interempresarial

En la categoría del torneo, abre **Configuración de llave**. Si la configuración ya está guardada con seis clasificados y cruces entre grupos, puedes cambiar la plantilla en **Categorías → Editar categoría** para conservar las selecciones manuales y las reclasificaciones. Si necesitas desbloquear los demás campos, **Reiniciar configuración** también limpia esas selecciones y reclasificaciones.

Selecciona **Desde fase de grupos**, **6 por grupo**, **Cruces entre grupos** e **Interempresarial (24 equipos, fixture oficial)**. Marca **Sí** en **Tercer y cuarto puesto**. Guarda y pulsa **Cargar llave** para comparar la proyección con el fixture. Luego pulsa **Generar / Regenerar llave** y programa los partidos desde **Playoff / Llave**.

| Partido de doceavos | Cruce | Partido de doceavos | Cruce |
| --- | --- | --- | --- |
| P1 | 1A vs 6D | P2 | 1B vs 6C |
| P3 | 3C vs 4B | P4 | 3D vs 4A |
| P5 | 2B vs 5C | P6 | 2A vs 5D |
| P7 | 2D vs 5A | P8 | 2C vs 5B |
| P9 | 3A vs 4D | P10 | 3B vs 4C |
| P11 | 1C vs 6B | P12 | 1D vs 6A |

**GP** indica al ganador del partido de la ronda anterior. Los cuatro mejores perdedores se asignan una vez resueltos los doceavos. **MP1** es el mejor ubicado entre esos perdedores según el ranking deportivo de la clasificación.

| Ronda | Fuentes en orden de número de partido |
| --- | --- |
| Octavos | P1 GP1 vs MP1 · P2 GP2 vs MP2 · P3 GP3 vs GP5 · P4 GP4 vs GP6 · P5 GP7 vs GP9 · P6 GP8 vs GP10 · P7 GP11 vs MP3 · P8 GP12 vs MP4 |
| Cuartos | P1 GP1 vs GP3 · P2 GP2 vs GP4 · P3 GP5 vs GP7 · P4 GP6 vs GP8 |
| Semifinales | P1 GP1 vs GP3 · P2 GP2 vs GP4 |
| Final | GP1 vs GP2 |
| Tercer y cuarto puesto | PP1 vs PP2, los perdedores de las semifinales |

La plantilla se aplica al crear la llave. Para revisar una corrección del número visible en una llave generada, consulta **Playoff / Llave** y abre **Plantilla para publicar**. En **Jornada del playoff** se muestran los horarios asociados a cada cruce.

## Operacion diaria en competencia
1. Antes de la jornada:
   - verificar partidos y canchas en `Partidos`.
   - imprimir o preparar planillas en `Planillaje`.
2. Durante la jornada:
   - registrar planilla por partido.
   - validar firmas y observaciones.
3. Despues de jornada:
   - revisar tablas actualizadas.
   - revisar sanciones y estados financieros.

## Modulo de pases de jugadores
- Registrar pase en `pases.html` (admin/organizador).
- Estados operativos:
  - `pendiente`, `pagado`, `aprobado`, `anulado`.
- Al aprobar/pagar:
  - puede transferir jugador al equipo destino.
  - se registra salida contable automatica (cargo/abono).
- Historial disponible:
  - por jugador (resumen + detalle).
  - por equipo (entradas/salidas + detalle).

## Accesos adicionales de una organizacion (co-organizador)
Cuando otra persona de la misma organizacion necesita entrar con sus propias credenciales (por ejemplo, socios que no comparten la contraseña):
1. Iniciar sesion como `administrador` y abrir `Usuarios`.
2. Completar nombre, correo o usuario y una contraseña temporal.
3. En `Rol` elegir `Organizador`.
4. En `Organizacion del organizador` elegir `<organizacion> — acceso adicional` (no `Nueva organizacion`).
   - Se ocultan nombre de organizacion, plan, contacto y logo: se toman del organizador principal.
5. `Crear usuario`. Al primer ingreso el sistema obliga a cambiar la contraseña.

Que comparte y que no:
- Comparte con el organizador principal: campeonatos, categorias, equipos, jugadores, partidos, planillas, finanzas, Mi Landing y plan.
- Es propio de cada cuenta: usuario, correo, contraseña y estado (activo/inactivo).
- Desactivar o eliminar al organizador principal no desactiva el acceso adicional, y viceversa. Si se elimina al principal, el acceso queda desvinculado y sin campeonatos.
- Para quitarle el acceso a la organizacion: editarlo y ponerlo `Inactivo`, o elegir `Nueva organizacion` para desvincularlo.
- No se puede vincular una cuenta que ya tenga campeonatos propios ni encadenar accesos (siempre se elige al organizador principal).
- En el listado de usuarios aparece dentro de la tarjeta de su organizacion, en `Accesos adicionales de la organizacion`.
- En la auditoria, las acciones de cada acceso quedan a nombre de la persona que las hizo; el detalle indica la organizacion (`organizacion_titular_id`).

## Transmisiones en vivo (OBS / Prism Live)
1. Transmitir con camaras (OBS en PC) o con el celular (Prism Live) hacia YouTube, Facebook y TikTok al mismo tiempo.
2. En `Partidos`, boton de transmision del partido: `Agregar plataforma` por cada directo y pegar su enlace. El portal muestra un boton por plataforma.
3. En `Transmisiones` abrir el `Panel de Director` del partido y copiar la URL del overlay. En OBS agregarla como `Browser Source` del tamano del lienzo (1920 x 1080).
4. Durante el partido, desde el Panel de Director:
   - actualizar marcador y periodo con `Enviar ahora`;
   - los auspiciantes activos del campeonato rotan en una esquina (se administran en `Auspiciantes`, con su logo);
   - en el descanso elegir el periodo `Entretiempo`: se muestra la pantalla de entretiempo con el marcador y los auspiciantes; al elegir `2T` se quita.

## Portal publico y CMS institucional
- Contenido gestionado por `administrador` u `operador`:
  - noticias/blog,
  - galeria,
  - contenido institucional,
  - mensajes de contacto.
- El organizador no administra este dominio.

## Checklist de cierre semanal
- Planillas de todos los partidos registradas.
- Tablas publicadas y validadas.
- Sanciones revisadas.
- Movimientos financieros conciliados.
- Noticias/galeria/contacto actualizados en portal publico.
- Backup de base de datos generado.

## Checklist de cierre de campeonato
- Estado de cuenta final por equipo.
- Reportes finales deportivos y financieros.
- Publicacion de cierre en portal publico.
- Export de respaldo (BD + archivos de uploads).

## Buenas practicas de operacion
- No editar datos historicos sin respaldo previo.
- Ejecutar backup antes de cambios estructurales.
- Mantener usuarios por rol y no compartir credenciales.
- Registrar observaciones claras en planilla y movimientos.
- Validar datos clave (fechas, categorias, equipos) antes de publicar.

## Escalamiento de soporte
Cuando reportar al equipo tecnico:
- errores 500/401/403 no esperados,
- inconsistencias entre planilla y tablas,
- inconsistencias entre planilla y finanzas,
- caida de endpoints publicos o mobile,
- fallos de carga de archivos y exportaciones.

## Documentos complementarios
- `docs/GUIA_PRESENTACION_SISTEMA_LT_C.md`
- `docs/GUIA_DESPLIEGUE_CMS_PORTAL_PUBLICO.md`
- `docs/GUIA_ACTUALIZAR_CONTENIDO_WEB.md` — cómo subir imágenes/texto de la página (qué es autogestionable y qué requiere al equipo técnico)
- `docs/BITACORA_AVANCES.md`
- `docs/ESTADO_IMPLEMENTACION_SGD.md`
