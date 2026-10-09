import { enforce } from '@/lib/billing/server';
import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { milestoneState } from "@/lib/learning/milestone-server";
import { milestone7, anagramDrill } from "@/lib/learning/milestone-7";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const u = await identity();
    return u
      ? json(await milestoneState(u.userId))
      : json({ error: "Sign in to save milestone work." }, 401);
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const u = await identity();
    if (!u) return json({ error: "Sign in to save milestone work." }, 401);
    const raw = await request.text();
    if (raw.length > 24000)
      return json({ error: "This update is too large." }, 413);
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid update." }, 400);
    }
    if (
      !v ||
      !["draft", "check"].includes(v.action) ||
      typeof v.code !== "string" ||
      v.code.length > 16000 ||
      !Number.isInteger(v.revision) ||
      v.revision < 0
    )
      return json({ error: "Invalid challenge draft." }, 400);
    const blocked=await enforce(u.userId,"python-milestone-7");if(blocked)return blocked;
    if (!(await milestoneState(u.userId)).ready)
      return json(
        {
          error:
            "Choose Python and finish the lessons and assessments in Modules 1–7 first.",
        },
        403,
      );
    if (
      v.action === "check" &&
      (!Array.isArray(v.results) ||
        v.results.length !== anagramDrill.cases.length ||
        !v.results.every(
          (r: any, i: number) =>
            r?.passed === true &&
            !r.error &&
            Array.isArray(r.issues) &&
            !r.issues.length &&
            r.actual === anagramDrill.cases[i].expected,
        ))
    )
      return json(
        {
          error: "Pass every anagram test case before saving a challenge pass.",
        },
        422,
      );
    const db = database(),
      now = new Date().toISOString();
    await db
      .prepare(
        "INSERT OR IGNORE INTO milestone_progress(user_id,milestone_id,updated_at) VALUES(?,?,?)",
      )
      .bind(u.userId, milestone7.id, now)
      .run();
    // As with other browser exercises, these reports are practice evidence, not verified credentials.
    const result = await db
      .prepare(
        "UPDATE milestone_progress SET draft=?,revision=revision+CASE WHEN draft=? THEN 0 ELSE 1 END,passed_at=CASE WHEN ?='check' THEN COALESCE(passed_at,?) ELSE passed_at END,updated_at=? WHERE user_id=? AND milestone_id=? AND (revision=? OR draft=?)",
      )
      .bind(
        v.code,
        v.code,
        v.action,
        now,
        now,
        u.userId,
        milestone7.id,
        v.revision,
        v.code,
      )
      .run();
    if (!result.meta.changes)
      return json(
        {
          error:
            "A newer draft exists. Download your code before reloading to compare it.",
        },
        409,
      );
    return json(await milestoneState(u.userId));
  } catch (e) {
    return unavailable(e);
  }
}
