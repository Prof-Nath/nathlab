import {database,identity,json,sameOrigin,unavailable} from "@/lib/server";
import {skills,lessonId} from "@/lib/learning/catalog";
import {lessons} from "@/lib/learning/lessons";
import enrichment from "@/app/learn/enrichment.json";
import drills from "@/public/drills/module1.json";
import {CHECKPOINT_XP} from "@/lib/learning/rewards";
export const dynamic="force-dynamic";
async function snapshot(userId:string){
 const db=database();
 const [state,rows]=await Promise.all([
  db.prepare("SELECT primary_skill,resume_lesson FROM learning_state WHERE user_id=?").bind(userId).first(),
  db.prepare("SELECT lesson_id,draft,revision,reasoning_mask,drill_passed,completed_at,source FROM lesson_progress WHERE user_id=?").bind(userId).all()
 ]);
 return {signedIn:true,state,progress:rows.results};
}
export async function GET(){
 try{const user=await identity();return json(user?await snapshot(user.userId):{signedIn:false,state:null,progress:[]})}catch(e){return unavailable(e)}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:"Request origin was not accepted."},403);
 try{
  const user=await identity();if(!user)return json({error:"Sign in to save your learning."},401);
  const raw=await request.text();if(raw.length>24000)return json({error:"This learning update is too large."},413);
  let v;try{v=JSON.parse(raw)}catch{return json({error:"Invalid learning update."},400)}
  if(!v||typeof v!=="object"||Array.isArray(v))return json({error:"Invalid learning update."},400);
  const db=database(),uid=user.userId,now=new Date().toISOString();
  let earnedXP=0;
  if(v.action==="focus"){
   if(!skills.some(s=>s.id===v.skill))return json({error:"Choose a skill from the catalog."},400);
   await db.prepare("INSERT INTO learning_state (user_id,primary_skill,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET primary_skill=excluded.primary_skill,updated_at=excluded.updated_at").bind(uid,v.skill,now).run();
   return json(await snapshot(uid));
  }
  const state=await db.prepare("SELECT primary_skill FROM learning_state WHERE user_id=?").bind(uid).first();
  if(state?.primary_skill!=="python")return json({error:"Choose Python as your primary path to save its lessons. You can still explore the first lesson freely."},403);
  const i=v.index;
  if(!Number.isInteger(i)||i<0||i>=lessons.length)return json({error:"Unknown lesson."},400);
  const id=lessonId(i);
  if(i>0){
   const previous=await db.prepare("SELECT completed_at FROM lesson_progress WHERE user_id=? AND lesson_id=?").bind(uid,lessonId(i-1)).first();
   if(!previous?.completed_at)return json({error:"Complete the previous checkpoint first."},403);
  }
  if(v.action==="resume"){
   await db.prepare("UPDATE learning_state SET resume_lesson=?,updated_at=? WHERE user_id=?").bind(i,now,uid).run();
   return json(await snapshot(uid));
  }
  if(v.action==="import"){
   if(v.confirmMine!==true||typeof v.completed!=="boolean"||typeof v.code!=="string"||v.code.length>16000)return json({error:"Confirm that this earlier work belongs to you."},400);
   // Explicit migration of device-only practice. It is not verified assessment evidence.
   await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id,draft,completed_at,source,updated_at) VALUES (?,?,?,?,?,?)").bind(uid,id,v.code||null,v.completed?now:null,"legacy-import",now).run();
   return json(await snapshot(uid));
  }
  if(!["draft","reasoning","drill","checkpoint"].includes(v.action))return json({error:"Unknown learning action."},400);
  await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id,updated_at) VALUES (?,?,?)").bind(uid,id,now).run();
  if(v.action==="draft"){
   if(typeof v.code!=="string"||v.code.length>16000||!Number.isInteger(v.revision)||v.revision<0)return json({error:"Invalid draft."},400);
   const result=await db.prepare("UPDATE lesson_progress SET draft=?,revision=revision+1,updated_at=? WHERE user_id=? AND lesson_id=? AND revision=?").bind(v.code,now,uid,id,v.revision).run();
   if(!result.meta.changes)return json({error:"A newer draft was saved on another page or device. Download your code, then reload to compare before saving again."},409);
  }else if(v.action==="reasoning"){
   const q=v.question,normalize=(s:string)=>s.replace(/\r/g,"").split("\n").map(x=>x.trim()).join("\n").trim();
   if(!Number.isInteger(q)||q<0||q>=enrichment[i].checks.length||typeof v.answer!=="string"||v.answer.length>4000)return json({error:"Invalid reasoning answer."},400);
   if(normalize(v.answer)!==normalize(enrichment[i].checks[q].answer))return json({error:enrichment[i].checks[q].hint},422);
   await db.prepare("UPDATE lesson_progress SET reasoning_mask=reasoning_mask | ?,updated_at=? WHERE user_id=? AND lesson_id=?").bind(1<<q,now,uid,id).run();
  }else if(v.action==="drill"){
   // Browser practice evidence only. Never use this report to award verified credentials or public rankings.
   const cases=drills[i].cases,reports=v.results;
   if(!Array.isArray(reports)||reports.length!==cases.length||!reports.every((r:any,n:number)=>r&&r.passed===true&&!r.error&&Array.isArray(r.issues)&&r.issues.length===0&&r.actual?.trim()===cases[n].expected.trim()))return json({error:"Run Check drill and pass every listed case first."},422);
   await db.prepare("UPDATE lesson_progress SET drill_passed=1,updated_at=? WHERE user_id=? AND lesson_id=?").bind(now,uid,id).run();
  }else{
   if(v.choice!==lessons[i].correct)return json({error:"Not yet. Review the explanation and try again."},422);
   // Insert reward before completion in one transaction. The unique activity key
   // and completed_at predicate prevent duplicate or retroactive XP.
   const [award,result]=await db.batch([
    db.prepare("INSERT OR IGNORE INTO learning_rewards (user_id,activity_id,points,created_at) SELECT user_id,lesson_id,?,? FROM lesson_progress WHERE user_id=? AND lesson_id=? AND completed_at IS NULL AND reasoning_mask=3 AND drill_passed=1").bind(CHECKPOINT_XP,now,uid,id),
    db.prepare("UPDATE lesson_progress SET source=CASE WHEN completed_at IS NULL THEN 'practice' ELSE source END,completed_at=COALESCE(completed_at,?),updated_at=? WHERE user_id=? AND lesson_id=? AND reasoning_mask=3 AND drill_passed=1").bind(now,now,uid,id),
    db.prepare("UPDATE learning_state SET resume_lesson=MAX(resume_lesson,?),updated_at=? WHERE user_id=? AND EXISTS (SELECT 1 FROM lesson_progress WHERE user_id=? AND lesson_id=? AND completed_at IS NOT NULL)").bind(Math.min(i+1,5),now,uid,uid,id)
   ]);
   if(!result.meta.changes)return json({error:"Pass both reasoning checks and the coding drill first."},422);
   earnedXP=award.meta.changes?CHECKPOINT_XP:0;
  }
  return json({...await snapshot(uid),earnedXP});
 }catch(e){return unavailable(e)}
}
