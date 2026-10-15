import {database,identity,owner,json,sameOrigin,unavailable} from '@/lib/server';
import {policyState,subscriptionStatus} from '@/lib/billing/server';
import {validPolicy, type Policy} from '@/lib/billing/policy';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const user=await identity();if(!owner(user))return json({error:'Owner access required.'},403);
 const db=database(),id=new URL(request.url).searchParams.get('userId');
 if(id)return json({subscription:await subscriptionStatus(id)});
 const [config,counts,grants,audit]=await Promise.all([policyState(),db.prepare("SELECT (SELECT COUNT(*) FROM profiles) AS learners,(SELECT COUNT(DISTINCT user_id) FROM pro_grants WHERE revoked_at IS NULL AND expires_at>?) AS administrative_pro,(SELECT COUNT(*) FROM billing_subscriptions WHERE environment='live' AND state IN ('active','canceled','past_due','trial') AND period_end>?) AS paid_or_trial,(SELECT COUNT(*) FROM billing_subscriptions WHERE environment='live' AND state='canceled') AS canceled,(SELECT COUNT(*) FROM billing_subscriptions WHERE environment='live' AND state IN ('payment_failed','past_due')) AS failures,(SELECT COUNT(*) FROM billing_events WHERE environment='live') AS real_events,(SELECT COUNT(*) FROM billing_events WHERE environment='test') AS test_events").bind(new Date().toISOString(),new Date().toISOString()).first(),db.prepare('SELECT g.id,g.user_id,g.expires_at,g.revoked_at,g.reason,p.name,p.email FROM pro_grants g LEFT JOIN profiles p ON p.user_id=g.user_id ORDER BY g.created_at DESC LIMIT 50').all(),db.prepare('SELECT action,target,detail,created_at FROM billing_audit ORDER BY created_at DESC,id DESC LIMIT 50').all()]);
 const census=await db.prepare(`WITH access AS (SELECT p.user_id, EXISTS(SELECT 1 FROM pro_grants g WHERE g.user_id=p.user_id AND g.revoked_at IS NULL AND g.expires_at>?) AS granted, EXISTS(SELECT 1 FROM billing_subscriptions s WHERE s.user_id=p.user_id AND s.environment='live' AND s.state IN ('active','trial','past_due','canceled') AND s.period_end>?) AS paid, EXISTS(SELECT 1 FROM billing_subscriptions s WHERE s.user_id=p.user_id AND s.environment='live' AND s.state='trial' AND s.period_end>?) AS trial FROM profiles p) SELECT COALESCE(SUM(CASE WHEN granted OR paid THEN 1 ELSE 0 END),0) AS pro_learners, COALESCE(SUM(CASE WHEN NOT granted AND NOT paid THEN 1 ELSE 0 END),0) AS free_learners,COALESCE(SUM(trial),0) AS trial_learners FROM access`).bind(new Date().toISOString(),new Date().toISOString(),new Date().toISOString()).first();
 const learners=await db.prepare('SELECT user_id,email,name FROM profiles ORDER BY created_at DESC LIMIT 200').all();
 return json({...config,counts:{...counts,...census},learners:learners.results,grants:grants.results,audit:audit.results,billingEnabled:false});
}catch(e){return unavailable(e)}}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'Request origin was not accepted.'},403);
 try{
 const user=await identity();if(!owner(user)||!user)return json({error:'Owner access required.'},403);
 const raw=await request.text();if(raw.length>10000)return json({error:'Update too large.'},413);
 let v;try{v=JSON.parse(raw)}catch{return json({error:'Invalid update.'},400)}
 if(!v||typeof v!=='object'||Array.isArray(v))return json({error:'Invalid update.'},400);
 const db=database(),now=new Date().toISOString(),id=crypto.randomUUID();
 if(v.action==='config'){
 if(!validPolicy(v.policy)||!Number.isInteger(v.revision)||v.revision<0)return json({error:'Invalid policy. Free foundations cannot be reduced below the V27 minimum. Prices are draft minor-unit integers or null.'},400);
 const current=await policyState();if(current.revision!==v.revision)return json({error:'A newer plan configuration exists. Reload before editing.'},409);
 const next:Policy={trialDays:v.policy.trialDays??current.policy.trialDays??7,mode:v.policy.mode,protectedBefore:current.policy.protectedBefore??(v.policy.mode==='enforced'?now:null),freeModules:v.policy.freeModules,proFeatures:v.policy.proFeatures,prices:v.policy.prices,aiDaily:v.policy.aiDaily,aiMonthly:v.policy.aiMonthly};
 // A browser cannot change the grandfathering boundary or enable billing/provider secrets.
 const encoded=JSON.stringify(next);
 const result=await db.batch([
 db.prepare("INSERT OR IGNORE INTO billing_config(id,policy,revision,updated_at) VALUES('plans',?,0,?)").bind(JSON.stringify(current.policy),now),
 db.prepare("INSERT INTO billing_audit(id,actor_id,action,target,detail,created_at) SELECT ?,?,'config','plans',?,? FROM billing_config WHERE id='plans' AND revision=?").bind(id,user.userId,encoded,now,v.revision),
 db.prepare(`INSERT OR IGNORE INTO billing_legacy_access(user_id,protected_at) SELECT user_id,? FROM (SELECT user_id FROM profiles WHERE created_at<=? UNION SELECT user_id FROM learning_state WHERE updated_at<=? UNION SELECT user_id FROM lesson_progress WHERE updated_at<=? UNION SELECT user_id FROM project_drafts WHERE updated_at<=?) WHERE ?=1 AND EXISTS(SELECT 1 FROM billing_audit WHERE id=?)`).bind(now,now,now,now,now,!current.policy.protectedBefore&&next.mode==='enforced'?1:0,id),
 db.prepare("UPDATE billing_config SET policy=?,revision=revision+1,updated_at=? WHERE id='plans' AND revision=?").bind(encoded,now,v.revision),
 ]);
 if(!result[3].meta.changes)return json({error:'A newer configuration was saved. Reload before editing.'},409);
 return json(await policyState());
 }
 if(v.action==='grant'){
 if(typeof v.userId!=='string'||typeof v.reason!=='string'||v.reason.trim().length<8||v.reason.length>500||typeof v.expiresAt!=='string'||!Number.isFinite(Date.parse(v.expiresAt)))return json({error:'Choose a registered learner, reason and expiration.'},400);
 const expiry=new Date(v.expiresAt).toISOString();if(expiry<=now||Date.parse(expiry)>Date.now()+366*86400000)return json({error:'Grants must expire within one year.'},400);
 if(!await db.prepare('SELECT user_id FROM profiles WHERE user_id=?').bind(v.userId).first())return json({error:'Registered learner not found.'},404);
 await db.batch([db.prepare('INSERT INTO pro_grants(id,user_id,expires_at,actor_id,reason,created_at) VALUES(?,?,?,?,?,?)').bind(id,v.userId,expiry,user.userId,v.reason.trim(),now),db.prepare("INSERT INTO billing_audit(id,actor_id,action,target,detail,created_at) VALUES(?,?,'grant',?,?,?)").bind(crypto.randomUUID(),user.userId,v.userId,JSON.stringify({grantId:id,expiresAt:expiry,reason:v.reason.trim()}),now)]);
 return json({grantId:id,subscription:await subscriptionStatus(v.userId)},201);
 }
 if(v.action==='revoke'){
 if(typeof v.id!=='string'||typeof v.reason!=='string'||v.reason.trim().length<8||v.reason.length>500)return json({error:'A grant ID and reason are required.'},400);
 const grant=await db.prepare('SELECT user_id,revoked_at FROM pro_grants WHERE id=?').bind(v.id).first();if(!grant)return json({error:'Grant not found.'},404);
 if(grant.revoked_at)return json({revoked:true});
 await db.batch([db.prepare("INSERT INTO billing_audit(id,actor_id,action,target,detail,created_at) SELECT ?,?,'revoke',?,?,? FROM pro_grants WHERE id=? AND revoked_at IS NULL").bind(id,user.userId,String(grant.user_id),JSON.stringify({grantId:v.id,reason:v.reason.trim()}),now,v.id),db.prepare('UPDATE pro_grants SET revoked_at=? WHERE id=? AND revoked_at IS NULL').bind(now,v.id)]);
 return json({revoked:true});
 }
 return json({error:'Unknown owner action. Live billing cannot be enabled here.'},400);
 }catch(e){return unavailable(e)}
}
