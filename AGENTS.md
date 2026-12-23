# AGENTS.md: working on the ironclad repo

This repo holds the ironclad skill and its MCP server. Agents editing it follow
the ironclad standards themselves (SKILL.md).

## Layout

- `SKILL.md` and `references/*.md` hold the content and are the single source
  of truth.
- `assets/storyboard.html` is the storyboard template for English, Arabic and
  both. Its built-in labels come in `lang="en"` / `lang="ar"` pairs; add
  both for any new label. The MCP server only changes its `<html>` tag.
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
- The twenty checks in `references/launch-audit.md` keep their numbers. Their
  names also appear in the storyboard template's rows; `npm test` fails when
  the two differ.
- The storyboard template stays self-contained: no external fonts, scripts or
  images.

## Checks

```bash
npm install
npm test
```

Run them before every commit. Open the storyboard template in a browser with
`?theme=light`, `?theme=dark` and (after setting `data-langs="ar en"`)
`?lang=ar` after changing it, try search and the filters,, and the landing page with `?lang=en`
and `?lang=ar`.

Commits use Conventional Commits.
