import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const wranglerRequire = createRequire(require.resolve("wrangler/package.json"));
const { Miniflare } = wranglerRequire("miniflare");
const moduleFiles = (await readdir("dist/server", { recursive: true })).filter(
  (path) => /\.m?js$/.test(path) && path !== "index.js",
);
const mf = new Miniflare({
  modulesRoot: resolve("dist/server"),
  modules: ["index.js", ...moduleFiles].map((path) => ({
    type: "ESModule",
    path: resolve("dist/server", path),
  })),
  compatibilityDate: "2026-05-15",
  compatibilityFlags: ["nodejs_compat"],
  d1Databases: ["DB"],
  cf: false,
});
const root = "https://nathlab.test";
const learner = {
  "oai-authenticated-user-id": "path-learner",
  "oai-authenticated-user-email": "path@example.test",
};
const owner = {"oai-authenticated-user-id":"preview-owner","oai-authenticated-user-email":"ajibolaseyi.62@gmail.com"};
async function request(path, method = "GET", body, identity = learner, origin = root) {
  const response = await mf.dispatchFetch(root + path, {
    method,
    headers: {
      ...identity,
      ...(["POST", "PATCH"].includes(method)
        ? { "Content-Type": "application/json", Origin: origin }
        : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    data = raw;
  }
  return { status: response.status, data };
}
try {
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 const ts=(await import('typescript')).default;
 async function moduleURL(file,replacements={}){let source=await readFile(file,'utf8');for(const [a,b] of Object.entries(replacements))source=source.replace(a,b);return 'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64')}
 const policyURL=await moduleURL('lib/billing/policy.ts');const {defaultPolicy,transition,effectiveState,subscriptionAccess,validPolicy}=await import(policyURL);
 const {DisabledProvider,matchesPayment,validHmac}=await import(await moduleURL('lib/billing/provider.ts'));
 const {applyTestEvent}=await import(await moduleURL('lib/billing/ledger.ts',{"from './policy'":`from '${policyURL}'`}));
 assert.equal(validPolicy(defaultPolicy),true);assert.equal(validPolicy({...defaultPolicy,freeModules:{...defaultPolicy.freeModules,python:1}}),false);assert.equal(validPolicy({...defaultPolicy,prices:{NGN:{monthly:-1,annual:null},USD:{monthly:null,annual:null}}}),false);
 const future=new Date(Date.now()+86400000).toISOString(),past=new Date(Date.now()-86400000).toISOString(),now=new Date().toISOString();
 for(const state of ['active','trial','past_due','canceled']){assert.equal(subscriptionAccess({state,periodEnd:future},now),true);assert.equal(effectiveState({state,periodEnd:past},now),'expired')}
 for(const state of ['free','pending_payment','payment_failed','expired','refunded','revoked'])assert.equal(subscriptionAccess({state,periodEnd:future},now),false);
 let sub={state:'active',periodEnd:'2030-02-01T00:00:00.000Z',updatedAt:'2030-01-01T00:00:00.000Z',cancelAtEnd:false,revision:0};
 const canceled=transition(sub,{kind:'cancel_at_end',occurredAt:'2030-01-02T00:00:00.000Z'});assert.equal(canceled.state,'canceled');assert.equal(subscriptionAccess(canceled,'2030-01-20'),true);assert.equal(effectiveState(canceled,'2030-03-01'),'expired');assert.equal(transition(canceled,{kind:'renewed',occurredAt:'2029-01-01',periodEnd:'2031-01-01'}),canceled);
 const failed=transition(sub,{kind:'failed',occurredAt:'2030-01-03'});assert.equal(failed.state,'past_due');assert.equal(transition(sub,{kind:'refund',occurredAt:'2030-01-03'}).state,'refunded');
 assert.equal(transition({...sub,state:'revoked'},{kind:'renewed',occurredAt:'2030-01-04',periodEnd:'2031-01-01'}).state,'revoked');
 const expected={userId:'person',reference:'ref',amountMinor:10000,currency:'NGN',interval:'monthly'};assert.equal(matchesPayment(expected,{verified:true,userId:'person',amountMinor:1,currency:'NGN'}),false);assert.equal(matchesPayment(expected,{verified:true,userId:'other',amountMinor:10000,currency:'NGN'}),false);assert.equal(matchesPayment(expected,{verified:true,userId:'person',amountMinor:10000,currency:'USD'}),false);assert.equal(matchesPayment(expected,{verified:true,userId:'person',amountMinor:10000,currency:'NGN',reference:'ref'}),true);assert.equal(matchesPayment(expected,{verified:true,userId:'person',amountMinor:10000,currency:'NGN',reference:'wrong'}),false);await assert.rejects(new DisabledProvider().initialize(expected),/not active/);
 const {createHmac}=await import('node:crypto'),payload='{"event":"charge.success"}',secret='controlled-test-secret';
 for(const [algo,name] of [['SHA-512','sha512'],['SHA-256','sha256']]){const signature=createHmac(name,secret).update(payload).digest('hex');assert.equal(await validHmac(payload,signature,secret,algo),true);assert.equal(await validHmac(payload+'x',signature,secret,algo),false);assert.equal(await validHmac(payload,'forged',secret,algo),false)}
 // Initialize an existing learner before enforcement. Learning records must not change.
 const uid=learner['oai-authenticated-user-id'];
 await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind(uid,'path@example.test','Existing Dev',past,past).run();
 await request('/api/v1/learning','POST',{action:'focus',skill:'python'});
 await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,draft,revision,completed_at,updated_at) VALUES(?,?,?,?,?,?)').bind(uid,'preserved-old-evidence','Old independent code',4,past,past).run();await db.prepare('INSERT INTO learning_rewards(user_id,activity_id,points,created_at) VALUES(?,?,?,?)').bind(uid,'old-earned-reward',25,past).run();
 const initial=await request('/api/v1/billing');assert.equal(initial.data.policy.mode,'open_beta');assert.equal(initial.data.billingEnabled,false);assert.equal(initial.data.history.length,0);
 assert.equal((await request('/api/v1/owner/billing')).status,403);assert.equal((await request('/api/v1/owner/billing','POST',{action:'grant',userId:uid,reason:'forged claim',expiresAt:future})).status,403);
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:0,policy:defaultPolicy},owner,'https://evil.test')).status,403);
 const enforced={...defaultPolicy,mode:'enforced'};
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:0,policy:enforced},owner)).status,200);
 assert.equal((await request('/api/v1/billing')).data.subscription.legacyProtected,true);await request('/api/v1/learning','POST',{action:'focus',skill:'ai'});assert.equal((await request('/api/v1/billing')).data.subscription.legacyProtected,true,'Grandfathering survives later state changes');
 const {data:admin}=await request('/api/v1/owner/billing','GET',undefined,owner);assert.ok(admin.policy.protectedBefore);assert.equal(admin.audit.length,1);
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:0,policy:enforced},owner)).status,409);
 assert.equal((await request('/api/v1/billing?content=python-classes-17')).data.access.category,'unavailable'); // Unknown ID fails closed.
 const late={'oai-authenticated-user-id':'v27-new','oai-authenticated-user-email':'new@example.test'},lateUid=late['oai-authenticated-user-id'];
 await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind(lateUid,late['oai-authenticated-user-email'],'New Dev',future,future).run();
 const workshops=JSON.parse(await readFile('lib/paths/workshops.json','utf8')),advanced=workshops.find(w=>w.id==='web-workshop-11'),free=workshops.find(w=>w.id==='web-workshop-1');
 const post={action:'draft',moduleId:advanced.id,draft:'This is meaningful independent learner code that is not starter content.',revision:0,isPro:true,plan:'pro'};
 const blocked=await request('/api/v1/paths','POST',post,late);assert.equal(blocked.status,403);assert.equal(blocked.data.code,'pro_required');
 assert.equal((await request('/api/v1/billing?content='+advanced.id,'GET',undefined,late)).data.access.allowed,false);
 await request('/api/v1/learning','POST',{action:'focus',skill:'web'},late);
 assert.equal((await request('/api/v1/paths','POST',{...post,moduleId:free.id},late)).status,200);
 const checkpoint=await request('/api/v1/paths','POST',{...post,action:'checkpoint',moduleId:free.id,revision:1,practiceConfirmed:true,answers:free.checks.map(q=>q.correct)},late);assert.equal(checkpoint.status,200);assert.ok(checkpoint.data.earnedXP>0);const retryXP=await request('/api/v1/paths','POST',{...post,action:'checkpoint',moduleId:free.id,revision:1,practiceConfirmed:true,answers:free.checks.map(q=>q.correct)},late);assert.equal(retryXP.data.earnedXP,0);
 const saved=await db.prepare('SELECT draft FROM lesson_progress WHERE user_id=? AND lesson_id=?').bind(lateUid,free.id).first();assert.equal(saved.draft,post.draft);
 // Exercise each protected write boundary directly, not through UI flags.
 assert.equal((await request('/api/v1/arena','POST',{action:'draft',id:'arena-python-roster',code:'pass',revision:0,isPro:true},late)).data.code,'pro_required');
 assert.equal((await request('/api/v1/labs','POST',{id:'lab-ai-prompt-structure',revision:0,passed:true},late)).data.code,'pro_required');
 assert.equal((await request('/api/v1/projects','POST',{action:'draft',moduleId:advanced.id,revision:0,content:{}},late)).data.code,'pro_required');
 // Curriculum source format varies; obtain a stable advanced module from public policy metadata.
 const catalog=(await request('/api/v1/billing')).data.catalog,pythonAdvanced=catalog.find(c=>c.moduleId?.startsWith('python-')&&c.category==='pro'&&c.feature==='pathways');assert.ok(pythonAdvanced);
 assert.equal((await request('/api/v1/assessments','POST',{action:'start',moduleId:pythonAdvanced.moduleId,name:'Dev'},late)).data.code,'pro_required');
 const extended=JSON.parse(await readFile('lib/learning/extended-modules.json','utf8'));const advancedLesson=extended.find(m=>m.id===pythonAdvanced.moduleId).lessons[0].id;assert.equal((await request('/api/v1/learning','POST',{action:'draft',lessonId:advancedLesson,draft:'pass',revision:0,plan:'pro'},late)).data.code,'pro_required');
 // Owner grant does not pass progression gates but permits appropriately unlocked work.
 const grant=await request('/api/v1/owner/billing','POST',{action:'grant',userId:lateUid,expiresAt:future,reason:'Controlled sponsored learner test'},owner);assert.equal(grant.status,201);assert.equal(grant.data.subscription.plan,'pro');
 for(const w of workshops.filter(w=>w.skillId==='web'&&w.id!==advanced.id))await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET completed_at=excluded.completed_at,updated_at=excluded.updated_at').bind(lateUid,w.id,future,future).run();
 assert.equal((await request('/api/v1/paths','POST',post,late)).status,200);
 assert.equal((await request('/api/v1/paths?skill=web','GET',undefined,late)).data.progress.find(p=>p.lesson_id===advanced.id).draft,post.draft);
 const revoke={action:'revoke',id:grant.data.grantId,reason:'Controlled access test completed'};
 assert.equal((await request('/api/v1/owner/billing','POST',revoke,owner)).status,200);assert.equal((await request('/api/v1/owner/billing','POST',revoke,owner)).status,200);
 assert.equal((await request('/api/v1/billing','GET',undefined,late)).data.subscription.plan,'free');
 assert.equal((await request('/api/v1/billing?content='+advanced.id,'GET',undefined,late)).data.access.reason,'started_work');
 assert.equal((await request('/api/v1/billing?content=lab-ai-prompt-structure','GET',undefined,late)).data.access.allowed,false);
 // No client callback can activate a plan; sandbox records cannot unlock real accounts.
 assert.equal((await request('/api/v1/billing?success=true&userId='+uid,'GET',undefined,late)).data.subscription.plan,'free');
 assert.equal((await request('/api/v1/billing/checkout','POST',{amount:1,plan:'pro',success:true},late)).status,503);
 assert.equal((await request('/api/v1/billing/webhook','POST',{event:'charge.success',userId:lateUid,paid:true},late)).status,503);
 await db.prepare("INSERT INTO billing_subscriptions(user_id,state,period_end,provider,provider_reference,environment,updated_at) VALUES(?,'active',?,'mock','ref','test',?)").bind(lateUid,future,past).run();
 assert.equal((await request('/api/v1/billing','GET',undefined,late)).data.subscription.plan,'free');
 assert.equal((await request('/api/v1/billing','GET',undefined,late)).data.subscription.state,'test_active');
 const base={id:'renew-1',userId:lateUid,provider:'mock',reference:'ref',environment:'test',event:{kind:'renewed',occurredAt:now,periodEnd:new Date(Date.now()+2*86400000).toISOString()}};
 assert.equal(await applyTestEvent(db,base),'applied');assert.equal(await applyTestEvent(db,base),'duplicate');await assert.rejects(applyTestEvent(db,{...base,userId:uid}),/ownership/);await assert.rejects(applyTestEvent(db,{...base,environment:'live'}),/disabled/);
 const renews=[3,4].map(n=>({...base,id:'renew-'+n,event:{kind:'renewed',occurredAt:new Date(Date.now()+n*1000).toISOString(),periodEnd:new Date(Date.now()+n*86400000).toISOString()}}));
 const concurrency=await Promise.all(renews.map(e=>applyTestEvent(db,e)));assert.ok(concurrency.every(s=>['applied','conflict','ignored'].includes(s)));
 for(const e of renews)await applyTestEvent(db,e);
 const persisted=await db.prepare('SELECT period_end FROM billing_subscriptions WHERE user_id=?').bind(lateUid).first();assert.equal(persisted.period_end,renews[1].event.periodEnd);
 const mine=await request('/api/v1/billing?userId='+lateUid);assert.equal(mine.data.history.length,0,'Billing query cannot read another account');
 const before=await db.prepare('SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id=?').bind(uid).first();assert.equal(before.n,1);const oldEvidence=await db.prepare('SELECT draft,revision FROM lesson_progress WHERE user_id=?').bind(uid).first();assert.equal(oldEvidence.draft,'Old independent code');assert.equal(oldEvidence.revision,4);const oldXP=await db.prepare('SELECT points FROM learning_rewards WHERE user_id=?').bind(uid).first();assert.equal(oldXP.points,25);assert.equal((await request('/api/v1/portfolio','GET',undefined,late)).status,200);
 const races=await Promise.all([request('/api/v1/owner/billing','POST',{action:'config',revision:1,policy:{...enforced,protectedBefore:'1900-01-01'}},owner),request('/api/v1/owner/billing','POST',{action:'config',revision:1,policy:{...enforced,proFeatures:{...enforced.proFeatures,labs:false}}},owner)]);assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);
 const finalAdmin=(await request('/api/v1/owner/billing','GET',undefined,owner)).data;assert.equal(finalAdmin.policy.protectedBefore,admin.policy.protectedBefore);assert.equal(finalAdmin.audit.filter(a=>a.action==='config').length,2);
 console.log('V27 passed: Free access/persistence, all protected write boundaries, forged Pro rejection, legacy/started-work protection, owner grant/revoke/audit/CAS, billing privacy, disabled checkout/webhooks, expiration/cancellation/refund reducer, signed-HMAC and payment-field validation, test-ledger replay/concurrent renewal protection.');
} finally {await mf.dispose();}
