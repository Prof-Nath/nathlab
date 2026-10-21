import { database, identity, json, sameOrigin, unavailable } from '@/lib/server';
import { writeThrottle } from '@/lib/request-limit';
export const dynamic = 'force-dynamic';
// Fixed table/column allowlist; request selectors never control identity or SQL.
const selections: Record<string, string> = {
 profiles:'*',newsletter_subscriptions:'*',learning_state:'*',lesson_progress:'*',learning_preferences:'*',learning_rewards:'*',
 module_assessments:'*',milestone_progress:'*',project_drafts:'*',project_submissions:'*',project_publications:'*',
 learning_certificates:'id,user_id,skill,status,display_name,evidence,requested_at,issued_at,revoked_at,shared,revision',
 ai_turns:'*',ai_usage:'*',feedback_tickets:'*',activity:'*',notices:'*',notice_reads:'*',
 billing_subscriptions:'user_id,state,period_end,cancel_at_end,revision,updated_at',billing_events:'*',billing_legacy_access:'*',
 pro_grants:'id,user_id,expires_at,revoked_at,created_at',
};
export async function POST(request: Request) {
 if (!sameOrigin(request)) return json({error:'Request origin was not accepted.'},403);
 try {
  const user=await identity(); if(!user)return json({error:'Sign in to download your learning data.'},401);
  const limited=await writeThrottle(user.userId,'account-export',5,900);if(limited)return limited;
  const db=database(), data:Record<string,unknown[]>={};let bytes=0;
  const tooLarge=()=>json({error:'This account needs an assisted export. Send a signed-in request through Help; no partial download was created.'},413);
  for(const [table,columns] of Object.entries(selections)){
   const rows=(await db.prepare(`SELECT ${columns} FROM ${table} WHERE user_id=? LIMIT 2001`).bind(user.userId).all()).results;
   bytes+=new TextEncoder().encode(JSON.stringify(rows)).length;
   if(rows.length>2000||bytes>4_000_000)return tooLarge();data[table]=rows;
  }
  const messages=(await db.prepare('SELECT m.id,m.ticket_id,m.author_role,m.body,m.created_at FROM feedback_messages m JOIN feedback_tickets t ON t.id=m.ticket_id WHERE t.user_id=? LIMIT 2001').bind(user.userId).all()).results;
  bytes+=new TextEncoder().encode(JSON.stringify(messages)).length;if(messages.length>2000||bytes>4_000_000)return tooLarge();data.feedback_messages=messages;
  return new Response(JSON.stringify({format:'learner-data-v1',generatedAt:new Date().toISOString(),note:'Your saved learning/account records, not a full database backup. Other learners, global notices, configuration, owner audit, operational counters and detached analytics are excluded. Records may change while this copy is assembled.',data},null,2),{headers:{'Content-Type':'application/json; charset=utf-8','Content-Disposition':'attachment; filename="learning-data.json"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(error){return unavailable(error);}
}
