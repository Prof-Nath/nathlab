import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import ts from 'typescript';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import {renderToStaticMarkup} from 'react-dom/server';
import {sourceModule,curriculum} from './load-course-source.mjs';
const {projectGuides}=await sourceModule('lib/projects/guides.ts');
const {pythonErrorGuidance}=await sourceModule('lib/learning/error-guidance.ts');
const {guidance}=await sourceModule('lib/ai/guidance.ts');
const {practiceHints}=await sourceModule('lib/learning/practice-guidance.ts');
function load(file,modules){const exports={};new Function('exports','require',ts.transpileModule(file,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports,p=>p==='react/jsx-runtime'?jsx:modules[p]??(()=>{throw Error('Missing fixture import '+p)})());return exports;}
const practical=await sourceModule('lib/paths/practical.ts');
const {PathPractice}=load(await readFile('components/path-practice.tsx','utf8'),{'@/lib/paths/practical':practical});
const {GuidedProjectPlan}=load(await readFile('components/guided-project.tsx','utf8'),{'@/lib/projects/guides':{projectGuides},'./path-practice':{PathPractice}});
assert.equal(Object.keys(projectGuides).length,18);
const workshops=JSON.parse(await readFile('lib/paths/workshops.json','utf8'));
const {curriculumContext}=load(await readFile('lib/ai/context.ts','utf8'),{'../projects/guides':{projectGuides},'../paths/practical':practical,'@/lib/learning/practice-guidance':{practiceHints},'@/lib/learning/curriculum':curriculum,'@/lib/paths/content':{workshopById:id=>workshops.find(w=>w.id===id)},'@/lib/learning/arena':{arena:[]},'@/lib/labs/catalog':{labById:()=>null},'@/lib/learning/milestone-7':{milestone7:{}}});
for(const id of ['python-repetition-2','python-mappings-5','python-files-10','cybersecurity-workshop-2','cybersecurity-workshop-5','cybersecurity-workshop-8']){const c=curriculumContext(id,true);assert.ok(c.restricted);assert.deepEqual(c.hints,projectGuides[id].milestones.map(m=>m.hint));}

for(const [id,g] of Object.entries(projectGuides)){
 assert.ok(curriculum.modules.some(m=>m.id===id)||workshops.some(w=>w.id===id));
 assert.equal(g.milestones.length,3);const legacy=id.startsWith('python-')||['cybersecurity-workshop-2','cybersecurity-workshop-5','cybersecurity-workshop-8'].includes(id);assert.equal(g.cases.length,legacy?3:2);assert.ok(g.prerequisites.length>=2);
 for(const m of g.milestones)assert.ok(m.task.length>(legacy?70:40)&&m.hint.length>(legacy?50:35)&&m.evidence.length>40);
 const html=renderToStaticMarkup(React.createElement(GuidedProjectPlan,{moduleId:id}));
 for(const expected of ['data-guided-project="'+id+'"','scope="col"','scope="row"','tabindex="0"','aria-label="Project test packet"','expected/actual test log','do not award XP'])assert.ok(html.includes(expected),id+' '+expected);
 assert.equal((html.match(/Need a hint for this milestone/g)||[]).length,3);
}
assert.equal(renderToStaticMarkup(React.createElement(GuidedProjectPlan,{moduleId:'not-a-project'})),'');
assert.ok(projectGuides['python-repetition-2'].objective.includes('including zero'));
assert.ok(projectGuides['python-mappings-5'].environment.includes('already validated'));
assert.ok(projectGuides['python-files-10'].environment.includes('does not write a file'));
for(const file of ['app/learn/page.tsx','app/practice/page.tsx','app/projects/page.tsx','app/paths/workshop.tsx','app/admin/preview/owner-preview.tsx'])assert.ok((await readFile(file,'utf8')).includes('<GuidedProjectPlan moduleId='),file);
for(const file of ['lib/learning/curriculum.ts','lib/learning/extended-modules.json','lib/paths/workshops.json','lib/learning/module-assessment-bank.json','lib/labs/catalog.ts'])assert.equal(await readFile(file,'utf8'),execFileSync('git',['show','5fcacf0cf3ecddc3fbc5ddbbde606b20eb7c279d:'+file],{encoding:'utf8'}),'Stable contract '+file);
for(const error of ['NameError','ValueError','SyntaxError','IndentationError','TabError','KeyError','IndexError','TypeError: NoneType'])assert.ok(pythonErrorGuidance(error).length>0);
assert.deepEqual(pythonErrorGuidance('Everything ran successfully'),[]);
const context={skill:'python',task:'return a doubled value',concept:'Use input and output contracts',hints:['Predict a small input'],objectives:[],rubric:[],restricted:false};
assert.ok(guidance(context,'debug',1,'print(value * 2)','').includes('does not return'));
assert.ok(!guidance(context,'debug',1,'return value * 2\nprint("done")','').includes('does not return'));
assert.ok(guidance(context,'debug',1,'x()', 'TypeError: NoneType').includes('Trace where None'));
assert.ok(guidance({...context,restricted:true},'example',1,'','').includes('smaller practice problem'));
for(const id of ['expense-tracker-v1','python-mappings-5-project-v1','python-files-10-project-v1'])assert.equal(practiceHints(curriculum.courseLessons.find(l=>l.drill.id===id).drill).length,3);

// Component events with a fake Worker prove UI state, not actual Python execution.
const state=[],refs=[];let cursor=0,refCursor=0;const effects=[];
const hooks={...React,useId:()=> 'fixture',useEffect(fn){effects.push(fn)},useState(initial){const i=cursor++;if(!(i in state))state[i]=initial;return[state[i],value=>{state[i]=typeof value==='function'?value(state[i]):value}]},useRef(initial){const i=refCursor++;return refs[i]??(refs[i]={current:initial})}};
const empty=()=>null,Button=empty;
const modules={react:hooks,'@/lib/learning/error-guidance':{pythonErrorGuidance},'@/lib/learning/practice-guidance':{practiceHints},'@/app/nath-tutor':{NathTutor:empty},'@/lib/learning/arena':{arena:[]},'@/lib/learning/curriculum':curriculum,'@/lib/learning/python-literal':await sourceModule('lib/learning/python-literal.ts'),'@/components/ui/button':{Button},'lucide-react':Object.fromEntries(['Play','Square','CheckCheck','Download','Lightbulb'].map(k=>[k,empty])),'@/components/ui/alert-dialog':Object.fromEntries(['AlertDialog','AlertDialogTrigger','AlertDialogContent','AlertDialogHeader','AlertDialogTitle','AlertDialogDescription','AlertDialogFooter','AlertDialogCancel','AlertDialogAction'].map(k=>[k,empty]))};
const {Drill}=load(await readFile('app/learn/drill.tsx','utf8'),modules);
let dirty=false,passed=0,saves=0,worker;const workers=[];const drill=curriculum.courseLessons[0].drill;
const props={index:0,onDirty:value=>{dirty=value},onPassed:()=>{passed++},onSave:async()=>{saves++;return 1}};
function render(){cursor=0;refCursor=0;effects.length=0;const tree=Drill(props);for(const effect of effects)effect();return tree;}
function nodes(tree){if(!tree||typeof tree!=='object')return[];if(Array.isArray(tree))return tree.flatMap(nodes);return[tree,...nodes(tree.props?.children)];}
const text=node=>typeof node==='string'?node:Array.isArray(node)?node.map(text).join(''):node?.props?text(node.props.children):'';
const click=(tree,label)=>{const node=nodes(tree).find(n=>n.type===Button&&text(n)===label);assert.ok(node,'Button '+label);const result=node.props.onClick();if(label==='Run code')worker=workers.at(-1);return result;};
const originals={window:globalThis.window,document:globalThis.document,Worker:globalThis.Worker,create:URL.createObjectURL,revoke:URL.revokeObjectURL};
globalThis.window={addEventListener(){},removeEventListener(){}};
globalThis.document={createElement:()=>({click(){}})};URL.createObjectURL=()=> 'blob:fixture';URL.revokeObjectURL=()=>{};
globalThis.Worker=class {constructor(){workers.push(this)}postMessage(value){this.request=value}terminate(){this.terminated=true}};
try{
 let tree=render();nodes(tree).find(n=>n.type==='textarea').props.onChange({target:{value:'print("my own attempt")'}});tree=render();assert.equal(dirty,true);
 click(tree,'Download code');tree=render();assert.equal(dirty,true,'Download must not mark account draft saved');assert.equal(saves,0);assert.ok(text(tree).includes('does not save your account draft'));
 click(tree,'Run code');tree=render();assert.equal(worker.request.code,'print("my own attempt")');assert.equal(worker.request.mode,'run');assert.ok(nodes(tree).find(n=>n.type==='textarea').props.disabled);
 click(tree,'Stop');tree=render();assert.equal(worker.terminated,true);assert.equal(dirty,true);assert.equal(nodes(tree).find(n=>n.type==='textarea').props.value,'print("my own attempt")');
 click(tree,'Run code');worker.onmessage({data:{type:'result',results:[{label:'fixture',actual:'',expected:'',error:'NameError: missing',issues:[],passed:false}]}});tree=render();assert.ok(text(tree).includes('Read the error, then try one small check'));assert.equal(passed,0);
 await click(tree,'Save draft');render();assert.equal(saves,1);assert.equal(dirty,false,'Only account save clears dirty');
 assert.ok(drill.starter.length>0);
}finally{globalThis.window=originals.window;globalThis.document=originals.document;globalThis.Worker=originals.Worker;URL.createObjectURL=originals.create;URL.revokeObjectURL=originals.revoke;}
console.log('Learning sprint passed: six preserved and twelve additional guided projects, stable source curriculum and snapshotted rubric contracts, hint-first error guidance, drill-specific hints, download retains unsaved protection, Stop retains work, worker errors show prompts and explicit account save clears dirty. Component Worker is simulated; Python execution is checked separately.');
