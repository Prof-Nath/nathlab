import {
  database,
  identity,
  owner,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { profileInput } from "@/lib/validation";
import { avatarChoices } from "@/components/learner-avatar";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const user = await identity();
    if (!user) return json({ signedIn: false });
    const db = database();
    const [profile, newsletter] = await Promise.all([
      db
        .prepare(
          "SELECT name, linkedin, avatar, analytics_consent FROM profiles WHERE user_id = ?",
        )
        .bind(user.userId)
        .first(),
      db
        .prepare(
          "SELECT active FROM newsletter_subscriptions WHERE user_id = ?",
        )
        .bind(user.userId)
        .first(),
    ]);
    return json({
      signedIn: true,
      email: user.email,
      profile,
      subscribed: newsletter?.active === 1,
      isOwner: owner(user),
    });
  } catch (e) {
    return unavailable(e);
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your profile." }, 401);
    let v;
    try {
      v = profileInput(await request.json());
    } catch (e) {
      return json(
        { error: e instanceof Error ? e.message : "Invalid profile" },
        400,
      );
    }
    const db = database(),
      now = new Date().toISOString();
    const updates = [
      db
        .prepare(
          "INSERT INTO profiles (user_id,email,name,linkedin,analytics_consent,created_at,updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,name=excluded.name,linkedin=excluded.linkedin,analytics_consent=excluded.analytics_consent,updated_at=excluded.updated_at",
        )
        .bind(
          user.userId,
          user.email,
          v.name,
          v.linkedin,
          v.analyticsConsent ? 1 : 0,
          now,
          now,
        ),
    ];
    if (!v.analyticsConsent)
      updates.push(
        db
          .prepare(
            "UPDATE activity SET user_id=NULL,visitor_id=id WHERE user_id=?",
          )
          .bind(user.userId),
      );
    await db.batch(updates);
    return json({ saved: true });
  } catch (e) {
    return unavailable(e);
  }
}
// Onboarding edits only the name; it must not overwrite existing privacy choices.
export async function PATCH(request: Request) {
  if (!sameOrigin(request))
    return json({ error: "Request origin was not accepted." }, 403);
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to save your name." }, 401);
    let body: { name?: unknown; avatar?: unknown };
    try { body = await request.json() as typeof body; }
    catch { return json({ error: 'Invalid profile update.' }, 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid profile update.' }, 400);
    if (body && Object.prototype.hasOwnProperty.call(body, 'avatar')) {
      if (typeof body.avatar !== 'string' || !avatarChoices.includes(body.avatar as typeof avatarChoices[number]))
        return json({ error: 'Choose one of the available character avatars.' }, 400);
      const updated = await database().prepare('UPDATE profiles SET avatar=?,updated_at=? WHERE user_id=?')
        .bind(body.avatar, new Date().toISOString(), user.userId).run();
      if (!updated.meta.changes) return json({ error: 'Save your learner name first.' }, 409);
      return json({ saved: true, avatar: body.avatar });
    }
    let name: string;
    try {
      name = profileInput({
        name: body?.name,
        linkedin: "",
        analyticsConsent: false,
      }).name;
    } catch (e) {
      return json(
        { error: e instanceof Error ? e.message : "Invalid name" },
        400,
      );
    }
    const now = new Date().toISOString();
    await database()
      .prepare(
        "INSERT INTO profiles (user_id,email,name,linkedin,analytics_consent,created_at,updated_at) VALUES (?,?,?,'',0,?,?) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email,name=excluded.name,updated_at=excluded.updated_at",
      )
      .bind(user.userId, user.email, name, now, now)
      .run();
    return json({ saved: true, name });
  } catch (e) {
    return unavailable(e);
  }
}
