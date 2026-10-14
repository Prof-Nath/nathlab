"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { previewDocument } from "@/lib/paths/preview";
import { joinWebSource, obviousBlockingLoop, splitWebSource, type WebChallenge } from "@/lib/paths/web-challenge";
export function WebPlayground({draft,onChange,challenge}:{draft:string;onChange:(value:string)=>void;challenge?:WebChallenge}) {
  const editorId = useId(), limitId = useId();
  const [tab,setTab]=useState<"html"|"css"|"javascript"|"document">("html"),[viewport,setViewport]=useState(360),
    [run,setRun]=useState<{source:string;session:string;width:number}|null>(null),[messages,setMessages]=useState<string[]>([]),
    [results,setResults]=useState<{label:string;passed:boolean}[]>([]),[ready,setReady]=useState(false);
  const frame=useRef<HTMLIFrameElement>(null), parts=splitWebSource(draft);
  useEffect(()=>{
    if(!run)return;
    let responded=false;
    const receive=(event:MessageEvent)=>{
      const data=event.data;
      if(event.source!==frame.current?.contentWindow||event.origin!=="null"||data?.channel!=="nath-workshop-preview"||data.session!==run.session)return;
      if(data.kind==="ready"){responded=true;setReady(true)}
      if((data.kind==="error"||data.kind==="log")&&typeof data.payload==="string")setMessages(previous=>[...previous.slice(-19),data.payload.slice(0,300)]);
      if(data.kind==="checks"&&Array.isArray(data.payload)&&data.payload.length===(challenge?.checks.length??0)){
        setResults(data.payload.map((item:{passed?:unknown},index:number)=>({label:challenge!.checks[index].label,passed:item?.passed===true})));
      }
    };
    window.addEventListener("message",receive);
    const timer=setTimeout(()=>{if(!responded)setMessages(previous=>previous.length?previous:["If the preview is unresponsive, Stop it and inspect loops or event handlers."])},5000);
    return()=>{window.removeEventListener("message",receive);clearTimeout(timer)};
  },[run,challenge]);
  function execute(){
    setMessages([]);setResults([]);setReady(false);
    if(obviousBlockingLoop(draft)){setRun(null);setMessages(["An unconditional loop was detected. Add a bounded stopping condition before Run."]);return}
    setRun({source:draft,session:crypto.randomUUID(),width:viewport});
  }
  const changed=run?.source!==draft||run?.width!==viewport;
  return <div className="mt-5 space-y-4">
    {challenge&&<div className="rounded-xl border p-4"><h3 className="font-semibold">{challenge.title}</h3><p className="mt-2 whitespace-pre-line leading-7">{challenge.instructions}</p><ul className="mt-3 list-disc pl-6">{challenge.checks.map(c=><li key={c.label}>{c.label}</li>)}</ul><p className="mt-3 text-sm text-muted-foreground">Run executes the public checks. Review the changed preview after these tests interact with it. Local checks guide practice; project quality requires owner review.</p></div>}
    <div role="group" aria-label="Code language" className="flex flex-wrap gap-2">{(["html","css","javascript","document"] as const).map(key=><Button key={key} variant={tab===key?"default":"outline"} aria-pressed={tab===key} onClick={()=>setTab(key)}>{key==="document"?"Full source":key.toUpperCase()}</Button>)}</div>
    <label className="block font-medium" htmlFor={editorId}>{tab==="document"?"Full HTML document":`${tab.toUpperCase()} editor`}</label>
    <textarea id={editorId} className="min-h-72 w-full rounded-xl border bg-background p-4 font-mono text-base" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={tab==="document"?draft:parts[tab]} maxLength={16000} onChange={event=>{const value=tab==="document"?event.target.value:joinWebSource({...parts,[tab]:event.target.value});if(value.length<=16000)onChange(value)}} aria-describedby={limitId} />
    <p id={limitId} className="text-sm text-muted-foreground">{draft.length}/16,000 characters. Use Full source when script placement matters. Separate editors combine inline CSS and JavaScript after the HTML. External resources and persistent browser storage are unavailable in this isolated preview.</p>
    <div className="flex flex-wrap gap-3"><Button onClick={execute}>Run / refresh</Button><Button variant="outline" disabled={!run} onClick={()=>{setRun(null);setReady(false);setResults([])}}>Stop preview</Button><label className="flex items-center gap-2">Preview viewport<select className="rounded-lg border bg-background p-2" value={viewport} onChange={e=>setViewport(Number(e.target.value))}><option value={360}>Mobile · 360px</option><option value={768}>Tablet · 768px</option><option value={1024}>Desktop · 1024px</option></select></label></div>
    <div tabIndex={0} role="region" aria-label="Scrollable web preview" className="max-w-full overflow-x-auto rounded-xl border bg-slate-100 p-2">{run?<iframe key={run.session} ref={frame} title="Isolated workshop preview" sandbox="allow-scripts" referrerPolicy="no-referrer" className="h-96 border bg-white" style={{width:viewport,maxWidth:"none"}} srcDoc={previewDocument(run.source,run.session,challenge?.checks)}/>:<p className="p-4 text-slate-800">Choose Run to execute your code.</p>}</div>
    <div aria-live="polite" className="space-y-2"><p>{run?(changed?"Code or viewport changed. Run again to test this draft and width.":ready?"Preview ready. Check all three viewport sizes and keyboard behavior.":"Starting preview…"):"Preview stopped."}</p>{messages.map((message,i)=><p className="rounded-lg border p-3 font-mono text-sm" key={i}>{message}</p>)}{results.length>0&&!changed&&<ul className="space-y-2">{results.map(r=><li key={r.label} className="rounded-lg border p-3">{r.passed?"Pass":"Needs work"}: {r.label}</li>)}</ul>}</div>
  </div>;
}
