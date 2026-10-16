"use client";
import { useState } from 'react';
import { analyzeLogCSV, evidenceCases, evidenceFeedback, evidenceLabels } from '@/lib/paths/cyber-practice';
import { Button } from '@/components/ui/button';

export function CyberPractice({ id }: { id: string }) {
  const cases = evidenceCases[id], [choices, setChoices] = useState<string[]>([]), [checked, setChecked] = useState(false);
  if (id === 'cybersecurity-workshop-15') return <LogReconciliation/>;
  if (!cases) return null;
  const feedback = evidenceFeedback(id, choices);
  return <section className="panel" data-cyber-practice={id} aria-label="Local evidence classification exercise">
    <h2 className="text-xl font-semibold">Rehearse evidence classification</h2><p className="mt-3 leading-7">Use the workshop’s synthetic case file. Observed means explicitly recorded; hypothesis means a possible explanation; unsupported means the statement claims unavailable facts. This local self-check neither runs a security lab nor saves progress.</p>
    {cases.map((item, index) => <fieldset key={item.statement} className="mt-5 rounded-xl border p-4"><legend className="px-1 font-medium">Statement {index + 1}</legend><p className="leading-7">{item.statement}</p><div className="mt-3 flex flex-wrap gap-4">{evidenceLabels.map(label => <label key={label} className="flex min-h-11 items-center gap-2"><input type="radio" name={id + '-evidence-' + index} checked={choices[index] === label} onChange={() => { setChoices(old => { const next = [...old]; next[index] = label; return next; }); setChecked(false); }}/>{label}</label>)}</div>{checked && <p className="mt-3 leading-7">{feedback[index].passed ? 'Reasoning category matches. ' : 'Reconsider this category. '}{feedback[index].hint}</p>}</fieldset>)}
    <div className="mt-4 flex flex-wrap gap-3"><Button disabled={cases.some((_, i) => !choices[i])} onClick={() => setChecked(true)}>Check reasoning locally</Button><Button variant="outline" onClick={() => { setChoices([]); setChecked(false); }}>Reset classification</Button></div><p role="status" className="mt-3">{checked ? `${feedback.filter(f => f.passed).length} of ${cases.length} categories match. Transfer the reasoning to your own triage note; no checkpoint or XP was awarded.` : ''}</p>
  </section>;
}
const starter = 'event_id,time_utc,account,outcome\ne1,2026-01-01T10:00:00Z,ada,fail\ne2,2026-01-01T10:01:00Z,ada,fail\ne2,2026-01-01T10:01:00Z,ada,fail\ne3,2026-01-01T10:02:00Z,ada,success\ne4,2026-01-01T10:03:00Z,ben,fail\nbad,row';
function LogReconciliation() {
  const [input, setInput] = useState(starter), [result, setResult] = useState<ReturnType<typeof analyzeLogCSV> | null>(null), [error, setError] = useState('');
  return <section className="panel min-w-0" data-cyber-practice="cybersecurity-workshop-15" aria-label="Local synthetic log reconciliation">
    <h2 className="text-xl font-semibold">Reconcile a synthetic CSV locally</h2><p className="mt-3 leading-7">Predict the counts, then run this bounded calculator. It validates four unquoted comma-separated fields, UTC timestamps and fail/success outcomes, and deduplicates event IDs. It is not a full CSV parser or a security monitoring service. No upload, network call, Python execution, progress write or XP occurs.</p>
    <p className="mt-3 text-sm leading-6">Use invented records only. Blank lines are ignored. Identical IDs/values count as duplicates; conflicting IDs retain the first valid row and flag the later row for investigation. Do not infer actor identity from account counts.</p>
    <label htmlFor="synthetic-log" className="mt-4 block font-medium">Synthetic log packet (maximum 250 data rows)</label><textarea id="synthetic-log" className="form-field mt-2 min-h-64 w-full font-mono" maxLength={16000} value={input} onChange={event => { setInput(event.target.value); setResult(null); setError(''); }}/>
    <div className="mt-4 flex flex-wrap gap-3"><Button onClick={() => { try { setResult(analyzeLogCSV(input)); setError(''); } catch (e) { setResult(null); setError(e instanceof Error ? e.message : 'Could not parse this packet.'); } }}>Run local reconciliation</Button><Button variant="outline" onClick={() => { setInput(starter); setResult(null); setError(''); }}>Reset packet</Button></div>
    {error && <p role="alert" className="mt-3">{error}</p>}
    <div role="status" className="mt-4">{result && <><p>{result.rows} data rows = {result.accepted} valid unique + {result.duplicates} duplicates + {result.rejected.length} rejected.</p><h3 className="mt-3 font-semibold">Failure counts by account</h3><ul className="mt-2 list-disc pl-5">{Object.entries(result.failures).map(([account, count]) => <li key={account}>{account}: {count}</li>)}</ul>{!Object.keys(result.failures).length && <p>No accepted failure events.</p>}<ul className="mt-3 space-y-2">{result.rejected.map(row => <li key={row.row}>Nonblank packet row {row.row}: {row.reason}</li>)}</ul><p className="mt-3 text-sm">Compare this with your prediction. Record the discrepancy and one corrected rule in your own project test log.</p></>}</div>
  </section>;
}
