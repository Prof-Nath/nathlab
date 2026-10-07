import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const rows = JSON.parse(await readFile("lib/paths/workshops.json", "utf8"));
const metadata = JSON.parse(await readFile("lib/paths/metadata.json", "utf8"));
assert.equal(rows.length, 40);
assert.equal(metadata.length, 40);
assert.ok(metadata.every(({checks, sections}) => checks === undefined && sections === undefined), "Client catalog must not contain answer keys");
const enriched = rows.filter(row => ["web", "design"].includes(row.skillId));
assert.equal(enriched.length, 20);
assert.equal(new Set(enriched.flatMap(row => row.checks.map(check => check.prompt))).size, 60, "Module checks should be distinct");
for (const row of enriched) {
 assert.ok(row.lab?.data.length > 80);
 assert.equal(row.lab.tasks.length, 3);
 assert.ok(row.sections[1].text.length > 250);
 assert.ok(row.checks.every(check => check.options[check.correct] && check.options.length === 3));
}

assert.equal(new Set(rows.map((row) => row.id)).size, 40);
for (const skill of ["cybersecurity", "ai", "web", "design"])
  assert.equal(rows.filter((row) => row.skillId === skill).length, 10);
for (const row of rows) {
  assert.ok(row.sections.length >= 3);
  assert.ok(row.sections.reduce((n, section) => n + section.text.split(/\s+/).length, 0) >= 70);
  assert.equal(row.guided.length, 3);
  assert.equal(row.checks.length, 3);
  assert.equal(row.project.rubric.length, 4);
  assert.ok(row.independent.length >= 80);
  assert.ok(row.sources.every((source) => source.url.startsWith("https://")));
}
const source = await readFile("app/paths/[skill]/[module]/page.tsx", "utf8");
assert.match(source, /publicModule\(selected\)/);
const publicSource = await readFile("lib/paths/content.ts", "utf8");
assert.match(publicSource, /\{ prompt, options \}/);
assert.doesNotMatch(publicSource, /correct:\s*question\.correct/);
console.log("40 workshops verified, including 20 authored Web/UIUX workshops, 60 unique checks and an answer-free client catalog.");
