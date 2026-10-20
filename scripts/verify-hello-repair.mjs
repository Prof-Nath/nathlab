import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {readFile,readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import ts from 'typescript';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import {curriculum,sourceModule} from './load-course-source.mjs';
const lesson=curriculum.courseLessons.find(l=>l.id==='python-start-hello'),drill=lesson.drill;
assert.equal(drill.id,'first-hello-v1');assert.equal(drill.starter,'print("")');assert.equal(lesson.lesson.code,'print("Hello")','Worked example remains intact');
const {practiceHints}=await sourceModule('lib/learning/practice-guidance.ts');
assert.ok(practiceHints(drill).every(h=>!h.includes('print("Hello")')));
const worker=new Worker(new URL('./drill-worker-test.mjs',import.meta.url));
function run(code,mode='check'){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{clean();reject(Error('Python test timed out'))},30000);function clean(){clearTimeout(timeout);worker.off('error',error);worker.off('message',message)}function error(e){clean();reject(e)}function message(data){if(data.type==='running')return;clean();resolve(data)}worker.on('error',error);worker.on('message',message);worker.postMessage({id:drill.id,code,mode,inputs:[]});})}
let empty,correct,incorrect,experiment;
try{
 empty=await run(drill.starter);assert.equal(empty.error,null);assert.equal(empty.results[0].passed,false);assert.equal(empty.results[0].actual,'');
 correct=await run('print("Hello")');assert.equal(correct.results[0].actual,'Hello');assert.equal(correct.results[0].passed,true);
 incorrect=await run('print("Helo")');assert.equal(incorrect.results[0].passed,false);
 for(const code of ['','print("hello")','print(" Hello")']){const r=await run(code);assert.ok(r.error||r.results.some(c=>!c.passed),code);}
 experiment=await run('print("Welcome")','run');assert.equal(experiment.results[0].actual,'Welcome');assert.equal(experiment.error,null);
}finally{await worker.terminate();}
// Production Drill component events; feed real execution results through a transport fixture.
const states=[],refs=[];let stateIndex=0,refIndex=0;const effects=[];
const hooks={...React,useId:()=> 'hello-test',useEffect(fn){effects.push(fn)},useState(initial){const i=stateIndex++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v}]},useRef(initial){const i=refIndex++;return refs[i]??(refs[i]={current:initial})}};
const Button=()=>null,stub=()=>null;
const imports={react:hooks,'@/lib/learning/error-guidance':await sourceModule('lib/learning/error-guidance.ts'),'@/lib/learning/practice-guidance':{practiceHints},'@/app/nath-tutor':{NathTutor:stub},'@/lib/learning/arena':{arena:[]},'@/lib/learning/curriculum':curriculum,'@/lib/learning/python-literal':await sourceModule('lib/learning/python-literal.ts'),'@/components/ui/button':{Button},'lucide-react':Object.fromEntries(['Play','Square','CheckCheck','Download','Lightbulb'].map(k=>[k,stub])),'@/components/ui/alert-dialog':Object.fromEntries(['AlertDialog','AlertDialogTrigger','AlertDialogContent','AlertDialogHeader','AlertDialogTitle','AlertDialogDescription','AlertDialogFooter','AlertDialogCancel','AlertDialogAction'].map(k=>[k,stub]))};
const exports={};new Function('exports','require',ts.transpileModule(await readFile('app/learn/drill.tsx','utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports,p=>p==='react/jsx-runtime'?jsx:imports[p]??(()=>{throw Error('Missing fixture '+p)})());
const originals={window:globalThis.window,Worker:globalThis.Worker};let transport,passes=0,reports=0;
globalThis.window={addEventListener(){},removeEventListener(){}};globalThis.Worker=class{constructor(){transport=this}postMessage(v){this.request=v}terminate(){}};
const props={index:curriculum.lessonIndex(lesson.id),onDirty(){},onPassed(){passes++},onReport:async(results,code)=>{reports++;assert.equal(code,'print("Hello")');assert.ok(results.every(r=>r.passed));return 1}};
function render(){stateIndex=0;refIndex=0;effects.length=0;const tree=exports.Drill(props);for(const fn of effects)fn();return tree;}
function nodes(tree){if(!tree||typeof tree!=='object')return[];if(Array.isArray(tree))return tree.flatMap(nodes);return[tree,...nodes(tree.props?.children)];}
const text=n=>typeof n==='string'?n:Array.isArray(n)?n.map(text).join(''):n?.props?text(n.props.children):'';
function click(tree,label){const n=nodes(tree).find(n=>n.type===Button&&text(n).trim()===label);assert.ok(n,label);assert.ok(!n.props.disabled);n.props.onClick();}
try{
 let tree=render();assert.equal(nodes(tree).find(n=>n.type==='textarea').props.value,drill.starter);assert.equal(passes,0);assert.equal(reports,0);
 click(tree,'Check drill');assert.equal(transport.request.code,drill.starter);await transport.onmessage({data:{type:'result',...empty}});tree=render();assert.ok(text(tree).includes('No text was displayed'));assert.equal(passes,0);assert.equal(reports,0);
 nodes(tree).find(n=>n.type==='textarea').props.onChange({target:{value:'print("Helo")'}});tree=render();click(tree,'Check drill');await transport.onmessage({data:{type:'result',...incorrect}});tree=render();assert.ok(text(tree).includes('Check the spelling'));assert.equal(passes,0);assert.equal(reports,0);
 nodes(tree).find(n=>n.type==='textarea').props.onChange({target:{value:'print("Welcome")'}});tree=render();click(tree,'Run code');await transport.onmessage({data:{type:'result',...experiment}});tree=render();assert.ok(text(tree).includes('Run complete'));assert.equal(passes,0);assert.equal(reports,0);
 nodes(tree).find(n=>n.type==='textarea').props.onChange({target:{value:'print("Hello")'}});tree=render();click(tree,'Check drill');await transport.onmessage({data:{type:'result',...correct}});render();assert.equal(passes,1);assert.equal(reports,1);
 // Saved learner work is authoritative on return, including intentionally empty drafts.
 for(const draft of ['print("Hello")','']){states.length=0;refs.length=0;props.initialDraft=draft;tree=render();assert.equal(nodes(tree).find(n=>n.type==='textarea').props.value,draft);}
}finally{globalThis.window=originals.window;globalThis.Worker=originals.Worker;}
// Isolated synthetic HTTP account + D1 checks; no hosted identities or learner records.
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://hello.test',identity=id=>({'oai-authenticated-user-id':id,'oai-authenticated-user-email':id+'@example.test'});
async function request(body,id='hello-fresh'){const r=await mf.dispatchFetch(root+'/api/v1/learning',{method:body?'POST':'GET',headers:{...identity(id),...(body?{'Content-Type':'application/json',Origin:root}:{})},...(body?{body:JSON.stringify(body)}:{})});return{status:r.status,data:await r.json()};}
try{
 const db=await mf.getD1Database('DB');for(const file of(await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of(await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 await request({action:'focus',skill:'python'});const post=body=>request({...body,lessonId:lesson.id});
 const noAward=async()=>{const r=await db.prepare('SELECT drill_passed,completed_at FROM lesson_progress WHERE user_id=? AND lesson_id=?').bind('hello-fresh',lesson.id).first();assert.ok(!r?.drill_passed&&!r?.completed_at);assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM learning_rewards WHERE user_id=?').bind('hello-fresh').first()).n,0);};
 await request();await noAward();
 assert.equal((await post({action:'drill',code:drill.starter,revision:0,results:empty.results})).status,422);await noAward();
 // A stale/misreported success may not turn the current starter into new progress.
 assert.equal((await post({action:'drill',code:drill.starter,revision:0,results:correct.results})).status,422);assert.equal((await post({action:'drill',results:correct.results})).status,422);await noAward();
 for(let i=0;i<lesson.content.checks.length;i++)assert.equal((await post({action:'reasoning',question:i,answer:lesson.content.checks[i].answer})).status,200);
 assert.equal((await post({action:'checkpoint',choice:lesson.lesson.correct})).status,422);await noAward();
 assert.equal((await post({action:'drill',code:'print("Helo")',revision:0,results:incorrect.results})).status,422);await noAward();
 assert.equal((await post({action:'drill',code:'print("Hello")',revision:0,results:correct.results})).status,200);assert.equal((await request()).data.progress.find(p=>p.lesson_id===lesson.id).draft,'print("Hello")');
 const pass=await post({action:'checkpoint',choice:lesson.lesson.correct});assert.equal(pass.status,200);assert.ok(pass.data.earnedXP>0);const completed=pass.data.progress.find(p=>p.lesson_id===lesson.id);assert.ok(completed.completed_at);
 const retry=await post({action:'checkpoint',choice:lesson.lesson.correct});assert.equal(retry.data.earnedXP,0);assert.equal(retry.data.progress.find(p=>p.lesson_id===lesson.id).completed_at,completed.completed_at);
 assert.deepEqual((await request(undefined,'hello-other')).data.progress,[]);
 const before=await db.prepare('SELECT * FROM lesson_progress WHERE user_id=?').bind('hello-fresh').all();await request();const after=await db.prepare('SELECT * FROM lesson_progress WHERE user_id=?').bind('hello-fresh').all();assert.deepEqual(after.results,before.results,'Returning GET must preserve completed learner records');
 // Previously saved completion from the old full-answer starter remains unchanged.
 await request({action:'focus',skill:'python'},'hello-legacy');await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,draft,revision,reasoning_mask,drill_passed,completed_at,updated_at) VALUES(?,?,?,?,?,?,?,?)').bind('hello-legacy',lesson.id,'print("Hello")',7,curriculum.requiredMask(curriculum.lessonIndex(lesson.id)),1,'2026-10-19','2026-10-19').run();
 const legacy=(await request(undefined,'hello-legacy')).data.progress[0];assert.equal(legacy.completed_at,'2026-10-19');assert.equal(legacy.revision,7);assert.equal(legacy.draft,'print("Hello")');assert.equal(legacy.drill_passed,1);
 console.log('Hello repair PASS: real Python empty/wrong/correct/run; production component untouched/wrong/Run cannot report a pass, correct code reports once; saved drafts restored; API starter/missing-code rejection, gated completion, one XP award, retries, account isolation and old completions preserved. UI transport and identities are fixtures, not browser sign-in tests.');
}finally{await mf.dispose();}
