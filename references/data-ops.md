# Data operations

Anything that changes production data: migrations, imports, copies between
environments, bulk edits, deletes, restores.

## Before you touch data

1. **Find out where you are.** Print the database host and name your
   command will use, and confirm it is the intended one (local, staging,
   production). Local defaults catch people out.
2. **Count first.** Read-only queries showing the rows you'll affect, per
   table.
3. **Back up.** Take a fresh dump of the target, verify it's non-empty and
   reads back (`pg_restore --list`), and keep its path.
4. **Dry run.** Run the change in a transaction and roll it back. Review the
   summary with the user.
5. **Apply.** Same command with `--apply`, in one transaction.
6. **Verify.** Run the dry run again: everything should now report
   "already there". Check the app's pages.

Read-only sessions are easy to enforce: start SQL with
`SET default_transaction_read_only = on;`.

## Moving data between environments

- **Don't copy whole databases** to move a few tables. Dumps carry ids,
  users and test data.
- Export only what's needed, as JSON, matched on **natural keys**: slugs,
  codes, `(ticker, exchange)`, `(parent slug, name)`. Never on numeric ids.
- Export parents before children. Carry every plain column automatically
  (iterate the model's fields), so a new column is never forgotten. Carry
  many-to-many links explicitly.
- Import adds what's missing and leaves existing rows untouched. Report
  rows that couldn't be matched, and stop unless told to skip them.
- Keep shared entities (companies, users, units) out of a per-feature
  transfer. Link to the ones already in the target, and don't create or
  edit them.
- Allow fixing a known typo on the way in (for example `--slug`, `--name`),
  and use the same flags on every re-run.
- Test the round trip: export, wipe, import, export again, and assert the
  two exports are identical. Also import twice and assert nothing new.
- Watch for mixed data before you export: a demo seed layered on real data,
  duplicate entities that differ only by exchange or spelling, and records
  re-parented by an earlier seed.

## Migrations

- Ship the migration in the same commit as the model change. CI fails on a
  missing one.
- Separate schema changes from data backfills on large tables. Backfill in
  batches.
- Adding a NOT NULL column to a big table: add it nullable, backfill, then
  add the constraint.
- Renaming an app or table needs an adoption step that runs before
  `migrate` on deploy, and that is a no-op afterwards.
- Destructive migrations (dropping a column or table) wait one release after
  the code stops using them.

## Deleting

- Look at what you're about to delete first. If you didn't create it, ask.
- Prefer soft delete (a status) for user-facing records. Hard delete
  through cascades only when you've listed what cascades.
- Scripts that remove files from a server only move them, or delete only
  after confirming the copy (same size at the destination).

## Daily backups

Every database that holds real data gets an automatic daily backup. If a
project has none, suggest one before anything else on the server. Don't
quietly add it, and don't forget it.

**Check what exists.** Look for a dump command (`pg_dump`, `mysqldump`,
`mongodump`, `sqlite3 .backup`) in scripts, cron entries
(`crontab -l`, `/etc/cron.d`), systemd timers (`systemctl list-timers`) or
the CI schedule. For a managed database, check that automated backups or
point-in-time recovery are on, and for how many days. For Firestore, check
for scheduled exports (`gcloud firestore export` to a bucket). Then check
the last run: its log, and the age of the newest file. A backup that
silently stopped is worse than none, because everyone believes it exists.

**What a good one does:**

1. Runs on a scheduler at a quiet hour, and catches up after downtime
   (systemd `Persistent=true`, or the managed equivalent).
2. Dumps in a restorable format (`pg_dump -Fc`), named with the date, to a
   folder only the service user can read.
3. Verifies the dump before counting it: non-empty, and it reads back
   (`pg_restore --list`).
4. Copies it off the server to a private bucket with a lifecycle rule (for
   example 30 days), using its own credentials that can only write there.
5. Keeps a fixed number of local days, and prunes only after the whole run
   succeeded.
6. Fails loudly: a non-zero exit that shows up in the logs or an alert, never
   a silent skip.
7. Is restored now and then into a scratch database, to prove it works.

Read the connection settings from the same environment file the app uses,
so the backup can't drift to another database. Never write a password into
the script or its command line.

## Restores

- Rehearse into a scratch database first, and inspect it there.
- A restore over production replaces everything written since the dump,
  including accounts and payments. Take a fresh dump, stop the app, restore,
  and start the app again, only with the user's explicit go-ahead.

## Environments

- Staging refreshes from production with a script that refuses to run when
  both point at the same database, strips sessions, tokens and logs, and
  keeps outgoing email off.
- Never run a staging refresh while staging holds work that isn't in
  production yet.
