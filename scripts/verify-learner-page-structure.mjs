import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(p=>({type:'ESModule',path:resolve('dist/server',p)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
try{
 const db=await mf.getD1Database('DB');for(const f of (await readdir('drizzle')).filter(p=>p.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+f,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 const routes=['/welcome','/explore','/my-learning','/practice','/projects','/labs','/arena/python','/learn?sample=1',...['cybersecurity','ai','web','design'].map(s=>`/paths/${s}/${s}-workshop-1`)];
 const owner={'oai-authenticated-user-id':'structure-owner','oai-authenticated-user-email':'ajibolaseyi.62@gmail.com'};
 for(const route of [...routes,'/admin/preview']){
  const response=await mf.dispatchFetch('https://structure.test'+route,{headers:route==='/admin/preview'?owner:{}});assert.equal(response.status,200,route);const html=await response.text();assert.equal((html.match(/<main(?:\s|>)/g)||[]).length,1,route+' must have one main landmark');assert.equal((html.match(/id="main-content"/g)||[]).length,1,route+' skip target');assert.ok(html.includes('href="#main-content"'),route+' skip link');assert.ok(/<main[^>]*tabindex="-1"/.test(html),route+' focusable main');
 }
 const before=await db.prepare('SELECT COUNT(*) AS n FROM profiles').first();assert.equal(before.n,0,'Read-only page rendering must not create fictional learners');
 console.log('Learner page structure passed: 13 actual local learner/owner route renders, one focusable main landmark and valid skip target per page; no profile creation. Server markup checks, not authenticated browser or screen-reader acceptance.');
}finally{await mf.dispose();}
