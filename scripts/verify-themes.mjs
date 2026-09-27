import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=ts.transpileModule(await readFile('app/theme-init.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {themeScript}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
for(const [saved,device,expected] of [['light',true,'light'],['dark',false,'dark'],['slate',false,'slate'],['ocean',true,'ocean'],['system',true,'dark'],[null,false,'light'],['unknown',true,'dark']]){
 const root={dataset:{},classList:{toggle(name,on){this[name]=on}}};
 vm.runInNewContext(themeScript,{localStorage:{getItem:()=>saved},matchMedia:()=>({matches:device}),document:{documentElement:root}});
 assert.equal(root.dataset.theme,expected);assert.equal(root.classList.dark,['dark','slate'].includes(expected));
}
const root={dataset:{}};vm.runInNewContext(themeScript,{localStorage:{getItem(){throw new Error('unavailable')}},document:{documentElement:root}});assert.equal(root.dataset.theme,'light');
function lum(hex){const v=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722}
const css=(await readFile('app/globals.css','utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
// Check actual semantic palettes, resolving simple root blocks in cascade order.
for(const theme of ['dark','slate','light','ocean']){
 const vars={};for(const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){const selectors=match[1].trim();if(selectors===':root'||selectors.split(',').some(s=>s.trim()===`:root[data-theme="${theme}"]`)){for(const v of match[2].matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\s*;/gi))vars[v[1]]=v[2]}}
 for(const bg of ['--background','--card','--code-bg'])for(const fg of ['--foreground','--muted-foreground','--primary','--success']){const a=lum(vars[fg].slice(1)),b=lum(vars[bg].slice(1)),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);assert.ok(ratio>=4.5,`${theme} ${fg} on ${bg}: ${ratio}`)}
}
console.log('Theme checks passed: saved choices, system preference, storage failure and primary reading colours in all four palettes.');
