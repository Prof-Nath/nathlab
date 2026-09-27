import {
  database,
  identity,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user)
      return json(
        { error: "Sign in to manage your newsletter subscription." },
        401,
      );
    let input;
    try {
      input = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    if (
      !input ||
      typeof input.active !== "boolean" ||
      (input.active && input.consent !== true)
    )
      return json(
        { error: "Please confirm that you want email updates." },
        400,
      );
    const now = new Date().toISOString();
    await database()
      .prepare(
        "INSERT INTO newsletter_subscriptions (user_id,email,active,created_at,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,active=excluded.active,updated_at=excluded.updated_at",
      )
      .bind(user.userId, user.email, input.active ? 1 : 0, now, now)
      .run();
    return json({ subscribed: input.active });
  } catch (e) {
    return unavailable(e);
  }
}
