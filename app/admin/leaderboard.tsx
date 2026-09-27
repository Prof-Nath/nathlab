"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
const metrics = [
  ["todayXP", "Daily XP"],
  ["weekXP", "Weekly XP"],
  ["monthXP", "Monthly XP"],
  ["totalXP", "Total XP"],
  ["currentStreak", "Current streak"],
  ["longestStreak", "Longest streak"],
];
type Row = {
  id: string;
  name: string;
  rank: number;
  todayXP: number;
  weekXP: number;
  monthXP: number;
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
};
type Board = {
  rows: Row[];
  registeredAccounts: number;
  publicMinimum: number;
  publicEnabled: boolean;
  totalLearners: number;
};
export function OwnerLeaderboard() {
  const [metric, setMetric] = useState("weekXP"),
    [data, setData] = useState<Board | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    void fetch("/api/v1/owner/leaderboard?metric=" + metric)
      .then(async (r) => {
        const v = (await r.json()) as Board & { error?: string };
        if (!r.ok) throw new Error(v.error);
        if (active) setData(v);
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Could not load rankings.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [metric, retry]);
  return (
    <section className="panel mb-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">OWNER ONLY</p>
          <h2 className="mt-2 text-xl font-semibold">Practice leaderboard</h2>
        </div>
        <Select value={metric} onValueChange={setMetric}>
          <SelectTrigger aria-label="Rank learners by" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {metrics.map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="my-4 text-sm leading-6 text-slate-300">
        XP periods use UTC for everyone; streaks use each learner's saved
        timezone. Rankings reflect practice, not independently verified skill.
        Ties share a rank. Showing at most 100 learners with earned XP.
      </p>
      <div className="mb-4 rounded-xl border border-foreground/10 p-4">
        <b className="text-cyan-200">Public leaderboard: OFF</b>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          {data
            ? data.registeredAccounts + " registered learning accounts. "
            : ""}
          Public rankings will require at least 500 accounts, a reviewed scoring
          system and your explicit decision to enable them. The public release
          control is not active yet.
        </p>
      </div>
      {busy ? (
        <p role="status">Loading rankings…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button className="mt-3" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </Button>
        </div>
      ) : data?.rows.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Learner</TableHead>
              <TableHead>
                {metrics.find(([key]) => key === metric)?.[1]}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.rank}</TableCell>
                <TableCell>{r.name}</TableCell>
                <TableCell>
                  {r[metric as Exclude<keyof Row, "id" | "name" | "rank">]}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-slate-400">
          No XP earned yet. Real rankings appear after new checkpoints are
          completed.
        </p>
      )}
    </section>
  );
}
