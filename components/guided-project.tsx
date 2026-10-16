import {projectGuides} from '@/lib/projects/guides';
import {PathPractice} from './path-practice';

export function GuidedProjectPlan({moduleId}:{moduleId:string}){
 const guide=projectGuides[moduleId];if(!guide)return <PathPractice moduleId={moduleId}/>;
 return <><PathPractice moduleId={moduleId}/><section className="my-6 min-w-0 space-y-5 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-6" data-guided-project={moduleId} aria-label="Guided project milestones">
  <div><p className="text-sm font-semibold">{guide.level}</p><h2 className="mt-2 text-xl font-semibold">Build it in verifiable steps</h2><p className="mt-3 leading-7">{guide.objective}</p></div>
  <div><h3 className="font-semibold">Before you begin</h3><ul className="mt-2 list-disc space-y-2 pl-5">{guide.prerequisites.map(p=><li key={p}>{p}</li>)}</ul><p className="mt-3 text-sm leading-6">{guide.environment}</p></div>
  <ol className="space-y-4">{guide.milestones.map(m=><li className="rounded-xl border bg-background p-4" key={m.title}><h3 className="font-semibold">{m.title}</h3><p className="mt-2 leading-7">{m.task}</p><details className="mt-3"><summary className="cursor-pointer py-2 font-medium">Need a hint for this milestone?</summary><p className="mt-2 leading-7">{m.hint}</p></details><p className="mt-3 text-sm leading-6"><strong>Evidence to keep:</strong> {m.evidence}</p></li>)}</ol>
  <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Project test packet"><table className="w-full min-w-[34rem] border-collapse text-left text-sm"><caption className="mb-3 text-left font-semibold">Fictional test packet · record your own actual results</caption><thead><tr>{['Case','Input or scenario','Expected behavior'].map(t=><th scope="col" className="border p-3" key={t}>{t}</th>)}</tr></thead><tbody>{guide.cases.map(c=><tr key={c.label}><th scope="row" className="border p-3">{c.label}</th><td className="whitespace-pre-wrap break-words border p-3">{c.input}</td><td className="border p-3">{c.expected}</td></tr>)}</tbody></table></div>
  <p className="text-sm leading-7"><strong>Completion and feedback:</strong> {guide.review} Save your source/artifact, README, expected/actual test log and reflection in the existing project workspace. Milestones guide your work; they do not award XP, pass checkpoints or approve a submission.</p>
 </section></>;
}
