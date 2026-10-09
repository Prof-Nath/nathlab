import { enforce } from '@/lib/billing/server';
import {database,identity,json,sameOrigin,unavailable} from '@/lib/server';
import {labById} from '@/lib/labs/catalog';
import {labAccess} from '@/lib/labs/server';
import {evaluateLab} from '@/lib/labs/evaluate';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'Request origin was not accepted.'},403);
 try{
  const user=await identity();if(!user)return json({error:'Sign in to check saved lab work.'},401);
  const raw=await request.text();if(raw.length>1000)return json({error:'Update too large.'},413);
  let v;try{v=JSON.parse(raw)}catch{return json({error:'Invalid lab reference.'},400)}
  const lab=labById(v?.id);if(!lab||!Number.isInteger(v.revision)||v.revision<0)return json({error:'Invalid lab reference.'},400);
  const blocked=await enforce(user.userId,lab.id);if(blocked)return blocked;
  if(!await labAccess(user.userId,lab))return json({error:'Choose this primary skill and complete the lab prerequisites first.'},403);
  const db=database(),draft=await db.prepare('SELECT content,revision FROM project_drafts WHERE user_id=? AND module_id=?').bind(user.userId,lab.id).first();
  if(!draft||draft.revision!==v.revision)return json({error:'Save your current lab draft, then check that saved revision.'},409);
  const content=JSON.parse(String(draft.content)),result=evaluateLab(lab,content.code),now=new Date().toISOString();
  // A record is derived from saved work, never from a client pass flag. No XP or certificate.
  await db.prepare("INSERT INTO milestone_progress(user_id,milestone_id,draft,revision,passed_at,updated_at) SELECT ?,?,?,?, ?,? WHERE EXISTS(SELECT 1 FROM project_drafts WHERE user_id=? AND module_id=? AND revision=? AND content=?) ON CONFLICT(user_id,milestone_id) DO UPDATE SET draft=excluded.draft,revision=excluded.revision,passed_at=excluded.passed_at,updated_at=excluded.updated_at")
   .bind(user.userId,lab.id,content.code,v.revision,result.passed?now:null,now,user.userId,lab.id,v.revision,draft.content).run();
  return json(result);
 }catch(e){return unavailable(e)}
}
