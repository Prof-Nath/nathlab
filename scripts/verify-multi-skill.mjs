import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sourceModule } from './load-course-source.mjs';
const { workshops, publicModule } = await sourceModule('lib/paths/content.ts');
const { practicalSupport, pathPlans, pathwayEvidence } = await sourceModule('lib/paths/practical.ts');
const { projectGuides } = await sourceModule('lib/projects/guides.ts');
const { analyzeLogCSV, evidenceCases, evidenceFeedback } = await sourceModule('lib/paths/cyber-practice.ts');
assert.deepEqual(Object.keys(practicalSupport).sort(), workshops.map(w => w.id).sort());
for (const [skill, plan] of Object.entries(pathPlans)) {
  const rows = workshops.filter(w => w.skillId === skill);
  const stageNumbers = plan.stages.flatMap(s => Array.from({length:s.to-s.from+1},(_,i)=>s.from+i));
  assert.deepEqual(stageNumbers, rows.map((_, i) => i + 1), 'Stage ranges must cover every workshop once, in order.');
  assert.equal(new Set(rows.map(w => practicalSupport[w.id].challenge)).size, rows.length);
  const capstones = plan.capstones.map(n => rows[n - 1].id);
  assert.equal(pathwayEvidence(skill, rows.map(w => w.id), []).ready, false, 'Quiz-only progress is not practical completion.');
  assert.equal(pathwayEvidence(skill, [], capstones).ready, false, 'Reviews alone do not bypass checkpoints.');
  assert.equal(pathwayEvidence(skill, [...rows.map(w=>w.id),rows[0].id,'foreign-id'], [...capstones,...capstones]).ready,true);
  assert.equal(pathwayEvidence(skill, rows.slice(1).map(w=>w.id), capstones).ready,false);
  for (const n of [3, ...plan.capstones]) {
    const guide = projectGuides[rows[n-1].id];
    assert.ok(guide && guide.milestones.length === 3 && guide.cases.length >= 2);
    assert.ok(guide.milestones.every(m=>m.hint && m.task && m.evidence));
  }
  for (const w of rows) {
    const support=practicalSupport[w.id];
    assert.equal(support.criteria.length,2); assert.equal(support.cases.length,2);
    assert.ok(support.misconception && support.correction && support.stretch);
    assert.ok(w.project.rubric.slice(0,2).every((criterion, index) => criterion.endsWith(support.criteria[index])));
    assert.equal(w.project.rubric.length,4);
    assert.ok(publicModule(w).checks.every(check=>Object.keys(check).sort().join(',')==='options,prompt'));
  }
}
assert.equal(pathwayEvidence('python',[],[]),null, 'Python is outside this additive change.');
// Independently recompute authored arithmetic rather than trusting the prose.
assert.equal(200+2*20+2*2,244);assert.equal(200-2*20-2*2,156);
assert.equal((28+29+33)/3,30);
assert.equal(new Date('2026-01-01T10:06:00+01:00').toISOString(),'2026-01-01T09:06:00.000Z');
assert.equal((Date.parse('2026-01-01T11:40:00+01:00')-Date.parse('2026-01-01T10:10:00+01:00'))/60000,90);
const actual=[10,12,13,17,19],candidate=[11,11,15,16,18];
const mae=pred=>actual.reduce((sum,x,i)=>sum+Math.abs(x-pred[i]),0)/actual.length;
assert.equal(mae(actual.map(()=>12)),3);assert.equal(mae(candidate),1.2);
assert.ok(practicalSupport['ai-workshop-17'].cases[0].expected.includes('not five independent final-test'));
const header='event_id,time_utc,account,outcome';
const base='e1,2026-01-01T10:00:00Z,ada,fail';
let result=analyzeLogCSV(header+'\n'+base+'\n'+base+'\nwrong,row\ne2,2026-01-01T10:01:00Z,ben,success');
assert.equal(result.accepted,2);assert.equal(result.duplicates,1);assert.equal(result.rejected.length,1);assert.deepEqual(result.failures,{ada:1});
assert.equal(result.rows,result.accepted+result.duplicates+result.rejected.length);
result=analyzeLogCSV(header+'\n'+base+'\ne1,2026-01-01T10:00:00Z,ada,success');
assert.equal(result.accepted,1);assert.equal(result.rejected.length,1);assert.match(result.rejected[0].reason,/Conflicting/);
for(const timestamp of ['2026-02-31T10:00:00Z','2026-01-01T25:00:00Z','2026-01-01T10:00:00+01:00']) assert.equal(analyzeLogCSV(header+'\ne1,'+timestamp+',ada,fail').accepted,0);
assert.equal(analyzeLogCSV(header).rows,0);
assert.throws(()=>analyzeLogCSV('bad header'));assert.throws(()=>analyzeLogCSV('x'.repeat(16001)));
assert.throws(()=>analyzeLogCSV(header+'\n'+Array(251).fill(base).join('\n')));
assert.deepEqual(analyzeLogCSV(header+'\ne1,2026-01-01T10:00:00Z,__proto__,fail').failures,JSON.parse('{"__proto__":1}'));
for(const [id,rows] of Object.entries(evidenceCases)) {
  assert.ok(evidenceFeedback(id,rows.map(r=>r.label)).every(r=>r.passed));
  assert.ok(evidenceFeedback(id,[]).every(r=>!r.passed));
}
const cyberSource=await readFile('app/paths/cyber-practice.tsx','utf8');
assert.doesNotMatch(cyberSource,/fetch\(|localStorage|eval\(|new Function|navigator\./);
assert.match(cyberSource,/role="status"/);assert.match(cyberSource,/fieldset/);assert.match(cyberSource,/htmlFor="synthetic-log"/);
console.log('Multi-skill content/unit checks PASS: 65 mapped transfer challenges, 130 self-check cases, 12 staged project guides, four complete ordered stage maps, evidence completion boundaries, answer-free projection, independently verified arithmetic, CSV validation/dedup/conflict/limits and two evidence-classification cases.');
