Add task priority, due dates, and tags to the TaskFlow API.

**Priority**
- Add a `priority` column to the `tasks` table: enum `'low' | 'medium' | 'high'`, default `'medium'`, NOT NULL
- Validate on POST and PATCH — reject invalid values with 400
- Include in all task responses

**Due dates**
- Add a `due_date` column to the `tasks` table: ISO 8601 date string (TEXT), nullable
- Accept on POST and PATCH; no format validation beyond what SQLite stores
- A task is "overdue" when `due_date < date('now')` and `status != 'done'`

**Tags**
- Add a `tags` table: `id`, `name` (TEXT UNIQUE NOT NULL)
- Add a `task_tags` join table: `task_id` (CASCADE delete), `tag_id` (CASCADE delete)
- Tags are passed as a string array on POST/PATCH: `{ "tags": ["frontend", "urgent"] }`
- Auto-create tags that don't exist; silently ignore duplicates
- All task responses include a `tags` string array (empty array if none)

**Composable GET /tasks filters**
Support any combination of these query params:
- `?priority=high` — exact match
- `?overdue=true` — due_date < today AND status != 'done'
- `?due_before=2026-08-01` — due_date is set and before the given date
- `?tag=frontend` — tasks that have this tag

All filters are additive (AND). No filter = return all tasks (existing behavior unchanged).

**Constraints**
- All existing tests must still pass
- New tables go in `initDb()` in `backend/src/db.ts`
- Follow the exact error handling pattern in `backend/src/routes/tasks.ts`
- Write tests covering: priority validation (400), overdue filter, tag creation + retrieval, each filter param individually and two composed together
