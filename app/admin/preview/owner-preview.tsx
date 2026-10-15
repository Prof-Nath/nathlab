'use client';
import {GuidedProjectPlan} from '@/components/guided-project';
import { lazy, Suspense, useEffect, useState } from 'react';
import { PageFrame } from '@/app/site-shell';
import { Button } from '@/components/ui/button';
import { LearningNote } from '@/components/learning-note';
import { NathTutor } from '@/app/nath-tutor';
import { arena } from '@/lib/learning/arena';
import type { PublicPathModule } from '@/lib/paths/types';
import type { PreviewInventory, PreviewDetail, PreviewSelection, PreviewMedia } from '@/lib/owner/preview-types';
import { isPublishedVideo } from '@/lib/learning/media';
import { OwnerLabPreview } from './lab-preview';
const Drill = lazy(() => import('@/app/learn/drill').then(m => ({ default: m.Drill })));
const AILab = lazy(() => import('@/app/paths/ai-lab').then(m => ({ default: m.AILab })));
const WebPlayground = lazy(() => import('@/app/paths/web-playground').then(m => ({ default: m.WebPlayground })));
const DesignWorkspace = lazy(() => import('@/app/paths/design-workspace').then(m => ({ default: m.DesignWorkspace })));
const LessonVideo = lazy(() => import('@/app/lesson-video').then(m => ({ default: m.LessonVideo })));

const noop = () => {};
function selectionQuery(selection: PreviewSelection) {
  return new URLSearchParams(Object.entries(selection).filter(([, v]) => !!v)).toString();
}
export function OwnerPreview({ initial }: { initial: PreviewSelection }) {
  const [inventory, setInventory] = useState<PreviewInventory | null>(null);
  const [selection, setSelection] = useState<PreviewSelection>(Object.keys(initial).length ? initial : { skill: 'python' });
  const [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  const [arenaId, setArenaId] = useState(arena[0].id);
  useEffect(() => {
    let active = true;
    fetch('/api/v1/owner/preview', { cache: 'no-store' }).then(async r => {
      const value = await r.json() as PreviewInventory & { error?: string };
      if (!r.ok) throw Error(value.error || 'Preview unavailable');
      if (active) { setInventory(value); setError(''); }
    }).catch(e => { if (active) setError(e instanceof Error ? e.message : 'Preview unavailable'); });
    return () => { active = false; };
  }, [attempt]);
  const track = inventory?.tracks.find(t => t.id === selection.skill);
  const moduleId = selection.module ?? track?.modules[0]?.id;
  const effective = selection.skill && moduleId ? { ...selection, module: moduleId } : selection;
  const query = selectionQuery(effective);
  function choose(value: PreviewSelection) {
    setSelection(value);
    window.history.replaceState(null, '', '/admin/preview?' + selectionQuery(value));
  }
  return <PageFrame>
    <a href="/admin" className="text-primary underline">Back to owner dashboard</a>
    <header className="panel mt-5 border-primary/30">
      <p className="eyebrow">OWNER PREVIEW · NO LEARNING RECORDS</p>
      <h1 className="mt-2 text-3xl font-bold">Inspect every learning path</h1>
      <p className="mt-3 leading-7">This view never awards XP, changes streaks, completes assessments, saves drafts or creates project evidence. Code runs locally; fictional lab rule checks use a read-only owner endpoint. Nath AI preview guidance stays on this page.</p>
      <p className="mt-3 text-sm text-muted-foreground">Authored content is available to inspect, not a claim of a complete professional course. Video briefs are not recordings. Original avatar references remain unavailable.</p>
    </header>
    {error ? <div role="alert" className="panel mt-5"><p>{error}</p><Button className="mt-3" onClick={() => setAttempt(n => n + 1)}>Retry inventory</Button></div> : !inventory ? <p role="status" className="panel mt-5">Loading curriculum inspection…</p> : <>
      <nav aria-label="Owner preview learning paths" className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {inventory.tracks.map(t => <button key={t.id} type="button" aria-pressed={selection.skill === t.id} onClick={() => choose({ skill: t.id })} className={'panel min-h-24 text-left ' + (selection.skill === t.id ? 'border-primary' : '')}>
          <strong className="block">{t.name}</strong><span className="text-sm text-muted-foreground">{t.moduleCount} {t.id === 'python' ? 'modules' : 'workshops'} · authored foundation</span>
        </button>)}
      </nav>
      <nav aria-label="Other preview resources" className="mt-4 flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => choose({ lab: inventory.labs[0].id })}>Practical labs · {inventory.labs.length}</Button>
        <Button variant="outline" onClick={() => choose({ introduction: 'python' })}>Introductions and samples</Button>
        <Button variant="outline" onClick={() => choose({ media: '1' })}>Media · {inventory.media.published} published / {inventory.media.planned} planned</Button>
        <a href="/admin/media" className="self-center text-primary underline">Media production inventory</a>
      </nav>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="panel space-y-3 lg:sticky lg:top-24 lg:max-h-[75vh] lg:overflow-y-auto" aria-label="Preview resource selection">
          {track ? <>
            <label htmlFor="track-preview" className="block font-semibold">Learning path</label>
            <select id="track-preview" value={track.id} onChange={e => choose({ skill: e.target.value })} className="w-full rounded-lg border bg-background p-3">
              {inventory.tracks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {track.modules.map(m => <button type="button" key={m.id} aria-current={moduleId === m.id ? 'page' : undefined} onClick={() => choose({ skill: track.id, module: m.id })} className={'w-full rounded-lg border p-3 text-left text-sm ' + (moduleId === m.id ? 'border-primary bg-primary/10' : '')}>
              <strong className="block break-words">{m.title}</strong><span className="block text-muted-foreground">{m.stage} · {track.id === 'python' ? m.lessonCount + ' lessons' : '1 workshop / ' + m.sectionCount + ' teaching sections'} · {m.checkpointCount} checks</span>
            </button>)}
          </> : selection.lab ? <><h2 className="font-semibold">Fictional practical labs</h2>{inventory.labs.map(l => <button type="button" key={l.id} aria-current={selection.lab === l.id ? 'page' : undefined} onClick={() => choose({ lab: l.id })} className={'w-full rounded-lg border p-3 text-left ' + (selection.lab === l.id ? 'border-primary' : '')}><strong className="block">{l.title}</strong><span className="text-sm text-muted-foreground">{l.skill} · {l.level}</span></button>)}</> : selection.introduction ? <><h2 className="font-semibold">Skill introductions</h2>{inventory.introductions.map(i => <button type="button" key={i.id} aria-current={selection.introduction === i.id ? 'page' : undefined} onClick={() => choose({ introduction: i.id })} className={'w-full rounded-lg border p-3 text-left ' + (selection.introduction === i.id ? 'border-primary' : '')}>{i.name}</button>)}</> : <p>Planned videos are production briefs. Only reviewed published media can play here.</p>}
        </aside>
        <div className="min-w-0 space-y-5">
          <PreviewContent key={query} query={query} choose={choose} />
        </div>
      </div>
      <details className="panel mt-6"><summary className="cursor-pointer font-semibold">Python Arena · {arena.length} local challenges</summary><p className="mt-3">Testing here does not record a pass or unlock a module. Local Python practice is not a secure credential assessment.</p><div className="mt-4 flex flex-wrap gap-2">{arena.map(a => <Button variant={arenaId === a.id ? 'default' : 'outline'} key={a.id} onClick={() => setArenaId(a.id)}>{a.title}</Button>)}</div><Suspense fallback={<p role="status">Preparing local Python…</p>}><Drill readOnly key={arenaId} index={0} customDrill={arena.find(a => a.id === arenaId)!.drill} previewLabel="Owner preview · local result only" onDirty={noop} onPassed={noop}/></Suspense></details>
    </>}
  </PageFrame>;
}
function PreviewContent({ query, choose }: { query: string; choose: (value: PreviewSelection) => void }) {
  const [detail, setDetail] = useState<PreviewDetail | null>(null), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    fetch('/api/v1/owner/preview?' + query, { cache: 'no-store' }).then(async r => {
      const value = await r.json() as PreviewDetail & { error?: string };
      if (!r.ok) throw Error(value.error || 'Could not inspect this selection');
      if (active) { setDetail(value); setError(''); }
    }).catch(e => { if (active) setError(e instanceof Error ? e.message : 'Preview unavailable'); });
    return () => { active = false; };
  }, [query, attempt]);
  if (error) return <div role="alert" className="panel"><p>{error}</p><Button className="mt-3" onClick={() => setAttempt(n => n + 1)}>Retry selection</Button></div>;
  if (!detail) return <p role="status" className="panel">Loading selected content…</p>;
  if (detail.kind === 'lab') return <OwnerLabPreview key={detail.lab.id} lab={detail.lab}/>;
  if (detail.kind === 'media') return <MediaPreview records={detail.media}/>;
  if (detail.kind === 'introduction') {
    const s = detail.introduction;
    return <><section className="panel prose-copy"><p className="eyebrow">{detail.pathAvailable ? 'INTRODUCTION · AUTHORED PATH AVAILABLE' : 'INTRODUCTORY SAMPLE · FULL PATH PLANNED'}</p><h2>{s.name}</h2><p>{s.intro}</p><h3>A practical example</h3><p>{s.example}</p><h3>Starting point and tools</h3><p>{s.difficulty}</p><p>{s.tools}</p><h3>Learning journey</h3><p>{s.journey}</p><h3>Try a small idea</h3><p>{s.question}</p><details><summary>Inspect explanation</summary><p>{s.answer}</p></details><h3>Future project direction</h3><p>{s.project}</p>{detail.pathAvailable ? <Button onClick={() => choose({ skill: s.id })}>Inspect authored path</Button> : <p>No full authored course, runnable course workspace or credential is available for this subject yet.</p>}</section><MediaPreview records={detail.media}/></>;
  }
  if (detail.kind === 'python') {
    const { module: m, lesson: l } = detail;
    return <>
      <section className="panel"><p className="eyebrow">PYTHON · AUTHORED LESSON</p><h2 className="mt-3 text-2xl font-bold">{m.title}</h2><p className="mt-3">{m.summary}</p><nav aria-label="Python lessons in selected module" className="mt-4 flex flex-wrap gap-2">{m.lessons.map(x => <button type="button" key={x.id} aria-current={l.id === x.id ? 'page' : undefined} className={'rounded-lg border px-3 py-2 text-left ' + (l.id === x.id ? 'border-primary' : '')} onClick={() => choose({ skill: 'python', module: m.id, lesson: x.id })}>{x.title}</button>)}</nav></section>
      <LearningNote id={l.id}/>
      <section className="panel prose-copy"><h2>{l.lesson.title}</h2><ul className="list-disc pl-5">{l.lesson.objectives.map(x => <li key={x}>{x}</li>)}</ul><p>{l.lesson.intro}</p><p>{l.lesson.detail}</p>{l.content.sections.map(s => <div key={s.title}><h3>{s.title}</h3>{s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>)}</section>
      {l.content.examples.map(e => <section className="panel" key={e.title}><h3 className="font-semibold">{e.title}</h3><pre className="mt-3 overflow-auto rounded-lg bg-[var(--code-bg)] p-3">{e.code}</pre><pre className="mt-3 whitespace-pre-wrap">Output: {e.output}</pre><ol className="mt-3 list-decimal pl-6">{e.walk.map(x => <li key={x}>{x}</li>)}</ol></section>)}
      <section className="panel"><h3 className="font-semibold">Guided and independent practice</h3><p className="mt-3">{l.content.guided.task}</p><p className="mt-3">{l.content.assignment}</p><details className="mt-3"><summary>Inspect teaching solution</summary><pre className="overflow-auto whitespace-pre-wrap">{l.content.guided.solution}</pre></details></section>
      <section className="panel"><h3 className="font-semibold">Reasoning and checkpoints</h3>{l.content.checks.map((c, i) => <div key={i} className="mt-4 rounded-lg border p-3"><p>{i + 1}. {c.prompt}</p>{c.code && <pre className="overflow-auto">{c.code}</pre>}<details><summary>Inspect answer and feedback</summary><p>{c.answer} · {c.why}</p></details></div>)}<p className="mt-4">{l.lesson.question}</p><ol className="list-[upper-alpha] pl-6">{l.lesson.options.map(o => <li key={o}>{o}</li>)}</ol><details className="mt-3"><summary>Inspect checkpoint answer and explanation</summary><p>{l.lesson.options[l.lesson.correct]} · {l.lesson.explanation}</p></details></section>
      <Suspense fallback={<p role="status">Preparing local Python…</p>}><Drill readOnly key={l.id} index={0} customDrill={l.drill} previewLabel="Owner preview · no progress writes" onDirty={noop} onPassed={noop}/></Suspense>
      <GuidedProjectPlan moduleId={m.id}/><section className="panel"><h3 className="font-semibold">Project brief and review criteria</h3><p className="mt-3">{m.project.title}</p><p className="mt-3">{m.project.brief}</p><ul className="mt-3 list-disc pl-6">{m.project.rubric.map(x => <li key={x}>{x}</li>)}</ul>{detail.assessment && <details className="mt-4"><summary>Inspect module assessment and private answer key</summary><pre className="mt-3 overflow-auto whitespace-pre-wrap text-sm">{JSON.stringify(detail.assessment, null, 2)}</pre></details>}{detail.milestone && <details className="mt-4"><summary>Inspect cumulative milestone</summary><p className="mt-3">{detail.milestone.brief}</p><ul className="list-disc pl-6">{detail.milestone.rubric.map(x => <li key={x}>{x}</li>)}</ul><Suspense fallback={<p role="status">Preparing milestone drill…</p>}><Drill readOnly index={0} customDrill={detail.milestone.drill} previewLabel="Owner preview · no assessment writes" onDirty={noop} onPassed={noop}/></Suspense></details>}</section>
      <MediaPreview records={detail.media}/><LearnerMode href={'/learn?lessonId=' + encodeURIComponent(l.id)}/>
    </>;
  }
  const m = detail.module;
  return <>
    <section className="panel"><p className="eyebrow">{detail.skill} · AUTHORED WORKSHOP / FOUNDATION</p><h2 className="mt-3 text-2xl font-bold">{m.title}</h2><p className="mt-3">{m.outcome}</p><p className="mt-3 text-sm">One workshop with {m.sections.length} teaching sections. These sections are not counted as separate authored lessons.</p><NathTutor readOnly context={{ skill: m.skillId, lessonId: m.id, title: m.title, hints: m.hints, objective: m.outcome, concept: m.sections[0]?.text, challenge: m.independent, rubric: m.project.rubric }}/></section>
    <LearningNote id={m.id}/>
    {m.sections.map(s => <section className="panel prose-copy" key={s.title}><h3>{s.title}</h3><p className="whitespace-pre-line">{s.text}</p></section>)}
    <section className="panel"><h3 className="text-xl font-semibold">Demonstration</h3><pre className="mt-3 overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--code-bg)] p-4 text-sm">{m.demonstration}</pre><ol className="mt-4 list-decimal pl-6">{m.walkthrough.map(x => <li key={x}>{x}</li>)}</ol></section>
    <section className="panel"><h3 className="text-xl font-semibold">Guided and independent practice</h3><ol className="mt-3 list-decimal pl-6">{m.guided.map(x => <li key={x}>{x}</li>)}</ol><p className="mt-3">{m.independent}</p><p className="mt-3">Investigate: {m.debugging.prompt}</p><details><summary>Inspect reasoning</summary>{m.debugging.explanation}</details><details className="mt-3"><summary>Inspect progressive hints</summary><ol className="list-decimal pl-6">{m.hints.map(h => <li key={h}>{h}</li>)}</ol></details></section>
    {m.lab && <section className="panel"><h3 className="text-xl font-semibold">{m.lab.title}</h3><p className="mt-3">{m.lab.scope}</p><pre className="mt-3 overflow-auto whitespace-pre-wrap">{m.lab.data}</pre><ol className="mt-3 list-decimal pl-6">{m.lab.tasks.map(x => <li key={x}>{x}</li>)}</ol>{m.lab.simulation && <Suspense fallback={<p role="status">Preparing local calculator…</p>}><AILab key={m.id} simulation={m.lab.simulation}/></Suspense>}</section>}
    {m.pythonDrill && <Suspense fallback={<p role="status">Preparing optional Python…</p>}><Drill readOnly key={m.id} index={0} customDrill={m.pythonDrill} tutorContext={{ skill: m.skillId, lessonId: m.id, title: m.title, hints: m.pythonDrill.hints }} previewLabel="Optional local Python · no progress writes" onDirty={noop} onPassed={noop}/></Suspense>}
    {(m.skillId === 'web' || m.designCase) && <OwnerWorkshopWorkspace key={m.id} module={m}/>}
    <GuidedProjectPlan moduleId={m.id}/><section className="panel"><h3 className="text-xl font-semibold">Checkpoint and project criteria</h3>{m.checks.map((c, i) => <div key={i} className="mt-4 rounded-lg border p-3"><p>{i + 1}. {c.prompt}</p><ol className="mt-2 list-[upper-alpha] pl-6">{c.options.map(x => <li key={x}>{x}</li>)}</ol><details><summary>Inspect answer and explanation</summary><p>{c.options[c.correct]} · {c.explanation}</p></details></div>)}<h4 className="mt-6 font-semibold">{m.project.title}</h4><p className="mt-3">{m.project.brief}</p><ul className="mt-3 list-disc pl-6">{m.project.rubric.map(x => <li key={x}>{x}</li>)}</ul></section>
    <MediaPreview records={detail.media}/><LearnerMode href={'/paths/' + m.skillId + '/' + m.id}/>
  </>;
}
function LearnerMode({ href }: { href: string }) {
  return <section className="panel"><p>Leaving Owner Preview returns to normal learning locks and saved account activity.</p><a className="mt-3 inline-block text-primary underline" href={href}>Open Learner Mode · activity may change your own progress</a></section>;
}
function MediaPreview({ records }: { records: PreviewMedia }) {
  return <section className="panel"><h2 className="text-xl font-semibold">Instructional media</h2>{!records.length && <p className="mt-3">No published video or production brief is attached to this selection. Written teaching and practice remain available.</p>}{records.map(v => isPublishedVideo(v) ? <Suspense key={v.id} fallback={<p role="status">Preparing video player…</p>}><LessonVideo video={v}/></Suspense> : <article className="mt-4 rounded-lg border p-4" key={v.id}><p className="eyebrow">{v.status === 'planned' ? 'PRODUCTION BRIEF · NOT A VIDEO' : 'UNAVAILABLE · INVALID MEDIA METADATA'}</p><h3 className="mt-2 font-semibold">{v.title}</h3>{v.status === 'planned' && <><p className="mt-2">{v.brief}</p><p className="mt-2 text-sm">Target {v.targetMinutes} minutes; no published recording, captions or transcript.</p></>}</article>)}</section>;
}
function OwnerWorkshopWorkspace({ module }: { module: PublicPathModule }) {
  const [workspace, setWorkspace] = useState(module.starter), [version, setVersion] = useState(0);
  return <section className="panel"><h3 className="text-xl font-semibold">Local practice · no progress writes</h3><Suspense fallback={<p role="status">Preparing workspace…</p>}>{module.skillId === 'web' ? <WebPlayground key={version} draft={workspace} onChange={setWorkspace} challenge={module.webChallenge}/> : module.designCase && <DesignWorkspace key={version} draft={workspace} onChange={setWorkspace} caseFile={module.designCase}/>}</Suspense><Button className="mt-4" variant="outline" onClick={() => { setWorkspace(module.starter); setVersion(n => n + 1); }}>Reset local workspace</Button></section>;
}
