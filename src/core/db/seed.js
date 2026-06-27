import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { initDb, closeDb } from './index.js';
import { runMigrations } from './migrate.js';

export function runSeed() {
  const db = initDb();
  runMigrations();

  const existing = db.prepare('SELECT COUNT(*) AS c FROM profiles').get();
  if (existing.c > 0) {
    console.warn('[seed] Ya existen perfiles. Abortando seed.');
    return;
  }

  const hash = bcrypt.hashSync('admin', 10);
  db.prepare(`INSERT INTO profiles (name, password_hash) VALUES (?, ?)`).run('Personal', hash);

  console.warn('[seed] Creado perfil "Personal" (clave: admin).');
}

const isDirectCall = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectCall) {
  runSeed();
  closeDb();
  console.warn('[seed] OK');
}
