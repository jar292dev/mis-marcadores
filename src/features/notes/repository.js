import { getDb } from '../../core/db/index.js';
import { AppError } from '../../core/errors/AppError.js';

const COLUMNS = 'id, profile_id, title, body, created_at, updated_at';

export const notesRepository = {
  findByProfile(profileId, q) {
    const db = getDb();
    let sql = `SELECT ${COLUMNS} FROM notes WHERE profile_id = ?`;
    const params = [profileId];
    if (q) {
      sql += ' AND (title LIKE ? OR body LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like);
    }
    sql += ' ORDER BY datetime(updated_at) DESC';
    return db.prepare(sql).all(...params);
  },

  findById(id) {
    return getDb().prepare(`SELECT ${COLUMNS} FROM notes WHERE id = ?`).get(id) || null;
  },

  create({ profile_id, title, body }) {
    const info = getDb()
      .prepare('INSERT INTO notes (profile_id, title, body) VALUES (?, ?, ?)')
      .run(profile_id, title, body ?? '');
    return this.findById(Number(info.lastInsertRowid));
  },

  update(id, { title, body }) {
    const current = this.findById(id);
    if (!current) throw AppError.notFound('Nota no encontrada');
    getDb()
      .prepare("UPDATE notes SET title = ?, body = ?, updated_at = datetime('now') WHERE id = ?")
      .run(title ?? current.title, body === undefined ? current.body : body, id);
    return this.findById(id);
  },

  remove(id) {
    getDb().prepare('DELETE FROM notes WHERE id = ?').run(id);
  },
};
