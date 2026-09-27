import { database, identity, owner, json, unavailable } from "@/lib/server";
import { lagosDay } from "@/lib/validation";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const user = await identity();
    if (!owner(user))
      return json(
        { error: "This dashboard is available to the site owner only." },
        403,
      );
    const db = database(),
      today = lagosDay(),
      since = lagosDay(new Date(Date.now() - 6 * 86400000));
    const [daily, links, recent, subscribers, counts, paths, learning] =
      await Promise.all([
        db
          .prepare(
            "SELECT day, SUM(CASE WHEN kind='visit' THEN 1 ELSE 0 END) AS visits, SUM(CASE WHEN kind='click' THEN 1 ELSE 0 END) AS clicks, COUNT(DISTINCT user_id) AS learners FROM activity WHERE day>=? GROUP BY day ORDER BY day DESC",
          )
          .bind(since)
          .all(),
        db
          .prepare(
            "SELECT target,COUNT(*) AS clicks FROM activity WHERE day=? AND kind='click' GROUP BY target ORDER BY clicks DESC",
          )
          .bind(today)
          .all(),
        db
          .prepare(
            "SELECT a.kind,a.target,a.created_at,p.name,p.email FROM activity a LEFT JOIN profiles p ON p.user_id=a.user_id WHERE a.day=? ORDER BY a.created_at DESC LIMIT 100",
          )
          .bind(today)
          .all(),
        db
          .prepare(
            "SELECT n.email,n.created_at,n.updated_at,p.name FROM newsletter_subscriptions n LEFT JOIN profiles p ON p.user_id=n.user_id WHERE n.active=1 ORDER BY n.updated_at DESC LIMIT 100",
          )
          .all(),
        db
          .prepare(
            "SELECT (SELECT COUNT(*) FROM profiles) AS profiles,(SELECT COUNT(*) FROM newsletter_subscriptions WHERE active=1) AS subscribers",
          )
          .first(),
        db
          .prepare(
            "SELECT primary_skill,COUNT(*) AS learners FROM learning_state WHERE primary_skill IS NOT NULL GROUP BY primary_skill ORDER BY learners DESC",
          )
          .all(),
        db
          .prepare(
            "SELECT COUNT(*) AS completed, SUM(CASE WHEN source='legacy-import' THEN 1 ELSE 0 END) AS imported FROM lesson_progress WHERE completed_at IS NOT NULL",
          )
          .first(),
      ]);
    return json({
      today,
      daily: daily.results,
      links: links.results,
      recent: recent.results,
      subscribers: subscribers.results,
      counts,
      paths: paths.results,
      learning,
    });
  } catch (e) {
    return unavailable(e);
  }
}
