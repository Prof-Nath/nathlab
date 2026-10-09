"use client";
import {AccessNotice} from "@/components/access-notice";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Drill } from "@/app/learn/drill";
import { arena } from "@/lib/learning/arena";
import { clientAPI } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
type Row={id:string;after:number;ready:boolean;missing:string[];draft:string;revision:number;passedAt:string|null};
type State={signedIn:boolean;primaryPython:boolean;challenges:Row[]};
export default function PythonArena(){
  const [state,setState]=useState<State|null>(null),[selected,setSelected]=useState(arena[0].id),[error,setError]=useState(""),[loading,setLoading]=useState(true),[dirty,setDirty]=useState(false);
  async function reload(){setLoading(true);setError("");try{setState(await clientAPI<State>("/api/v1/arena"))}catch(e){setError(e instanceof Error?e.message:"Could not load Arena practice.")}finally{setLoading(false)}}
  useEffect(()=>{void reload()},[]);
  const challenge=arena.find(a=>a.id===selected)!,row=state?.challenges.find(c=>c.id===selected);
  async function save(action:"draft"|"check",code:string,revision:number,results?:unknown[]){
    const response=await clientAPI<State>("/api/v1/arena",{action,id:selected,code,revision,results});setState(response);
    return response.challenges.find(c=>c.id===selected)!.revision;
  }
  return <PageFrame>
    <a href="/practice" className="text-primary underline">← Practice</a>
    <header className="panel themed-hero mt-5"><p className="eyebrow">PYTHON ARENA · MIXED CONCEPTS</p><h1 className="mt-3 text-3xl font-bold">Solve a new problem with what you know.</h1><p className="mt-3 max-w-3xl leading-7">Eight independent problems combine earlier modules. Open each brief at any time; after completing its prerequisite lessons and assessments, you can run tests and save code on your account. Public local test examples guide practice; browser results are self-reported and do not award XP or certificates. New challenges require owner review for accepted portfolio evidence.</p></header>
    {loading&&<p role="status" className="panel mt-5">Loading Arena progress…</p>}
    {error&&<div className="panel mt-5" role="alert"><p>{error}</p><Button className="mt-3" onClick={()=>void reload()}>Retry</Button></div>}
    <div className="mt-6 grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <nav className="panel space-y-2" aria-label="Arena challenges">{arena.map(c=>{
        const progress=state?.challenges.find(p=>p.id===c.id);
        return <button type="button" key={c.id} onClick={()=>{if(!dirty||confirm("Leave this challenge? Download or save any code you need first.")){setSelected(c.id);setDirty(false)}}} aria-current={selected===c.id?"page":undefined} className={"w-full rounded-xl border p-3 text-left "+(selected===c.id?"border-cyan-300 bg-cyan-300/10":"border-foreground/15")}><span className="block font-semibold">{c.title}</span><span className="text-sm text-muted-foreground">After Module {c.after} · {progress?.passedAt?"Local practice recorded":progress?.ready?"Ready":"Preview"}</span></button>
      })}</nav>
      <main className="space-y-5"><section className="panel"><AccessNotice id={selected}/><p className="eyebrow">AFTER MODULE {challenge.after}</p><h2 className="mt-2 text-2xl font-bold">{challenge.title}</h2><p className="mt-3">Combine {challenge.concepts.join(", ").toLowerCase()}.</p><p className="mt-3">{challenge.drill.brief}</p><a className="mt-3 inline-block text-primary underline" href="/portfolio">My portfolio</a>{challenge.reviewRequired&&<p className="mt-3">Saving a local run does not mark this challenge verified. <a className="text-primary underline" href={"/projects?module="+challenge.id}>Prepare an explanation, tests and source for owner review</a>.</p>}<details className="mt-3"><summary className="cursor-pointer text-primary">Public sample inputs and expected outputs</summary><ul className="mt-3 space-y-3">{challenge.drill.cases.slice(0,3).map(c=><li className="rounded-lg border p-3" key={c.label}><strong>{c.label}</strong><pre className="mt-2 overflow-auto whitespace-pre-wrap">Arguments (JSON): {JSON.stringify(c.functionCheck?.args)}{"\n"}Expected Python result: {c.expected}</pre></li>)}</ul></details><p className="mt-3 text-sm">{challenge.drill.cases.length} cases include normal behavior, boundaries and counterexamples. Design your own extra case before checking.</p></section>
        {row?.ready?<Drill key={selected} index={0} customDrill={challenge.drill} initialDraft={row.draft||null} initialRevision={row.revision} initialPassed={!!row.passedAt} onDirty={setDirty} onSave={(code,revision)=>save("draft",code,revision)} onReport={(results,code,revision)=>save("check",code,revision,results)} onPassed={()=>void reload()}/>:<section className="panel"><h3 className="text-xl font-semibold">Prepare for this challenge</h3><p className="mt-3">{state&&!state.signedIn?"Sign in to save Arena work. ":state&&!state.primaryPython?"Choose Python as your primary path first. ":""}Finish the lessons and assessments in Modules 1–{challenge.after} to save a result. You can plan your solution from the brief now.</p>{row?.missing.length?<p className="mt-3 text-sm">Still needed: {row.missing.join(", ")}.</p>:null}<a className="mt-4 inline-block text-primary underline" href="/my-learning">Continue Python</a></section>}
      </main>
    </div>
  </PageFrame>
}
