import { enforce, access } from '@/lib/billing/server';
import { milestone7 } from "@/lib/learning/milestone-7";
import { milestoneState } from "@/lib/learning/milestone-server";
import {
  database,
  identity,
  owner,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { modules } from "@/lib/learning/curriculum";
import { gateState, canStudyModule } from "@/lib/learning/gate-server";
import { emptyProject, validProjectContent } from "@/lib/projects";
import { uuid, textValue } from "@/lib/feedback";
import { workshopById } from "@/lib/paths/content";
import { pathFor, pathHref } from "@/lib/paths/catalog";
import { arena } from "@/lib/learning/arena";
import { coreModules } from "@/lib/learning/module-gates";
import { labById } from "@/lib/labs/catalog";
import { labAccess } from "@/lib/labs/server";
import { evaluateLab } from "@/lib/labs/evaluate";
export const dynamic = "force-dynamic";
function unpack(row: Record<string, unknown>) {
  return {
    ...row,
    content: JSON.parse(String(row.content)),
    rubric: JSON.parse(String(row.rubric)),
    review_checks: JSON.parse(String(row.review_checks)),
  };
}
async function pathWorkspace(uid: string, moduleId: string, page = 0) {
  const challenge=arena.find(a=>a.id===moduleId&&a.reviewRequired);
  if(challenge){
    const db=database();const [focus,progress,assessments,draft,history,pending,saved]=await Promise.all([
      gateState(uid),db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL").bind(uid).all(),
      db.prepare("SELECT module_id FROM module_assessments WHERE user_id=? AND completed_at IS NOT NULL").bind(uid).all(),
      db.prepare("SELECT content,revision FROM project_drafts WHERE user_id=? AND module_id=?").bind(uid,moduleId).first(),
      db.prepare("SELECT * FROM project_submissions WHERE user_id=? AND module_id=? ORDER BY created_at DESC,id DESC LIMIT 11 OFFSET ?").bind(uid,moduleId,page*10).all(),
      db.prepare("SELECT id FROM project_submissions WHERE user_id=? AND module_id=? AND status='submitted' LIMIT 1").bind(uid,moduleId).first(),
      db.prepare("SELECT draft FROM milestone_progress WHERE user_id=? AND milestone_id=?").bind(uid,moduleId).first(),
    ]);
    const done=new Set(progress.results.map(p=>p.lesson_id)),assessed=new Set(assessments.results.map(a=>a.module_id));
    const canEdit=focus?.primary_skill==='python'&&coreModules.slice(0,challenge.after).every(m=>m.lessons.every(l=>done.has(l.id))&&assessed.has(m.id));
    return {moduleId,skillId:'python',artifactLabel:'Python challenge source',title:challenge.title,brief:challenge.drill.brief,briefHref:'/arena/python',rubric:['Source meets the stated requirements and edge cases','Explain the algorithm and preserve input data','Include reproducible tests, limitations and assistance disclosure'],beginner:false,canEdit,canSubmit:canEdit,draft:draft?{content:JSON.parse(String(draft.content)),revision:Number(draft.revision)}:{content:{...emptyProject,code:String(saved?.draft??'')},revision:0},submissions:history.results.slice(0,10).map(unpack),hasMore:history.results.length>10,pending:!!pending};
  }
  const lab = labById(moduleId);
  if (lab) {
    const db=database();
    const [canEdit,draft,history,pending]=await Promise.all([
      labAccess(uid,lab),
      db.prepare("SELECT content,revision FROM project_drafts WHERE user_id=? AND module_id=?").bind(uid,moduleId).first(),
      db.prepare("SELECT * FROM project_submissions WHERE user_id=? AND module_id=? ORDER BY created_at DESC,id DESC LIMIT 11 OFFSET ?").bind(uid,moduleId,page*10).all(),
      db.prepare("SELECT id FROM project_submissions WHERE user_id=? AND module_id=? AND status='submitted' LIMIT 1").bind(uid,moduleId).first(),
    ]);
    const content=draft?JSON.parse(String(draft.content)):emptyProject;
    return {moduleId,skillId:lab.skill,artifactLabel:"Lab artifact (saved JSON)",title:lab.title,brief:lab.task,briefHref:"/labs?lab="+lab.id,rubric:lab.rubric,beginner:false,canEdit,canSubmit:canEdit&&evaluateLab(lab,content.code).passed,draft:{content,revision:Number(draft?.revision??0)},submissions:history.results.slice(0,10).map(unpack),hasMore:history.results.length>10,pending:!!pending};
  }
  const workshop = workshopById(moduleId);
  if (!workshop) return null;
  const db = database(),
    modules = pathFor(workshop.skillId),
    index = modules.findIndex((module) => module.id === moduleId);
  const [state, progress, draft, history, pending] = await Promise.all([
    db
      .prepare("SELECT primary_skill FROM learning_state WHERE user_id=?")
      .bind(uid)
      .first(),
    db
      .prepare(
        "SELECT lesson_id,completed_at FROM lesson_progress WHERE user_id=?",
      )
      .bind(uid)
      .all(),
    db
      .prepare(
        "SELECT content,revision FROM project_drafts WHERE user_id=? AND module_id=?",
      )
      .bind(uid, moduleId)
      .first(),
    db
      .prepare(
        "SELECT * FROM project_submissions WHERE user_id=? AND module_id=? ORDER BY created_at DESC,id DESC LIMIT 11 OFFSET ?",
      )
      .bind(uid, moduleId, page * 10)
      .all(),
    db
      .prepare(
        "SELECT id FROM project_submissions WHERE user_id=? AND module_id=? AND status='submitted' LIMIT 1",
      )
      .bind(uid, moduleId)
      .first(),
  ]);
  const complete = new Set(
      progress.results
        .filter((row) => row.completed_at)
        .map((row) => row.lesson_id),
    ),
    unlocked = modules.slice(0, index).every((module) => complete.has(module.id)),
    canEdit = state?.primary_skill === workshop.skillId && unlocked;
  return {
    moduleId,
    skillId: workshop.skillId,
    artifactLabel:
      workshop.skillId === "web"
        ? "Project source (HTML, CSS and JavaScript)"
        : "Project artifact, report or supporting notes",
    title: workshop.project.title,
    brief: workshop.project.brief,
    rubric: workshop.project.rubric,
    briefHref: pathHref(workshop.skillId, workshop.id),
    beginner: false,
    canEdit,
    canSubmit: canEdit && complete.has(moduleId),
    draft: draft
      ? {
          content: JSON.parse(String(draft.content)),
          revision: Number(draft.revision),
        }
      : { content: emptyProject, revision: 0 },
    submissions: history.results.slice(0, 10).map(unpack),
    hasMore: history.results.length > 10,
    pending: !!pending,
  };
}
async function rawWorkspace(uid: string, moduleId: string, page = 0) {
  const path = await pathWorkspace(uid, moduleId, page);
  if (path) return path;
  const milestone = moduleId === milestone7.id;
  const module = modules.find(
    (m) => m.id === (milestone ? milestone7.moduleId : moduleId),
  );
  if (!module) return null;
  const db = database(),
    state = await gateState(uid),
    project = module.lessons.find((l) => l.id === module.projectLessonId)!;
  const [progress, draft, history, assessment, pending] = await Promise.all([
    db
      .prepare(
        "SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL",
      )
      .bind(uid)
      .all(),
    db
      .prepare(
        "SELECT content,revision FROM project_drafts WHERE user_id=? AND module_id=?",
      )
      .bind(uid, moduleId)
      .first(),
    db
      .prepare(
        "SELECT * FROM project_submissions WHERE user_id=? AND module_id=? ORDER BY created_at DESC,id DESC LIMIT 11 OFFSET ?",
      )
      .bind(uid, moduleId, page * 10)
      .all(),
    db
      .prepare(
        "SELECT completed_at FROM module_assessments WHERE user_id=? AND module_id=?",
      )
      .bind(uid, moduleId)
      .first(),
    db
      .prepare(
        "SELECT id FROM project_submissions WHERE user_id=? AND module_id=? AND status='submitted' LIMIT 1",
      )
      .bind(uid, moduleId)
      .first(),
  ]);
  const complete = (id: string) =>
    progress.results.some((p) => p.lesson_id === id);
  const canEdit =
    state?.primary_skill === module.skillId &&
    (await canStudyModule(uid, moduleId, state)) &&
    project.prerequisites.every(complete);
  const milestoneAccess = milestone ? await milestoneState(uid) : null;
  return {
    moduleId,
    title: milestone ? milestone7.title : module.projectTitle,
    skillId: "python",
    artifactLabel: "Python source code",
    brief: milestone ? milestone7.brief : project.content.assignment,
    rubric: milestone ? milestone7.rubric : project.content.rubric,
    briefHref: milestone
      ? "/milestones/python-7"
      : "/practice?view=project&module=" + moduleId,
    beginner: !!project.drill.beginner,
    canEdit: milestoneAccess ? milestoneAccess.ready : canEdit,
    canSubmit: milestoneAccess
      ? milestoneAccess.ready && !!milestoneAccess.passedAt
      : canEdit &&
        module.lessons.every((l) => complete(l.id)) &&
        (moduleId === "python-start" || !!assessment?.completed_at),
    draft: draft
      ? {
          content: JSON.parse(String(draft.content)),
          revision: Number(draft.revision),
        }
      : { content: emptyProject, revision: 0 },
    submissions: history.results.slice(0, 10).map(unpack),
    hasMore: history.results.length > 10,
    pending: !!pending,
  };
}
async function workspace(uid:string,moduleId:string,page=0){
 const [data,decision]=await Promise.all([rawWorkspace(uid,moduleId,page),access(uid,moduleId,'projects')]);
 return data?{...data,canEdit:data.canEdit&&decision.allowed,canSubmit:data.canSubmit&&decision.allowed,access:decision}:null;
}
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to view projects." }, 401);
    const db = database(),
      p = new URL(request.url).searchParams,
      admin = p.get("owner") === "1",
      id = p.get("id");
    if (admin && !owner(user))
      return json({ error: "Owner access required." }, 403);
    if (id) {
      const row = await db
        .prepare(
          "SELECT s.*,COALESCE(p.name,'Learner') AS name FROM project_submissions s LEFT JOIN profiles p ON p.user_id=s.user_id WHERE s.id=? AND (?=1 OR s.user_id=?)",
        )
        .bind(id, admin ? 1 : 0, user.userId)
        .first();
      return row
        ? json(unpack(row))
        : json({ error: "Project submission not found." }, 404);
    }
    const page = Math.max(
      0,
      Math.min(10000, Math.floor(Number(p.get("page")) || 0)),
    );
    if (admin) {
      const status = p.get("status") || "submitted";
      if (
        !["submitted", "changes_requested", "approved", "all"].includes(status)
      )
        return json({ error: "Invalid review filter." }, 400);
      const rows = await db
        .prepare(
          "SELECT s.id,s.module_id,s.status,s.created_at,s.reviewed_at,COALESCE(p.name,'Learner') AS name FROM project_submissions s LEFT JOIN profiles p ON p.user_id=s.user_id WHERE (?='all' OR s.status=?) ORDER BY s.created_at DESC,s.id DESC LIMIT 21 OFFSET ?",
        )
        .bind(status, status, page * 20)
        .all();
      const counts = await db
        .prepare(
          "SELECT status,COUNT(*) AS n FROM project_submissions GROUP BY status",
        )
        .all();
      return json({
        items: rows.results.slice(0, 20),
        hasMore: rows.results.length > 20,
        counts: counts.results,
      });
    }
    const data = await workspace(user.userId, p.get("module") || "", page);
    return data ? json(data) : json({ error: "Unknown project module." }, 404);
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your project." }, 401);
    const raw = await request.text();
    if (raw.length > 40000)
      return json(
        {
          error:
            "Project update is too large. Use a repository link for a larger project.",
        },
        413,
      );
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid project update." }, 400);
    }
    if (!v || typeof v !== "object" || Array.isArray(v))
      return json({ error: "Invalid project update." }, 400);
    const db = database(),
      uid = user.userId,
      now = new Date().toISOString();
    if (v.action === "review") {
      if (!owner(user)) return json({ error: "Owner access required." }, 403);
      if (!uuid(v.id) || !uuid(v.reviewId))
        return json({ error: "Invalid review reference." }, 400);
      const row = await db
        .prepare("SELECT * FROM project_submissions WHERE id=?")
        .bind(v.id)
        .first();
      if (!row) return json({ error: "Project submission not found." }, 404);
      if (row.review_id === v.reviewId) return json({ ok: true });
      if (row.status !== "submitted")
        return json(
          {
            error:
              "This version has already been reviewed. Refresh to see the saved review.",
          },
          409,
        );
      const feedback = textValue(v.feedback, 4000),
        rubric = JSON.parse(String(row.rubric));
      if (
        !feedback ||
        !["approved", "changes_requested"].includes(v.status) ||
        !Array.isArray(v.checks) ||
        v.checks.length !== rubric.length ||
        !v.checks.every((x: unknown) => typeof x === "boolean")
      )
        return json(
          { error: "Write feedback and assess every rubric criterion." },
          400,
        );
      if (v.status === "approved" && !v.checks.every(Boolean))
        return json(
          { error: "Approval requires every rubric criterion to be met." },
          422,
        );
      const [updated] = await db.batch([
        db
          .prepare(
            "UPDATE project_submissions SET status=?,feedback=?,review_checks=?,review_id=?,reviewed_at=? WHERE id=? AND status='submitted'",
          )
          .bind(
            v.status,
            feedback,
            JSON.stringify(v.checks),
            v.reviewId,
            now,
            v.id,
          ),
        db
          .prepare(
            "INSERT OR IGNORE INTO notices(id,user_id,title,body,href,created_at) SELECT ?,user_id,'Your project review is ready',?, ?,? FROM project_submissions WHERE id=? AND review_id=?",
          )
          .bind(
            v.reviewId,
            v.status === "approved"
              ? "Your submitted project was approved. Open the review to read the feedback."
              : "Your reviewer has suggested changes. Open the review and improve your next version.",
            "/projects?module=" + row.module_id,
            now,
            v.id,
            v.reviewId,
          ),
      ]);
      if (!updated.meta.changes) {
        const retry = await db
          .prepare("SELECT review_id FROM project_submissions WHERE id=?")
          .bind(v.id)
          .first();
        if (retry?.review_id !== v.reviewId)
          return json(
            { error: "Another review was saved first. Refresh to read it." },
            409,
          );
      }
      return json({ ok: true });
    }
    if (!["draft", "submit"].includes(v.action))
      return json({ error: "Unknown project action." }, 400);
    const data = await workspace(uid, v.moduleId);
    if (!data) return json({ error: "Unknown project module." }, 404);
    const blocked = await enforce(user.userId, v.moduleId, "projects");
    if (blocked) return blocked;
    if (!data.canEdit)
      return json(
        {
          error:
            "Choose this learning path and complete the earlier lesson checkpoints before saving this project.",
        },
        403,
      );
    if (!Number.isInteger(v.revision) || v.revision < 0)
      return json({ error: "Invalid draft revision." }, 400);
    if (v.action === "draft") {
      const content = validProjectContent(v.content);
      if (!content)
        return json(
          {
            error:
              "Check the field limits and use a full HTTPS repository link without login credentials.",
          },
          400,
        );
      const serialized = JSON.stringify(content);
      await db
        .prepare(
          "INSERT OR IGNORE INTO project_drafts(user_id,module_id,content,updated_at) VALUES(?,?,?,?)",
        )
        .bind(uid, v.moduleId, JSON.stringify(emptyProject), now)
        .run();
      const updated = await db
        .prepare(
          "UPDATE project_drafts SET content=?,revision=revision+CASE WHEN content=? THEN 0 ELSE 1 END,updated_at=? WHERE user_id=? AND module_id=? AND (revision=? OR content=?)",
        )
        .bind(
          serialized,
          serialized,
          now,
          uid,
          v.moduleId,
          v.revision,
          serialized,
        )
        .run();
      if (!updated.meta.changes)
        return json(
          {
            error:
              "A newer draft was saved elsewhere. Download your work, then reload to compare before saving again.",
          },
          409,
        );
      return json(await workspace(uid, v.moduleId));
    }
    if (!uuid(v.id) || v.confirmOwnWork !== true)
      return json(
        {
          error:
            "Confirm this is your own work and disclose any help you used.",
        },
        400,
      );
    const existing = await db
      .prepare("SELECT user_id,module_id FROM project_submissions WHERE id=?")
      .bind(v.id)
      .first();
    if (existing)
      return existing.user_id === uid && existing.module_id === v.moduleId
        ? json(await workspace(uid, v.moduleId))
        : json({ error: "Please retry with a new submission reference." }, 409);
    if (!data.canSubmit)
      return json(
        {
          error:
            v.moduleId === milestone7.id
              ? "Finish Modules 1–7 and their assessments, then pass the anagram challenge before submitting this milestone project."
              : labById(v.moduleId) ? "Complete the prerequisite workshops and save a lab artifact meeting its rule checks before submitting for review." : "Complete this module’s lesson checkpoints and module assessment before submitting.",
        },
        403,
      );
    if (data.draft.revision !== v.revision)
      return json(
        {
          error:
            "Your draft changed. Reload the saved version before submitting.",
        },
        409,
      );
    const content = data.draft.content;
    if (
      (!content.code.trim() && !content.repository.trim()) ||
      !content.reflection.trim() ||
      (!data.beginner && (!content.readme.trim() || !content.tests.trim()))
    )
      return json(
        {
          error:
            "Include code or a repository link, your reflection, and the required README and test results.",
        },
        422,
      );
    const submitted = await db
      .prepare(
        "INSERT OR IGNORE INTO project_submissions(id,user_id,module_id,content,rubric,created_at) SELECT ?,user_id,module_id,content,?,? FROM project_drafts WHERE user_id=? AND module_id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM project_submissions WHERE user_id=? AND module_id=? AND status='submitted')",
      )
      .bind(
        v.id,
        JSON.stringify(data.rubric),
        now,
        uid,
        v.moduleId,
        v.revision,
        uid,
        v.moduleId,
      )
      .run();
    if (!submitted.meta.changes) {
      const retry = await db
        .prepare("SELECT user_id,module_id FROM project_submissions WHERE id=?")
        .bind(v.id)
        .first();
      if (retry?.user_id !== uid || retry?.module_id !== v.moduleId)
        return json(
          {
            error:
              "Your draft changed or a version is awaiting review. Refresh before submitting again.",
          },
          409,
        );
    }
    return json(await workspace(uid, v.moduleId), 201);
  } catch (e) {
    return unavailable(e);
  }
}
