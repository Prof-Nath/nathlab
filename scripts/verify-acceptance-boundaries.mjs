import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(p=>({type:'ESModule',path:resolve('dist/server',p)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://acceptance.test';
const user=id=>({'oai-authenticated-user-id':'local_learner_'+id,'oai-authenticated-user-email':'learner-'+id+'@sites.test'}),a=user('a'),b=user('b');
const owner={'oai-authenticated-user-id':'fixture-owner','oai-authenticated-user-email':'ajibolaseyi.62@gmail.com'};
async function request(path,identity={},body,extra={}){
 const r=await mf.dispatchFetch(root+path,{method:body===undefined?'GET':'POST',headers:{...identity,...extra,...(body===undefined?{}:{Origin:root,'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
 const text=await r.text();let data;try{data=JSON.parse(text)}catch{data=text}return {status:r.status,data};
}
try{
 const db=await mf.getD1Database('DB');for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
 const api='/api/v1/learning';
 for(const [id,identity] of [['A',a],['B',b]]){
  assert.equal((await request('/api/account',identity,{name:'Fixture '+id,linkedin:'',analyticsConsent:false})).status,200);
  assert.equal((await request(api,identity,{action:'focus',skill:'python'})).status,200);
  assert.equal((await request(api,identity,{action:'draft',index:0,code:'print("Fixture '+id+'")',revision:0,userId:a['oai-authenticated-user-id']})).status,200);
 }
 const readA=await request(api+'?userId='+b['oai-authenticated-user-id'],a),readB=await request(api+'?userId='+a['oai-authenticated-user-id'],b);
 assert.ok(JSON.stringify(readA.data).includes('Fixture A'));assert.ok(!JSON.stringify(readA.data).includes('Fixture B'));
 assert.ok(JSON.stringify(readB.data).includes('Fixture B'));assert.ok(!JSON.stringify(readB.data).includes('Fixture A'));
 assert.equal((await request(api,a,{action:'draft',index:0,code:'stale overwrite',revision:0})).status,409);
 for(const identity of [{},a,b,{'oai-authenticated-user-id':'local_seedy','oai-authenticated-user-email':'seedy@sites.test'}])assert.equal((await request('/api/v1/owner/preview',identity)).status,403);
 assert.equal((await request('/api/v1/owner/preview',{},undefined,{Cookie:'__sites_local_auth=owner'})).status,403,'Production worker cannot authenticate a local fixture cookie');
 const before=await db.prepare('SELECT COUNT(*) n FROM lesson_progress').first();assert.equal((await request('/api/v1/owner/preview',owner)).status,200);assert.deepEqual(await db.prepare('SELECT COUNT(*) n FROM lesson_progress').first(),before);
 const billing=await request('/api/v1/billing',a);assert.equal(billing.data.billingEnabled,false);assert.equal(billing.data.trialEnabled,false);assert.equal(billing.data.usage.daily,0);
 for(const path of ['/api/v1/billing/trial','/api/v1/billing/checkout','/api/v1/billing/webhook'])assert.equal((await request(path,a,{authorized:true})).status,503);
 const privacy=await request('/privacy');assert.equal(privacy.status,200);assert.ok(privacy.data.includes('supervised beta'));assert.ok(privacy.data.includes('Full privacy and legal launch review remains pending'));
 console.log('Acceptance boundaries passed: isolated fixture A/B onboarding/focus/draft reads and writes, payload/query identity ignored, stale-write denial, owner authorization and no-write preview, production rejection of local fixture identity/cookie, disabled billing/trials/AI usage and honest privacy text. Synthetic built-Worker API tests; no real OAuth/browser acceptance.');
}finally{await mf.dispose();}
