import { enforce } from '@/lib/billing/server';
import { database, identity, json, sameOrigin, unavailable } from "@/lib/server";
import { arena } from "@/lib/learning/arena";
import { coreModules } from "@/lib/learning/module-gates";
import { gateState } from "@/lib/learning/gate-server";
export const dynamic = "force-dynamic";

async function state(uid:string) {
  const db=database();
  const [focus,lessons,assessments,attempts]=await Promise.all([
    gateState(uid),
    db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL").bind(uid).all(),
    db.prepare("SELECT module_id FROM module_assessments WHERE user_id=? AND completed_at IS NOT NULL").bind(uid).all(),
    db.prepare("SELECT milestone_id,draft,revision,passed_at FROM milestone_progress WHERE user_id=? AND milestone_id LIKE 'arena-python-%'").bind(uid).all(),
  ]);
  const finished=new Set(lessons.results.map((r:any)=>r.lesson_id));
  const assessed=new Set(assessments.results.map((r:any)=>r.module_id));
  return {signedIn:true,primaryPython:focus?.primary_skill==="python",challenges:arena.map(item=>{
    const missing=coreModules.slice(0,item.after).filter(m=>!m.lessons.every(l=>finished.has(l.id))||!assessed.has(m.id));
    const saved=attempts.results.find((r:any)=>r.milestone_id===item.id) as any;
    return {id:item.id,after:item.after,ready:focus?.primary_skill==="python"&&!missing.length,missing:missing.map(m=>m.title),draft:String(saved?.draft??""),revision:Number(saved?.revision??0),passedAt:saved?.passed_at??null};
  })};
}
export async function GET(){
  try {const user=await identity();return user?json(await state(user.userId)):json({signedIn:false,primaryPython:false,challenges:arena.map(item=>({id:item.id,after:item.after,ready:false,missing:[],draft:"",revision:0,passedAt:null}))})}
  catch(e){return unavailable(e)}
}
export async function POST(request:Request){
  if(!sameOrigin(request))return json({error:"Request origin was not accepted."},403);
  try {
    const user=await identity();if(!user)return json({error:"Sign in to save Arena practice."},401);
    const raw=await request.text();if(raw.length>24000)return json({error:"Update too large."},413);
    let body:any;try{body=JSON.parse(raw)}catch{return json({error:"Invalid update."},400)}
    const selected=arena.find(item=>item.id===body?.id);
    if(!selected||!["draft","check"].includes(body.action)||typeof body.code!=="string"||body.code.length>16000||!Number.isInteger(body.revision)||body.revision<0)
      return json({error:"Invalid Arena draft."},400);
    const blocked=await enforce(user.userId,selected.id);if(blocked)return blocked;
    const current=await state(user.userId);
    if(!current.challenges.find(c=>c.id===selected.id)?.ready)return json({error:`Choose Python and finish lessons and assessments through Module ${selected.after} first.`},403);
    if(body.action==="check"&&!selected.reviewRequired&&(!Array.isArray(body.results)||body.results.length!==selected.drill.cases.length||!body.results.every((r:any,i:number)=>r?.passed===true&&!r.error&&Array.isArray(r.issues)&&!r.issues.length&&r.actual===selected.drill.cases[i].expected)))
      return json({error:"Pass every local code test before saving the Arena result."},422);
    const db=database(),now=new Date().toISOString();
    await db.prepare("INSERT OR IGNORE INTO milestone_progress(user_id,milestone_id,updated_at) VALUES(?,?,?)").bind(user.userId,selected.id,now).run();
    const result=await db.prepare("UPDATE milestone_progress SET draft=?,revision=revision+CASE WHEN draft=? THEN 0 ELSE 1 END,passed_at=CASE WHEN ?='check' THEN COALESCE(passed_at,?) ELSE passed_at END,updated_at=? WHERE user_id=? AND milestone_id=? AND (revision=? OR draft=?)")
      .bind(body.code,body.code,selected.reviewRequired?"draft":body.action,now,now,user.userId,selected.id,body.revision,body.code).run();
    if(!result.meta.changes)return json({error:"A newer draft exists. Download your code before reloading to compare it."},409);
    // Browser-reported tests are practice evidence only, never a verified credential or XP source.
    return json(await state(user.userId));
  }catch(e){return unavailable(e)}
}
