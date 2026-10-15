import assert from 'node:assert/strict';
import { sourceModule, curriculum } from './load-course-source.mjs';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';
const load = async path => import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(await readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const career = await load('lib/portfolio/career.ts');
assert.equal(career.acceptedEvidence({status:'approved',content:'{}',rubric:'[]',review_checks:'[]',reviewed_at:'2026-10-12'}),null);
for(const url of ['javascript:alert(1)','http://example.test','https://name:secret@example.test','not a link']) assert.equal(career.safeWorkLink(url),'');
assert.equal(career.safeWorkLink('https://example.test/work'),'https://example.test/work');
const notes = (await sourceModule('lib/learning/lesson-notes.ts')).lessonNotes;
const workshops = JSON.parse(await readFile('lib/paths/workshops.json','utf8'));
assert.equal(Object.keys(notes).length,25);
const visualKinds=new Set(['python-execution','cyber-risk','ai-evaluation','web-request','design-evidence']);
for(const [id,note] of Object.entries(notes)) { assert.ok(curriculum.courseLessons.some(l=>l.id===id) || workshops.some(w=>w.id===id)); assert.ok(note.concepts.length>=2&&note.practice&&note.conclusion); assert.ok(note.diagram || visualKinds.has(note.visual)); }
assert.deepEqual(notes['ai-workshop-5'].matrix,{tp:2,fp:1,fn:1,tn:6});
const require=createRequire(import.meta.url), wranglerRequire=createRequire(require.resolve('wrangler/package.json'));
const {Miniflare}=wranglerRequire('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://career.test', user={'oai-authenticated-user-id':'career-one','oai-authenticated-user-email':'one@example.test'},other={'oai-authenticated-user-id':'career-two','oai-authenticated-user-email':'two@example.test'};
async function get(headers=user,path='/api/v1/portfolio/career') {const r=await mf.dispatchFetch(root+path,{headers}); return {status:r.status,data:await r.json()};}
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort()) for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean)) await db.prepare(sql).run();
 assert.equal((await get({})).status,401);
 assert.equal((await mf.dispatchFetch(root+'/api/v1/portfolio/career',{method:'POST',headers:user,body:'{"accepted":true}'})).status,405);
 const content={code:'PRIVATE SOURCE MUST NOT LEAK',repository:'https://example.test/work',readme:'Built a synthetic decision brief.',tests:'PRIVATE TEST NOTES',reflection:'PRIVATE REFLECTION'};
 async function insert(id,status,reviewedAt,checks,module='ai-workshop-1'){await db.prepare('INSERT INTO project_submissions(id,user_id,module_id,content,rubric,status,review_checks,feedback,created_at,reviewed_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,'career-one',module,JSON.stringify(content),'["Explain evidence","State limits"]',status,JSON.stringify(checks),'PRIVATE OWNER FEEDBACK','2026-10-01',reviewedAt).run();}
 await insert('accepted-original','approved','2026-10-02',[true,true]);
 await insert('latest-awaiting','submitted',null,[]);
 await insert('forged-review','approved','2026-10-03',[true,false],'ai-workshop-2');
 await insert('missing-review','approved',null,[true,true],'ai-workshop-3');
 await insert('unknown-id','approved','2026-10-04',[true,true],'invented-project');
 await db.prepare('INSERT INTO project_drafts(user_id,module_id,content,revision,updated_at) VALUES(?,?,?,?,?)').bind('career-one','ai-workshop-1',JSON.stringify({...content,readme:'Unreviewed changes'}),2,'2026-10-05').run();
 for(const id of ['ai-workshop-1','invented-lesson']) await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?)').bind('career-one',id,'2026-10-01','2026-10-01').run();
 const result=await get();assert.equal(result.status,200);assert.equal(result.data.projects.length,1);assert.equal(result.data.projects[0].submissionId,'accepted-original');assert.equal(result.data.projects[0].description,content.readme);assert.deepEqual(result.data.credentials,[]);assert.equal(result.data.pathways.find(p=>p.skill==='ai').completed,1);
 const serialized=JSON.stringify(result.data);for(const secret of ['PRIVATE SOURCE','PRIVATE TEST NOTES','PRIVATE REFLECTION','PRIVATE OWNER FEEDBACK','Unreviewed changes','one@example.test']) assert.ok(!serialized.includes(secret));
 assert.equal((await get(other,'/api/v1/portfolio/career?userId=career-one')).data.projects.length,0);
 const text=career.careerDescription(result.data.projects[0],'Temporary platform',['Python']);assert.ok(text.includes('self-declared')&&text.includes('not an accredited certification'));
 await db.prepare("UPDATE project_submissions SET status='changes_requested' WHERE id='accepted-original'").run();assert.equal((await get()).data.projects.length,0,'Eligibility is rechecked each request');
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM learning_rewards').first()).n,0);
 console.log('V32 passed: private career API, account isolation, accepted-version integrity, malformed/unknown evidence exclusion, no private code/feedback leakage, no credential fabrication or XP, safe external links and 25 teaching-note references.');
} finally {await mf.dispose();}
