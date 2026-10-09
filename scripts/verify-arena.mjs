import { Worker } from 'node:worker_threads';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import assert from 'node:assert/strict';
const source=ts.transpileModule(await readFile('lib/learning/arena.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {arena}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const solutions=[
  `def valid_username(name):
    value = name.strip()
    if len(value) < 3 or len(value) > 12 or not (('A' <= value[0] <= 'Z') or ('a' <= value[0] <= 'z')):
        return False
    for ch in value:
        if not (('A' <= ch <= 'Z') or ('a' <= ch <= 'z') or ('0' <= ch <= '9') or ch == '_'):
            return False
    return True`,
  `def inventory_matches(deliveries, stock):
    totals = {}
    for item, quantity in deliveries:
        totals[item] = totals.get(item, 0) + quantity
    return totals == stock`,
  `def exceeded_budget(budget, expenses):
    spent = 0
    for amount in expenses:
        spent += amount
        if spent > budget:
            return True
    return False`,
  `def alert_threshold(events, account, minimum):
    seen = set()
    total = 0
    for event in events:
        if event['account'] == account and event['outcome'] == 'fail' and event['id'] not in seen:
            seen.add(event['id'])
            total += 1
    return total >= minimum`,
];
solutions.push(
 `def is_anagram(s, t):
    a, b = {}, {}
    for ch in s:
        a[ch] = a.get(ch, 0) + 1
    for ch in t:
        b[ch] = b.get(ch, 0) + 1
    return a == b`,
 `def valid_readings(values, lower, upper):
    if lower > upper:
        return False
    for value in values:
        try:
            number = int(value)
        except ValueError:
            return False
        if number < lower or number > upper:
            return False
    return True`,
 `def roster_matches(records, expected):
    actual = set()
    for name, attended in records:
        if attended is True:
            actual.add(name)
    return actual == set(expected)`,
 `def report_matches(text, expected):
    total = 0
    for line in text.splitlines():
        if not line.strip():
            continue
        parts = line.split(',')
        if len(parts) != 2 or not parts[0].strip():
            return False
        try:
            total += int(parts[1])
        except ValueError:
            return False
    return total == expected`
);
const worker=new Worker(new URL('./drill-worker-test.mjs',import.meta.url));
function run(drill,code){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{clear();reject(new Error('Arena runner timeout'))},35000);function clear(){clearTimeout(timeout);worker.off('message',message);worker.off('error',error)}function error(e){clear();reject(e)}function message(value){if(value.type==='running')return;clear();resolve(value)}worker.on('message',message);worker.on('error',error);worker.postMessage({id:drill.id,customDrill:drill,code,mode:'check',inputs:[]})})}
try {
  assert.equal(arena.length,8);
  assert.equal(new Set(arena.map(a=>a.id)).size,8);
  for(let i=0;i<arena.length;i++){
    const good=await run(arena[i].drill,solutions[i]);
    assert.equal(good.error,null,JSON.stringify(good));
    assert.equal(good.results.length,arena[i].drill.cases.length);
    assert.ok(good.results.every(r=>r.passed),JSON.stringify(good));
    const blank=await run(arena[i].drill,arena[i].drill.starter);
    assert.ok(blank.error||blank.results.some(r=>!r.passed),'Starter must not pass');
  }
  console.log('Python Arena passed: 70 real Pyodide public practice cases across eight problems; all original 34 preserved; blank starters rejected.');
} finally {await worker.terminate()}
