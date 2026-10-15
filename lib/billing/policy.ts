// Public policy metadata contains no assessment answers or provider secrets.
export const featureKeys = ['pathways', 'arena', 'labs', 'projects'] as const;
export type Feature = typeof featureKeys[number];
// Owner-confirmed monthly price; commercial launch remains disabled. This is neither an offer for sale nor billing activation.
export const focusProProposal = {
  name: 'Focus Pro', currency: 'NGN', monthlyMinor: 225000, status: 'draft', priceDecision: 'owner_confirmed',
} as const;
export type Policy = {
  mode: 'open_beta' | 'enforced'; protectedBefore: string | null;
  freeModules: {python: number; cybersecurity: number; ai: number; web: number; design: number};
  proFeatures: Record<Feature, boolean>;
  prices: Record<'NGN' | 'USD', {monthly: number | null; annual: number | null}>;
  aiDaily: number; aiMonthly: number;
  // Optional for compatibility with previously saved owner policies.
  trialDays?: number;
};
export const defaultPolicy: Policy = {
 mode:'open_beta', protectedBefore:null, trialDays:7,
 freeModules:{python:7,cybersecurity:4,ai:10,web:4,design:4},
 proFeatures:{pathways:true,arena:true,labs:true,projects:true},
 prices:{NGN:{monthly:focusProProposal.monthlyMinor,annual:null},USD:{monthly:null,annual:null}},aiDaily:0,aiMonthly:0,
};
export function validPolicy(value: unknown): value is Policy {
 if(!value||typeof value!=='object')return false;
 const v=value as Policy;
 return (v.trialDays===undefined||(Number.isInteger(v.trialDays)&&v.trialDays>=1&&v.trialDays<=30))&&
 ['open_beta','enforced'].includes(v.mode)&&
 !!v.freeModules&&Object.entries(defaultPolicy.freeModules).every(([k,min])=>Number.isInteger(v.freeModules[k as keyof Policy['freeModules']])&&v.freeModules[k as keyof Policy['freeModules']]>=min&&v.freeModules[k as keyof Policy['freeModules']]<=30)&&
 !!v.proFeatures&&featureKeys.every(k=>typeof v.proFeatures[k]==='boolean')&&
 !!v.prices&&(['NGN','USD'] as const).every(c=>!!v.prices[c]&&(['monthly','annual'] as const).every(i=>v.prices[c][i]===null||(Number.isSafeInteger(v.prices[c][i])&&Number(v.prices[c][i])>0&&Number(v.prices[c][i])<=100000000)))&&
 Number.isInteger(v.aiDaily)&&v.aiDaily>=0&&v.aiDaily<=1000&&Number.isInteger(v.aiMonthly)&&v.aiMonthly>=0&&v.aiMonthly<=30000;
}
export type SubscriptionState = 'free'|'trial'|'active'|'pending_payment'|'payment_failed'|'past_due'|'canceled'|'expired'|'refunded'|'revoked';
export type Subscription = {state:SubscriptionState; periodEnd:string|null; updatedAt:string; cancelAtEnd:boolean; revision:number};
export function subscriptionAccess(sub:Subscription|null,now=new Date().toISOString()) {
 return !!sub && ['trial','active','canceled','past_due'].includes(sub.state)&&!!sub.periodEnd&&Number.isFinite(Date.parse(now))&&Number.isFinite(Date.parse(sub.periodEnd))&&Date.parse(sub.periodEnd)>Date.parse(now);
}
export function effectiveState(sub:Subscription|null,now=new Date().toISOString()):SubscriptionState {
 if(!sub)return 'free';
 if(['trial','active','canceled','past_due'].includes(sub.state)&&(!sub.periodEnd||!Number.isFinite(Date.parse(sub.periodEnd))||!Number.isFinite(Date.parse(now))||Date.parse(sub.periodEnd)<=Date.parse(now)))return 'expired';
 return sub.state;
}
// Provider adapters must first verify status, account, amount, currency and reference.
// This reducer is not a payment verifier and is never called from a browser callback.
export type VerifiedEvent = {kind:'renewed'|'failed'|'cancel_at_end'|'refund'|'revoke'; occurredAt:string; periodEnd?:string};
export function transition(sub:Subscription,event:VerifiedEvent):Subscription {
 if(!Number.isFinite(Date.parse(event.occurredAt))||!Number.isFinite(Date.parse(sub.updatedAt))||Date.parse(event.occurredAt)<=Date.parse(sub.updatedAt))return sub;
 if(['refunded','revoked'].includes(sub.state)&&event.kind==='renewed')return sub;
 const next={...sub,updatedAt:event.occurredAt,revision:sub.revision+1};
 if(event.kind==='renewed'){
  if(!event.periodEnd||!Number.isFinite(Date.parse(event.periodEnd))||Date.parse(event.periodEnd)<=Date.parse(event.occurredAt)||(sub.periodEnd&&Number.isFinite(Date.parse(sub.periodEnd))&&Date.parse(event.periodEnd)<=Date.parse(sub.periodEnd)))return sub;
  return {...next,state:'active',periodEnd:event.periodEnd,cancelAtEnd:false};
 }
 if(event.kind==='cancel_at_end')return {...next,state:'canceled',cancelAtEnd:true};
 if(event.kind==='failed')return {...next,state:subscriptionAccess(sub,event.occurredAt)?'past_due':'payment_failed'};
 return {...next,state:event.kind==='refund'?'refunded':'revoked',cancelAtEnd:true};
}

// No environment variable or browser policy can activate trials in this release.
export function trialTerms(policy: Policy) {
 return {enabled:false,days:policy.trialDays??7,cardRequired:false,autoRenew:false,aiDaily:0,aiMonthly:0} as const;
}
