# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in `frontend/`. It supplements the root `CLAUDE.md`, which orients across this API and the `backend/` Express app.

## Commands

Run all commands from inside `frontend/`.

```bash
npx ng serve                          # dev server on http://localhost:4200
npm run build                         # production build to dist/
npx tsc --noEmit -p tsconfig.app.json # type-check without emitting files
```

## Architecture

**Angular 18 standalone components.** There is no `NgModule`. Every component declares its own `imports` array. The app bootstraps from `src/main.ts` → `AppComponent` → routed views.

**Signals for state.** Services own all application state as `signal<T>()`. Components read signals directly in templates — no `async` pipe, no `subscribe()` in components. Use `computed()` for derived values.

**Services own HTTP.** `HttpClient` is injected only in services, never in components. Each service exposes a `signal<T[]>` for its collection and a `signal<string | null>` for errors. Methods (`load`, `create`, `updateStatus`, `remove`) call the backend and update the signal via `tap` + `catchError`.

**One service per resource:** `services/{tasks,projects,users}.service.ts`. The backend base URL is `http://localhost:3000`, exported from `services/api-config.ts`.

**One component per view:** `components/{task-board,project-list,user-list}/`. Components inject services and call their methods. No local HTTP calls.

**Styling:** Tailwind utility classes in templates only. No component-scoped CSS files — all `styleUrls` arrays are empty or absent.

## Adding a feature

1. **Model** — add fields to the relevant interface in `src/app/models/`. Keep in sync with `backend/src/types.ts` field-for-field; there is no code generation.
2. **Service** — add a method to the relevant service in `src/app/services/`. Follow the `tap` + `catchError` + signal-update pattern in `tasks.service.ts`.
3. **Template** — add UI to the relevant component template using existing Tailwind patterns. Bind to service signals and methods only.

## Key constraints

- Models in `src/app/models/` are hand-kept in sync with `backend/src/types.ts` — update both when fields change.
- Never inject `HttpClient` in a component.
- Never use `ngModel` with two-way binding on service state — bind to local `signal()` form fields, then call the service method on submit.
