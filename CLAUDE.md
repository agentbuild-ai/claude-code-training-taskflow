# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

TaskFlow is a task management demo split into two independent apps:

- **`backend/`** — Express + TypeScript + SQLite REST API managing users, projects, and tasks. See `backend/CLAUDE.md` for architecture details and commands.
- **`frontend/`** — Angular 18 SPA consuming the API. See `frontend/CLAUDE.md` for architecture details and commands.

There is no root-level `package.json` — each app manages its own dependencies and is run from within its own folder.

This is a workshop/demo project. Auth, pagination, and input sanitization are intentionally absent, not oversights.

## Running both apps

```bash
# Terminal 1 — API on http://localhost:3000
cd backend && npm run dev

# Terminal 2 — UI on http://localhost:4200
cd frontend && npx ng serve
```

The backend enables CORS so the frontend can call it directly across ports.

## Setup

```bash
bash scripts/setup-mac.sh          # macOS — installs Node/git/jq, runs npm install for all apps
scripts\setup-windows.ps1          # Windows equivalent
bash scripts/verify-setup-mac.sh   # read-only check — run in a new terminal window
```

## Key conventions

- **Fix source code, not tests.** `backend/tests/` is the source of truth for expected behavior. When a test fails, fix the implementation — do not loosen or rewrite assertions.
- **No `.env` file.** The only environment variables read are `PORT` (defaults to 3000) and `NODE_ENV` (`test` switches the DB to in-memory).
- **No shared code between apps.** Frontend models in `src/app/models/` are hand-kept in sync with backend `src/types.ts` — there is no code generation.

## Repo layout

```
taskflow-api/
├── backend/        # Express API — see backend/CLAUDE.md
├── frontend/       # Angular UI — see frontend/CLAUDE.md
├── labs/           # Workshop lab guides (00–05)
├── scripts/        # setup and verify scripts for macOS and Windows
├── .claude/        # Project-scoped Claude Code config (commands, hooks, settings)
│   └── commands/   # Custom slash commands: /review, /build-feature
└── WORKSHOP.md     # Day schedule and lab index
```

## Custom slash commands

Two commands are available in all Claude Code sessions on this repo:

- **`/review`** — reviews the current branch diff using parallel security and performance specialist sub-agents, synthesizes findings into one report with conflict resolution.
- **`/build-feature <description>`** — spawns parallel sub-agents (schema, routes, tests) to implement a new backend feature end-to-end, following existing codebase patterns.
