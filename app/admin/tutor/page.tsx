'use client';
import { useEffect, useState } from 'react';
import { PageFrame } from '@/app/site-shell';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { brand } from '@/lib/site-config';
import type { AIPolicy } from '@/lib/ai/policy';
type Data = {
    policy: AIPolicy;
    revision: number;
    metrics: Record<string, unknown>[];
    guidance: {
        requests: number;
        users: number;
    };
    audit: {
        detail: string;
        created_at: string;
    }[];
};
export default function TutorAdmin() {
    const [data, setData] = useState<Data | null>(null), [policy, setPolicy] = useState<AIPolicy | null>(null), [message, setMessage] = useState(''), [busy, setBusy] = useState(false);
    async function load() { const r = await fetch('/api/v1/owner/tutor'); const d = await r.json() as Data & {
        error?: string;
    }; if (!r.ok)
        throw Error(d.error); setData(d); setPolicy(d.policy); }
    useEffect(() => { let active = true; fetch('/api/v1/owner/tutor').then(async (r) => { const d = await r.json() as Data & {
        error?: string;
    }; if (!r.ok)
        throw Error(d.error); if (active) {
        setData(d);
        setPolicy(d.policy);
    } }).catch(e => { if (active)
        setMessage(e.message); }); return () => { active = false; }; }, []);
    async function save() { if (!data || !policy)
        return; setBusy(true); try {
        const r = await fetch('/api/v1/owner/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ policy, revision: data.revision }) });
        const d = await r.json() as Data & {
            error?: string;
        };
        if (!r.ok)
            throw Error(d.error);
        await load();
        setMessage('Limits saved and audited. Live tutoring remains inactive.');
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to save.');
    }
    finally {
        setBusy(false);
    } }
    return <PageFrame><section className="panel"><h1 className="text-3xl font-bold">{brand.assistant} controls</h1><p className="mt-3 leading-7">Live provider: none. No AI charges can be incurred from this application. These settings prepare limits for an approved future activation; changing them cannot enable a provider.</p><a href="/admin" className="mt-3 inline-block underline">Owner dashboard</a><p role="status" className="mt-3">{message}</p></section>{data && policy && <>
 <section className="panel mt-5"><h2 className="text-xl font-semibold">Guidance history counts</h2><p className="mt-3">{data.guidance.requests} retained guided-resource requests · {data.guidance.users} learners. These are not model tokens or paid AI requests.</p><h3 className="mt-4 font-semibold">Recorded model usage</h3>{data.metrics.length ? data.metrics.map((m, i) => <pre className="mt-2 overflow-auto" key={i}>{JSON.stringify(m, null, 2)}</pre>) : <p>No real or test model usage recorded.</p>}<p className="mt-3 text-sm">Costs are estimates in micro-USD, not provider invoices. Test and live environments are separate. Unknown usage retains its budget reservation.</p></section>
 <form className="panel mt-5" onSubmit={e => { e.preventDefault(); void save(); }}><h2 className="text-xl font-semibold">Prepared safeguards</h2><label className="my-4 flex items-center gap-2"><Checkbox checked={policy.killed} onCheckedChange={v => setPolicy({ ...policy, killed: v === true })}/>Provider kill switch</label><p className="mb-4 text-sm">Even with this switch off, the deployment activation gate remains closed. Live request allowances are currently zero.</p><div className="grid gap-4 sm:grid-cols-2">{Object.keys(policy).filter(k => k !== 'killed').map(k => <label className="block" key={k}>{k.replace(/([A-Z])/g, ' $1')}<input type="number" min="0" step="1" className="mt-2 block w-full rounded border bg-background p-3" value={Number(policy[k as keyof AIPolicy])} onChange={e => setPolicy({ ...policy, [k]: Number(e.target.value) })}/></label>)}</div><p className="my-4 text-sm">Budgets use micro-USD: 1,000,000 = US$1. Defaults are draft safety limits, not finalized benefits.</p><Button disabled={busy}>Save prepared limits</Button></form>
 <section className="panel mt-5"><h2 className="text-xl font-semibold">Recent configuration audit</h2>{data.audit.map((a, i) => <details className="mt-3" key={i}><summary>{a.created_at}</summary><pre className="whitespace-pre-wrap break-all text-sm">{a.detail}</pre></details>)}</section>
 </>}</PageFrame>;
}
