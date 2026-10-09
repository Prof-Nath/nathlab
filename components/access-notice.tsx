'use client';
import {useEffect,useState} from 'react';
type Info={access:{category:string;allowed:boolean|null;reason:string};mode:string};
export function AccessNotice({id}:{id:string}){
 const [info,setInfo]=useState<Info|null>(null);
 useEffect(()=>{let active=true;fetch('/api/v1/billing?content='+encodeURIComponent(id)).then(async r=>{if(r.ok){const d=await r.json() as Info;if(active)setInfo(d)}}).catch(()=>{});return()=>{active=false}},[id]);
 if(!info)return <p className="my-3 text-sm text-muted-foreground">Checking access… <a className="underline" href="/billing">Plans & access</a></p>;
 return <aside className="my-3 rounded-lg border p-3 text-sm" aria-label="Activity access">
 <strong>{info.access.category==='pro'?'Pro-classified activity':'Free activity'}</strong>.{' '}
 {info.mode==='open_beta'?'Available during open beta through the existing learning gates.':info.access.reason==='existing_learner'?'Your existing learner access is protected.':info.access.reason==='started_work'?'You can continue work already started.':info.access.allowed===false?'New protected work requires Pro. Your previous work remains saved.':info.access.allowed===null?'Sign in to check your access. Public previews remain readable.':'Your plan or owner policy permits this activity; progression requirements still apply.'}{' '}
 <a className="underline" href="/billing">View plans and available Free learning</a>
 </aside>;
}
