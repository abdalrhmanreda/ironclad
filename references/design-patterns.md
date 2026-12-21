# Design patterns

Use a pattern to solve a problem you can name in this code. Don't add one in
case it's needed later. Each section says when the pattern earns its place
and how it goes wrong.

## Dependency injection and singletons

- Build shared objects in one place at startup (a composition root) and hand
  them to the code that needs them. Code asks for what it needs. It doesn't
  build its own clients.
- **Singleton** is right for things that are expensive or must be shared and
  hold no per-user state: the HTTP client, the database pool, the logger,
  config, a cache.
- **Never put per-user or per-session state in a singleton.** It survives
  sign-out and leaks between accounts, or between requests on a server.
- Make singletons through the container, not a static `instance` field.
  Tests can then swap them for fakes.
- **Flutter with `get_it`** (optionally `injectable`):
  - `registerLazySingleton`: API clients, `Dio`, repositories and services.
  - `registerFactory`: cubits and blocs, so every screen gets fresh state.
  - `registerSingletonAsync` plus `await getIt.allReady()`: anything that
    needs async setup (preferences, a local database).
  - Signed-in data goes in a scope: `pushNewScope` after sign-in and
    `popScope` on sign-out, so nothing from the last account survives.
  - Resolve `getIt<T>()` where a screen or `BlocProvider` is created, not
    deep inside widgets. Call `getIt.reset()` between tests.
- **Backend:** one client per process, created lazily from config: a module
  function in Django, `Depends` in FastAPI, a provider in NestJS. Expose a
  factory so tests can build one with fake settings.

## Repository

- One repository per data boundary (an aggregate, or a remote source). It
  hides HTTP, SQL, cache and mapping, and returns domain models plus a
  `Result` or failure type, never raw DTOs or transport exceptions.
- The UI and state layer talk only to repositories, or to use cases above
  them.
- Don't wrap an ORM in a repository that only forwards each call. On a
  backend the ORM already is the data layer. Add a repository when it
  hides real work: several sources, caching, or mapping.

## Adapter and facade for outside services

- Put every vendor SDK (payments, push, analytics, storage, email, AI)
  behind a small interface you own. Swapping providers then means a new
  adapter, and tests use a fake.
- The adapter turns vendor errors into your own failure types.

## Strategy instead of growing `if` chains

- When behaviour depends on a kind (payment method, export format, pricing
  rule, sign-in provider), register one strategy per kind in a map built in
  one place. Adding a kind means adding an entry, with no edits scattered
  across the code.

## Factory

- Choose an implementation from config in one function. For example: the
  storage backend from environment variables, a real or fake client per
  flavor. The rest of the code never reads that config.

## State machine for statuses

- Orders, subscriptions, tickets, payments: list the allowed transitions in
  one place and enforce them on the server. Every change goes through one
  function that checks the move, writes it and records who made it.
- The client only shows the actions the current state allows. The server
  still rejects anything else.

## Interceptors and middleware for cross-cutting work

- Auth headers, locale, retries, logging, timing and error mapping belong in
  one interceptor or middleware, not repeated in every call.

## Side effects after commit

- Send emails, push notifications and webhooks after the transaction
  commits (for example `transaction.on_commit`, or an outbox table a worker
  drains). A rollback must not leave a message already sent.
- Prefer explicit calls to framework signals or hooks for business logic.
  Hidden listeners make the flow hard to follow and to test.

## Use cases (commands)

- When a screen or endpoint does more than one step of real logic, put it
  in a use case: one class or function per action, such as
  `SubmitPaymentReceipt`. Its inputs are plain data, and it owns the
  transaction.

## Warning signs

- A file past about 800 lines, or a class that does many things: split it
  by responsibility.
- `getIt<T>()`, or another global lookup, sprinkled through widgets and
  helpers.
- Global mutable state, or a singleton that holds the current user.
- An interface with one implementation, no fake and no second use in sight:
  inline it until it is needed.
- A pattern chosen because it is a pattern, with no problem it solves here.
