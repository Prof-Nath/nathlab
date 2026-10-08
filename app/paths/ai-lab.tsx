"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { analyzeAISimulation } from "@/lib/paths/ai-lab";
import type { AISimulation } from "@/lib/paths/types";

export function AILab({ simulation }: { simulation:AISimulation }) {
  const [threshold,setThreshold]=useState(simulation.type==="classification"?simulation.defaultThreshold:.5);
  const [result,setResult]=useState<ReturnType<typeof analyzeAISimulation>|null>(null);
  const fmt=(value:number|null)=>value===null?"Undefined (zero denominator)":(value*100).toFixed(1)+"%";
  return <div className="mt-5 rounded-xl border border-cyan-300/30 p-4">
    <p className="eyebrow">LOCAL CALCULATION · SUPPLIED DATA</p>
    <h3 className="mt-2 text-lg font-semibold">Run the case-file analysis</h3>
    <p className="mt-2 text-sm leading-6">This runs deterministic arithmetic in your browser. It does not train or call an AI model, load Python libraries, or save a result. Explain the output in your own workspace.</p>
    {simulation.type==="classification"&&<label className="mt-4 block" htmlFor="ai-threshold">Positive score threshold: {threshold.toFixed(2)}<input id="ai-threshold" type="range" min="0.1" max="0.9" step="0.1" value={threshold} className="mt-2 block w-full" onChange={e=>{setThreshold(Number(e.target.value));setResult(null)}} /></label>}
    <Button className="mt-4" onClick={()=>setResult(analyzeAISimulation(simulation,threshold))}>Run analysis</Button>
    {result&&<div role="status" className="mt-4 rounded-lg bg-foreground/5 p-4">
      {result.type==="audit"?<p>Rows: {result.rows} · unique IDs: {result.unique} · duplicate IDs: {result.duplicates} · missing labels/values: {result.missing}.</p>
       :result.type==="regression"?<><p>Baseline MAE: {result.baselineMAE.toFixed(2)} · candidate MAE: {result.candidateMAE.toFixed(2)}.</p><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[360px] text-left text-sm"><thead><tr><th className="p-2">Row</th><th className="p-2">Actual</th><th className="p-2">Baseline error</th><th className="p-2">Candidate error</th></tr></thead><tbody>{result.rows.map((row,i)=><tr key={i}><td className="p-2">{i+1}</td><td className="p-2">{row.truth}</td><td className="p-2">{row.baselineError}</td><td className="p-2">{row.candidateError}</td></tr>)}</tbody></table></div></>
       :<><p>At threshold {result.threshold.toFixed(2)}: TP {result.counts.tp}, FP {result.counts.fp}, FN {result.counts.fn}, TN {result.counts.tn}.</p><p className="mt-2">Accuracy {fmt(result.accuracy)} · precision {fmt(result.precision)} · recall {fmt(result.recall)} · F1 {fmt(result.f1)}.</p></>}
      <p className="mt-3 text-sm">These figures describe only the supplied examples. They are not a deployment performance estimate.</p>
    </div>}
  </div>;
}
