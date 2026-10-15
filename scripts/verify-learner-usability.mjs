import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import {renderToStaticMarkup} from 'react-dom/server';
import {curriculum,navigation,sourceModule} from './load-course-source.mjs';
function load(source,imports,runtime=jsx){const exports={};const js=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('exports','require',js)(exports,p=>{if(p==='react/jsx-runtime')return runtime;if(Object.hasOwn(imports,p))return imports[p];throw Error('Unexpected import: '+p)});return exports;}
function hooks(){const state=[],refs=[];let cursor=0,refCursor=0;return {react:{...React,useEffect(){},useState(initial){const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return[state[i],value=>{state[i]=typeof value==='function'?value(state[i]):value}]},useRef(initial){const i=refCursor++;return refs[i]??(refs[i]={current:initial})},lazy(){return()=>null}},reset(){cursor=0;refCursor=0}};}
const label=node=>typeof node==='string'?node:Array.isArray(node)?node.map(label).join(''):node?.props?label(node.props.children):'';
const element=(tag='div')=>function Stub({children,...p}){return React.createElement(tag,Object.fromEntries(Object.entries(p).filter(([k])=>['id','htmlFor','role','className','disabled','tabIndex'].includes(k)||k.startsWith('aria-'))),children);};
const icons=new Proxy({},{get:()=>element('svg')}),ui={Button:element('button')};
const h=hooks();let sheetOpen=false,sheetChange;
const sheet={Sheet:({open,onOpenChange,children})=>{sheetOpen=open;sheetChange=onOpenChange;return React.createElement('div',null,children)},SheetContent:({children})=>sheetOpen?React.createElement('div',{role:'dialog'},children):null,...Object.fromEntries(['SheetTrigger','SheetHeader','SheetTitle','SheetDescription'].map(k=>[k,element()]))};
const empty=()=>null;
const {default:Learn}=load(await readFile('app/learn/page.tsx','utf8'),{
 react:h.react,'lucide-react':icons,'@/components/ui/sheet':sheet,'@/components/ui/button':ui,'@/components/ui/badge':{Badge:element()},'@/components/ui/tabs':Object.fromEntries(['Tabs','TabsList','TabsTrigger','TabsContent'].map(k=>[k,element()])),
 '@/lib/learning/curriculum':curriculum,'@/lib/learning/navigation':navigation,'@/lib/learning/module-gates':await sourceModule('lib/learning/module-gates.ts'),'@/lib/learning/lessons':await sourceModule('lib/learning/lessons.ts'),'@/lib/learning/python-roadmap.json':{default:JSON.parse(await readFile('lib/learning/python-roadmap.json','utf8'))},
 '@/lib/learning/use-learning':{useLearning:()=>({data:{signedIn:false,state:null,progress:[]},loading:false,error:'',reload:empty,mutate:empty})},'@/lib/learning/media':{videoFor:()=>null},'@/app/site-shell':{SiteHeader:()=>React.createElement('header')},'@/app/lesson-video':{LessonVideo:empty},'@/components/learning-note':{LearningNote:empty},'@/components/guided-project':{GuidedProjectPlan:empty},'@/components/access-notice':{AccessNotice:empty},'./legacy-progress':{LegacyProgress:empty},'./deep-lesson':{DeepLesson:empty},'./module-recap':{ModuleRecap:empty},
});
function learnRender(){h.reset();return renderToStaticMarkup(React.createElement(Learn));}
const closed=learnRender();assert.ok(!closed.includes('role="dialog"'));assert.ok(!closed.includes('mobile-stage-'));assert.ok(closed.includes('hidden min-w-0')&&closed.includes('lg:block'),'Closed desktop nav must use display:none below desktop, not merely translate offscreen');
sheetChange(true);const opened=learnRender();assert.ok(opened.includes('role="dialog"')&&opened.includes('mobile-stage-'));const ids=[...opened.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);assert.ok(opened.includes('id="main-content" tabindex="-1"'));sheetChange(false);assert.ok(!learnRender().includes('mobile-stage-'));
// This verifies use of the existing dialog primitive, not its browser focus behavior.
assert.match(await readFile('components/ui/sheet.tsx','utf8'),/Dialog as SheetPrimitive/);
const tutorHooks=hooks();let openedTutor,buttons=[],fields=[];
const capture={...jsx,jsx(type,props,key){if(type==='textarea')fields.push(props);return jsx.jsx(type,props,key)},jsxs(type,props,key){if(type==='textarea')fields.push(props);return jsx.jsxs(type,props,key)}};
const button=p=>{buttons.push(p);return element('button')(p)};
const {NathTutor}=load(await readFile('app/nath-tutor.tsx','utf8'),{
 react:tutorHooks.react,'@/lib/site-config':{brand:{assistant:'Nath AI'}},'@/lib/ai/contract':{tutorModes:['Coach','Teacher']},'@/lib/ai/policy':{actions:['hint','debug']},'@/components/ui/button':{Button:button},'@/components/ui/checkbox':{Checkbox:element('input')},'@/components/ui/dialog':{...Object.fromEntries(['DialogContent','DialogHeader','DialogTitle','DialogDescription','DialogTrigger'].map(k=>[k,element()])),Dialog:({children,onOpenChange})=>{openedTutor=onOpenChange;return React.createElement('div',null,children)}},'@/components/ui/select':Object.fromEntries(['Select','SelectTrigger','SelectValue','SelectContent','SelectItem'].map(k=>[k,element()])),
},capture);
const context={skill:'python',lessonId:'python-foundations-1-1',title:'Variables',draft:'PRIVATE ATTEMPT',hints:['Predict first','Trace second']};
function tutorRender(readOnly=false){tutorHooks.reset();buttons=[];fields=[];return renderToStaticMarkup(React.createElement(NathTutor,{context,readOnly}));}
const click=text=>{const b=buttons.find(b=>label(b.children)===text);assert.ok(b,text);assert.ok(!b.disabled,text+' disabled');b.onClick();};
const originalFetch=globalThis.fetch,requests=[];let fail=true;
globalThis.fetch=async(url,options={})=>{requests.push({url,options});assert.ok(options.signal,'Requests must be bounded');if(fail)throw Error('Offline test');return Response.json(options.method==='POST'?{text:'Predict first',notice:'Curriculum guidance only',liveActive:false,source:'curriculum'}:{signedIn:true,context:{title:'Variables'},turns:[]});};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
try{
 tutorRender();fields[0].onChange({target:{value:'Why does original stay unchanged?'}});tutorRender();openedTutor(true);await settle();
 let html=tutorRender();assert.ok(html.includes('Retry loading guidance')&&html.includes('Why does original stay unchanged?'));assert.ok(buttons.find(b=>label(b.children)==='Load guidance and save question').disabled);
 fail=false;click('Retry loading guidance');await settle();html=tutorRender();assert.ok(!html.includes('Retry loading guidance'));assert.ok(html.includes('Why does original stay unchanged?'));click('Load guidance and save question');await settle();
 const sent=requests.find(r=>r.options.method==='POST');assert.ok(sent);const payload=JSON.parse(sent.options.body);assert.equal(payload.contextId,context.lessonId);assert.equal(payload.mode,'Coach');assert.equal(payload.action,'hint');assert.equal(payload.shareCode,false);assert.equal(payload.code,undefined);assert.equal(payload.shareFeedback,false);assert.ok(!sent.options.body.includes('PRIVATE ATTEMPT'));
 const before=requests.length;tutorRender(true);openedTutor(true);await settle();assert.equal(requests.length,before,'Read-only tutor cannot request history or save anything');
}finally{globalThis.fetch=originalFetch;}
const {WebPlayground}=load(await readFile('app/paths/web-playground.tsx','utf8'),{react:React,'@/components/ui/button':ui,'@/lib/paths/preview':await sourceModule('lib/paths/preview.ts'),'@/lib/paths/web-challenge':await sourceModule('lib/paths/web-challenge.ts')});
const web=renderToStaticMarkup(React.createElement('div',null,...[1,2].map(key=>React.createElement(WebPlayground,{key,draft:'<h1>Offline practice</h1>',onChange(){}}))));
const webIds=[...web.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(webIds).size,webIds.length);for(const m of web.matchAll(/(?:for|aria-describedby)="([^"]+)"/g))assert.ok(webIds.includes(m[1]));assert.equal((web.match(/autoCapitalize="off"/g)||[]).length,2);assert.equal((web.match(/autoCorrect="off"/g)||[]).length,2);assert.ok(web.includes('aria-label="Scrollable web preview"'));assert.ok(!web.includes('<iframe'),'No code runs merely from rendering the workspace');
const css=await readFile('app/globals.css','utf8');assert.ok(css.includes('.skip-link:focus')&&css.includes('[tabindex]:focus-visible')&&css.includes('@media (pointer: coarse)')&&css.includes('min-height: 44px'));
for(const file of ['app/paths/workshop.tsx','app/labs/lab-workspace.tsx','app/arena/python/page.tsx','app/admin/preview/owner-preview.tsx'])assert.ok(!(await readFile(file,'utf8')).includes('<main'),'Nested main landmark in '+file);
console.log('Learner usability component checks passed: closed/open lesson navigation, unique navigation IDs, shared dialog contract, tutor offline/retry with retained question, hint-first context, explicit sharing and zero read-only requests. Browser focus/device acceptance remains outstanding.');
