import { supportFor } from '@/lib/paths/practical';

export function PathPractice({ moduleId }: { moduleId: string }) {
  const support = supportFor(moduleId);
  if (!support) return null;
  return <section className="my-6 min-w-0 rounded-2xl border bg-card p-4 sm:p-6" data-path-practice={moduleId} aria-label="Transfer practice and project criteria">
    <h2 className="text-xl font-semibold">Explain it, change it, prove it</h2>
    <details className="mt-4 rounded-xl border p-4"><summary className="cursor-pointer py-2 font-medium">Common mistake: {support.misconception}</summary><p className="mt-3 leading-7">{support.correction}</p></details>
    <h3 className="mt-5 font-semibold">Independent transfer challenge</h3><p className="mt-2 leading-7">{support.challenge}</p>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Try these cases before opening their expected reasoning. Record your own observation, or label the result predicted / not run. Reading the self-check does not pass the graded checkpoint.</p>
    <ol className="mt-4 space-y-3">{support.cases.map((test, index) => <li key={test.input} className="rounded-xl border p-4"><p className="leading-7"><strong>Case {index + 1}:</strong> {test.input}</p><details className="mt-2"><summary className="cursor-pointer py-2">Compare expected reasoning</summary><p className="mt-2 leading-7">{test.expected}</p></details></li>)}</ol>
    <h3 className="mt-5 font-semibold">Evidence your project should demonstrate</h3><ul className="mt-3 list-disc space-y-2 pl-5">{support.criteria.map(item => <li key={item} className="leading-7">{item}</li>)}</ul>
    <p className="mt-4 leading-7"><strong>Stretch goal:</strong> {support.stretch}</p>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Use the workshop case file and starter as resources. Keep your artifact, explanation, expected/actual log and limitations in the project workspace. These are formative exercises; owner review evaluates the submitted version.</p>
  </section>;
}
