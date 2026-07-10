---
description: Start the backend (port 3000) and frontend (port 4200) dev servers, skipping any that are already running.
---

Start the TaskFlow dev servers.

**Step 1 — Check what's already running**

Run these two checks in parallel:
- `curl -s http://localhost:3000/users` — if it responds, backend is already up
- `curl -s http://localhost:4200` — if it responds, frontend is already up

**Step 2 — Start only what's not running**

For each server that did NOT respond in Step 1:

- **Backend:** run `cd /path/to/repo/backend && npm run dev > /tmp/backend.log 2>&1 &` (replace `/path/to/repo` with the actual repo root)
- **Frontend:** run `cd /path/to/repo/frontend && npx ng serve > /tmp/frontend.log 2>&1 &` (replace `/path/to/repo` with the actual repo root)

Use the absolute path to the repo root. Do not use `cd` chains — resolve the path from the working directory.

**Step 3 — Wait and verify**

After starting any new server, wait 5 seconds, then re-run the curl checks from Step 1.

- If backend responds: report ✓ Backend up on http://localhost:3000
- If backend still not responding: report the last 20 lines of /tmp/backend.log
- If frontend responds: report ✓ Frontend up on http://localhost:4200
- If frontend still not responding: report the last 20 lines of /tmp/frontend.log

Frontend compilation takes ~30 seconds on first start — if it's not up yet, say so and give the command to tail the log rather than waiting inline.

**Step 4 — Report**

State clearly:
- Which servers were already running (skipped)
- Which servers were just started
- Any errors from the logs
