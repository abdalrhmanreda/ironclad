# AGENTS.md: working on the ironclad repo

This repo holds the ironclad skill and its MCP server. Agents editing it follow
the ironclad standards themselves (SKILL.md).

## Layout

- `SKILL.md` and `references/*.md` hold the content and are the single source
  of truth.
- `assets/storyboard.html` and `assets/storyboard.ar.html` are the storyboard
  templates, English and Arabic. Keep their structure and CSS in step: a
  change to one goes into the other.
- `docs/index.html` is the landing page, served by GitHub Pages from `docs/`.
  Every text appears twice, `lang="en"` and `lang="ar"`; add both.
- `mcp/server.js` serves those files and has no text of its own beyond tool
  descriptions and prompt wrappers.

## Rules for content

- Generic only. No company, product, client, domain, path or person names
  from any real project.
- Every rule says what to do and, where it isn't obvious, why. Prefer short
  imperative sentences.
- `## ` headings in `references/checklists.md` become checklist stages in
  the MCP server. Renaming one renames a stage, so update the README table.
- A new reference file becomes a topic automatically. Add it to the table in
  SKILL.md and the README.
- The storyboard template stays self-contained: no external fonts, scripts or
  images.

## Checks

```bash
npm install
npm test
```

Run them before every commit. Open the storyboard templates in a browser in
light and dark mode after changing them, and the landing page with `?lang=en`
and `?lang=ar`.

Commits use Conventional Commits.
