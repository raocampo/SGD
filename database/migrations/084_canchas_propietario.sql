-- Las canchas legacy sin dueño quedan reservadas al administrador.
CREATE TABLE IF NOT EXISTS canchas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  ubicacion TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE canchas ADD COLUMN IF NOT EXISTS creador_usuario_id INTEGER REFERENCES usuarios(id);
CREATE INDEX IF NOT EXISTS idx_canchas_creador ON canchas(creador_usuario_id);
