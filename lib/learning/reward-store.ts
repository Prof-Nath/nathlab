import { database } from "@/lib/server";
import { rewardSummary, type RewardEvent } from "./rewards";
export async function getRewards(userId: string) {
  const db = database();
  const [prefs, rows] = await Promise.all([
    db
      .prepare(
        "SELECT timezone,motivation FROM learning_preferences WHERE user_id=?",
      )
      .bind(userId)
      .first<{ timezone: string; motivation: number }>(),
    db
      .prepare(
        "SELECT activity_id,points,created_at FROM learning_rewards WHERE user_id=? ORDER BY created_at DESC",
      )
      .bind(userId)
      .all<RewardEvent>(),
  ]);
  const preferences = {
    timezone: prefs?.timezone || "UTC",
    motivation: prefs?.motivation !== 0,
  };
  return {
    summary: rewardSummary(rows.results, preferences.timezone),
    preferences,
  };
}
