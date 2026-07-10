# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in `frontend/`. It supplements the root `CLAUDE.md`, which covers the Express API this UI talks to.

## Commands

Run all commands from inside `frontend/`.

```bash
npx ng serve      # dev server on http://localhost:4200 (API must be running separately)
npx ng build      # production build to dist/frontend/
npx ng test       # Karma/Jasmine unit tests
```

The API base URL is the single constant in `src/app/services/api-config.ts` — change it there if the API moves.

## Architecture

**Standalone components, no NgModules.** All components in `src/app/components/` use Angular 18 standalone APIs.

**One service per resource** (`UsersService`, `ProjectsService`, `TasksService` in `src/app/services/`). Each service owns both the HTTP calls and the state for its resource as a writable `signal<T[]>`. There is no NgRx store.

**Components are consumers, not fetchers.** Components inject services, call `.load()` in `ngOnInit`, and call service methods (`.create()`, `.remove()`, etc.) on user actions. Components never inject `HttpClient` directly — extend a service method instead.

**Error handling:** every service method pipes through a private `handleError` that writes the API's `{ error: message }` into that service's `error` signal and swallows the error with `catchError(() => of(null))`. Templates read `<service>.error()` to display messages. Follow this pattern for new service methods.

**Cross-resource lookups** (e.g. showing a task's project name or assignee) are done client-side with `computed()` signals that build ID→name `Map`s from already-loaded service signals — not via extra API calls. See `task-board.component.ts` for the pattern.

**Models** in `src/app/models/` are hand-kept in sync with `backend/src/types.ts`. No code generation — update both when a field changes.

**Styling:** Tailwind utility classes directly in templates. No component-scoped CSS files.
