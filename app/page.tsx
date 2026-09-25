"use client";
import {useEffect,useState} from "react";
import {Braces,Check,Clock3,Code2,Flame,LayoutDashboard,LockKeyhole,Palette,Play,ShieldCheck,Sparkles,TerminalSquare,Trophy,UserRound} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {Tabs,TabsContent,TabsList,TabsTrigger} from "@/components/ui/tabs";

declare global { interface Document { modelContext?: { registerTool: (tool: unknown, options?: {signal?: AbortSignal}) => void | Promise<void> } } }

const tracks=[
 {name:"Python Foundations",icon:Braces,color:"cyan",detail:"8 modules · 42 lessons",progress:38},
 {name:"Cybersecurity",icon:ShieldCheck,color:"violet",detail:"10 modules · 58 lessons",progress:12},
 {name:"Web Development",icon:Code2,color:"amber",detail:"Coming soon",progress:0},
 {name:"UI/UX Design",icon:Palette,color:"pink",detail:"Coming soon",progress:0},
];
const lessons=["Variables and data types","Type conversion","Conditions and decisions","Classwork: Access checker"];

export default function Home(){
 const[passed,setPassed]=useState(false),[answer,setAnswer]=useState(""),[feedback,setFeedback]=useState(""),[chat,setChat]=useState(false);
 useEffect(()=>setPassed(localStorage.getItem("nathlab-pass")==="true"),[]);
 useEffect(()=>{const context=document.modelContext;if(!context?.registerTool)return;const lifecycle=new AbortController();void Promise.resolve(context.registerTool({name:"complete_python_quick_check",title:"Complete Python quick check",description:"Submit an answer to NathLab's visible Python conditions exercise and unlock the classwork when correct.",inputSchema:{type:"object",properties:{answer:{type:"string"}},required:["answer"],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input:unknown){const value=(input as {answer?:string}).answer;if(typeof value!=="string")throw new Error("answer must be a string");setAnswer(value);if(value.trim()!=="18"){setFeedback("Not quite. Which value makes age >= 18 return True?");return{correct:false,unlocked:false}}setPassed(true);localStorage.setItem("nathlab-pass","true");setFeedback("Correct. Classwork unlocked.");return{correct:true,unlocked:true}}},{signal:lifecycle.signal})).catch(()=>{});return()=>lifecycle.abort()},[]);
 function check(){if(answer.trim()==="18"){setPassed(true);localStorage.setItem("nathlab-pass","true");setFeedback("Correct. Classwork unlocked.");}else setFeedback("Not quite. Which value makes age >= 18 return True?");}
 return <main className="min-h-screen bg-[#07101f] text-slate-100">
  <header className="sticky top-0 z-30 border-b border-white/8 bg-[#07101f]/90 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-7">
   <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-300 text-[#07101f]"><TerminalSquare size={20}/></span><b className="text-lg">Nath<span className="text-cyan-300">Lab</span></b><Badge className="hidden bg-white/5 text-slate-400 sm:flex">BETA</Badge></div>
   <nav className="hidden gap-7 text-sm text-slate-400 md:flex"><a className="text-white" href="#home">Dashboard</a><a href="#learn">Learn</a><a href="#tracks">Tracks</a></nav>
   <button className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1.5 pr-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-blue-600 text-[#07101f]"><UserRound size={16}/></span><span className="hidden text-sm sm:inline">Prof Nath</span></button>
  </div></header>
  <div id="home" className="mx-auto max-w-[1440px] px-4 pb-24 pt-8 sm:px-7 lg:pt-12">
   <section className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
    <div className="relative overflow-hidden rounded-[28px] border border-cyan-300/15 bg-[radial-gradient(circle_at_85%_20%,rgba(34,211,238,.15),transparent_35%),linear-gradient(135deg,#101f37,#0b1628)] p-6 sm:p-9">
     <Badge className="mb-5 bg-cyan-300/10 text-cyan-200">YOUR LEARNING PATH</Badge><p className="mb-2 text-sm text-slate-400">Good evening, Prof Nath</p>
     <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Build the skill.<br/><span className="text-cyan-300">Prove it with projects.</span></h1>
     <p className="mt-5 max-w-xl leading-7 text-slate-400">Continue Python Foundations and unlock your next practical cybersecurity challenge.</p>
     <Button asChild className="mt-7 h-11 rounded-xl bg-cyan-300 px-5 font-semibold text-[#06101d] hover:bg-cyan-200"><a href="/learn"><Play className="fill-current"/>Start real lessons</a></Button>
    </div>
    <div className="grid grid-cols-2 gap-4"><Stat icon={Flame} value="7" label="Day streak" color="text-orange-300"/><Stat icon={Clock3} value="6.4h" label="Time learned" color="text-cyan-300"/><Stat icon={Trophy} value="420" label="XP earned" color="text-yellow-300"/><Stat icon={Check} value="12" label="Lessons done" color="text-emerald-300"/></div>
   </section>
   <section id="learn" className="mt-9 grid gap-5 lg:grid-cols-[1.12fr_.88fr]">
    <div className="panel"><div className="mb-5 flex justify-between"><div><p className="eyebrow">CONTINUE LEARNING</p><h2 className="mt-2 text-2xl font-bold">Python Foundations</h2></div><span className="text-sm text-cyan-300">{passed?46:38}%</span></div><Progress value={passed?46:38} className="mb-7 h-2 bg-white/8 [&>div]:bg-cyan-300"/>
     <div className="space-y-2">{lessons.map((title,i)=>{const open=passed&&i===3,done=i<2,current=i===2;return <div key={title} className={`flex items-center gap-4 rounded-2xl border p-4 ${current?"border-cyan-300/25 bg-cyan-300/8":open?"border-emerald-300/20 bg-emerald-300/5":"border-transparent bg-white/[.025]"}`}><span className={`grid h-10 w-10 place-items-center rounded-xl ${done?"bg-emerald-300/10 text-emerald-300":current?"bg-cyan-300 text-[#06101d]":open?"bg-emerald-300/10 text-emerald-300":"bg-white/5 text-slate-500"}`}>{done?<Check size={18}/>:current||open?<Play size={17}/>:<LockKeyhole size={16}/>}</span><div><h3 className="font-medium">{title}</h3><p className="mt-1 text-sm text-slate-500">{done?"Completed":current?"Current lesson":open?"Unlocked · Ready to begin":"Pass the lesson to unlock"}</p></div></div>})}</div>
    </div>
    <div className="panel border-violet-300/15 bg-[linear-gradient(155deg,#14152b,#0c1728)]"><div className="flex justify-between"><Badge className="bg-violet-300/10 text-violet-200">QUICK CHECK</Badge><span className="text-sm text-slate-500">10 XP</span></div><h2 className="mt-6 text-2xl font-bold">Conditions and decisions</h2><p className="mt-3 leading-7 text-slate-400">What is the smallest whole-number value of <code>age</code> that makes this expression return True?</p><pre className="mt-5 rounded-2xl border border-white/8 bg-[#050b14] p-5"><span className="text-violet-300">age</span> &gt;= <span className="text-cyan-300">18</span></pre>
     <label className="mt-5 block text-sm" htmlFor="answer">Your answer</label><div className="mt-2 flex gap-2"><input id="answer" value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&check()} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-violet-300/50" placeholder="Enter a number"/><Button onClick={check} className="h-auto rounded-xl bg-violet-400 text-[#0b0c19] hover:bg-violet-300">Check</Button></div>
     {feedback&&<p className={`mt-4 rounded-xl border p-3 text-sm ${passed?"border-emerald-300/20 bg-emerald-300/8 text-emerald-200":"border-orange-300/20 bg-orange-300/8 text-orange-200"}`}>{feedback}</p>}
    </div>
   </section>
   <section id="tracks" className="mt-12"><p className="eyebrow text-slate-500">EXPLORE</p><h2 className="mb-5 mt-2 text-2xl font-bold">Learning tracks</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tracks.map(t=><Track key={t.name}{...t}/>)}</div></section>
   <section className="panel mt-12"><Tabs defaultValue="learner"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="eyebrow">PLATFORM PREVIEW</p><h2 className="mt-2 text-2xl font-bold">Built for learning and managing</h2></div><TabsList className="bg-white/5"><TabsTrigger value="learner">Learner</TabsTrigger><TabsTrigger value="admin">Admin</TabsTrigger></TabsList></div><TabsContent value="learner" className="mt-6 grid gap-3 sm:grid-cols-3"><Feature title="Structured lessons" text="Learn in small steps with clear examples."/><Feature title="Required practice" text="Pass exercises before moving forward."/><Feature title="Real projects" text="Build proof of every skill."/></TabsContent><TabsContent value="admin" className="mt-6 grid gap-3 sm:grid-cols-3"><Feature title="Course control" text="Create tracks, modules and tests."/><Feature title="Learner insights" text="Monitor progress and submissions."/><Feature title="Access management" text="Manage free and paid accounts."/></TabsContent></Tabs></section>
  </div>
  <button onClick={()=>setChat(!chat)} className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300 text-[#06101d] shadow-[0_10px_35px_rgba(34,211,238,.3)]" aria-label="Open Nath AI"><Sparkles/></button>
  {chat&&<div className="fixed bottom-24 right-5 z-40 w-[min(360px,calc(100vw-40px))] rounded-3xl border border-cyan-300/20 bg-[#0c1728] p-5 shadow-2xl"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300 text-[#06101d]"><Sparkles size={18}/></span><div><b>Nath AI</b><p className="text-xs text-slate-500">Tutor preview</p></div></div><p className="mt-5 rounded-2xl bg-white/5 p-4 text-sm leading-6 text-slate-300">Ask for an explanation, a hint, or another practice question. Full AI tutoring arrives in the next release.</p><input className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none" placeholder="Ask a question..."/></div>}
 </main>
}
function Stat({icon:Icon,value,label,color}:{icon:typeof Flame,value:string,label:string,color:string}){return <div className="panel p-5"><Icon className={color} size={20}/><p className="mt-5 text-2xl font-bold">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div>}
function Track({name,icon:Icon,color,detail,progress}:{name:string,icon:typeof Braces,color:string,detail:string,progress:number}){const c:Record<string,string>={cyan:"bg-cyan-300/10 text-cyan-300",violet:"bg-violet-300/10 text-violet-300",amber:"bg-amber-300/10 text-amber-300",pink:"bg-pink-300/10 text-pink-300"};return <article className="panel transition hover:-translate-y-1 hover:border-white/15"><span className={`grid h-11 w-11 place-items-center rounded-xl ${c[color]}`}><Icon size={21}/></span><h3 className="mt-6 text-lg font-semibold">{name}</h3><p className="mt-2 text-sm text-slate-500">{detail}</p>{progress?<><Progress value={progress} className="mt-5 h-1.5 bg-white/8 [&>div]:bg-cyan-300"/><p className="mt-3 text-right text-xs text-slate-500">{progress}%</p></>:<Badge variant="outline" className="mt-5 border-white/10 text-slate-500">Coming soon</Badge>}</article>}
function Feature({title,text}:{title:string,text:string}){return <div className="rounded-2xl border border-white/8 bg-white/[.025] p-5"><LayoutDashboard className="text-cyan-300" size={20}/><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>}
