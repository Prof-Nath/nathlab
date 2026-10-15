import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {sourceModule, curriculum, navigation} from './load-course-source.mjs';
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(p=>({type:'ESModule',path:resolve('dist/server',p)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://teaching.test',uid='teaching-student',identity={'oai-authenticated-user-id':uid,'oai-authenticated-user-email':'teaching@example.test'};
const workshops=JSON.parse(await readFile('lib/paths/workshops.json','utf8')),{lessonNotes}=await sourceModule('lib/learning/lesson-notes.ts');
const targets=workshops.filter(w=>lessonNotes[w.id]?.diagram);
async function request(body){const r=await mf.dispatchFetch(root+'/api/v1/paths',{method:'POST',headers:{...identity,Origin:root,'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
try{
 const db=await mf.getD1Database('DB');for(const f of (await readdir('drizzle')).filter(p=>p.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+f,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 await db.prepare('INSERT INTO learning_state(user_id,primary_skill,updated_at) VALUES(?,?,?)').bind(uid,'web','2026-10-14').run();
 const snapshot=async()=>Promise.all(['lesson_progress','learning_rewards','project_submissions'].map(async table=>(await db.prepare('SELECT * FROM '+table+' ORDER BY rowid').all()).results));
 for(const m of targets){
  await db.prepare('UPDATE learning_state SET primary_skill=? WHERE user_id=?').bind(m.skillId,uid).run();
  for(const prev of workshops.filter(w=>w.skillId===m.skillId).slice(0,workshops.filter(w=>w.skillId===m.skillId).findIndex(w=>w.id===m.id)))await db.prepare('INSERT OR IGNORE INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?)').bind(uid,prev.id,'2026-10-14','2026-10-14').run();
  const before=await snapshot(),body={action:'checkpoint',moduleId:m.id,draft:'Independent expected versus actual test record with a counterexample and disclosed limitations.',revision:0,practiceConfirmed:true,answers:m.checks.map(c=>(c.correct+1)%c.options.length)};
  const wrong=await request(body);assert.equal(wrong.status,422,m.id);assert.equal(wrong.data.feedback.length,m.checks.length);assert.ok(wrong.data.feedback.every(f=>!f.passed&&f.message.startsWith('Try this next: ')));assert.ok(new Set(wrong.data.feedback.map(f=>f.message)).size>=Math.min(3,m.checks.length));
  assert.ok(wrong.data.feedback.every(f=>Object.keys(f).sort().join(',')==='message,passed'));assert.deepEqual(await snapshot(),before,'Incorrect checkpoint must not save progress or rewards');
  const missing=await request({...body,answers:[]});assert.equal(missing.status,400);assert.deepEqual(await snapshot(),before);
  const r=await mf.dispatchFetch(root+'/paths/'+m.skillId+'/'+m.id);assert.equal(r.status,200);const html=await r.text();assert.ok(html.includes('data-teaching-note="'+m.id+'"')&&html.includes('data-concept-diagram="'+lessonNotes[m.id].diagram+'"'),m.id+' diagram missing from actual learner route');assert.ok(html.includes('id="workshop-workspace"')&&html.includes('id="workshop-checkpoint"'));assert.ok(html.includes('From explanation to your own evidence'));
 }
 for(const id of ['cybersecurity-workshop-2','cybersecurity-workshop-5','cybersecurity-workshop-8']){const before=await snapshot();const r=await mf.dispatchFetch(root+'/paths/cybersecurity/'+id);assert.equal(r.status,200);assert.ok((await r.text()).includes('data-guided-project="'+id+'"'));assert.deepEqual(await snapshot(),before,'Reading a project guide cannot award progress or alter evidence');}
 const preview=await readFile('app/admin/preview/owner-preview.tsx','utf8');assert.ok(preview.includes("'/learn?lessonId=' + encodeURIComponent(l.id)"));assert.ok(!preview.includes("'/learn?lesson='"));
 for(const lesson of curriculum.courseLessons.filter(l=>lessonNotes[l.id]?.diagram)){const href=navigation.lessonLink(curriculum.lessonIndex(lesson.id));assert.equal(new URL(href,root).searchParams.get('lessonId'),lesson.id);}
 console.log('Teaching integration passed: '+targets.length+' actual workshop routes render their diagrams and practice anchors, three guided cybersecurity project routes; incorrect/missing checkpoint attempts retain drafts, evidence and XP; concept-specific safe hints; owner-to-learner stable-ID query contract. Local tests only.');
}finally{await mf.dispose();}
