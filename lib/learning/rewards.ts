export const CHECKPOINT_XP = 50;
export type RewardEvent = {
  activity_id: string;
  points: number;
  created_at: string;
};
export function validTimezone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 80) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}
export function dayInZone(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return get("year") + "-" + get("month") + "-" + get("day");
}
export function shiftDay(day: string, offset: number) {
  return new Date(Date.parse(day + "T12:00:00Z") + offset * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function rewardSummary(
  events: RewardEvent[],
  timezone = "UTC",
  now = new Date(),
) {
  const today = dayInZone(now, timezone);
  const weekday = new Date(today + "T12:00:00Z").getUTCDay(),
    weekStart = shiftDay(today, -((weekday + 6) % 7));
  const monthStart = today.slice(0, 7) + "-01",
    days = new Map<string, number>();
  let total = 0,
    todayXP = 0,
    weekXP = 0,
    monthXP = 0;
  for (const e of events) {
    if (new Date(e.created_at) > now) continue;
    const day = dayInZone(new Date(e.created_at), timezone);
    total += e.points;
    days.set(day, (days.get(day) || 0) + 1);
    if (day === today) todayXP += e.points;
    if (day >= weekStart && day <= today) weekXP += e.points;
    if (day >= monthStart && day <= today) monthXP += e.points;
  }
  const ordered = [...days.keys()].sort();
  let longest = 0,
    run = 0,
    previous = "";
  for (const day of ordered) {
    run = previous && shiftDay(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  let current = 0,
    cursor = days.has(today) ? today : shiftDay(today, -1);
  while (days.has(cursor)) {
    current++;
    cursor = shiftDay(cursor, -1);
  }
  const lastDay = ordered.at(-1) || null;
  const motivation =
    todayXP > 0
      ? current >= 7
        ? "Your steady practice is adding up. Take a moment to appreciate it."
        : "You made progress today. Give yourself time to let it settle."
      : lastDay && current === 0
        ? "Your streak ended. Your progress did not. Return when you are ready."
        : current > 0
          ? "One meaningful lesson is enough. Learn at a pace you can sustain."
          : "Start with one idea. Understanding it is progress.";
  return {
    timezone,
    today,
    weekStart,
    totalXP: total,
    todayXP,
    weekXP,
    monthXP,
    currentStreak: current,
    longestStreak: longest,
    goalComplete: days.has(today),
    learningDays: days.size,
    goalsThisWeek: ordered.filter((d) => d >= weekStart && d <= today).length,
    lastDay,
    motivation,
    recent: [...events]
      .filter((e) => new Date(e.created_at) <= now)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 10),
  };
}
export type RewardSummary = ReturnType<typeof rewardSummary>;
export type RewardsResponse = {
  summary: RewardSummary;
  preferences: { timezone: string; motivation: boolean };
};
