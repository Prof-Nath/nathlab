"use client";
import {useEffect,useState} from "react";
import content from "./enrichment.json";
import {Button} from "@/components/ui/button";

export function DeepLesson({index,onPracticePassed}:{index:number;onPracticePassed:()=>void}){
 const lesson=content[index];
 const [answers,setAnswers]=useState<string[]>(["",""]);
 const [passed,setPassed]=useState<number[]>([]);
 const [messages,setMessages]=useState<Record<number,string>>({});
 const [storageError,setStorageError]=useState(false);
 useEffect(()=>{
  try{const raw=JSON.parse(localStorage.getItem("nathlab-practice-"+index)||"[]");const valid=Array.isArray(raw)?raw.filter((x:unknown)=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<lesson.checks.length):[];setPassed(valid);if(new Set(valid).size===lesson.checks.length)onPracticePassed()}catch{}
 },[index]);
 function check(i:number){
  const normalize=(s:string)=>s.replace(/\r/g,"").split("\n").map(x=>x.trim()).join("\n").trim();
  if(normalize(answers[i]||"")===normalize(lesson.checks[i].answer)){
   const next=[...new Set([...passed,i])];setPassed(next);setMessages({...messages,[i]:"Correct. "+lesson.checks[i].why});
   try{localStorage.setItem("nathlab-practice-"+index,JSON.stringify(next))}catch{setStorageError(true)}
   if(next.length===lesson.checks.length)onPracticePassed();
  }else setMessages({...messages,[i]:"Not yet. "+lesson.checks[i].hint+" Match the output's capitalisation and line order."});
 }
 return <div className="deep-content">
  <section className="lesson">{lesson.sections.map(s=><div key={s.title}><h2>{s.title}</h2>{s.paragraphs.map(p=><p key={p}>{p}</p>)}</div>)}</section>
  <section className="lesson"><h2>Worked examples, step by step</h2><p>Predict the output first. Then run the example in your own Python file and compare.</p>{lesson.examples.map(e=><div key={e.title} className="example-block"><h3>{e.title}</h3><pre><code>{e.code}</code></pre><p className="output-label">Expected output</p><pre className="expected-output">{e.output}</pre><ol>{e.walk.map(w=><li key={w}>{w}</li>)}</ol></div>)}</section>
  <section className="lesson"><h2>Common mistakes and how to catch them</h2><ul>{lesson.mistakes.map(m=><li key={m}>{m}</li>)}</ul></section>
  <section className="lesson practice-section"><p className="eyebrow">PRACTISE WITH SUPPORT</p><h2>Guided classwork</h2><p>{lesson.guided.task}</p><p>Work in your editor. Try first, reveal one hint at a time, and only compare with the worked solution after you have made an attempt.</p>{lesson.guided.hints.map((h,i)=><details key={h}><summary>Hint {i+1}</summary><p>{h}</p></details>)}<details><summary>Compare with the worked solution</summary><pre><code>{lesson.guided.solution}</code></pre><p className="output-label">Expected result</p>{"inputs" in lesson.guided&&lesson.guided.inputs&&<p>Example input: {lesson.guided.inputs.join(", ")}. The output below excludes the characters and newline echoed by your terminal when you type.</p>}<pre>{lesson.guided.output}</pre><p>Explain each line, then close this solution and reproduce the approach from memory.</p></details></section>
  <section className="lesson practice-section"><p className="eyebrow">WORK INDEPENDENTLY</p><h2>Your assignment</h2><p>{lesson.assignment}</p><h3>Review your work</h3><ul>{lesson.rubric.map(r=><li key={r}>{r}</li>)}</ul><p className="assessment-note">Use the coding drill below for automated feedback on its specific task. Complete this separate assignment in your own editor and review it using the rubric.</p></section>
  <section className="lesson practice-section"><p className="eyebrow">CHECK YOUR REASONING</p><h2>Output and debugging practice</h2><p>Pass both checks, the coding drill and the knowledge question below to unlock the next lesson. Checks compare your written answer with the expected result; they do not run Python code.</p>{lesson.checks.map((q,i)=><div key={q.prompt} className="example-block"><label htmlFor={"practice-"+i}><b>{i+1}. {q.prompt}</b></label>{"code" in q&&q.code&&<pre><code>{q.code}</code></pre>}<textarea id={"practice-"+i} rows={3} value={answers[i]||""} placeholder="Type your answer; use a new line for each output line." onChange={e=>setAnswers(a=>a.map((v,j)=>j===i?e.target.value:v))} className="mt-3 w-full rounded-xl border border-white/15 bg-black/20 p-3 font-mono text-base" aria-describedby={"practice-result-"+i}/><Button className="mt-2" onClick={()=>check(i)} disabled={!answers[i]?.trim()}>Check reasoning</Button><p id={"practice-result-"+i} role="status" className="text-sm">{messages[i]||(passed.includes(i)?"Previously passed on this device.":"")}</p></div>)}{storageError&&<p role="alert">Your checks passed, but this browser could not save them. Keep this page open; progress may be lost after refreshing.</p>}</section>
  <section className="lesson"><h2>Recall before moving on</h2><p>Close the examples. Explain the key idea in your own words, write a small example from a blank file, and change one input to predict how the result changes. If you cannot do that yet, revisit the worked example and repeat the classwork.</p><h3>Further reading from Python's documentation</h3><ul>{lesson.sources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul><p className="text-sm">Written for Python 3. Content reviewed 26 September 2026. The practice duration includes coding and debugging, not just reading.</p></section>
 </div>
}
