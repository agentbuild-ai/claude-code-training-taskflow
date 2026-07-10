import Database from 'better-sqlite3'
import path from 'path'

// ─────────────────────────────────────────────────────────────────────────────
// Database connection
// Uses an in-memory DB during tests, file-based DB otherwise.
// ─────────────────────────────────────────────────────────────────────────────

const DB_PATH = process.env.NODE_ENV === 'test'
  ? ':memory:'
  : path.join(__dirname, '..', 'taskflow.db')

const db = new Database(DB_PATH)

// Enable WAL mode for better concurrent read performance (skipped for in-memory)
if (DB_PATH !== ':memory:') {
  db.pragma('journal_mode = WAL')
}

// ─────────────────────────────────────────────────────────────────────────────
// Schema
// ─────────────────────────────────────────────────────────────────────────────

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL UNIQUE,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      owner_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      description TEXT,
      status      TEXT    NOT NULL DEFAULT 'todo'
                          CHECK(status IN ('todo','in_progress','done')),
      project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `)

  // ── Migration pattern for columns added to existing tables ────────────────
  // CREATE TABLE IF NOT EXISTS is a no-op on an existing DB, so new columns
  // require a separate ALTER TABLE. Guard with PRAGMA table_info so the
  // migration is idempotent and won't fail on a fresh install.
  //
  // Example — adding priority and due_date to tasks:
  //
  //   const taskCols = (db.prepare('PRAGMA table_info(tasks)').all() as { name: string }[]).map(c => c.name)
  //   if (!taskCols.includes('priority')) {
  //     db.exec(`ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'
  //                                CHECK(priority IN ('low','medium','high'))`)
  //   }
  //   if (!taskCols.includes('due_date')) {
  //     db.exec(`ALTER TABLE tasks ADD COLUMN due_date TEXT`)
  //   }
}

export default db
