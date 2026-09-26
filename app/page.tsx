"use client";
import {useEffect,useState} from "react";
import {SiteHeader,Greeting} from "./site-shell";
import {ProfileForm} from "./profile/profile-form";
import {brand} from "@/lib/site-config";
import {Braces,Check,Clock3,Code2,Flame,LayoutDashboard,LockKeyhole,Palette,Play,ShieldCheck,Sparkles,TerminalSquare,Trophy,UserRound} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {Tabs,TabsContent,TabsList,TabsTrigger} from "@/components/ui/tabs";

declare global { interface Document { modelContext?: { registerTool: (tool: unknown, options?: {signal?: AbortSignal}) => void | Promise<void> } } }

const tracks=[
 {name:"Python Foundations",icon:Braces,color:"cyan",detail:"1 module · 6 learning units",progress:0},
 {name:"Cybersecurity",icon:ShieldCheck,color:"violet",detail:"Coming soon",progress:0},
 {name:"Web Development",icon:Code2,color:"amber",detail:"Coming soon",progress:0},
 {name:"UI/UX Design",icon:Palette,color:"pink",detail:"Coming soon",progress:0},
];
const lessons=["Variables and values","Core data types","Input, output and conversion","Operators and comparisons","Conditions and decisions","Module project"];

export default function Home(){
 const[passed,setPassed]=useState(false),[answer,setAnswer]=useState(""),[feedback,setFeedback]=useState(""),[chat,setChat]=useState(false);
 const[completed,setCompleted]=useState<number[]>([]);
 const progress=Math.round(completed.length/lessons.length*100);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem("nathlab-module1")||"[]");if(Array.isArray(raw))setCompleted([...new Set(raw.filter(x=>Number.isInteger(x)&&x>=0&&x<6))]);setPassed(localStorage.getItem("nathlab-pass")==="true")}catch{}},[]);
 useEffect(()=>{const context=document.modelContext;if(!context?.registerTool)return;const lifecycle=new AbortController();void Promise.resolve(context.registerTool({name:"complete_python_quick_check",title:"Complete Python quick check",description:"Submit an answer to NathLab's visible Python conditions exercise for optional practice.",inputSchema:{type:"object",properties:{answer:{type:"string"}},required:["answer"],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input:unknown){const value=(input as {answer?:string}).answer;if(typeof value!=="string")throw new Error("answer must be a string");setAnswer(value);if(value.trim()!=="18"){setFeedback("Not quite. Which value makes age >= 18 return True?");return{correct:false,practicePassed:false}}setPassed(true);try{localStorage.setItem("nathlab-pass","true")}catch{};setFeedback("Correct. Optional practice complete.");return{correct:true,practicePassed:true}}},{signal:lifecycle.signal})).catch(()=>{});return()=>lifecycle.abort()},[]);
 function check(){if(answer.trim()==="18"){setPassed(true);try{localStorage.setItem("nathlab-pass","true")}catch{};setFeedback("Correct. Optional practice complete.");}else setFeedback("Not quite. Which value makes age >= 18 return True?");}
 return <main className="min-h-screen bg-[#07101f] text-slate-100">
  <SiteHeader/>
  <div id="home" className="mx-auto max-w-[1440px] px-4 pb-24 pt-8 sm:px-7 lg:pt-12">
   <ProfileForm welcome/>
   <section className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
    <div className="relative overflow-hidden rounded-[28px] border border-cyan-300/15 bg-[radial-gradient(circle_at_85%_20%,rgba(34,211,238,.15),transparent_35%),linear-gradient(135deg,#101f37,#0b1628)] p-6 sm:p-9">
     <Badge className="mb-5 bg-cyan-300/10 text-cyan-200">YOUR LEARNING PATH</Badge><p className="mb-2 text-sm text-slate-400"><Greeting/></p>
     <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Build the skill.<br/><span className="text-cyan-300">Prove it with projects.</span></h1>
     <p className="mt-5 max-w-xl leading-7 text-slate-400">Build your Python foundation with explained examples, guided classwork and independent coding assignments.</p>
     <Button asChild className="mt-7 h-11 rounded-xl bg-cyan-300 px-5 font-semibold text-[#06101d] hover:bg-cyan-200"><a href="/learn"><Play className="fill-current"/>Continue Python</a></Button>
    </div>
    <div className="grid grid-cols-2 gap-4"><Stat icon={Check} value={`${completed.length}/6`} label="Checkpoints passed" color="text-emerald-300"/><Stat icon={Braces} value="1" label="Published module" color="text-cyan-300"/><Stat icon={Code2} value="6" label="Coding drills" color="text-yellow-300"/><Stat icon={Trophy} value="1" label="Module project brief" color="text-violet-300"/></div>
   </section>
   <section className="panel mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="eyebrow">NEW TO TECH?</p><h2 className="mt-2 text-xl font-semibold">Start with what it means.</h2><p className="mt-2 text-slate-300">Programming, cybersecurity, web development and UI/UX, explained through everyday examples.</p></div><Button asChild><a href="/start">Explore introductions</a></Button></section>
   <section id="learn" className="mt-9 grid gap-5 lg:grid-cols-[1.12fr_.88fr]">
    <div className="panel"><div className="mb-5 flex justify-between"><div><p className="eyebrow">CONTINUE LEARNING</p><h2 className="mt-2 text-2xl font-bold">Python Foundations</h2></div><span className="text-sm text-cyan-300">{progress}%</span></div><Progress value={progress} className="mb-7 h-2 bg-white/8 [&>div]:bg-cyan-300"/>
     <div className="space-y-2">{lessons.map((title,i)=>{const done=completed.includes(i),open=i===0||completed.includes(i-1),current=open&&!done;return <div key={title} className={`flex items-center gap-4 rounded-2xl border p-4 ${current?"border-cyan-300/25 bg-cyan-300/8":open?"border-emerald-300/20 bg-emerald-300/5":"border-transparent bg-white/[.025]"}`}><span className={`grid h-10 w-10 place-items-center rounded-xl ${done?"bg-emerald-300/10 text-emerald-300":current?"bg-cyan-300 text-[#06101d]":open?"bg-emerald-300/10 text-emerald-300":"bg-white/5 text-slate-500"}`}>{done?<Check size={18}/>:current||open?<Play size={17}/>:<LockKeyhole size={16}/>}</span><div><h3 className="font-medium">{title}</h3><p className="mt-1 text-sm text-slate-500">{done?"Knowledge checkpoint passed":current?"Ready to study":open?"Unlocked · Ready to begin":"Pass the previous checkpoint to unlock"}</p></div></div>})}</div>
    </div>
    <div className="panel border-violet-300/15 bg-[linear-gradient(155deg,#14152b,#0c1728)]"><div className="flex justify-between"><Badge className="bg-violet-300/10 text-violet-200">QUICK CHECK</Badge><span className="text-sm text-slate-400">Optional practice</span></div><h2 className="mt-6 text-2xl font-bold">Conditions and decisions</h2><p className="mt-3 leading-7 text-slate-400">What is the smallest whole-number value of <code>age</code> that makes this expression return True?</p><pre className="mt-5 rounded-2xl border border-white/8 bg-[#050b14] p-5"><span className="text-violet-300">age</span> &gt;= <span className="text-cyan-300">18</span></pre>
     <label className="mt-5 block text-sm" htmlFor="answer">Your answer</label><div className="mt-2 flex gap-2"><input id="answer" value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&check()} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-violet-300/50" placeholder="Enter a number"/><Button onClick={check} className="h-auto rounded-xl bg-violet-400 text-[#0b0c19] hover:bg-violet-300">Check</Button></div>
     {feedback&&<p className={`mt-4 rounded-xl border p-3 text-sm ${passed?"border-emerald-300/20 bg-emerald-300/8 text-emerald-200":"border-orange-300/20 bg-orange-300/8 text-orange-200"}`}>{feedback}</p>}
    </div>
   </section>
   <p className="mt-5 text-sm leading-6 text-slate-400">Progress is saved in this browser. New checkpoints require written answers and a coding drill. Independent assignments and project documentation still need your own review. <a href="/learn" className="text-cyan-300 underline">Open Module 1</a>.</p>
   <section id="tracks" className="mt-12"><p className="eyebrow text-slate-500">EXPLORE</p><h2 className="mb-5 mt-2 text-2xl font-bold">Learning tracks</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tracks.map(t=><Track key={t.name}{...t} progress={t.name==="Python Foundations"?progress:0}/>)}</div></section>
   <section className="panel mt-12"><p className="eyebrow">YOUR LEARNING SPACE</p><h2 className="mt-2 text-2xl font-bold">Keep your next step close.</h2><div className="mt-6 grid gap-4 sm:grid-cols-3"><a href="/profile"><Feature title="Your profile" text="Choose your learner name and save your LinkedIn link."/></a><a href="/newsletter"><Feature title="Course updates" text="Choose whether to receive the newsletter."/></a><a href="/learn#coding-drill"><Feature title="Practical drills" text="Write Python, test it and improve your solution."/></a></div></section>
  </div>
  <button onClick={()=>setChat(!chat)} className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300 text-[#06101d] shadow-[0_10px_35px_rgba(34,211,238,.3)]" aria-label={"Open "+brand.assistant+" tutor preview"}><Sparkles/></button>
  {chat&&<div className="fixed bottom-24 right-5 z-40 w-[min(360px,calc(100vw-40px))] rounded-3xl border border-cyan-300/20 bg-[#0c1728] p-5 shadow-2xl"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300 text-[#06101d]"><Sparkles size={18}/></span><div><b>{brand.assistant}</b><p className="text-xs text-slate-500">Tutor preview</p></div></div><p className="mt-5 rounded-2xl bg-white/5 p-4 text-sm leading-6 text-slate-300">Hi, Dev. I’m Karmen, your planned learning assistant. I’m not connected yet. For now, use the explanations and expandable hints in each lesson.</p><input className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none" disabled placeholder="Tutor not connected yet"/></div>}
 </main>
}
function Stat({icon:Icon,value,label,color}:{icon:typeof Flame,value:string,label:string,color:string}){return <div className="panel p-5"><Icon className={color} size={20}/><p className="mt-5 text-2xl font-bold">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div>}
function Track({name,icon:Icon,color,detail,progress}:{name:string,icon:typeof Braces,color:string,detail:string,progress:number}){const c:Record<string,string>={cyan:"bg-cyan-300/10 text-cyan-300",violet:"bg-violet-300/10 text-violet-300",amber:"bg-amber-300/10 text-amber-300",pink:"bg-pink-300/10 text-pink-300"};return <article className="panel transition hover:-translate-y-1 hover:border-white/15"><span className={`grid h-11 w-11 place-items-center rounded-xl ${c[color]}`}><Icon size={21}/></span><h3 className="mt-6 text-lg font-semibold">{name}</h3><a href={name==="Python Foundations"?"/start#python":name==="Cybersecurity"?"/start#cybersecurity":name==="Web Development"?"/start#web":"/start#design"} className="mt-2 inline-block text-sm text-cyan-300 underline">Read the introduction</a><p className="mt-2 text-sm text-slate-500">{detail}</p>{name==="Python Foundations"?<><a href="/learn" className="mt-4 inline-block text-sm text-cyan-300 underline">Open lessons</a><Progress value={progress} className="mt-5 h-1.5 bg-white/8 [&>div]:bg-cyan-300"/><p className="mt-3 text-right text-xs text-slate-500">{progress}%</p></>:<Badge variant="outline" className="mt-5 border-white/10 text-slate-500">Coming soon</Badge>}</article>}
function Feature({title,text}:{title:string,text:string}){return <div className="rounded-2xl border border-white/8 bg-white/[.025] p-5"><LayoutDashboard className="text-cyan-300" size={20}/><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>}
