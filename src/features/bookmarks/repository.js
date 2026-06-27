import { getDb } from '../../core/db/index.js';
import { AppError } from '../../core/errors/AppError.js';

// ---------- TAGS ----------
function findOrCreateTag(name) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM tags WHERE name = ?').get(name);
  if (existing) return existing.id;
  const info = db.prepare('INSERT INTO tags (name) VALUES (?)').run(name);
  return Number(info.lastInsertRowid);
}

function setTagsFor(entityCol, entityId, tagNames) {
  const db = getDb();
  const linkTable = entityCol === 'bookmark_id' ? 'bookmark_tags' : 'folder_tags';
  db.prepare(`DELETE FROM ${linkTable} WHERE ${entityCol} = ?`).run(entityId);
  if (!tagNames || tagNames.length === 0) return;
  const insert = db.prepare(
    `INSERT OR IGNORE INTO ${linkTable} (${entityCol}, tag_id) VALUES (?, ?)`,
  );
  for (const name of tagNames) {
    const tagId = findOrCreateTag(name.trim().toLowerCase());
    insert.run(entityId, tagId);
  }
}

function getTagsFor(entityCol, entityId) {
  const joinTable = entityCol === 'bookmark_id' ? 'bookmark_tags' : 'folder_tags';
  return getDb()
    .prepare(
      `SELECT t.name FROM tags t JOIN ${joinTable} j ON j.tag_id = t.id WHERE j.${entityCol} = ? ORDER BY t.name`,
    )
    .all(entityId)
    .map((r) => r.name);
}

// ---------- FOLDERS ----------
const FOLDER_COLUMNS =
  'id, profile_id, parent_id, name, description, color, created_at, updated_at';

export const bookmarksRepository = {
  // folders
  findFoldersByParent(profileId, parentId) {
    const db = getDb();
    const rows = parentId
      ? db
          .prepare(
            `SELECT ${FOLDER_COLUMNS} FROM folders WHERE profile_id = ? AND parent_id = ? ORDER BY name`,
          )
          .all(profileId, parentId)
      : db
          .prepare(
            `SELECT ${FOLDER_COLUMNS} FROM folders WHERE profile_id = ? AND parent_id IS NULL ORDER BY name`,
          )
          .all(profileId);
    return rows.map((f) => ({ ...f, tags: getTagsFor('folder_id', f.id) }));
  },

  findAllFolders(profileId) {
    return getDb()
      .prepare(`SELECT ${FOLDER_COLUMNS} FROM folders WHERE profile_id = ? ORDER BY name`)
      .all(profileId)
      .map((f) => ({ ...f, tags: getTagsFor('folder_id', f.id) }));
  },

  findFolderById(id) {
    const folder = getDb().prepare(`SELECT ${FOLDER_COLUMNS} FROM folders WHERE id = ?`).get(id);
    return folder ? { ...folder, tags: getTagsFor('folder_id', folder.id) } : null;
  },

  createFolder({ profile_id, parent_id, name, description, color }) {
    const info = getDb()
      .prepare(
        'INSERT INTO folders (profile_id, parent_id, name, description, color) VALUES (?, ?, ?, ?, ?)',
      )
      .run(profile_id, parent_id ?? null, name, description ?? null, color ?? null);
    return this.findFolderById(Number(info.lastInsertRowid));
  },

  updateFolder(id, { name, description, color }) {
    const current = this.findFolderById(id);
    if (!current) throw AppError.notFound('Carpeta no encontrada');
    getDb()
      .prepare(
        "UPDATE folders SET name = ?, description = ?, color = ?, updated_at = datetime('now') WHERE id = ?",
      )
      .run(
        name ?? current.name,
        description === undefined ? current.description : description,
        color === undefined ? current.color : color,
        id,
      );
    return this.findFolderById(id);
  },

  deleteFolder(id) {
    getDb().prepare('DELETE FROM folders WHERE id = ?').run(id);
  },

  setFolderTags(folderId, tagNames) {
    setTagsFor('folder_id', folderId, tagNames);
  },

  // bookmarks
  findBookmarksByFolder(profileId, folderId) {
    const db = getDb();
    const rows = folderId
      ? db
          .prepare(`SELECT * FROM bookmarks WHERE profile_id = ? AND folder_id = ? ORDER BY title`)
          .all(profileId, folderId)
      : db
          .prepare(
            `SELECT * FROM bookmarks WHERE profile_id = ? AND folder_id IS NULL ORDER BY title`,
          )
          .all(profileId);
    return rows.map((b) => ({ ...b, tags: getTagsFor('bookmark_id', b.id) }));
  },

  findBookmarks(profileId, filters, { limit, offset } = {}) {
    const db = getDb();
    const { q, tag, quick, folderId } = filters || {};

    const conditions = ['b.profile_id = ?'];
    const params = [profileId];

    if (quick) conditions.push('b.is_quick = 1');
    if (folderId !== undefined) {
      if (folderId === null) conditions.push('b.folder_id IS NULL');
      else {
        conditions.push('b.folder_id = ?');
        params.push(folderId);
      }
    }
    if (tag) {
      conditions.push(
        'EXISTS (SELECT 1 FROM bookmark_tags bt JOIN tags t ON t.id = bt.tag_id WHERE bt.bookmark_id = b.id AND t.name = ?)',
      );
      params.push(tag.toLowerCase());
    }
    if (q) {
      conditions.push('(b.title LIKE ? OR b.url LIKE ? OR b.description LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    const whereSql = conditions.join(' AND ');

    const total = db
      .prepare(`SELECT COUNT(*) AS c FROM bookmarks b WHERE ${whereSql}`)
      .get(...params).c;

    let sql = `SELECT b.* FROM bookmarks b WHERE ${whereSql} ORDER BY b.title`;
    const listParams = [...params];
    if (limit !== undefined) {
      sql += ' LIMIT ? OFFSET ?';
      listParams.push(limit, offset);
    }

    const items = db
      .prepare(sql)
      .all(...listParams)
      .map((b) => ({ ...b, tags: getTagsFor('bookmark_id', b.id) }));

    return { items, total };
  },

  findFoldersByQuery(profileId, q) {
    const db = getDb();
    let sql = `SELECT ${FOLDER_COLUMNS} FROM folders WHERE profile_id = ?`;
    const params = [profileId];
    if (q) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like);
    }
    sql += ' ORDER BY name';
    return db
      .prepare(sql)
      .all(...params)
      .map((f) => ({ ...f, tags: getTagsFor('folder_id', f.id) }));
  },

  findFolderAncestors(profileId, folderId) {
    const db = getDb();
    const ancestors = [];
    let currentId = folderId;
    const seen = new Set();
    while (currentId && !seen.has(currentId)) {
      seen.add(currentId);
      const folder = db
        .prepare(`SELECT ${FOLDER_COLUMNS} FROM folders WHERE id = ? AND profile_id = ?`)
        .get(currentId, profileId);
      if (!folder) break;
      ancestors.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parent_id;
    }
    return ancestors;
  },

  findBookmarkById(id) {
    const b = getDb().prepare('SELECT * FROM bookmarks WHERE id = ?').get(id);
    return b ? { ...b, tags: getTagsFor('bookmark_id', b.id) } : null;
  },

  createBookmark({ profile_id, folder_id, title, url, description, is_quick, favicon }) {
    const info = getDb()
      .prepare(
        'INSERT INTO bookmarks (profile_id, folder_id, title, url, description, is_quick, favicon) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        profile_id,
        folder_id ?? null,
        title,
        url,
        description ?? null,
        is_quick ? 1 : 0,
        favicon ?? null,
      );
    return this.findBookmarkById(Number(info.lastInsertRowid));
  },

  updateBookmark(id, fields) {
    const current = this.findBookmarkById(id);
    if (!current) throw AppError.notFound('Marcador no encontrado');
    const next = {
      title: fields.title ?? current.title,
      url: fields.url ?? current.url,
      description: fields.description === undefined ? current.description : fields.description,
      is_quick: fields.is_quick === undefined ? current.is_quick : fields.is_quick ? 1 : 0,
      favicon: fields.favicon === undefined ? current.favicon : fields.favicon,
      folder_id: fields.folder_id === undefined ? current.folder_id : fields.folder_id,
    };
    getDb()
      .prepare(
        "UPDATE bookmarks SET title = ?, url = ?, description = ?, is_quick = ?, favicon = ?, folder_id = ?, updated_at = datetime('now') WHERE id = ?",
      )
      .run(next.title, next.url, next.description, next.is_quick, next.favicon, next.folder_id, id);
    return this.findBookmarkById(id);
  },

  deleteBookmark(id) {
    getDb().prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
  },

  setBookmarkTags(bookmarkId, tagNames) {
    setTagsFor('bookmark_id', bookmarkId, tagNames);
  },

  findQuick(profileId) {
    return getDb()
      .prepare('SELECT * FROM bookmarks WHERE profile_id = ? AND is_quick = 1 ORDER BY title')
      .all(profileId)
      .map((b) => ({ ...b, tags: getTagsFor('bookmark_id', b.id) }));
  },

  findTagSuggestions(profileId, term) {
    return getDb()
      .prepare(
        `SELECT DISTINCT t.name FROM tags t
         JOIN bookmark_tags bt ON bt.tag_id = t.id
         JOIN bookmarks b ON b.id = bt.bookmark_id
         WHERE b.profile_id = ? AND t.name LIKE ?
         ORDER BY t.name LIMIT 20`,
      )
      .all(profileId, `%${term}%`)
      .map((r) => r.name);
  },
};
