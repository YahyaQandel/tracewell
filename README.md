# Tracewell

A Playwright test-reporting dashboard. CI uploads run results — pass/fail outcomes, retries, screenshots, and traces — and Tracewell shows run history, failures, flaky tests, and trends, so the team doesn't have to dig through CI logs.

## Status

Backend (Django + DRF) has session auth and organizations (create, list). A React/Vite frontend exists in `frontend/`: login screen, post-login placeholder page, sign-out and a route guard, built against that session-auth API. Not built yet: CLI, infra, and organization/project screens. See [GitHub Issues](https://github.com/YahyaQandel/tracewell/issues) and the [project board](https://github.com/users/YahyaQandel/projects/6) for what's planned.

## Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, proxies /api to http://localhost:8000
npm test -- --run  # vitest (API mocked with MSW)
npm run typecheck
npm run build
npm run test:e2e   # Playwright, mocked API; first run: npx playwright install chromium
```

The dev server proxies `/api` to `http://localhost:8000` (see `frontend/vite.config.js`). If port 8000 is taken, change the proxy `target` there. Tests and e2e run against a mocked API, so no backend is needed.

## Development

This project is built via an agent pipeline: each ticket goes through product-owner spec → architect design → TDD implementation → review → testing before merge. Config lives in [`pipeline.toml`](pipeline.toml).

## Backend

Python >= 3.12 (developed on 3.15). All commands from `backend/`:

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py createsuperuser   # no signup endpoint yet; users are created this way
.venv/bin/python manage.py runserver 8000
.venv/bin/python manage.py test
```

### API contract (session auth, all under `/api/`)

| Method + path | Result |
|---|---|
| `GET /api/auth/csrf/` | 200 `{}`, sets `csrftoken` cookie |
| `POST /api/auth/login/` `{username,password}` | 200 `{id,username,email}` + session cookie; 400 `{"detail":"Invalid username or password."}` or `{"detail":"Username and password are required."}` |
| `POST /api/auth/logout/` | 204 |
| `GET /api/auth/me/` | 200 `{id,username,email}` |
| `GET /api/orgs/` | 200 array of `{id,name,role,created_at}`, ordered by membership creation |
| `POST /api/orgs/` `{name}` | 201 `{id,name,role:"owner",created_at}`; 400 `{"name":[...]}` |

Unauthenticated requests get 403 `{"detail":"Authentication credentials were not provided."}` (never 401). Unsafe methods need the `X-CSRFToken` header, taken from the `csrftoken` cookie (fetch it with `GET /api/auth/csrf/` first). The CSRF token rotates on login: re-read the cookie afterwards.

### Frontend proxy and CSRF (for TW-52)

There is no CORS. The frontend must be same-origin via a dev proxy (Vite on port 5173 proxying `/api` to `localhost:8000`). The proxy forwards the browser `Origin`; `http://localhost:5173` and `http://127.0.0.1:5173` are in `CSRF_TRUSTED_ORIGINS`. A different dev port needs `DJANGO_CSRF_TRUSTED_ORIGINS`.

If port 8000 is taken, run `runserver` on another port and change the Vite proxy target to match. Keep the frontend dev server on port 5173: `CSRF_TRUSTED_ORIGINS` only allows that port unless `DJANGO_CSRF_TRUSTED_ORIGINS` is set.

### Trailing slashes

All API paths end in `/` (`/api/orgs/`, `/api/auth/login/`). `APPEND_SLASH` is `False`, so a slashless path such as `POST /api/orgs` returns 404 (HTML, not JSON) instead of a 301 that browsers replay as GET.

### Non-UTF-8 strings

Strings containing lone surrogates (JSON `"\ud800"`) are rejected, since SQLite cannot store them: login returns the usual 400 `{"detail": "Username and password are required."}`, and an organization name returns 400 `{"name": ["Surrogate characters are not allowed: U+D800."]}` (DRF's `ProhibitSurrogateCharactersValidator`).

Organization names are stripped of whitespace and of invisible characters (zero-width, format, control, private-use, blank glyphs such as U+3164) at both ends, so `"\u200bAcme\u200b"` is stored as `Acme`; invisible characters inside the name are kept verbatim. Trailing combining marks are kept. A name with nothing visible is 400 `{"name": ["This field may not be blank."]}`.

### Operations

Sessions are stored in the database; run `manage.py clearsessions` periodically (cron) to purge expired rows.

Production environment variables: `DJANGO_SECRET_KEY` (required when `DJANGO_DEBUG=false`: startup raises `ImproperlyConfigured` without it; the dev fallback only applies under DEBUG), `DJANGO_DEBUG=false`, `DJANGO_SECURE_COOKIES=true` (behind HTTPS), `DJANGO_ALLOWED_HOSTS` (comma-separated hostnames, whitespace and empty entries ignored; default `localhost,127.0.0.1`), `DJANGO_CSRF_TRUSTED_ORIGINS` (comma-separated full origins such as `https://app.example.com`; default `http://localhost:5173,http://127.0.0.1:5173`; set it to the public origin in production), `DJANGO_TRUST_PROXY_SSL_HEADER=true` (opt-in, sets `SECURE_PROXY_SSL_HEADER` to `X-Forwarded-Proto: https`; enable only behind a proxy that overwrites that header).
