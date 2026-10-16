import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { sourceModule } from './load-course-source.mjs';
const {workshops}=await sourceModule('lib/paths/content.ts');
const {pathPlans,pathwayEvidence}=await sourceModule('lib/paths/practical.ts');
const {designArtifact,serializeDesign}=await sourceModule('lib/paths/design-practice.ts');
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://multi-skill.test';
const user={ 'oai-authenticated-user-id':'multi-skill-user','oai-authenticated-user-email':'multi-skill@example.test' };
const other={ 'oai-authenticated-user-id':'multi-skill-other','oai-authenticated-user-email':'multi-skill-other@example.test' };
const ownerEmail=(await readFile('lib/server.ts','utf8')).match(/const OWNER_EMAIL = "([^"]+)"/)[1];
const owner={'oai-authenticated-user-id':'multi-owner','oai-authenticated-user-email':ownerEmail};
async function api(path,body,identity=user) {
 const r=await mf.dispatchFetch(root+path,{headers:{...identity,...(body?{Origin:root,'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const text=await r.text();let data;try{data=JSON.parse(text)}catch{data=text}return {status:r.status,data};
}
const draftFor=w=>w.designCase && Number(w.id.split('-').at(-1))>=11 ? serializeDesign({...designArtifact(''),selectedIssues:w.designCase.issues.map(i=>i.id),rationale:'Fixture rationale traces the supplied synthetic issues to the learner task, records a priority and a tradeoff without claiming participant research.',flow:'Fixture normal flow preserves the selected plan and provides a clear recovery branch after a simulated error.',testPlan:'Fixture test protocol records consent and assistance boundaries, expected versus actual task behavior and a comparable retest; it is not real research.'}) : 'Test fixture only: supplied synthetic evidence, explicit prediction, independent artifact description and a boundary-case log with known limitations.';
let routes=0,checks=0;
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 assert.equal((await api('/api/v1/projects?module=web-workshop-3',undefined,{})).status,401);
 assert.equal((await api('/api/v1/tutor',{contextId:'web-workshop-3'},{})).status,401);
 const snapshot=async()=>Promise.all(['lesson_progress','learning_rewards','project_submissions'].map(async t=>(await db.prepare('SELECT * FROM '+t+' ORDER BY rowid').all()).results));
 for(const skill of Object.keys(pathPlans)) {
  assert.equal((await api('/api/v1/learning',{action:'focus',skill})).status,200);
  const rows=workshops.filter(w=>w.skillId===skill);
  const locked=await api('/api/v1/paths',{action:'draft',moduleId:rows[1].id,draft:draftFor(rows[1]),revision:0});assert.equal(locked.status,403);
  for(const w of rows) {
   const before=await snapshot();
   const response=await mf.dispatchFetch(root+'/paths/'+skill+'/'+w.id);assert.equal(response.status,200,w.id);
   const html=await response.text();assert.ok(html.includes('data-path-practice="'+w.id+'"'));assert.ok(html.includes('id="workshop-workspace"'));assert.ok(html.includes('id="workshop-checkpoint"'));routes++;
   assert.deepEqual(await snapshot(),before,'Reading an authored exercise cannot write learner records.');
   const payload={action:'checkpoint',moduleId:w.id,draft:draftFor(w),revision:0,practiceConfirmed:true,answers:w.checks.map(c=>(c.correct+1)%c.options.length)};
   const wrong=await api('/api/v1/paths',payload);assert.equal(wrong.status,422,w.id);assert.ok(wrong.data.feedback.every(f=>!f.passed));assert.deepEqual(await snapshot(),before);
   const saved=await api('/api/v1/paths',{...payload,action:'draft'});assert.equal(saved.status,200,w.id);
   const state=(await api('/api/v1/paths?skill='+skill)).data;const record=state.progress.find(p=>p.lesson_id===w.id);assert.equal(record.draft,payload.draft);
   const stale=await api('/api/v1/paths',{...payload,action:'draft',draft:payload.draft+' changed',revision:0});assert.equal(stale.status,409);
   const pass=await api('/api/v1/paths',{...payload,revision:record.revision,answers:w.checks.map(c=>c.correct)});assert.equal(pass.status,200,w.id);assert.equal(pass.data.earnedXP,50);checks+=w.checks.length;
   const retry=await api('/api/v1/paths',{...payload,revision:record.revision,answers:w.checks.map(c=>c.correct)});assert.equal(retry.status,200);assert.equal(retry.data.earnedXP,0);
   const project=await api('/api/v1/projects?module='+w.id);assert.equal(project.status,200);assert.equal(project.data.canSubmit,true);assert.deepEqual(project.data.rubric,w.project.rubric);
  }
  let state=(await api('/api/v1/paths?skill='+skill)).data;
  assert.equal(pathwayEvidence(skill,state.progress.map(p=>p.lesson_id),state.approved).ready,false);
  for(const n of pathPlans[skill].capstones) {
   const w=rows[n-1],moduleId=w.id;
   const content={code:'Fixture artifact for '+moduleId+': inspectable synthetic-only source/decision evidence.',repository:'',readme:'Fixture instructions explain the provided scenario, decisions and limitations; no real service or participant test is claimed.',tests:'Fixture expected/actual table includes the normal case, a boundary and a failure. This is API review lifecycle testing, not course acceptance.',reflection:'Test fixture with assistance disclosed; no learner or employer outcome is claimed.'};
   const saved=await api('/api/v1/projects',{action:'draft',moduleId,revision:0,content});assert.equal(saved.status,200);
   const id=crypto.randomUUID();const submitted=await api('/api/v1/projects',{action:'submit',moduleId,revision:saved.data.draft.revision,id,confirmOwnWork:true});assert.equal(submitted.status,201);
   const submittedVersion=submitted.data.submissions.find(s=>s.id===id);assert.deepEqual(submittedVersion.rubric,w.project.rubric);
   const review={action:'review',id,reviewId:crypto.randomUUID(),status:'approved',feedback:'Fixture review tests the API; this is not real learner acceptance.',checks:w.project.rubric.map(()=>true)};
   assert.equal((await api('/api/v1/projects',review,user)).status,403);
   assert.equal((await api('/api/v1/projects',review,owner)).status,200);
   const edited=await api('/api/v1/projects',{action:'draft',moduleId,revision:saved.data.draft.revision,content:{...content,code:content.code+' changed later'}});assert.equal(edited.status,200);
   assert.deepEqual((await api('/api/v1/projects?id='+id)).data.content,content,'Accepted artifact remains an immutable snapshot.');
  }
  state=(await api('/api/v1/paths?skill='+skill)).data;
  assert.equal(pathwayEvidence(skill,state.progress.map(p=>p.lesson_id),state.approved).ready,true);
  const privateState=(await api('/api/v1/paths?skill='+skill,undefined,other)).data;assert.equal(privateState.progress.length,0);assert.equal(privateState.approved.length,0);
  const career=await api('/api/v1/portfolio/career');assert.ok(career.data.projects.some(p=>p.moduleId===rows.at(-1).id));assert.deepEqual(career.data.credentials,[]);
  const otherCareer=await api('/api/v1/portfolio/career',undefined,other);assert.equal(otherCareer.data.projects.length,0);
 }
 const counts=await db.prepare('SELECT COUNT(*) AS n,SUM(points) AS xp FROM learning_rewards WHERE user_id=?').bind('multi-skill-user').first();assert.equal(counts.n,65);assert.equal(counts.xp,3250);
 // A malformed historical approval must not create completion evidence.
 await db.prepare("UPDATE project_submissions SET review_checks='[false,false,false,false]' WHERE module_id='web-workshop-16'").run();
 const invalidated=(await api('/api/v1/paths?skill=web')).data;assert.ok(!invalidated.approved.includes('web-workshop-16'));
 // Tutor context is server-derived, module-specific and never exposes assessment banks.
 const context=await api('/api/v1/tutor?context=ai-workshop-17');assert.equal(context.status,200);assert.equal(context.data.context.title,'Capstone: build and evaluate a small AI solution');
 assert.equal((await api('/api/v1/portfolio/career',undefined,{})).status,401);
 console.log(`Multi-skill API/render checks PASS: ${routes} actual workshop routes, ${checks} existing answer keys, ordering gates, wrong-answer no-write checks, draft persistence/conflicts, idempotent XP, 65 observable rubrics, eight immutable capstone review lifecycles, private portfolio evidence/isolation, malformed-review rejection and no credentials. Isolated D1 fixtures; no production or device/browser acceptance.`);
} finally { await mf.dispose(); }
