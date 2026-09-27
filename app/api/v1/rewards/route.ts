import {
  identity,
  database,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { validTimezone } from "@/lib/learning/rewards";
import { getRewards } from "@/lib/learning/reward-store";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const user = await identity();
    if (!user)
      return json({ error: "Sign in to view your learning activity." }, 401);
    return json(await getRewards(user.userId));
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save preferences." }, 401);
    const text = await request.text();
    if (text.length > 1000) return json({ error: "Invalid preferences." }, 400);
    let v;
    try {
      v = JSON.parse(text);
    } catch {
      return json({ error: "Invalid preferences." }, 400);
    }
    if (!v || !validTimezone(v.timezone) || typeof v.motivation !== "boolean")
      return json(
        {
          error: "Choose a valid learning timezone and motivation preference.",
        },
        400,
      );
    await database()
      .prepare(
        "INSERT INTO learning_preferences (user_id,timezone,motivation,updated_at) VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET timezone=excluded.timezone,motivation=excluded.motivation,updated_at=excluded.updated_at",
      )
      .bind(
        user.userId,
        v.timezone,
        v.motivation ? 1 : 0,
        new Date().toISOString(),
      )
      .run();
    return json(await getRewards(user.userId));
  } catch (e) {
    return unavailable(e);
  }
}
