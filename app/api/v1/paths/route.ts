import { workshopHint } from "@/lib/paths/teaching-feedback";
import { writeThrottle } from '@/lib/request-limit';
import { enforce } from '@/lib/billing/server';
import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { hasPath } from "@/lib/paths/catalog";
import { workshopById } from "@/lib/paths/content";
import { pathState } from "@/lib/paths/server";
import { CHECKPOINT_XP } from "@/lib/learning/rewards";
import { critiqueFeedback, designArtifact } from "@/lib/paths/design-practice";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const skill = new URL(request.url).searchParams.get("skill") || "";
    if (!hasPath(skill)) return json({ error: "Unknown learning path." }, 404);
    const user = await identity();
    if (!user)
      return json({
        signedIn: false,
        primarySkill: null,
        progress: [],
        unlocked: [],
        approved: [],
      });
    return json(await pathState(user.userId, skill));
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your work." }, 401);
    const raw = await request.text();
    if (raw.length > 24000)
      return json({ error: "This update is too large." }, 413);
    let value: any;
    try {
      value = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid update." }, 400);
    }
    if (!value || typeof value !== "object" || Array.isArray(value))
      return json({ error: "Invalid update." }, 400);
    const module = workshopById(value.moduleId);
    if (!module) return json({ error: "Unknown module." }, 404);
    if (
      !["draft", "checkpoint"].includes(value.action) ||
      typeof value.draft !== "string" ||
      value.draft.length > 16000 ||
      !Number.isInteger(value.revision) ||
      value.revision < 0
    )
      return json({ error: "Invalid draft or action." }, 400);
    const blocked = await enforce(user.userId, module.id);
    if (blocked) return blocked;
    const state = await pathState(user.userId, module.skillId);
    if (state.primarySkill !== module.skillId)
      return json(
        { error: "Choose this as your primary path before saving." },
        403,
      );
    if (!state.unlocked.includes(module.id))
      return json(
        { error: "Complete the earlier module checkpoints first." },
        403,
      );
    const limited = await writeThrottle(user.userId, 'path:' + module.id);
    if (limited) return limited;
    if (value.action === "checkpoint") {
      if(module.designCase && Number(module.id.split("-").at(-1))>=11){
        let artifact;
        try{artifact=JSON.parse(value.draft)}catch{return json({error:"Complete the design workspace and save your artifact before this checkpoint."},422)}
        if(artifact?.kind!=="design-artifact"||critiqueFeedback(designArtifact(value.draft),module.designCase).some(item=>!item.passed))return json({error:"Include the case findings, rationale, recovery flow and test plan before this checkpoint. Evidence readiness checks completeness; owner review assesses quality."},422);
      }
      if (
        value.practiceConfirmed !== true ||
        value.draft.trim().length < 40 ||
        value.draft.trim() === module.starter.trim()
      )
        return json(
          {
            error:
              "Complete and test your own independent work before taking the checkpoint.",
          },
          422,
        );
      if (
        !Array.isArray(value.answers) ||
        value.answers.length !== module.checks.length ||
        value.answers.some((answer: unknown) => !Number.isInteger(answer))
      )
        return json({ error: "Answer all checkpoint questions." }, 400);
      const feedback = module.checks.map((question, index) => ({
        passed: value.answers[index] === question.correct,
        message:
          value.answers[index] === question.correct
            ? question.explanation
            : "Try this next: " + workshopHint(module.id, index, module.guided),
      }));
      if (feedback.some((item) => !item.passed))
        return json(
          {
            error: "Some answers need another look. No progress was lost.",
            feedback,
          },
          422,
        );
    }
    const db = database(),
      now = new Date().toISOString(),
      uid = user.userId;
    await db
      .prepare(
        "INSERT OR IGNORE INTO lesson_progress(user_id,lesson_id,updated_at,source) VALUES(?,?,?,?)",
      )
      .bind(uid, module.id, now, "workshop-practice")
      .run();
    const saved = await db
      .prepare(
        "UPDATE lesson_progress SET draft=?,revision=revision+CASE WHEN draft IS ? THEN 0 ELSE 1 END,updated_at=? WHERE user_id=? AND lesson_id=? AND (revision=? OR draft IS ?)",
      )
      .bind(
        value.draft,
        value.draft,
        now,
        uid,
        module.id,
        value.revision,
        value.draft,
      )
      .run();
    if (!saved.meta.changes)
      return json(
        {
          error:
            "A newer draft was saved elsewhere. Download your work, then reload to compare. Nothing was overwritten.",
        },
        409,
      );
    let earnedXP = 0;
    if (value.action === "checkpoint") {
      const [award, completion] = await db.batch([
        db
          .prepare(
            "INSERT OR IGNORE INTO learning_rewards(user_id,activity_id,points,created_at) SELECT user_id,lesson_id,?,? FROM lesson_progress WHERE user_id=? AND lesson_id=? AND draft IS ? AND completed_at IS NULL",
          )
          .bind(CHECKPOINT_XP, now, uid, module.id, value.draft),
        db
          .prepare(
            "UPDATE lesson_progress SET completed_at=COALESCE(completed_at,?),updated_at=? WHERE user_id=? AND lesson_id=? AND draft IS ?",
          )
          .bind(now, now, uid, module.id, value.draft),
      ]);
      if (!completion.meta.changes)
        return json(
          { error: "Your draft changed during checking. Reload and retry." },
          409,
        );
      earnedXP = award.meta.changes ? CHECKPOINT_XP : 0;
    }
    return json({ ...(await pathState(uid, module.skillId)), earnedXP });
  } catch (error) {
    return unavailable(error);
  }
}
