import {Worker} from 'node:worker_threads';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const bank=JSON.parse(await readFile('lib/learning/module-assessment-bank.json','utf8'));
const solutions=JSON.parse(await readFile('scripts/module-assessment-solutions.json','utf8'));
const worker=new Worker(new URL('./drill-worker-test.mjs',import.meta.url));
function run(drill,code){return new Promise((resolve,reject)=>{
 const timeout=setTimeout(()=>{cleanup();reject(new Error('Assessment runtime timed out'))},30000);
 function cleanup(){clearTimeout(timeout);worker.off('message',message);worker.off('error',error)}
 function message(data){if(data.type==='running')return;cleanup();resolve(data)}
 function error(e){cleanup();reject(e)}
 worker.on('message',message);worker.on('error',error);worker.postMessage({id:drill.id,customDrill:drill,code,mode:'check',inputs:[]});
})}
try {
 assert.equal(bank.length,25);let cases=0;
 for(const entry of bank){
  assert.equal(entry.questions.length,3);assert.equal(entry.variants.length,8);
  for(const variant of entry.variants)assert.ok(variant.answer.trim(),entry.moduleId+' must have nonempty output');
  const good=await run(entry.drill,solutions[entry.drill.id]);
  assert.equal(good.error,null,entry.moduleId+': '+JSON.stringify(good));
  assert.ok(good.results.every(r=>r.passed),entry.moduleId+': '+JSON.stringify(good));cases+=good.results.length;
  const empty=await run(entry.drill,'# no solution');assert.ok(empty.results.some(r=>!r.passed),entry.moduleId);
 }
 console.log(`Module assessments: 25 solutions passed ${cases} real Python cases; blank submissions rejected; 200 trace variants have expected outputs.`);
}finally{await worker.terminate()}
