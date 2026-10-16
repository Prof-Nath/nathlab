import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { sourceModule } from './load-course-source.mjs';
const { linkedinProfileUrl } = await sourceModule('lib/portfolio/linkedin.ts');
const { profileInput, activityInput } = await sourceModule('lib/validation.ts');
const career = await sourceModule('lib/portfolio/career.ts');
const invalid = ['http://www.linkedin.com/in/name', 'https://www.linkedin.com.evil.test/in/name', 'https://www.linkedin.com:8443/in/name', 'https://user:secret@www.linkedin.com/in/name', 'https://www.linkedin.com/in/name?q=private', 'https://www.linkedin.com/in/name#x', 'https://www.linkedin.com/in/name/extra', 'https://www.linkedin.com/in/%2Fprivate', 'https://www.linkedin.com/in/%252fprivate', 'https://www.linkedin.com/in/%0aname', 'https://www.linkedin.com/in/name\nextra', 'https://www.linkedin.com/in/name\\extra', 'javascript:alert(1)', 'https://www.linkedin.com/company/name'];
const profile = {name:'Learner',linkedin:'',analyticsConsent:false};
assert.equal(linkedinProfileUrl(' https://LINKEDIN.com/in/learner-one/ '), 'https://www.linkedin.com/in/learner-one');
assert.equal(profileInput({...profile,linkedin:'https://linkedin.com/in/learner-one/'}).linkedin,'https://www.linkedin.com/in/learner-one');
assert.equal(profileInput(profile).linkedin,'');
for (const url of [...invalid,'https://www.linkedin.com/in/'+'x'.repeat(513)]) {
  assert.equal(linkedinProfileUrl(url),'',url);
  assert.throws(()=>profileInput({...profile,linkedin:url}));
}
assert.throws(()=>activityInput({id:crypto.randomUUID(),visitorId:crypto.randomUUID(),kind:'click',target:'https://www.linkedin.com/in/private'}));
const project = {submissionId:'PRIVATE-ID',moduleId:'ai-workshop-1',title:'Evidence brief',skill:'ai',objective:'Evaluate supplied evidence',competencies:['State limits'],reviewedAt:'2026-10-15',description:'PRIVATE README',repository:'https://example.test/approved',tools:[]};
const generated = career.careerDescription(project,'NathLab',['Python']);
assert.ok(generated.includes('\n\n')&&!generated.includes('\\n'));
for(const privateValue of ['PRIVATE-ID','PRIVATE README',project.repository]) assert.ok(!generated.includes(privateValue));
assert.ok(generated.includes('not an accredited certification'));

// Exercise real component handlers with fixture hooks; this is not browser acceptance.
const states=[];let cursor=0,buttons=[],fields=[];
const hooks={...React,useEffect(){},useState(initial){const i=cursor++;if(!(i in states))states[i]=initial;return [states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v;}];}};
const imports={react:hooks,'@/app/site-shell':{useAccount:()=>({account:null})},'@/lib/client-api':{clientAPI(){throw Error('Unexpected network request');}},'@/lib/portfolio/career':career,'@/lib/portfolio/linkedin':{linkedinProfileUrl},'@/lib/learning/catalog':{skills:[{id:'ai',name:'AI'}]},'@/lib/site-config':{brand:{name:'NathLab'}},'@/app/opportunities-link':{OpportunitiesLink:()=>null},'@/components/ui/button':{Button:props=>{buttons.push(props);return React.createElement('button',{disabled:props.disabled},props.children);}}};
const runtime=await import('react/jsx-runtime');
const capture={...runtime,jsx(type,props,key){if(['input','textarea'].includes(type))fields.push(props);return runtime.jsx(type,props,key);},jsxs(type,props,key){if(['input','textarea'].includes(type))fields.push(props);return runtime.jsxs(type,props,key);}};
const exports={};new Function('exports','require',ts.transpileModule(await readFile('app/portfolio/career-panel.tsx','utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports,name=>name==='react/jsx-runtime'?capture:imports[name]||(()=>{throw Error(name);})());
function render(){cursor=0;buttons=[];fields=[];return renderToStaticMarkup(React.createElement(exports.CareerDraft,{project}));}
function click(label){const b=buttons.find(b=>b.children===label);assert.ok(b&&!b.disabled,label);b.onClick();}
const descriptor=Object.getOwnPropertyDescriptor(globalThis,'navigator');let copied='',clipboardFails=false;
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{async writeText(value){if(clipboardFails)throw Error('Denied');copied=value;}}}});
const settle=()=>new Promise(r=>setImmediate(r));
try {
 render();fields.find(f=>f.id==='career-description').onChange({target:{value:'My carefully edited summary'}});render();fields.find(f=>f.id==='career-tools').onChange({target:{value:'Python, Git'}});render();assert.equal(fields.find(f=>f.id==='career-description').value,'My carefully edited summary');
 click('Copy achievement-post draft');await settle();assert.ok(!copied.includes(project.repository)&&copied.includes('My carefully edited summary'));
 render();fields.find(f=>f.type==='checkbox').onChange({target:{checked:true}});render();click('Copy achievement-post draft');await settle();assert.ok(copied.includes(project.repository));
 fields.find(f=>f.type==='checkbox').onChange({target:{checked:false}});render();click('Copy achievement-post draft');await settle();assert.ok(!copied.includes(project.repository),'Permission can be withdrawn');
 fields.find(f=>f.id==='career-description').onChange({target:{value:''}});render();assert.equal(fields.find(f=>f.id==='career-description').value,'');assert.ok(buttons.find(b=>b.children==='Copy description').disabled);
 click('Use generated description');render();assert.ok(fields.find(f=>f.id==='career-description').value.includes('Python, Git'));clipboardFails=true;click('Copy description');await settle();assert.ok(render().includes('copy it manually'));
} finally {if(descriptor)Object.defineProperty(globalThis,'navigator',descriptor);else delete globalThis.navigator;}

const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://linkedin.test',user=id=>({'oai-authenticated-user-id':id,'oai-authenticated-user-email':id+'@example.test'});
async function api(path,headers={},body){const r=await mf.dispatchFetch(root+path,{headers:{...headers,...(body?{Origin:root,'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()};}
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 assert.equal((await api('/api/account',{},profile)).status,401);
 const a=user('linkedin-a'),b=user('linkedin-b'),url='https://linkedin.com/in/learner-one/';
 assert.equal((await api('/api/account',a,{...profile,linkedin:url})).status,200);
 assert.equal((await api('/api/account',a)).data.profile.linkedin,'https://www.linkedin.com/in/learner-one');
 assert.equal((await api('/api/account?userId=linkedin-a',b)).data.profile,null);
 for(const linkedin of invalid)assert.equal((await api('/api/account',a,{...profile,linkedin})).status,400);
 const forged=await mf.dispatchFetch(root+'/api/account',{method:'POST',headers:{...a,Origin:'https://evil.test','Content-Type':'application/json'},body:JSON.stringify(profile)});assert.equal(forged.status,403);
 const event={id:crypto.randomUUID(),visitorId:crypto.randomUUID(),kind:'click',target:'/portfolio#career-profile'};
 assert.equal((await api('/api/activity',a,event)).data.recorded,false);
 await api('/api/account',a,{...profile,linkedin:url,analyticsConsent:true});
 assert.equal((await api('/api/activity',a,event)).data.recorded,true);
 assert.equal((await api('/api/activity',a,{...event,id:crypto.randomUUID(),target:'https://www.linkedin.com/in/private'})).status,400);
 assert.equal((await api('/api/owner',a)).status,403);
 const ownerEmail=(await readFile('lib/server.ts','utf8')).match(/const OWNER_EMAIL = "([^"]+)"/)[1];
 const owner=await api('/api/owner',{'oai-authenticated-user-id':'linkedin-owner','oai-authenticated-user-email':ownerEmail});assert.equal(owner.status,200);assert.equal(owner.data.links.find(l=>l.target===event.target).clicks,1);
 await api('/api/account',a,profile);
 assert.equal((await api('/api/account',a)).data.profile.linkedin,'');
 const old=await db.prepare('SELECT user_id,visitor_id,id FROM activity WHERE id=?').bind(event.id).first();assert.equal(old.user_id,null);assert.equal(old.visitor_id,old.id);
 assert.equal((await api('/api/activity',a,{...event,id:crypto.randomUUID()})).data.recorded,false);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM learning_rewards').first()).n,0);
 console.log('LinkedIn checks PASS: URL normalization/rejection/removal, identity isolation, origin and owner authorization, opt-in navigation counts/withdrawal, private defaults, clipboard failure fallback, custom draft retention, explicit repository permission and no XP. Component/API fixtures only; no LinkedIn OAuth, post or browser acceptance.');
} finally {await mf.dispose();}
