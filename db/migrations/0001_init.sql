-- Migración inicial: schema completo de mis-marcadores
-- Tablas: profiles, folders, bookmarks, tags, bookmark_tags, folder_tags, notes

CREATE TABLE IF NOT EXISTS profiles (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS folders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id  INTEGER NOT NULL,
  parent_id   INTEGER NULL,
  name        TEXT    NOT NULL,
  description TEXT    NULL,
  color       TEXT    NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (profile_id, parent_id, name),
  FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id)  REFERENCES folders (id)  ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_folders_profile  ON folders (profile_id);
CREATE INDEX IF NOT EXISTS idx_folders_parent   ON folders (parent_id);

CREATE TABLE IF NOT EXISTS bookmarks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id  INTEGER NOT NULL,
  folder_id   INTEGER NULL,
  title       TEXT    NOT NULL,
  url         TEXT    NOT NULL,
  description TEXT    NULL,
  is_quick    INTEGER NOT NULL DEFAULT 0,
  favicon     TEXT    NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE,
  FOREIGN KEY (folder_id)  REFERENCES folders (id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_bookmarks_profile ON bookmarks (profile_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_folder  ON bookmarks (folder_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_quick    ON bookmarks (profile_id, is_quick);

CREATE TABLE IF NOT EXISTS tags (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT    NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS idx_tags_name ON tags (name);

CREATE TABLE IF NOT EXISTS bookmark_tags (
  bookmark_id INTEGER NOT NULL,
  tag_id      INTEGER NOT NULL,
  PRIMARY KEY (bookmark_id, tag_id),
  FOREIGN KEY (bookmark_id) REFERENCES bookmarks (id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)      REFERENCES tags (id)       ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS folder_tags (
  folder_id INTEGER NOT NULL,
  tag_id    INTEGER NOT NULL,
  PRIMARY KEY (folder_id, tag_id),
  FOREIGN KEY (folder_id) REFERENCES folders (id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)    REFERENCES tags (id)    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL,
  title      TEXT    NOT NULL,
  body       TEXT    NOT NULL DEFAULT '',
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_notes_profile ON notes (profile_id);

CREATE TABLE IF NOT EXISTS schema_migrations (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL UNIQUE,
  applied_at TEXT    NOT NULL DEFAULT (datetime('now'))
);