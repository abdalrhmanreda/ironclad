# Debouncing, throttling and rate limits

Debounce waits until input stops. Throttle limits how often something runs.
Rate limits protect the server from abuse. Each one fixes a different
problem.

## Debounce: wait for a pause

Use it for search-as-you-type, autosave and live validation (for example,
"is this username free?").

- Bind the input to the live value so typing stays instant, and feed a
  debounced copy to the expensive part (the request, the filter).
- 250–350 ms suits typing. Up to 1 s suits autosave.
- Cancel the timer when the widget or component goes away.

```ts
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

```dart
class Debouncer {
  Debouncer(this.delay);
  final Duration delay;
  Timer? _timer;
  void call(void Function() action) {
    _timer?.cancel();
    _timer = Timer(delay, action);
  }
  void dispose() => _timer?.cancel();
}
```

## Stale responses

A slow old response must not overwrite a fast new one. Keep a generation
counter, or cancel the old request:

```dart
final gen = ++_generation;
final result = await api.search(query);
if (gen != _generation) return; // a newer search started; drop this one
```

On the web, use an `AbortController` per request and abort the previous one.

## Throttle: at most once per interval

Use it for scroll and resize handlers, analytics events, a "load more" on
scroll, and calls to third-party APIs with a usage policy.

- Put the throttle inside the service that calls the outside API, so every
  caller is covered without each caller remembering to throttle.
- Infinite scroll: ignore a page request while one is in flight, and stop
  when the server says there is no next page.

## Single flight

When many callers need the same thing at once, run it once and share the
result. The classic case is the access token: if five requests get a 401
together, one refresh call runs and all five wait for it.

```ts
let refreshInFlight: Promise<string> | null = null;
export function refreshToken() {
  refreshInFlight ??= doRefresh().finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}
```

Use a separate HTTP client for the refresh call, so its own failure can't
recurse through the 401 handler.

## Retries

- Retry only what can be retried: connection failures, timeouts, 502, 503,
  504 and 429. Never retry a 4xx validation error.
- Use exponential backoff with jitter, and a small cap (3 tries is typical).
- Retry a non-idempotent write only with its idempotency key.
- Honour `Retry-After`.
- Set explicit timeouts on every client: connect around 10–20 s,
  read/send around 30 s.

## Server rate limits

- Limit every endpoint that can be brute-forced or abused: sign-in, sign-up,
  password reset, verification codes, password change, contact forms.
- Count twice: per client IP, and per target account or email from any IP.
  The second stops distributed guessing. Keep it generous, because an
  attacker who fills it locks the real user out.
- Add a short burst limit to code sending (1/minute) on top of the hourly
  one.
- Keep the counters in a store shared by every worker (a database cache or
  Redis). Per-process memory multiplies the limit by the number of workers.
- Behind a proxy, trust exactly as many `X-Forwarded-For` hops as you have
  proxies. Trusting the whole header lets anyone fake their IP.
- Put a generous global per-user and per-IP ceiling on everything else, so
  data can't be scraped in bulk.
- Return `429` with `Retry-After`, and show the user a human message.
