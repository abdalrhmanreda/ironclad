# Storyboards

A storyboard is one HTML page that gives the person you work for the full
picture of a project. For an existing codebase it has two parts:

- **The report:** what state it is in. The launch verdict, the twenty
  security checks, every finding, the design review and the fix plan.
- **The project:** what it does, how it is built and how it runs.

A map with no report is unfinished. Build one when you enter a codebase you
haven't mapped, and before any code in a new project.

## Language

Use the language the user chose at the start (ask "Arabic, English, or
both?" if nobody has). There is one template,
[../assets/storyboard.html](../assets/storyboard.html), for all three. Set it
on `<html>`:

| Choice | Attributes |
| --- | --- |
| English | `lang="en" dir="ltr" data-langs="en"` |
| Arabic | `lang="ar" dir="rtl" data-langs="ar"` |
| Both | `lang="ar" dir="rtl" data-langs="ar en"` (or start in English) |

The template's own labels already exist in both languages and the inactive
one hides itself. Write your content in the chosen language with no `lang`
attribute. For "both", write each piece of text as a pair:
`<span lang="en">…</span><span lang="ar">…</span>`, and the page shows a
language switch. Code, paths, commands, table names and product names stay
as they are, left to right.

## Two kinds

| | Project storyboard | Plan storyboard |
| --- | --- | --- |
| When | First time in an existing codebase | A new project, before any code |
| Source | The code, configs, docs, git history | The user's idea and your questions |
| Report part | All of it | Risks only. The code doesn't exist yet, so there is nothing to check |
| Ends with | The verdict, and a fix plan the user approves by number | Open questions, then milestones and a request for approval |

## Gather the map (project storyboard)

Read, don't guess. For each item, note the file paths you got it from. On a
large codebase, map each repo in parallel if you can, then re-check yourself
the findings you will mark as checked.

1. **Purpose and users.** README, landing pages, marketing copy, route names.
2. **Repos and stack.** Every repo or package, its language, framework and
   versions (package.json, pubspec.yaml, requirements.txt, go.mod…).
3. **Features.** Walk the routes, screens and API endpoints. For each
   feature: what it does, where it lives (paths), and its status (below).
4. **Architecture.** Clients, edge (proxy, CDN), application services,
   workers and timers, databases, caches, storage buckets, third-party
   services, and how they connect.
5. **Data model.** The main tables or collections, their keys, relations and
   unique constraints.
6. **Journeys.** Sign-up, sign-in, the main task, payment if any: which part
   talks to which, in order. Note the design mistakes you meet on the way:
   missing states, dead ends, unclear copy, accessibility gaps
   (product-design.md).
7. **Security.** How users prove who they are, how access is decided and
   where it is enforced, rate limits, uploads, secrets. If there are roles,
   the role × permission matrix, read from the code that defines it.
8. **API inventory.** Every endpoint with its method, path, who may call it
   and its rate limit. Generate it from the router or framework (for
   example a script over the URL resolver) rather than by hand, and say how
   you counted.
9. **Delivery and operations.** CI steps, environments and which branch
   deploys where, how migrations run, rollback, backups, and every
   scheduled job with its time and time zone, including ones installed but
   not enabled.
10. **Git health.** For each repo: current branch, uncommitted files,
    unpushed commits, number of branches, stale or unmerged ones, last
    commit.
11. **Configuration.** Every environment variable by name: required or not,
    which repo reads it, what it controls. Never the value. Then every
    outside service and what data is sent to it.
12. **Code health.** Tests per area, the largest files.
13. **Runbook.** The commands the repo documents for running locally,
    testing, deploying, rolling back and restoring a backup.
14. **Glossary.** The project's own domain words and the table or file each
    maps to.

## Run the reports (project storyboard)

With the map in hand, run every review below without waiting to be asked.
They only read: change no code, whatever you find.

1. **Launch audit.** The twenty checks in launch-audit.md, each with a status
   and evidence.
2. **Codebase audit.** Pass 1 of audit.md: security beyond the twenty,
   dependencies, duplication, cleanups and health. Health includes missing
   tests, single points of failure, uncommitted or stranded work, and stale
   branches. No automatic daily backup of a production database is a High
   finding, and one of the things to do first.
3. **Design review.** product-design.md: against the design if one exists,
   otherwise against what's built. Say which, and whether you saw the
   screens or only read the code.

Number the findings `S`, `D`, `R`, `C`, `H` and `P` as audit.md says, and use
the same numbers in the chat, the page and later commits. If a review
couldn't run, or you skipped part of the codebase, say so on the page.

## Plan storyboards

For a plan storyboard, ask the user only what you can't sensibly assume: who
it is for, the must-have features, the platforms, and any hard constraints
(deadline, budget, hosting, compliance). Propose the rest and mark it as a
proposal. Sections that describe running code (launch audit, design review,
fix plan, API inventory, git health, configuration, code health, runbook)
become the planned version or are dropped. The security model then says how
the design will pass each of the twenty checks that applies.

## Evidence rules

The page is only useful if it can be trusted. Facts over adjectives: every
claim points to a file, a command, or a count you ran.

- **Feature status.** Live: reachable by users and wired end to end. Beta:
  reachable but marked experimental or behind a flag. Partial: one side
  exists without the other (an API with no screen, a setting nothing reads).
  Unused: no route, import or caller reaches it.
- **Check status.** Pass, Partial, Fail, Not applicable or Need info, as
  launch-audit.md defines them. No Pass without a file or setting to cite.
- **Checked mark (✓) on a finding.** This is audit.md's "Confirmed": only
  when you read the code that proves it yourself while drawing the page. A
  finding from a subagent, a tool or a doc stays unmarked until you have.
- **Severity.** Critical, High, Medium or Low, as audit.md defines them
  (product-design.md for design findings).
- **Area scores (1–5).** Score from what you found, and write the reason
  next to it.

  | Score | Meaning |
  | --- | --- |
  | 5 | Nothing above Low found, and the area has automated checks |
  | 4 | Medium findings only, checks exist |
  | 3 | One High finding, or important checks are missing |
  | 2 | A Critical finding, or several High ones |
  | 1 | Broken or absent |

- **Evidence snippets** under a finding: two or three lines of code that show
  the problem. Never a secret, a host, a real IP or personal data, even if
  that is what the code contains: describe it instead.

## Page sections

The template has these in order. Keep the core ones. Drop an optional one
only when there is nothing true to put in it.

1. **Hero** (core): name, purpose, stack, then kind, repos, revision
   (branch@commit), date and size as stat tiles.
2. **Summary** (core): the launch verdict with the twenty checks at a glance,
   a two-sentence verdict on the project, area scores, and the three things
   to do first.

The report (project storyboards):

3. **Launch audit** (core): the twenty checks, each with status, severity,
   evidence and a one-line note that links to its finding.
4. **Findings** (core, plan storyboards too): everything found, worst first,
   each with its number, severity, location, what could happen, evidence,
   fix, and how to check the fix. Filters by severity and kind.
5. **Design review** (core, unless the product has no screen): which mode,
   every screen against its states, and notes on accessibility, consistency,
   copy, and languages and themes.
6. **Fix plan** (core): every finding worth fixing, in order, with its size
   and whether it blocks the launch. The user ticks the ones they approve
   and the page writes the reply.

The project:

7. **Features** (core): a register grouped by area, each row with its repo
   colour, paths and status. Repo and status filters.
8. **Architecture** (core): lanes for clients, edge, application, data and
   external services. Every node has `data-id`, every line `data-from` and
   `data-to`, so pointing at a box traces its connections. Dashed lines are
   scheduled or asynchronous.
9. **Data model** (core): groups of tables with keys and relations.
10. **Journeys** (core): sequence diagrams, one per journey.
11. **Security model** (core): identity, access, limits, files and secrets,
    and the permission matrix if there are roles. How it is built; the launch
    audit says how well.
12. **API inventory** (optional): grouped by area, with method, path, who
    and limit.
13. **Delivery and operations** (core): pipeline, environments, backups,
    scheduled jobs on a 24-hour clock, git health.
14. **Configuration** (core): environment variables by name, and data that
    leaves the system.
15. **Code health** (core): dependencies with advisories or major upgrades,
    tests per area, largest files.
16. **Runbook** (core): commands with copy buttons.
17. **Glossary** (core).
18. **Next steps** (core for plans, optional after a fix plan): phases, each
    with scope and a "done when" check.

## Building the page

- Copy the template's `<head>` (style and the small script in it) and the
  closing `<script>` exactly. Change only the body content, the `<title>`
  and the `<html>` attributes.
- For a large page, write the body in parts and join them with file
  operations instead of producing one huge reply.
- Generate long, regular parts (endpoint tables, permission matrices,
  environment variables) with a script from the source, not by hand.
- Use the provided pieces: copy a row, item, node or message to add more.
  Repo colours are `data-repo="a"` to `"d"`. Gauges take the same number in
  `data-s`, `--s` and `aria-label`. Bars take `--v` and `--max`. Clock marks
  take `--h` (13.5 is 13:30) or `--from`/`--to`.
- Every searchable thing carries `data-item`. Filters read `data-repo`,
  `data-status`, `data-check`, `data-sev` and `data-kind` on those items.
- A check row needs two attributes, and the page writes the words in both
  languages: `data-check` (`pass`, `partial`, `fail`, `na`, `unknown`) and,
  for `partial`, `fail` and `unknown`, `data-risk` (`critical`, `high`,
  `medium`, `low`). Rows start as `unknown`, so a check you forgot never looks passed.
- The verdict is `data-verdict="not-yet"` or `"ready"`, by the rule in
  launch-audit.md. The page counts the checks and findings itself, and turns
  "ready" back to "not-yet" while a Critical or High finding or check is
  open.
- In the fix plan, `data-blocks` is `yes` for every Critical and High finding
  and `no` for the rest, the same rule as the verdict.
- When a finding is fixed and verified, keep it, add `data-state="fixed"` to
  it, and take its row out of the fix plan. The page marks it as fixed and
  stops counting it.
- Give each finding its number as its `id` (`id="S1"`), and link to it from
  checks, scores and the fix plan (`<a href="#S1">S1</a>`). In the fix plan,
  the checkbox `value` is the same number.
- In the SVG diagram, give Arabic text `style="direction:rtl"` so mixed
  Arabic and Latin words keep their order. With `direction:rtl`,
  `text-anchor="start"` puts the text's right edge at `x`.
- In Arabic text, wrap a Latin run that has slashes or symbols (an HTTP
  call such as `POST /api/items/`, a command) in `<bdi dir="ltr">` or
  `<code>`, or the browser moves the slashes to the wrong end.

## Design rules

- One self-contained file: inline CSS and inline script only, no external
  fonts, scripts, images or requests, so it opens anywhere and leaks
  nothing.
- Everything stays readable without JavaScript: controls that need it are
  hidden until it runs, and all content is visible by default.
- Light, dark and automatic themes; printing opens every collapsed part.
- Responsive down to 360 px. Wide tables and diagrams scroll inside their
  own box.
- Accessible: real headings in order, visible focus, text in diagrams as
  text, not pictures.

## Never include

- Secrets of any kind: keys, tokens, passwords, connection strings,
  signing files, private hostnames or real IP addresses.
- Personal data of real users or customers, including names and emails of
  team members found in the code.
- Contents of `.env` files. Name the variable, never its value.

## Where to save it

Ask the user before adding it to the repository. By default write it outside
the repo, or to a path that is ignored, and give the user the full path. If a
tool exists to publish or preview a page, offer it. A storyboard that lists
security findings is for the team only: say so when you hand it over.
