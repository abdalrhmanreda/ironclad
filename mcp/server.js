#!/usr/bin/env node
/**
 * ironclad MCP server.
 *
 * Serves the ironclad standards to any MCP client (Claude Code, Claude
 * Desktop, Codex, Antigravity, Cursor, Windsurf…) over stdio. The skill
 * files are the single source of truth: this server reads them from the
 * package at start and never keeps a second copy of the text.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

const read = (...parts) => readFileSync(join(ROOT, ...parts), "utf8");

// Topic name -> file text, e.g. "security" -> references/security.md.
const references = Object.fromEntries(
  readdirSync(join(ROOT, "references"))
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => [file.replace(/\.md$/, ""), read("references", file)]),
);
const skill = read("SKILL.md");
// One storyboard template serves English, Arabic and both; only the <html>
// attributes differ, so the agent gets it ready for the chosen language.
const storyboardTemplate = read("assets", "storyboard.html");
const HTML_ATTRS = {
  en: 'lang="en" dir="ltr" data-langs="en"',
  ar: 'lang="ar" dir="rtl" data-langs="ar"',
  both: 'lang="ar" dir="rtl" data-langs="ar en"',
};
const storyboardFor = (language) =>
  storyboardTemplate.replace('<html lang="en" dir="ltr" data-langs="en">', `<html ${HTML_ATTRS[language]}>`);

// Agents ask this once, before planning, and work in the answer from then on.
const LANGUAGE_QUESTION = "Arabic, English, or both? / عربي، إنجليزي، ولا الاتنين؟";

const TOPICS = ["overview", ...Object.keys(references)];

// "## Before commit" -> "before-commit", so a stage is a section of checklists.md.
const slug = (heading) =>
  heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function sections(markdown) {
  const out = {};
  let current = null;
  for (const line of markdown.split("\n")) {
    const match = /^## (.+)$/.exec(line);
    if (match) {
      current = slug(match[1]);
      out[current] = [line];
    } else if (current) {
      out[current].push(line);
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join("\n").trim()]));
}

const checklists = sections(references.checklists ?? "");
const STAGES = Object.keys(checklists);

const text = (value) => ({ content: [{ type: "text", text: value }] });

const server = new McpServer({ name: "ironclad", version: pkg.version });

// ── Tools ──────────────────────────────────────────────────────────────

server.registerTool(
  "ironclad_guide",
  {
    title: "ironclad guide",
    description:
      "Return the ironclad standards for one topic. Call it before acting on that topic: " +
      "'overview' (start here), 'storyboard', 'git-workflow', 'engineering', 'idempotency', " +
      "'debounce-throttle', 'security', 'data-ops', 'design-patterns', 'product-design', " +
      "'design-audit', 'audit', 'launch-audit', 'web', 'flutter', 'checklists'.",
    inputSchema: { topic: z.enum(TOPICS).describe("Which standard to read.") },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ topic }) => text(topic === "overview" ? skill : references[topic]),
);

server.registerTool(
  "ironclad_checklist",
  {
    title: "ironclad checklist",
    description:
      "Return the checklist for a stage of work, to run through before saying it's done: " +
      STAGES.join(", ") + ".",
    inputSchema: { stage: z.enum(STAGES).describe("The stage you are at.") },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ stage }) => text(checklists[stage]),
);

server.registerTool(
  "ironclad_storyboard_template",
  {
    title: "ironclad storyboard template",
    description:
      "Return the self-contained storyboard template (HTML, CSS and a small inline script: " +
      "themes, search, filters, print): a full report (launch verdict, twenty security checks, " +
      "findings, design review, fix plan) and the map of the project, set up for English ('en'), Arabic, right to left " +
      "('ar'), or both with a language switch ('both'). Ask the user which first if they " +
      "haven't said. Read the 'storyboard' guide for what goes in each section.",
    inputSchema: {
      language: z.enum(["en", "ar", "both"]).default("en").describe("Page language: 'en', 'ar' or 'both'."),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ language }) => text(storyboardFor(language ?? "en")),
);

server.registerTool(
  "ironclad_search",
  {
    title: "Search ironclad",
    description:
      "Find the ironclad rules that mention a word or phrase (for example 'refresh token', " +
      "'429', 'migration', 'FLAG_SECURE'). Returns matching lines with their topic.",
    inputSchema: {
      query: z.string().min(2).max(100).describe("Word or phrase, case-insensitive."),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ query }) => {
    const needle = query.toLowerCase();
    const hits = [];
    for (const [topic, body] of Object.entries({ overview: skill, ...references })) {
      body.split("\n").forEach((line, index) => {
        if (line.toLowerCase().includes(needle)) hits.push(`${topic}:${index + 1}: ${line.trim()}`);
      });
    }
    return text(hits.length ? hits.slice(0, 60).join("\n") : `No rule mentions "${query}".`);
  },
);

// ── Resources ──────────────────────────────────────────────────────────

server.registerResource(
  "skill",
  "ironclad://skill",
  { title: "ironclad overview", description: "The core rules and when each reference applies.", mimeType: "text/markdown" },
  async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: skill }] }),
);

server.registerResource(
  "reference",
  new ResourceTemplate("ironclad://references/{topic}", {
    list: async () => ({
      resources: Object.keys(references).map((topic) => ({
        uri: `ironclad://references/${topic}`,
        name: topic,
        mimeType: "text/markdown",
      })),
    }),
    complete: { topic: (value) => Object.keys(references).filter((t) => t.startsWith(value)) },
  }),
  { title: "ironclad reference", description: "One ironclad topic in full.", mimeType: "text/markdown" },
  async (uri, { topic }) => {
    const body = references[topic];
    if (body === undefined) throw new Error(`Unknown topic "${topic}".`);
    return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: body }] };
  },
);

server.registerResource(
  "storyboard-template",
  "ironclad://assets/storyboard.html",
  { title: "Storyboard template", description: "Self-contained storyboard template for English, Arabic or both.", mimeType: "text/html" },
  async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/html", text: storyboardTemplate }] }),
);

// ── Prompts ────────────────────────────────────────────────────────────

// Each prompt either names the language or tells the agent to ask for it first.
const languageLine = (language) =>
  language
    ? `Work in ${language}: replies, plans and the storyboard. Code and paths stay in English.`
    : `Before anything else, ask me: "${LANGUAGE_QUESTION}" Then work in my answer: ` +
      "replies, plans and the storyboard. Code and paths stay in English.";

const userPrompt = (body) => ({ messages: [{ role: "user", content: { type: "text", text: body } }] });

server.registerPrompt(
  "storyboard_project",
  {
    title: "Storyboard this project",
    description:
      "Map and review the current codebase, and present both as one HTML storyboard: the launch " +
      "verdict, twenty security checks, findings, design review and fix plan, then how the project works.",
    argsSchema: { language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first.") },
  },
  ({ language }) =>
    userPrompt(
      [
        "Follow the ironclad standards below.",
        languageLine(language),
        "Map this codebase and build a project storyboard: one self-contained HTML page,",
        "started from the ironclad storyboard template for that language",
        "(ironclad_storyboard_template with 'en', 'ar' or 'both'),",
        "with every section the storyboard guide lists. Read the code, don't guess,",
        "and cite file paths. No secrets, real IPs or customer data.",
        "Run every review the guide names and put the results on the page: the launch",
        "audit, the codebase audit and the design review. Read the security and",
        "product-design guides for them (ironclad_guide). Change no code: I approve",
        "fixes by number afterwards. Ask before adding the page to the repository.",
        "",
        references.storyboard,
        "",
        references["launch-audit"],
        "",
        references.audit,
      ].join("\n"),
    ),
);

server.registerPrompt(
  "storyboard_plan",
  {
    title: "Storyboard a new project",
    description: "Turn an idea into a plan storyboard before any code is written.",
    argsSchema: {
      idea: z.string().describe("The project idea, in a few sentences."),
      language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first."),
    },
  },
  ({ idea, language }) =>
    userPrompt(
      [
        "Follow the ironclad standards below.",
        languageLine(language),
        `A new project: ${idea}`,
        "Ask only the questions you can't sensibly assume (users, must-have features,",
        "platforms, hard constraints). Then build a plan storyboard from the ironclad",
        "template: problem, users, features, screens, data, architecture, security model,",
        "risks and milestones with a definition of done. Write no code until I approve it.",
        "",
        references.storyboard,
      ].join("\n"),
    ),
);

server.registerPrompt(
  "review",
  {
    title: "ironclad review",
    description: "Review the current change or project against the ironclad standards.",
    argsSchema: {
      focus: z.string().optional().describe("Optional area: security, idempotency, design, data-ops, flutter…"),
      language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first."),
    },
  },
  ({ focus, language }) => {
    // "design" and "ux" are what people type; the topic is product-design.
    const wanted = ["design", "ux"].includes(focus) ? "product-design" : focus;
    const topic = wanted && references[wanted] ? wanted : null;
    return userPrompt(
      [
        languageLine(language),
        "Review the current change (or, with no change, the project) against the ironclad",
        "standards below. Report concrete findings, worst first, each with the file and",
        "line, why it matters, and the fix. Don't change code until I say so.",
        "",
        skill,
        topic ? `\n${references[topic]}` : `\n${references.checklists}`,
      ].join("\n"),
    );
  },
);

server.registerPrompt(
  "audit",
  {
    title: "ironclad audit",
    description: "Audit the whole codebase in two passes: numbered findings first, then fixes only for the ones I approve.",
    argsSchema: {
      scope: z.string().optional().describe("Optional folders or areas to cover first. Left empty, the whole repo."),
      language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first."),
    },
  },
  ({ scope, language }) =>
    userPrompt(
      [
        "Follow the ironclad standards below.",
        languageLine(language),
        scope ? `Cover this first: ${scope}.` : "Cover the whole repository.",
        "Audit this codebase as the audit guide says: context first, then Pass 1 with",
        "numbered findings and no code changes. Stop after Pass 1 and wait for me to",
        "approve findings by number before fixing anything. The findings go in the",
        "storyboard: read the storyboard guide for it (ironclad_guide).",
        "",
        references.audit,
        "",
        references["launch-audit"],
        "",
        references.security,
      ].join("\n"),
    ),
);

server.registerPrompt(
  "launch_audit",
  {
    title: "ironclad launch audit",
    description:
      "Check the app against twenty security checks before launch: a status with evidence for each, " +
      "a fix plan, and a verdict (ready, or not yet). Changes nothing until I approve fixes by number.",
    argsSchema: {
      launch: z.string().optional().describe("Optional launch date, or anything the code can't show (hosting, provider settings)."),
      language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first."),
    },
  },
  ({ launch, language }) =>
    userPrompt(
      [
        "Follow the ironclad standards below.",
        languageLine(language),
        launch ? `About the launch: ${launch}.` : "Ask me only for what you can't see in the code.",
        "Run the launch audit on this codebase: all twenty checks, in order, each with a",
        "status and evidence. Report it in the storyboard (read the storyboard guide with",
        "ironclad_guide, start from ironclad_storyboard_template, and update the page if the",
        "project already has one), then give me the verdict and what must be fixed first.",
        "Change no file until I approve fixes by number.",
        "",
        references["launch-audit"],
        "",
        references.security,
      ].join("\n"),
    ),
);

server.registerPrompt(
  "design_review",
  {
    title: "ironclad design review",
    description:
      "Review the product as a senior product designer: against the design if one exists, " +
      "otherwise against what's built. Numbered findings first, fixes only by approval.",
    argsSchema: {
      design: z.string().optional().describe("Optional link or path to the design. Left empty, the agent looks for one."),
      language: z.string().optional().describe("Arabic, English or both. Left empty, the agent asks first."),
    },
  },
  ({ design, language }) =>
    userPrompt(
      [
        "Follow the ironclad standards below.",
        languageLine(language),
        design
          ? `The design is here: ${design}. Review it, then check the build against it.`
          : "Look for a design first (design files or links, mockups, a design system or tokens). " +
            "If there is none, review what's built.",
        "Say which mode you used and what you looked at. Report numbered findings (P1, P2…)",
        "as the guide says, and change nothing until I approve findings by number.",
        "",
        references["product-design"],
      ].join("\n"),
    ),
);

await server.connect(new StdioServerTransport());
