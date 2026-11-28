# Project guide

Next.js (Pages Router) frontend at the repo root, Laravel API in `backend/`.

| Part | Where | Notes |
| --- | --- | --- |
| Pages / routing | `pages/` | Pages Router. `_app.tsx` forces dynamic rendering so `proxy.ts` can set a per-request CSP nonce. |
| Layout + auth guard | `components/layout/layout.tsx` | Guests are redirected to `/login` unless the path is in `PUBLIC_PATHS`. |
| API client | `lib/axios.ts` | Cookie-based Sanctum client. Global toasts for 403/419/429/5xx; 401 sends the user to `/login`. |
| Session state | `hooks/useAuth.ts` | React Query over `GET /api/auth`. `can(permission)` is UI-only; the backend enforces the same check. |
| UI kit | `components/ui/` | shadcn/ui (Radix + Tailwind v4), theme tokens in `styles/globals.css`. |
| API routes | `backend/routes/api.php` | Everything sits under the `xhr` middleware; protected routes add `auth:sanctum` and `can:<permission>`. |
| Roles/permissions | spatie/laravel-permission | `User::SUPER_ADMIN_ROLE` passes every Gate check (`AppServiceProvider`). Seeded in `DatabaseSeeder`. |
| Audit log | spatie/laravel-activitylog | `activity('authentication')` entries for login, failed login, lockout, logout. |

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Auth flow (do not "simplify" these pieces)

- The SPA and API share a parent domain (`SESSION_DOMAIN`). Login is `GET /api/sanctum/csrf-cookie` then `POST /api/login`.
- `POST /api/login` takes one `login` field: values that validate as an email match `users.email`, anything else matches `users.username`. Usernames must therefore never contain `@`; enforce that in any form that sets a username.
- The XSRF cookie name is per app: `XSRF_COOKIE` (backend) must equal `NEXT_PUBLIC_XSRF_COOKIE` (frontend). `App\Http\Middleware\PrefixedXsrfCookie` issues it; it exists so apps on the same parent domain don't overwrite each other's token.
- `App\Http\Middleware\EnsureXhr` (`xhr` alias) rejects non-XHR requests and origins not in `SANCTUM_STATEFUL_DOMAINS`. It is skipped when `APP_ENV=local`.
- New permission-gated pages follow `pages/users.tsx` + `UserController@index`: route uses `can:<permission>`, page checks `can()` and passes `enabled: can(...)` to its query.

## Testing

- Tests must verify observable behavior through public entry points and resulting state. Do not write tests that merely match source text, restate implementation details, or pass without exercising the behavior.
- For validation and submission flows, cover accepted input, rejected input, conditional requirements, and the returned or persisted outcome.
- Run the smallest relevant test scope. When a test exposes a defect, fix the implementation and rerun the same behavior-focused coverage before reporting success.
- Backend tests use Pest with `RefreshDatabase` on in-memory SQLite (`backend/phpunit.xml`). Parallel runs: `php artisan test --parallel --processes=16`.

## Laravel Boost

- For any task concerning `backend/`, use Laravel Boost MCP tools first (`database-schema`, `search-docs`, `last-error`) where they apply.
- Prefer relevant Laravel Boost MCP tools over Artisan commands, Composer commands, direct database commands, or manual inspection.
- If Laravel Boost MCP is unavailable or fails, explicitly say so before using a fallback.

## Backend skills

- For every task concerning `backend/`, inspect `backend/.agents/skills/` for relevant skills before taking task actions.
- When a skill's name or description matches the task, you MUST read its complete `SKILL.md` and follow it.
- Read any rule or reference files that the selected `SKILL.md` identifies as relevant.
- For writing, reviewing, refactoring, or diagnosing Laravel code, always use `backend/.agents/skills/laravel-best-practices/SKILL.md`.
- Briefly announce which skill you are using and why.
- Do not use unrelated skills merely because they exist.

## Browser verification

- When browser verification is requested or otherwise appropriate for a user-facing change, use the frontend URL configured by the project (`NEXT_PUBLIC_FRONTEND_URL`, also the Playwright `baseURL`); do not substitute an ad hoc `localhost` URL.
- If a flow requires login and no test account is provided, use the seeded local accounts (`admin` or `admin@example.com`, and `test` or `test@example.com`; password `password` for both) or create a throwaway account with the user factory. Never use or modify a real user's account.
- Prefer Playwright specs in `e2e/` for automated browser verification. Run the smallest relevant scope and report the result.
- Verify the relevant success state and important loading, empty, validation, and error states. For responsive changes, check the relevant desktop and mobile viewports.
- Inspect browser console output and recent browser logs for errors after verification.

## File-consuming code is destructive — use scratch copies only

Some code MOVES or DELETES the files you give it (e.g. `UploadedFile->move()` / `->store()` / `->storeAs()`, `rename()`, `unlink()`). Exercising such code in tinker, scripts, or manual runs against a real file **deletes the original**.

- Before exercising any file-consuming code, `cp` real inputs into a scratch dir (`/tmp`) and pass only the copies.
- Never pass `storage_path(...)` or user-home file paths to upload endpoints or similar code in tinker/scripts.
- Anything built with `new Illuminate\Http\UploadedFile($realPath, ...)` and passed to a controller consumes `$realPath`.
