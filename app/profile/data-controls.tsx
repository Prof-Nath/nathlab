'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
export function DataControls(){
 const[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function download(){setBusy(true);setMessage('Preparing your private learning-data copy…');
  try{
   const r=await fetch('/api/v1/account/export',{method:'POST',credentials:'same-origin',signal:AbortSignal.timeout(30000)});
   if(!r.ok){const b=await r.json() as {error?:unknown};throw Error(typeof b?.error==='string'?b.error:'Could not prepare your download. Try again.');}
   const url=URL.createObjectURL(await r.blob()),link=document.createElement('a');link.href=url;link.download='learning-data.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   setMessage('Your download is ready. It includes saved code and private project/support records; keep the file private.');
  }catch(e){setMessage(e instanceof Error&&e.name!=='TimeoutError'?e.message:'The download timed out. Your saved work is unchanged; retry or contact Help.');}finally{setBusy(false);}
 }
 return <section className="panel mt-6" aria-labelledby="data-controls-title"><h2 id="data-controls-title" className="text-xl font-semibold">Your learning data</h2><p className="mt-3 leading-7 text-muted-foreground">Download a private copy of your saved account, learning, project and feedback records. This does not publish or remove your work.</p><Button className="mt-4 min-h-11" disabled={busy} onClick={()=>void download()}>{busy?'Preparing download…':'Download my learning data'}</Button><p className="mt-3 text-sm leading-6" role="status" aria-live="polite">{message}</p><p className="mt-4 leading-7 text-muted-foreground">For account deletion, a larger export or corrections, <a className="text-primary underline" href="/feedback">send a signed-in Help request</a>. An owner-managed deletion process is required; automatic account deletion is not available. Do not include passwords or verification codes.</p></section>;
}
