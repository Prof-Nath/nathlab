"use client";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { OwnerLeaderboard } from "./leaderboard";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
type Stats = {
  paths: { primary_skill: string; learners: number }[];
  learning: { completed: number; imported: number };
  today: string;
  counts: { profiles: number; subscribers: number };
  daily: { day: string; visits: number; clicks: number; learners: number }[];
  links: { target: string; clicks: number }[];
  recent: {
    kind: string;
    target: string;
    created_at: string;
    name: string | null;
    email: string | null;
  }[];
  subscribers: {
    email: string;
    name: string | null;
    created_at: string;
    updated_at: string;
  }[];
};
export default function Admin() {
  const [data, setData] = useState<Stats | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/owner");
      const v = (await r.json()) as Stats & { error?: string };
      if (!r.ok) throw new Error(v.error);
      setData(v);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load the dashboard.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const today = data?.daily.find((x) => x.day === data.today);
  const time = (value: string) =>
    new Date(value).toLocaleString("en-GB", { timeZone: "Africa/Lagos" });
  return (
    <PageFrame>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">OWNER DASHBOARD</p>
          <h1 className="mt-3 text-4xl font-bold">See how learning grows.</h1>
        </div>
        <Button onClick={() => void refresh()} disabled={busy}>
          {busy ? "Loading…" : "Refresh"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="panel mt-6 text-orange-200">
          {error}
        </p>
      )}
      {!data && busy && (
        <p role="status" className="mt-8">
          Loading your dashboard…
        </p>
      )}
      {data && (
        <>
          <p className="mt-5 max-w-4xl leading-7 text-slate-300">
            Activity includes only signed-in learners who opted in. Counts are
            not all website traffic. Dates use Lagos time (UTC+1). Newsletter
            subscribers are separate from paid customers.
          </p>
          <div className="my-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [today?.visits || 0, "Page visits today"],
              [today?.clicks || 0, "Link clicks today"],
              [today?.learners || 0, "Distinct learners today"],
              [data.counts.subscribers, "Active newsletter subscribers"],
            ].map(([n, label]) => (
              <div key={label} className="panel">
                <p className="text-3xl font-bold text-cyan-200">{n}</p>
                <p className="mt-2 text-sm text-slate-300">{label}</p>
              </div>
            ))}
          </div>
          <div className="panel mb-7 flex flex-wrap justify-between gap-3">
            <p>{data.counts.profiles} saved learner profiles</p>
            <p className="text-amber-200">
              Payments and email delivery are not connected.
            </p>
          </div>
          <section className="panel mb-7">
            <h2 className="text-xl font-semibold">Listen and respond</h2>
            <p className="mt-3 text-muted-foreground">
              Read learner reports privately, reply and share platform updates.
            </p>
            <div className="mt-4 flex flex-wrap gap-5">
              <a href="/admin/preview" className="text-primary underline">
                Inspect curriculum (Owner Preview)
              </a>
              <a href="/admin/projects" className="text-primary underline">
                Project reviews
              </a>
              <a href="/admin/feedback" className="text-primary underline">
                Feedback inbox
              </a>
              <a href="/updates" className="text-primary underline">
                Publish an update
              </a>
            </div>
          </section>
          <OwnerLeaderboard />
          <section className="panel mb-7">
            <h2 className="text-xl font-semibold">Visual lesson production</h2>
            <p className="mt-3 leading-7 text-slate-300">
              Track planned tutorials and see which videos are ready for
              learners.
            </p>
            <a
              href="/admin/media"
              className="mt-4 inline-block text-cyan-300 underline"
            >
              Open the video production list →
            </a>
          </section>
          <section className="panel mb-7">
            <h2 className="text-xl font-semibold">Learning paths</h2>
            <p className="my-3 text-slate-300">
              {data.learning.completed} saved checkpoint completions, including{" "}
              {data.learning.imported || 0} imported from earlier device
              practice. These are practice records, not verified qualifications.
            </p>
            {data.paths.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Primary skill</TableHead>
                    <TableHead>Learners</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.paths.map((p) => (
                    <TableRow key={p.primary_skill}>
                      <TableCell>{p.primary_skill}</TableCell>
                      <TableCell>{p.learners}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-slate-400">No primary paths chosen yet.</p>
            )}
          </section>
          <section className="panel mb-7">
            <h2 className="mb-4 text-xl font-semibold">
              Activity over the last 7 days
            </h2>
            {data.daily.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Day</TableHead>
                    <TableHead>Visits</TableHead>
                    <TableHead>Clicks</TableHead>
                    <TableHead>Distinct learners</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 7 }, (_, i) => {
                    const day = new Date(
                        Date.parse(data.today + "T12:00:00Z") - i * 86400000,
                      )
                        .toISOString()
                        .slice(0, 10),
                      r = data.daily.find((d) => d.day === day);
                    return (
                      <TableRow key={day}>
                        <TableCell>{day}</TableCell>
                        <TableCell>{r?.visits || 0}</TableCell>
                        <TableCell>{r?.clicks || 0}</TableCell>
                        <TableCell>{r?.learners || 0}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <p className="text-slate-400">
                No opted-in activity recorded yet. Real counts will appear as
                learners use the site.
              </p>
            )}
          </section>
          <section className="panel mb-7" aria-labelledby="career-engagement-heading">
            <h2 id="career-engagement-heading" className="text-xl font-semibold">Career preparation navigation today</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Aggregate clicks on these on-site links by learners who opted in to activity analytics. Repeat clicks count. These are not published posts, LinkedIn profile views, completed connections or verified referrals.</p>
            <ul className="mt-4 space-y-2">{[
              ['/portfolio', 'Portfolio navigation'],
              ['/portfolio#career-profile', 'LinkedIn project preparation'],
              ['/profile#linkedin-profile', 'LinkedIn URL settings'],
            ].map(([target, label]) => <li key={target}>{label}: {data.links.find(link => link.target === target)?.clicks || 0}</li>)}</ul>
            <p className="mt-3 text-sm text-muted-foreground">External LinkedIn actions and inbound referral attribution are not tracked.</p>
          </section>
          <section className="panel mb-7">
            <h2 className="mb-4 text-xl font-semibold">Links clicked today</h2>
            {data.links.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Destination</TableHead>
                    <TableHead>Clicks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.links.map((r) => (
                    <TableRow key={r.target}>
                      <TableCell>{r.target}</TableCell>
                      <TableCell>{r.clicks}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-slate-400">No link clicks recorded today.</p>
            )}
          </section>
          <section className="panel mb-7">
            <h2 className="text-xl font-semibold">Recent activity</h2>
            <p className="my-3 text-sm text-slate-400">
              Latest 100 events today. Identity appears only for learners who
              consented and have not withdrawn it.
            </p>
            {data.recent.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Learner</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Page</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recent.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell>{time(r.created_at)}</TableCell>
                      <TableCell>{r.name || "Identity removed"}</TableCell>
                      <TableCell>{r.email || "—"}</TableCell>
                      <TableCell>{r.kind}</TableCell>
                      <TableCell>{r.target}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-slate-400">No activity to show.</p>
            )}
          </section>
          <section className="panel">
            <h2 className="text-xl font-semibold">Newsletter subscribers</h2>
            <p className="my-3 text-sm text-slate-400">
              Latest 100 active subscriptions. These learners asked to receive
              updates; this is not a paid-subscription list.
            </p>
            {data.subscribers.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Preference updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.subscribers.map((r) => (
                    <TableRow key={r.email}>
                      <TableCell>{r.name || "Not set"}</TableCell>
                      <TableCell>{r.email}</TableCell>
                      <TableCell>{time(r.updated_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-slate-400">
                No active newsletter subscriptions yet.
              </p>
            )}
          </section>
        </>
      )}
    </PageFrame>
  );
}
