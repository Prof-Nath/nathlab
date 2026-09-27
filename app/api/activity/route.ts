import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { activityInput, lagosDay } from "@/lib/validation";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const db = database(),
      user = await identity();
    // Activity is collected only for signed-in learners who explicitly opted in.
    if (!user) return json({ recorded: false });
    const profile = await db
      .prepare("SELECT analytics_consent FROM profiles WHERE user_id=?")
      .bind(user.userId)
      .first();
    if (profile?.analytics_consent !== 1) return json({ recorded: false });
    let v;
    try {
      v = activityInput(await request.json());
    } catch {
      return json({ error: "Invalid event." }, 400);
    }
    const day = lagosDay(),
      now = new Date().toISOString();
    const recent = await db
      .prepare(
        "SELECT COUNT(*) AS count FROM activity WHERE user_id=? AND created_at>?",
      )
      .bind(user.userId, new Date(Date.now() - 60000).toISOString())
      .first<{ count: number }>();
    if ((recent?.count || 0) >= 60) return json({ recorded: false }, 429);
    await db
      .prepare(
        "INSERT OR IGNORE INTO activity (id,visitor_id,user_id,kind,target,day,created_at) VALUES (?,?,?,?,?,?,?)",
      )
      .bind(v.id, v.visitorId, user.userId, v.kind, v.target, day, now)
      .run();
    return json({ recorded: true });
  } catch (e) {
    return unavailable(e);
  }
}
