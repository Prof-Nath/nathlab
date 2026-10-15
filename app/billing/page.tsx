'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- Keep entry navigation working around the reproduced hosted client-router failure. */
import {PageFrame} from '@/app/site-shell';
import {useEffect,useState} from 'react';
import {Button} from '@/components/ui/button';
import {brand} from '@/lib/site-config';
import type {Policy} from '@/lib/billing/policy';
import {focusProProposal,trialTerms} from '@/lib/billing/policy';
type BillingData={signedIn:boolean;policy:Policy;subscription:{plan:string;state:string;periodEnd:string|null;source:string;cancelAtEnd:boolean;legacyProtected:boolean;openBeta:boolean}|null;history:{kind:string;environment:string;amount:number|null;currency:string|null;created_at:string}[];catalog:{id:string;category:string;title:string}[]};
export default function BillingPage(){
 const [data,setData]=useState<BillingData|null>(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;fetch('/api/v1/billing').then(async r=>{const d=await r.json() as BillingData & {error?:string};if(!r.ok)throw Error(d.error);if(active)setData(d)}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[]);
 return <PageFrame><section className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
  <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">PLANS & ACCESS · {brand.parent}</p>
  <h1 className="mt-3 text-3xl font-bold">Learn freely. Grow deeper.</h1>
  <p className="mt-3 text-muted-foreground">Pro subscriptions are being prepared. Payments are not yet active. No checkout, recurring charge or paid live {brand.assistant} service is available.</p>
  <nav className="my-5 flex flex-wrap gap-5 underline"><a href="/explore">Explore Free learning</a><a href="/portfolio">Your private portfolio</a><a href="/feedback">Ask about access</a></nav>
  {error&&<p role="alert">{error}</p>}{!data&&!error&&<p role="status">Loading current plans…</p>}
  {data&&<>
   <section className="rounded-2xl border p-5" aria-label="Current access">
    <h2 className="text-xl font-semibold">{data.subscription?'Your access':'Current access policy'}</h2>
    {data.subscription?<><p className="mt-2">Plan: <strong>{data.subscription.plan==='pro'?'Pro':'Free'}</strong> · Status: {data.subscription.state.replaceAll('_',' ')}</p>
     {data.subscription.periodEnd&&<p>Access period ends: {new Date(data.subscription.periodEnd).toLocaleString()}</p>}
     {data.subscription.cancelAtEnd&&<p>Renewal is canceled. Eligible access continues until the period ends.</p>}
     {data.subscription.source==='administrative_grant'&&<p>Temporary owner-granted access. This is not a payment or automatic renewal.</p>}
     {data.subscription.legacyProtected&&<p>Your existing learner access is protected under this policy.</p>}</>:<p className="mt-2"><a className="underline" href="/signin-with-chatgpt?return_to=%2Fbilling">Sign in to see your account’s access</a></p>}
    <p className="mt-3">{data.policy.mode==='open_beta'?'Open beta: current learning access remains available through the existing progression gates. Pro classifications below are prepared for later enforcement.':'Free/Pro access rules apply to new protected work. Existing learners and already-started work retain their protected access.'}</p>
    <p className="mt-2 text-sm text-muted-foreground">Expiration never deletes progress, drafts, earned XP or review history. Pro access does not pass checkpoints or guarantee project acceptance.</p>
   </section>
   <div className="my-6 grid gap-5 md:grid-cols-2">
    <section className="rounded-2xl border p-5"><h2 className="text-2xl font-semibold">Free</h2><p className="mt-2">No payment required</p><ul className="mt-4 list-disc space-y-2 pl-5"><li>Explore every skill and choose a Primary Skill</li><li>Python Start Here and Modules 1–{data.policy.freeModules.python}</li><li>Cybersecurity Workshops 1–{data.policy.freeModules.cybersecurity}</li><li>AI Workshops 1–{data.policy.freeModules.ai}</li><li>Web Development and UI/UX Workshops 1–{data.policy.freeModules.web} and 1–{data.policy.freeModules.design}, respectively</li><li>Selected Arena challenges and practical labs listed below</li><li>Progress, legitimate XP/streaks and basic private evidence</li></ul></section>
    <section className="rounded-2xl border border-cyan-700 p-5"><span className="rounded-full bg-cyan-700 px-3 py-1 text-xs font-semibold text-white">Recommended for deeper study · Not on sale</span><h2 className="mt-4 text-2xl font-semibold">{focusProProposal.name}</h2><p className="mt-2 font-semibold">Owner-confirmed ₦{(focusProProposal.monthlyMinor/100).toLocaleString('en-NG')}/month</p><p className="mt-2">Monthly price confirmed by the owner; launch remains subject to testing and approval. Payments are disabled; no subscription is being sold. Annual and international pricing remain unset.</p><p className="mt-3">Planned introductory trial: {trialTerms(data.policy).days} days free for eligible accounts, once per account. Trials are not active. The prepared trial requires no card and does not renew automatically. At expiry, keep your Free account and saved progress. Paid monthly renewal would require a separate checkout showing the price, renewal date and valid payment authorization. Cancel renewal before the next charge to keep access until the verified period ends, then return to Free.</p><ul className="mt-4 list-disc space-y-2 pl-5"><li>Remaining structured pathways under the configured access policy</li><li>More advanced Arena, lab and project activities</li><li>Existing evidence submissions with rubric-based review; review capacity is limited, not unlimited</li></ul><p className="mt-4 text-sm text-muted-foreground">Live AI, extra active paths, public portfolios and new certification services are not included. They belong to later milestones.</p><p className="mt-4">To request temporary access, use Feedback. No purchase is required or possible here.</p></section>
   </div>
   <details className="rounded-2xl border p-5"><summary className="cursor-pointer font-semibold">Activity access classifications</summary><p className="my-3 text-sm">These describe the prepared policy. Open-beta and existing-learner protections may grant additional access. Public lesson introductions and briefs remain readable. Sequential learning requirements still apply.</p><ul className="space-y-2">{data.catalog.map(c=><li className="flex justify-between gap-3 border-b py-2" key={c.id}><span>{c.title}</span><span className="shrink-0 font-semibold">{c.category==='pro'&&!data.policy.proFeatures[(c.id.startsWith('lab-')?'labs':c.id.startsWith('arena-')?'arena':'pathways')]?'Free (owner policy)':c.category==='pro'?'Pro':'Free'}</span></li>)}</ul></details>
   <section className="mt-6 rounded-2xl border p-5"><h2 className="text-xl font-semibold">Billing history</h2>{!data.signedIn?<p>Sign in to view your own billing records.</p>:data.history.length?data.history.map((h,i)=><p key={i}>{h.environment==='test'?'TEST ONLY · ':''}{h.kind} · {h.created_at}{h.amount!==null?` · ${h.currency} ${(h.amount/100).toFixed(2)}`:''}</p>):<p className="mt-2">No recorded payment events. Administrative access is not revenue.</p>}<p className="mt-3 text-sm">Cancellation and refunds cannot be processed through a provider until billing is configured. Temporary grants expire automatically and do not renew.</p></section>
   <Button asChild variant="outline" className="mt-6"><a href="/my-learning">Continue learning</a></Button>
  </>}
 </section></PageFrame>
}
