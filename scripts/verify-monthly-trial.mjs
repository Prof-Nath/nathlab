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
 const compile=source=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64');
 const policyURL=compile(await readFile('lib/billing/policy.ts','utf8'));
 const {defaultPolicy,trialTerms,validPolicy,subscriptionAccess,effectiveState,transition}=await import(policyURL);
 const {claimTestTrial}=await import(compile((await readFile('lib/billing/trial.ts','utf8')).replace("from './policy'",`from '${policyURL}'`)));
 const now='2026-10-15T10:00:00.000Z';
 assert.equal(defaultPolicy.prices.NGN.monthly,225000);assert.equal(trialTerms(defaultPolicy).days,7);assert.equal(trialTerms(defaultPolicy).enabled,false);
 assert.equal(trialTerms({...defaultPolicy,trialDays:undefined}).days,7);
 for(const days of [0,31,-1,1.5,'7'])assert.equal(validPolicy({...defaultPolicy,trialDays:days}),false);
 assert.equal(validPolicy({...defaultPolicy,trialDays:30}),true);
 const sub={state:'active',periodEnd:'invalid',updatedAt:now,cancelAtEnd:false,revision:0};
 assert.equal(subscriptionAccess(sub,now),false);assert.equal(effectiveState(sub,now),'expired');
 assert.equal(subscriptionAccess({...sub,periodEnd:'2026-10-16T00:00:00.000Z'},'invalid'),false);
 assert.equal(transition(sub,{kind:'renewed',occurredAt:'2026-10-15T11:00:00.000Z',periodEnd:'invalid'}),sub);
 assert.equal(transition(sub,{kind:'refund',occurredAt:'invalid'}),sub);
 // Offset-aware comparison, rather than lexical timestamp ordering.
 assert.equal(subscriptionAccess({...sub,periodEnd:'2026-10-15T10:30:00+02:00'},now),false);
 await assert.rejects(claimTestTrial(db,'trial_one',defaultPolicy,'live',now),/disabled/);
 assert.equal((await claimTestTrial(db,'not_registered',defaultPolicy,'test',now)).claimed,false);
 for(const id of ['trial_one','trial_two','trial_three'])await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind(id,id+'@example.test',id,now,now).run();
 const first=await claimTestTrial(db,'trial_one',defaultPolicy,'test',now);assert.equal(first.claimed,true);assert.equal(first.expiresAt,'2026-10-22T10:00:00.000Z');assert.equal(first.autoRenew,false);
 assert.equal((await claimTestTrial(db,'trial_one',{...defaultPolicy,trialDays:30},'test',now)).claimed,false);
 await db.prepare("UPDATE billing_subscriptions SET state='expired' WHERE user_id='trial_one'").run();
 assert.equal((await claimTestTrial(db,'trial_one',defaultPolicy,'test',now)).claimed,false);
 // Deleting a subscription cannot reset the durable trial event.
 await db.prepare("DELETE FROM billing_subscriptions WHERE user_id='trial_one'").run();
 assert.equal((await claimTestTrial(db,'trial_one',defaultPolicy,'test',now)).claimed,false);
 const concurrent=await Promise.all(Array.from({length:8},()=>claimTestTrial(db,'trial_two',{...defaultPolicy,trialDays:30},'test',now)));
 assert.equal(concurrent.filter(r=>r.claimed).length,1);
 assert.equal((await db.prepare("SELECT period_end FROM billing_subscriptions WHERE user_id='trial_two'").first()).period_end,'2026-11-14T10:00:00.000Z');
 assert.equal((await db.prepare("SELECT COUNT(*) n FROM billing_audit WHERE action='test_trial_claimed'").first()).n,2);
 assert.equal((await db.prepare("SELECT COUNT(*) n FROM profiles").first()).n,3);
 assert.equal((await db.prepare("SELECT COUNT(*) n FROM lesson_progress").first()).n,0);
 const trialIdentity={'oai-authenticated-user-id':'trial_two','oai-authenticated-user-email':'trial_two@example.test'};
 const billing=await request('/api/v1/billing','GET',undefined,trialIdentity);
 assert.equal(billing.data.subscription.plan,'free','Test trial cannot unlock real learner entitlement');
 assert.equal(billing.data.trial.cardRequired,false);assert.equal(billing.data.trial.autoRenew,false);assert.equal(billing.data.usage.daily,0);
 assert.equal((await request('/api/v1/billing/trial','POST',{},{})).status,401);
 assert.equal((await request('/api/v1/billing/trial','POST',{},learner,'https://evil.test')).status,403);
 assert.equal((await request('/api/v1/billing/trial','POST',{trialDays:999,plan:'pro'},trialIdentity)).status,503);
 assert.equal((await db.prepare("SELECT COUNT(*) n FROM billing_events").first()).n,2);
 const config=await request('/api/v1/owner/billing','GET',undefined,owner);
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:config.data.revision,policy:{...defaultPolicy,trialDays:30}},owner)).status,200);
 assert.equal((await request('/api/v1/billing')).data.trial.days,30);
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:1,policy:{...defaultPolicy,trialDays:31}},owner)).status,400);
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:1,policy:{...defaultPolicy,trialDays:30}})).status,403);
 const oldClient={...defaultPolicy};delete oldClient.trialDays;
 assert.equal((await request('/api/v1/owner/billing','POST',{action:'config',revision:1,policy:oldClient},owner)).status,200);
 assert.equal((await request('/api/v1/billing')).data.trial.days,30,'Older clients cannot reset a saved duration');
 assert.equal((await request('/api/v1/billing/checkout','POST',{amountMinor:225000,interval:'monthly',authorized:true})).status,503);
 assert.equal((await request('/api/v1/billing/webhook','POST',{status:'success'})).status,503);
 console.log('Monthly/trial passed: 225000 kobo, compatible 7/30-day owner configuration, invalid-time denial, registered-user eligibility, single-use durable claim, expiry/deletion replay, eight-way race, audit, data preservation, test/live separation, no AI usage, disabled trial/checkout/webhooks and owner/origin boundaries. Local Miniflare only.');
} finally {await mf.dispose();}
