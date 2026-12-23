# Audit

A practical audit of a whole codebase, done in two passes: report first, fix
only what the user approves by number. Use it when the user asks to audit,
review or harden a project, not a single change. To review one change
instead, run the before-commit and security-review checklists.

The aim is the smallest change that solves each problem. No new abstractions
nobody asked for, and no rewriting working code to make it cleaner.

## Before you start

Read the README, the package manifest, the config and deployment files, and
the entry points. If the project already has a storyboard, read it and reuse
what still holds. If not, build one as you go: the findings are reported in
it (storyboard.md). Then tell the user:

- **Stack:** language, framework, package manager.
- **Purpose:** what the app does, in one or two sentences.
- **Exposure:** public internet, internal, or local only, and what you based
  that on (deploy config, proxy, ports, docs). If unsure, assume public.
- **Sensitive data:** payments, personal data, auth tokens, or none.
- **Commands:** the build, test, lint and type-check commands from the
  project's scripts or CI, and which ones you will use to verify changes.
- **Tests:** whether they exist and roughly what they cover.

Where the repo doesn't say, state your assumption and carry on. The user
corrects it if it's wrong.

Exposure sets severity: an unauthenticated route matters more on a public
app than on a local tool.

Without tests, never call a change "safe" or "functionally equivalent". Name
the riskiest changes instead, and where a quick test would help before
touching them.

### Scope

- Skip generated, vendored and build-output folders (`node_modules`,
  `vendor`, `dist`, `build`, generated clients, lockfiles as code).
- If the repo is too big to read fully, say which folders you covered and
  which you skipped. Cover code that handles auth, user input, payments and
  external calls first.

## Pass 1: find and report

Change no code in this pass.

Number every finding by section: `S1, S2…` security, `D1…` dependencies,
`R1…` duplication and reuse, `C1…` cleanups, `H1…` health, `P1…` product
design. The user
approves by number, so numbers never change once given.

For each finding give:

| Field | What goes in it |
| --- | --- |
| Where | File and line |
| What and why | One or two sentences: the problem and why it matters |
| Severity | Critical, High, Medium or Low (below) |
| Confidence | Confirmed or Suspected (below) |
| Fix | The suggested fix, and whether it changes behaviour |

**Severity:**

- **Critical:** exploitable now, or losing data now.
- **High:** exploitable under realistic conditions, or one routine mistake
  away from losing data or taking production down.
- **Medium:** a weakness that needs another failure to matter.
- **Low:** hygiene.

Design findings use the scale in product-design.md.

**Confidence:**

- **Confirmed:** you read the code path and traced how it is reached.
- **Suspected:** it matches a risky pattern, but you haven't verified it is
  reachable or exploitable.

Don't report a pattern match you haven't looked at. Raw HTML that renders a
hardcoded string is not a finding.

Use one table per section, sorted by severity. A section with no findings
gets one line saying so.

### 1. Security

This is the priority. Spend most of the effort here, against security.md.

Run the twenty checks in launch-audit.md. Each Fail or Partial becomes an `S`
finding that names its check. Then look for what the twenty don't cover:

- **Other injection:** shell commands, path traversal, and server-side
  requests to a URL the user controls. Trace the input from where it enters
  to where it is used.
- **Sensitive data** in logs, URLs, analytics or third-party calls.
- **Unsafe execution and web settings:** `eval` or templates built from
  untrusted input, CORS open to any origin with credentials, redirects to a
  URL taken from user input.

For a hardcoded secret, check whether it is in git history without printing
it (`git log --oneline -S '<variable name>'`), and tell the user it needs
rotating. Deleting the line doesn't fix a leaked key.

### 2. Dependencies

- Run the package manager's vulnerability scan (`npm audit`, `pnpm audit`,
  `pip-audit`, `bundle audit`, `cargo audit`, `govulncheck`, `dart pub
  outdated`…). List each advisory with its severity and whether a fix is
  available. If the scan can't run here, say so.
- List only the outdated packages, with current and latest versions, and
  mark which upgrades are major.

### 3. Duplication and reuse

- Logic or UI copied into two or more places (validation, API calls,
  formatting, transforms, components) where the copies will drift and cause
  bugs.
- Skip coincidental similarity, and anything where a shared piece would be a
  stretch.

### 4. Obvious cleanups

- Dead code, unused imports and variables, functions clearly too long or
  doing several jobs, misleading names.
- Obvious wins only. No architecture proposals.

### 5. Health checks

- Missing error handling around network and IO calls.
- Obvious performance problems: N+1 queries, unpaginated large lists.
- Anything else risky you noticed on the way, briefly.

### 6. Product design

Review the product as a senior product designer, as product-design.md says:
against the design if one exists, otherwise against what's built. Missing
screen states, dead-end flows, accessibility blockers, inconsistent
components and unclear copy. Mark each finding Seen or From code. For a
product with no screen (an API, CLI or library), review its names, errors,
help and docs instead.

### End of Pass 1

Put the findings in the storyboard: the twenty checks, the findings, the
design review and the fix plan each have a section. In the chat, give the
launch verdict, the number of findings by severity, and a short list of what
you would fix first and why. Propose a branch name for the fixes in the same message: asking for an audit with
fixes is asking for that branch, so the user's approval covers it (rule 1
in SKILL.md). Then stop and wait for the user to approve findings by number.

## Pass 2: fix what was approved

Fix only the findings approved by number. Create the branch first, unless
the user said to stay on the current one.

Make one commit per group, so each can be reverted on its own:

1. **Security fixes.** These may change behaviour on purpose. For each one,
   state exactly what changes for users or callers.
2. **Dependencies.** Apply patch and minor updates and update the lockfile
   with the package manager, never by hand. Don't apply major upgrades: list
   each with a one-line migration note.
3. **Design fixes.** These change what users see or do. For each one, say
   what changes on which screen. Flows, business copy, pricing display and
   anything legal stay proposals until the user decides.
4. **Cleanups.** Only the approved ones. They must not change behaviour.

After each group, run the build and the tests, and report the result with
the exact command. If something fails, stop and show the output before
going on. If a command can't run here, say so; don't assume it passes.

### Rules

- Don't change business logic without asking.
- A fix that needs a large rewrite or a breaking upgrade is flagged with a
  recommendation and left alone.
- If you find something Critical while fixing, stop and tell the user. Don't
  fold it into a commit silently.
- Never push without a yes (rule 3 in SKILL.md).

## Final summary

Add these to the end-of-task report in SKILL.md:

- Security issues fixed, by finding number, and what behaviour changed.
- Secrets that still need rotating. Rotation is the user's job: say so.
- Packages updated (old → new), and major upgrades deferred.
- Design fixes applied, by number, and what users now see.
- Cleanups applied, by number.
- What you verified by running it, and what you couldn't verify.
- Anything still waiting for the user's decision.
