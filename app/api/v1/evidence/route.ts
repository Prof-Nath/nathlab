import { database, identity, owner, json, sameOrigin, unavailable } from '@/lib/server';
import { uuid, textValue } from '@/lib/feedback';
import { acceptedEvidence, safeWorkLink } from '@/lib/portfolio/career';
import { certificateSkills, eligibility, readEvidence, certificateValid, projectLabel } from '@/lib/evidence/server';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 try{
  const user=await identity();if(!user)return json({error:'Sign in to manage your evidence.'},401);
  const admin=new URL(request.url).searchParams.get('owner')==='1';if(admin&&!owner(user))return json({error:'Owner access required.'},403);
  const db=database();
  if(admin){const rows=await db.prepare('SELECT * FROM learning_certificates ORDER BY requested_at DESC,id LIMIT 101').all();return json({items:await Promise.all(rows.results.slice(0,100).map(async r=>({id:r.id,skill:r.skill,status:r.status,name:r.display_name,requestedAt:r.requested_at,issuedAt:r.issued_at,revision:r.revision,eligible:!!readEvidence(r.evidence)&&!!(await eligibility(String(r.user_id),String(r.skill),readEvidence(r.evidence)!))?.eligible}))),hasMore:rows.results.length>100});}
  const [certificates,publications,submissions]=await Promise.all([
   db.prepare('SELECT * FROM learning_certificates WHERE user_id=? ORDER BY requested_at DESC').bind(user.userId).all(),
   db.prepare('SELECT id,submission_id,title,summary,contribution,repository,created_at FROM project_publications WHERE user_id=? AND revoked_at IS NULL ORDER BY created_at DESC LIMIT 101').bind(user.userId).all(),
   db.prepare("SELECT * FROM project_submissions WHERE user_id=? AND status='approved' ORDER BY reviewed_at DESC,id LIMIT 101").bind(user.userId).all(),
  ]);
  return json({eligibility:await Promise.all(certificateSkills.map(skill=>eligibility(user.userId,skill))),
   certificates:await Promise.all(certificates.results.map(async r=>({id:r.id,skill:r.skill,status:r.status,name:r.display_name,issuedAt:r.issued_at,shared:r.shared===1,valid:await certificateValid(r)}))),
   publications:publications.results.slice(0,100),choices:submissions.results.filter(r=>uuid(r.review_id)&&Number.isFinite(Date.parse(String(r.reviewed_at)))&&acceptedEvidence(r)&&projectLabel(String(r.module_id))).slice(0,100).map(r=>({id:r.id,...projectLabel(String(r.module_id)),reviewedAt:r.reviewed_at,repository:safeWorkLink(acceptedEvidence(r)!.content.repository)})),hasMore:publications.results.length>100||submissions.results.length>100});
 }catch(e){return unavailable(e);}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'Request origin was not accepted.'},403);
 try{
  const user=await identity();if(!user)return json({error:'Sign in to manage your evidence.'},401);
  const raw=await request.text();if(raw.length>8000)return json({error:'This request is too large.'},413);
  let v;try{v=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}
  if(!v||typeof v!=='object'||Array.isArray(v)||v.confirm!==true)return json({error:'Review this action and explicitly confirm it.'},400);
  const db=database(),uid=user.userId,now=new Date().toISOString();
  if(v.action==='request_certificate'){
   const e=await eligibility(uid,v.skill);if(!e)return json({error:'Unknown pathway.'},400);if(!e.eligible)return json({error:'Complete the required checkpoints, assessments and reviewed projects first.'},422);
   const profile=await db.prepare('SELECT name FROM profiles WHERE user_id=?').bind(uid).first();if(!profile?.name)return json({error:'Save your display name before requesting a certificate.'},409);
   await db.prepare("INSERT INTO learning_certificates(id,user_id,skill,display_name,evidence,requested_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,skill) DO UPDATE SET display_name=excluded.display_name,evidence=excluded.evidence,requested_at=excluded.requested_at,revision=learning_certificates.revision+1 WHERE learning_certificates.status='requested' AND (learning_certificates.display_name!=excluded.display_name OR learning_certificates.evidence!=excluded.evidence)").bind(crypto.randomUUID(),uid,v.skill,profile.name,JSON.stringify(e.evidence),now).run();
   const row=await db.prepare('SELECT id,status FROM learning_certificates WHERE user_id=? AND skill=?').bind(uid,v.skill).first();return row?.status==='revoked'?json({error:'This credential is revoked. Contact the owner for an evidence review; automatic reissue is unavailable.'},409):json({id:row?.id,status:row?.status});
  }
  if(['issue_certificate','revoke_certificate','share_certificate'].includes(v.action)){
   if(!uuid(v.id))return json({error:'Invalid certificate reference.'},400);
   const row=await db.prepare('SELECT * FROM learning_certificates WHERE id=?').bind(v.id).first();if(!row||row.user_id!==uid&&!owner(user))return json({error:'Certificate not found.'},404);
   if(v.action==='issue_certificate'){
    if(!owner(user))return json({error:'Owner review is required for issuance.'},403);
    if(!Number.isInteger(v.revision)||v.revision!==row.revision)return json({error:'The request changed. Reload before reviewing.'},409);
    const proof=readEvidence(row.evidence),e=proof?await eligibility(String(row.user_id),String(row.skill),proof):null;if(!e?.eligible)return json({error:'The saved evidence no longer meets certificate requirements.'},422);
    const changed=await db.prepare("UPDATE learning_certificates SET status='issued',issued_at=?,actor_id=?,revision=revision+1 WHERE id=? AND status='requested' AND revision=? AND evidence=?").bind(now,uid,v.id,v.revision,row.evidence).run();return changed.meta.changes?json({issued:true}):json({error:'This request has already changed. Reload.'},409);
   }
   if(v.action==='share_certificate'){
    if(row.user_id!==uid)return json({error:'Only the learner can choose certificate sharing.'},403);if(typeof v.shared!=='boolean')return json({error:'Choose whether to share.'},400);
    if(v.shared&&!await certificateValid(row))return json({error:'Only a currently valid issued certificate can be shared.'},422);
    await db.prepare('UPDATE learning_certificates SET shared=?,revision=revision+1 WHERE id=? AND user_id=?').bind(v.shared?1:0,v.id,uid).run();return json({shared:v.shared});
   }
   const reason=textValue(v.reason,500);if(!reason)return json({error:'State a private reason for revocation.'},400);
   await db.prepare("UPDATE learning_certificates SET status='revoked',revoked_at=COALESCE(revoked_at,?),revocation_reason=?,actor_id=?,revision=revision+1 WHERE id=? AND status!='revoked'").bind(now,reason,uid,v.id).run();return json({revoked:true});
  }
  if(v.action==='publish_project'){
   const title=textValue(v.title,120),summary=textValue(v.summary,1200),contribution=textValue(v.contribution,1200);
   if(!uuid(v.id)||!uuid(v.submissionId)||!title||!summary||summary.length<30||!contribution||contribution.length<20||typeof v.includeRepository!=='boolean')return json({error:'Provide a title, meaningful summary, your contribution and a repository-sharing choice.'},400);
   const source=await db.prepare('SELECT * FROM project_submissions WHERE id=? AND user_id=?').bind(v.submissionId,uid).first();const accepted=source&&uuid(source.review_id)&&Number.isFinite(Date.parse(String(source.reviewed_at)))&&acceptedEvidence(source);
   if(!accepted||!projectLabel(String(source!.module_id)))return json({error:'Only your accepted, reviewed project version can be shared.'},422);
   const existing=await db.prepare('SELECT * FROM project_publications WHERE id=?').bind(v.id).first(),repository=v.includeRepository?safeWorkLink(accepted.content.repository):'';
   if(existing)return existing.user_id===uid&&!existing.revoked_at&&existing.submission_id===v.submissionId&&existing.title===title&&existing.summary===summary&&existing.contribution===contribution&&existing.repository===repository?json({id:v.id}):json({error:'This sharing reference was already used. Reload before retrying.'},409);
   const created=await db.prepare("INSERT OR IGNORE INTO project_publications(id,user_id,submission_id,title,summary,contribution,repository,created_at) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM project_publications WHERE user_id=?)<100 AND NOT EXISTS(SELECT 1 FROM project_publications WHERE user_id=? AND submission_id=? AND revoked_at IS NULL)").bind(v.id,uid,v.submissionId,title,summary,contribution,repository,now,uid,uid,v.submissionId).run();return created.meta.changes?json({id:v.id},201):json({error:'A snapshot already exists for this version, or the beta sharing limit has been reached.'},409);
  }
  if(v.action==='remove_publication'){
   if(!uuid(v.id))return json({error:'Invalid sharing reference.'},400);
   const result=await db.prepare("UPDATE project_publications SET revoked_at=COALESCE(revoked_at,?),title='',summary='',contribution='',repository='' WHERE id=? AND user_id=?").bind(now,v.id,uid).run();return result.meta.changes?json({removed:true}):json({error:'Shared snapshot not found.'},404);
  }
  if(v.action==='delete_project_draft'){
   if(!projectLabel(v.moduleId)||!Number.isInteger(v.revision)||v.revision<0)return json({error:'Choose a valid draft and its current revision.'},400);
   const result=await db.prepare('DELETE FROM project_drafts WHERE user_id=? AND module_id=? AND revision=?').bind(uid,v.moduleId,v.revision).run();return result.meta.changes?json({deleted:true,notice:'Only your saved draft was removed. Submitted versions and reviews are retained.'}):json({error:'The draft changed or no longer exists. Download your work and reload.'},409);
  }
  return json({error:'Unknown evidence action.'},400);
 }catch(e){return unavailable(e);}
}
