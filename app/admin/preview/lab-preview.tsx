'use client';
import { useState } from 'react';
import type { Lab, LabArtifact } from '@/lib/labs/catalog';
import { emptyLabArtifact, type PreviewLabResult } from '@/lib/owner/preview-types';
import { Button } from '@/components/ui/button';
import { NathTutor } from '@/app/nath-tutor';

export function OwnerLabPreview({ lab }: { lab: Lab }) {
  const [draft, setDraft] = useState<LabArtifact>({ ...emptyLabArtifact, selections: [] });
  const [result, setResult] = useState<PreviewLabResult | null>(null);
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  function change(patch: Partial<LabArtifact>) { setDraft(value => ({ ...value, ...patch })); setResult(null); setError(''); }
  async function check() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/v1/owner/preview', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lab: lab.id, artifact: { kind: 'lab-artifact', version: 1, ...draft } }),
      });
      const value = await response.json() as PreviewLabResult & { error?: string };
      if (!response.ok) throw Error(value.error || 'Could not check the preview artifact');
      setResult(value);
    } catch (e) { setError(e instanceof Error ? e.message : 'Preview check unavailable. Your edits remain here.'); }
    finally { setBusy(false); }
  }
  return <>
    <section className="panel"><p className="eyebrow">OWNER PREVIEW · FICTIONAL LAB</p><h2 className="mt-3 text-2xl font-semibold">{lab.title}</h2><p className="mt-3">{lab.objective}</p><p className="mt-3">{lab.scenario}</p><p className="mt-3 text-sm text-muted-foreground">Learner prerequisite: {lab.prerequisite}. Previewing does not pass it.</p><ul className="mt-4 space-y-3">{lab.records.map(r => <li className="rounded-lg border p-3 break-words" key={r.id}><strong>{r.id}</strong>: {r.text}</li>)}</ul><p className="mt-4 leading-7">{lab.task}</p><NathTutor readOnly context={{ skill: lab.skill, lessonId: lab.id, title: lab.title, hints: lab.hints, objective: lab.objective, concept: lab.scenario, challenge: lab.task, rubric: lab.rubric }}/></section>
    <section className="panel"><h3 className="text-xl font-semibold">Unsaved investigation and artifact</h3><p className="mt-3">Rule checks run on the owner endpoint. They are not human review, a live AI call or an external cyber range. Nothing is recorded.</p><fieldset className="mt-4" disabled={busy}><legend>{lab.skill === 'ai' ? 'Requirements addressed' : 'Evidence supporting investigation'}</legend>{lab.options.map(o => <label key={o.id} className="mt-3 flex min-h-11 items-center gap-3 rounded-lg border p-3"><input type="checkbox" checked={draft.selections.includes(o.id)} onChange={e => change({ selections: e.target.checked ? [...draft.selections, o.id] : draft.selections.filter(s => s !== o.id) })}/>{o.text}</label>)}</fieldset>
    {(['artifact', 'analysis', 'nextStep', ...(lab.structured ? ['sampleOutput'] : [])] as (keyof Pick<LabArtifact, 'artifact' | 'analysis' | 'nextStep' | 'sampleOutput'>)[]).map(key => <label className="mt-5 block" key={key}>{key === 'artifact' ? lab.artifactLabel : key === 'analysis' ? 'Evidence, uncertainty and limitations' : key === 'nextStep' ? 'Next step and expected/actual test plan' : 'Sample JSON output · not live model output'}<textarea className="mt-2 min-h-32 w-full rounded-lg border bg-background p-3 text-base leading-7" disabled={busy} maxLength={6000} value={draft[key]} onChange={e => change({ [key]: e.target.value })}/></label>)}
    <div className="mt-4 flex flex-wrap gap-3"><Button disabled={busy} onClick={() => void check()}>{busy ? 'Checking unsaved preview…' : 'Check preview artifact · no save'}</Button><Button variant="outline" disabled={busy} onClick={() => { setDraft({ ...emptyLabArtifact, selections: [] }); setResult(null); setError(''); }}>Reset preview</Button></div>{error && <p role="alert" className="mt-3">{error}</p>}{result && <div role="status" className="mt-4"><p>{result.scope}</p><ul className="mt-3 space-y-2">{result.checks.map(c => <li key={c.label}>{c.passed ? 'Included' : 'Needs work'}: {c.label}</li>)}</ul><p className="mt-3">No draft, result or pass has been saved.</p></div>}</section>
    <section className="panel"><h3 className="font-semibold">Hints and review criteria</h3><ol className="mt-3 list-decimal pl-6">{lab.hints.map(h => <li key={h}>{h}</li>)}</ol><ul className="mt-3 list-disc pl-6">{lab.rubric.map(r => <li key={r}>{r}</li>)}</ul><a className="mt-4 inline-block text-primary underline" href={'/labs?lab=' + lab.id}>Open Learner Mode · saving requires normal prerequisites</a></section>
  </>;
}
