import {trialTerms, validPolicy, type Policy} from './policy';

/** Isolated-test ledger only. No HTTP caller, provider, card or production activation. */
export async function claimTestTrial(db: D1Database, userId: string, policy: Policy, environment: string, now = new Date().toISOString()) {
 if(environment !== 'test')throw new Error('Live trials are disabled.');
 if(!userId || !validPolicy(policy) || !Number.isFinite(Date.parse(now)))throw new Error('Invalid trial request.');
 const start=new Date(now).toISOString(), end=new Date(Date.parse(start)+trialTerms(policy).days*86400000).toISOString();
 const eventId=`trial:v1:${userId}`, reference=crypto.randomUUID();
 // The stable event key survives subscription expiry, refunds and policy changes.
 // A profile and no prior subscription are required. Payload email is never used.
 const result=await db.batch([
  db.prepare(`INSERT OR IGNORE INTO billing_events(id,user_id,kind,environment,amount,currency,created_at)
   SELECT ?,?,'trial_claimed','test',0,'NGN',? WHERE EXISTS(SELECT 1 FROM profiles WHERE user_id=?)
   AND NOT EXISTS(SELECT 1 FROM billing_subscriptions WHERE user_id=?)`).bind(eventId,userId,start,userId,userId),
  db.prepare(`INSERT OR IGNORE INTO billing_subscriptions(user_id,state,period_end,cancel_at_end,revision,provider,provider_reference,environment,updated_at)
   SELECT ?,'trial',?,1,0,'internal-test',?,'test',? WHERE changes()=1
   AND EXISTS(SELECT 1 FROM billing_events WHERE id=? AND user_id=?)`).bind(userId,end,reference,start,eventId,userId),
  db.prepare(`INSERT INTO billing_audit(id,actor_id,action,target,detail,created_at)
   SELECT ?,?,'test_trial_claimed',?,?,? WHERE EXISTS(SELECT 1 FROM billing_subscriptions WHERE user_id=? AND provider_reference=?)`).bind(crypto.randomUUID(),userId,userId,JSON.stringify({days:trialTerms(policy).days,expiresAt:end,autoRenew:false}),start,userId,reference),
 ]);
 return result[1].meta.changes ? {claimed:true,expiresAt:end,autoRenew:false} : {claimed:false,reason:'ineligible_or_already_used'};
}
