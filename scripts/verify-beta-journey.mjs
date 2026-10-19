import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {sourceModule} from './load-course-source.mjs';
const {workshops}=await sourceModule('lib/paths/content.ts');
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://journey.test',user={'oai-authenticated-user-id':'journey-a','oai-authenticated-user-email':'a@example.test'},other={'oai-authenticated-user-id':'journey-b','oai-authenticated-user-email':'b@example.test'},owner={'oai-authenticated-user-id':'journey-owner','oai-authenticated-user-email':(await readFile('lib/server.ts','utf8')).match(/const OWNER_EMAIL = "([^"]+)"/)[1]};
async function api(path,body,identity=user){const r=await mf.dispatchFetch(root+path,{redirect:'manual',headers:{...identity,...(body?{Origin:root,'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});let data;try{data=await r.json()}catch{}return{status:r.status,data};}
const examples={cybersecurity:'Synthetic risk register: shared passwords, outdated software, untested backups, unmanaged devices, open storage. Owner and priority for each; first controls are separate accounts and update inventory. Validate by two denied cross-account attempts and inventory review. No live targets.',ai:'Synthetic decision brief A-C: use rules for a fixed deadline; use a reviewed model suggestion for demand when historical input exists; human owner handles eligibility. Track false acceptance and test an ambiguous case. Stop automation when consent or required evidence is absent.',web:'<!doctype html><html lang="en"><head><title>Learning event</title></head><body><main><h1>Community learning day</h1><section><h2>Plan</h2><ul><li>Welcome</li><li>Practice</li><li>Review</li></ul></section><section><h2>Resources</h2><a href="https://example.com/">Example resource</a></section></main></body></html>',design:'Synthetic design brief: beginners need clear tasks; returning learners need saved work recovery. Constraints are small screen, slow connection and keyboard access. Outcome is reaching saved work in two steps. Assumptions about labels, error recovery and device availability require participant testing; none was conducted.'};
try{
 const db=await mf.getD1Database('DB');for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 assert.equal((await api('/api/account',undefined,{})).data.signedIn,false);assert.equal((await api('/api/account',{name:'Synthetic beginner',linkedin:'',analyticsConsent:false})).status,200);
 for(const skill of ['cybersecurity','ai','web','design']){
  const w=workshops.find(w=>w.id===skill+'-workshop-1');
  const before=(await db.prepare("SELECT COUNT(*) AS n FROM learning_rewards WHERE user_id='journey-a'").first()).n;
  for(const path of ['/explore','/explore/'+skill,'/paths/'+skill,'/paths/'+skill+'/'+w.id])assert.equal((await mf.dispatchFetch(root+path)).status,200,path);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM learning_rewards WHERE user_id='journey-a'").first()).n,before);
  assert.equal((await api('/api/v1/learning',{action:'focus',skill})).status,200);
  const draft=examples[skill],payload={action:'checkpoint',moduleId:w.id,draft,revision:0,practiceConfirmed:true,answers:w.checks.map(c=>(c.correct+1)%c.options.length)};
  assert.equal((await api('/api/v1/paths',payload)).status,422);assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM learning_rewards WHERE user_id='journey-a'").first()).n,before);
  assert.equal((await api('/api/v1/paths',{...payload,action:'draft'})).status,200);let state=(await api('/api/v1/paths?skill='+skill)).data;const saved=state.progress.find(p=>p.lesson_id===w.id);assert.equal(saved.draft,draft);
  assert.equal((await api('/api/v1/paths',{...payload,action:'draft',draft:draft+' conflict'})).status,409);
  const pass=await api('/api/v1/paths',{...payload,revision:saved.revision,answers:w.checks.map(c=>c.correct)});assert.equal(pass.status,200);assert.equal(pass.data.earnedXP,50);assert.equal((await api('/api/v1/paths',{...payload,revision:saved.revision,answers:w.checks.map(c=>c.correct)})).data.earnedXP,0);
  const context=await api('/api/v1/tutor?context='+w.id);assert.equal(context.status,200);assert.equal(context.data.context.skill,skill);
  const content={code:draft,repository:'',readme:'Synthetic first-project fixture. Reproduce with the provided case files and declared decisions; no live service or research result is claimed.',tests:'Fixture expected/actual: normal task preserved; invalid input must remain recoverable; boundary and failure considered. Real artifact acceptance requires human inspection.',reflection:'Automated API journey fixture with curriculum assistance. Not an observed beginner or competence outcome.'};
  const project=await api('/api/v1/projects',{action:'draft',moduleId:w.id,revision:0,content});assert.equal(project.status,200);const revision=project.data.draft.revision;
  assert.deepEqual((await api('/api/v1/projects?module='+w.id)).data.draft.content,content);
  const id=crypto.randomUUID();assert.equal((await api('/api/v1/projects',{action:'submit',moduleId:w.id,revision,id,confirmOwnWork:true})).status,201);
  const review={action:'review',id,reviewId:crypto.randomUUID(),status:'approved',feedback:'Synthetic lifecycle check only. No real learner acceptance.',checks:w.project.rubric.map(()=>true)};assert.equal((await api('/api/v1/projects',review)).status,403);assert.equal((await api('/api/v1/projects',review,owner)).status,200);
  assert.ok((await api('/api/v1/portfolio')).data.projects.some(p=>p.latestId===id&&p.status==='Reviewed and accepted'));
  const feedbackId=crypto.randomUUID();assert.equal((await api('/api/v1/feedback',{action:'create',id:feedbackId,kind:'suggestion',subject:'BETA / '+skill+' / J7 / PASS',body:'Synthetic smoke fixture: saved project and owner-only review matched expected state.',context:'/projects'})).status,201);assert.equal((await api('/api/v1/feedback?id='+feedbackId,undefined,other)).status,404);
  assert.equal((await api('/api/v1/projects?id='+id,undefined,other)).status,404);
  assert.equal((await api('/api/v1/paths?skill='+skill,undefined,{})).data.signedIn,false);
  const resumed=(await api('/api/v1/paths?skill='+skill,undefined,{...user})).data;assert.equal(resumed.progress.find(p=>p.lesson_id===w.id).draft,draft);
  const evidence=(await api('/api/v1/evidence')).data;assert.equal(evidence.eligibility.find(e=>e.skill===skill).eligible,false);assert.equal(evidence.certificates.length,0);assert.equal(evidence.publications.length,0);
 }
 const xp=await db.prepare("SELECT COUNT(*) AS n,SUM(points) AS xp FROM learning_rewards WHERE user_id='journey-a'").first();assert.equal(xp.n,4);assert.equal(xp.xp,200);
 console.log('Beginner journey PASS: four complete synthetic first-project API loops, Explore read-only, Focus, saved/reloaded/interrupted work, wrong-answer no reward, correct/retry XP, tutor context, immutable submit/owner review, private portfolio/feedback, same-identity restoration and account isolation. No automatic certificates/publications. Not native sign-in, graphical practice execution or observed learners.');
}finally{await mf.dispose();}
