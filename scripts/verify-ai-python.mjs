import {Worker} from 'node:worker_threads';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const row=JSON.parse(await readFile('lib/paths/workshops.json','utf8')).find(x=>x.id==='ai-workshop-15');
const drill=row.pythonDrill;assert.equal(drill.cases.length,9);
const worker=new Worker(new URL('./drill-worker-test.mjs',import.meta.url));
const solution=`def valid_demand_rows(rows):
    if not rows:
        return False
    seen = set()
    for row in rows:
        ident = row.get('id')
        temperature = row.get('temperature')
        demand = row.get('demand')
        if not isinstance(ident, str) or not ident.strip() or ident in seen:
            return False
        if not isinstance(temperature, (int, float)) or isinstance(temperature, bool):
            return False
        if not isinstance(demand, (int, float)) or isinstance(demand, bool) or demand < 0:
            return False
        seen.add(ident)
    return True`;
function run(code){return new Promise((resolve,reject)=>{const t=setTimeout(()=>{clean();reject(new Error('AI Python runner timed out'))},35000);function clean(){clearTimeout(t);worker.off('message',message);worker.off('error',error)}function error(e){clean();reject(e)}function message(value){if(value.type==='running')return;clean();resolve(value)}worker.on('message',message);worker.on('error',error);worker.postMessage({id:drill.id,customDrill:drill,code,mode:'check',inputs:[]})})}
try{
 const good=await run(solution);assert.equal(good.error,null,JSON.stringify(good));assert.ok(good.results.every(x=>x.passed),JSON.stringify(good));
 const blank=await run(drill.starter);assert.ok(blank.error||blank.results.some(x=>!x.passed));
 const shallow=await run('def valid_demand_rows(rows):\n    for row in rows:\n        pass\n    return True');assert.ok(shallow.results.some(x=>!x.passed));
 console.log('AI Python lab passed: nine real Pyodide data-quality cases, blank and shallow solutions rejected.');
}finally{await worker.terminate()}
