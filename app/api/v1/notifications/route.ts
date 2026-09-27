import {
  database,
  identity,
  owner,
  json,
  sameOrigin,
  unavailable,
} from "@/lib/server";
import { textValue, uuid } from "@/lib/feedback";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!user) return json({ error: "Sign in to read updates." }, 401);
    const db = database(),
      page = Math.max(
        0,
        Math.min(
          100000,
          Number(new URL(request.url).searchParams.get("page")) || 0,
        ),
      );
    const [list, count] = await Promise.all([
      db
        .prepare(
          "SELECT n.id,n.title,n.body,n.href,n.created_at,r.read_at FROM notices n LEFT JOIN notice_reads r ON r.notice_id=n.id AND r.user_id=? WHERE n.user_id IS NULL OR n.user_id=? ORDER BY n.created_at DESC,n.id DESC LIMIT 21 OFFSET ?",
        )
        .bind(user.userId, user.userId, Math.floor(page) * 20)
        .all(),
      db
        .prepare(
          "SELECT COUNT(*) AS n FROM notices n WHERE (n.user_id IS NULL OR n.user_id=?) AND NOT EXISTS (SELECT 1 FROM notice_reads r WHERE r.notice_id=n.id AND r.user_id=?)",
        )
        .bind(user.userId, user.userId)
        .first(),
    ]);
    return json({
      items: list.results.slice(0, 20),
      hasMore: list.results.length > 20,
      unread: count?.n || 0,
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
    if (!user) return json({ error: "Sign in first." }, 401);
    const raw = await request.text();
    if (raw.length > 6000) return json({ error: "Update is too long." }, 413);
    let v;
    try {
      v = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    if (!v || typeof v !== "object")
      return json({ error: "Invalid request." }, 400);
    const db = database(),
      now = new Date().toISOString();
    if (v.action === "publish") {
      if (!owner(user)) return json({ error: "Owner access required." }, 403);
      const title = textValue(v.title, 140),
        body = textValue(v.body, 3000);
      if (!title || !body || !uuid(v.id))
        return json({ error: "Add a title and message." }, 400);
      await db
        .prepare(
          "INSERT OR IGNORE INTO notices (id,user_id,title,body,href,created_at) VALUES (?,NULL,?,?,?,?)",
        )
        .bind(v.id, title, body, "/updates", now)
        .run();
      return json({ ok: true });
    }
    if (v.action !== "read" || typeof v.id !== "string")
      return json({ error: "Invalid notification." }, 400);
    const r = await db
      .prepare(
        "INSERT OR IGNORE INTO notice_reads (user_id,notice_id,read_at) SELECT ?,id,? FROM notices WHERE id=? AND (user_id IS NULL OR user_id=?)",
      )
      .bind(user.userId, now, v.id, user.userId)
      .run();
    return json({ ok: true });
  } catch (e) {
    return unavailable(e);
  }
}
