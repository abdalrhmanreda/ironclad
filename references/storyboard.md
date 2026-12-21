# Storyboards

A storyboard is one HTML page that explains a project to the person you work
for: what it does, how it is built, how it runs, and where the risks are.
Build one when you enter a codebase you haven't mapped, and before any code in
a new project.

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
| Ends with | Risks you found, then next steps | Open questions, then milestones and a request for approval |

## Gather before you draw (project storyboard)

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
   (product-design.md). Say whether a design file exists.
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
12. **Code health** (optional). Tests per area, the largest files.
13. **Risks.** Security gaps, missing tests, single points of failure,
    uncommitted or stranded work, stale branches, outdated dependencies,
    and product design mistakes (rated as in product-design.md).
    No automatic daily backup of a production database is a High risk, and
    one of the things to do first.
14. **Runbook.** The commands the repo documents for running locally,
    testing, deploying, rolling back and restoring a backup.
15. **Glossary.** The project's own domain words and the table or file each
    maps to.

For a plan storyboard, ask the user only what you can't sensibly assume: who
it is for, the must-have features, the platforms, and any hard constraints
(deadline, budget, hosting, compliance). Propose the rest and mark it as a
proposal. Sections that describe running code (API inventory, git health,
configuration, code health, runbook) become the planned version or are
dropped.

## Evidence rules

The page is only useful if it can be trusted. Facts over adjectives: every
claim points to a file, a command, or a count you ran.

- **Feature status.** Live: reachable by users and wired end to end. Beta:
  reachable but marked experimental or behind a flag. Partial: one side
  exists without the other (an API with no screen, a setting nothing reads).
  Unused: no route, import or caller reaches it.
- **Checked mark (✓) on a risk.** Only when you read the code that proves it
  yourself while drawing the page. A finding from a subagent, a tool or a
  doc stays unmarked until you have.
- **Severity.** High: an attacker or a routine mistake can expose data,
  take over access, lose data or take production down. Medium: weakens a
  defence, or fails in a way someone will notice. Low: hygiene and drift.
- **Area scores (1–5).** Score from what you found, and write the reason
  next to it.

  | Score | Meaning |
  | --- | --- |
  | 5 | Nothing above Low found, and the area has automated checks |
  | 4 | Medium findings only, checks exist |
  | 3 | One High finding, or important checks are missing |
  | 2 | Several High findings |
  | 1 | Broken or absent |

- **Evidence snippets** under a risk: two or three lines of code that show
  the problem. Never a secret, a host, a real IP or personal data, even if
  that is what the code contains: describe it instead.

## Page sections

The template has these in order. Keep the core ones. Drop an optional one
only when there is nothing true to put in it.

1. **Hero** (core): name, purpose, stack, then kind, repos, revision
   (branch@commit), date and size as stat tiles.
2. **Summary** (core): a two-sentence verdict, area scores, and the three
   things to do first.
3. **Features** (core): a register grouped by area, each row with its repo
   colour, paths and status. Repo and status filters.
4. **Architecture** (core): lanes for clients, edge, application, data and
   external services. Every node has `data-id`, every line `data-from` and
   `data-to`, so pointing at a box traces its connections. Dashed lines are
   scheduled or asynchronous.
5. **Data model** (core): groups of tables with keys and relations.
6. **Journeys** (core): sequence diagrams, one per journey.
7. **Security** (core): identity, access, limits, files and secrets, and
   the permission matrix if there are roles.
8. **API inventory** (optional): grouped by area, with method, path, who
   and limit.
9. **Delivery and operations** (core): pipeline, environments, backups,
   scheduled jobs on a 24-hour clock, git health.
10. **Configuration** (core): environment variables by name, and data that
    leaves the system.
11. **Code health** (optional): tests per area, largest files.
12. **Risks** (core): worst first, each with severity, location, evidence
    and fix. The page counts them and filters by severity.
13. **Runbook** (core): commands with copy buttons.
14. **Glossary** (core).
15. **Next steps** (core): phases, each with scope and a "done when" check.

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
  `data-status` and `data-sev` on those items.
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
