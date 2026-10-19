import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import ts from 'typescript';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import {renderToStaticMarkup} from 'react-dom/server';
function load(file,modules){const exports={};new Function('exports','require',ts.transpileModule(file,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports,p=>p==='react/jsx-runtime'?jsx:modules[p]??(()=>{throw Error('Missing dependency '+p)})());return exports;}
const {SkillArtwork}=load(await readFile('components/skill-artwork.tsx','utf8'),{});
const {InstructionalVisual}=load(await readFile('components/instructional-visual.tsx','utf8'),{react:React});
const skills=['python','cybersecurity','ai','web','design'];
for(const skill of skills){
 const html=renderToStaticMarkup(React.createElement(SkillArtwork,{skill}));
 assert.match(html,new RegExp('src="/images/skills/'+skill+'\\.svg"'));assert.match(html,/alt="[^"]{40,}"/);assert.match(html,/width="640" height="360"/);assert.match(html,/loading="lazy"/);
 const path='images/skills/'+skill+'.svg',svg=await readFile('public/'+path,'utf8');
 assert.match(svg,/<svg[^>]*viewBox="0 0 640 360"/);assert.match(svg,/<title[^>]*>[^<]+<\/title>/);assert.match(svg,/<desc[^>]*>[^<]+<\/desc>/);
 assert.ok(!/<script|<foreignObject|<image|(?:href|src)=|url\((?!#)/i.test(svg),'No external/script/image dependency');
 assert.equal(await readFile('dist/client/'+path,'utf8'),svg,'Built asset must match original');
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
}
assert.equal(renderToStaticMarkup(React.createElement(SkillArtwork,{skill:'not-a-skill'})),'');
assert.match(renderToStaticMarkup(React.createElement(SkillArtwork,{skill:'python',eager:true})),/loading="eager"/);
for(const kind of ['python-execution','cyber-risk','ai-evaluation','web-request','design-evidence']){
 const html=renderToStaticMarkup(React.createElement(InstructionalVisual,{kind}));
 const wrap=html.match(/<div[^>]*class="([^"]*)"[^>]*tabindex="0"/);assert.ok(wrap,kind);assert.ok(wrap[1].includes('overflow-x-auto'));assert.ok(!wrap[1].split(' ').some(c=>c==='hidden'||c.endsWith(':hidden')),'Diagram must remain visible on mobile');
 assert.match(html,/<svg[^>]*role="img"[^>]*aria-labelledby=/);assert.match(html,/<ol[^>]*aria-label=/);assert.ok(html.includes('Scroll the diagram sideways'));
}
const css=await readFile('app/globals.css','utf8');assert.match(css,/\.skill-artwork\s*\{[^}]*max-width: 100%/);assert.ok(!/\.skill-artwork\s*\{[^}]*display:\s*none/.test(css));
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
try{
 const catalog=await mf.dispatchFetch('https://artwork.test/explore');assert.equal(catalog.status,200);const html=await catalog.text();
 for(const skill of skills){assert.ok(html.includes('data-skill-artwork="'+skill+'"'));const r=await mf.dispatchFetch('https://artwork.test/explore/'+skill);assert.equal(r.status,200);const detail=await r.text();assert.ok(detail.includes('src="/images/skills/'+skill+'.svg"'));}
 for(const path of ['public/images/welcome-guide.png','public/images/python-lesson-preview.jpg'])assert.ok((await readFile(path)).length>1000);
 console.log('Skill artwork PASS: five same-origin accessible SVGs in six actual course pages; exact assets in deployment build; no external media dependencies; five mobile-visible, keyboard-scrollable introductory diagrams with text alternatives. Markup/build checks, not visual browser acceptance.');
}finally{await mf.dispose();}
