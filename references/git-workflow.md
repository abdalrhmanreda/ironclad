# Git workflow

## Branches

- Do not create a branch unless the user asks for one. Commit on the branch
  that is checked out.
- Do not switch the user's checkout to another branch unless asked.
- When you need a clean tree without disturbing theirs (to resolve a merge,
  or to commit on top of a newer remote), use a temporary `git worktree`
  outside the repo, and remove it when you're done.
- Never rebase, reset, force-push or rewrite history that others may have
  pulled, unless the user asks for exactly that.

## Commits

- Conventional Commits: `feat(scope): …`, `fix(scope): …`, `chore`, `docs`,
  `refactor`, `test`, `ci`. The subject says what changed. The body says why.
- Stage files by name. Never `git add -A` or `git add .` in a tree that has
  changes you didn't make.
- One concern per commit. A change that spans two repos is two commits.
- Never commit secrets, `.env` files, signing keys, build output or generated
  files that the tool rewrites (for example a framework's `*-env.d.ts`).
- A change that adds a model field ships its migration in the same commit.

## Never leave work stranded

Commits that exist only on a local branch are invisible to everyone else, and
they rot. At the end of every task:

- say which commits exist, which branch they are on, and whether they are
  pushed and merged
- if work is finished but not pushed, ask whether to push now
- if you find old unmerged branches or uncommitted changes, list them with
  their dates and what they contain, and recommend what to do with each

## Pushing and deploying

- Find out which branches deploy (CI config, README, AGENTS.md) before you
  push anything.
- Pushing to a deploying branch needs the user's yes, unless they already
  told you to push.
- Prefer a pull request into the deploying branch, so CI runs on the merged
  result before anything ships.
- Merge only when CI is green. Then watch the deploy until it finishes, and
  report the result per job.
- A deploy that failed for an outside reason (a network timeout, a runner
  outage) is reported as that, with the log line. Say whether a later deploy
  already carries the same commit.

## Before merging an old branch

1. Find where it branched from and how far the target moved since.
2. Do a dry-run merge (`git merge-tree --write-tree target branch`).
3. Look at what it deletes: is anything on the target still using it?
4. Resolve lockfile conflicts by regenerating the lockfile from the target's
   lockfile plus the branch's manifest. Never hand-edit a lockfile.
5. Run the full CI suite on the merged result before you push.
