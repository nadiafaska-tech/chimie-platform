const { db } = require('./pool');

function initDB() {
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        name          TEXT NOT NULL,
        email         TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role          TEXT DEFAULT 'student',
        created_at    DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS progress (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
        resource_type TEXT NOT NULL,
        resource_id   TEXT NOT NULL,
        score         INTEGER,
        completed     INTEGER DEFAULT 0,
        visited_at    DATETIME DEFAULT (datetime('now')),
        UNIQUE (user_id, resource_type, resource_id)
      );

      CREATE TABLE IF NOT EXISTS comments (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
        resource_type TEXT NOT NULL,
        resource_id   TEXT NOT NULL,
        content       TEXT NOT NULL,
        created_at    DATETIME DEFAULT (datetime('now'))
      );
    `);
    console.log('✅ Base de données SQLite initialisée');
    return Promise.resolve();
  } catch (err) {
    console.error('❌ Erreur initialisation DB:', err.message);
    return Promise.reject(err);
  }
}

module.exports = initDB;
