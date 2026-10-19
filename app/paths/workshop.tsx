"use client";
import {GuidedProjectPlan} from '@/components/guided-project';
import { LessonVideo } from "@/app/lesson-video";
import { videoFor } from "@/lib/learning/media";
import { LearningNote } from '@/components/learning-note';
import {AccessNotice} from "@/components/access-notice";
import { lazy, Suspense, useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { NathTutor } from "@/app/nath-tutor";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { pathFor, pathHref } from "@/lib/paths/catalog";
import type { PublicPathModule } from "@/lib/paths/types";
const AILab = lazy(() => import("./ai-lab").then(m => ({default:m.AILab})));
const Drill = lazy(() => import("@/app/learn/drill").then(m => ({default:m.Drill})));
const WebPlayground = lazy(() => import("./web-playground").then(m=>({default:m.WebPlayground})));
const DesignWorkspace = lazy(() => import("./design-workspace").then(m=>({default:m.DesignWorkspace})));
const CyberPractice = lazy(() => import('./cyber-practice').then(m => ({ default: m.CyberPractice })));

type State = {
  signedIn: boolean;
  primarySkill: string | null;
  progress: {
    lesson_id: string;
    draft: string | null;
    revision: number;
    completed_at: string | null;
  }[];
  unlocked: string[];
  approved: string[];
  earnedXP?: number;
};

export function Workshop({ module }: { module: PublicPathModule }) {
  const [state, setState] = useState<State | null>(null),
    [draft, setDraft] = useState(module.starter),
    [revision, setRevision] = useState(0),
    [answers, setAnswers] = useState<number[]>([]),
    [confirmed, setConfirmed] = useState(false),
    [feedback, setFeedback] = useState<{ passed: boolean; message: string }[]>([]),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [showHint, setShowHint] = useState(0),
    [workspaceKey, setWorkspaceKey] = useState(0);
  const video = videoFor("module", module.id) ?? videoFor("lesson", module.id);
  const modules = pathFor(module.skillId),
    index = modules.findIndex((item) => item.id === module.id),
    next = modules[index + 1],
    record = state?.progress.find((row) => row.lesson_id === module.id),
    complete = !!record?.completed_at,
    unlocked = state?.unlocked.includes(module.id) ?? index === 0,
    canSave = state?.signedIn && state.primarySkill === module.skillId && unlocked,
    web = module.skillId === "web";

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/v1/paths?skill=" + module.skillId, {
        cache: "no-store",
      });
      const value = (await response.json()) as State & { error?: string };
      if (!response.ok) throw new Error(value.error || "Could not load progress.");
      setState(value);
      const saved = value.progress.find((row) => row.lesson_id === module.id);
      if (saved) {
        setDraft(saved.draft || module.starter);
        setRevision(saved.revision);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load progress.");
    }
  }
  useEffect(() => {
    void load();
  }, [module.id]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (record?.draft !== draft && canSave) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [draft, record?.draft, canSave]);

  async function update(action: "draft" | "checkpoint") {
    if (!canSave) return;
    setBusy(true);
    setError("");
    setNotice("");
    if (action === "checkpoint") setFeedback([]);
    try {
      const response = await fetch("/api/v1/paths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          moduleId: module.id,
          draft,
          revision,
          answers,
          practiceConfirmed: confirmed,
        }),
      });
      const value = (await response.json()) as State & {
        error?: string;
        feedback?: { passed: boolean; message: string }[];
      };
      if (action === "checkpoint") setFeedback(value.feedback || []);
      if (!response.ok) throw new Error(value.error || "Could not save.");
      setState(value);
      const saved = value.progress.find((row) => row.lesson_id === module.id);
      if (saved) setRevision(saved.revision);
      setNotice(
        action === "checkpoint"
          ? `Checkpoint passed${value.earnedXP ? ` · +${value.earnedXP} XP` : ""}.`
          : "Practice saved to your account.",
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageFrame><AccessNotice id={module.id}/>
      <a className="text-primary underline" href={pathHref(module.skillId)}>
        Back to roadmap
      </a>
      <header className="panel themed-hero mt-6">
        <p className="eyebrow">
          {module.stage} · Module {index + 1} of {modules.length}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{module.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8">{module.outcome}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <NathTutor
            context={{
              skill: module.skillId,
              lessonId: module.id,
              title: module.title,
              concept: module.sections[0].text,
              objective: module.outcome,
              caseFile: module.lab?.data,
              hints: module.hints,
              challenge: module.independent,
              rubric: module.project.rubric,
              draft,
            }}
          />
          <Button asChild variant="outline">
            <a href={"/projects?module=" + module.id}>Open project workspace</a>
          </Button>
        </div>
        {state && !canSave && (
          <p className="mt-4 text-amber-200">
            {!state.signedIn
              ? "Preview is open. Sign in to save practice and checkpoint progress."
              : state.primarySkill !== module.skillId
                ? "Preview is open. Choose this as your primary path to save progress."
                : "Preview is open. Complete the earlier checkpoint before saving this module."}
          </p>
        )}
      </header>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <LearningNote id={module.id}/>
          <section className="panel" aria-label="Practice workflow"><h2 className="text-xl font-semibold">From explanation to your own evidence</h2><ol className="mt-3 list-decimal space-y-2 pl-6"><li>Predict the demonstration, then compare with its explanation.</li><li>Complete guided practice before your independent artifact.</li><li>{web ? 'Run / refresh the code workspace and compare actual behavior with your prediction.' : module.designCase ? 'Use the prototype and evidence fields. This is a local rehearsal, not a real backend or participant study.' : 'Write an evidence and test table in the notes workspace. Calculators use supplied synthetic rows only.'}</li><li>Test a typical case and a boundary or failure case, then save your own draft.</li><li>Answer concept checks and submit project evidence separately for review.</li></ol><div className="mt-4 flex flex-wrap gap-4"><a href="#workshop-workspace" className="text-primary underline">Go to independent workspace</a><a href="#workshop-checkpoint" className="text-primary underline">Go to concept checkpoint</a><a href={"/projects?module="+module.id} className="text-primary underline">Open project evidence</a></div></section>
          {video && <LessonVideo key={video.id} video={video}/>}
          {module.sections.map((section) => (
            <section className="panel prose-copy" key={section.title}>
              <h2>{section.title}</h2>
              <p className="whitespace-pre-line">{section.text}</p>
            </section>
          ))}
          <section className="panel">
            <p className="eyebrow">DEMONSTRATION</p>
            <h2 className="mt-3 text-2xl font-semibold">Watch the reasoning, not only the result</h2>
            <p className="mt-4 whitespace-pre-line leading-7">{module.demonstration}</p>
            <ol className="mt-5 list-decimal space-y-3 pl-6">
              {module.walkthrough.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <section className="panel">
            <p className="eyebrow">GUIDED PRACTICE</p>
            <h2 className="mt-3 text-2xl font-semibold">Try it with support</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6">
              {module.guided.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          {module.lab && <section className="panel">
            <p className="eyebrow">WORKSHOP BRIEF</p>
            <h2 className="mt-3 text-2xl font-semibold">{module.lab.title}</h2>
            <p className="mt-4 leading-7">{module.lab.scope}</p>
            <pre className="mt-4 overflow-auto whitespace-pre-wrap rounded-xl bg-[var(--code-bg)] p-4 text-sm leading-7">{module.lab.data}</pre>
            <ol className="mt-4 list-decimal space-y-3 pl-6">{module.lab.tasks.map(task=><li key={task}>{task}</li>)}</ol>
            <h3 className="mt-5 font-semibold">Evidence to keep</h3>
            <ul className="mt-3 list-disc space-y-2 pl-6">{module.lab.evidence.map(item=><li key={item}>{item}</li>)}</ul>
            {module.lab.simulation && <Suspense fallback={<p className="mt-4" role="status">Preparing local calculator…</p>}><AILab simulation={module.lab.simulation} /></Suspense>}
          </section>}
          <GuidedProjectPlan moduleId={module.id}/>
          {['cybersecurity-workshop-5', 'cybersecurity-workshop-12', 'cybersecurity-workshop-15'].includes(module.id) && <Suspense fallback={<p role="status">Preparing local synthetic exercise…</p>}><CyberPractice key={module.id} id={module.id}/></Suspense>}
          {module.pythonPrerequisite && <section className="panel"><p className="eyebrow">PYTHON CONNECTION</p><h2 className="mt-2 text-xl font-semibold">Prepare to build it yourself</h2><p className="mt-3 leading-7">{module.pythonPrerequisite}</p><a className="mt-3 inline-block text-primary underline" href="/curriculum/python">Review the Python roadmap</a></section>}
          {module.pythonDrill && <Suspense fallback={<p role="status" className="panel">Preparing optional Python runner…</p>}><Drill index={0} customDrill={module.pythonDrill} tutorContext={{skill:module.skillId,lessonId:module.id,title:module.title,hints:module.pythonDrill.hints,challenge:module.pythonDrill.brief}} previewLabel="Optional Python practice · local result only" onDirty={()=>{}} onPassed={()=>{}} /></Suspense>}
          <section id="workshop-workspace" tabIndex={-1} className="panel scroll-mt-40">
            <p className="eyebrow">INDEPENDENT PRACTICE</p>
            <h2 className="mt-3 text-2xl font-semibold">Build evidence of understanding</h2>
            <p className="mt-4 leading-7">{module.independent}</p>
            {web ? <Suspense fallback={<p role="status">Preparing code workspace…</p>}><WebPlayground key={workspaceKey} draft={draft} onChange={setDraft} challenge={module.webChallenge}/></Suspense> : module.designCase ? <Suspense fallback={<p role="status">Preparing design workspace…</p>}><DesignWorkspace key={workspaceKey} draft={draft} onChange={setDraft} caseFile={module.designCase}/></Suspense> : <div className="mt-5 grid gap-4">
              <div>
                <label className="mb-2 block font-medium" htmlFor="workshop-draft">
                  {web ? "HTML, CSS and JavaScript workspace" : "Your working notes and solution"}
                </label>
                <Textarea
                  id="workshop-draft"
                  className="min-h-80 font-mono text-base"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={16000}
                />
              </div>
            </div>}
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  if (draft !== module.starter && !window.confirm('Reset the current workspace? Download or save useful changes first. Your saved account draft is not deleted.')) return;
                  setDraft(module.starter);
                  setWorkspaceKey(value=>value+1);
                }}
              >
                Reset
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowHint((value) => Math.min(value + 1, module.hints.length))}
              >
                Hint
              </Button>
              <Button variant="outline" onClick={() => {
                const url = URL.createObjectURL(new Blob([draft], { type: web ? "text/html" : "text/plain" }));
                const link = document.createElement("a");
                link.href = url;
                link.download = module.id + (web ? ".html" : ".txt");
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}>Download work</Button>
              <Button disabled={!canSave || busy} onClick={() => void update("draft")}>
                {busy ? "Saving…" : "Save practice"}
              </Button>
            </div>
            {module.hints.slice(0, showHint).map((hint) => (
              <p className="mt-3 rounded-xl border border-primary/20 p-3" key={hint}>
                {hint}
              </p>
            ))}
          </section>
          {module.crossTrack&&<section className="panel"><h2 className="text-xl font-semibold">Optional companion practice</h2><p className="mt-3">{module.crossTrack.brief}</p><a className="mt-3 inline-block text-primary underline" href={pathHref(module.crossTrack.skill,module.crossTrack.module)}>Explore the companion module</a><p className="mt-3 text-sm">Exploring keeps your primary skill and saved progress.</p></section>}
          <section className="panel">
            <p className="eyebrow">DEBUGGING & PROBLEM SOLVING</p>
            <h2 className="mt-3 text-2xl font-semibold">Find what is missing</h2>
            <p className="mt-4 leading-7">{module.debugging.prompt}</p>
            <details className="mt-4 rounded-xl border p-4">
              <summary className="cursor-pointer text-primary">Compare your reasoning</summary>
              <p className="mt-3 leading-7">{module.debugging.explanation}</p>
            </details>
          </section>
          <section id="workshop-checkpoint" tabIndex={-1} className="panel scroll-mt-40">
            <p className="eyebrow">CHECKPOINT</p>
            <h2 className="mt-3 text-2xl font-semibold">Prove the concept, then move on</h2>
            <p className="mt-3 text-sm text-muted-foreground">This checks concepts. Your submitted project evidence is reviewed separately.</p>
            <div className="mt-5 space-y-6">
              {module.checks.map((question, q) => (
                <fieldset key={question.prompt}>
                  <legend className="font-semibold">{q + 1}. {question.prompt}</legend>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, choice) => (
                      <label className="flex cursor-pointer gap-3 rounded-xl border p-3" key={option}>
                        <input
                          type="radio"
                          name={`question-${q}`}
                          checked={answers[q] === choice}
                          onChange={() => {
                            setAnswers(current => { const next=[...current]; next[q]=choice; return next; });
                            setFeedback([]);
                          }}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  {feedback[q] && <p className="mt-2 text-sm" role="status">{feedback[q].passed ? "Passed: " : "Review: "}{feedback[q].message}</p>}
                </fieldset>
              ))}
            </div>
            <label className="mt-6 flex items-start gap-3">
              <Checkbox checked={confirmed} onCheckedChange={(value) => setConfirmed(value === true)} />
              <span>I completed and tested my own independent practice before this checkpoint.</span>
            </label>
            <p className="mt-4 text-sm" role="status">{module.checks.filter((_,q)=>Number.isInteger(answers[q])).length} of {module.checks.length} questions answered. {confirmed ? 'Independent practice confirmed.' : 'Complete your practice and confirm it before checking.'}</p>
            <Button className="mt-5" disabled={!canSave || busy || complete || !confirmed || module.checks.some((_,q)=>!Number.isInteger(answers[q]))} onClick={() => void update("checkpoint")}>
              {complete ? "Checkpoint passed" : busy ? "Checking…" : "Check answers"}
            </Button>
            {notice && <p className="mt-4 text-emerald-300" role="status">{notice}</p>}
            {error && <p className="mt-4 text-orange-200" role="alert">{error}</p>}
          </section>
        </div>
        <aside className="space-y-5 xl:sticky xl:top-24">
          <section className="panel">
            <p className="eyebrow">IN THIS MODULE</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>Concept and real situation</li><li>Worked demonstration</li><li>Guided practice</li><li>Independent workspace</li><li>Debugging activity</li><li>{module.checks.length}-question checkpoint</li><li>Reviewable project</li>
            </ul>
          </section>
          <section className="panel">
            <p className="eyebrow">PROJECT</p>
            <h2 className="mt-3 text-lg font-semibold">{module.project.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{module.project.brief}</p>
            <a className="mt-4 inline-block text-primary underline" href={"/projects?module=" + module.id}>Build and submit evidence</a>
          </section>
          <section className="panel">
            <p className="eyebrow">REFERENCE POINTS</p>
            <ul className="mt-3 space-y-2 text-sm">
              {module.sources.map((source) => <li key={source.url}><a className="text-primary underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}
            </ul>
          </section>
          {complete && next && <Button asChild className="w-full"><a href={pathHref(module.skillId, next.id)}>Continue to Module {index + 2}</a></Button>}
        </aside>
      </div>
    </PageFrame>
  );
}
