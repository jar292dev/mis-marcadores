import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

let db = null;

/**
 * Inicializa el singleton de la conexión SQLite. Idempotente.
 * @param {string} [dbPath] path override (usado por tests)
 * @returns {import('better-sqlite3').Database}
 */
export function initDb(dbPath = env.dbPath) {
  if (db) return db;

  try {
    mkdirSync(dirname(dbPath), { recursive: true });
  } catch {
    /* el directorio puede existir ya */
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

/**
 * Devuelve la instancia activa. Lanza si no se inicializó.
 * @returns {import('better-sqlite3').Database}
 */
export function getDb() {
  if (!db) {
    throw AppError.internal('La base de datos no está inicializada. Llama initDb() primero.');
  }
  return db;
}

/**
 * Cierra la conexión activa (para shutdown y tests).
 */
export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
