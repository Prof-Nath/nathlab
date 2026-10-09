"use client";
import {AccessNotice} from "@/components/access-notice";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { Drill } from "@/app/learn/drill";
import { clientAPI } from "@/lib/client-api";
import type { AssessmentData } from "@/lib/learning/assessment-types";
const labels = [
  "Trace the output",
  "Find the bug",
  "Test the boundary",
  "Make a decision",
  "Build a solution",
];
export default function Assessment() {
  const [data, setData] = useState<AssessmentData | null>(null),
    [moduleId, setModuleId] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [drillBusy, setDrillBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [task, setTask] = useState(0),
    [answer, setAnswer] = useState(""),
    [choice, setChoice] = useState<number | null>(null),
    [name, setName] = useState("Dev");
  async function load(id: string) {
    try {
      const d = await clientAPI<AssessmentData>(
        "/api/v1/assessments?module=" + encodeURIComponent(id),
      );
      setData(d);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load your assessment.",
      );
    }
  }
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("module") || "";
    setModuleId(id);
    void load(id);
  }, []);
  async function save(body: Record<string, unknown>) {
    const d = await clientAPI<AssessmentData>("/api/v1/assessments", {
      ...body,
      moduleId,
    });
    setData(d);
    return d;
  }
  async function submit(start = false) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await save(
        start
          ? { action: "start", name }
          : { action: "answer", task, answer, choice },
      );
      setNotice(
        start
          ? "Your assessment is ready. Work through all five tasks."
          : "Passed and saved. Continue when you are ready.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save. Retry.");
    } finally {
      setBusy(false);
    }
  }
  function select(n: number) {
    if (busy || drillBusy) return;
    if (
      dirty &&
      !window.confirm(
        "Leave this coding draft? Save or download it first to keep your changes.",
      )
    )
      return;
    setTask(n);
    setChoice(null);
    setAnswer("");
    setError("");
    setNotice("");
    setDirty(false);
  }
  const passed = data
    ? Array.from(
        { length: 5 },
        (_, i) => !!(data.passedMask & (1 << i)),
      ).filter(Boolean).length
    : 0;
  return (
    <PageFrame>{moduleId&&<AccessNotice id={moduleId}/>}
      <a className="text-cyan-300 underline" href="/my-learning">
        ← Back to My Learning
      </a>
      <p className="eyebrow mt-7">MODULE ASSESSMENT</p>
      <h1 className="mt-3 text-3xl font-bold">
        {data?.title || "Prove what you learned"}
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-slate-300">
        Five tasks: trace, debug, test, decide and code. Pass all five to finish
        this module assessment and open the next module. Your saved passes stay
        with you when you retry.
      </p>
      {error && (
        <div className="panel mt-5" role="alert">
          <p>{error}</p>
          {!data && (
            <Button className="mt-3" onClick={() => void load(moduleId)}>
              Retry loading
            </Button>
          )}
        </div>
      )}
      {!data && !error && (
        <p className="mt-6" role="status">
          Loading your saved assessment…
        </p>
      )}
      {data && !data.ready && (
        <section className="panel mt-6">
          <h2 className="font-semibold">
            Finish this module’s lesson checkpoints first.
          </h2>
          <p className="my-3 text-slate-300">
            Your practice, written reasoning and lesson checkpoint must be
            saved. Choose Python as your primary path to continue.
          </p>
          <Button asChild>
            <a href="/my-learning">View my lesson progress</a>
          </Button>
        </section>
      )}
      {data?.ready && !data.started && (
        <section className="panel mt-6 max-w-2xl">
          <h2 className="text-xl font-semibold">Make it yours</h2>
          <p className="my-3 text-slate-300">
            Use any display name you like. Relevant coding exercises can use it.
            You can leave and resume this same assessment later.
          </p>
          <label className="block" htmlFor="assessment-name">
            Your display name
          </label>
          <input
            id="assessment-name"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-xl border bg-background p-3"
          />
          <Button
            className="mt-4"
            disabled={busy || !name.trim()}
            onClick={() => void submit(true)}
          >
            {busy ? "Starting…" : "Start five-task assessment"}
          </Button>
        </section>
      )}
      {data?.ready && data.started && (
        <>
          <div className="panel mt-6">
            <div className="flex flex-wrap justify-between gap-3">
              <strong>{passed} of 5 tasks passed</strong>
              <span className="text-slate-300">Saved to your account</span>
            </div>
            <progress
              className="mt-4 w-full accent-cyan-400"
              max={5}
              value={passed}
              aria-label="Assessment tasks passed"
            />
            <div
              className="mt-4 flex flex-wrap gap-2"
              aria-label="Assessment tasks"
            >
              {labels.map((label, i) => (
                <button
                  key={label}
                  onClick={() => select(i)}
                  disabled={busy || drillBusy}
                  aria-current={i === task ? "step" : undefined}
                  className={
                    "rounded-xl border px-3 py-3 text-left text-sm " +
                    (i === task
                      ? "border-cyan-300 bg-cyan-300/10"
                      : "border-border")
                  }
                >
                  {data.passedMask & (1 << i) ? "✓ " : ""}
                  {i + 1}. {label}
                </button>
              ))}
            </div>
          </div>
          {data.completedAt && (
            <section className="panel mt-5 border-emerald-400/40" role="status">
              <h2 className="text-xl font-semibold">All five tasks passed.</h2>
              <p className="my-3">
                {data.nextLessonId
                  ? "The next module is unlocked."
                  : "You have completed the final module assessment. Review your projects and the skills you can demonstrate."}
              </p>
              <Button asChild>
                <a
                  href={
                    data.nextLessonId
                      ? "/learn?lessonId=" +
                        encodeURIComponent(data.nextLessonId)
                      : "/practice?view=project"
                  }
                >
                  {data.nextLessonId
                    ? "Start next module"
                    : "Review your projects"}
                </a>
              </Button>
            </section>
          )}
          <section className="panel mt-6" aria-labelledby="task-title">
            <p className="eyebrow">
              TASK {task + 1} OF 5{" "}
              {data.passedMask & (1 << task) ? "· PASSED" : ""}
            </p>
            <h2 id="task-title" className="mt-3 text-2xl font-semibold">
              {labels[task]}
            </h2>
            {task === 0 && (
              <>
                <p className="my-4">
                  What does this code print? Write each output on its own line.
                </p>
                <pre className="overflow-x-auto rounded-xl bg-background p-5">
                  <code>{data.trace}</code>
                </pre>
                <label className="mt-5 block" htmlFor="trace-answer">
                  Your predicted output
                </label>
                <textarea
                  id="trace-answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={5}
                  className="mt-2 w-full rounded-xl border bg-background p-4 font-mono"
                />
              </>
            )}
            {task > 0 && task < 4 && (
              <fieldset className="mt-5">
                <legend className="mb-4 text-lg">
                  {data.questions[task - 1].prompt}
                </legend>
                <div className="space-y-3">
                  {data.questions[task - 1].options.map((option, i) => (
                    <label
                      key={option}
                      className={
                        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 " +
                        (choice === i
                          ? "border-cyan-300 bg-cyan-300/10"
                          : "border-border")
                      }
                    >
                      <input
                        type="radio"
                        name="assessment-choice"
                        className="mt-1"
                        checked={choice === i}
                        onChange={() => setChoice(i)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {task === 4 && (
              <div className="mt-5">
                <Drill
                  key={moduleId}
                  index={0}
                  customDrill={data.drill}
                  initialDraft={data.draft || null}
                  initialRevision={data.revision}
                  initialPassed={!!(data.passedMask & 16)}
                  onDirty={setDirty}
                  onBusy={setDrillBusy}
                  onPassed={() => {}}
                  onSave={async (code, revision) =>
                    (await save({ action: "draft", code, revision })).revision
                  }
                  onReport={async (results, code, revision) =>
                    (await save({ action: "drill", results, code, revision }))
                      .revision
                  }
                />
              </div>
            )}
            {notice && (
              <p role="status" className="mt-4 text-emerald-300">
                {notice}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {task < 4 && (
                <Button
                  disabled={
                    busy || (task === 0 ? !answer.trim() : choice === null)
                  }
                  onClick={() => void submit()}
                >
                  {busy ? "Saving…" : "Check answer"}
                </Button>
              )}
              {task < 4 && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => select(task + 1)}
                >
                  Next task →
                </Button>
              )}
            </div>
          </section>
          <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-400">
            These are learning assessments. Coding checks run in your browser.
            Local projects, database work and other advanced tools still need
            hands-on practice and review; these passes do not award a verified
            professional certification.
          </p>
        </>
      )}
    </PageFrame>
  );
}
