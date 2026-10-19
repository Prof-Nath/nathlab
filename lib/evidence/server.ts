import { arena } from '@/lib/learning/arena';
import { labs } from '@/lib/labs/catalog';
import { milestone7 } from '@/lib/learning/milestone-7';
import { database } from '@/lib/server';
import { modules, courseLessons } from '@/lib/learning/curriculum';
import { pathFor } from '@/lib/paths/catalog';
import { pathPlans } from '@/lib/paths/practical';
import { workshopById } from '@/lib/paths/content';
import { acceptedEvidence } from '@/lib/portfolio/career';
import { uuid } from '@/lib/feedback';

export const certificateSkills = ['python','cybersecurity','ai','web','design'];
export function projectLabel(id: string) {
  if (id === milestone7.id) return { title: milestone7.title, skill: 'python' };
  const challenge=arena.find(a=>a.id===id&&a.reviewRequired); if(challenge) return { title: challenge.title, skill: 'python' };
  const lab=labs.find(l=>l.id===id); if(lab) return { title: lab.title, skill: lab.skill };
  const workshop=workshopById(id), module=modules.find(m=>m.id===id);
  return workshop ? {title:workshop.project.title,skill:workshop.skillId} : module ? {title:module.projectTitle,skill:'python'} : null;
}
export type CertificateEvidence={version:1;skill:string;submissions:string[];checkpoints:{id:string;completedAt:string}[]};
export function readEvidence(raw:unknown):CertificateEvidence|null {
  try {
    const v=JSON.parse(String(raw));
    return v?.version===1&&certificateSkills.includes(v.skill)&&Array.isArray(v.submissions)&&v.submissions.length<=30&&v.submissions.every(uuid)
      &&Array.isArray(v.checkpoints)&&v.checkpoints.length<=100&&v.checkpoints.every((p:{id?:unknown;completedAt?:unknown})=>typeof p?.id==='string'&&/^[a-z0-9-]{1,100}$/.test(p.id)&&typeof p.completedAt==='string'&&Number.isFinite(Date.parse(p.completedAt)))?v:null;
  }catch{return null;}
}
export async function eligibility(uid:string,skill:string,snapshot?:CertificateEvidence){
  if(!certificateSkills.includes(skill))return null;
  const db=database();
  const [progress,assessments,reviews]=await Promise.all([
    db.prepare('SELECT lesson_id,source,completed_at,reasoning_mask,drill_passed FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL').bind(uid).all(),
    db.prepare('SELECT module_id FROM module_assessments WHERE user_id=? AND completed_at IS NOT NULL AND passed_mask=31').bind(uid).all(),
    db.prepare("SELECT id,module_id,content,rubric,review_checks,review_id,status,reviewed_at FROM project_submissions WHERE user_id=? AND status='approved' ORDER BY reviewed_at DESC,id DESC").bind(uid).all(),
  ]);
  const requiredLessons=skill==='python'?courseLessons.map(l=>l.id):pathFor(skill).map(m=>m.id);
  const requiredAssessments=skill==='python'?modules.filter(m=>m.id!=='python-start').map(m=>m.id):[];
  const requiredProjects=skill==='python'?modules.map(m=>m.id):pathPlans[skill].capstones.map(n=>`${skill}-workshop-${n}`);
  // Imported timestamps alone never qualify. Browser practice reports are not independent execution proof; issuance also requires human project reviews and owner authority.
  const completed=new Set(progress.results.filter(p=>Number.isFinite(Date.parse(String(p.completed_at)))&&(snapshot
    ?snapshot.checkpoints.some(proof=>proof.id===p.lesson_id&&proof.completedAt===p.completed_at)
    :skill==='python'?p.drill_passed===1&&Number(p.reasoning_mask)===(1<<(courseLessons.find(l=>l.id===p.lesson_id)?.content.checks.length??0))-1:p.source==='workshop-practice')).map(p=>p.lesson_id));
  const assessed=new Set(assessments.results.map(a=>a.module_id));
  const accepted=reviews.results.filter(r=>uuid(r.review_id)&&Number.isFinite(Date.parse(String(r.reviewed_at)))&&acceptedEvidence(r)&&(!snapshot||snapshot.submissions.includes(String(r.id))));
  const selected=requiredProjects.map(id=>accepted.find(r=>r.module_id===id));
  const missingLessons=requiredLessons.filter(id=>!completed.has(id)),missingAssessments=requiredAssessments.filter(id=>!assessed.has(id)),missingProjects=requiredProjects.filter((_,i)=>!selected[i]);
  const validSnapshot=!snapshot||snapshot.skill===skill&&snapshot.submissions.length===requiredProjects.length&&new Set(snapshot.submissions).size===requiredProjects.length&&snapshot.checkpoints.length===requiredLessons.length&&new Set(snapshot.checkpoints.map(p=>p.id)).size===requiredLessons.length;
  return {skill,eligible:validSnapshot&&!missingLessons.length&&!missingAssessments.length&&!missingProjects.length,
    completed:requiredLessons.length-missingLessons.length,total:requiredLessons.length,assessed:requiredAssessments.length-missingAssessments.length,assessments:requiredAssessments.length,reviewed:requiredProjects.length-missingProjects.length,projects:requiredProjects.length,
    missingLessons,missingAssessments,missingProjects,
    evidence:{version:1,skill,submissions:selected.filter(Boolean).map(r=>String(r!.id)),checkpoints:requiredLessons.filter(id=>completed.has(id)).map(id=>({id,completedAt:String(progress.results.find(p=>p.lesson_id===id)!.completed_at)}))} as CertificateEvidence};
}
export async function certificateValid(row:Record<string,unknown>){
  const e=readEvidence(row.evidence);
  return row.status==='issued'&&Number.isFinite(Date.parse(String(row.issued_at)))&&!row.revoked_at&&!!e&&!!(await eligibility(String(row.user_id),String(row.skill),e))?.eligible;
}
export async function publicationSource(row:Record<string,unknown>){
  if(row.revoked_at)return null;
  const s=await database().prepare('SELECT * FROM project_submissions WHERE id=? AND user_id=?').bind(row.submission_id,row.user_id).first();
  return s&&uuid(s.review_id)&&Number.isFinite(Date.parse(String(s.reviewed_at)))&&acceptedEvidence(s)&&projectLabel(String(s.module_id))?s:null;
}
