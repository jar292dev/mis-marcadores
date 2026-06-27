import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb } from './index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = join(__dirname, '..', '..', '..', 'db', 'migrations');

function listMigrationFiles() {
  try {
    return readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();
  } catch {
    return [];
  }
}

export function runMigrations() {
  const db = initDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL UNIQUE,
      applied_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    db
      .prepare('SELECT name FROM schema_migrations')
      .all()
      .map((r) => r.name),
  );
  const files = listMigrationFiles();
  const pending = files.filter((f) => !applied.has(f));

  if (pending.length === 0) {
    console.warn('[migrate] Sin migraciones pendientes.');
    return 0;
  }

  const insertApplied = db.prepare('INSERT INTO schema_migrations (name) VALUES (?)');
  const migrate = db.transaction((file, sql) => {
    db.exec(sql);
    insertApplied.run(file);
  });

  for (const file of pending) {
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
    migrate(file, sql);
    console.warn(`[migrate] Aplicada: ${file}`);
  }

  return pending.length;
}

const isDirectCall = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectCall) {
  const count = runMigrations();
  const { closeDb } = await import('./index.js');
  closeDb();
  console.warn(`[migrate] Total aplicadas: ${count}`);
}
