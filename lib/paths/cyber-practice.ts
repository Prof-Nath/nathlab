// Pure local simulations: no filesystem, network, shell, permissions or execution.
export type EvidenceLabel = 'observed' | 'hypothesis' | 'unsupported';
export const evidenceLabels: EvidenceLabel[] = ['observed', 'hypothesis', 'unsupported'];
export const evidenceCases: Record<string, { statement: string; label: EvidenceLabel; hint: string }[]> = {
  'cybersecurity-workshop-5': [
    { statement: 'The supplied log records two failed A logins before a successful A login.', label: 'observed', hint: 'Compare the exact timestamps and outcomes in the packet.' },
    { statement: 'Someone may have obtained A’s credentials.', label: 'hypothesis', hint: 'A possible explanation needs further evidence; consider legitimate retries too.' },
    { statement: 'The export contained 10,000 personal records.', label: 'unsupported', hint: 'Check whether contents or export size were supplied.' },
  ],
  'cybersecurity-workshop-12': [
    { statement: 'The log records a process start before the scanner alert.', label: 'observed', hint: 'Compare 10:05 with 10:08 in the source timeline.' },
    { statement: 'The executable may be malicious.', label: 'hypothesis', hint: 'An alert warrants investigation without proving every property of a file.' },
    { statement: 'The file hash is confirmed malicious by two independent services.', label: 'unsupported', hint: 'The case explicitly supplies no hash-reputation evidence.' },
  ],
};
export function evidenceFeedback(id: string, choices: string[]) {
  return (evidenceCases[id] ?? []).map((item, index) => ({ passed: choices[index] === item.label, hint: item.hint }));
}
export function analyzeLogCSV(source: string) {
  if (source.length > 16000) throw new Error('Keep the synthetic packet within 16,000 characters.');
  const lines = source.replace(/\r\n?/g, '\n').split('\n').filter(line => line.trim());
  if (lines.length > 251) throw new Error('Use at most 250 data rows.');
  if (lines.shift()?.trim() !== 'event_id,time_utc,account,outcome') throw new Error('Use the exact header: event_id,time_utc,account,outcome');
  const unique = new Map<string, { raw: string; account: string; outcome: string }>();
  const rejected: { row: number; reason: string }[] = [];
  let duplicates = 0;
  for (const [index, raw] of lines.entries()) {
    const fields = raw.split(',').map(value => value.trim());
    const [id, time, account, outcome] = fields;
    if (fields.length !== 4 || !/^[a-zA-Z0-9_-]{1,64}$/.test(id) || !/^[a-zA-Z0-9_-]{1,64}$/.test(account) || !['fail', 'success'].includes(outcome) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(time) || !Number.isFinite(Date.parse(time)) || new Date(time).toISOString() !== time.replace('Z', '.000Z')) {
      rejected.push({ row: index + 2, reason: 'Malformed fields, unsupported outcome or invalid UTC timestamp.' }); continue;
    }
    const canonical = fields.join(',');
    if (unique.has(id)) {
      if (unique.get(id)!.raw === canonical) duplicates++;
      else rejected.push({ row: index + 2, reason: 'Conflicting event ID. First valid row retained for this simulation; investigate both source records before trusting it.' });
      continue;
    }
    unique.set(id, { raw: canonical, account, outcome });
  }
  const failures: Record<string, number> = Object.create(null);
  for (const event of unique.values()) if (event.outcome === 'fail') failures[event.account] = (failures[event.account] ?? 0) + 1;
  return { rows: lines.length, accepted: unique.size, duplicates, rejected, failures: Object.fromEntries(Object.entries(failures).sort(([a], [b]) => a.localeCompare(b))) };
}
