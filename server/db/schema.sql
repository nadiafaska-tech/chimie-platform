-- Plateforme Pédagogique de Chimie — Schéma PostgreSQL

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS progress (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
  resource_type VARCHAR(20) NOT NULL CHECK (resource_type IN ('cours', 'exercice', 'examen', 'qcm')),
  resource_id   VARCHAR(100) NOT NULL,
  score         INTEGER,
  completed     BOOLEAN DEFAULT FALSE,
  visited_at    TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, resource_type, resource_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
  resource_type VARCHAR(20) NOT NULL,
  resource_id   VARCHAR(100) NOT NULL,
  content       TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_resource ON progress(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_comments_resource ON comments(resource_type, resource_id);
