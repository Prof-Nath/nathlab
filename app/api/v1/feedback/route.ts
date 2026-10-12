import {
  database,
  identity,
  owner,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { safeContext, uuid, textValue } from "@/lib/feedback";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to view feedback." }, 401);
    const db = database(),
      params = new URL(request.url).searchParams,
      admin = params.get("owner") === "1";
    if (admin && !owner(user))
      return json({ error: "Owner access required." }, 403);
    const id = params.get("id");
    if (id) {
      const ticket = await db
        .prepare(
          "SELECT * FROM feedback_tickets WHERE id=? AND (?=1 OR user_id=?)",
        )
        .bind(id, admin ? 1 : 0, user.userId)
        .first();
      if (!ticket) return json({ error: "Feedback not found." }, 404);
      const messages = await db
        .prepare(
          "SELECT id,ticket_id,author_role,body,created_at FROM feedback_messages WHERE ticket_id=? ORDER BY created_at,id LIMIT 200",
        )
        .bind(id)
        .all();
      return json({ ticket, messages: messages.results });
    }
    const page = Math.max(0, Math.min(100000, Number(params.get("page")) || 0));
    const rows = await db
      .prepare(
        "SELECT * FROM feedback_tickets WHERE (?=1 OR user_id=?) ORDER BY created_at DESC,id DESC LIMIT 21 OFFSET ?",
      )
      .bind(admin ? 1 : 0, user.userId, Math.floor(page) * 20)
      .all();
    return json({
      tickets: rows.results.slice(0, 20),
      hasMore: rows.results.length > 20,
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
    if (!user) return json({ error: "Sign in to send feedback." }, 401);
    const raw = await request.text();
    if (raw.length > 10000)
      return json({ error: "Please shorten your message." }, 413);
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    if (!v || typeof v !== "object")
      return json({ error: "Invalid request." }, 400);
    const db = database(),
      now = new Date().toISOString(),
      id = v.id;
    if (v.action === "create") {
      const subject = textValue(v.subject, 140),
        body = textValue(v.body, 4000);
      if (
        !uuid(id) ||
        !subject ||
        !body ||
        !["problem", "suggestion", "sponsorship", "partnership"].includes(v.kind)
      )
        return json(
          {
            error:
              "Choose a category, add a subject and write a message (up to 4,000 characters).",
          },
          400,
        );
      const existing = await db
        .prepare("SELECT id,user_id FROM feedback_tickets WHERE id=?")
        .bind(id)
        .first();
      if (existing)
        return existing.user_id === user.userId
          ? json({ id })
          : json({ error: "Please retry with a new report." }, 409);
      const profile = await db
        .prepare("SELECT name FROM profiles WHERE user_id=?")
        .bind(user.userId)
        .first();
      const [created] = await db.batch([
        db
          .prepare(
            "INSERT INTO feedback_tickets (id,user_id,email,name,kind,subject,context,status,created_at,updated_at) SELECT ?,?,?,?,?,?,?,'open',?,? WHERE (SELECT COUNT(*) FROM feedback_tickets WHERE user_id=? AND created_at>?)<5",
          )
          .bind(
            id,
            user.userId,
            user.email,
            String(profile?.name || "Learner"),
            v.kind,
            subject,
            safeContext(v.context),
            now,
            now,
            user.userId,
            new Date(Date.now() - 3600000).toISOString(),
          ),
        db
          .prepare(
            "INSERT INTO feedback_messages (id,ticket_id,author_role,body,created_at) SELECT ?,?,'learner',?,? WHERE EXISTS (SELECT 1 FROM feedback_tickets WHERE id=? AND user_id=?)",
          )
          .bind(id, id, body, now, id, user.userId),
      ]);
      if (!created.meta.changes)
        return json(
          {
            error:
              "You have sent five reports this hour. Please wait before starting another.",
          },
          429,
        );
      return json({ id }, 201);
    }
    if (!uuid(id)) return json({ error: "Invalid feedback reference." }, 400);
    const ticket = await db
      .prepare("SELECT * FROM feedback_tickets WHERE id=?")
      .bind(id)
      .first();
    if (!ticket || (!owner(user) && ticket.user_id !== user.userId))
      return json({ error: "Feedback not found." }, 404);
    if (v.action === "status") {
      if (!owner(user)) return json({ error: "Owner access required." }, 403);
      if (!["open", "reviewing", "resolved"].includes(v.status))
        return json({ error: "Invalid status." }, 400);
      await db
        .prepare("UPDATE feedback_tickets SET status=?,updated_at=? WHERE id=?")
        .bind(v.status, now, id)
        .run();
      return json({ ok: true });
    }
    if (v.action !== "reply") return json({ error: "Unknown action." }, 400);
    const body = textValue(v.body, 4000),
      messageId = v.messageId;
    if (!body || !uuid(messageId))
      return json({ error: "Write a reply of up to 4,000 characters." }, 400);
    const existing = await db
      .prepare("SELECT ticket_id FROM feedback_messages WHERE id=?")
      .bind(messageId)
      .first();
    if (existing)
      return existing.ticket_id === id
        ? json({ ok: true })
        : json({ error: "Please retry." }, 409);
    const count = await db
      .prepare("SELECT COUNT(*) AS n FROM feedback_messages WHERE ticket_id=?")
      .bind(id)
      .first();
    if (Number(count?.n) >= 200)
      return json(
        { error: "This conversation is full. Please start a new report." },
        409,
      );
    const role = owner(user) ? "owner" : "learner";
    const inserts = [
      db
        .prepare(
          "INSERT INTO feedback_messages (id,ticket_id,author_role,body,created_at) VALUES (?,?,?,?,?)",
        )
        .bind(messageId, id, role, body, now),
      db
        .prepare("UPDATE feedback_tickets SET updated_at=?,status=? WHERE id=?")
        .bind(now, role === "owner" ? "reviewing" : "open", id),
    ];
    if (role === "owner")
      inserts.push(
        db
          .prepare(
            "INSERT INTO notices (id,user_id,title,body,href,created_at) VALUES (?,?,?,?,?,?)",
          )
          .bind(
            messageId,
            ticket.user_id,
            "A reply to your feedback",
            "The owner replied to: " + ticket.subject,
            "/feedback?id=" + id,
            now,
          ),
      );
    await db.batch(inserts);
    return json({ ok: true });
  } catch (e) {
    return unavailable(e);
  }
}
