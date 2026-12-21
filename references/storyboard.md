# Storyboards

A storyboard is one HTML page that explains a project to the person you work
for: what it does, how it is built, and where the risks are. Build one when
you enter a codebase you haven't mapped, and before any code in a new
project.

## Language

Use the language the user chose at the start (ask "Arabic or English?" if
nobody has). Arabic storyboards start from
[../assets/storyboard.ar.html](../assets/storyboard.ar.html), which is
already right-to-left. English ones start from
[../assets/storyboard.html](../assets/storyboard.html). Section titles,
descriptions and findings are all in the chosen language. Code, paths,
commands and product names stay as they are, left to right.

## Two kinds

| | Project storyboard | Plan storyboard |
| --- | --- | --- |
| When | First time in an existing codebase | A new project, before any code |
| Source | The code, configs, docs, git history | The user's idea and your questions |
| Ends with | Risks and gaps you found | Milestones, then a request for approval |

## Gather before you draw (project storyboard)

Read, don't guess. For each item, note the file paths you got it from.

1. **Purpose and users.** README, landing pages, marketing copy, route names.
2. **Repos and stack.** Every repo or package, its language, framework and
   versions (package.json, pubspec.yaml, requirements.txt, go.mod…).
3. **Features.** Walk the routes, screens and API endpoints. For each
   feature: what it does, where it lives (paths), what it depends on.
4. **Architecture.** Clients, API, workers and timers, databases, caches,
   storage buckets, third-party services, and how they connect.
5. **Data model.** The main tables or collections and their relations.
6. **Journeys.** Sign-up, sign-in, the main task, payment if any.
7. **Auth and permissions.** How users prove who they are, and how access is
   decided.
8. **Delivery.** Tests, CI, environments, how a commit reaches production,
   backups.
9. **Risks.** Security gaps, missing tests, single points of failure,
   uncommitted or stranded work, stale branches, outdated dependencies.

For a plan storyboard, ask the user only what you can't sensibly assume: who
it is for, the must-have features, the platforms, and any hard constraints
(deadline, budget, hosting, compliance). Propose the rest and mark it as a
proposal.

## Page sections

Use these, in this order. Drop a section only if it truly doesn't apply.

1. **Hero:** name, one-line purpose, the stack as small badges, and the date.
2. **At a glance:** 3–6 stat cards (repos, features, endpoints, screens,
   tests, environments).
3. **Features:** a card per feature with what it does, where it lives and
   what it touches. Group cards by area.
4. **Architecture:** a diagram of boxes and arrows (inline SVG or CSS grid,
   no images) showing clients, services, data stores and external services.
5. **Data model:** the main entities and their relations.
6. **User journeys:** numbered steps per journey.
7. **Security model:** auth, permissions, secrets handling, uploads.
8. **Delivery:** the pipeline from commit to production, and backups.
9. **Risks and gaps:** a table with severity, the finding, where it is, and
   the suggested fix. For a plan storyboard, open questions go here.
10. **Milestones** (plan storyboard): phases with their scope and a
    definition of done.

## Design rules

- One self-contained file: inline CSS, no external fonts, scripts or images,
  so it opens anywhere and leaks nothing. Start from the template for the
  chosen language.
- Modern and calm: a system font stack, generous spacing, rounded cards, a
  limited palette driven by CSS variables, and light and dark themes from
  `prefers-color-scheme`.
- Responsive: cards in an auto-fit grid, readable at 360 px wide.
- Accessible: real headings in order, enough contrast, text in the diagram
  as text, not pictures.
- Direction follows the language: the Arabic template already sets
  `lang="ar" dir="rtl"`. For other right-to-left languages, set them on the
  English template. Code and paths stay left to right.
- Facts over adjectives. Every claim should point to a file or a command.

## Never include

- Secrets of any kind: keys, tokens, passwords, connection strings,
  signing files, private hostnames or real IP addresses.
- Personal data of real users or customers.
- Contents of `.env` files. Name the variable, never its value.

## Where to save it

Ask the user before adding it to the repository. By default write it outside
the repo, or to a path that is ignored, and give the user the full path. If a
tool exists to publish or preview a page, offer it.
