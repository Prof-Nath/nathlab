import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const rows = JSON.parse(await readFile("lib/paths/workshops.json", "utf8"));
assert.equal(rows.length, 40);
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
console.log("40 workshops verified: content, checkpoints, projects and answer-key boundary.");
