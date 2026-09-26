"use client";
import {createContext,useContext,useEffect,useState,useCallback} from "react";
import {usePathname} from "next/navigation";
import {Menu,TerminalSquare,UserRound,ArrowUpRight} from "lucide-react";
import {Sheet,SheetTrigger,SheetContent,SheetHeader,SheetTitle,SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {brand} from "@/lib/site-config";
import {activityTargets} from "@/lib/validation";
export type Account={signedIn:boolean;email?:string;isOwner?:boolean;subscribed?:boolean;profile?:{name:string;linkedin:string;analytics_consent:number}|null};
const Session=createContext<{account:Account|null;loading:boolean;error:string;refresh:()=>Promise<void>}>({account:null,loading:true,error:"",refresh:async()=>{}});
export function useAccount(){return useContext(Session)}
export function SiteProvider({children}:{children:React.ReactNode}){
 const [account,setAccount]=useState<Account|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const refresh=useCallback(async()=>{try{const r=await fetch("/api/account");const v=await r.json() as Account & {error?:string};if(!r.ok)throw new Error(v.error);setAccount(v);setError("")}catch{setError("Your account could not load. Please retry.");}finally{setLoading(false)}},[]);
 useEffect(()=>{void refresh()},[refresh]);
 return <Session.Provider value={{account,loading,error,refresh}}><Activity/>{children}</Session.Provider>
}
function Activity(){
 const {account}=useAccount(),path=usePathname();
 useEffect(()=>{
  if(account?.profile?.analytics_consent!==1)return;
  let visitorId:string;try{visitorId=sessionStorage.getItem("nathlab-visit")||crypto.randomUUID();sessionStorage.setItem("nathlab-visit",visitorId)}catch{return}
  const record=(kind:string,target:string)=>{if(!activityTargets.includes(target))return;void fetch("/api/activity",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:crypto.randomUUID(),visitorId,kind,target}),keepalive:true}).catch(()=>{})};
  if(activityTargets.includes(path))record("visit",path);
  const click=(event:MouseEvent)=>{const a=(event.target as Element)?.closest?.("a");if(!a)return;try{const url=new URL(a.href,location.href);if(url.origin===location.origin){const exact=url.pathname+url.hash;record("click",activityTargets.includes(exact)?exact:url.pathname)}}catch{}};
  document.addEventListener("click",click);return()=>document.removeEventListener("click",click);
 },[account?.profile?.analytics_consent,path]);
 return null;
}
export function Greeting(){const {account}=useAccount();return <>Hello, {account?.profile?.name||"Dev"}</>}
export function SiteHeader(){
 const {account}=useAccount(),[open,setOpen]=useState(false);
 const links=[["Dashboard","/"],["Explore skills","/explore"],["Start here","/start"],["Python lessons","/learn"],["Coding drills","/learn#coding-drill"],["Cybersecurity introduction","/start#cybersecurity"],["Web development introduction","/start#web"],["UI/UX introduction","/start#design"],["My profile","/profile"],["Newsletter","/newsletter"],["Privacy and data","/privacy"]];
 return <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07101f]/95 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-7">
  <div className="flex min-w-0 items-center gap-3"><Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Open site menu"><Menu/></Button></SheetTrigger><SheetContent side="left" className="w-[min(360px,90vw)] overflow-y-auto bg-[#0a1424]"><SheetHeader><SheetTitle>{brand.name}</SheetTitle><SheetDescription>Choose where to go next.</SheetDescription></SheetHeader><nav className="space-y-1 px-4 pb-6">{links.map(([name,url])=><a key={url} href={url} onClick={()=>setOpen(false)} className="flex items-center justify-between rounded-xl px-4 py-3 text-base text-slate-200 hover:bg-cyan-300/10">{name}<ArrowUpRight size={15}/></a>)}{account?.isOwner&&<a href="/admin" className="mt-4 block rounded-xl border border-cyan-300/25 p-4 text-cyan-200">Owner dashboard</a>}</nav></SheetContent></Sheet>
   <a href="/" className="flex items-center gap-2 font-bold"><TerminalSquare className="text-cyan-300"/><span>{brand.shortName}<span className="text-cyan-300">{brand.accentName}</span></span></a></div>
  <nav className="hidden gap-6 text-sm text-slate-300 md:flex"><a href="/explore">Explore skills</a><a href="/learn">Learn</a><a href="/newsletter">Newsletter</a></nav>
  <a href="/profile" className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2" aria-label="Open your profile"><UserRound size={19}/><span className="max-w-28 truncate text-sm">{account?.profile?.name||"My profile"}</span></a>
 </div></header>
}
export function PageFrame({children}:{children:React.ReactNode}){return <><SiteHeader/><main className="mx-auto max-w-6xl px-4 py-8 sm:px-7 sm:py-12">{children}</main></>}
