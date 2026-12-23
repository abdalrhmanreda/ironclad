# Security

How to build each part safely. To check a finished app before launch, run the
twenty checks in launch-audit.md.

## Authorization

- **The server decides; the client only renders.** Hiding a button is UX.
  Every endpoint checks access itself.
- Check **permissions**, never role names. Roles are bundles of permissions
  that admins can edit. Code that says `if role == "admin"` breaks the moment
  someone renames a role, and it can't express "can refund but not delete".
- Keep permissions in one catalogue in code, seeded into the database on
  every deploy. The seed adds new permissions and never undoes an
  operator's edits.
- **Fail closed.** An unknown permission, a missing tenant or an error while
  checking means no access.
- **Scope every object.** Load records through the current user's or
  tenant's scope (`Order.objects.filter(owner=user).get(pk=pk)`), so another
  user's id returns 404, not their data. Tenants never see each other's rows.
- **A database that clients reach directly denies by default.** Every table
  or collection has its own read and write rules (row-level security,
  security rules), kept in the repo and tested. A service-role or admin key
  skips those rules, so it stays on the server.
- Changes to security-sensitive things (roles, permissions, payouts, account
  status) write an audit record **inside the same transaction**.

## Authentication and tokens

- **Web:** the refresh token lives in an `httpOnly`, `Secure`, `SameSite`
  cookie scoped to the auth path. The access token lives only in memory.
  Never put a token in `localStorage` or `sessionStorage`, where any XSS can
  read it.
- Auth calls go to the site's own origin (proxy them in dev), so the cookie
  stays first-party.
- **Mobile:** tokens in the platform keystore (`flutter_secure_storage`).
  Non-secret settings in plain preferences.
- Short-lived access tokens. Rotate the refresh token on every use, and
  blacklist the old one. Revoke tokens on sign-out and password change.
- Server sessions get a new id at sign-in, so an id planted before it is
  worthless, and an idle and an absolute expiry.
- One refresh at a time (single flight). On a final 401: sign out once, clear
  the session, and send the user to sign-in.
- Hash passwords with the framework's slow hasher. Enforce a minimum length,
  check against common passwords, and rate-limit every attempt (see
  debounce-throttle.md).
- Social sign-in: verify the ID token's signature, audience and issuer on
  the server, and never trust an email the provider hasn't verified.

## Secrets

- Never print, commit or copy values from `.env` files or server env files.
  Name variables, never their values.
- Code reads secrets from the environment. Hard-code none: no keys,
  passwords, account numbers or payment details.
- A secret passed to a CLI goes through stdin or a config file, never as an
  argument, because every user on the machine can read arguments in `ps`.
- Parse env files line by line as literal values. Don't `source` them: a
  secret containing `$`, backticks or `$(…)` gets mangled or executed.
- Anything shipped to a client is public. A key inside a mobile app, a
  bundled `.env` or a `NEXT_PUBLIC_*` variable is readable by anyone. Ship
  only public identifiers, and restrict them by app or domain on the
  provider's side.
- `.gitignore`: `.env*` (except `.env.example`), `key.properties`, `*.jks`,
  `*.keystore`, `*.p8`, `*.p12`, service-account JSON, and secrets folders.
- If a secret leaks: rotate it first, then clean history.

## Input and queries

- Never join user input into a query. Use parameters or the ORM's safe API,
  in raw queries, search and filters too. Sort and column names can't be
  parameters, so take them from an allow-list.
- Check types before a NoSQL filter: an object sent in place of a string can
  carry an operator that matches every record.
- **Create and update endpoints accept an allow-list of fields.** Never pass
  the whole request body to a model, or a user can send `role`, `is_paid` or
  `balance` and have it saved.

## Money and webhooks

- **The server computes every price, discount and total** from the database.
  The client sends item ids and quantities, nothing else, and quantities are
  whole, positive and within limits.
- An order becomes paid only from a verified provider event or a server-side
  lookup, never because the app or a redirect says so. Match the amount and
  currency to the order.
- Verify a webhook's signature over the raw body before parsing or doing
  anything. Refuse old timestamps, and store the event id so a replay does
  nothing (idempotency.md).

## Uploads and files

- **Allow-list file types.** A block-list always misses something (`.scr`,
  `.hta`, an `.html` or `.svg` that runs script).
- **Check the bytes, not the name.** Each allowed extension must start with
  its real signature. Refuse executable signatures whatever the name (`MZ`,
  ELF, Mach-O, `#!`).
- Refuse active content inside allowed formats: Office macros, ActiveX and
  foreign embedded objects; PDF `/JavaScript`, `/Launch` and
  `/EmbeddedFile`; CSV cells starting with `= + - @` (formula injection).
- Enforce a size limit in the API below the proxy's body limit, so the user
  gets a clear error instead of the proxy's HTML page.
- **Private files never sit in a publicly served folder.** Receipts, IDs and
  support attachments go to private storage and leave only through signed
  links that expire (an hour is typical).
- Serve user files with `X-Content-Type-Options: nosniff`, a sandboxing CSP
  (`default-src 'none'; sandbox`), `Cache-Control: private, no-store`, and
  `Content-Disposition: attachment` for anything that isn't an image or PDF.
- Public uploads (avatars, banners) go to a public bucket. Any file field
  without explicit private storage ends up public, so give private uploads
  their storage explicitly.

## Web hardening

- One place sets the security headers: CSP, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, and `frame-ancestors`. Add each new
  third-party origin there.
- Links built from data stay on your own site: validate redirect and
  notification URLs against an allow-list, and never redirect to a URL
  taken from user input.
- Escape on output. Render user HTML only through a sanitizer.
- CSRF protection on every cookie-authenticated write.
- CORS lists exact origins, never `*` with credentials.
- Debug mode is off by default, and the app refuses to start in production
  without its secret key.

## AI features

- User text, fetched pages, files and tool results are data for the model,
  never instructions. The model can still be fooled, so the limits that
  matter live in your code, not in the prompt.
- Assume users can read the system prompt: no keys, and nobody else's data.
- Filter what the model receives by the current user's access before the
  call. Don't ask the model to keep a secret.
- Treat model output as untrusted input: validate it against a schema,
  escape it before display, and never run it as SQL, shell or HTML.
- Agents get the fewest tools that do the job, and each tool checks the
  current user's permissions itself. Payments, deletes, refunds and outgoing
  messages wait for a person's yes. Limit steps and spending, and log every
  tool call.

## Servers and containers

- Containers: a read-only root filesystem, `cap_drop: ALL`,
  `no-new-privileges`, a non-root user, memory limits, and `tmpfs` for
  `/tmp`.
- Publish container ports on `127.0.0.1` only, behind a reverse proxy.
  Docker writes its own firewall rules and bypasses UFW, so a port on
  `0.0.0.0` is open to the internet whatever UFW says.
- SSH keys only, no root login, no passwords. fail2ban watching the log that
  really records SSH attempts on that OS.
- Unattended security upgrades on. Swap configured. Disk usage monitored.
- Deploys: run migrations once per release, never on every container start.
  Check database connectivity before migrating, run a health check after
  start, and roll back automatically on failure.
- CI deploy keys are pinned to a single forced command on the server.
- Staging is a separate stack, with its own database, secrets and ports,
  behind basic auth and `noindex`. Its email is off, so copied addresses are
  never mailed.

## Dependencies

- Audit in CI (`pip-audit`, `pnpm audit`, `npm audit`, `dart pub outdated`)
  and fail the build on unreviewed advisories.
- Apply security patches promptly. Pin versions and commit the lockfile.
  Install with the lockfile enforced (`--frozen-lockfile`,
  `--enforce-lockfile`).

## Backups

- Back up nightly and automatically. Verify each dump reads back before
  counting it. Keep a fixed number of days.
- Prune old copies only after a fully successful run, so a failing backup
  never deletes the last good one.
- Keep a copy off the server (object storage in a private bucket with a
  lifecycle rule). Never put backups in a public bucket.
- Take a manual dump before any risky change, and test a restore into a
  scratch database now and then.

## Privacy

- Never send users' personal data to outside services (analytics, logs, AI
  tools) unless it's required and disclosed.
- Collect analytics without storing IP addresses where you can (a random
  visitor cookie instead).
- Logs never contain tokens, passwords, full card numbers or file contents.
