import {milestone7} from '@/lib/learning/milestone-7';
import {acceptedEvidence,acceptedReviewSQL} from '@/lib/portfolio/career';
import {database,identity,json,unavailable} from '@/lib/server';
import {modules} from '@/lib/learning/curriculum';
import {arena} from '@/lib/learning/arena';
import {pathModules} from '@/lib/paths/catalog';
import {labs,parseLabArtifact} from '@/lib/labs/catalog';
import type {PortfolioData,PortfolioProject,PortfolioPractice} from '@/lib/portfolio/types';
export const dynamic='force-dynamic';
function descriptor(id:string){
 if(id===milestone7.id)return {title:milestone7.title,skill:'python',competencies:milestone7.rubric};
 const challenge=arena.find(a=>a.id===id);if(challenge)return {title:challenge.title,skill:'python',competencies:challenge.concepts};
 const lab=labs.find(l=>l.id===id);if(lab)return {title:lab.title,skill:lab.skill,competencies:[lab.objective]};
 const workshop=pathModules.find(m=>m.id===id);if(workshop)return {title:workshop.projectTitle,skill:workshop.skillId,competencies:[workshop.outcome]};
 const courseModule=modules.find(m=>m.id===id);if(courseModule)return {title:courseModule.projectTitle,skill:'python',competencies:[courseModule.title]};
 return {title:id,skill:'python',competencies:[]};
}
export async function GET(request:Request){
 try{
  const user=await identity();if(!user)return json({error:'Sign in to see your private portfolio.'},401);
  const uid=user.userId,db=database(),query=new URL(request.url).searchParams;
  const page=Math.max(0,Math.min(10000,Math.floor(Number(query.get('page'))||0)));
  const [focus,projects,counts,drafts,practice,assessments,milestones]=await Promise.all([
   db.prepare('SELECT primary_skill FROM learning_state WHERE user_id=?').bind(uid).first(),
   db.prepare(`SELECT u.module_id,u.updated_at,d.revision AS draft_revision,
    (SELECT COUNT(*) FROM project_submissions WHERE user_id=? AND module_id=u.module_id) AS submission_count,
    s.id,s.status,s.feedback,s.created_at,s.reviewed_at,s.content,s.rubric,s.review_checks
    FROM (SELECT module_id,MAX(updated_at) AS updated_at FROM
      (SELECT module_id,updated_at FROM project_drafts WHERE user_id=? UNION ALL SELECT module_id,COALESCE(reviewed_at,created_at) AS updated_at FROM project_submissions WHERE user_id=?) GROUP BY module_id) u
    LEFT JOIN project_drafts d ON d.user_id=? AND d.module_id=u.module_id
    LEFT JOIN project_submissions s ON s.id=(SELECT id FROM project_submissions WHERE user_id=? AND module_id=u.module_id ORDER BY created_at DESC,id DESC LIMIT 1)
    ORDER BY u.updated_at DESC,u.module_id LIMIT 21 OFFSET ?`).bind(uid,uid,uid,uid,uid,page*20).all(),
   db.prepare(`SELECT status,COUNT(*) AS n FROM project_submissions WHERE user_id=? AND (status!='approved' OR (${acceptedReviewSQL}) AND module_id IN (SELECT value FROM json_each(?))) GROUP BY status`).bind(uid,JSON.stringify([...modules.map(m=>m.id),...pathModules.map(m=>m.id),...labs.map(l=>l.id),...arena.map(a=>a.id),'python-milestone-7'])).all(),
   db.prepare('SELECT COUNT(*) AS n FROM project_drafts WHERE user_id=?').bind(uid).first(),
   db.prepare('SELECT lesson_id,completed_at,updated_at FROM lesson_progress WHERE user_id=? ORDER BY updated_at DESC LIMIT 200').bind(uid).all(),
   db.prepare('SELECT module_id,completed_at,updated_at FROM module_assessments WHERE user_id=? ORDER BY updated_at DESC LIMIT 30').bind(uid).all(),
   db.prepare('SELECT m.milestone_id,m.draft,m.passed_at,m.updated_at,d.content AS current_content FROM milestone_progress m LEFT JOIN project_drafts d ON d.user_id=m.user_id AND d.module_id=m.milestone_id WHERE m.user_id=? ORDER BY m.updated_at DESC LIMIT 50').bind(uid).all(),
  ]);
  const items:PortfolioProject[]=projects.results.slice(0,20).map(r=>{
   const id=String(r.module_id),d=descriptor(id),accepted=d.competencies.length?acceptedEvidence(r):null;
   return {moduleId:id,...d,competencies:accepted?.rubric??d.competencies,href:'/projects?module='+encodeURIComponent(id),status:r.status==='approved'&&accepted?'Reviewed and accepted':r.status==='approved'?'Needs improvement':r.status==='changes_requested'?'Needs improvement':r.status==='submitted'?'Awaiting review':'Draft',draftRevision:Number(r.draft_revision??0),hasDraft:r.draft_revision!=null,submissions:Number(r.submission_count),latestId:r.id?String(r.id):null,feedback:String(r.feedback??''),submittedAt:r.created_at?String(r.created_at):null,reviewedAt:r.reviewed_at?String(r.reviewed_at):null,updatedAt:String(r.updated_at)};
  });
  const activity:PortfolioPractice[]=practice.results.map(r=>{
   const id=String(r.lesson_id),workshop=pathModules.find(m=>m.id===id),courseModule=modules.find(m=>m.lessons.some(l=>l.id===id));
   return {id,title:workshop?.title??courseModule?.lessons.find(l=>l.id===id)?.lesson.title??id,skill:workshop?.skillId??'python',href:workshop?'/paths/'+workshop.skillId+'/'+id:'/my-learning',status:r.completed_at?'Concept checkpoint completed':'In progress',updatedAt:String(r.updated_at)};
  });
  for(const r of assessments.results)activity.push({id:String(r.module_id)+'-assessment',title:(modules.find(m=>m.id===r.module_id)?.title??String(r.module_id))+' · concept assessment',skill:'python',href:'/assessment?module='+encodeURIComponent(String(r.module_id)),status:r.completed_at?'Concept checkpoint completed':'In progress',updatedAt:String(r.updated_at)});
  for(const r of milestones.results){const lab=labs.find(l=>l.id===r.milestone_id);if(lab){let currentCode='';try{currentCode=JSON.parse(String(r.current_content)).code}catch{}activity.push({id:lab.id,title:lab.title,skill:lab.skill,href:'/labs?lab='+lab.id,status:r.passed_at&&parseLabArtifact(currentCode)&&currentCode===r.draft?'Rule checks completed':'In progress',updatedAt:String(r.updated_at)});}const item=arena.find(a=>a.id===r.milestone_id);if(item)activity.push({id:item.id,title:item.title,skill:'python',href:'/arena/python',status:r.passed_at?'Self-reported local checks':'In progress',updatedAt:String(r.updated_at)});}
  // Lab checks are not human verification. Current project evidence remains the source of truth.
  const activeSkills=[...new Set([...activity.map(a=>a.skill),...items.map(i=>i.skill)])];
  const count=(status:string)=>Number(counts.results.find(r=>r.status===status)?.n??0);
  const data:PortfolioData={primarySkill:focus?.primary_skill?String(focus.primary_skill):null,activeSkills,projects:items,practice:activity,page,hasMore:projects.results.length>20,counts:{submitted:count('submitted'),changesRequested:count('changes_requested'),accepted:count('approved'),drafts:Number(drafts?.n??0)}};
  return json(data);
 }catch(e){return unavailable(e)}
}
