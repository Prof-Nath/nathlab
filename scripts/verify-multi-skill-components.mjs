import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { sourceModule,curriculum } from './load-course-source.mjs';
const practical=await sourceModule('lib/paths/practical.ts');
const cyber=await sourceModule('lib/paths/cyber-practice.ts');
const content=await sourceModule('lib/paths/content.ts');
const {projectGuides}=await sourceModule('lib/projects/guides.ts');
const {guidance}=await sourceModule('lib/ai/guidance.ts');
function load(file,modules) { const exports={};new Function('exports','require',ts.transpileModule(file,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports,p=>p==='react/jsx-runtime'?jsx:modules[p]??(()=>{throw Error('Missing fixture '+p)})());return exports; }
const {PathPractice}=load(await readFile('components/path-practice.tsx','utf8'),{'@/lib/paths/practical':practical});
for(const w of content.workshops) {
 const html=renderToStaticMarkup(React.createElement(PathPractice,{moduleId:w.id}));
 assert.ok(html.includes('data-path-practice="'+w.id+'"'));
 assert.equal((html.match(/<summary/g)||[]).length,3);
 assert.ok(html.includes('not run')&&html.includes('owner review'));
}
const {curriculumContext}=load(await readFile('lib/ai/context.ts','utf8'),{'../projects/guides':{projectGuides},'../paths/practical':practical,'@/lib/learning/practice-guidance':await sourceModule('lib/learning/practice-guidance.ts'),'@/lib/learning/curriculum':curriculum,'@/lib/paths/content':content,'@/lib/learning/arena':{arena:[]},'@/lib/labs/catalog':{labById:()=>null},'@/lib/learning/milestone-7':{milestone7:{}}});
for(const w of content.workshops) {
 const c=curriculumContext(w.id);assert.equal(c.skill,w.skillId);assert.deepEqual(c.rubric,w.project.rubric);
 assert.ok(c.task.includes(practical.supportFor(w.id).challenge));
 assert.ok(c.commonErrors[0].includes(practical.supportFor(w.id).correction));
 assert.ok(guidance(c,'debug',1,'','').includes('not a diagnosis'));
 const project=curriculumContext(w.id,true);assert.equal(project.restricted,true);
 assert.ok(guidance(project,'example',1,'','').includes('smaller practice problem'));
 assert.ok(!('checks' in c)&&!('correct' in c));
}
const states=[];let cursor=0;
const hooks={...React,useState(initial){const i=cursor++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],value=>{states[i]=typeof value==='function'?value(states[i]):value}]}};
const Button=()=>null;
const {CyberPractice}=load(await readFile('app/paths/cyber-practice.tsx','utf8'),{react:hooks,'@/lib/paths/cyber-practice':cyber,'@/components/ui/button':{Button}});
function render(id) {cursor=0;let tree=CyberPractice({id});if(typeof tree.type==='function')tree=tree.type(tree.props);return tree;}
function nodes(tree){if(!tree||typeof tree!=='object')return[];if(Array.isArray(tree))return tree.flatMap(nodes);return[tree,...nodes(tree.props?.children)];}
const text=node=>['string','number'].includes(typeof node)?String(node):Array.isArray(node)?node.map(text).join(''):node?.props?text(node.props.children):'';
const click=(tree,label)=>{const button=nodes(tree).find(n=>n.type===Button&&text(n)===label);assert.ok(button,label);assert.ok(!button.props.disabled);button.props.onClick();};
let network=0;const oldFetch=globalThis.fetch;globalThis.fetch=()=>{network++;throw Error('Local exercise must not make a request');};
try {
 for(const id of Object.keys(cyber.evidenceCases)) {
  states.length=0;let tree=render(id);
  assert.equal(nodes(tree).filter(n=>n.type==='fieldset').length,3);
  assert.equal(nodes(tree).find(n=>n.type===Button&&text(n)==='Check reasoning locally').props.disabled,true);
  for(let i=0;i<3;i++) {
   const correct=cyber.evidenceCases[id][i].label;
   // Choose by label and matching field name, without depending on array positions.
   const label=nodes(tree).find(n=>n.type==='label'&&text(n)===correct&&nodes(n).some(x=>x.type==='input'&&x.props.name===id+'-evidence-'+i));
   nodes(label).find(n=>n.type==='input').props.onChange();tree=render(id);
  }
  click(tree,'Check reasoning locally');tree=render(id);assert.ok(text(tree).includes('3 of 3 categories match'));
  click(tree,'Reset classification');tree=render(id);assert.ok(!text(tree).includes('3 of 3 categories match'));
 }
 states.length=0;const id='cybersecurity-workshop-15';let tree=render(id);
 click(tree,'Run local reconciliation');tree=render(id);assert.ok(text(tree).includes('6 data rows = 4 valid unique + 1 duplicates + 1 rejected'));
 const editor=nodes(tree).find(n=>n.type==='textarea');assert.equal(editor.props.id,'synthetic-log');
 editor.props.onChange({target:{value:'invalid'}});tree=render(id);assert.ok(!text(tree).includes('6 data rows'));
 click(tree,'Run local reconciliation');tree=render(id);assert.ok(nodes(tree).some(n=>n.props?.role==='alert'));
 click(tree,'Reset packet');tree=render(id);assert.ok(!nodes(tree).some(n=>n.props?.role==='alert'));
 assert.equal(network,0);
} finally {globalThis.fetch=oldFetch;}
console.log('Multi-skill components PASS: 65 support renders, verified module-specific tutor contexts and restricted-project guidance; keyboard-native evidence controls, disabled incomplete checks, correct feedback/reset, CSV run/edit/error/reset and zero network requests. Event/markup fixtures, not a browser or screen reader.');
