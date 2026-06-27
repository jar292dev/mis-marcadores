import { getDb } from '../../core/db/index.js';

const row = (p) => p;

export const profilesRepository = {
  findAll() {
    return getDb()
      .prepare(
        'SELECT id, name, password_hash IS NOT NULL AS protected, created_at, updated_at FROM profiles ORDER BY name',
      )
      .all()
      .map(row);
  },

  findById(id) {
    return (
      getDb()
        .prepare(
          'SELECT id, name, password_hash, password_hash IS NOT NULL AS protected, created_at, updated_at FROM profiles WHERE id = ?',
        )
        .get(id) || null
    );
  },

  findByName(name) {
    return (
      getDb().prepare('SELECT id, name, password_hash FROM profiles WHERE name = ?').get(name) ||
      null
    );
  },

  create({ name, passwordHash }) {
    const info = getDb()
      .prepare('INSERT INTO profiles (name, password_hash) VALUES (?, ?)')
      .run(name, passwordHash ?? null);
    return this.findById(info.lastInsertRowid);
  },

  updateName(id, name) {
    getDb()
      .prepare("UPDATE profiles SET name = ?, updated_at = datetime('now') WHERE id = ?")
      .run(name, id);
    return this.findById(id);
  },

  updatePassword(id, passwordHash) {
    getDb()
      .prepare("UPDATE profiles SET password_hash = ?, updated_at = datetime('now') WHERE id = ?")
      .run(passwordHash, id);
    return this.findById(id);
  },

  clearPassword(id) {
    getDb()
      .prepare(
        "UPDATE profiles SET password_hash = NULL, updated_at = datetime('now') WHERE id = ?",
      )
      .run(id);
    return this.findById(id);
  },

  remove(id) {
    getDb().prepare('DELETE FROM profiles WHERE id = ?').run(id);
  },

  getPasswordHash(id) {
    const r = getDb().prepare('SELECT password_hash FROM profiles WHERE id = ?').get(id);
    return r ? r.password_hash : null;
  },
};
