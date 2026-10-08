import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const rows = JSON.parse(await readFile("lib/paths/workshops.json", "utf8"));
const metadata = JSON.parse(await readFile("lib/paths/metadata.json", "utf8"));
assert.equal(rows.length, 65);
assert.equal(metadata.length, 65);
assert.ok(metadata.every(({checks, sections}) => checks === undefined && sections === undefined), "Client catalog must not contain answer keys");
assert.deepEqual(metadata.map(x=>x.id),rows.map(x=>x.id),"Client catalog and authored source must have the same module order");
assert.ok(metadata.every((entry,i)=>entry.projectTitle===rows[i].project.title));
const enriched = rows.filter(row => ["web", "design"].includes(row.skillId));
assert.equal(enriched.length, 32);
assert.equal(new Set(enriched.flatMap(row => row.checks.map(check => check.prompt))).size, 120, "Module checks should be distinct");
for (const row of enriched) {
 assert.ok(row.lab?.data.length > 80);
 assert.equal(row.lab.tasks.length, 3);
 assert.ok(row.sections.some(section=>section.text.length > 250));
 assert.ok(row.checks.every(check => check.options[check.correct] && check.options.length === 3));
}

const cyber = rows.filter(row => row.skillId === 'cybersecurity');
assert.equal(cyber.length, 16);
assert.equal(new Set(cyber.flatMap(row => row.checks.map(check => check.prompt))).size, 80);
assert.ok(cyber.every(row => row.lab?.data.length > 100 && row.sections[1].text.length > 200 && row.checks.length === 5));
const ai = rows.filter(row => row.skillId === 'ai');
assert.equal(ai.length,17);
assert.equal(new Set(ai.flatMap(row=>row.checks.map(check=>check.prompt.toLowerCase().trim()))).size,85,"AI checkpoints must be distinct");
assert.ok(ai.every(row=>row.lab?.data.length>110&&row.sections[0].text.length>400&&row.sections[1].text.length>150&&row.guided.length===3&&row.checks.length===5));
assert.equal(new Set(ai.flatMap(row=>row.guided.map(step=>step.toLowerCase().trim()))).size,51,"AI guided-practice steps must be distinct");
assert.equal(ai.filter(row=>row.lab.simulation).length,5);
assert.ok(ai.every(row=>row.lab.scope.includes('synthetic')&&row.project.brief.includes('assistance')));
assert.equal(new Set(rows.map((row) => row.id)).size, 65);
for (const skill of ["cybersecurity", "ai", "web", "design"])
  assert.equal(rows.filter((row) => row.skillId === skill).length, skill === 'cybersecurity' ? 16 : skill === 'ai' ? 17 : 16);
for (const skill of ["cybersecurity", "ai", "web", "design"]) {
  const modules=rows.filter(row=>row.skillId===skill);
  modules.forEach((row,i)=>assert.equal(row.id,`${skill}-workshop-${i+1}`,"Stable sequential module ID required"));
}
for (const row of rows) {
  assert.ok(row.sections.length >= 3);
  assert.ok(row.sections.reduce((n, section) => n + section.text.split(/\s+/).length, 0) >= 70);
  assert.equal(row.guided.length, 3);
  assert.equal(row.checks.length, ["cybersecurity","ai"].includes(row.skillId) || Number(row.id.split("-").at(-1))>=11 ? 5 : 3);
  assert.equal(row.project.rubric.length, 4);
  assert.ok(row.independent.length >= 80);
  assert.ok(row.sources.every((source) => source.url.startsWith("https://")));
  assert.ok(row.checks.every(check=>check.prompt.trim()&&check.options.length===3&&new Set(check.options).size===3&&Number.isInteger(check.correct)&&check.correct>=0&&check.correct<3&&check.explanation.trim()));
  assert.ok(row.lab===undefined||row.lab.tasks.length===3);
  if(row.lab?.simulation){
    const sim=row.lab.simulation;
    assert.ok(sim.rows.length>=3&&sim.rows.length<=20);
    if(sim.type==='classification'){
      assert.ok(sim.defaultThreshold>0&&sim.defaultThreshold<1);
      assert.ok(sim.rows.every(x=>Number.isFinite(x.score)&&x.score>=0&&x.score<=1&&[0,1].includes(x.truth)));
    }else if(sim.type==='regression')assert.ok(sim.rows.every(x=>[x.truth,x.baseline,x.candidate].every(Number.isFinite)));
    else if(sim.type==='audit')assert.ok(sim.rows.every(x=>typeof x.id==='string'&&x.id.trim()));
    else assert.fail('Unsupported lab simulation');
  }
}
const source = await readFile("app/paths/[skill]/[module]/page.tsx", "utf8");
assert.match(source, /publicModule\(selected\)/);
const publicSource = await readFile("lib/paths/content.ts", "utf8");
assert.match(publicSource, /\{ prompt, options \}/);
assert.doesNotMatch(publicSource, /correct:\s*question\.correct/);
const reviewPage = await readFile("app/admin/projects/page.tsx", "utf8");
assert.doesNotMatch(reviewPage,/lib\/paths\/content/,"Admin client must not bundle the full answer bank");
console.log("65 workshops verified: 17 AI case files with 85 unique checks and five valid local calculators; 16 Cybersecurity and 32 Web/UIUX workshops; stable IDs and answer-free client catalog.");
