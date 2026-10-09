import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const wranglerRequire = createRequire(require.resolve("wrangler/package.json"));
const { Miniflare } = wranglerRequire("miniflare");
const moduleFiles = (await readdir("dist/server", { recursive: true })).filter(
  (path) => /\.m?js$/.test(path) && path !== "index.js",
);
const mf = new Miniflare({
  modulesRoot: resolve("dist/server"),
  modules: ["index.js", ...moduleFiles].map((path) => ({
    type: "ESModule",
    path: resolve("dist/server", path),
  })),
  compatibilityDate: "2026-05-15",
  compatibilityFlags: ["nodejs_compat"],
  d1Databases: ["DB"],
  cf: false,
});
const root = "https://nathlab.test";
const learner = {
  "oai-authenticated-user-id": "path-learner",
  "oai-authenticated-user-email": "path@example.test",
};
const owner = {"oai-authenticated-user-id":"preview-owner","oai-authenticated-user-email":"ajibolaseyi.62@gmail.com"};
async function request(path, method = "GET", body, identity = learner, origin = root) {
  const response = await mf.dispatchFetch(root + path, {
    method,
    headers: {
      ...identity,
      ...(["POST", "PATCH"].includes(method)
        ? { "Content-Type": "application/json", Origin: origin }
        : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    data = raw;
  }
  return { status: response.status, data };
}
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 const ts=(await import('typescript')).default;
 const source=ts.transpileModule(await readFile('lib/labs/catalog.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 const {labs,serializeLabArtifact,parseLabArtifact}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const workshops=JSON.parse(await readFile('lib/paths/workshops.json','utf8'));
 assert.equal(labs.length,9);assert.equal(new Set(labs.map(l=>l.id)).size,9);assert.equal(labs.filter(l=>l.skill==='ai').length,6);
 for(const lab of labs){assert.ok(workshops.some(w=>w.id===lab.prerequisite&&w.skillId===lab.skill));assert.ok(lab.records.length&&lab.hints.length===3&&lab.rubric.length>=3);}
 assert.equal(parseLabArtifact('{}'),null);assert.equal(parseLabArtifact('null'),null);assert.equal(parseLabArtifact(serializeLabArtifact({artifact:'x',analysis:'x',nextStep:'x',sampleOutput:'',selections:[1]})),null);
 const other={'oai-authenticated-user-id':'v26-other','oai-authenticated-user-email':'other@example.test'};
 assert.equal((await request('/api/v1/portfolio','GET',undefined,{})).status,401);
 assert.equal((await request('/api/v1/portfolio','POST',{accepted:true})).status,405);
 assert.equal((await request('/api/v1/labs','POST',{id:labs[0].id,revision:0},{})).status,401);
 assert.equal((await request('/api/v1/labs','POST',{id:labs[0].id,revision:0},learner,'https://evil.test')).status,403);
 assert.equal((await request('/api/v1/labs','POST',null)).status,400);
 assert.equal((await request('/api/v1/projects','POST',{action:'draft',moduleId:labs[0].id,revision:0,content:{}})).status,403);
 let reviews=0;
 for(const lab of labs){
  await request('/api/v1/learning','POST',{action:'focus',skill:lab.skill});
  for(const w of workshops.filter(w=>w.skillId===lab.skill))await db.prepare('INSERT OR IGNORE INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?)').bind(learner['oai-authenticated-user-id'],w.id,'2026-01-01','2026-01-01').run();
  const selections=lab.id==='lab-cyber-auth'?['e2','e3','e4']:lab.id==='lab-cyber-http'?['h2','h3']:lab.id==='lab-cyber-phishing'?['p1','p2','p3']:lab.options.map(o=>o.id);
  const artifact={artifact:lab.task+' I used the supplied evidence to make the requested artifact and stated what is still unknown.',analysis:'The supplied records are fictional. I traced my conclusion to each relevant record and separated observation from inference. I used only the provided hints.',nextStep:'Retest the stated normal and failure cases, record expected and actual outcomes, and preserve evidence. Review uncertainty with a responsible reviewer before acting.',sampleOutput:lab.structured?JSON.stringify({tasks:[{title:'Practise loops',minutes:20}]}):'',selections};
  const content={code:serializeLabArtifact(artifact),repository:'',readme:lab.task,tests:artifact.nextStep,reflection:artifact.analysis};
  const moduleId=lab.id,api='/api/v1/projects',get=()=>request(api+'?module='+moduleId),save=(c,revision)=>request(api,'POST',{action:'draft',moduleId,revision,content:c});
  assert.equal((await get()).data.canEdit,true);
  const bad={...content,code:serializeLabArtifact({...artifact,selections:[],sampleOutput:'bad'})};
  assert.equal((await save(bad,0)).status,200);
  assert.equal((await request('/api/v1/labs','POST',{id:moduleId,revision:1,passed:true})).data.passed,false,'Client flags cannot forge a rule result');
  assert.equal((await get()).data.canSubmit,false);
  assert.equal((await save(content,1)).status,200);
  assert.equal((await save(content,1)).data.draft.revision,2,'Identical retries do not create revisions');
  assert.equal((await save(bad,1)).status,409);
  assert.deepEqual((await get()).data.draft.content,content,'Persisted draft survives a fresh request');
  assert.equal((await request('/api/v1/labs','POST',{id:moduleId,revision:1})).status,409);
  const checked=await request('/api/v1/labs','POST',{id:moduleId,revision:2});assert.equal(checked.status,200);assert.equal(checked.data.passed,true);
  assert.equal((await request('/api/v1/labs','POST',{id:moduleId,revision:2})).data.passed,true);
  const portfolio=(await request('/api/v1/portfolio')).data;assert.ok(portfolio.practice.some(p=>p.id===moduleId&&p.status==='Rule checks completed'));
  assert.equal((await request('/api/v1/portfolio?userId='+learner['oai-authenticated-user-id'],'GET',undefined,other)).data.projects.length,0);
  const id=crypto.randomUUID(),submit={action:'submit',moduleId,revision:2,id,confirmOwnWork:true};
  assert.equal((await request(api,'POST',submit)).status,201);assert.equal((await request(api,'POST',submit)).data.submissions.length,1);
  assert.equal((await request(api+'?id='+id,'GET',undefined,other)).status,404);
  let row=(await get()).data.submissions[0];
  const review={action:'review',id,reviewId:crypto.randomUUID(),status:'changes_requested',checks:row.rubric.map(()=>false),feedback:'Revise the artifact to separate the observed facts from your hypothesis and add a recovery test.'};
  assert.equal((await request(api,'POST',review)).status,403);assert.equal((await request(api,'POST',review,owner)).status,200);
  assert.equal((await request('/api/v1/portfolio')).data.projects.find(p=>p.moduleId===moduleId).status,'Needs improvement');
  const improved={...content,code:serializeLabArtifact({...artifact,analysis:artifact.analysis+' Revision: added a specific recovery test.'})};
  assert.equal((await save(improved,2)).status,200);
  assert.ok(!(await request('/api/v1/portfolio')).data.practice.some(p=>p.id===moduleId&&p.status==='Rule checks completed'),'Stale checks do not describe changed evidence');
  const nextId=crypto.randomUUID();assert.equal((await request(api,'POST',{...submit,id:nextId,revision:3})).status,201);
  const accepted={...review,id:nextId,reviewId:crypto.randomUUID(),status:'approved',checks:row.rubric.map(()=>true),feedback:'The revised artifact meets this lab rubric; retain the evidence and limitations.'};
  assert.equal((await request(api,'POST',accepted,owner)).status,200);assert.equal((await request(api,'POST',accepted,owner)).status,200);
  row=(await request('/api/v1/portfolio')).data.projects.find(p=>p.moduleId===moduleId);assert.equal(row.status,'Reviewed and accepted');assert.equal(row.submissions,2);assert.equal(row.feedback,accepted.feedback);
  assert.deepEqual((await request(api+'?id='+id)).data.content,content,'Earlier submitted artifacts remain immutable');reviews++;
 }
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM learning_rewards').first()).n,0,'Labs, views and reviews award no forged XP');
 const {curriculum}=await import('./load-course-source.mjs');
 await request('/api/v1/learning','POST',{action:'focus',skill:'python'});
 for(const m of curriculum.modules.filter(m=>m.id!=='python-start')){
  for(const l of m.lessons)await db.prepare('INSERT OR IGNORE INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?)').bind(learner['oai-authenticated-user-id'],l.id,'2026-01-01','2026-01-01').run();
  await db.prepare('INSERT INTO module_assessments(user_id,module_id,variant,learner_name,completed_at,updated_at) VALUES(?,?,0,?,?,?)').bind(learner['oai-authenticated-user-id'],m.id,'Dev','2026-01-01','2026-01-01').run();
 }
 const arenaId='arena-python-anagram';
 const forged=await request('/api/v1/arena','POST',{id:arenaId,action:'check',code:'pass',revision:0,passed:true,results:[{passed:true}]});
 assert.equal(forged.status,200);assert.equal(forged.data.challenges.find(c=>c.id===arenaId).passedAt,null,'New Arena checks cannot self-verify');
 assert.equal((await request('/api/v1/projects?module='+arenaId)).data.draft.content.code,'pass');
 assert.equal((await request('/api/v1/projects?module='+arenaId)).data.canEdit,true);
 const arenaContent={code:'def is_anagram(s, t):\n    return False',repository:'',readme:'My attempted algorithm and its limitations.',tests:'Public sample tests are incomplete; reviewer must inspect edge cases.',reflection:'I used supplied hints. This is an attempt, not a verified solution.'};
 const savedArena=await request('/api/v1/projects','POST',{action:'draft',moduleId:arenaId,revision:0,content:arenaContent});assert.equal(savedArena.status,200);
 const arenaSubmission=crypto.randomUUID();
 const submittedArena=await request('/api/v1/projects','POST',{action:'submit',moduleId:arenaId,revision:1,id:arenaSubmission,confirmOwnWork:true});assert.equal(submittedArena.status,201);
 assert.equal((await request('/api/v1/portfolio')).data.projects.find(p=>p.moduleId===arenaId).status,'Awaiting review','Submitting sample-passing or failing code is never verification');
 const arenaRow=submittedArena.data.submissions[0];
 assert.equal((await request('/api/v1/projects','POST',{action:'review',id:arenaSubmission,reviewId:crypto.randomUUID(),status:'changes_requested',checks:arenaRow.rubric.map(()=>false),feedback:'Your function fails ordinary anagrams. Build character counts and test repeat frequencies.'},owner)).status,200);
 assert.equal((await request('/api/v1/portfolio')).data.projects.find(p=>p.moduleId===arenaId).status,'Needs improvement');

 const before=(await request('/api/v1/portfolio')).data.primarySkill;
 await request('/api/v1/projects?module=lab-ai-prompt-vague');await request('/api/v1/portfolio');
 assert.equal((await request('/api/v1/portfolio')).data.primarySkill,before,'Exploration does not switch focus');
 assert.equal((await request('/api/v1/portfolio?owner=1','GET',undefined,owner)).data.projects.length,0,'Portfolio has no owner data bypass');
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM learning_rewards').first()).n,0);
 console.log(`V26 integration passed: ${reviews} lab save/check/submit/review/revise/accept workflows; immutable history, stale-check rejection, private portfolio, account isolation, no XP, primary-skill preservation and new Arena forged-pass rejection.`);
} finally {await mf.dispose()}
