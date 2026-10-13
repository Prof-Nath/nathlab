// Public policy metadata contains no assessment answers or provider secrets.
export const featureKeys = ['pathways', 'arena', 'labs', 'projects'] as const;
export type Feature = typeof featureKeys[number];
// Owner-proposed launch price. This is neither an offer for sale nor billing activation.
export const focusProProposal = {
  name: 'Focus Pro', currency: 'NGN', monthlyMinor: 225000, status: 'draft',
} as const;
export type Policy = {
  mode: 'open_beta' | 'enforced'; protectedBefore: string | null;
  freeModules: {python: number; cybersecurity: number; ai: number; web: number; design: number};
  proFeatures: Record<Feature, boolean>;
  prices: Record<'NGN' | 'USD', {monthly: number | null; annual: number | null}>;
  aiDaily: number; aiMonthly: number;
};
export const defaultPolicy: Policy = {
 mode:'open_beta', protectedBefore:null,
 freeModules:{python:7,cybersecurity:4,ai:10,web:4,design:4},
 proFeatures:{pathways:true,arena:true,labs:true,projects:true},
 prices:{NGN:{monthly:focusProProposal.monthlyMinor,annual:null},USD:{monthly:null,annual:null}},aiDaily:0,aiMonthly:0,
};
export function validPolicy(value: unknown): value is Policy {
 if(!value||typeof value!=='object')return false;
 const v=value as Policy;
 return ['open_beta','enforced'].includes(v.mode)&&
 !!v.freeModules&&Object.entries(defaultPolicy.freeModules).every(([k,min])=>Number.isInteger(v.freeModules[k as keyof Policy['freeModules']])&&v.freeModules[k as keyof Policy['freeModules']]>=min&&v.freeModules[k as keyof Policy['freeModules']]<=30)&&
 !!v.proFeatures&&featureKeys.every(k=>typeof v.proFeatures[k]==='boolean')&&
 !!v.prices&&(['NGN','USD'] as const).every(c=>!!v.prices[c]&&(['monthly','annual'] as const).every(i=>v.prices[c][i]===null||(Number.isSafeInteger(v.prices[c][i])&&Number(v.prices[c][i])>0&&Number(v.prices[c][i])<=100000000)))&&
 Number.isInteger(v.aiDaily)&&v.aiDaily>=0&&v.aiDaily<=1000&&Number.isInteger(v.aiMonthly)&&v.aiMonthly>=0&&v.aiMonthly<=30000;
}
export type SubscriptionState = 'free'|'trial'|'active'|'pending_payment'|'payment_failed'|'past_due'|'canceled'|'expired'|'refunded'|'revoked';
export type Subscription = {state:SubscriptionState; periodEnd:string|null; updatedAt:string; cancelAtEnd:boolean; revision:number};
export function subscriptionAccess(sub:Subscription|null,now=new Date().toISOString()) {
 return !!sub && ['trial','active','canceled','past_due'].includes(sub.state)&&!!sub.periodEnd&&sub.periodEnd>now;
}
export function effectiveState(sub:Subscription|null,now=new Date().toISOString()):SubscriptionState {
 if(!sub)return 'free';
 if(['trial','active','canceled','past_due'].includes(sub.state)&&(!sub.periodEnd||sub.periodEnd<=now))return 'expired';
 return sub.state;
}
// Provider adapters must first verify status, account, amount, currency and reference.
// This reducer is not a payment verifier and is never called from a browser callback.
export type VerifiedEvent = {kind:'renewed'|'failed'|'cancel_at_end'|'refund'|'revoke'; occurredAt:string; periodEnd?:string};
export function transition(sub:Subscription,event:VerifiedEvent):Subscription {
 if(event.occurredAt<=sub.updatedAt)return sub;
 if(['refunded','revoked'].includes(sub.state)&&event.kind==='renewed')return sub;
 const next={...sub,updatedAt:event.occurredAt,revision:sub.revision+1};
 if(event.kind==='renewed'){
  if(!event.periodEnd||event.periodEnd<=event.occurredAt||event.periodEnd<=(sub.periodEnd??''))return sub;
  return {...next,state:'active',periodEnd:event.periodEnd,cancelAtEnd:false};
 }
 if(event.kind==='cancel_at_end')return {...next,state:'canceled',cancelAtEnd:true};
 if(event.kind==='failed')return {...next,state:subscriptionAccess(sub,event.occurredAt)?'past_due':'payment_failed'};
 return {...next,state:event.kind==='refund'?'refunded':'revoked',cancelAtEnd:true};
}
