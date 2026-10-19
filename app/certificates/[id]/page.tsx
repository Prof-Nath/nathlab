import {notFound} from 'next/navigation';
import {PageFrame} from '@/app/site-shell';
import {database,identity,owner} from '@/lib/server';
import {uuid} from '@/lib/feedback';
import {certificateValid} from '@/lib/evidence/server';
import {skills} from '@/lib/learning/catalog';
export const dynamic='force-dynamic';
export default async function Certificate({params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!uuid(id))notFound();const r=await database().prepare('SELECT * FROM learning_certificates WHERE id=?').bind(id).first();if(!r)notFound();
 const user=await identity();if(r.shared!==1&&(!user||r.user_id!==user.userId&&!owner(user)))notFound();
 const valid=await certificateValid(r),name=skills.find(s=>s.id===r.skill)?.name??String(r.skill);
 return <PageFrame><article className="panel mx-auto min-w-0 max-w-4xl overflow-hidden border-primary/30 bg-gradient-to-br from-primary/10 via-background to-background p-6 sm:p-12"><p className="eyebrow">BROUGHT TO YOU BY THE BLUES</p><h1 className="mt-5 text-3xl font-bold sm:text-4xl">{valid?'Certificate of learning completion':r.status==='revoked'?'Revoked learning record':r.status==='requested'?'Certificate request':'Learning record needs evidence review'}</h1><p role="status" className="mt-4 font-medium">{valid?'Issued and currently valid':r.status==='revoked'?'This record no longer verifies as valid.':'This page is not proof of a valid issued certificate.'}</p>{valid&&<><p className="mt-9 text-sm uppercase tracking-widest">Presented to</p><p className="mt-3 break-words text-3xl font-semibold sm:text-5xl">{String(r.display_name)}</p><p className="mt-7 text-lg leading-8">For completing the recorded requirements and owner-reviewed project evidence for {name}.</p><p className="mt-5">Issued {String(r.issued_at).slice(0,10)}</p></>}<p className="mt-7 leading-7">Not an externally accredited qualification, professional licence, verified identity or employment guarantee.</p><p className="mt-6 break-all text-sm">Verification reference: {id}</p><p className="mt-3 text-sm leading-7 text-muted-foreground">Verification rechecks the recorded evidence and revocation status. Learners can withdraw sharing. This Site remains private; access follows its approved-viewer policy.</p><a href="/evidence" className="mt-6 inline-block text-primary underline">Manage your evidence</a></article></PageFrame>;
}
