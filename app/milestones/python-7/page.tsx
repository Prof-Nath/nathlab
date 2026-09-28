"use client";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Drill } from "@/app/learn/drill";
import { clientAPI } from "@/lib/client-api";
import { milestone7, anagramDrill } from "@/lib/learning/milestone-7";
type State = {
  ready: boolean;
  missing: { id: string; title: string }[];
  primaryPython: boolean;
  draft: string;
  revision: number;
  passedAt: string | null;
  projectApproved: boolean;
};
export default function Milestone() {
  const [data, setData] = useState<State | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);
  async function reload() {
    setLoading(true);
    setError("");
    try {
      setData(await clientAPI<State>("/api/v1/milestones"));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load milestone progress.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void reload();
  }, []);
  async function save(body: Record<string, unknown>) {
    const d = await clientAPI<State>("/api/v1/milestones", body);
    setData(d);
    return d.revision;
  }
  return (
    <PageFrame>
      <a href="/my-learning" className="text-primary underline">
        ← My Learning
      </a>
      <p className="eyebrow mt-7">CUMULATIVE MILESTONE · MODULES 1–7</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        Use the pieces. Build the whole.
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
        First solve a problem independently. Then build a useful program and
        explain your choices. This milestone combines what you learned across
        seven modules.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          [
            "1",
            "Prepare",
            data?.ready
              ? "Modules 1–7 ready"
              : "Finish the lessons and module assessments",
          ],
          [
            "2",
            "Solve",
            data?.passedAt
              ? "Anagram challenge passed"
              : "Build and test your own function",
          ],
          [
            "3",
            "Build and prove",
            data?.projectApproved
              ? "Project approved"
              : "Submit your expense tracker for review",
          ],
        ].map(([n, title, detail]) => (
          <div key={n} className="panel">
            <p className="eyebrow">STEP {n}</p>
            <h2 className="mt-2 font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
          </div>
        ))}
      </div>
      {error && (
        <div className="panel mt-5" role="alert">
          <p>{error}</p>
          <Button
            variant="outline"
            className="mt-3"
            disabled={busy || loading}
            onClick={() => void reload()}
          >
            Retry loading
          </Button>
        </div>
      )}
      {loading && !data && (
        <p role="status" className="mt-5">
          Loading your milestone progress…
        </p>
      )}
      {data && !data.ready && (
        <section className="panel mt-6">
          <h2 className="text-xl font-semibold">
            Prepare before attempting the milestone
          </h2>
          <p className="mt-3">
            You can read the brief now. Choose Python and finish all lesson
            checkpoints and assessments in Modules 1–7 to save your challenge
            and project work.
          </p>
          {data.missing.length > 0 && (
            <ul className="mt-4 space-y-2">
              {data.missing.map((m) => (
                <li key={m.id}>
                  {m.title} ·{" "}
                  <a
                    className="text-primary underline"
                    href={"/assessment?module=" + m.id}
                  >
                    View assessment requirements
                  </a>
                </li>
              ))}
            </ul>
          )}
          <Button asChild className="mt-4">
            <a href="/my-learning">Continue preparing</a>
          </Button>
        </section>
      )}
      {data?.passedAt && data.projectApproved && (
        <p role="status" className="panel mt-6 border-primary/40">
          Milestone complete: challenge passed and your project has an approved
          submission. Keep the project and its review as evidence of your work.
        </p>
      )}
      <section className="panel mt-7">
        <p className="eyebrow">PART A · INDEPENDENT PROBLEM SOLVING</p>
        <h2 className="mt-3 text-2xl font-semibold">
          Same letters, different order?
        </h2>
        <p className="my-4 leading-7">
          An anagram has the same characters with the same counts. For example,
          listen and silent match; aab and abb do not. Before coding, explain
          your plan and predict what happens with empty strings. Try
          independently before opening the hints.
        </p>
        {data?.ready ? (
          <Drill
            index={0}
            customDrill={anagramDrill}
            initialDraft={data.draft || null}
            initialRevision={data.revision}
            initialPassed={!!data.passedAt}
            onDirty={() => {}}
            onBusy={setBusy}
            onPassed={() => {}}
            onSave={(code, revision) =>
              save({ action: "draft", code, revision })
            }
            onReport={(results, code, revision) =>
              save({ action: "check", results, code, revision })
            }
          />
        ) : (
          <>
            <p className="leading-7 text-muted-foreground">
              {anagramDrill.brief}
            </p>
            <pre className="mt-4 overflow-auto rounded-xl bg-background p-4">
              <code>{anagramDrill.starter}</code>
            </pre>
          </>
        )}
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          The browser calls your function and checks its returned value,
          including repeated characters, case, empty strings, punctuation and
          spaces. A browser pass is practice evidence; the project receives a
          separate owner review.
        </p>
      </section>
      <section className="panel mt-7">
        <p className="eyebrow">PART B · CUMULATIVE PROJECT</p>
        <h2 className="mt-3 text-2xl font-semibold">
          Your personal expense tracker
        </h2>
        <p className="mt-4 leading-7">{milestone7.brief}</p>
        <h3 className="mt-6 text-lg font-semibold">What to build</h3>
        <ol className="mt-3 list-decimal space-y-3 pl-5 leading-7">
          {milestone7.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
        <h3 className="mt-7 text-lg font-semibold">
          Prove it with these scenarios
        </h3>
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scenario</TableHead>
                <TableHead>Try this</TableHead>
                <TableHead>Expected result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {milestone7.acceptance.map(([name, input, expected]) => (
                <TableRow key={name}>
                  <TableCell className="min-w-32 whitespace-normal align-top font-medium">
                    {name}
                  </TableCell>
                  <TableCell className="min-w-48 whitespace-normal align-top">
                    {input}
                  </TableCell>
                  <TableCell className="min-w-56 whitespace-normal align-top">
                    {expected}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Start each scenario with a fresh state unless it explicitly adds to
          the previous example. Record expected and actual results and include
          at least two tests of your own.
        </p>
        <details className="mt-6 rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-semibold">
            Review rubric
          </summary>
          <ul className="mt-4 list-disc space-y-3 pl-5">
            {milestone7.rubric.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </details>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <a href={"/projects?module=" + milestone7.id}>
              Open milestone project workspace
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/practice?view=project&module=python-problem-solving-7">
              Review the Module 7 practice project
            </a>
          </Button>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Save your draft after the seven modules are ready. Pass Part A before
          submitting Part B. You can continue your regular lessons while the
          owner reviews your project.
        </p>
      </section>
      <section className="panel mt-7">
        <h2 className="text-xl font-semibold">
          What you are bringing together
        </h2>
        <ul className="mt-4 space-y-3">
          {milestone7.skills.map(([range, skills]) => (
            <li key={range}>
              <strong>Modules {range}:</strong> {skills}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-muted-foreground">
          Later milestones are planned for Modules 14, 20 and 25. This first
          project intentionally runs without files, a database or an API; those
          tools belong to later stages.
        </p>
      </section>
    </PageFrame>
  );
}
