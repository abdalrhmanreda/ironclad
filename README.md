# ironclad

**A senior software engineer and a senior product designer for your AI
agent, on any stack.** One skill, also served as an MCP server, that makes
Claude, Codex, Antigravity, Cursor and other agents build software that is
correct, secure, verified and usable:

- **Arabic, English, or both.** The first thing the agent asks is which
  language you want. Plans, storyboards and reports follow your answer; code
  stays in English.
- **Storyboard first, and it's a full report.** On an unfamiliar codebase, the
  agent maps it, reviews it, and hands you one modern HTML page: a launch
  verdict, twenty security checks, every finding with its fix, a design
  review and a fix plan, then every feature, the architecture, the data and
  the journeys. Tick the fixes you approve and the page writes the reply. On
  a new project it storyboards the plan before writing code.
- **Launch audit.** Twenty security checks before real users arrive:
  sign-in, secrets, database rules, injection, prices, access control, IDOR,
  webhooks, uploads, prompt injection, leaked secrets in git history and
  more. Each one gets a status with evidence, and what the agent can't see is
  "need info", never a pass. It ends with a verdict: ready, or not yet and
  exactly what to fix first.
- **Git discipline.** No surprise branches, no stranded commits, no pushes to
  deploying branches without a yes, and a clear git report at the end of every
  task.
- **Verified work.** It runs what CI runs before it says "done", and reports
  failures as failures.
- **Senior product designer.** The agent checks the product the way a
  senior designer would. If there's a design (design files, mockups, a design
  system), it reviews the design and checks the build against it. If there
  isn't, it reviews what's built: flows, every screen state (empty, loading,
  error), forms, risky actions, accessibility, consistency, copy, right to
  left and dark mode. For APIs and CLIs it reviews names, errors and docs.
  Findings are numbered and ranked; it fixes only what you approve.
- **Full design audit.** Ask for one and it reviews every screen, text and
  component, then hands you an interactive HTML report: scores, before and
  after mockups you can click through, a design system, and a roadmap from P0
  to P3. It changes nothing in the app until you approve.
- **Two-pass audit.** Ask it to audit a codebase and it first tells you the
  stack, exposure, sensitive data and test coverage, then reports numbered
  findings (security, dependencies, duplication, cleanups, health, product
  design) with
  severity and confidence, and changes nothing. It fixes only the findings
  you approve by number, one commit per group, running the build and tests
  after each.
- **Idempotency.** Idempotency keys, double-tap guards, outboxes, and scripts
  that are safe to run twice.
- **Debounce, throttle and rate limits.** Search inputs, stale responses,
  single-flight token refresh, retries with backoff, and brute-force limits per
  IP and per account.
- **Security.** Permission-based authorization, token storage, secrets,
  upload validation, headers and CSP, container and server hardening,
  dependency audits, and verified backups with an off-server copy.
- **Data operations.** Dry runs, natural-key transfers, migrations, deletes and
  restores without surprises. If a database has no automatic daily backup,
  the agent says so and offers to set one up.
- **Design patterns.** When a pattern earns its place: DI and singletons
  (`get_it` scopes in Flutter), repositories, adapters for outside services,
  strategies, status state machines, side effects after commit.
- **Any stack, with stack notes.** The rules are general and apply to any
  language or framework; on any stack the agent also follows the project's
  own conventions. Extra notes cover REST backends, React/Next.js frontends
  and Flutter apps (feature-first, Cubit, Dio, secure storage, RTL-first
  localization, release hardening).

**Website:** [abdalrhmanreda.github.io/ironclad](https://abdalrhmanreda.github.io/ironclad/) · [العربية](#بالعربي)

## What's inside

```
SKILL.md                  the skill: core rules and when each reference applies
references/
  storyboard.md           how to map a project and build its storyboard
  git-workflow.md         branches, commits, pushing, merging old branches
  engineering.md          code, config, APIs, database, verification, jobs
  idempotency.md          keys, natural uniqueness, client guards, scripts
  debounce-throttle.md    debounce, stale responses, single flight, retries, rate limits
  security.md             authz, tokens, secrets, uploads, web, servers, backups, privacy
  data-ops.md             migrations, transfers, daily backups, deletes, restores, environments
  design-patterns.md      DI and singletons (get_it), repositories, adapters, strategies, state machines
  web.md                  stack notes: web backends (Django/DRF) and frontends (Next.js)
  flutter.md              stack notes: Flutter structure, networking, security, UI, release
  product-design.md       design review with or without a design file: flows, states, a11y, copy
  design-audit.md         full design audit: every screen, scores, a design system, an interactive HTML report
  audit.md                two-pass codebase audit: numbered findings, then approved fixes
  launch-audit.md         twenty security checks before launch, and a verdict
  checklists.md           new project, commit, push, launch, deploy, data change, release
assets/storyboard.html    storyboard template: the full report and the project map, in
                          English, Arabic (RTL) or both, light/dark, search, filters, print
mcp/server.js             the MCP server
docs/index.html           the landing page (GitHub Pages)
```

## Install as a skill

It's a plain `SKILL.md` folder, so any agent that supports skills can load it.
Clone it into the folder your tool reads, for all your projects:

| Tool | Folder |
| --- | --- |
| Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode | `~/.agents/skills/ironclad` |
| Antigravity (IDE, app and CLI) | `~/.gemini/config/skills/ironclad` |
| Claude Code | `~/.claude/skills/ironclad` |

```bash
git clone https://github.com/abdalrhmanreda/ironclad.git ~/.agents/skills/ironclad
```

**Using more than one?** Keep that one copy and link the others to it, so one
pull updates them all:

```bash
mkdir -p ~/.claude/skills ~/.gemini/config/skills
ln -s ~/.agents/skills/ironclad ~/.claude/skills/ironclad
ln -s ~/.agents/skills/ironclad ~/.gemini/config/skills/ironclad
```

If one of those folders already has ironclad, keep it and link the others to
it instead. On Windows, clone it into each folder.

**For one project only,** clone it into `.agents/skills/ironclad` inside the
project (`.claude/skills/ironclad` for Claude Code). Use a real copy there:
Antigravity's CLI didn't load a link that points outside the project.

**In Codex, call it by name:** `$ironclad`. Since 0.176.0 Codex CLI picks
skills by name only and leaves out their descriptions, so it won't start this
one by itself. To have it used on every task, add
[the lines below](#use-it-on-every-task) to `AGENTS.md`.

Update later with `git -C <folder> pull`.

## Install as an MCP server

Requires Node.js 18 or newer. The server runs over stdio and needs no keys.

**Claude Code:**

```bash
claude mcp add ironclad -- npx -y github:abdalrhmanreda/ironclad
```

**Antigravity** (the CLI writes the settings file that the IDE and the app read
too):

```bash
agy mcp add ironclad -- npx -y github:abdalrhmanreda/ironclad
```

Without the CLI, open **Manage MCP Servers → View raw config** in the IDE and
add the JSON below to `~/.gemini/config/mcp_config.json`.

**Claude Desktop** (`claude_desktop_config.json`), **Cursor**
(`.cursor/mcp.json`) and **Windsurf** (`mcp_config.json`):

```json
{
  "mcpServers": {
    "ironclad": {
      "command": "npx",
      "args": ["-y", "github:abdalrhmanreda/ironclad"]
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "ironclad": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:abdalrhmanreda/ironclad"]
    }
  }
}
```

**Codex CLI** (`~/.codex/config.toml`):

```toml
[mcp_servers.ironclad]
command = "npx"
args = ["-y", "github:abdalrhmanreda/ironclad"]
```

### What the server offers

| Kind | Name | Use |
| --- | --- | --- |
| Tool | `ironclad_guide(topic)` | The standards for one topic: `overview`, `storyboard`, `security`, `product-design`, `design-audit`, `audit`, `launch-audit`, `flutter`… |
| Tool | `ironclad_checklist(stage)` | A checklist: `new-project`, `before-commit`, `before-push-or-merge-to-a-deploying-branch`, `before-launch`, `after-deploy`, `data-change`, `security-review`, `design-review`, `flutter-release`, `end-of-task` |
| Tool | `ironclad_storyboard_template(language)` | The HTML template, set up for `en`, `ar` or `both` |
| Tool | `ironclad_search(query)` | Every rule that mentions a word |
| Resource | `ironclad://skill`, `ironclad://references/{topic}`, `ironclad://assets/storyboard.html` | The same files, for clients that read resources |
| Prompt | `storyboard_project(language)`, `storyboard_plan(idea, language)`, `review(focus, language)`, `audit(scope, language)`, `launch_audit(launch, language)`, `design_review(design, language)` | Ready-made starts. `storyboard_project` maps and reviews the codebase; `review` checks the current change; `audit` runs the two-pass audit on the whole codebase; `launch_audit` runs the twenty checks and gives a verdict; `design_review` reviews the product as a senior designer, with or without a design file. Leave `language` empty and the agent asks first |

## Use it on every task

Add this to the project's `AGENTS.md` (Codex, Antigravity, Cursor and most
others) or `CLAUDE.md` (Claude Code).

If you installed the skill:

```markdown
Use the `ironclad` skill on every task in this repo. Read its SKILL.md before
your first change, then the reference for what you're working on. Run its
checklist before you commit, push or say you're done.
```

If you installed the MCP server:

```markdown
Follow the ironclad standards. Before your first change in this repo, call
`ironclad_guide` with `overview`, then the topic you're working on. Run
`ironclad_checklist` before you commit, push or say you're done.
```

## Use it

- "Storyboard this project for me."
- "I want to build a bus tracking app for schools. Storyboard it first."
- "Review this change with ironclad, focus on security."
- "Audit this codebase with ironclad. Report first, fix only what I approve."
- "We launch next week. Run the launch audit and tell me if we're ready."
- "Review the design of this app. There's no design file, just what's built."
- "Move these tables from staging to production without duplicates."

The agent asks "Arabic, English, or both?" before it plans anything, then
works in your answer. The standards themselves are in English, which agents follow most
reliably.

## Develop

```bash
npm install
npm test        # starts the server and checks every tool, resource and prompt
```

The Markdown files are the single source of truth. The server reads them at
start, so editing a reference needs no code change. Keep references free of
anything specific to one company or product.

## Contributing

Issues and pull requests are welcome. A good rule comes from a real incident
or a real review finding, says *why*, and is short enough to follow.

## License

[MIT](LICENSE)

---

## بالعربي

**ironclad** هي skill للـ AI coding agents، وكمان MCP server، بتخلي Claude وCodex
وAntigravity وCursor وغيرهم يشتغلوا زي senior software engineer وsenior product
designer مع بعض، على أي stack:

- **عربي أو إنجليزي أو الاتنين:** أول حاجة الـ agent بيسألها: عربي، إنجليزي، ولا
  الاتنين؟ وبعدها كل الخطط والستوري بورد والتقارير بلغتك، والكود يفضل بالإنجليزي.
- **الـ Storyboard الأول، وهو تقرير كامل:** لما الـ agent يدخل على مشروع، يفهمه
  ويراجعه ويعملك صفحة HTML واحدة: جاهز للإطلاق ولا لأ، وعشرين فحص أمان، وكل
  ملاحظة بالحل بتاعها، ومراجعة الديزاين، وخطة الإصلاح، وبعدها كل الـ features
  والـ architecture والداتا. علّم على اللي موافق عليه والصفحة تكتبلك الرد. ولو
  مشروع جديد، يعمل storyboard للخطة قبل أي كود.
- **فحص الإطلاق (Launch audit):** عشرين فحص أمان قبل ما المستخدمين يدخلوا: تسجيل
  الدخول، الأسرار، قواعد الداتابيز، الـ injection، الأسعار، الصلاحيات، الـ IDOR،
  الـ webhooks، رفع الملفات، الـ prompt injection، والأسرار المسربة في تاريخ git
  وغيرهم. كل فحص بحالة ودليل، واللي الـ agent مش شايفه يبقى "محتاج معلومة"
  وعمره ما يتحسب سليم. وفي الآخر: جاهز، أو لسه وإيه اللي يتصلح الأول بالظبط.
- **انضباط في git:** مفيش فروع من غير ما تطلب، ومفيش commits متسابة من غير push،
  ومفيش push على فرع بيعمل deploy من غير موافقتك.
- **شغل متحقق منه:** بيشغل نفس فحوصات الـ CI قبل ما يقول خلصت.
- **الـ Idempotency والـ Debounce والـ Rate limits**، و**الأمان** من الصلاحيات
  والـ tokens لحد السيرفر والباك أب، و**عمليات الداتا** من غير مفاجآت.
- **Senior product designer:** بيراجع المنتج زي ديزاينر senior. لو فيه ديزاين
  (ملفات ديزاين أو mockups أو design system)، بيراجع الديزاين نفسه ويقارن الشغل
  بيه. ولو مفيش، بيراجع اللي اتبنى فعلًا: الـ flows، وكل حالات الشاشة (فاضية،
  بتحمّل، error)، والفورمز، والأكشنز الخطيرة، والـ accessibility، والتناسق،
  والكلام، والـ RTL والـ dark mode. وبيطلع الغلطات مترقمة ومرتبة، ويصلّح بس اللي
  توافق عليه.
- **مراجعة ديزاين كاملة (Design audit):** اطلبها منه، فيراجع كل شاشة وكل كلمة
  وكل component، ويسلمك تقرير HTML تفاعلي: درجات، وشاشات قبل وبعد تقدر تتنقل
  بينها، وdesign system، وخطة من P0 لحد P3. ومش بيغيّر حاجة في التطبيق غير لما
  توافق.
- **Audit على مرحلتين:** اطلب منه يعمل audit للمشروع، فيقولك الأول الـ stack
  ومكشوف إزاي والداتا الحساسة والتستات، وبعدين يطلع findings مترقمة (أمان،
  dependencies، تكرار، تنضيف، صحة الكود، ديزاين) بالخطورة ودرجة التأكد، من غير ما
  يغيّر أي حاجة. وبيصلّح بس اللي توافق عليه بالرقم، commit لكل مجموعة، ويشغّل
  الـ build والتستات بعد كل واحدة.
- **باك أب يومي:** لو الداتابيز مفيهاش باك أب يومي أوتوماتيك، الـ agent بيقولك
  ويعرض يعمله، عشان ما يتنسيش.
- **Design patterns:** إمتى تستخدم كل pattern: الـ DI والـ singleton (والـ scopes
  في `get_it` في Flutter)، الـ repository، الـ adapter، الـ strategy، والـ state machine.
- **أي stack:** القواعد عامة وتنفع لأي لغة أو framework، ومعاها ملاحظات زيادة
  للـ **Web** وللـ **Flutter**.

**التسطيب كـ skill:** نزّلها في الفولدر اللي الأداة بتاعتك بتقراه:

| الأداة | الفولدر |
| --- | --- |
| Codex وCursor وGemini CLI وGitHub Copilot وOpenCode | `~/.agents/skills/ironclad` |
| Antigravity (الـ IDE والتطبيق والـ CLI) | `~/.gemini/config/skills/ironclad` |
| Claude Code | `~/.claude/skills/ironclad` |

```bash
git clone https://github.com/abdalrhmanreda/ironclad.git ~/.agents/skills/ironclad
```

**بتستخدم أكتر من أداة؟** خلي نسخة واحدة بس واربط الباقي بيها، عشان pull واحد
يحدّثهم كلهم:

```bash
mkdir -p ~/.claude/skills ~/.gemini/config/skills
ln -s ~/.agents/skills/ironclad ~/.claude/skills/ironclad
ln -s ~/.agents/skills/ironclad ~/.gemini/config/skills/ironclad
```

لو ironclad موجودة أصلًا في فولدر منهم، سيبها واربط الباقي بيها. وعلى Windows
نزّلها في كل فولدر.

**في Codex ناديها باسمها:** `$ironclad`. الـ Codex CLI من إصدار 0.176.0 بيختار
الـ skill من اسمها بس، فمش هتشتغل لوحدها. لو عايزها في كل مهمة، حط السطور اللي في
جزء [Use it on every task](#use-it-on-every-task) في `AGENTS.md`.

**التسطيب كـ MCP server:**

في Claude Code:

```bash
claude mcp add ironclad -- npx -y github:abdalrhmanreda/ironclad
```

في Antigravity:

```bash
agy mcp add ironclad -- npx -y github:abdalrhmanreda/ironclad
```

ولباقي الأدوات (Claude Desktop وCursor وVS Code وCodex) استخدم الإعدادات اللي
فوق في جزء "Install as an MCP server".

الموقع: [abdalrhmanreda.github.io/ironclad](https://abdalrhmanreda.github.io/ironclad/?lang=ar)

قالب الستوري بورد واحد للعربي والإنجليزي والاتنين، فيه ثيم فاتح وغامق، وبحث وفلاتر
وطباعة: `assets/storyboard.html`.
والقواعد نفسها مكتوبة بالإنجليزي لأن الـ agents بتلتزم بيها
أدق كده.
