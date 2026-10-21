import { enforce } from '@/lib/billing/server';
import { writeThrottle } from '@/lib/request-limit';
import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import {
  assessmentBank,
  assessmentView,
  choiceOrder,
} from "@/lib/learning/assessment-server";
import { coreModules } from "@/lib/learning/module-gates";
import { gateState, canStudyModule } from "@/lib/learning/gate-server";
export const dynamic = "force-dynamic";
async function context(uid: string, id: string) {
  const entry = assessmentBank.find((a) => a.moduleId === id);
  if (!entry) return null;
  const db = database(),
    state = await gateState(uid);
  const module = coreModules.find((m) => m.id === id)!;
  const progress = (
    await db
      .prepare(
        "SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL",
      )
      .bind(uid)
      .all()
  ).results;
  const ready =
    state?.primary_skill === "python" &&
    (await canStudyModule(uid, id, state)) &&
    module.lessons.every((l) => progress.some((p) => p.lesson_id === l.id));
  const row = await db
    .prepare("SELECT * FROM module_assessments WHERE user_id=? AND module_id=?")
    .bind(uid, id)
    .first();
  return { entry, row, ready };
}
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to open your assessment." }, 401);
    const c = await context(
      user.userId,
      new URL(request.url).searchParams.get("module") || "",
    );
    if (!c) return json({ error: "Unknown module assessment." }, 404);
    return json(assessmentView(c.entry, c.row, c.ready));
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your assessment." }, 401);
    const raw = await request.text();
    if (raw.length > 24000)
      return json({ error: "Assessment update is too large." }, 413);
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid assessment update." }, 400);
    }
    if (!v || typeof v !== "object" || Array.isArray(v))
      return json({ error: "Invalid assessment update." }, 400);
    const uid = user.userId,
      db = database(),
      now = new Date().toISOString();
    const blocked = typeof v.moduleId === "string" ? await enforce(uid,v.moduleId) : null;
    if (blocked) return blocked;
    let c = await context(uid, v.moduleId);
    if (!c) return json({ error: "Unknown module assessment." }, 404);
    if (!c.ready)
      return json(
        {
          error:
            "Choose Python and complete every lesson checkpoint in this module first.",
        },
        403,
      );
    if (v.action === "start") {
      const limited = await writeThrottle(uid, 'assessment:' + v.moduleId);
      if (limited) return limited;
      const name = typeof v.name === "string" ? v.name.trim() : "Dev";
      if (!name || name.length > 50 || /[\r\n\x00-\x1f\x7f]/.test(name))
        return json(
          { error: "Choose a display name of 1–50 characters on one line." },
          400,
        );
      const random =
        crypto.getRandomValues(new Uint32Array(1))[0] % c.entry.variants.length;
      await db
        .prepare(
          "INSERT OR IGNORE INTO module_assessments(user_id,module_id,variant,learner_name,updated_at) VALUES(?,?,?,?,?)",
        )
        .bind(uid, v.moduleId, random, name, now)
        .run();
    } else {
      if (!c.row) return json({ error: "Start this assessment first." }, 409);
      const limited = await writeThrottle(uid, 'assessment:' + v.moduleId);
      if (limited) return limited;
      let bit = 0;
      if (v.action === "answer") {
        if (!Number.isInteger(v.task) || v.task < 0 || v.task > 3)
          return json({ error: "Unknown task." }, 400);
        const normalize = (s: string) => s.replace(/\r/g, "").trim();
        const correct =
          v.task === 0
            ? typeof v.answer === "string" &&
              v.answer.length < 4000 &&
              normalize(v.answer) ===
                normalize(c.entry.variants[Number(c.row.variant)].answer)
            : Number.isInteger(v.choice) &&
              choiceOrder(Number(c.row.variant), v.task - 1)[v.choice] === 0;
        if (!correct) {
          await db
            .prepare(
              "UPDATE module_assessments SET attempts=attempts+1,updated_at=? WHERE user_id=? AND module_id=?",
            )
            .bind(now, uid, v.moduleId)
            .run();
          return json(
            {
              error:
                v.task === 0
                  ? "Trace each statement in order and write exactly what is printed, one output per line."
                  : c.entry.questions[v.task - 1].hint,
            },
            422,
          );
        }
        bit = 1 << v.task;
      } else if (v.action === "draft" || v.action === "drill") {
        if (
          typeof v.code !== "string" ||
          v.code.length > 16000 ||
          !Number.isInteger(v.revision) ||
          v.revision < 0
        )
          return json({ error: "Invalid coding draft." }, 400);
        if (v.action === "drill") {
          const cases = assessmentView(c.entry, c.row, true).drill.cases;
          // Browser exercise evidence, never a verified credential or proctored exam.
          if (
            !Array.isArray(v.results) ||
            v.results.length !== cases.length ||
            !v.results.every(
              (r: any, i: number) =>
                r?.passed === true &&
                !r.error &&
                Array.isArray(r.issues) &&
                !r.issues.length &&
                typeof r.actual === "string" &&
                r.actual.trim() === cases[i].expected.trim(),
            )
          )
            return json(
              { error: "Run Check drill and pass every coding case first." },
              422,
            );
          bit = 16;
        }
        // Draft and pass are saved atomically; identical retries are safe.
        const saved = await db
          .prepare(
            "UPDATE module_assessments SET draft=?,revision=revision+CASE WHEN draft=? THEN 0 ELSE 1 END,passed_mask=passed_mask | ?,completed_at=CASE WHEN (passed_mask | ?)=31 THEN COALESCE(completed_at,?) ELSE completed_at END,updated_at=? WHERE user_id=? AND module_id=? AND (revision=? OR draft=?)",
          )
          .bind(
            v.code,
            v.code,
            bit,
            bit,
            now,
            now,
            uid,
            v.moduleId,
            v.revision,
            v.code,
          )
          .run();
        if (!saved.meta.changes)
          return json(
            {
              error:
                "A newer draft exists on another page. Download your code, then reload to compare before saving again.",
            },
            409,
          );
      } else return json({ error: "Unknown assessment action." }, 400);
      if (v.action === "answer")
        await db
          .prepare(
            "UPDATE module_assessments SET passed_mask=passed_mask | ?,attempts=attempts+1,completed_at=CASE WHEN (passed_mask | ?)=31 THEN COALESCE(completed_at,?) ELSE completed_at END,updated_at=? WHERE user_id=? AND module_id=?",
          )
          .bind(bit, bit, now, now, uid, v.moduleId)
          .run();
    }
    c = (await context(uid, v.moduleId))!;
    return json(assessmentView(c.entry, c.row, c.ready));
  } catch (e) {
    return unavailable(e);
  }
}
