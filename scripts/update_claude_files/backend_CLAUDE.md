# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in `backend/`. It supplements the root `CLAUDE.md`, which orients across this API and the `frontend/` Angular app.

## Commands

Run all commands from inside `backend/`.

```bash
npm run dev              # dev server with auto-restart on http://localhost:3000
npm test                 # full Jest suite (must use --runInBand — see Architecture)
npm run test:watch       # watch mode
npx jest tests/tasks.test.ts              # single test file
npx jest tests/tasks.test.ts -t "name"   # single test by name substring
npm run typecheck        # tsc --noEmit
npm run lint             # eslint src tests --ext .ts
npm run build            # compile to dist/
```

## Architecture

**Split entry point:** `src/server.ts` calls `initSchema()` and binds a port. `src/app.ts` builds the Express app and exports it. Tests import `app.ts` directly via Supertest — no port is bound during tests.

**Single shared DB instance:** `src/db.ts` exports one module-level `better-sqlite3` `Database`. Path is `:memory:` when `NODE_ENV=test`, WAL-mode file (`taskflow.db`) otherwise. Because all test files share the same in-memory singleton, tests must run with `--runInBand` — parallel workers each get their own DB and break shared-state assumptions. `tests/helpers.ts` provides `resetDb()`, `seedUser()`, `seedProject()`, `seedTask()` against that singleton.

**One router per resource:** `src/routes/{users,projects,tasks}.ts`, each mounted in `app.ts`. Handlers call `better-sqlite3` directly via prepared statements — no ORM.

**Adding a resource:** create `src/routes/<name>.ts`, mount it in `app.ts`, add `tests/<name>.test.ts` and a `seed<Name>()` helper in `tests/helpers.ts`.

**Error convention:** build `new Error(message) as Error & { status: number }`, set `.status`, call `next(err)`. Never throw. `src/middleware/errorHandler.ts` converts any error to `{ error: message }` JSON (defaults to 500, logs server errors). Duplicate-email detection checks `.code === 'SQLITE_CONSTRAINT_UNIQUE'` rather than `instanceof` — under Jest's `--runInBand` shared process, `better-sqlite3`'s `SqliteError` can come from a different module realm, making `instanceof` unreliable.

**Schema relationships:**
- `users` 1—N `projects` via `owner_id` (CASCADE delete)
- `projects` 1—N `tasks` via `project_id` (CASCADE delete)
- `users` 0—N `tasks` via nullable `assignee_id` (SET NULL on user delete)
- `tasks.status` constrained to `'todo' | 'in_progress' | 'done'` by both a DB `CHECK` and route-level validation

**Schema migrations:** `CREATE TABLE IF NOT EXISTS` only runs on a fresh database. Any new column added to an existing table must also have a corresponding `ALTER TABLE ADD COLUMN` migration inside `initSchema()`, guarded by a `PRAGMA table_info` check. See the `priority`/`due_date` block at the bottom of `initSchema()` in `src/db.ts` for the exact pattern. Without this, existing `taskflow.db` files silently miss the new column and all inserts fail at runtime.

**No `.env` file.** Only `PORT` (defaults to 3000) and `NODE_ENV` are read.
