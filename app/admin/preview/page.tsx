"use client";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import type { CodingDrill } from "@/lib/learning/curriculum";
import { Drill } from "@/app/learn/drill";
import { previewDocument } from "@/lib/paths/preview";
import { arena } from "@/lib/learning/arena";
import { AILab } from "@/app/paths/ai-lab";

type Entry = { id:string; title:string; stage:string; lessonCount:number; assessmentCount:number; challengeCount:number; projectCount:number; checkpointCount:number };
type Track = { id:string; name:string; moduleCount:number; modules:Entry[] };
type Lesson = { id:string; lesson:{title:string; objectives:string[]; explanation?:string; question?:string; options?:string[]}; content:{sections:{title:string;paragraphs:string[]}[];examples:{title:string;code:string;output:string;walk:string[]}[];guided:{task:string;hints:string[];solution:string};assignment:string;checks:{prompt:string;code?:string;answer:string;hint:string;why:string}[]};drill:CodingDrill };
type Selection = {mode:string;skill:string;module:any;lesson?:Lesson;assessment?:any;milestone?:any};
export default function OwnerPreview() {
  const [tracks,setTracks]=useState<Track[]>([]), [detail,setDetail]=useState<Selection|null>(null),
    [skill,setSkill]=useState("python"),[moduleId,setModuleId]=useState(""),[lessonId,setLessonId]=useState(""),
    [error,setError]=useState(""),[loading,setLoading]=useState(true),[arenaId,setArenaId]=useState(arena[0].id);
  useEffect(()=>{fetch("/api/v1/owner/preview",{cache:"no-store"}).then(async r=>{
    const v=await r.json() as any; if(!r.ok)throw Error(v.error||"Preview unavailable");setTracks(v.tracks);
  }).catch(e=>setError(e instanceof Error?e.message:"Preview unavailable")).finally(()=>setLoading(false));},[]);
  useEffect(()=>{
    if(!tracks.length)return;
    const current=tracks.find(t=>t.id===skill),selected=current?.modules.find(m=>m.id===moduleId)||current?.modules[0];
    if(!selected)return;
    if(moduleId!==selected.id){setModuleId(selected.id);setLessonId("");return;}
    const p=new URLSearchParams({skill,module:moduleId});if(lessonId)p.set("lesson",lessonId);
    let active=true;setDetail(null);setError("");
    fetch("/api/v1/owner/preview?"+p,{cache:"no-store"}).then(async r=>{
      const v=await r.json() as any;if(!r.ok)throw Error(v.error||"Could not inspect this module");if(active)setDetail(v);
    }).catch(e=>{if(active)setError(e instanceof Error?e.message:"Could not inspect this module");});
    return()=>{active=false};
  },[tracks,skill,moduleId,lessonId]);
  const track=tracks.find(t=>t.id===skill), python=skill==="python";
  const lesson=detail?.lesson;
  return <PageFrame>
    <a href="/admin" className="text-primary underline">Back to owner dashboard</a>
    <header className="panel mt-5 border border-cyan-300/40">
      <p className="eyebrow">OWNER PREVIEW · READ ONLY</p>
      <h1 className="mt-2 text-3xl font-bold">Inspect the learning experience</h1>
      <p className="mt-3 leading-7">Every module opens here without prerequisites. Practice in this view stays on this device. It does not save progress, award XP, affect streaks, submit projects or grant certificates.</p>
      <a className="mt-4 inline-block text-primary underline" href={python?"/learn":"/paths/"+skill}>Switch to Learner / Test Mode with your own account</a>
      <p className="mt-2 text-sm text-muted-foreground">Learner / Test Mode uses the normal locks, checkpoints, project gates and XP rules. Your test activity is recorded on your account.</p>
    </header>
    {loading&&<p role="status" className="panel mt-5">Loading curriculum inspection…</p>}
    {error&&<p role="alert" className="panel mt-5 text-orange-300">{error}</p>}
    {!!tracks.length&&<>
    <details className="panel mt-5"><summary className="cursor-pointer font-semibold">Inspect Python Arena · 4 cumulative challenges</summary><p className="mt-3">These local code tests do not save a pass or unlock a learner module.</p><div className="mt-4 flex flex-wrap gap-2">{arena.map(a=><Button variant={arenaId===a.id?"default":"outline"} key={a.id} onClick={()=>setArenaId(a.id)}>{a.title}</Button>)}</div><div className="mt-4"><Drill key={arenaId} index={0} customDrill={arena.find(a=>a.id===arenaId)!.drill} onDirty={()=>{}} onPassed={()=>{}} /></div></details>
    <div className="mt-6 grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="panel lg:sticky lg:top-24 lg:max-h-[80vh] lg:overflow-y-auto">
        <label className="block font-semibold" htmlFor="track-preview">Track</label>
        <select id="track-preview" className="mt-2 w-full rounded-lg border bg-background p-3" value={skill} onChange={e=>{setSkill(e.target.value);setModuleId("");setLessonId("")}}>
          {tracks.map(t=><option key={t.id} value={t.id}>{t.name} · {t.moduleCount} modules</option>)}
        </select>
        <p className="mt-4 text-sm">Stages and modules</p>
        <div className="mt-2 space-y-2">{track?.modules.map(m=><button type="button" key={m.id} onClick={()=>{setModuleId(m.id);setLessonId("")}} aria-current={moduleId===m.id?"page":undefined} className={"w-full rounded-lg border p-3 text-left text-sm "+(moduleId===m.id?"border-cyan-300 bg-cyan-300/10":"border-foreground/15")}>
          <span className="block font-semibold">{m.title}</span><span className="block text-muted-foreground">{m.stage} · {m.lessonCount} lessons · {m.checkpointCount} checks · {m.challengeCount} labs</span>
        </button>)}</div>
      </aside>
      <main className="space-y-5">{detail&&<>
        <section className="panel"><p className="eyebrow">INSPECTION · {track?.name}</p><h2 className="mt-3 text-2xl font-bold">{detail.module.title}</h2>
          <p className="mt-3 leading-7">{python?detail.module.summary:detail.module.outcome}</p>
          {python&&<div className="mt-4 flex flex-wrap gap-2">{detail.module.lessons.map((l:any)=><button type="button" className={"rounded-lg border px-3 py-2 "+(lesson?.id===l.id?"border-cyan-300":"border-foreground/15")} key={l.id} onClick={()=>setLessonId(l.id)}>{l.title}</button>)}</div>}
        </section>
        {python&&lesson? <>
          <section className="panel"><p className="eyebrow">LESSON</p><h3 className="mt-2 text-xl font-semibold">{lesson.lesson.title}</h3><ul className="mt-3 list-disc pl-6">{lesson.lesson.objectives?.map(x=><li key={x}>{x}</li>)}</ul>
            {lesson.content.sections.map(s=><div className="mt-5" key={s.title}><h4 className="font-semibold">{s.title}</h4>{s.paragraphs.map((p,i)=><p className="mt-2 leading-7" key={i}>{p}</p>)}</div>)}
          </section>
          {lesson.content.examples.map(e=><section className="panel" key={e.title}><h3 className="font-semibold">{e.title}</h3><pre className="mt-3 overflow-auto rounded-lg bg-[var(--code-bg)] p-3">{e.code}</pre><pre className="mt-3 whitespace-pre-wrap">Output: {e.output}</pre><ol className="mt-3 list-decimal pl-6">{e.walk.map(x=><li key={x}>{x}</li>)}</ol></section>)}
          <section className="panel"><h3 className="font-semibold">Guided and independent practice</h3><p className="mt-3">{lesson.content.guided.task}</p><p className="mt-3">{lesson.content.assignment}</p><details className="mt-3"><summary>Inspect teaching solution</summary><pre className="whitespace-pre-wrap">{lesson.content.guided.solution}</pre></details></section>
          <section className="panel"><h3 className="font-semibold">Reasoning and checkpoint checks</h3>{lesson.content.checks.map((c,i)=><div key={i} className="mt-4 rounded-lg border p-3"><p>{i+1}. {c.prompt}</p>{c.code&&<pre className="overflow-auto">{c.code}</pre>}<details><summary>Inspect answer and feedback</summary><p>{c.answer} · {c.why}</p></details></div>)}</section>
          <Drill key={lesson.id} index={0} customDrill={lesson.drill} onDirty={()=>{}} onPassed={()=>{}} />
          <section className="panel"><h3 className="font-semibold">Project and assessment</h3><p className="mt-2">{detail.module.project.title}</p><ul className="mt-2 list-disc pl-6">{detail.module.project.rubric.map((x:string)=><li key={x}>{x}</li>)}</ul>
            {detail.assessment&&<details className="mt-4"><summary>Inspect module assessment</summary><pre className="mt-3 overflow-auto whitespace-pre-wrap text-sm">{JSON.stringify(detail.assessment,null,2)}</pre></details>}
            {detail.milestone&&<details className="mt-4"><summary>Inspect cumulative milestone</summary><p className="mt-3">{detail.milestone.brief}</p><ul className="list-disc pl-6">{detail.milestone.rubric.map((x:string)=><li key={x}>{x}</li>)}</ul></details>}
          </section>
        </> : !python&&<>
          {detail.module.sections.map((s:any)=><section className="panel" key={s.title}><h3 className="text-xl font-semibold">{s.title}</h3><p className="mt-3 whitespace-pre-line leading-7">{s.text}</p></section>)}
          <section className="panel"><h3 className="text-xl font-semibold">Demonstration</h3><pre className="mt-3 overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--code-bg)] p-4 text-sm">{detail.module.demonstration}</pre><ol className="mt-4 list-decimal pl-6">{detail.module.walkthrough.map((x:string)=><li key={x}>{x}</li>)}</ol></section>
          <section className="panel"><h3 className="text-xl font-semibold">Guided and independent practice</h3><ol className="mt-3 list-decimal pl-6">{detail.module.guided.map((x:string)=><li key={x}>{x}</li>)}</ol><p className="mt-3">{detail.module.independent}</p><p className="mt-3">Investigate: {detail.module.debugging.prompt}</p><details><summary>Inspect reasoning</summary>{detail.module.debugging.explanation}</details></section>
          {detail.module.lab&&<section className="panel"><h3 className="text-xl font-semibold">{detail.module.lab.title}</h3><p className="mt-3">{detail.module.lab.scope}</p><pre className="mt-3 whitespace-pre-wrap">{detail.module.lab.data}</pre><ol className="mt-3 list-decimal pl-6">{detail.module.lab.tasks.map((x:string)=><li key={x}>{x}</li>)}</ol>{detail.module.lab.simulation&&<AILab key={detail.module.id} simulation={detail.module.lab.simulation}/>}</section>}
          {detail.module.pythonDrill&&<Drill key={detail.module.id} index={0} customDrill={detail.module.pythonDrill} previewLabel="Optional Python practice · no progress writes" onDirty={()=>{}} onPassed={()=>{}} />}
          {skill==="web"&&<OwnerHtmlPreview key={detail.module.id} starter={detail.module.starter} />}
          <section className="panel"><h3 className="text-xl font-semibold">Checkpoint and project criteria</h3>{detail.module.checks.map((c:any,i:number)=><div key={i} className="mt-4 rounded-lg border p-3"><p>{i+1}. {c.prompt}</p><ol className="mt-2 list-[upper-alpha] pl-6">{c.options.map((x:string)=><li key={x}>{x}</li>)}</ol><details><summary>Inspect answer and explanation</summary><p>{c.options[c.correct]} · {c.explanation}</p></details></div>)}<h4 className="mt-6 font-semibold">{detail.module.project.title}</h4><p>{detail.module.project.brief}</p><ul className="mt-3 list-disc pl-6">{detail.module.project.rubric.map((x:string)=><li key={x}>{x}</li>)}</ul></section>
        </>}
      </>}</main>
    </div></>}
  </PageFrame>;
}
function OwnerHtmlPreview({starter}:{starter:string}){
  const [workspace,setWorkspace]=useState(starter),[rendered,setRendered]=useState<string|null>(null);
  return <section className="panel"><h3 className="text-xl font-semibold">Local HTML preview</h3><textarea className="mt-3 min-h-44 w-full rounded-lg border bg-background p-3 font-mono" value={workspace} onChange={e=>setWorkspace(e.target.value)}/><div className="mt-3 flex gap-2"><Button onClick={()=>setRendered(workspace)}>Run</Button><Button variant="outline" onClick={()=>{setWorkspace(starter);setRendered(null)}}>Reset</Button></div><iframe title="Owner local HTML preview" sandbox="allow-scripts" className="mt-3 min-h-48 w-full rounded-lg border bg-white" srcDoc={previewDocument(rendered??"<p>Choose Run to preview this local workspace.</p>")}/></section>;
}
