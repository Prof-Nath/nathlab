import {verifyMilestone} from "./verify-milestone-api.mjs";
import {verifyProjects} from "./verify-projects.mjs";
import {createRequire} from "node:module";
import {readFile,readdir} from "node:fs/promises";
import {resolve} from "node:path";
import assert from "node:assert/strict";
import {curriculum} from "./load-course-source.mjs";
const require=createRequire(import.meta.url);
const wranglerRequire=createRequire(require.resolve("wrangler/package.json"));
const {Miniflare}=wranglerRequire("miniflare");
const moduleFiles=(await readdir("dist/server",{recursive:true})).filter(path=>/\.m?js$/.test(path)&&path!=="index.js");
const mf=new Miniflare({
 modulesRoot:resolve("dist/server"),
 modules:["index.js",...moduleFiles].map(path=>({type:"ESModule",path:resolve("dist/server",path)})),
 compatibilityDate:"2026-05-15",compatibilityFlags:["nodejs_compat"],
 d1Databases:["DB"],cf:false
});
const root="https://nathlab.test";
const owner={"oai-authenticated-user-id":"test-owner","oai-authenticated-user-email":"ajibolaseyi.62@gmail.com"};
const learner={"oai-authenticated-user-id":"test-learner","oai-authenticated-user-email":"learner@example.test"};
async function request(path,method="GET",body,identity=learner,origin=root){
 const r=await mf.dispatchFetch(root+path,{method,headers:{...identity,...(["POST","PATCH"].includes(method)?{"Content-Type":"application/json","Origin":origin}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 const raw=await r.text();let data;try{data=JSON.parse(raw)}catch{throw new Error(path+" returned "+r.status+": "+raw.slice(0,500))}
 return {status:r.status,data,cache:r.headers.get("cache-control")};
}
try{
 const db=await mf.getD1Database("DB");
 for(const file of (await readdir("drizzle")).filter(f=>f.endsWith(".sql")).sort()){
  if(file.startsWith("0003_"))await db.prepare("INSERT INTO learning_state (user_id,resume_lesson,updated_at) VALUES ('migration-learner',5,'2026-01-01')").run();
  if(file.startsWith("0005_")){
   await db.prepare("INSERT INTO learning_state(user_id,primary_skill,resume_lesson,updated_at) VALUES('gate-legacy','python',6,'2026-01-01')").run();
   await db.prepare("INSERT INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES('gate-legacy','python-foundations-1-6','2026-01-01','2026-01-01')").run();
  }
  const migration=await readFile("drizzle/"+file,"utf8");
  for(const sql of migration.split("--> statement-breakpoint").map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
 }
 const oldUser={"oai-authenticated-user-id":"gate-legacy","oai-authenticated-user-email":"legacy@example.test"};
 const legacy=(await request("/api/v1/learning","GET",undefined,oldUser)).data;
 assert.equal(legacy.state.gate_floor,2);assert.equal(legacy.state.gate_policy,1);
 await db.prepare("INSERT INTO lesson_progress(user_id,lesson_id,updated_at) VALUES('gate-legacy','python-text-3-slices','2026-01-02')").run();
 assert.equal((await request("/api/v1/learning","GET",undefined,oldUser)).data.state.gate_floor,2);
 assert.equal((await request("/api/v1/learning","POST",{action:"resume",lessonId:"python-repetition-2-for"},oldUser)).status,200);
 await db.prepare("DELETE FROM lesson_progress WHERE user_id='gate-legacy'").run();
 await db.prepare("DELETE FROM learning_state WHERE user_id='gate-legacy'").run();
 assert.equal((await request("/api/owner","GET",undefined,{})).status,403);
 const migrated=await request("/api/v1/learning","GET",undefined,{"oai-authenticated-user-id":"migration-learner","oai-authenticated-user-email":"migration@example.test"});
 assert.equal(migrated.data.state.resume_lesson,5);assert.equal(migrated.data.state.resume_lesson_id,"python-foundations-1-6");
 assert.equal((await request("/api/owner")).status,403);
 assert.equal((await request("/api/account","POST",{name:"Dev",linkedin:"",analyticsConsent:false},{})).status,401);
 assert.equal((await request("/api/account","POST",{name:"Dev",linkedin:"",analyticsConsent:false},learner,"https://evil.test")).status,403);
 assert.equal((await request("/api/account","POST",{name:"Dev",linkedin:"javascript:alert(1)",analyticsConsent:false})).status,400);
 const event=()=>({id:crypto.randomUUID(),visitorId:crypto.randomUUID(),kind:"click",target:"/learn"});
 assert.equal((await request("/api/activity","POST",event())).data.recorded,false);
 assert.equal((await request("/api/account","POST",{name:"Ada",linkedin:"https://www.linkedin.com/in/ada",analyticsConsent:true})).status,200);
 const profile=await request("/api/account");assert.equal(profile.data.profile.name,"Ada");assert.match(profile.cache,/no-store/);
 assert.equal(profile.data.profile.avatar,"neutral");
 assert.equal((await request("/api/account","PATCH",{avatar:"masculine"},{})).status,401);
 assert.equal((await request("/api/account","PATCH",{avatar:"masculine"},learner,"https://evil.test")).status,403);
 assert.equal((await request("/api/account","PATCH",{avatar:"unknown"})).status,400);
 assert.equal((await request("/api/account","PATCH",{avatar:"feminine"})).status,200);
 assert.equal((await request("/api/account")).data.profile.avatar,"feminine");
 assert.equal((await request("/api/account","PATCH",{name:"Dev"},{})).status,401);
 assert.equal((await request("/api/account","PATCH",{name:"Dev"},learner,"https://evil.test")).status,403);
 for(const name of ["", "x".repeat(51),"<script>",null])assert.equal((await request("/api/account","PATCH",{name})).status,400);
 assert.equal((await request("/api/account","PATCH",{name:" Ada "})).status,200);
 const renamed=(await request("/api/account")).data.profile;
 assert.equal(renamed.name,"Ada");assert.equal(renamed.linkedin,profile.data.profile.linkedin);assert.equal(renamed.analytics_consent,1);assert.equal(renamed.avatar,"feminine");
 const newcomer={"oai-authenticated-user-id":"welcome-test","oai-authenticated-user-email":"welcome@example.test"};
 assert.equal((await request("/api/account","PATCH",{name:"Sam",analyticsConsent:true,linkedin:"ignored"},newcomer)).status,200);
 const fresh=(await request("/api/account","GET",undefined,newcomer)).data.profile;assert.equal(fresh.name,"Sam");assert.equal(fresh.analytics_consent,0);assert.equal(fresh.linkedin,"");assert.equal(fresh.avatar,"neutral");
 const e=event();assert.equal((await request("/api/activity","POST",e)).data.recorded,true);
 await request("/api/activity","POST",e);
 assert.equal((await request("/api/newsletter","POST",{active:true,consent:false})).status,400);
 assert.equal((await request("/api/newsletter","POST",{active:true,consent:true,email:"someone-else@example.test"})).status,200);
 let stats=await request("/api/owner","GET",undefined,owner);
 assert.equal(stats.status,200);assert.equal(stats.data.counts.subscribers,1);
 assert.equal(stats.data.subscribers[0].email,"learner@example.test");
 assert.equal(stats.data.links[0].clicks,1);assert.equal(stats.data.recent[0].name,"Ada");
 assert.equal((await request("/api/owner","GET",undefined,{"oai-authenticated-user-id":"local_seedy","oai-authenticated-user-email":"seedy@sites.test"})).status,403);
 await request("/api/newsletter","POST",{active:false});
 await request("/api/account","POST",{name:"Ada",linkedin:"",analyticsConsent:false});
 assert.equal((await request("/api/activity","POST",event())).data.recorded,false);
 stats=await request("/api/owner","GET",undefined,owner);
 assert.equal(stats.data.counts.subscribers,0);assert.equal(stats.data.recent[0].email,null);
 assert.equal((await request("/api/newsletter","POST",null)).status,400);
 const api="/api/v1/learning",post=body=>request(api,"POST",body);
 assert.equal((await request(api,"GET",undefined,{})).data.signedIn,false);
 assert.equal((await request(api,"POST",{action:"focus",skill:"python"},{})).status,401);
 assert.equal((await request(api,"POST",{action:"focus",skill:"python"},learner,"https://evil.test")).status,403);
 assert.equal((await post({action:"focus",skill:"invented"})).status,400);
 assert.equal((await post({action:"draft",index:0,code:"print(1)",revision:0})).status,403);
 assert.equal((await post({action:"focus",skill:"python"})).data.state.primary_skill,"python");
 assert.equal((await post({action:"resume",index:1})).status,403);
 assert.equal((await post({action:"draft",index:0,code:"print(1)",revision:0})).status,200);
 assert.equal((await post({action:"draft",index:0,code:"newer edit",revision:0})).status,409);
 assert.equal((await request(api)).data.progress[0].draft,"print(1)");
 const other={"oai-authenticated-user-id":"other-learner","oai-authenticated-user-email":"other@example.test"};
 assert.equal((await request(api,"GET",undefined,other)).data.progress.length,0);
 await request(api,"POST",{action:"focus",skill:"sql"},other);
 assert.equal((await request(api,"POST",{action:"draft",index:0,code:"overwrite",revision:1,userId:"test-learner"},other)).status,403);
 assert.equal((await post({action:"checkpoint",index:0,choice:2})).status,422);
 assert.equal((await post({action:"reasoning",index:0,question:0,answer:"wrong"})).status,422);
 const content=JSON.parse(await readFile("app/learn/enrichment.json","utf8"));
 const drills=JSON.parse(await readFile("public/drills/module1.json","utf8"));
 for(let question=0;question<2;question++)assert.equal((await post({action:"reasoning",index:0,question,answer:content[0].checks[question].answer})).status,200);
 assert.equal((await post({action:"drill",index:0,results:[]})).status,422);
 const results=drills[0].cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}));
 assert.equal((await post({action:"drill",index:0,results})).status,200);
 assert.equal((await post({action:"checkpoint",index:0,choice:0})).status,422);
 const complete=await post({action:"checkpoint",index:0,choice:2});assert.equal(complete.status,200);
 const completedAt=complete.data.progress[0].completed_at;assert.ok(completedAt);
 assert.equal((await post({action:"checkpoint",index:0,choice:2})).data.progress[0].completed_at,completedAt);
 assert.equal(complete.data.earnedXP,50);
 assert.equal((await post({action:"checkpoint",index:0,choice:2})).data.earnedXP,0);
 const rewards="/api/v1/rewards";
 assert.equal((await request(rewards,"GET",undefined,{})).status,401);
 assert.equal((await request(rewards)).data.summary.totalXP,50);
 assert.equal((await request(rewards)).data.summary.currentStreak,1);
 assert.equal((await request(rewards,"GET",undefined,other)).data.summary.totalXP,0);
 assert.equal((await request(rewards,"POST",{timezone:"Africa/Lagos",motivation:false},learner,"https://evil.test")).status,403);
 assert.equal((await request(rewards,"POST",{timezone:"invalid",motivation:true})).status,400);
 assert.equal((await request(rewards,"POST",{timezone:"Africa/Lagos",motivation:false,totalXP:90000})).data.summary.totalXP,50);
 assert.equal((await request(rewards)).data.preferences.motivation,false);
 assert.equal((await post({action:"resume",index:1})).data.state.resume_lesson,1);
 await post({action:"focus",skill:"design"});
 assert.equal((await post({action:"draft",index:1,code:"blocked",revision:0})).status,403);
 await post({action:"focus",skill:"python"});
 assert.equal((await request(api)).data.progress[0].completed_at,completedAt);
 assert.equal((await post({action:"import",index:1,completed:true,code:"legacy",confirmMine:false})).status,400);
 assert.equal((await post({action:"import",index:1,completed:true,code:"legacy",confirmMine:true})).status,200);
 assert.equal((await request(api)).data.progress.find(p=>p.lesson_id==="python-foundations-1-2").source,"legacy-import");
 assert.equal((await request(rewards)).data.summary.totalXP,50);
 await post({action:"import",index:0,completed:false,code:"must not overwrite",confirmMine:true});
 assert.equal((await request(api)).data.progress[0].draft,"print(1)");
 const adminLearning=await request("/api/owner","GET",undefined,owner);
 assert.equal(adminLearning.data.learning.completed,2);
 assert.equal(adminLearning.data.learning.imported,1);
 assert.equal(adminLearning.data.paths.find(p=>p.primary_skill==="python").learners,1);
 assert.equal((await post({action:"resume",index:99})).status,400);
 assert.equal((await post(null)).status,400);
 assert.equal((await request(api)).data.state.resume_lesson,1);
 // Concurrent retries must award a new checkpoint only once.
 for(let question=0;question<2;question++)await post({action:"reasoning",index:2,question,answer:content[2].checks[question].answer});
 await post({action:"drill",index:2,results:drills[2].cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}))});
 const race=await Promise.all([post({action:"checkpoint",index:2,choice:1}),post({action:"checkpoint",index:2,choice:1})]);
 assert.ok(race.every(r=>r.status===200));assert.equal(race.reduce((n,r)=>n+r.data.earnedXP,0),50);
 assert.equal((await request(rewards)).data.summary.totalXP,100);
 // Already-completed records from before rewards existed cannot receive retroactive XP.
 const old="2020-01-01T00:00:00.000Z";
 await db.prepare("INSERT INTO lesson_progress (user_id,lesson_id,reasoning_mask,drill_passed,completed_at,updated_at) VALUES (?,?,3,1,?,?)").bind("test-learner","python-foundations-1-4",old,old).run();
 assert.equal((await post({action:"checkpoint",index:3,choice:1})).data.earnedXP,0);
 assert.equal((await request(rewards)).data.summary.totalXP,100);
 const board="/api/v1/owner/leaderboard";
 assert.equal((await request(board)).status,403);
 assert.equal((await request(board,"GET",undefined,{})).status,403);
 const ranking=await request(board,"GET",undefined,owner);
 assert.equal(ranking.status,200);assert.equal(ranking.data.publicEnabled,false);
 assert.equal(ranking.data.rows[0].totalXP,100);assert.equal(ranking.data.rows[0].rank,1);
 assert.ok(!("email" in ranking.data.rows[0]));
 for(const metric of ["todayXP","weekXP","monthXP","totalXP","currentStreak","longestStreak"])assert.equal((await request(board+"?metric="+metric,"GET",undefined,owner)).status,200);
 assert.equal((await request(board+"?metric=invalid","GET",undefined,owner)).status,400);
 assert.equal((await mf.dispatchFetch(root+"/api/v1/leaderboard")).status,404);
 // Feedback privacy, owner replies, notifications and retries.
 const feedback="/api/v1/feedback",notifications="/api/v1/notifications";
 assert.equal((await request(feedback,"GET",undefined,{})).status,401);
 assert.equal((await request(feedback+"?owner=1")).status,403);
 const ticketId=crypto.randomUUID(),body={action:"create",id:ticketId,kind:"problem",subject:"Checkpoint stuck",body:"The code passed but reasoning is still incomplete.",context:"/learn?lessonId=python-foundations-1-1&private=discard",email:"fake@example.test"};
 assert.equal((await request(feedback,"POST",body,learner,"https://evil.test")).status,403);
 assert.equal((await request(feedback,"POST",body)).status,201);
 assert.equal((await request(feedback,"POST",body)).status,200,"Lost-response retry creates no duplicate ticket");
 const ownTicket=(await request(feedback+"?id="+ticketId)).data;
 assert.equal(ownTicket.ticket.email,"learner@example.test");assert.equal(ownTicket.ticket.context,"/learn?lessonId=python-foundations-1-1");assert.equal(ownTicket.messages.length,1);
 assert.equal((await request(feedback+"?id="+ticketId,"GET",undefined,other)).status,404);
 assert.equal((await request(feedback+"?owner=1&id="+ticketId,"GET",undefined,owner)).status,200);
 assert.equal((await request(feedback,"POST",{action:"status",id:ticketId,status:"resolved"})).status,403);
 assert.equal((await request(feedback,"POST",{action:"reply",id:ticketId,messageId:crypto.randomUUID(),body:"intrusion"},other)).status,404);
 const reply={action:"reply",id:ticketId,messageId:crypto.randomUUID(),body:"Please use Complete written reasoning, then retry the checkpoint."};
 assert.equal((await request(feedback,"POST",reply,owner)).status,200);
 assert.equal((await request(feedback,"POST",reply,owner)).status,200);
 assert.equal((await request(feedback+"?id="+ticketId)).data.messages.length,2);
 const inbox=(await request(notifications)).data;assert.ok(inbox.items.some(n=>n.id===reply.messageId));
 assert.ok(!(await request(notifications,"GET",undefined,other)).data.items.some(n=>n.id===reply.messageId));
 await request(notifications,"POST",{action:"read",id:reply.messageId},other);
 assert.equal((await request(notifications)).data.items.find(n=>n.id===reply.messageId).read_at,null);
 assert.equal((await request(notifications,"POST",{action:"read",id:reply.messageId})).status,200);
 assert.ok((await request(notifications)).data.items.find(n=>n.id===reply.messageId).read_at);
 const announcement={action:"publish",id:crypto.randomUUID(),title:"Test release",body:"A fictional local release announcement."};
 assert.equal((await request(notifications,"POST",announcement)).status,403);
 assert.equal((await request(notifications,"POST",announcement,owner)).status,200);
 assert.ok((await request(notifications,"GET",undefined,other)).data.items.some(n=>n.id===announcement.id));
 assert.equal((await request(feedback,"POST",{action:"status",id:ticketId,status:"resolved"},owner)).status,200);
 for(let n=0;n<4;n++)assert.equal((await request(feedback,"POST",{...body,id:crypto.randomUUID(),context:"https://evil.test/private"})).status,201);
 assert.equal((await request(feedback,"POST",{...body,id:crypto.randomUUID()})).status,429);
 assert.equal((await request(feedback)).data.tickets.length,5);
 console.log("Feedback checks passed: identity-derived email, private reports, owner-only status/reply, idempotent retry, recipient-only notifications, read isolation, announcements and report limit.");
 // Module boundary and permanent-ID requests, with independent account data.
 const moduleUser={"oai-authenticated-user-id":"module-learner","oai-authenticated-user-email":"module@example.test"};
 const modulePost=body=>request(api,"POST",body,moduleUser);
 const bank=JSON.parse(await readFile("lib/learning/module-assessment-bank.json","utf8"));
 const assessmentAPI="/api/v1/assessments";
 const assess=body=>request(assessmentAPI,"POST",body,moduleUser);
 async function passAssessment(id){
  const entry=bank.find(a=>a.moduleId===id);
  let response=await assess({action:"start",moduleId:id,name:"Tolu's Dev"});assert.equal(response.status,200,JSON.stringify(response));
  const initial=response.data;
  const retry=(await assess({action:"start",moduleId:id,name:"Changed name"})).data;
  assert.equal(retry.trace,initial.trace);assert.equal(retry.learnerName,"Tolu's Dev");
  assert.ok(!("answer" in initial)&&!initial.questions.some(q=>"hint" in q));
  const trace=entry.variants.find(v=>v.code===initial.trace);
  assert.equal((await assess({action:"answer",moduleId:id,task:0,answer:"wrong"})).status,422);
  assert.equal((await assess({action:"answer",moduleId:id,task:0,answer:trace.answer})).status,200);
  for(let task=1;task<4;task++){
   const choice=initial.questions[task-1].options.indexOf(entry.questions[task-1].options[0]);
   assert.equal((await assess({action:"answer",moduleId:id,task,choice})).status,200);
  }
  let saved=(await request(assessmentAPI+"?module="+id,"GET",undefined,moduleUser)).data;
  assert.equal(saved.passedMask,15);assert.equal(saved.completedAt,null);
  const current=curriculum.modules.findIndex(m=>m.id===id), next=curriculum.modules[current+1];
  if(next)assert.equal((await modulePost({action:"resume",lessonId:next.lessons[0].id})).status,403,"Four tasks must not open next module");
  const results=saved.drill.cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}));
  assert.equal((await assess({action:"drill",moduleId:id,code:"# draft",revision:0,results:[]})).status,422);
  assert.equal((await assess({action:"draft",moduleId:id,code:"# first",revision:0})).status,200);
  assert.equal((await assess({action:"drill",moduleId:id,code:"# stale",revision:0,results})).status,409);
  const final={action:"drill",moduleId:id,code:"# tested",revision:1,results};
  const done=await assess(final);assert.equal(done.status,200);assert.equal(done.data.passedMask,31);assert.ok(done.data.completedAt);
  const again=await assess(final);assert.equal(again.status,200);assert.equal(again.data.completedAt,done.data.completedAt);assert.equal(again.data.revision,done.data.revision);
  if(next)assert.equal((await modulePost({action:"resume",lessonId:next.lessons[0].id})).status,200,"Five saved passes must open next module");
 }
 assert.equal((await request(assessmentAPI+"?module=python-foundations-1","GET",undefined,{})).status,401);
 assert.equal((await assess({action:"start",moduleId:"python-foundations-1",name:"Dev"})).status,403);

 await modulePost({action:"focus",skill:"python"});
 const second=curriculum.modules.find(m=>m.id==="python-repetition-2");
 assert.equal((await modulePost({action:"resume",lessonId:second.lessons[0].id})).status,403);
 assert.equal((await modulePost({action:"resume",lessonId:"missing"})).status,400);
 for(let i=0;i<6;i++)assert.equal((await modulePost({action:"import",index:i,completed:true,code:"# earlier work",confirmMine:true})).status,200);
 assert.equal((await modulePost({action:"resume",lessonId:second.lessons[0].id})).status,403);
 await passAssessment("python-foundations-1");
 assert.equal((await modulePost({action:"import",lessonId:second.lessons[0].id,completed:true,code:"",confirmMine:true})).status,400);
 for(const lesson of second.lessons){
  const resume=await modulePost({action:"resume",lessonId:lesson.id});assert.equal(resume.status,200);assert.equal(resume.data.state.resume_lesson_id,lesson.id);
  assert.equal((await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).status,422);
  assert.equal((await modulePost({action:"draft",lessonId:lesson.id,code:"# persistent loop draft",revision:0})).status,200);
  assert.equal((await modulePost({action:"draft",lessonId:lesson.id,code:"# stale draft",revision:0})).status,409);
  const reports=lesson.drill.cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}));
  assert.equal((await modulePost({action:"drill",lessonId:lesson.id,results:reports})).status,200);
  for(let q=0;q<lesson.content.checks.length;q++){
   if(q===2)assert.equal((await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).status,422);
   assert.equal((await modulePost({action:"reasoning",lessonId:lesson.id,question:q,answer:lesson.content.checks[q].answer})).status,200);
  }
  const result=await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct});assert.equal(result.status,200);assert.equal(result.data.earnedXP,50);
  assert.ok(result.data.progress.find(p=>p.lesson_id===lesson.id).completed_at);
  assert.equal((await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).data.earnedXP,0);
 }
 const afterModules=(await request(api,"GET",undefined,moduleUser)).data;
 assert.equal(afterModules.progress.filter(p=>p.completed_at).length,11);
 assert.equal(afterModules.state.resume_lesson_id,second.lessons.at(-1).id);
 assert.ok(!(await request(api)).data.progress.some(p=>p.lesson_id===second.projectLessonId));
 assert.equal((await request(rewards,"GET",undefined,moduleUser)).data.summary.totalXP,250);
 await passAssessment(second.id);
 // Continue through every newly published prerequisite and checkpoint.
 for(const module of curriculum.modules.slice(3)){
  for(const lesson of module.lessons){
   assert.equal((await modulePost({action:"resume",lessonId:lesson.id})).status,200,lesson.id);
   const reports=lesson.drill.cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}));
   const drilled=await modulePost({action:"drill",lessonId:lesson.id,results:reports});assert.equal(drilled.status,200);
   assert.equal(drilled.data.progress.find(p=>p.lesson_id===lesson.id).reasoning_mask,0);
   assert.equal((await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).status,422,"Code alone must not bypass reasoning");
   for(let q=0;q<lesson.content.checks.length;q++)assert.equal((await modulePost({action:"reasoning",lessonId:lesson.id,question:q,answer:lesson.content.checks[q].answer})).status,200);
   const saved=(await request(api,"GET",undefined,moduleUser)).data.progress.find(p=>p.lesson_id===lesson.id);
   assert.equal(saved.reasoning_mask,(1<<lesson.content.checks.length)-1);assert.equal(saved.drill_passed,1);
   const done=await modulePost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct});assert.equal(done.status,200,lesson.id);assert.equal(done.data.earnedXP,50);
  }  await passAssessment(module.id);
 }
 // Reproduce the reported foundation drill -> reasoning -> checkpoint journey.
 const tester={"oai-authenticated-user-id":"checkpoint-regression","oai-authenticated-user-email":"checkpoint@example.test"};
 const testerPost=body=>request(api,"POST",body,tester);
 const foundation=curriculum.courseLessons[0],id=foundation.id;
 const validReports=foundation.drill.cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}));
 const rowFrom=response=>response.data.progress.find(p=>p.lesson_id===id);
 await testerPost({action:"focus",skill:"python"});
 await testerPost({action:"draft",lessonId:id,code:"# newer work in another tab",revision:0});
 const attempt={action:"drill",lessonId:id,code:"# tested code",revision:0,results:validReports};
 assert.equal((await testerPost(attempt)).status,409,"A stale tested draft must not overwrite another tab");
 let persisted=rowFrom(await request(api,"GET",undefined,tester));
 assert.equal(persisted.drill_passed,0);assert.equal(persisted.draft,"# newer work in another tab");
 assert.equal((await testerPost({...attempt,revision:1,results:[]})).status,422);
 assert.equal(rowFrom(await request(api,"GET",undefined,tester)).revision,1,"Invalid results cannot change the draft");
 const saved=await testerPost({...attempt,revision:1});assert.equal(saved.status,200);
 assert.equal(rowFrom(saved).drill_passed,1);assert.equal(rowFrom(saved).draft,attempt.code);assert.equal(rowFrom(saved).revision,2);
 // A response lost after commit can be retried without rerunning Python or incrementing the revision.
 const retried=await testerPost({...attempt,revision:1});assert.equal(retried.status,200);assert.equal(rowFrom(retried).revision,2);
 assert.equal((await testerPost({action:"checkpoint",lessonId:id,choice:foundation.lesson.correct})).status,422);
 await testerPost({action:"reasoning",lessonId:id,question:0,answer:foundation.content.checks[0].answer});
 assert.equal((await testerPost({action:"checkpoint",lessonId:id,choice:foundation.lesson.correct})).status,422,"One reasoning answer is insufficient");
 for(let q=1;q<foundation.content.checks.length;q++)await testerPost({action:"reasoning",lessonId:id,question:q,answer:foundation.content.checks[q].answer});
 persisted=rowFrom(await request(api,"GET",undefined,tester));
 assert.equal(persisted.reasoning_mask,curriculum.requiredMask(0));assert.equal(persisted.drill_passed,1);
 const checked=await testerPost({action:"checkpoint",lessonId:id,choice:foundation.lesson.correct});
 assert.equal(checked.status,200);assert.ok(rowFrom(checked).completed_at);assert.equal(checked.data.earnedXP,50);
 assert.equal((await testerPost({action:"checkpoint",lessonId:id,choice:foundation.lesson.correct})).data.earnedXP,0);
 assert.equal((await testerPost({action:"resume",lessonId:curriculum.courseLessons[1].id})).status,200,"Next lesson unlocks after saved checkpoint");
 console.log("Reported checkpoint flow passed: atomic drill save, stale draft protection, lost-response retry, partial reasoning gate, reload, checkpoint and next lesson.");
 const starterUser={"oai-authenticated-user-id":"starter-learner","oai-authenticated-user-email":"starter@example.test"};
 const starterPost=body=>request(api,"POST",body,starterUser);
 const starting=await starterPost({action:"focus",skill:"python"});
 assert.equal(starting.data.state.resume_lesson_id,"python-start-hello");
 assert.equal((await starterPost({action:"resume",lessonId:"python-start-card"})).status,403);
 const intro=curriculum.modules.find(m=>m.id==="python-start");
 for(const lesson of intro.lessons){
  assert.equal((await starterPost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).status,422);
  for(let q=0;q<lesson.content.checks.length;q++)assert.equal((await starterPost({action:"reasoning",lessonId:lesson.id,question:q,answer:lesson.content.checks[q].answer})).status,200);
  assert.equal((await starterPost({action:"drill",lessonId:lesson.id,...(lesson.id==='python-start-hello'?{code:'print("Hello")',revision:0}:{}),results:lesson.drill.cases.map(c=>({passed:true,error:null,issues:[],actual:c.expected}))})).status,200);
  assert.equal((await starterPost({action:"checkpoint",lessonId:lesson.id,choice:lesson.lesson.correct})).data.earnedXP,50);
 }
 assert.equal((await request(api,"GET",undefined,starterUser)).data.state.resume_lesson_id,"python-foundations-1-1");
 assert.equal((await starterPost({action:"checkpoint",lessonId:"python-start-card",choice:0})).data.earnedXP,0);
 assert.equal((await request(rewards,"GET",undefined,starterUser)).data.summary.totalXP,150);
 // Existing learners' path switching must not replace their saved position with the new intro.
 await modulePost({action:"focus",skill:"design"});await modulePost({action:"focus",skill:"python"});
 assert.equal((await request(api,"GET",undefined,moduleUser)).data.state.resume_lesson_id,curriculum.courseLessons.at(-1).id);
 await verifyProjects({request,db,owner,learner,moduleUser});
 await verifyMilestone({request,db,owner,learner,moduleUser});
 const arenaAPI='/api/v1/arena',arenaId='arena-python-3';
 const publicArena=await request(arenaAPI,'GET',undefined,{});
 assert.equal(publicArena.status,200);assert.equal(publicArena.data.signedIn,false);assert.ok(publicArena.data.challenges.every(c=>!c.ready));
 assert.equal((await request(arenaAPI,'POST',{action:'draft',id:arenaId,code:'pass',revision:0},learner)).status,403);
 assert.equal((await request(arenaAPI,'POST',{action:'draft',id:arenaId,code:'pass',revision:0},moduleUser,'https://evil.test')).status,403);
 const arenaReady=await request(arenaAPI,'GET',undefined,moduleUser);
 assert.equal(arenaReady.status,200);assert.equal(arenaReady.data.challenges.length,8);
 assert.ok(arenaReady.data.challenges.every(c=>c.ready));
 assert.equal((await request(arenaAPI,'POST',{action:'check',id:arenaId,code:'bad',revision:0,results:[]},moduleUser)).status,422);
 const arenaDraft=await request(arenaAPI,'POST',{action:'draft',id:arenaId,code:'# saved',revision:0},moduleUser);
 assert.equal(arenaDraft.status,200);assert.equal(arenaDraft.data.challenges[0].draft,'# saved');
 const reports=[true,true,false,false,false,false,false,false,false].map(passed=>({passed:true,error:null,issues:[],actual:passed?'True':'False'}));
 assert.equal((await request(arenaAPI,'POST',{action:'check',id:arenaId,code:'# stale',revision:0,results:reports},moduleUser)).status,409);
 const arenaPass=await request(arenaAPI,'POST',{action:'check',id:arenaId,code:'# solution',revision:1,results:reports},moduleUser);
 assert.equal(arenaPass.status,200);assert.ok(arenaPass.data.challenges[0].passedAt);
 assert.equal((await request(arenaAPI,'POST',{action:'check',id:arenaId,code:'# solution',revision:1,results:reports},moduleUser)).data.challenges[0].passedAt,arenaPass.data.challenges[0].passedAt);
 assert.equal((await request(arenaAPI,'GET',undefined,learner)).data.challenges[0].passedAt,null);
 console.log('Python Arena API passed: gated access, origin, CAS drafts, case report, retry and account isolation.');
 const mediaResponse=await request("/api/v1/media");assert.equal(mediaResponse.status,200);assert.ok(mediaResponse.data.videos.every(v=>v.status==="published"&&!v.brief));
 const unauthorizedMedia=await mf.dispatchFetch(root+"/admin/media",{headers:learner});assert.ok((await unauthorizedMedia.text()).includes("Owner access required"));
 const authorizedMedia=await mf.dispatchFetch(root+"/admin/media",{headers:owner});assert.ok((await authorizedMedia.text()).includes("Visual lesson production"));
 for(const path of ["/","/welcome","/start","/learn","/profile","/newsletter","/admin","/privacy","/explore","/explore/python","/explore/gis","/curriculum/python","/my-learning","/practice","/milestones/python-7","/projects","/admin/projects","/assessment","/appearance","/feedback","/admin/feedback","/updates"]){
  const r=await mf.dispatchFetch(root+path);assert.equal(r.status,200,path);const html=await r.text();assert.ok(html.includes("Nath"),path);
 }
 assert.equal((await mf.dispatchFetch(root+"/explore/not-a-skill")).status,404);
 console.log("Platform checks passed: migrations, identity isolation, onboarding preference preservation, media access, path switching, prerequisite and answer validation, draft persistence/conflicts, repeat checkpoints, legacy imports, owner aggregates, consent, newsletter, all new course checkpoints 25 module assessments and 22 page renders.");
}finally{await mf.dispose()}
