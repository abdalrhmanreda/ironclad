# Idempotency

A write is idempotent when doing it twice leaves the same result as doing it
once. Networks drop replies, users tap twice, clients retry and scripts get
re-run, so every write that matters must survive repetition.

## Server: idempotency keys

For POSTs that create something or move money (orders, payments, bookings,
messages, sign-ups):

1. The client sends `Idempotency-Key: <random id>` (accept `X-Idempotency-Key`
   too).
2. The server hashes the request: method, path, sorted query, body, and the
   uploaded file names and sizes.
3. In one transaction, look up `(user, key, endpoint)` with a row lock:
   - **Not found:** insert it as `processing`, run the handler, and store the
     status code and response body as `completed`.
   - **Found, `processing`:** return `409 Conflict` ("still processing").
   - **Found, `completed`, same hash:** return the stored response. Don't run
     the handler again.
   - **Found, different hash:** return `422`. The key was reused for a
     different request.
4. Catch the unique-constraint error when two first requests race, and treat
   the loser as "found".
5. Keys expire (24 hours is typical). A scheduled job deletes expired rows.
6. On a handler error, store nothing, or mark the record failed, so the
   client can retry with the same key.

```python
# sketch
with transaction.atomic():
    rec = Record.objects.select_for_update().filter(user=u, key=k, endpoint=p).first()
    if rec is None:
        rec = Record.objects.create(user=u, key=k, endpoint=p, hash=h, status="processing")
    elif rec.status == "processing":
        return Response(status=409)
    elif rec.hash != h:
        return Response(status=422)
    else:
        return Response(rec.body, status=rec.code)
response = handler(request)
Record.objects.filter(pk=rec.pk).update(status="completed", code=response.status_code, body=response.data)
```

## Server: natural uniqueness

Keys aren't the only tool. Often the data has its own identity:

- A unique constraint on the natural key (`(user, product)`,
  `(stage, company)`), so a duplicate is impossible, not just unlikely.
- `get_or_create` / `INSERT … ON CONFLICT DO NOTHING` for "add if missing".
- Quantities and balances change inside a transaction with a row lock, or
  with an atomic update (`UPDATE … SET seats = seats - 1 WHERE seats > 0`).
- A webhook from a payment provider is stored by its event id, and an event
  id that has been seen before is acknowledged and ignored.

## Client: sending

- Generate the key with a cryptographically secure random source
  (`crypto.randomUUID()`, `Random.secure()`).
- Generate it once per user action, and **reuse the same key** on every
  retry of that action. A new key per retry defeats the point.
- Chat messages and offline actions carry a `client_id` set on the device.
  The server ignores a `client_id` it already has. Keep unsent items in an
  outbox and resend them on reconnect.

## Client: double taps

- While a submit is in flight, ignore new submits: `if (busy) return;`, then
  set `busy` before the first `await` and clear it in `finally`.
- Disable the button and show progress while busy
  (`onPressed: busy ? null : submit`).
- Navigate away or reset the form only after success.

## Scripts and commands

Any command that changes data must be safe to run twice:

- Default to a dry run that prints what would change. Change data only with
  an explicit `--apply`.
- Make the dry run do the real work inside a transaction and roll it back,
  so the database's own constraints are checked too.
- Match rows across databases on natural keys (slug, code,
  ticker + exchange), never on numeric ids. Ids differ between databases.
- Add what's missing and leave existing rows alone, unless the user asked
  for an update.
- Print a summary per table: created, already there, skipped and why.
- Test it: run it twice and assert the second run creates nothing.
- Never silently skip a row that couldn't be matched. Stop and list it, or
  skip it only behind an explicit flag.
