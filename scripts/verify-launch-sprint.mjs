import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const moduleURL=async path=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(await readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64');
const {brand,contacts}=await import(await moduleURL('lib/site-config.ts'));
const {defaultPolicy,focusProProposal}=await import(await moduleURL('lib/billing/policy.ts'));
assert.equal(brand.emailIdentity,contacts.official);
assert.equal(contacts.official,'thebluesinternational@gmail.com');
assert.equal(contacts.support,'thebluessupport@gmail.com');
assert.ok(!JSON.stringify({brand,contacts}).includes('ajibolaseyi.62@gmail.com'));
assert.equal(focusProProposal.monthlyMinor,225000);
assert.equal(focusProProposal.status,'draft');
assert.equal(defaultPolicy.prices.NGN.monthly,225000);
assert.equal(defaultPolicy.mode,'open_beta');
assert.equal(defaultPolicy.prices.NGN.annual,null);
assert.equal(defaultPolicy.prices.USD.monthly,null);

const source=(await readFile('components/support-contacts.tsx','utf8')).replace(/^import .*;\n/gm,'');
const exports={};
const js=ts.transpileModule('const React=__React,contacts=__contacts;\n'+source,{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('exports','__React','__contacts',js)(exports,React,contacts);
const markup=renderToStaticMarkup(React.createElement(exports.SupportContacts));
for(const email of Object.values(contacts)) assert.ok(markup.includes(`href="mailto:${email}"`));
assert.ok(!markup.includes('ajibolaseyi.62@gmail.com'));

const require=createRequire(import.meta.url),wranglerRequire=createRequire(require.resolve('wrangler/package.json'));
const {Miniflare}=wranglerRequire('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://launch.test',owner={'oai-authenticated-user-id':'launch-owner','oai-authenticated-user-email':'ajibolaseyi.62@gmail.com'};
const request=(path,headers={},method='GET',body)=>mf.dispatchFetch(root+path,{method,headers:{...headers,...(body?{Origin:root,'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort()) for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean)) await db.prepare(sql).run();
 const admin=await request('/api/v1/owner/billing',owner);assert.equal(admin.status,200);
 assert.equal((await admin.json()).policy.prices.NGN.monthly,225000);
 for(const email of Object.values(contacts)) assert.equal((await request('/api/v1/owner/billing',{'oai-authenticated-user-id':'contact-user','oai-authenticated-user-email':email})).status,403,'Public contact identity must not become owner authorization');
 const publicPlan=await (await request('/api/v1/billing')).json();assert.equal(publicPlan.billingEnabled,false);assert.equal(publicPlan.policy.mode,'open_beta');assert.equal(publicPlan.policy.prices.NGN.monthly,null,'Public policy must not advertise a commercially active checkout amount');
 const saved={...defaultPolicy,prices:{...defaultPolicy.prices,NGN:{monthly:190000,annual:null}}};
 await db.prepare("INSERT INTO billing_config(id,policy,revision,updated_at) VALUES('plans',?,3,'2026-10-13')").bind(JSON.stringify(saved)).run();
 assert.equal((await (await request('/api/v1/owner/billing',owner)).json()).policy.prices.NGN.monthly,190000,'Stored owner pricing is not overwritten by the source proposal');
 assert.equal((await request('/api/v1/billing/checkout',owner,'POST',{amountMinor:1,plan:'pro',success:true})).status,503);
 assert.equal((await request('/api/v1/billing/webhook',{},'POST',{event:'charge.success'})).status,503);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM billing_events').first()).n,0);
 for(const path of ['/privacy','/partners','/billing','/feedback']) {
  const response=await request(path);assert.equal(response.status,200,path);const html=await response.text();
  for(const email of Object.values(contacts)) assert.ok(html.includes(`mailto:${email}`),path+' support fallback');
  assert.ok(!html.includes('ajibolaseyi.62@gmail.com'),path+' private owner email must not render');
 }
 console.log('Launch sprint passed: centralized public contacts, private owner separation, draft 225000-kobo price, preserved saved policy, open-beta access, disabled checkout/webhooks, no payment events, four support/legal page renders.');
} finally {await mf.dispose();}
