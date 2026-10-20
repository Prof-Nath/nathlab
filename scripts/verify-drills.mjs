import {Worker} from "node:worker_threads";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const files=JSON.parse(await readFile(new URL("../public/drills/catalog.json",import.meta.url)));
const drills=(await Promise.all(files.map(file=>readFile(new URL("../public"+file,import.meta.url)).then(JSON.parse)))).flat();
const solutions=[
 "original = starting_count\ncounter = starting_count + 3\nprint(original)\nprint(counter)",
 'asset_code = "007"\nupdates = 3\ndelay = 0.5\nonline = False\nprint(asset_code)\nprint(updates)\nprint(delay)\nprint(online)',
 'try:\n    age = int(input())\nexcept ValueError:\n    print("Invalid age")\nelse:\n    if age < 0:\n        print("Invalid age")\n    else:\n        print(f"Next: {age + 1}")',
 "minutes = seconds // 60\nremaining = seconds % 60\nprint(minutes)\nprint(remaining)",
 'if score < 0 or score > 100:\n    print("Invalid score")\nelif score >= 80:\n    print("Distinction")\nelif score >= 50:\n    print("Pass")\nelse:\n    print("Retry")',
 'username = input()\ntry:\n    age = int(input())\nexcept ValueError:\n    print("Invalid age")\nelse:\n    if age < 0 or age > 120:\n        print("Invalid age")\n    elif username == "admin" and age >= 18:\n        print("Access granted")\n    else:\n        print("Access denied")'
];
solutions.push(
 'for chair in range(1, chair_count + 1):\n    print(chair)\nprint("Ready")',
 'remaining = start\nwhile remaining > 0:\n    print(remaining)\n    remaining = remaining - 1\nprint("Done")',
 'count = 0\ntotal = 0\nfor value in range(1, limit + 1):\n    if value % 2 == 0:\n        count = count + 1\n        total = total + value\nprint(count)\nprint(total)',
 'while True:\n    text = input()\n    if text == "done":\n        break\n    try:\n        amount = int(text)\n    except ValueError:\n        print("Invalid")\n        continue\n    if amount < 0:\n        print("Invalid")\n        continue\n    print("Accepted")\nprint("Finished")',
 'total = 0\nentries = 0\nwhile True:\n    text = input()\n    if text == "done":\n        break\n    try:\n        amount = int(text)\n    except ValueError:\n        print("Invalid amount")\n        continue\n    if amount < 0:\n        print("Invalid amount")\n        continue\n    total = total + amount\n    entries = entries + 1\nprint("Total:", total)\nprint("Entries:", entries)\nprint("Remaining:", budget - total)'
);
solutions.push('print("Hello")','print("I can fix this")','print("Name: Dev")\nprint("Skill: Python")\nprint("Goal: Keep learning")');
const extendedSolutions=JSON.parse(await readFile(new URL("./extended-solutions.json",import.meta.url)));
solutions.push(...drills.slice(solutions.length).map(drill=>extendedSolutions[drill.id]));
let worker=new Worker(new URL("./drill-worker-test.mjs",import.meta.url));
function run(index,code,mode="check",inputs=[]){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{cleanup();reject(new Error("Test timed out"))},30000);
  function cleanup(){clearTimeout(timeout);worker.off("message",message);worker.off("error",error)}
  function error(err){cleanup();reject(err)}
  function message(data){if(data.type==="running")return;cleanup();resolve(data)}
  worker.on("message",message);worker.on("error",error);
  worker.postMessage({id:drills[index].id,code,mode,inputs});
 });
}
try{
 let tests=0;
 for(let i=0;i<drills.length;i++){
  const good=await run(i,solutions[i]);
  assert.equal(good.type,"result",JSON.stringify(good));
  assert.equal(good.error,null);
  assert.equal(good.results.length,drills[i].cases.length);
  assert.ok(good.results.every(r=>r.passed),JSON.stringify(good));
  tests+=good.results.length;
  const untouched=await run(i,drills[i].starter);
  assert.ok(untouched.error || (untouched.results.length>0 && untouched.results.some(r=>!r.passed)),"Untouched assessed starter must not pass: "+drills[i].id);
  const blank=await run(i,"# no solution");
  assert.ok(blank.results.every(r=>!r.passed),"A blank solution must fail");
 }
 const wrongType=await run(1,solutions[1].replace("online = False",'online = "False"'));
 const newLessons=[...JSON.parse(await readFile(new URL("../lib/learning/module2.json",import.meta.url))),...JSON.parse(await readFile(new URL("../lib/learning/start-here.json",import.meta.url)))];
 let teachingExamples=0;
 for(let i=0;i<newLessons.length;i++){
  const content=newLessons[i].content;
  for(const example of [...content.examples,{code:content.guided.solution,output:content.guided.output,inputs:content.guided.inputs}]){
   const result=await run(6+i,example.code,"run",example.inputs||[]);
   assert.equal(result.error,null);assert.equal(result.results[0].error,null);
   assert.equal(result.results[0].actual,example.output,"Incorrect teaching output in "+newLessons[i].id);teachingExamples++;
  }
 }
 assert.ok(wrongType.results[0].issues.some(x=>x.includes("online")));
 const wrongBoundary=await run(5,solutions[5].replace("age >= 18","age > 18"));
 assert.equal(wrongBoundary.results.find(x=>x.label==="admin, 18").passed,false);
 const wrongLogic=await run(5,solutions[5].replace('username == "admin" and age >= 18','username == "admin" or age >= 18'));
 assert.equal(wrongLogic.results.find(x=>x.label==="guest, 20").passed,false);
 const custom=await run(2,solutions[2],"run",["24"]);
 const offByOne=await run(6,solutions[6].replace("chair_count + 1","chair_count"));assert.ok(offByOne.results.some(r=>!r.passed));
 const zeroRejected=await run(10,solutions[10].replace("amount < 0","amount <= 0"));assert.equal(zeroRejected.results.find(r=>r.label==="Zero is an entry").passed,false);
 assert.equal(custom.results[0].actual,"Next: 25");
 const syntax=await run(0,"if");
 const firstError=await run(12,drills[12].starter);assert.match(firstError.error,/SyntaxError/);
 const wrongCard=await run(13,'print("Skill: Python")\nprint("Name: Dev")\nprint("Goal: Keep learning")');assert.equal(wrongCard.results[0].passed,false);
 assert.match(syntax.error,/SyntaxError/);
 const missing=await run(0,"print(unknown)");
 assert.match(missing.results[0].error,/NameError on line 1/);
 const eof=await run(2,"input(); input()","run",["18"]);
 assert.match(eof.results[0].error,/EOFError/);
 const cap=await run(0,'print("x" * 9000)');
 assert.match(cap.results[0].error,/DrillLimitError/);
 const imports=await run(0,"import js");
 assert.match(imports.error,/not enabled/);
 const escape=await run(0,"print(int.__class__)");
 assert.match(escape.error,/not enabled/);
 // Prove the UI's chosen termination strategy can stop a stuck interpreter.
 await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error("Infinite-loop test did not start")),30000);
  worker.once("message",async data=>{
   clearTimeout(timeout);
   if(data.type!=="running"){reject(new Error("Expected running"));return}
   setTimeout(async()=>{await worker.terminate();resolve()},100);
  });
  worker.postMessage({id:drills[0].id,code:"while True: pass",mode:"run",inputs:[]});
 });
 console.log("Passed: "+tests+" real Python test cases; all "+drills.length+" untouched starters rejected; and "+teachingExamples+" teaching examples; wrong/blank solutions, types, boundaries, input, errors, output limits and worker termination.");
}finally{await worker.terminate()}
