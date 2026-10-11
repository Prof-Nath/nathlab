"use client";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "./site-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Flame, Sparkles, Check } from "lucide-react";
import { lessons } from "@/lib/learning/lessons";
import type { RewardsResponse } from "@/lib/learning/rewards";
import { dailyMotivation } from "@/lib/learning/daily-motivation";
function useRewards() {
  const { account } = useAccount(),
    [data, setData] = useState<RewardsResponse | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!account?.signedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/v1/rewards");
      const v = (await r.json()) as RewardsResponse & { error?: string };
      if (!r.ok) throw new Error(v.error);
      setData(v);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load activity.");
    } finally {
      setLoading(false);
    }
  }, [account?.signedIn]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { account, data, setData, error, loading, reload };
}
export function LearningActivity({
  preferences = false,
}: {
  preferences?: boolean;
}) {
  const { account, data, setData, error, loading, reload } = useRewards(),
    [visible, setVisible] = useState(false);
  const [timezone, setTimezone] = useState("UTC"),
    [motivation, setMotivation] = useState(true),
    [saving, setSaving] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (data) {
      setTimezone(data.preferences.timezone);
      setMotivation(data.preferences.motivation);
    }
  }, [data]);
  useEffect(() => {
    if (preferences || !data?.preferences.motivation) return;
    try {
      if (sessionStorage.getItem('nathlab-daily-motivation-shown')) return;
      sessionStorage.setItem('nathlab-daily-motivation-shown', '1');
    } catch { /* The message still works when storage is unavailable. */ }
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [data, preferences]);
  if (!account?.signedIn) return null;
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const r = await fetch("/api/v1/rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timezone: timezone.trim(), motivation }),
      });
      const v = (await r.json()) as RewardsResponse & { error?: string };
      if (!r.ok) throw new Error(v.error);
      setData(v);
      setMessage("Learning preferences saved.");
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not save. Please retry.",
      );
    } finally {
      setSaving(false);
    }
  }
  if (loading)
    return (
      <p className="mt-6 text-sm text-slate-400" role="status">
        Loading learning activity…
      </p>
    );
  if (error || !data)
    return (
      <div className="panel mt-6" role="alert">
        <p>{error || "Activity is unavailable."}</p>
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => void reload()}
        >
          Retry activity
        </Button>
      </div>
    );
  const s = data.summary;
  return (
    <section className="mt-6" aria-label="Your learning activity">
      {!preferences && visible && (
        <div
          className="motivation-note mb-4 rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4"
          role="note"
          aria-label="Professor's Daily Motivation"
        >
          <div className="flex items-start justify-between gap-3"><p className="text-sm font-semibold text-cyan-200">Professor&apos;s Daily Motivation</p><button type="button" onClick={() => setVisible(false)} className="rounded px-2 py-1 text-sm text-cyan-200 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300" aria-label="Dismiss daily motivation">Dismiss</button></div>
          <p className="mt-1 leading-7 text-slate-200">
            {account.profile?.name || "Dev"},{" "}
            {dailyMotivation(s).replace(/^./, c => c.toLowerCase())}
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [Flame, s.currentStreak, "Current streak"],
          [Sparkles, s.todayXP, "XP today"],
          [Sparkles, s.weekXP, "XP this week"],
          [Check, s.totalXP, "Total XP"],
        ].map(([Icon, value, label]) => {
          const Symbol = Icon as typeof Flame;
          return (
            <div
              key={String(label)}
              className="rounded-2xl border border-foreground/10 bg-card p-4"
            >
              <Symbol size={18} className="text-cyan-300" />
              <p className="mt-3 text-2xl font-bold">
                {String(value)}
                {label === "Current streak" && (
                  <span className="ml-1 text-sm font-normal text-slate-400">
                    days
                  </span>
                )}
              </p>
              <p className="mt-1 text-sm text-slate-400">{String(label)}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm text-slate-300">
        <p>
          {s.goalComplete
            ? "Today's learning goal complete."
            : "Today's goal: complete one new lesson checkpoint."}
        </p>
        <p>
          Longest streak: {s.longestStreak} days · {s.goalsThisWeek} learning
          days this week
        </p>
      </div>
      <details className="mt-4 rounded-xl border border-foreground/10 p-4">
        <summary className="cursor-pointer text-sm text-cyan-200">
          How XP and streaks work
        </summary>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Earn 50 XP when you first complete a new lesson checkpoint. Repeats,
          page visits and imported or previously completed lessons do not add
          XP. One new checkpoint in a day counts toward your streak. Weeks begin
          on Monday. Daily totals use {s.timezone}. Changing timezone groups
          your activity by that timezone, without adding points.
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          These rewards encourage practice. They do not certify skill or
          guarantee readiness for work. A missed day resets the current streak;
          your XP and completed work remain.
        </p>
        <p className="mt-3 text-sm text-slate-300">{s.motivation}</p>
        {!preferences && (
          <a
            href="/profile#learning-preferences"
            className="mt-3 inline-block text-sm text-cyan-200 underline"
          >
            Change timezone or motivation preference
          </a>
        )}
      </details>
      {preferences && (
        <div id="learning-preferences" className="panel mt-6 scroll-mt-32">
          <h2 className="text-xl font-semibold">Learning preferences</h2>
          <form onSubmit={save} className="mt-5 max-w-xl space-y-4">
            <div>
              <label htmlFor="learning-timezone" className="mb-2 block">
                Learning timezone
              </label>
              <Input
                id="learning-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                maxLength={80}
                list="timezone-examples"
                placeholder="Africa/Lagos"
              />
              <datalist id="timezone-examples">
                {[
                  "UTC",
                  "Africa/Lagos",
                  "Africa/Nairobi",
                  "Europe/London",
                  "America/New_York",
                  "Asia/Kolkata",
                ].map((z) => (
                  <option key={z} value={z} />
                ))}
              </datalist>
              <Button
                variant="outline"
                type="button"
                className="mt-3"
                onClick={() =>
                  setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)
                }
              >
                Use my device timezone
              </Button>
              <p className="mt-2 text-sm text-slate-400">
                Choose an IANA timezone such as Africa/Lagos. Your saved setting
                applies across devices.
              </p>
            </div>
            <label className="flex items-center gap-3">
              <Checkbox
                checked={motivation}
                onCheckedChange={(v) => setMotivation(v === true)}
              />
              Show a brief encouragement on my dashboard
            </label>
            <Button disabled={saving}>
              {saving ? "Saving…" : "Save learning preferences"}
            </Button>
            <p role="status" className="text-sm text-cyan-200">
              {message}
            </p>
          </form>
          <h3 className="mt-7 font-semibold">Recent learning activity</h3>
          {s.recent.length ? (
            <ul className="mt-3 divide-y divide-white/10">
              {s.recent.map((e) => (
                <li
                  key={e.activity_id}
                  className="flex flex-wrap justify-between gap-3 py-3 text-sm"
                >
                  <span>
                    {lessons[Number(e.activity_id.split("-").at(-1)) - 1]
                      ?.title || "Lesson checkpoint"}
                    <span className="ml-2 text-slate-400">
                      {new Date(e.created_at).toLocaleDateString("en-GB", {
                        timeZone: s.timezone,
                      })}
                    </span>
                  </span>
                  <span className="text-cyan-200">+{e.points} XP</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-slate-400">
              Complete a new checkpoint to start your activity record.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
