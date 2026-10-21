import { enforce } from '@/lib/billing/server';
import { gateState, canStudyModule } from "@/lib/learning/gate-server";
import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { skills } from "@/lib/learning/catalog";
import {
  courseLessons,
  lessonId,
  lessonIndex,
  requiredMask,
  firstLessonId,
  adjacentLessonIndex,
} from "@/lib/learning/curriculum";
import { CHECKPOINT_XP } from "@/lib/learning/rewards";
import { writeThrottle } from '@/lib/request-limit';
export const dynamic = "force-dynamic";
async function snapshot(userId: string) {
  const db = database();
  const [state, rows, assessments] = await Promise.all([
    gateState(userId),
    db
      .prepare(
        "SELECT lesson_id,draft,revision,reasoning_mask,drill_passed,completed_at,source FROM lesson_progress WHERE user_id=?",
      )
      .bind(userId)
      .all(),
    db
      .prepare(
        "SELECT module_id,passed_mask,completed_at FROM module_assessments WHERE user_id=?",
      )
      .bind(userId)
      .all(),
  ]);
  const savedId =
    typeof state?.resume_lesson_id === "string"
      ? state.resume_lesson_id
      : lessonId(Number(state?.resume_lesson) || 0);
  return {
    signedIn: true,
    state: state
      ? {
          ...state,
          resume_lesson_id: savedId,
          resume_lesson: Math.max(0, lessonIndex(savedId)),
        }
      : null,
    progress: rows.results,
    assessments: assessments.results,
  };
}
export async function GET() {
  try {
    const user = await identity();
    return json(
      user
        ? await snapshot(user.userId)
        : { signedIn: false, state: null, progress: [] },
    );
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your learning." }, 401);
    const raw = await request.text();
    if (raw.length > 24000)
      return json({ error: "This learning update is too large." }, 413);
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid learning update." }, 400);
    }
    if (!v || typeof v !== "object" || Array.isArray(v))
      return json({ error: "Invalid learning update." }, 400);
    const db = database(),
      uid = user.userId,
      now = new Date().toISOString();
    let earnedXP = 0;
    if (v.action === "focus") {
      if (!skills.some((s) => s.id === v.skill))
        return json({ error: "Choose a skill from the catalog." }, 400);
      await db
        .prepare(
          "INSERT INTO learning_state (user_id,primary_skill,resume_lesson,resume_lesson_id,updated_at,gate_policy,gate_floor) VALUES (?,?,?,?,?,1,1) ON CONFLICT(user_id) DO UPDATE SET primary_skill=excluded.primary_skill,updated_at=excluded.updated_at",
        )
        .bind(uid, v.skill, lessonIndex(firstLessonId), firstLessonId, now)
        .run();
      return json(await snapshot(uid));
    }
    const state = await gateState(uid);
    // The legacy numeric request remains supported; new clients use stable IDs.
    const i =
      typeof v.lessonId === "string" ? lessonIndex(v.lessonId) : v.index;
    if (!Number.isInteger(i) || i < 0 || i >= courseLessons.length)
      return json({ error: "Unknown lesson." }, 400);
    const blocked = await enforce(uid, courseLessons[i].id);
    if (blocked) return blocked;
    const record = courseLessons[i],
      id = record.id,
      mask = requiredMask(i);
    if (state?.primary_skill !== record.skillId)
      return json(
        {
          error: "Choose this skill as your primary path to save its lessons.",
        },
        403,
      );
    if (!(await canStudyModule(uid, record.moduleId, state)))
      return json(
        {
          error: "Pass all five tasks in the previous module assessment first.",
        },
        403,
      );
    for (const prerequisite of record.prerequisites) {
      const previous = await db
        .prepare(
          "SELECT completed_at FROM lesson_progress WHERE user_id=? AND lesson_id=?",
        )
        .bind(uid, prerequisite)
        .first();
      if (!previous?.completed_at)
        return json(
          { error: "Complete the required earlier checkpoint first." },
          403,
        );
    }
    if (v.action === "resume") {
      await db
        .prepare(
          "UPDATE learning_state SET resume_lesson=?,resume_lesson_id=?,updated_at=? WHERE user_id=?",
        )
        .bind(i, id, now, uid)
        .run();
      return json(await snapshot(uid));
    }
    if (v.action === "import") {
      if (record.moduleId !== "python-foundations-1")
        return json(
          {
            error:
              "Only the original foundation lessons have earlier device work to import.",
          },
          400,
        );
      if (
        v.confirmMine !== true ||
        typeof v.completed !== "boolean" ||
        typeof v.code !== "string" ||
        v.code.length > 16000
      )
        return json(
          { error: "Confirm that this earlier work belongs to you." },
          400,
        );
      // Explicit migration of device-only practice. It is not verified assessment evidence.
      await db
        .prepare(
          "INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id,draft,completed_at,source,updated_at) VALUES (?,?,?,?,?,?)",
        )
        .bind(
          uid,
          id,
          v.code || null,
          v.completed ? now : null,
          "legacy-import",
          now,
        )
        .run();
      return json(await snapshot(uid));
    }
    if (!["draft", "reasoning", "drill", "checkpoint"].includes(v.action))
      return json({ error: "Unknown learning action." }, 400);
    const limited = await writeThrottle(uid, 'learning:' + id);
    if (limited) return limited;
    await db
      .prepare(
        "INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id,updated_at) VALUES (?,?,?)",
      )
      .bind(uid, id, now)
      .run();
    if (v.action === "draft") {
      if (
        typeof v.code !== "string" ||
        v.code.length > 16000 ||
        !Number.isInteger(v.revision) ||
        v.revision < 0
      )
        return json({ error: "Invalid draft." }, 400);
      const result = await db
        .prepare(
          "UPDATE lesson_progress SET draft=?,revision=revision+CASE WHEN draft IS ? THEN 0 ELSE 1 END,updated_at=? WHERE user_id=? AND lesson_id=? AND (revision=? OR draft IS ?)",
        )
        .bind(v.code, v.code, now, uid, id, v.revision, v.code)
        .run();
      if (!result.meta.changes)
        return json(
          {
            error:
              "A newer draft was saved on another page or device. Download your code, then reload to compare before saving again.",
          },
          409,
        );
    } else if (v.action === "reasoning") {
      const q = v.question,
        normalize = (s: string) =>
          s
            .replace(/\r/g, "")
            .split("\n")
            .map((x) => x.trim())
            .join("\n")
            .trim();
      if (
        !Number.isInteger(q) ||
        q < 0 ||
        q >= record.content.checks.length ||
        typeof v.answer !== "string" ||
        v.answer.length > 4000
      )
        return json({ error: "Invalid reasoning answer." }, 400);
      if (normalize(v.answer) !== normalize(record.content.checks[q].answer))
        return json({ error: record.content.checks[q].hint }, 422);
      await db
        .prepare(
          "UPDATE lesson_progress SET reasoning_mask=reasoning_mask | ?,updated_at=? WHERE user_id=? AND lesson_id=?",
        )
        .bind(1 << q, now, uid, id)
        .run();
    } else if (v.action === "drill") {
      // Browser practice evidence only. Never use this report to award verified credentials or public rankings.
      // New first-lesson pass reports must include a learner attempt. Old
      // completion records and saved drafts are retained; no migration resets them.
      if (record.drill.id === "first-hello-v1" &&
          (typeof v.code !== "string" || !v.code.trim() ||
           v.code.trim() === record.drill.starter.trim())) {
        return json({ error: "Add the requested message between the quotation marks, then run Check drill again." }, 422);
      }
      const cases = record.drill.cases,
        reports = v.results;
      if (
        !Array.isArray(reports) ||
        reports.length !== cases.length ||
        !reports.every(
          (r: any, n: number) =>
            r &&
            r.passed === true &&
            !r.error &&
            Array.isArray(r.issues) &&
            r.issues.length === 0 &&
            r.actual?.trim() === cases[n].expected.trim(),
        )
      )
        return json(
          { error: "Run Check drill and pass every listed case first." },
          422,
        );
      if (v.code !== undefined) {
        if (
          typeof v.code !== "string" ||
          v.code.length > 16000 ||
          !Number.isInteger(v.revision) ||
          v.revision < 0
        )
          return json({ error: "Invalid drill draft." }, 400);
        // Save the tested code and its pass together. An identical retry after a
        // lost response is safe; a different newer draft must never be overwritten.
        const saved = await db
          .prepare(
            "UPDATE lesson_progress SET draft=?,revision=revision+CASE WHEN draft IS ? THEN 0 ELSE 1 END,drill_passed=1,updated_at=? WHERE user_id=? AND lesson_id=? AND (revision=? OR draft IS ?)",
          )
          .bind(v.code, v.code, now, uid, id, v.revision, v.code)
          .run();
        if (!saved.meta.changes)
          return json(
            {
              error:
                "A newer draft exists on another page. Download this code before reloading to compare it with your saved draft. Your drill result has not been saved.",
            },
            409,
          );
      } else {
        // Keep older open clients compatible while they update to the new flow.
        await db
          .prepare(
            "UPDATE lesson_progress SET drill_passed=1,updated_at=? WHERE user_id=? AND lesson_id=?",
          )
          .bind(now, uid, id)
          .run();
      }
    } else {
      if (v.choice !== record.lesson.correct)
        return json(
          { error: "Not yet. Review the explanation and try again." },
          422,
        );
      const adjacent = adjacentLessonIndex(i, 1),
        next =
          adjacent >= 0 &&
          courseLessons[adjacent].skillId === record.skillId &&
          (await canStudyModule(uid, courseLessons[adjacent].moduleId, state))
            ? adjacent
            : i;
      // Insert reward before completion in one transaction. The unique activity key
      // and completed_at predicate prevent duplicate or retroactive XP.
      const [award, result] = await db.batch([
        db
          .prepare(
            "INSERT OR IGNORE INTO learning_rewards (user_id,activity_id,points,created_at) SELECT user_id,lesson_id,?,? FROM lesson_progress WHERE user_id=? AND lesson_id=? AND completed_at IS NULL AND reasoning_mask=? AND drill_passed=1",
          )
          .bind(CHECKPOINT_XP, now, uid, id, mask),
        db
          .prepare(
            "UPDATE lesson_progress SET source=CASE WHEN completed_at IS NULL THEN 'practice' ELSE source END,completed_at=COALESCE(completed_at,?),updated_at=? WHERE user_id=? AND lesson_id=? AND reasoning_mask=? AND drill_passed=1",
          )
          .bind(now, now, uid, id, mask),
        db
          .prepare(
            "UPDATE learning_state SET resume_lesson=?,resume_lesson_id=?,updated_at=? WHERE user_id=? AND (resume_lesson_id=? OR (resume_lesson_id IS NULL AND resume_lesson=?)) AND EXISTS (SELECT 1 FROM lesson_progress WHERE user_id=? AND lesson_id=? AND completed_at IS NOT NULL)",
          )
          .bind(next, lessonId(next), now, uid, id, i, uid, id),
      ]);
      if (!result.meta.changes)
        return json(
          { error: "Pass every reasoning check and the coding drill first." },
          422,
        );
      earnedXP = award.meta.changes ? CHECKPOINT_XP : 0;
    }
    return json({ ...(await snapshot(uid)), earnedXP });
  } catch (e) {
    return unavailable(e);
  }
}
