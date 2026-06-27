import { createApp } from './app.js';
import { initDb, closeDb } from './core/db/index.js';
import { runMigrations } from './core/db/migrate.js';
import { env } from './core/config/env.js';

function shutdown(server) {
  console.warn('\n[server] Cerrando...');
  server.close(() => closeDb());
  setTimeout(() => process.exit(0), 2000).unref();
}

async function main() {
  const db = initDb();
  runMigrations();
  const app = createApp();

  return new Promise((resolve, reject) => {
    const server = app.listen(env.port, () => {
      console.warn(`[server] mis-marcadores escuchando en http://localhost:${env.port}`);
      console.warn(`[server] DB: ${env.dbPath}`);
      resolve(server);
    });
    server.on('error', reject);

    process.on('SIGINT', () => shutdown(server));
    process.on('SIGTERM', () => shutdown(server));

    void db;
  });
}

main().catch((err) => {
  console.error('[server] Fatal:', err);
  closeDb();
  process.exit(1);
});
