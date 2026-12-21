# Checklists

## New project

- [ ] Plan storyboard written and approved (storyboard.md)
- [ ] Repos, stack and hosting chosen and written down
- [ ] AGENTS.md (or CLAUDE.md) with commands, layout and rules
- [ ] Config through environment variables with safe dev defaults, and an
      `.env.example`
- [ ] `.gitignore` covers env files, signing keys and build output
- [ ] Lint, type check, tests and build in CI from the first commit
- [ ] Dependency audit in CI
- [ ] Auth design: token storage, refresh, rate limits
- [ ] Permission catalogue (no role-name checks)
- [ ] Security headers and CSP (web), and secure storage (mobile)
- [ ] Error shape, pagination and the idempotency approach decided
- [ ] Daily verified database backup with an off-server copy, before the
      first real user

## Before commit

- [ ] Re-read every file you changed. Only your changes are staged.
- [ ] Tests, lint, types and build pass locally
- [ ] Migration included for model changes, and the migration check passes
- [ ] API change? Callers and API collection updated
- [ ] No secrets, `.env` files, signing keys or generated files staged
- [ ] Conventional Commit message that says why

## Before push or merge to a deploying branch

- [ ] The user said yes to pushing
- [ ] Merged result (not just the branch) passes the full CI suite
- [ ] Migrations reviewed: safe on a live database, reversible or backed up
- [ ] Deploy runs one-off tasks (migrate, seeds, file moves) once, and they
      are idempotent
- [ ] New env vars are set on the server before the deploy needs them

## After deploy

- [ ] Every CI and deploy job reported with its result
- [ ] Health check passes, and the changed pages or endpoints checked
- [ ] Failures explained with the log line, plus whether a later deploy
      carries the fix
- [ ] Files that deploys don't copy (timers, nginx config) installed by
      hand, with the commands given to the user
- [ ] The daily database backup exists and its last run succeeded (if
      not, say so and offer to add it)

## Data change

- [ ] Target database confirmed (host and name printed)
- [ ] Fresh backup taken and verified
- [ ] Dry run reviewed with the user
- [ ] Applied in one transaction
- [ ] Re-run shows nothing new, and the app checked

## Security review

- [ ] Every endpoint checks permissions and scopes objects to the user or
      tenant
- [ ] Brute-forceable endpoints rate-limited per IP and per account
- [ ] Tokens: httpOnly cookie plus memory (web), secure storage (mobile),
      rotation and revocation
- [ ] Uploads: allow-list, content check, private storage, signed links,
      safe headers
- [ ] Secrets only in the environment, and nothing secret in client bundles
- [ ] Containers hardened, ports on localhost, SSH keys only
- [ ] Dependencies audited, and patches applied
- [ ] Nightly verified backups with an off-server copy

## Flutter release

- [ ] `flutter analyze` clean, and tests pass
- [ ] Version and build number bumped
- [ ] `--obfuscate --split-debug-info` used, and symbols uploaded
- [ ] Signing from secure storage or CI secrets, never from the repo
- [ ] Every locale has the same keys, and RTL checked on key screens
- [ ] API base URL and flavor correct for the target store build

## End of task

- [ ] What changed, and how it was verified
- [ ] Git state: committed, pushed, merged, deployed, and on which branch
- [ ] Nothing finished left unpushed without the user knowing
- [ ] Next steps for the user, with exact commands
