# Flutter

## Structure

Feature-first:

```
lib/
  app/                 app widget, routes, startup
  config/              colors, themes, routes, constants
  core/                network, storage, di, errors, l10n, widgets, utils
  features/
    <feature>/
      data/            models, data sources, repositories
      logic/           cubits and their states
      ui/
        screens/
        widgets/
```

- Add a `domain/` layer (entities, use cases, repository interfaces) when the
  app is large or has several data sources. Write the layering rules down
  (who may import whom) and check them in CI.
- Several apps that share code: a pub workspace (monorepo) with `apps/*` and
  `packages/<name>_core`. Don't copy the core between apps.
- The core never depends on a vendor SDK directly. Inject it (the push
  token provider, the analytics sink), so the core stays testable.
- Doc comments (`///`) on core classes explain why a decision was made.

## State and dependency injection

- `flutter_bloc` with Cubits. A state is immutable (freezed or `copyWith`),
  with explicit `loading`, `success`, `empty` and `failure` cases.
- `get_it`, optionally with `injectable`. Services and clients are lazy
  singletons, cubits are factories. Register everything in one place at
  startup.
- Widgets don't call APIs. They call a cubit, which calls a repository.
- Signed-in data lives in a `get_it` scope that sign-out pops. More on
  singletons, scopes and repositories in design-patterns.md.

## Networking

- One `Dio` instance built in one place, with:
  - explicit timeouts (connect about 10–20 s, send/receive about 30 s)
  - an interceptor that adds auth, locale, app version and device id
    headers
  - central handling of 401 (sign out once, guarded so parallel failures
    don't trigger it again, and skipped when the token is already stale),
    403 (account disabled), and 503 (maintenance screen)
  - `PrettyDioLogger` in debug builds only, with headers off
- Map every failure to one exception type with a kind (`offline`, `timeout`,
  `server`, `malformed`, `cancelled`, `unauthorized`) and an `isRetryable`
  flag. Repositories return `Result<T>` or `Either<Failure, T>`. Never
  return raw `DioException` to the UI.
- Token refresh: a separate `Dio` for the refresh call, a single in-flight
  refresh future shared by every waiting request, rotate the refresh token,
  then replay the original request once.
- Retry connection failures with backoff (for example 700 ms × attempt, 3
  tries). Retry POSTs only with their idempotency key (see
  idempotency.md).
- Base URL and other non-secret config from `--dart-define`
  (`String.fromEnvironment('API_BASE_URL')`), with flavors or define files
  per environment.
- Test the network layer with a fake `HttpClientAdapter`.

## Idempotency and repeated taps

- Busy guard on every submit: `if (_busy) return;`, set it before the first
  `await`, clear it in `finally`, and `onPressed: _busy ? null : _submit`.
- POSTs that create things send `Idempotency-Key` from `Random.secure()` and
  keep the same key on retry.
- Chat and offline actions: a `client_id` per item, an outbox that survives
  restarts, and server-side dedup on `client_id`.
- Bookings and counters on Firestore go through `runTransaction`.

## Debounce and throttle

- Search fields: a debounce of 300–350 ms (a small `Debouncer` class in
  `core/utils`, cancelled in `dispose`).
- A generation counter, so a late old response can't overwrite a newer one.
- Throttle calls to rate-limited third-party APIs inside the service itself.
- Pagination: one page request in flight at a time, and stop at the last
  page.

## Security

- Tokens in `flutter_secure_storage`. Non-secret settings (tenant, device id,
  theme) in `shared_preferences`. On web, prefix storage keys per app, so two
  apps on one origin don't clobber each other.
- No secrets in the app. Anything bundled, including an `.env` loaded with
  `flutter_dotenv`, `--dart-define` values and Firebase configs, can be
  extracted from the binary. Firebase client configs are identifiers, not
  secrets: protect the data with security rules and App Check, and restrict
  API keys by app.
- The server decides access. The app only renders what it's allowed to.
- Sensitive screens: `FLAG_SECURE` on Android (no screenshots or recents
  preview), the iOS equivalent where needed, and a biometric lock
  (`local_auth`) for the app or for sensitive actions.
- Release builds: `--obfuscate --split-debug-info=build/symbols`, with the
  symbols uploaded to the crash reporter (Sentry or Crashlytics).
- Consider certificate pinning and root or jailbreak detection for finance,
  health or identity apps.
- `.gitignore`: `key.properties`, `*.jks`, `*.keystore`, `*.p8`,
  `fastlane/secrets`, `.env*`. Commit a `key.properties.example`.
- Firestore: the rules are the backend. Keep them in the repo with tests
  (emulator) for every collection.

## UI, language and theme

- Arabic-first and RTL-correct, with other languages alongside: gen-l10n ARB
  files or easy_localization. A CI script checks every locale has the same
  keys.
- Colors and typography only through the theme (`context.colors`,
  `context.typography`). A script fails CI on hard-coded colors.
- `flutter_screenutil` or a responsive framework for sizes.
  `google_fonts` (or bundled fonts) for type.
- Skeleton or shimmer loaders, and empty, error and retry states on every
  screen.
- Routing: `go_router`, or one typed route table. No string routes spread
  around.

## Offline and data

- When the app must work offline, the local database (drift or sqflite) is
  the source of truth, and an outbox syncs changes when online. Document the
  sync rules.
- Load-more pagination from the API's `count` and `next`.

## Notifications, location and services

- Push: `firebase_messaging` with `flutter_local_notifications` for
  foreground display. Ask permission at a moment that makes sense.
- Location: `geolocator`, with permission rationale and graceful denial.
  Maps: `flutter_map` with a tile provider whose usage policy you follow.
- Crash reporting (Sentry) and remote config where you need to switch things
  off without a release.

## Quality and release

- `flutter analyze` at zero issues. `flutter_lints`, or stricter
  (`very_good_analysis`).
- Unit tests for cubits and repositories, widget tests for key screens, and
  golden tests for design-critical widgets.
- Codegen (`freezed`, `json_serializable`, `drift`, `injectable`) through one
  script. Never hand-edit generated files.
- CI: `flutter pub get --enforce-lockfile` → `flutter analyze` →
  `flutter test`. Release with fastlane (Android and iOS lanes), signing
  secrets from the CI secret store.
- App identity (`package_rename`, `flutter_launcher_icons`,
  `flutter_native_splash`) is configured in pubspec, not done by hand.
