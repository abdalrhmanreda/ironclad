// Starts the real server over stdio and talks to it as an MCP client would.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = dirname(fileURLToPath(import.meta.url));
const topics = readdirSync(join(here, "..", "references"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));

let client;

before(async () => {
  client = new Client({ name: "ironclad-test", version: "0.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(here, "server.js")] }));
});

after(async () => {
  await client?.close();
});

const call = async (name, args = {}) => {
  const result = await client.callTool({ name, arguments: args });
  return { error: result.isError === true, body: result.content.map((c) => c.text).join("") };
};

test("lists the four tools", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), [
    "ironclad_checklist",
    "ironclad_guide",
    "ironclad_search",
    "ironclad_storyboard_template",
  ]);
});

test("guide returns the overview and every reference", async () => {
  assert.match((await call("ironclad_guide", { topic: "overview" })).body, /^---\nname: ironclad/);
  for (const topic of topics) {
    const { error, body } = await call("ironclad_guide", { topic });
    assert.equal(error, false, topic);
    assert.match(body, /^# /, topic);
  }
});

test("guide refuses an unknown topic", async () => {
  const { error } = await call("ironclad_guide", { topic: "nope" });
  assert.equal(error, true);
});

test("checklist returns one section per stage", async () => {
  const { body } = await call("ironclad_checklist", { stage: "before-commit" });
  assert.match(body, /^## Before commit/);
  assert.doesNotMatch(body, /## New project/);
  assert.equal((await call("ironclad_checklist", { stage: "flutter-release" })).error, false);
  assert.match((await call("ironclad_checklist", { stage: "design-review" })).body, /^## Design review/);
  assert.match((await call("ironclad_checklist", { stage: "before-launch" })).body, /^## Before launch/);
});

test("storyboard template is a whole HTML page", async () => {
  const { body } = await call("ironclad_storyboard_template");
  assert.match(body, /^<!DOCTYPE html>/);
  assert.match(body, /<\/html>\s*$/);
  assert.match(body, /<html lang="en" dir="ltr" data-langs="en">/);
});

test("storyboard template is set up for Arabic or both languages", async () => {
  const ar = await call("ironclad_storyboard_template", { language: "ar" });
  assert.equal(ar.error, false);
  assert.match(ar.body, /<html lang="ar" dir="rtl" data-langs="ar">/);
  assert.match(ar.body, /<span lang="ar">الملخص<\/span>/);
  const both = await call("ironclad_storyboard_template", { language: "both" });
  assert.match(both.body, /data-langs="ar en"/);
  assert.equal((await call("ironclad_storyboard_template", { language: "fr" })).error, true);
});

test("storyboard template is self-contained and safe to open anywhere", async () => {
  const { body } = await call("ironclad_storyboard_template");
  // No outside requests: no remote src, href, url() or import.
  assert.doesNotMatch(body, /\s(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i);
  assert.doesNotMatch(body, /url\(\s*["']?(?:https?:)?\/\//i);
  assert.doesNotMatch(body, /@import/i);
  // Every section in the index has a target, and ids are unique.
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "duplicate id");
  for (const [, target] of body.matchAll(/<a href="#([^"]+)"/g)) assert.ok(ids.includes(target), target);
  // Both languages exist for every built-in label pair.
  const en = (body.match(/<span lang="en">/g) || []).length;
  const ar = (body.match(/<span lang="ar">/g) || []).length;
  assert.equal(en, ar);
});

test("storyboard template carries the twenty launch checks, none of them passed by default", async () => {
  const guide = readFileSync(join(here, "..", "references", "launch-audit.md"), "utf8");
  const checks = [...guide.matchAll(/^### (\d\d)\. (.+)$/gm)].map((m) => [m[1], m[2]]);
  assert.deepEqual(checks.map(([n]) => n), Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, "0")));

  const { body } = await call("ironclad_storyboard_template");
  const rows = [...body.matchAll(/<li data-item data-check="(\w+)"[^>]* id="check-(\d\d)">[\s\S]*?<h3><span lang="en">([^<]+)<\/span><span lang="ar">[^<]+<\/span><\/h3>/g)];
  assert.deepEqual(rows.map((m) => [m[2], m[3]]), checks, "rows and launch-audit.md name the same checks");
  assert.ok(rows.every((m) => m[1] === "unknown"), "an unfilled check must not look passed");
  assert.match(body, /class="launch" data-verdict="not-yet"/);
  // Every finding in the fix plan exists, so ticking it approves something real.
  const ids = [...body.matchAll(/<details class="risk"[^>]* id="([^"]+)"/g)].map((m) => m[1]);
  const plan = [...body.matchAll(/<input type="checkbox"[^>]* value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(plan, ids);
  // One rule everywhere: Critical and High block the launch, the rest don't.
  for (const [, risk, blocks] of body.matchAll(/<tr data-item data-risk="(\w+)" data-blocks="(\w+)"/g)) {
    assert.equal(blocks, ["critical", "high"].includes(risk) ? "yes" : "no", risk);
  }
});

test("search finds rules across topics", async () => {
  const { body } = await call("ironclad_search", { query: "idempotency-key" });
  assert.match(body, /^idempotency:\d+:/m);
  assert.match((await call("ironclad_search", { query: "zzqqxx" })).body, /No rule mentions/);
});

test("resources list every reference and read them", async () => {
  const { resources } = await client.listResources();
  const uris = resources.map((r) => r.uri);
  assert.ok(uris.includes("ironclad://skill"));
  assert.ok(uris.includes("ironclad://assets/storyboard.html"));
  for (const topic of topics) assert.ok(uris.includes(`ironclad://references/${topic}`), topic);

  const read = await client.readResource({ uri: "ironclad://references/security" });
  assert.match(read.contents[0].text, /^# Security/);
});

test("prompts carry the standards and their arguments", async () => {
  const { prompts } = await client.listPrompts();
  assert.deepEqual(prompts.map((p) => p.name).sort(), ["audit", "design_review", "launch_audit", "review", "storyboard_plan", "storyboard_project"]);

  const plan = await client.getPrompt({ name: "storyboard_plan", arguments: { idea: "A bus tracking app" } });
  assert.match(plan.messages[0].content.text, /A bus tracking app/);
  assert.match(plan.messages[0].content.text, /# Storyboards/);
  // No language given: the agent must ask for it before planning.
  assert.match(plan.messages[0].content.text, /Arabic, English, or both\?/);

  const arabic = await client.getPrompt({ name: "storyboard_project", arguments: { language: "Arabic" } });
  assert.match(arabic.messages[0].content.text, /Work in Arabic/);
  assert.doesNotMatch(arabic.messages[0].content.text, /ask me:/);
  // A project storyboard is a full report: it carries the audits, not only the map.
  assert.match(arabic.messages[0].content.text, /^# Storyboards/m);
  assert.match(arabic.messages[0].content.text, /^# Launch audit/m);
  assert.match(arabic.messages[0].content.text, /^# Audit/m);

  const launch = await client.getPrompt({ name: "launch_audit", arguments: { launch: "1 March, managed hosting" } });
  const launchText = launch.messages[0].content.text;
  assert.match(launchText, /^# Launch audit/m);
  assert.match(launchText, /### 20\. Git history and leaked secrets/);
  assert.match(launchText, /About the launch: 1 March, managed hosting\./);
  assert.match(launchText, /Arabic, English, or both\?/);

  const review = await client.getPrompt({ name: "review", arguments: { focus: "security" } });
  assert.match(review.messages[0].content.text, /# Security/);

  // The audit stops after Pass 1 and carries the audit and security guides.
  const audit = await client.getPrompt({ name: "audit", arguments: { scope: "src/auth" } });
  const auditText = audit.messages[0].content.text;
  assert.match(auditText, /# Audit/);
  assert.match(auditText, /## Pass 1: find and report/);
  assert.match(auditText, /# Security/);
  assert.match(auditText, /^# Launch audit/m);
  assert.match(auditText, /Cover this first: src\/auth\./);
  assert.match(auditText, /Arabic, English, or both\?/);
  assert.match(auditText, /### 6\. Product design/);

  // The design review looks for a design, or reviews what's built.
  const design = await client.getPrompt({ name: "design_review", arguments: { language: "Arabic" } });
  const designText = design.messages[0].content.text;
  assert.match(designText, /^# Product design/m);
  assert.match(designText, /Look for a design first/);
  assert.match(designText, /Work in Arabic/);
  const withDesign = await client.getPrompt({ name: "design_review", arguments: { design: "designs/app.fig" } });
  assert.match(withDesign.messages[0].content.text, /The design is here: designs\/app\.fig\./);

  // "design" as a review focus means the product-design guide.
  const designFocus = await client.getPrompt({ name: "review", arguments: { focus: "design" } });
  assert.match(designFocus.messages[0].content.text, /^# Product design/m);
});
