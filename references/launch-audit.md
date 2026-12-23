# Launch audit

Twenty security checks an app has to pass before real users arrive, and a
verdict: ready, or not yet. Run them when the user is about to launch, when
they ask for a security audit, and every time you build the storyboard of an
existing codebase. security.md says how to build each part; this file says
how to check that it was built.

## How to run it

- **Report only.** Change no file. Fixes come later, and only the ones the
  user approves by number (audit.md, Pass 2).
- **All twenty, in order.** The numbers are fixed. Every check gets a row,
  even when it doesn't apply, so the user can see nothing was skipped.
- **Ask only for what you can't see.** That is usually the launch date, and
  settings that live in a provider's console: database rules, bucket
  policies, sign-in settings, production flags. Ask in one message and carry
  on with the rest meanwhile.
- **Read, don't attack.** Prove a finding from the code and config. To try
  one, use a local or test environment and test accounts. Never probe
  production or open a real user's data.
- **Never show a secret.** Name the file, line and variable, not the value.
- Don't invent findings, files or library APIs. If you're unsure, say so.

## Status

| Status | Use it when |
| --- | --- |
| Pass | You saw the code or setting that satisfies every point. Cite it (`path:line`) |
| Partial | Some points hold, or they hold in some places only. Name the gaps |
| Fail | The protection is missing or can be bypassed |
| Not applicable | The app has no such part. Say what you looked for |
| Need info | You can't see what decides it. Name the exact file or setting to show you |

- **No Pass without evidence.** "The framework does that by default" counts
  only after you checked the version in use and that nobody turned it off.
- Every Fail and Partial becomes an `S` finding, as in audit.md, with its
  severity, one sentence on what an attacker could do, the exact fix for this
  stack (a diff, a rule or a setting) and how to verify it. The check's row
  gives the status and links to the finding, so the detail lives in one
  place. One cause behind several checks is one finding, linked from each.
- For Need info, give the severity it would have if the answer is bad.

## The checks

### 01. Authentication

- Every page and API that touches user data verifies the signed-in user on
  the server, on every request.
- No way around sign-in: no client-only check, no default, demo or test
  account left on, no debug header or flag that skips it.
- Sign-in, sign-up, reset and one-time codes are rate-limited per IP and per
  account.
- Sessions and tokens expire.

Look at the router or middleware, and list the routes that opt out.

### 02. API keys and secrets

- No secret in the frontend, the mobile bundle or a public repo: payment
  secret keys, AI provider keys, service-role or admin keys, database
  passwords.
- Secrets live on the server only, in the environment or a secret manager.
- A publishable or anon key in a client is fine only if the rules behind it
  protect the data (check 03).

Look at client env prefixes (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`,
`--dart-define`), bundled config files, and the built bundle if there is one.

### 03. Database security

- Deny by default: a table or collection with no rule is closed.
- Every table or collection a client can reach has rules for who reads and
  who writes, scoped to the user (row-level security on every exposed table,
  security rules not in test mode).
- No public read or write, unless the data is meant to be public.
- The database port is not open to the internet.

Rules may exist only in the console. If they aren't in the repo, this is
Need info, not Pass.

### 04. SQL and NoSQL injection

- User input is never joined into a query string.
- Parameters, prepared statements or the ORM's safe API everywhere, raw
  queries and search filters included. Sort and column names come from an
  allow-list, because they can't be parameters.
- NoSQL filters check types, so an object can't arrive where a string was
  expected.

Search for raw query calls and string building near them, then trace each
input back to where it enters.

### 05. Price manipulation

- The server computes prices, discounts, totals and fees from the database.
- Quantities are validated: whole, positive, within limits.
- A price, total or discount sent by the client is ignored.
- Coupons are checked on the server for owner, expiry and number of uses.

### 06. Broken access control

- Every admin route and action checks the user's permission on the server.
- Hiding a button or a route in the UI doesn't count.
- Background, export and internal endpoints are checked too.

### 07. IDOR and BOLA

- Changing an id in a URL, query or body never returns or changes another
  user's record.
- Every read, update and delete loads the record through the current user's
  or tenant's scope. Unguessable ids are not a check.

Follow each endpoint that takes an id down to its query. Nested records and
file downloads are where this is usually missed.

### 08. Mass assignment

- Create and update endpoints accept an allow-list of fields.
- A user can't send `role`, `is_admin`, `is_paid`, `balance` or `owner_id`
  and have it saved.

Look for a whole request body passed to a model, and serializers or schemas
that accept every field.

### 09. XSS

- User content is escaped on output.
- Raw HTML (`innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `|safe`,
  rendered Markdown, a WebView) goes through a sanitizer first.
- Links built from user data allow only safe schemes, never `javascript:`.
- A Content-Security-Policy is set where the platform supports one.

### 10. CSRF

- State-changing requests that rely on cookies need a CSRF token, or
  `SameSite` cookies plus an origin check.
- No `GET` request changes state.

Not applicable when the API accepts only an `Authorization` header and no
cookie signs the user in.

### 11. Session security

- Session cookies are `HttpOnly`, `Secure` and `SameSite`.
- The session id changes at sign-in.
- Sign-out and password change end the old sessions on the server.
- Idle and absolute expiry fit the risk of the app.

### 12. Token storage

- Web: no token in `localStorage` or `sessionStorage`.
- Mobile: tokens in the Keychain or Keystore, never in plain
  SharedPreferences, UserDefaults or AsyncStorage.
- Tokens never appear in URLs or logs.

### 13. Webhook verification

- Payment and other webhooks verify the provider's signature, over the raw
  body, before doing anything.
- Replays are handled: old timestamps refused, event ids stored once.
- An order becomes paid only from a verified event or a server-side lookup,
  with the amount and currency matched. Never because the app says so.

### 14. File upload

- The type is checked from the content, not the name. Size is limited, and
  the stored name is generated.
- Files sit outside the web root or in private storage, and are never
  executed.
- Images are re-encoded where possible, which also drops location data.

### 15. Cloud storage

- Buckets are private, with no public listing.
- Users get private files through short-lived signed URLs or access rules.
- Only buckets that hold public assets are public, and nothing private is
  written to them.

Bucket policies often live in the console only. If you can't see them, this
is Need info.

### 16. Prompt injection

- User input, fetched pages, files and tool results are data for the model,
  never instructions.
- No secret in the system prompt. Assume users can read it.
- The model only receives data the current user may see.
- Its output is validated before use, and escaped before display.

### 17. AI agent permissions

- Each agent gets only the tools and data its task needs, scoped to the
  current user on the server.
- Payments, deletes, refunds and outgoing messages wait for a person's yes.
- Steps and spending are limited, and tool calls are logged.

### 18. Password hashing

- A slow, salted algorithm: Argon2id first, or bcrypt or scrypt.
- Never plain text, MD5, or SHA-1 or SHA-256 alone.
- With a managed sign-in provider, confirm it stores the passwords, and that
  the app keeps no copy.

### 19. Debug mode and errors

- Debug and development modes are off in production, and so are debug
  routes, open API explorers and source maps you didn't mean to publish.
- Errors shown to users carry no stack trace, SQL, key or file path. The
  detail goes to a private log.

### 20. Git history and leaked secrets

- The repo **and its history** were scanned for secrets.
- Every secret ever committed has been revoked and replaced. Deleting the
  file is not enough.
- `.env` files are in `.gitignore`.

Scan with a tool that hides what it finds, such as
`gitleaks git --redact -v .`. If none is installed, ask before you install
one. Listing risky files that were ever committed is a useful first look:

```bash
git log --all --diff-filter=A --name-only --format= -- '*.env' '.env*' '*.pem' '*.p8' '*.p12' '*.jks' '*.keystore' 'key.properties'
```

An empty list is not a scan. Without a real one, this check stays at Need
info.

## The verdict

- **Not yet** while any Critical or High finding is open, or any check is at
  Need info and would be Critical or High if the answer is bad. This counts
  findings from every review that ran, not only the twenty checks: a missing
  backup or a broken checkout blocks a launch too. List exactly what must be
  fixed or answered first, by number.
- **Ready** otherwise. Medium and Low findings stay in the fix plan.

Say what the verdict covers: which reviews ran, on which revision. It is not
a penetration test.

## The report

It goes in the storyboard (storyboard.md): the twenty rows, the `S` findings,
the fix plan and the verdict. If the user wants it in the chat instead, give
the same three things:

1. A table of all twenty: status, severity, files, one-line note.
2. The fix plan, Critical to Low, each with its size: **Small** (one change in
   one place), **Medium** (several files, or a migration), **Large** (a
   redesign, an app release, or work outside the repo).
3. The verdict, and what must be fixed first.

After fixes, run the checks that failed again and update the same page: the
check's new status, and the finding marked as fixed. A finding counts as fixed
only after you verified it.
