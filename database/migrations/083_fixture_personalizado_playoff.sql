ALTER TABLE partidos_eliminatoria
  ADD COLUMN IF NOT EXISTS numero_visible INTEGER;

ALTER TABLE evento_playoff_config
  ADD COLUMN IF NOT EXISTS fixture_personalizado JSONB;
