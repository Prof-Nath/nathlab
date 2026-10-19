import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const manifest=JSON.parse(await readFile('.openai/hosting.json','utf8'));
assert.equal(manifest.project_id,'appgprj_6ad5e0b84d788191a766219cf25f0b98');
assert.notEqual(manifest.project_id,'appgprj_6ab6ebb4d8348191af7ff384b69335c7');
assert.equal(manifest.d1,'DB');
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://stage.test',owner={'oai-authenticated-user-id':'staging-owner','oai-authenticated-user-email':'ajibolaseyi.62@gmail.com'},learner={'oai-authenticated-user-id':'staging-a','oai-authenticated-user-email':'a@example.test'};
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 const anonymous=await mf.dispatchFetch(root+'/acceptance',{redirect:'manual'});assert.ok([302,303,307,308].includes(anonymous.status));assert.ok(anonymous.headers.get('location').includes('/signin-with-chatgpt'));
 const denied=await mf.dispatchFetch(root+'/acceptance',{headers:learner});assert.ok((await denied.text()).includes('Owner access required'));
 const response=await mf.dispatchFetch(root+'/acceptance',{headers:owner});assert.equal(response.status,200);const html=await response.text();
 for(const text of ['Private curriculum staging','Try the learning experience','Windows and Android checks','No pre-completed lessons','Physical Windows/Android'])assert.ok(html.includes(text),text);
 assert.equal((html.match(/<main(?:\s|>)/g)||[]).length,1);assert.ok(html.includes('href="#main-content"'));
 const links=[...html.matchAll(/<a\b[^>]*href="(\/[^"#]*)"/g)].map(m=>m[1]).filter(p=>!p.startsWith('/_')&&!p.includes('signin')&&!p.includes('signout'));
 for(const path of [...new Set(links)]) {const r=await mf.dispatchFetch(root+path,{headers:owner});assert.equal(r.status,200,path);}
 for(const table of ['profiles','lesson_progress','learning_rewards','project_submissions'])assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM '+table).first()).n,0,'Read-only acceptance must not seed '+table);
 const account=await mf.dispatchFetch(root+'/api/account');assert.equal((await account.json()).signedIn,false);
 const checkout=await mf.dispatchFetch(root+'/api/v1/billing/checkout',{method:'POST',headers:{...owner,Origin:root,'Content-Type':'application/json'},body:'{}'});assert.equal(checkout.status,503);assert.match((await checkout.json()).error,/Payments are not active/);
 assert.equal((await mf.dispatchFetch(root+'/api/v1/projects?module=web-workshop-1')).status,401);
 console.log('Staging acceptance PASS: distinct Site identity/DB binding; owner-only guide with sign-in and nonowner boundaries; '+new Set(links).size+' internal links render; one focusable main; zero seeded learner/progress/award/project records; anonymous records denied and checkout inactive. Isolated HTTP fixtures, not hosted account or real-device acceptance.');
} finally {await mf.dispose();}
