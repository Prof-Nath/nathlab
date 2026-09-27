import { database, identity, owner, json, unavailable } from "@/lib/server";
import { rewardSummary, type RewardEvent } from "@/lib/learning/rewards";
export const dynamic = "force-dynamic";
const metrics = [
  "todayXP",
  "weekXP",
  "monthXP",
  "totalXP",
  "currentStreak",
  "longestStreak",
] as const;
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!owner(user))
      return json({ error: "Only the owner can view this leaderboard." }, 403);
    const metric = new URL(request.url).searchParams.get("metric") || "weekXP";
    if (!metrics.includes(metric as (typeof metrics)[number]))
      return json({ error: "Unknown ranking." }, 400);
    const db = database(),
      now = new Date();
    const [people, events, registered] = await Promise.all([
      db
        .prepare(
          "SELECT DISTINCT r.user_id,COALESCE(p.name,'Learner') AS name,COALESCE(lp.timezone,'UTC') AS timezone FROM learning_rewards r LEFT JOIN profiles p ON p.user_id=r.user_id LEFT JOIN learning_preferences lp ON lp.user_id=r.user_id",
        )
        .all<{ user_id: string; name: string; timezone: string }>(),
      db
        .prepare(
          "SELECT user_id,activity_id,points,created_at FROM learning_rewards ORDER BY user_id,created_at",
        )
        .all<RewardEvent & { user_id: string }>(),
      db
        .prepare(
          "SELECT COUNT(*) AS total FROM (SELECT user_id FROM profiles UNION SELECT user_id FROM learning_state UNION SELECT user_id FROM newsletter_subscriptions)",
        )
        .first<{ total: number }>(),
    ]);
    const byUser = new Map<string, RewardEvent[]>();
    for (const e of events.results) {
      const list = byUser.get(e.user_id) || [];
      list.push(e);
      byUser.set(e.user_id, list);
    }
    const rows = people.results
      .map((p) => {
        const list = byUser.get(p.user_id) || [],
          utc = rewardSummary(list, "UTC", now),
          local = rewardSummary(list, p.timezone, now);
        return {
          id: p.user_id,
          name: p.name,
          todayXP: utc.todayXP,
          weekXP: utc.weekXP,
          monthXP: utc.monthXP,
          totalXP: utc.totalXP,
          currentStreak: local.currentStreak,
          longestStreak: local.longestStreak,
        };
      })
      .sort(
        (a, b) =>
          b[metric as (typeof metrics)[number]] -
            a[metric as (typeof metrics)[number]] || a.id.localeCompare(b.id),
      );
    let previous = -1,
      rank = 0;
    const ranked = rows.map((r, i) => {
      const score = r[metric as (typeof metrics)[number]];
      if (score !== previous) rank = i + 1;
      previous = score;
      return { ...r, rank };
    });
    return json({
      metric,
      rows: ranked.slice(0, 100),
      totalLearners: ranked.length,
      registeredAccounts: registered?.total || 0,
      publicEnabled: false,
      publicMinimum: 500,
      rankingTimezone: "UTC",
    });
  } catch (e) {
    return unavailable(e);
  }
}
