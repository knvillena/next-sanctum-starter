# next-sanctum-starter

Starter kit for a Next.js (Pages Router) frontend with a Laravel API, using Sanctum cookie sign-in.

- **Frontend (repo root):** Next.js 16, React 19 + React Compiler, TanStack Query, Tailwind CSS v4, shadcn/ui, Biome, nonce-based CSP (`proxy.ts`).
- **Backend (`backend/`):** Laravel 13, Sanctum SPA cookie auth, spatie/laravel-permission, spatie/laravel-activitylog, Pest, Laravel Boost.
- **Included features:** login by username or email, logout, session check (`GET /api/auth`), roles and permissions with a super-admin role, failed-login lockout, auth audit log, and a permission-gated paginated example (`/users`).

See [AGENTS.md](AGENTS.md) for the file map and the rules agents follow in this repo.

## Start a new project

Replace `myapp` with your project name (lowercase, dashes allowed) in every step.

1. Clone the starter kit:

    ```bash
    git clone https://github.com/knvillena/next-sanctum-starter.git ~/Projects/myapp
    ```

2. Start a fresh history:

    ```bash
    cd ~/Projects/myapp && rm -rf .git && git init
    ```

3. Rename the placeholders (`next-sanctum-starter`, `NEXTSANCTUMSTARTER`, `Next Sanctum Starter`):

    ```bash
    grep -rlI --exclude-dir={node_modules,vendor,.git} --exclude=README.md -e next-sanctum-starter -e NEXTSANCTUMSTARTER -e "Next Sanctum Starter" . | xargs sed -i -e 's/next-sanctum-starter/myapp/g' -e 's/NEXTSANCTUMSTARTER/MYAPP/g' -e 's/Next Sanctum Starter/My App/g'
    ```

4. Install the frontend dependencies:

    ```bash
    pnpm install
    ```

5. Create the frontend env file:

    ```bash
    cp .env.example .env.local
    ```

6. Install the backend dependencies:

    ```bash
    cd backend && composer install
    ```

7. Create the backend env file and app key:

    ```bash
    cp .env.example .env && php artisan key:generate
    ```

8. Create the SQLite database, run the migrations, and seed roles and test users (or set the `DB_*` values in `backend/.env` for MySQL first):

    ```bash
    touch database/database.sqlite && php artisan migrate --seed
    ```

    Expected: migrations run, then `Seeding database.`

9. Set up the local domains (next section), start `pnpm dev`, and open `https://myapp.test`.

10. Log in with username `admin` or email `admin@example.com`, password `password` (Administrator, every permission). The other seeded account is `test` / `test@example.com`, password `password` (User, `view users` only).

    Expected: the dashboard lists your roles and permissions, and the nav shows **Users**.

## Local domains

Sanctum's session cookie must be shared by the SPA and the API, so both run on one parent domain: `myapp.test` (Next.js through nginx) and `api.myapp.test` (Laravel through Valet). Run these from the project root.

1. Serve the backend with Valet over HTTPS:

    ```bash
    cd backend && valet link api.myapp && valet secure api.myapp && cd ..
    ```

2. Create the certificate for the frontend domain:

    ```bash
    valet secure myapp
    ```

    Expected: `~/.valet/Certificates/myapp.test.crt` exists.

3. Install the nginx proxy for the Next.js dev server, replacing `/home/USERNAME` in the certificate paths with your home folder:

    ```bash
    sed "s|/home/USERNAME|$HOME|g" deploy/nginx-frontend.conf | sudo tee /etc/nginx/sites-available/myapp > /dev/null
    ```

4. Enable it:

    ```bash
    sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/myapp
    ```

5. Check the config and reload nginx:

    ```bash
    sudo nginx -t && sudo systemctl reload nginx
    ```

    Expected: `syntax is ok` and `test is successful`.

### Plain localhost instead

Cookies ignore ports, so `localhost:3000` and `localhost:8000` also share a session. Change these values, then run `php artisan serve` in `backend/` next to `pnpm dev`:

| File | Values |
| --- | --- |
| `.env.local` | `NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000`, `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000` |
| `backend/.env` | `APP_URL=http://localhost:8000`, `FRONTEND_URL=http://localhost:3000`, `SESSION_DOMAIN=localhost`, `SESSION_SECURE_COOKIE=false`, `SANCTUM_STATEFUL_DOMAINS=localhost:3000` |

## Add a permission-gated feature

The `/users` page is the template. For a new resource `reports`:

1. Add the permission in `backend/database/seeders/DatabaseSeeder.php` (`Permission::findOrCreate('view reports', 'web')`) and give it to the roles that need it.
2. Add the controller and route inside the `auth:sanctum` group in `backend/routes/api.php`, with `->middleware('can:view reports')`.
3. Add `pages/reports.tsx`: check `can("view reports")` from `useAuth()` and pass `enabled: can("view reports")` to its `useQuery`.
4. Add the nav link to `navLinks` in `components/layout/layout.tsx` with `visible: can("view reports")`.
5. Re-run the seeder: `php artisan db:seed`.

## Checks

| What | Command |
| --- | --- |
| Frontend lint | `pnpm lint` (Biome) |
| Frontend types | `pnpm typecheck` |
| Backend tests | `cd backend && php artisan test` |

## Production notes

- Set `APP_ENV=production`, `APP_DEBUG=false`, real domains in both env files, and `SESSION_SECURE_COOKIE=true`. `EnsureXhr` is only active outside `APP_ENV=local`.
- `DatabaseSeeder` creates roles and permissions in production but skips the test users.
- Run a queue worker for queued jobs and mail. `deploy/pm2-ecosystem.config.js` runs Next.js plus one worker; edit its `cwd` paths first.
