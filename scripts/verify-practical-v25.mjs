import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import ts from 'typescript';
import vm from 'node:vm';
async function load(path){return import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(await readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'))}
const web=await load('lib/paths/web-challenge.ts'),design=await load('lib/paths/design-practice.ts'),preview=await load('lib/paths/preview.ts');
const original='<main><h1>Legacy draft</h1></main><style>h1{color:blue}</style><script>let count=0;</script>';
assert.deepEqual(web.splitWebSource(original),{html:'<main><h1>Legacy draft</h1></main>',css:'h1{color:blue}',javascript:'let count=0;'});
assert.deepEqual(web.splitWebSource(web.joinWebSource(web.splitWebSource(original))),web.splitWebSource(original));
assert.ok(web.splitWebSource('<script src="https://example.test/x.js"></script>').html.includes('src='),'Do not silently rewrite unsupported script tags');
assert.equal(web.obviousBlockingLoop('while(true){}'),true);assert.equal(web.obviousBlockingLoop('for(;;){}'),true);assert.equal(web.obviousBlockingLoop('for(let i=0;i<3;i++){}'),false);
const document=preview.previewDocument('<script>throw new Error("practice error")</script>','session',[{kind:'exists',selector:'h1',label:'Page heading'}]);
for(const directive of ["connect-src 'none'","form-action 'none'","frame-src 'none'","worker-src 'none'"])assert.ok(document.includes(directive));
const scripts=[...document.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match=>match[1]);
const events={},reports=[],context={parent:{postMessage:data=>reports.push(data)},window:{addEventListener:(key,callback)=>events[key]=callback,innerWidth:360},document:{addEventListener:(key,callback)=>events[key]=callback,querySelector:()=>({}),querySelectorAll:()=>[{}],documentElement:{scrollWidth:360}},console:{log:()=>{}},setTimeout:callback=>callback(),String,Event};
vm.runInNewContext(scripts[0],context,{timeout:100});events.DOMContentLoaded();assert.equal(reports.find(r=>r.kind==='checks').payload[0].passed,true);events.error({message:'practice error'});assert.ok(reports.some(r=>r.kind==='error'&&r.payload==='practice error'));
assert.ok(!preview.previewDocument('', '</script><script>alert(1)</script>').includes('session":"</script>'),'Bridge configuration escapes closing tags');
assert.equal(design.contrastRatio('#000000','#ffffff'),21);assert.equal(design.contrastRatio('red','#fff'),null);assert.ok(design.contrastRatio('#aaaaaa','#ffffff')<4.5);
const artifact=design.designArtifact('My existing critique notes');assert.equal(artifact.notes,'My existing critique notes');
const caseFile={issues:[{id:'label'}]};assert.ok(design.critiqueFeedback(artifact,caseFile).some(x=>!x.passed));
const valid={...artifact,selectedIssues:['label'],rationale:'A'.repeat(80),flow:'B'.repeat(60),testPlan:'C'.repeat(80)};assert.ok(design.critiqueFeedback(design.designArtifact(design.serializeDesign(valid)),caseFile).every(x=>x.passed));
assert.equal(design.designArtifact('{"kind":"design-artifact","version":1,"spacing":999,"selectedIssues":"bad"}').spacing,16);
const rows=JSON.parse(await readFile('lib/paths/workshops.json','utf8'));
const baseline=JSON.parse(execFileSync('git',['show','28cebac85e567e7a031903c8a902bef06b453bdd:lib/paths/workshops.json'],{encoding:'utf8'}));
for(const old of baseline){const current=rows.find(row=>row.id===old.id);assert.ok(current);for(const key of Object.keys(old)){
 if(old.id==='cybersecurity-workshop-11'&&key==='sections'){
  assert.equal(current.sections.length,old.sections.length);assert.equal(current.sections[0].title,old.sections[0].title);
  for(let i=1;i<old.sections.length;i++)assert.deepEqual(current.sections[i],old.sections[i]);
  assert.ok(!current.sections[0].text.startsWith('A portfolio report'));
  for(const word of ['Encoding','Password verification','Encryption','Digital signatures','authorization'])assert.ok(current.sections[0].text.includes(word));
 }else assert.deepEqual(current[key],old[key],`${old.id} stable ${key}`);
}}
for(const row of rows){if(row.webChallenge){assert.ok(row.skillId==='web');for(const check of row.webChallenge.checks){assert.ok(['exists','text','attribute','click','input','noOverflow'].includes(check.kind));assert.ok(check.label?.trim());assert.equal(check.correct,undefined)}}if(row.designCase){assert.ok(row.skillId==='design');assert.equal(new Set(row.designCase.issues.map(x=>x.id)).size,row.designCase.issues.length);assert.ok(row.designCase.issues.every(x=>['critical','high','medium'].includes(x.priority)))}if(row.crossTrack)assert.ok(rows.some(x=>x.skillId===row.crossTrack.skill&&x.id===row.crossTrack.module))}
assert.equal(rows.filter(x=>x.webChallenge).length,7);assert.equal(rows.filter(x=>x.designCase).length,16);
console.log('V25 practice checks passed: legacy draft round trip, bounded-loop detection, sandbox policy, diagnostic bridge unit execution, contrast arithmetic, design artifact validation, stable V24 content and cross-track references. Browser behavior requires the separate live checks.');
