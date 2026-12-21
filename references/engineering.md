# Engineering

## Read first

- Find the project's own rules (AGENTS.md, CLAUDE.md, CONTRIBUTING, docs/)
  and follow them over these.
- Before editing a file, read it, and read it again right before the edit if
  other agents might be working in the same repo.
- Before using a function, flag or file you remember, check that it still
  exists.

## Writing code

- Match the surrounding code: naming, file layout, error handling, test
  style.
- Comments explain *why*: the constraint, the incident, the trade-off. The
  code already says *what*.
- Keep the change to what was asked. Note unrelated problems for the user
  instead of fixing them on the way.
- Small functions with one job. Pure logic apart from I/O, so it can be
  tested without a network or database.
- Fail loudly at the boundary: validate input once, where it enters, and
  return a clear error. Inside, trust validated data.
- Don't add a dependency for something a few lines can do. When you do add
  one, pin it and check its maintenance and licence.

## Configuration

- All config comes from environment variables, each with a safe local-dev
  default. Production must fail at startup when a required secret is
  missing, not run with a dev default.
- Security switches default to the safe side (debug off, secure cookies on).
- One place reads the environment (a settings module or an `env.ts`); the
  rest of the code imports from it.

## APIs

- When you change an endpoint (path, fields, status codes), update every
  client in the same task and say so. Update the API collection or schema
  too.
- Keep old paths working when clients in the wild still call them.
- One response envelope and one error shape across the API.
- Status codes mean what they say: 400 bad input, 401 not signed in, 403 not
  allowed, 404 not found or not yours, 409 conflict, 422 failed validation,
  429 too many requests.
- Lists are paginated. Writes return the saved object.

## Database

- Every model change ships with a migration. CI should fail on a missing
  migration (`makemigrations --check` or equivalent).
- Constraints live in the database (unique, foreign keys, checks), not only
  in code. Remember that NULLs are distinct in a unique index: add a partial
  unique index for the NULL case.
- Multi-row changes run in one transaction.
- Long-running reports and syncs run in scheduled jobs, never in a request.

## Verification

- Run what CI runs before you call anything done: tests, lint, type check,
  build, dependency audit, migration check.
- Split slow suites into independent parts and run them in parallel.
- Test the behaviour that matters: the happy path, the refusal, the retry,
  and running a script twice.
- After a merge, run the suite on the merged result, not on the branch.
- If you couldn't run something, say what and why.

## Scheduled jobs

- Every periodic job (expiring trials, syncing prices, cleaning tokens,
  backups) runs on a scheduler (a systemd timer, cron, a cloud scheduler)
  that is in the repo, with its install steps documented.
- Jobs are idempotent and safe to run late or twice. Mark the schedule so a
  run missed while the server was down happens at the next boot.
- Housekeeping runs at low CPU and I/O priority.
