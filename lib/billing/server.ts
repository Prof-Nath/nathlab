import {database,json} from '@/lib/server';
import {modules,courseLessons} from '@/lib/learning/curriculum';
import {pathModules} from '@/lib/paths/catalog';
import {arena} from '@/lib/learning/arena';
import {labs} from '@/lib/labs/catalog';
import {defaultPolicy,effectiveState,subscriptionAccess, type Policy,type Feature,type Subscription} from './policy';
export async function policyState(){
 const row=await database().prepare("SELECT policy,revision FROM billing_config WHERE id='plans'").first<{policy:string;revision:number}>();
 return {policy:row?JSON.parse(row.policy) as Policy:structuredClone(defaultPolicy),revision:Number(row?.revision??0)};
}
export function classification(id:string,p:Policy):{category:'free'|'pro'|'unavailable';feature:Feature;moduleId:string;title:string}{
 const lesson=courseLessons.find(l=>l.id===id),mid=lesson?.moduleId??id;
 const python=modules.find(m=>m.id===mid),core=modules.filter(m=>m.id!=='python-start');
 if(python)return {category:python.id==='python-start'||core.findIndex(m=>m.id===python.id)<p.freeModules.python?'free':'pro',feature:'pathways',moduleId:mid,title:python.title};
 const path=pathModules.find(m=>m.id===mid);
 if(path){const index=pathModules.filter(m=>m.skillId===path.skillId).findIndex(m=>m.id===mid);return {category:index<p.freeModules[path.skillId as keyof Policy['freeModules']]?'free':'pro',feature:'pathways',moduleId:mid,title:path.title};}
 const challenge=arena.find(a=>a.id===id);
 if(challenge)return {category:challenge.after<=p.freeModules.python?'free':'pro',feature:'arena',moduleId:id,title:challenge.title};
 const lab=labs.find(l=>l.id===id);
 if(lab)return {category:['lab-cyber-auth','lab-cyber-phishing','lab-ai-prompt-vague','lab-ai-prompt-context'].includes(id)?'free':'pro',feature:'labs',moduleId:id,title:lab.title};
 if(id==='python-milestone-7')return {category:'free',feature:'projects',moduleId:id,title:'Module 7 milestone'};
 return {category:'unavailable',feature:'projects',moduleId:id,title:id};
}
export async function subscriptionStatus(uid:string){
 const db=database(),now=new Date().toISOString();
 const [raw,grant,config]=await Promise.all([
 db.prepare('SELECT * FROM billing_subscriptions WHERE user_id=?').bind(uid).first(),
 db.prepare('SELECT id,expires_at FROM pro_grants WHERE user_id=? AND revoked_at IS NULL AND expires_at>? ORDER BY expires_at DESC LIMIT 1').bind(uid,now).first(),policyState()]);
 const sub:Subscription|null=raw?{state:raw.state as Subscription['state'],periodEnd:raw.period_end as string|null,cancelAtEnd:!!raw.cancel_at_end,revision:Number(raw.revision),updatedAt:String(raw.updated_at)}:null;
 // Test payments never unlock a real learner account. Administrative grants are explicit and separate.
 const paid=raw?.environment==='live'&&subscriptionAccess(sub,now);
 const cutoff=config.policy.protectedBefore;
 const legacy=cutoff?await db.prepare('SELECT user_id FROM billing_legacy_access WHERE user_id=?').bind(uid).first():null;
 return {plan:paid||grant?'pro':'free',state:grant?'administratively_granted':raw?.environment==='test'?'test_'+effectiveState(sub,now):effectiveState(sub,now),periodEnd:grant?String(grant.expires_at):sub?.periodEnd??null,cancelAtEnd:sub?.cancelAtEnd??false,source:grant?'administrative_grant':paid?'verified_provider':'none',legacyProtected:!!legacy,openBeta:config.policy.mode==='open_beta',policyRevision:config.revision};
}
export async function access(uid:string,id:string,featureOverride?:Feature){
 const [{policy},status]=await Promise.all([policyState(),subscriptionStatus(uid)]),item=classification(id,policy),feature=featureOverride??item.feature;
 if(item.category==='unavailable')return {...item,allowed:false,reason:'unavailable'};
 if(item.category==='free')return {...item,allowed:true,reason:'free'};
 if(policy.mode==='open_beta'||status.legacyProtected)return {...item,allowed:true,reason:policy.mode==='open_beta'?'open_beta':'existing_learner'};
 if(!policy.proFeatures[feature])return {...item,allowed:true,reason:'free_feature_override'};
 if(status.plan==='pro')return {...item,allowed:true,reason:'pro'};
 // Finish work already started, even after expiration. New protected modules still require Pro.
 const python=modules.find(m=>m.id===item.moduleId),ids=python?.lessons.map(l=>l.id)??[item.moduleId];
 const started=await database().prepare(`SELECT 1 AS present FROM lesson_progress WHERE user_id=? AND lesson_id IN (${ids.map(()=>'?').join(',')}) UNION ALL SELECT 1 FROM project_drafts WHERE user_id=? AND module_id=? UNION ALL SELECT 1 FROM milestone_progress WHERE user_id=? AND milestone_id=? UNION ALL SELECT 1 FROM module_assessments WHERE user_id=? AND module_id=? LIMIT 1`).bind(uid,...ids,uid,item.moduleId,uid,item.moduleId,uid,item.moduleId).first();
 return {...item,allowed:!!started,reason:started?'started_work':'pro_required'};
}
export async function enforce(uid:string,id:string,feature?:Feature){
 const decision=await access(uid,id,feature);
 return decision.allowed?null:json({error:decision.reason==='unavailable'?'This activity is unavailable.':'This new activity requires Pro under the current access policy. Your saved work remains available. Payments are not active; see Plans & access for available Free learning.',code:decision.reason,billingHref:'/billing',access:decision},403);
}
export function usageAllowance(p:Policy){return {liveAIAvailable:false,daily:0,monthly:0,preparedProDaily:p.aiDaily,preparedProMonthly:p.aiMonthly};}
