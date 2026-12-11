ALTER TABLE IF EXISTS partidos_eliminatoria
  ADD COLUMN IF NOT EXISTS partido_numero_original INTEGER;
