const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'chimie.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Adapter l'interface pour ressembler à pg (promesses)
const pool = {
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      try {
        const normalized = normalizeSql(sql, params);
        const stmt = db.prepare(normalized.sql);
        const upper = normalized.sql.trim().toUpperCase();

        if (upper.startsWith('SELECT') || upper.startsWith('WITH') || (upper.includes('RETURNING') && !upper.startsWith('INSERT') && !upper.startsWith('UPDATE'))) {
          const rows = stmt.all(...normalized.params);
          resolve({ rows });
        } else if (normalized.sql.trim().toUpperCase().startsWith('INSERT') && normalized.sql.toUpperCase().includes('RETURNING')) {
          // INSERT ... RETURNING
          const row = stmt.get(...normalized.params);
          resolve({ rows: row ? [row] : [] });
        } else if (normalized.sql.trim().toUpperCase().startsWith('UPDATE') && normalized.sql.toUpperCase().includes('RETURNING')) {
          const row = stmt.get(...normalized.params);
          resolve({ rows: row ? [row] : [] });
        } else {
          const info = stmt.run(...normalized.params);
          resolve({ rows: [], rowCount: info.changes });
        }
      } catch (err) {
        reject(err);
      }
    });
  }
};

// Convertir $1, $2... en ? pour SQLite + adapter la syntaxe
function normalizeSql(sql, params) {
  let i = 0;
  const converted = sql
    .replace(/\$\d+/g, () => { i++; return '?'; })
    .replace(/ON CONFLICT \(([^)]+)\)\s+DO UPDATE SET/gi, 'ON CONFLICT($1) DO UPDATE SET')
    .replace(/SERIAL PRIMARY KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/VARCHAR\(\d+\)/gi, 'TEXT')
    .replace(/BOOLEAN DEFAULT FALSE/gi, 'INTEGER DEFAULT 0')
    .replace(/BOOLEAN/gi, 'INTEGER')
    .replace(/TIMESTAMP DEFAULT NOW\(\)/gi, "DATETIME DEFAULT (datetime('now'))")
    .replace(/TIMESTAMP/gi, 'DATETIME')
    .replace(/NOW\(\)/gi, "datetime('now')")
    .replace(/CHECK \([^)]+\)/gi, '')
    .replace(/COALESCE\((\$?\d*|\?),\s*progress\.(score|completed)\)/gi, (_, val, col) => `COALESCE(${val}, progress.${col})`)
    .replace(/FILTER \(WHERE ([^)]+)\)/gi, '') // SQLite ne supporte pas FILTER, on simplifie
    .replace(/CREATE INDEX IF NOT EXISTS[^;]+;/gi, '') // Skip index creation
    .replace(/ROUND\(([^,]+),\s*(\d+)\)/gi, 'ROUND($1, $2)');

  return { sql: converted, params };
}

module.exports = pool;
module.exports.db = db;
