import {Worker} from 'node:worker_threads';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import assert from 'node:assert/strict';
const code=ts.transpileModule(await readFile('lib/learning/milestone-7.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {anagramDrill}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const worker=new Worker(new URL('./drill-worker-test.mjs',import.meta.url));
function run(code){return new Promise((resolve,reject)=>{const t=setTimeout(()=>{clean();reject(new Error('Timed out'))},30000);function clean(){clearTimeout(t);worker.off('message',message);worker.off('error',error)}function error(e){clean();reject(e)}function message(d){if(d.type==='running')return;clean();resolve(d)}worker.on('message',message);worker.on('error',error);worker.postMessage({id:anagramDrill.id,customDrill:anagramDrill,code,mode:'check',inputs:[]});});}
const solution='def is_anagram(s, t):\n    first = {}\n    second = {}\n    for character in s:\n        first[character] = first.get(character, 0) + 1\n    for character in t:\n        second[character] = second.get(character, 0) + 1\n    return first == second';
try{
 const good=await run(solution);assert.equal(good.error,null);assert.equal(good.results.length,11);assert.ok(good.results.every(r=>r.passed),JSON.stringify(good));
 const sets=await run('def is_anagram(s, t):\n    for c in s:\n        pass\n    return set(s) == set(t)');assert.equal(sets.results.find(r=>r.label==='Repeated counts differ').passed,false);
 const printed=await run(solution.replace('return first == second','print(first == second)'));assert.ok(printed.results.every(r=>!r.passed));
 const string=await run(solution.replace('return first == second','return str(first == second)'));assert.ok(string.results.every(r=>!r.passed));
 const lower=await run(solution.replace('    first = {}','    s = s.lower()\n    t = t.lower()\n    first = {}'));assert.equal(lower.results.find(r=>r.label==='Case matters').passed,false);
 const sort=await run('def is_anagram(s, t):\n    for c in s:\n        pass\n    return sorted(s) == sorted(t)');assert.match(sort.error,/not allowed/);
 const count=await run('def is_anagram(s, t):\n    for c in s:\n        if s.count(c) != t.count(c):\n            return False\n    return True');assert.match(count.error,/not allowed/);
 const blank=await run(anagramDrill.starter);assert.match(blank.error,/for or while/);
 console.log('Milestone challenge: 11 Python cases passed; incorrect counts, print-only answers, string returns, case-folding, sorting shortcuts and blank work rejected.');
}finally{await worker.terminate()}
