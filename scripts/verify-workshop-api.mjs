import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const wranglerRequire = createRequire(require.resolve("wrangler/package.json"));
const { Miniflare } = wranglerRequire("miniflare");
const moduleFiles = (await readdir("dist/server", { recursive: true })).filter(
  (path) => /\.m?js$/.test(path) && path !== "index.js",
);
const mf = new Miniflare({
  modulesRoot: resolve("dist/server"),
  modules: ["index.js", ...moduleFiles].map((path) => ({
    type: "ESModule",
    path: resolve("dist/server", path),
  })),
  compatibilityDate: "2026-05-15",
  compatibilityFlags: ["nodejs_compat"],
  d1Databases: ["DB"],
  cf: false,
});
const root = "https://nathlab.test";
const learner = {
  "oai-authenticated-user-id": "path-learner",
  "oai-authenticated-user-email": "path@example.test",
};
const owner = {"oai-authenticated-user-id":"preview-owner","oai-authenticated-user-email":"ajibolaseyi.62@gmail.com"};
async function request(path, method = "GET", body, identity = learner, origin = root) {
  const response = await mf.dispatchFetch(root + path, {
    method,
    headers: {
      ...identity,
      ...(["POST", "PATCH"].includes(method)
        ? { "Content-Type": "application/json", Origin: origin }
        : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    data = raw;
  }
  return { status: response.status, data };
}
try {
  const db = await mf.getD1Database("DB");
  for (const file of (await readdir("drizzle")).filter((f) => f.endsWith(".sql")).sort()) {
    if (file.startsWith("0003_"))
      await db.prepare("INSERT INTO learning_state (user_id,resume_lesson,updated_at) VALUES ('migration-learner',5,'2026-01-01')").run();
    if (file.startsWith("0005_")) {
      await db.prepare("INSERT INTO learning_state(user_id,primary_skill,resume_lesson,updated_at) VALUES('gate-legacy','python',6,'2026-01-01')").run();
      await db.prepare("INSERT INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES('gate-legacy','python-foundations-1-6','2026-01-01','2026-01-01')").run();
    }
    const migration = await readFile("drizzle/" + file, "utf8");
    for (const sql of migration.split("--> statement-breakpoint").map((x) => x.trim()).filter(Boolean))
      await db.prepare(sql).run();
  }
  const preview = "/api/v1/owner/preview";
  assert.equal((await request(preview,"GET",undefined,{})).status,403);
  assert.equal((await request(preview)).status,403);
  assert.equal((await request(preview,"POST",{},owner)).status,400,"Owner preview supports the read-only lab-check POST; an empty action is rejected without writes.");
  const beforePreview = await db.prepare("SELECT count(*) AS n FROM lesson_progress").first();
  const inventory = await request(preview,"GET",undefined,owner);
  assert.equal(inventory.status,200);
  assert.deepEqual(inventory.data.tracks.map(t=>t.moduleCount),[26,16,17,16,16]);
  const cyberPreview = await request(preview+"?skill=cybersecurity&module=cybersecurity-workshop-16","GET",undefined,owner);
  assert.equal(cyberPreview.status,200);
  assert.equal(cyberPreview.data.module.checks.length,5);
  assert.ok(cyberPreview.data.module.lab.data.includes("duplicate"));
  const aiPreview = await request(preview+"?skill=ai&module=ai-workshop-17","GET",undefined,owner);
  assert.equal(aiPreview.status,200);
  assert.equal(aiPreview.data.module.checks.length,5);
  assert.equal(aiPreview.data.module.lab.simulation.type,'regression');
  assert.equal((await request(preview+"?skill=ai&module=ai-workshop-17")).status,403);
  const pyPreview = await request(preview+"?skill=python&module=python-foundations-1&lesson=python-foundations-1-1","GET",undefined,owner);
  assert.equal(pyPreview.status,200);
  assert.ok(pyPreview.data.lesson.drill.cases.length>0);
  assert.equal((await request(preview+"?skill=cybersecurity&module=nope","GET",undefined,owner)).status,404);
  assert.deepEqual(await db.prepare("SELECT count(*) AS n FROM lesson_progress").first(),beforePreview);
  assert.equal((await request("/api/v1/paths?skill=web", "GET", undefined, {})).data.signedIn, false);
  assert.equal((await request("/api/v1/paths?skill=unknown")).status, 404);
  assert.equal((await request("/api/v1/learning", "POST", { action: "focus", skill: "cybersecurity" })).status, 200);
  let state = (await request("/api/v1/paths?skill=cybersecurity")).data;
  assert.deepEqual(state.unlocked, ["cybersecurity-workshop-1"]);
  const draft = "My risk register identifies an asset, weakness, threat event, impact and control. I tested the ranking and recorded residual risk.";
  assert.equal((await request("/api/v1/paths", "POST", { action: "draft", moduleId: "cybersecurity-workshop-1", draft, revision: 0 }, learner, "https://evil.test")).status, 403);
  let saved = await request("/api/v1/paths", "POST", { action: "draft", moduleId: "cybersecurity-workshop-1", draft, revision: 0 });
  assert.equal(saved.status, 200);
  const revision = saved.data.progress[0].revision;
  assert.equal((await request("/api/v1/paths", "POST", { action: "checkpoint", moduleId: "cybersecurity-workshop-1", draft, revision, answers: [2, 2, 2, 2, 2], practiceConfirmed: true })).status, 422);
  const passed = await request("/api/v1/paths", "POST", { action: "checkpoint", moduleId: "cybersecurity-workshop-1", draft, revision, answers: [1, 1, 1, 1, 1], practiceConfirmed: true });
  assert.equal(passed.status, 200);
  assert.equal(passed.data.earnedXP, 50);
  assert.ok(passed.data.unlocked.includes("cybersecurity-workshop-2"));
  assert.equal((await request("/api/v1/paths", "POST", { action: "checkpoint", moduleId: "cybersecurity-workshop-1", draft, revision: passed.data.progress[0].revision, answers: [1, 1, 1, 1, 1], practiceConfirmed: true })).data.earnedXP, 0);
  const isolated = (await request("/api/v1/paths?skill=cybersecurity", "GET", undefined, {
    "oai-authenticated-user-id": "other-path-learner",
    "oai-authenticated-user-email": "other@example.test",
  })).data;
  assert.equal(isolated.progress.length, 0);
  const project = await request("/api/v1/projects?module=cybersecurity-workshop-1");
  assert.equal(project.status, 200);
  assert.equal(project.data.canEdit, true);
  assert.equal(project.data.canSubmit, true);
  // New subject-specific material uses the same authenticated checkpoint and
  // persistence boundary as the earlier Cybersecurity workshop.
  const bank = JSON.parse(await readFile("lib/paths/workshops.json", "utf8"));
  for (const skill of ["ai", "web", "design"]) {
    const module = bank.find(row => row.skillId === skill);
    assert.equal((await request("/api/v1/learning", "POST", { action: "focus", skill })).status, 200);
    const before = (await request("/api/v1/paths?skill=" + skill)).data;
    assert.ok(before.unlocked.includes(module.id));
    const notes = "I completed the supplied scenario, compared expected and actual behavior, and documented a meaningful limitation in my result.";
    const wrong = module.checks.map(check => (check.correct + 1) % check.options.length);
    const rejected = await request("/api/v1/paths", "POST", {action:"checkpoint",moduleId:module.id,draft:notes,revision:0,answers:wrong,practiceConfirmed:true});
    assert.equal(rejected.status, 422);
    assert.equal(rejected.data.feedback.length, module.checks.length);
    const saved = await request("/api/v1/paths", "POST", {action:"draft",moduleId:module.id,draft:notes,revision:0});
    assert.equal(saved.status, 200);
    assert.equal((await request("/api/v1/paths?skill="+skill)).data.progress[0].draft, notes);
    const result = await request("/api/v1/paths", "POST", {action:"checkpoint",moduleId:module.id,draft:notes,revision:saved.data.progress[0].revision,answers:module.checks.map(check=>check.correct),practiceConfirmed:true});
    assert.equal(result.status, 200);
    assert.equal(result.data.earnedXP, 50);
    assert.ok(result.data.unlocked.includes(skill+"-workshop-2"));
    assert.ok((await request("/api/v1/paths?skill="+skill)).data.progress[0].completed_at);
    const project = await request("/api/v1/projects?module="+module.id);
    assert.equal(project.status,200);assert.equal(project.data.canSubmit,true);
    if(skill==='ai'){
      assert.equal(module.checks.length,5);
      assert.ok(module.lab.data.includes('Fictional'));
      assert.equal((await request("/api/v1/projects?module=ai-workshop-17")).data.canEdit,false);
      const again=await request("/api/v1/paths?skill=ai");
      assert.ok(again.data.progress[0].completed_at);
      const other=await request("/api/v1/paths?skill=ai","GET",undefined,{"oai-authenticated-user-id":"ai-isolated","oai-authenticated-user-email":"ai@example.test"});
      assert.equal(other.data.progress.length,0);
    }
  }
  for(const skill of ['web','design']){
    await request('/api/v1/learning','POST',{action:'focus',skill});
    const module=bank.find(row=>row.id===skill+'-workshop-11');
    const answers=module.checks.map(check=>check.correct);
    assert.equal((await request('/api/v1/paths','POST',{action:'draft',moduleId:module.id,draft:'Unfinished work to be saved after prerequisites are met.',revision:0})).status,403);
    for(let i=2;i<=10;i++)await db.prepare("INSERT INTO lesson_progress(user_id,lesson_id,completed_at,updated_at) VALUES(?,?,?,?)").bind('path-learner',skill+'-workshop-'+i,'2026-01-01','2026-01-01').run();
    assert.ok((await request('/api/v1/paths?skill='+skill)).data.unlocked.includes(module.id));
    const source=skill==='web'?'<main><h1>Portfolio</h1><nav><a href="#projects">Projects</a></nav><section id="projects"><article>Source and tests</article><article>My contribution</article></section></main>':JSON.stringify({kind:'design-artifact',version:1,selectedIssues:module.designCase.issues.map(issue=>issue.id),rationale:'I prioritize the task barrier and explain the supplied observation, alternative and trade-off. No real research is claimed.',flow:'Choose session, enter details, review; invalid input retains values and gives a correction before retry.',testPlan:'Ask a consenting participant to find a suitable session without coaching, record assistance and repeat the same task after one change.'});
    if(skill==='design')for(const draft of ['null','{}','Some generic notes that do not contain the required design artifact.'])assert.equal((await request('/api/v1/paths','POST',{action:'checkpoint',moduleId:module.id,draft,revision:0,answers,practiceConfirmed:true})).status,422);
    const saved=await request('/api/v1/paths','POST',{action:'draft',moduleId:module.id,draft:source,revision:0});assert.equal(saved.status,200);
    const record=saved.data.progress.find(row=>row.lesson_id===module.id);
    assert.equal((await request('/api/v1/paths?skill='+skill)).data.progress.find(row=>row.lesson_id===module.id).draft,source);
    assert.equal((await request('/api/v1/projects?module='+module.id)).data.canSubmit,false);
    const passed=await request('/api/v1/paths','POST',{action:'checkpoint',moduleId:module.id,draft:source,revision:record.revision,answers,practiceConfirmed:true});assert.equal(passed.status,200);assert.equal(passed.data.earnedXP,50);
    assert.ok(passed.data.unlocked.includes(skill+'-workshop-12'));
    assert.equal((await request('/api/v1/paths','POST',{action:'checkpoint',moduleId:module.id,draft:source,revision:record.revision,answers,practiceConfirmed:true})).data.earnedXP,0);
    assert.equal((await request('/api/v1/projects?module='+module.id)).data.canSubmit,true);
    const other=await request('/api/v1/paths?skill='+skill,'GET',undefined,{'oai-authenticated-user-id':'v25-other','oai-authenticated-user-email':'other@example.test'});assert.equal(other.data.progress.length,0);
    const focusBefore=(await request('/api/v1/paths?skill='+skill)).data.primarySkill;
    assert.equal((await request('/paths/'+(skill==='web'?'design':'web'))).status,200);
    assert.equal((await request('/api/v1/paths?skill='+skill)).data.primarySkill,focusBefore);
    const ownerBefore=await db.prepare('SELECT count(*) AS n FROM lesson_progress').first();
    const inspection=await request(preview+'?skill='+skill+'&module='+skill+'-workshop-16','GET',undefined,owner);assert.equal(inspection.status,200);assert.equal(inspection.data.module.checks.length,5);
    assert.deepEqual(await db.prepare('SELECT count(*) AS n FROM lesson_progress').first(),ownerBefore);
  }
  for (const [path, visible] of [
    ["/curriculum/python", "Python"],
    ["/explore/cybersecurity", "Cybersecurity"],
    ["/explore/ai", "Artificial Intelligence"],
    ["/explore/web", "Web Development"],
    ["/explore/design", "UI/UX Design"],
  ]) {
    const page = await request(path);
    assert.equal(page.status, 200, path);
    assert.match(page.data, new RegExp(visible.replace("/", "\\/")), path);
  }
  for (const path of ["/paths/cybersecurity", "/paths/ai", "/paths/web", "/paths/design", "/paths/web/web-workshop-1", "/paths/ai/ai-workshop-2", "/paths/ai/ai-workshop-17"])
    assert.equal((await request(path)).status, 200, path);
  console.log("Workshop API passed: owner preview authorization/read-only, auth, isolation, draft CAS, checkpoint, XP, unlock, project gate and five track routes.");
} finally {
  await mf.dispose();
}
