import {database,json,unavailable} from '@/lib/server';
import {uuid} from '@/lib/feedback';
import {certificateValid,publicationSource,projectLabel} from '@/lib/evidence/server';
import {safeWorkLink} from '@/lib/portfolio/career';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 try{
  const q=new URL(request.url).searchParams,id=q.get('id');if(!uuid(id))return json({error:'Record not found.'},404);
  const db=database();
  if(q.get('kind')==='certificate'){
   const r=await db.prepare('SELECT * FROM learning_certificates WHERE id=? AND shared=1').bind(id).first();if(!r)return json({error:'Record not found.'},404);
   const valid=await certificateValid(r);return json({id:r.id,skill:r.skill,status:r.status==='revoked'?'revoked':valid?'valid':'not_valid',...(valid?{name:r.display_name,issuedAt:r.issued_at}:{}),notice:'NathLab learning record. Not an externally accredited qualification.'});
  }
  if(q.get('kind')==='project'){
   const r=await db.prepare('SELECT * FROM project_publications WHERE id=? AND revoked_at IS NULL').bind(id).first(),source=r?await publicationSource(r):null;
   if(!r||!source)return json({error:'Record not found.'},404);return json({id:r.id,title:r.title,summary:r.summary,contribution:r.contribution,repository:safeWorkLink(String(r.repository)),skill:projectLabel(String(source.module_id))!.skill,reviewedAt:source.reviewed_at,notice:'A learner-selected snapshot of an accepted submitted version; not an external endorsement.'});
  }
  return json({error:'Record not found.'},404);
 }catch(e){return unavailable(e);}
}
