"use client";
import { useEffect, useState } from 'react';
import { clientAPI } from '@/lib/client-api';
import { pathHref } from '@/lib/paths/catalog';
import { pathPlans, pathwayEvidence } from '@/lib/paths/practical';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/app/site-shell';

type Snapshot = { signedIn: boolean; progress: { lesson_id: string; completed_at: string | null }[]; approved: string[] };
export function PathEvidence({ skill }: { skill: string }) {
  const { account } = useAccount();
  return <EvidenceSession key={skill + ':' + String(account?.signedIn) + ':' + (account?.email ?? '')} skill={skill}/>;
}
function EvidenceSession({ skill }: { skill: string }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true; setSnapshot(null); setError('');
    clientAPI<Snapshot>('/api/v1/paths?skill=' + encodeURIComponent(skill)).then(value => { if (active) setSnapshot(value); }).catch(() => { if (active) setError('Evidence status could not load. Your saved work is unchanged.'); });
    return () => { active = false; };
  }, [skill, attempt]);
  const plan = pathPlans[skill]; if (!plan) return null;
  const evidence = snapshot ? pathwayEvidence(skill, snapshot.progress.filter(p => p.completed_at).map(p => p.lesson_id), snapshot.approved)! : null;
  return <section className="panel mt-6" aria-labelledby="path-evidence-heading" data-path-evidence={skill}>
    <h2 id="path-evidence-heading" className="text-2xl font-semibold">Completion, evidence and your next step</h2>
    <p className="mt-3 leading-7">Knowledge checkpoints record concepts and self-confirmed practice. The two capstones require separate artifact submission and owner rubric review. This summary does not issue a certificate.</p>
    {error ? <div className="mt-4" role="alert"><p>{error}</p><Button variant="outline" className="mt-3" onClick={() => setAttempt(n => n + 1)}>Retry evidence status</Button></div> : !snapshot ? <p role="status" className="mt-4">Loading your private evidence status…</p> : <>
      <p className="mt-4 font-medium">{snapshot.signedIn ? `${evidence!.checkpoints} / ${evidence!.total} checkpoints · ${evidence!.reviewed.length} / ${evidence!.capstones.length} capstones accepted` : 'Explore freely. Sign in and select this primary skill to record work.'}</p>
      {snapshot.signedIn && <p className="mt-2 leading-7">{evidence!.ready ? 'The recorded foundation requirements are met: all checkpoints and both reviewed capstones. Revisit feedback and choose an independent next project.' : 'Continue unfinished checkpoints and submit the capstone evidence below. A passed quiz alone does not establish pathway completion.'}</p>}
      <ul className="mt-4 space-y-3">{evidence!.capstones.map(id => <li key={id} className="flex flex-wrap gap-3"><a className="text-primary underline" href={pathHref(skill, id)}>Review capstone {id.split('-').at(-1)}</a><a className="text-primary underline" href={'/projects?module=' + id}>Open evidence workspace</a><span>{snapshot.approved.includes(id) ? 'Accepted submitted version' : 'Review not yet recorded'}</span></li>)}</ul>
    </>}
    <p className="mt-5 leading-7">{plan.next}</p>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Accepted project versions can appear in your private portfolio and career preparation. NathLab learning records and completion certificates are not externally accredited qualifications. Certificate requests require the full evidence chain and owner issuance; sharing is a separate learner choice.</p>
    <a className="mt-3 inline-block text-primary underline" href="/portfolio#career-profile">Review accepted portfolio evidence</a><a className="ml-4 mt-3 inline-block text-primary underline" href="/evidence">Sharing and certificates</a>
  </section>;
}
