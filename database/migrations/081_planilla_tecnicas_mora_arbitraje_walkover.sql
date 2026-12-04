-- Planilla y finanzas (04-dic-2026, caso Bimbo / Liga InterEmpresarial):
--  1. Tarjetas al cuerpo técnico anotadas en mesa (sin jugador): se cobran
--     como amarillas/rojas del equipo.
--  2. Pago de la multa por no presentación (mora) hecho en la planilla del
--     siguiente partido: abono de multa, ya no se anota como arbitraje.
--  3. En un walkover el equipo presente también paga arbitraje (cubre la
--     programación). Se crean los cargos que faltan en la Liga
--     InterEmpresarial; antes su pago quedaba como saldo a favor.
-- Las columnas también las asegura Partido.asegurarEsquemaPlanilla. Todo va
-- protegido por si las tablas aún no existen (ver incidente de la 075).

DO $$
BEGIN
  IF to_regclass('public.partido_planillas') IS NOT NULL THEN
    ALTER TABLE partido_planillas
      ADD COLUMN IF NOT EXISTS amarillas_tecnicas_local INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS amarillas_tecnicas_visitante INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS rojas_tecnicas_local INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS rojas_tecnicas_visitante INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS pago_mora_local NUMERIC(10,2) NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS pago_mora_visitante NUMERIC(10,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$
DECLARE
  creados INTEGER := 0;
BEGIN
  IF to_regclass('public.partido_planillas') IS NULL
     OR to_regclass('public.finanzas_movimientos') IS NULL THEN
    RETURN;
  END IF;

  -- Mismo origen_clave que genera la planilla: si luego se vuelve a guardar,
  -- la sincronización lo reemplaza sin duplicarlo.
  INSERT INTO finanzas_movimientos (
    campeonato_id, evento_id, equipo_id, partido_id,
    tipo_movimiento, concepto, descripcion, monto, estado,
    fecha_movimiento, metodo_pago, referencia, origen, origen_clave
  )
  SELECT
    p.campeonato_id,
    p.evento_id,
    CASE WHEN pp.inasistencia_equipo = 'local' THEN p.equipo_visitante_id ELSE p.equipo_local_id END,
    p.id,
    'cargo', 'arbitraje', 'Cargo arbitraje por partido', c.costo_arbitraje, 'pendiente',
    COALESCE(
      (SELECT MIN(fm.fecha_movimiento) FROM finanzas_movimientos fm
        WHERE fm.partido_id = p.id AND fm.origen = 'planilla'),
      p.fecha_partido::date,
      CURRENT_DATE
    ),
    'planilla',
    'PARTIDO-' || p.id,
    'planilla',
    'planilla:' || p.id || ':cargo:arbitraje:' ||
      CASE WHEN pp.inasistencia_equipo = 'local' THEN 'visitante' ELSE 'local' END
  FROM partido_planillas pp
  JOIN partidos p ON p.id = pp.partido_id
  JOIN campeonatos c ON c.id = p.campeonato_id
  WHERE pp.inasistencia_equipo IN ('local', 'visitante')
    AND c.nombre ILIKE 'Liga InterEmpresarial%'
    AND COALESCE(c.costo_arbitraje, 0) > 0
    -- Solo planillas ya sincronizadas con finanzas.
    AND EXISTS (SELECT 1 FROM finanzas_movimientos fm WHERE fm.partido_id = p.id AND fm.origen = 'planilla')
  ON CONFLICT (origen_clave) DO NOTHING;

  GET DIAGNOSTICS creados = ROW_COUNT;
  RAISE NOTICE '081: % cargos de arbitraje creados para equipos presentes en walkover', creados;
END $$;
