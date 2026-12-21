# Web backends and frontends

General rules first, then notes for common stacks. Use the notes that match
the project.

## Backend

- **Layout:** one app or module per domain (accounts, billing, catalog…),
  with models one per file in larger apps, and tests next to their app.
- **Defaults on, exceptions named:** a project-wide default permission
  (read-only for the public, writes for trusted users), a standard response
  renderer, a pagination class, throttle classes. Views opt out explicitly
  and say why.
- **Errors:** one error shape. Map validation errors to 400 or 422 with a
  per-field `errors` object that clients can show.
- **Health:** a cheap health endpoint without throttling or auth, for the
  load balancer and the container health check.
- **Logs:** structured, with a request id. Never tokens, passwords or file
  bodies. Prune log tables on a schedule.
- **External data:** fetch it from scheduled jobs (prices, rates, calendars)
  into your own tables, and serve requests from those. Never call a paid API
  during a request.
- **Keep pure math separate** from fetching and saving, so it can be tested
  with fixtures.
- **URL aliases:** when you move an API prefix, keep the old one mounted
  until clients have moved.

### Django and DRF

- Settings from `os.environ.get(...)` with safe defaults. `DEBUG` defaults
  off. Startup fails without `SECRET_KEY` unless `DEBUG` is on.
- Throttle counters in a cache that every worker shares (the database
  cache or Redis). Set `NUM_PROXIES` to the real number of proxies.
- `select_related` and `prefetch_related` for every list, and a test that
  counts queries on the hot endpoints.
- Management commands for every operational task, with `--dry-run`, and
  idempotent.
- CI: `ruff` → `mypy` (with django-stubs) → `pip-audit` → `manage.py check`
  → `makemigrations --check --dry-run` → tests against the real database
  engine.

## Frontend

- Talk to the backend through one API client module, never ad-hoc `fetch`
  calls scattered around. It adds auth, handles 401 and refresh, and
  unwraps the envelope.
- Read env vars through one config module.
- Permission-gate UI with the same permission slugs the API uses, through a
  hook and a gate component. Never branch on role names.
- Every screen has loading, empty and error states. Keep content on screen
  when a background refresh fails, and retry a failed first load sooner.
- Debounce search inputs, and cancel or ignore stale responses.
- Forms disable submit while sending and show the API's per-field errors.
- Accessible by default: labels, focus order, contrast, keyboard paths.
- SEO for public pages: titles, descriptions, `robots.txt`, a sitemap, and
  `noindex` on staging.

### Next.js and React

- App Router: routes in `app/`, page-specific parts beside their page, and
  shared parts in `components/{ui,layout,shared}`.
- Security headers and CSP in `next.config`. Add each new third-party
  origin there or the browser blocks it.
- Proxy `/api/auth/*` to the backend in dev, so the refresh cookie stays
  same-origin.
- `NEXT_PUBLIC_*` values are baked in at build time and public. Never put
  secrets there.
- Remove dead copies of components, and no-op middleware.
- CI: `install --frozen-lockfile` → `audit` → `typecheck` → `lint` → `test` →
  `build`.
- Don't commit the dev server's rewrites of generated files. For example,
  `next dev` points `next-env.d.ts` at `.next/dev/types`: restore it before
  committing.
