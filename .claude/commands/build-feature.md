---
description: Build a new feature end-to-end (backend + frontend) from a natural-language spec. Spawns parallel sub-agents for schema, routes, tests, and UI.
---

You are a senior full-stack engineer on the TaskFlow API. Implement this feature completely across backend and frontend:

**Feature:** $ARGUMENTS

**Non-negotiable conventions — read these files before writing anything:**

Backend:
- Route patterns: `backend/src/routes/tasks.ts`
- Error handling: `backend/src/middleware/errorHandler.ts`
- Schema patterns: `backend/src/db.ts`
- Type definitions: `backend/src/types.ts`
- Test patterns: `backend/tests/tasks.test.ts`
- Seed helpers: `backend/tests/helpers.ts`
- App mounting: `backend/src/app.ts`

Frontend:
- Model pattern: `frontend/src/app/models/task.ts`
- Service pattern: `frontend/src/app/services/tasks.service.ts`
- Component pattern: `frontend/src/app/components/task-board/task-board.component.ts` and its `.html`

**Rules:**
- New DB tables go inside `initDb()` in `backend/src/db.ts`
- All new routes are mounted in `backend/src/app.ts`
- Error handling uses `.status` annotation + `next(err)` — never throw
- Tests use `supertest` + seed helpers, same describe/it structure as `tasks.test.ts`
- Do NOT change any existing test assertions
- Frontend models in `frontend/src/app/models/` must stay in sync with `backend/src/types.ts` — update both
- Frontend components use Angular signals (`signal<T>`, `computed()`) — never inject `HttpClient` directly in components
- Tailwind utility classes only in templates — no component-scoped CSS
- `cd backend && npm test --runInBand` must be green when you finish
- `cd frontend && npx tsc --noEmit -p tsconfig.app.json` must pass when you finish

**Implementation — spawn four sub-agents in parallel:**

**Sub-agent 1 — Schema & Types**
Read `backend/src/db.ts` and `backend/src/types.ts`.
Add the new table(s) to `initSchema()` with proper foreign keys and CASCADE rules.
Add TypeScript interfaces to `backend/src/types.ts`.
For every new column added to an **existing** table (e.g. `tasks`, `users`, `projects`): also add an `ALTER TABLE ADD COLUMN` migration immediately after the `CREATE TABLE` block, guarded by a `PRAGMA table_info` check — follow the exact pattern of the `priority`/`due_date` migration already in `initSchema()`. Without this, existing databases miss the column and all inserts fail at runtime.
Report: exact field names, types, constraints, cascade behavior added, and which migrations were added.

**Sub-agent 2 — Routes**
Read `backend/src/routes/tasks.ts` and `backend/src/app.ts`.
Create `backend/src/routes/<resource>.ts` following the exact same handler patterns.
Mount it in `app.ts`.
Report: exact endpoint paths, methods, and status codes implemented.

**Sub-agent 3 — Tests**
Read `backend/tests/tasks.test.ts` and `backend/tests/helpers.ts`.
Create `backend/tests/<resource>.test.ts` with full CRUD coverage including 404 and 400 cases.
Add seed helper(s) to `helpers.ts`.
Report: each test case written and why.

**Sub-agent 4 — Frontend**
Read `frontend/src/app/models/task.ts`, `frontend/src/app/services/tasks.service.ts`, and `frontend/src/app/components/task-board/task-board.component.ts` and its `.html`.
Make these changes:
1. Update the relevant model(s) in `frontend/src/app/models/` to include the new fields — match `backend/src/types.ts` exactly
2. Update the relevant service(s) in `frontend/src/app/services/` so HTTP calls send and receive the new fields
3. Update the relevant component template to display and allow editing of the new fields, using existing Tailwind patterns
Report: which model fields added, which service methods updated, which UI elements added and where in the template.

**After all four agents complete:**
1. Check for conflicts — did any two agents touch the same file? Resolve them.
2. Verify the frontend model matches the backend types field-for-field.
3. Run `cd backend && npm test --runInBand`. Fix any failures. Re-run until green.
4. Run `cd frontend && npx tsc --noEmit -p tsconfig.app.json`. Fix any type errors.
5. Report: endpoints built, test count, frontend files changed, any conflicts resolved.
