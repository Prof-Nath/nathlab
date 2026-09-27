import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {curriculum,navigation} from "./load-course-source.mjs";
const {modules,courseLessons,lessonId,lessonIndex,requiredMask}=curriculum;
const files=JSON.parse(await readFile("public/drills/catalog.json","utf8"));
const drills=(await Promise.all(files.map(file=>readFile("public"+file,"utf8").then(JSON.parse)))).flat();
const known=new Set(),usedDrills=new Set();
for(const module of modules){
 assert.ok(module.lessons.length>0);assert.ok(module.lessons.some(l=>l.id===module.projectLessonId));
 for(const entry of module.lessons){
  assert.ok(entry.id&&!known.has(entry.id),"Duplicate lesson ID");
  for(const prerequisite of entry.prerequisites)assert.ok(known.has(prerequisite),"Prerequisite must exist earlier, preventing cycles");
  assert.equal(entry.moduleId,module.id);assert.equal(entry.skillId,module.skillId);
  assert.ok(entry.drill&&!usedDrills.has(entry.drill.id),"Missing or duplicate drill");
  assert.deepEqual(entry.drill,drills.find(d=>d.id===entry.drill.id),"Browser and lesson drills differ");
  assert.ok(entry.lesson.objectives.length>=2&&entry.lesson.minutes>0);
  assert.ok(Number.isInteger(entry.lesson.correct)&&entry.lesson.correct>=0&&entry.lesson.correct<entry.lesson.options.length);
  assert.ok(entry.content.checks.length>=1&&entry.content.checks.length<=8,"Reasoning count must fit the supported mask");
  assert.ok(entry.content.sections.length&&entry.content.examples.length&&entry.content.guided.solution&&entry.content.assignment&&entry.content.rubric.length);
  assert.ok(entry.content.sources.every(pair=>pair.length===2&&pair[1].startsWith("https://")));
  for(const c of entry.drill.cases)assert.ok(typeof c.expected==="string"&&Array.isArray(c.inputs)&&c.setup);
  assert.ok(entry.drill.cases.length>0,"A drill needs cases");
  if(module.id==="python-repetition-2")assert.ok(entry.drill.cases.length>=3,"New parameterized tasks need boundary tests");
  known.add(entry.id);usedDrills.add(entry.drill.id);
 }
}
assert.equal(usedDrills.size,drills.length,"Every browser drill must belong to a lesson");
for(let i=0;i<6;i++)assert.equal(lessonId(i),"python-foundations-1-"+(i+1),"Existing progress IDs must remain unchanged");
const last=lessonIndex("python-repetition-2-project");assert.equal(requiredMask(last),7,"The project needs all three reasoning checks");
const fixture={signedIn:true,state:{primary_skill:"python",gate_floor:2,resume_lesson:0,resume_lesson_id:lessonId(6)},progress:courseLessons.slice(0,6).map(l=>({lesson_id:l.id,completed_at:"2026-01-01"}))};
assert.equal(navigation.resumeIndex(fixture),6,"Stable resume ID takes precedence over legacy numeric position");
const newLearner={...fixture,state:{...fixture.state,gate_floor:1}};
assert.equal(navigation.lessonStatus(newLearner,6).unlocked,false,"Lesson completion alone must not bypass a module assessment");
assert.equal(navigation.lessonStatus({...newLearner,assessments:[{module_id:"python-foundations-1",passed_mask:15,completed_at:null}]},6).unlocked,false);
assert.equal(navigation.lessonStatus({...newLearner,assessments:[{module_id:"python-foundations-1",passed_mask:31,completed_at:"2026-01-01"}]},6).unlocked,true);
assert.equal(navigation.lessonStatus(fixture,6).unlocked,true);assert.equal(navigation.lessonStatus(fixture,7).unlocked,false);
assert.equal(navigation.lessonStatus({...fixture,state:{...fixture.state,primary_skill:"design"}},6).unlocked,false);
assert.equal(navigation.lessonStatus(null,0).unlocked,true);assert.equal(navigation.lessonStatus(null,6).unlocked,false);
assert.match(navigation.lessonLink(6),/lessonId=python-repetition-2-for/);
assert.equal(lessonIndex("missing"),-1);
const startIndex=lessonIndex(curriculum.firstLessonId);
assert.equal(navigation.resumeIndex(null),startIndex);
assert.equal(curriculum.adjacentLessonIndex(lessonIndex("python-start-card"),1),0);
assert.equal(curriculum.adjacentLessonIndex(10,1),lessonIndex("python-text-3-slices"),"Module 2 should continue to Module 3");
assert.equal(curriculum.adjacentLessonIndex(courseLessons.length-1,1),-1);
assert.equal(navigation.lessonStatus(null,startIndex).unlocked,true);
assert.equal(navigation.lessonStatus(null,startIndex+1).unlocked,false);
console.log(`Curriculum checks passed: ${modules.length} modules, ${courseLessons.length} stable lessons, prerequisites, content requirements, drill mapping and saved positions.`);

// Planning data must not leak unfinished modules into lessons or saved progress.
const roadmap=JSON.parse(await readFile("lib/learning/python-roadmap.json","utf8"));
const plannedIds=new Set(),sourceIds=new Set(roadmap.sources.map(s=>s.id));
assert.equal(roadmap.modules.length,26);
for(const [number,module] of roadmap.modules.entries()){
 assert.equal(module.number,number);assert.ok(!plannedIds.has(module.id));
 assert.ok(roadmap.phases.some(p=>p.id===module.phase));
 for(const prerequisite of module.prerequisites)assert.ok(plannedIds.has(prerequisite),"Roadmap prerequisites must precede the module");
 for(const ref of module.sources)assert.ok(sourceIds.has(ref),"Missing curriculum source");
 assert.ok(module.outcomes.length>=3&&module.drills.length>=3&&module.project.criteria.length>=3);
 assert.ok(["browser","browser-upgrade","local"].includes(module.environment));
 assert.ok(modules.some(m=>m.id===module.id),"Course module missing");
 plannedIds.add(module.id);
}
for(const module of modules)assert.ok(plannedIds.has(module.id),"Published module missing from curriculum map");
console.log("Roadmap checks passed: Start Here + 25 core modules, ordered preparation, references and explicit planned/published boundary.");
