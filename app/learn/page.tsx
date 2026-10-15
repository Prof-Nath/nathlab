"use client";
import {GuidedProjectPlan} from '@/components/guided-project';
import { LearningNote } from '@/components/learning-note';
import {AccessNotice} from "@/components/access-notice";
import { assessmentLink } from "@/lib/learning/module-gates";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  LockKeyhole,
  Menu,
  PlayCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LegacyProgress } from "./legacy-progress";
import { DeepLesson } from "./deep-lesson";
const LazyDrill = lazy(() => import("./drill").then(module => ({default:module.Drill})));
function Drill(props: React.ComponentProps<typeof import("./drill").Drill>) { return <Suspense fallback={<p role="status">Preparing Python practice…</p>}><LazyDrill {...props}/></Suspense>; }
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { SiteHeader } from "@/app/site-shell";
import { LessonVideo } from "@/app/lesson-video";
import { ModuleRecap } from "./module-recap";
import { videoFor } from "@/lib/learning/media";
import roadmap from "@/lib/learning/python-roadmap.json";

import { lessons } from "@/lib/learning/lessons";
import { lessonId } from "@/lib/learning/curriculum";
import { useLearning } from "@/lib/learning/use-learning";
import {
  courseLessons,
  modules,
  moduleFor,
  lessonIndex,
  requiredMask,
  firstLessonId,
  adjacentLessonIndex,
  moduleLabel,
} from "@/lib/learning/curriculum";
import {
  lessonStatus,
  lessonLink,
  resumeIndex,
} from "@/lib/learning/navigation";

export default function Learn() {
  const { data, loading, error, reload, mutate } = useLearning();
  const [index, setIndex] = useState(lessonIndex(firstLessonId)),
    [expandedModule, setExpandedModule] = useState('python-start'),
    [choice, setChoice] = useState<number | null>(null),
    [result, setResult] = useState<"right" | "wrong" | null>(null),
    [drawer, setDrawer] = useState(false);
  const [drillReady, setDrillReady] = useState(false),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false);
  const [reasoningMask, setReasoningMask] = useState(0),
    [drillBusy, setDrillBusy] = useState(false),
    [reasoningBusy, setReasoningBusy] = useState(false);
  const [step, setStep] = useState("learn"),
    [earnedXP, setEarnedXP] = useState(0);
  const initialized = useRef(false);
  useEffect(() => {
    const desktop = matchMedia('(min-width: 1024px)');
    const closeMobile = () => { if (desktop.matches) setDrawer(false); };
    desktop.addEventListener('change', closeMobile);
    return () => desktop.removeEventListener('change', closeMobile);
  }, []);
  function goStep(value: string) {
    setStep(value);
    const url = new URL(window.location.href);
    url.searchParams.set("step", value);
    url.searchParams.delete("lesson");
    url.searchParams.set("lessonId", lessonId(index));
    url.hash = "";
    history.replaceState(null, "", url);
    document.getElementById("lesson-steps")?.scrollIntoView({ block: "start" });
  }
  const focused = data?.signedIn && data.state?.primary_skill === "python";
  const completed = focused
    ? lessons.flatMap((_, i) =>
        data?.progress.some(
          (p) => p.lesson_id === lessonId(i) && p.completed_at,
        )
          ? [i]
          : [],
      )
    : [];
  const row = data?.progress.find((p) => p.lesson_id === lessonId(index));
  useEffect(() => {
    if (
      loading ||
      step !== "practice" ||
      !["#coding-drill", "#reasoning-checks"].includes(window.location.hash)
    )
      return;
    const frame = requestAnimationFrame(() =>
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [loading, step, index]);
  useEffect(() => {
    if (!data || initialized.current) return;
    initialized.current = true;
    const params = new URLSearchParams(window.location.search),
      requested = params.has("lessonId")
        ? lessonIndex(params.get("lessonId")!)
        : params.has("lesson")
          ? Number(params.get("lesson"))
          : Math.max(0, resumeIndex(data));
    const target = params.has("sample")
      ? lessonIndex(firstLessonId)
      : requested;
    const requestedStep = ["#coding-drill", "#reasoning-checks"].includes(
      window.location.hash,
    )
      ? "practice"
      : params.get("step");
    if (
      requestedStep &&
      ["learn", "practice", "checkpoint"].includes(requestedStep)
    )
      setStep(requestedStep);
    if (
      Number.isInteger(target) &&
      target >= 0 &&
      target < lessons.length &&
      lessonStatus(data, target).unlocked
    ) {
      setIndex(target);
      setExpandedModule(moduleFor(target).id);
      if (focused && (params.has("lesson") || params.has("lessonId")))
        void mutate({ action: "resume", lessonId: lessonId(target) }).catch(
          (e) =>
            setMessage(
              e instanceof Error ? e.message : "Could not save your place.",
            ),
        );
    }
  }, [data]);
  const lesson = lessons[index];
  const module = moduleFor(index),
    lessonPosition =
      module.lessons.findIndex((l) => l.id === lessonId(index)) + 1;
  const beginner = !!courseLessons[index].drill.beginner;
  const mask = requiredMask(index),
    checkCount = courseLessons[index].content.checks.length;
  const video = videoFor("lesson", lessonId(index));
  const effectiveMask = focused ? row?.reasoning_mask || 0 : reasoningMask;
  const reasoningPassed = effectiveMask === mask,
    codePassed = focused ? !!row?.drill_passed : drillReady;
  const reasoningCount = courseLessons[index].content.checks.filter(
    (_, q) => effectiveMask & (1 << q),
  ).length;
  function openPractice(target: string) {
    goStep("practice");
    const url = new URL(window.location.href);
    url.hash = target;
    history.replaceState(null, "", url);
    requestAnimationFrame(() => {
      const element = document.getElementById(target);
      element?.scrollIntoView({ block: "start" });
      element?.focus({ preventScroll: true });
    });
  }
  async function selectLesson(i: number) {
    if (busy || drillBusy || reasoningBusy) {
      setMessage("Please wait for your current check or save to finish.");
      return;
    }
    if (dirty) {
      setMessage("Save or download your draft before changing lessons.");
      return;
    }
    if (i === index) {
      setDrawer(false);
      return;
    }
    if (lessonStatus(data, i).unlocked) {
      setExpandedModule(moduleFor(i).id);
      setMessage("");
      if (focused) {
        try {
          await mutate({ action: "resume", lessonId: lessonId(i) });
        } catch (e) {
          setMessage(
            e instanceof Error ? e.message : "Could not save your place.",
          );
          return;
        }
      }
      setReasoningMask(0);
      setDrillReady(false);
      setIndex(i);
      setStep("learn");
      history.replaceState(null, "", lessonLink(i));
      setChoice(null);
      setResult(null);
      setEarnedXP(0);
      setDrawer(false);
      window.scrollTo({ top: 0 });
    }
  }
  async function submit() {
    if (choice === null || !reasoningPassed || !codePassed) return;
    setMessage("");
    setBusy(true);
    try {
      if (focused) {
        const saved = await mutate({
          action: "checkpoint",
          lessonId: lessonId(index),
          choice,
        });
        setEarnedXP(saved.earnedXP || 0);
        setResult("right");
      } else setResult(choice === lesson.correct ? "right" : "wrong");
    } catch (e) {
      setResult(null);
      setMessage(
        e instanceof Error
          ? e.message
          : "Could not save your result. Your answer is still selected; retry when connected.",
      );
    } finally {
      setBusy(false);
    }
  }
  const nextIndex = adjacentLessonIndex(index, 1),
    previousIndex = adjacentLessonIndex(index, -1);
  function next() {
    if (nextIndex >= 0 && completed.includes(index))
      void selectLesson(nextIndex);
  }
  // Separate IDs keep the desktop navigation and open mobile dialog distinct.
  const lessonNavigation = (prefix: string) => (
          <nav className="space-y-6" aria-label="Python stages and lessons">
            {roadmap.phases.map((phase) => <section key={phase.id} aria-labelledby={prefix + '-stage-' + phase.id}>
              <h3 id={prefix + '-stage-' + phase.id} className="mb-3 border-b border-foreground/10 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{phase.title}</h3>
              <div className="space-y-2">
              {modules.filter(m => roadmap.modules.find(item => item.id === m.id)?.phase === phase.id).map((m) => (
              <section key={m.id} className="rounded-xl border border-foreground/10">
                <h4><button type="button" aria-expanded={expandedModule === m.id} aria-controls={prefix + '-lessons-' + m.id} onClick={() => setExpandedModule(value => value === m.id ? '' : m.id)} className="flex w-full items-center justify-between gap-2 rounded-xl p-3 text-left text-sm font-semibold text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                  <span className="min-w-0 break-words">{moduleLabel(m)}{m.id !== 'python-start' ? ' · ' + m.title : ''}</span><ChevronRight size={16} className={expandedModule === m.id ? 'rotate-90 shrink-0' : 'shrink-0'} aria-hidden="true" />
                </button></h4>
                {expandedModule === m.id && <div id={prefix + '-lessons-' + m.id} className="space-y-1 px-2 pb-2">
                  {m.lessons.map((entry, li) => {
                    const i = lessonIndex(entry.id),
                      l = entry.lesson,
                      unlocked = lessonStatus(data, i).unlocked;
                    return (
                      <button
                        key={entry.id}
                        onClick={() => selectLesson(i)}
                        disabled={!unlocked}
                        aria-current={i === index ? "step" : undefined}
                        aria-label={`${li + 1}. ${l.title}${completed.includes(i) ? ', completed' : unlocked ? '' : ', locked'}`}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${i === index ? "border-cyan-300/25 bg-cyan-300/8" : "border-transparent hover:bg-foreground/5"} ${!unlocked ? "cursor-not-allowed opacity-45" : ""}`}
                      >
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${completed.includes(i) ? "bg-emerald-300/10 text-emerald-300" : i === index ? "bg-cyan-300 text-primary-foreground" : "bg-foreground/5 text-slate-500"}`}
                        >
                          {completed.includes(i) ? (
                            <Check size={17} />
                          ) : unlocked ? (
                            <PlayCircle size={17} />
                          ) : (
                            <LockKeyhole size={15} />
                          )}
                        </span>
                        <span className="min-w-0">
                          <b className="block break-words text-sm leading-snug">
                            {li + 1}. {l.title}
                          </b>
                          <span className="text-sm text-slate-400">
                            {l.minutes} minutes
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>}
              </section>
            ))}</div></section>)}
          </nav>
  );
  if (loading || !data)
    return (
      <>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>
        <section className="panel mx-auto mt-8 max-w-3xl">
          {error ? (
            <>
              <p role="alert">{error}</p>
              <Button onClick={() => void reload()}>Retry</Button>
            </>
          ) : (
            <p role="status">Loading your saved lessons…</p>
          )}
        </section>
        </main>
      </>
    );
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="min-h-screen min-w-0 bg-background text-slate-100">
      <div className="mx-auto max-w-[1500px] px-5"><AccessNotice id={lessonId(index)}/></div>
      <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[310px_1fr]">
        <aside className="hidden min-w-0 overflow-y-auto border-r border-foreground/8 bg-card p-5 lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-64px)]">
          <p className="eyebrow">PYTHON LEARNING PATH</p>
          <h2 className="mt-2 text-xl font-bold">Your modules</h2>
          <p className="mb-6 mt-2 text-sm text-slate-400">{completed.length} of {lessons.length} available checkpoints passed</p>
          {lessonNavigation('desktop')}
        </aside>
        <article className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8 lg:py-12">
          <div className="mb-6 flex items-center justify-between">
            <a
              href="/my-learning"
              className="inline-flex items-center gap-2 text-sm text-cyan-300"
            >
              <ArrowLeft size={16} />
              My Learning
            </a>
            <Sheet open={drawer} onOpenChange={setDrawer}>
              <SheetTrigger asChild><Button variant="outline" className="lg:hidden"><Menu size={16} />Lessons</Button></SheetTrigger>
              <SheetContent side="left" className="w-[min(360px,90vw)] overflow-y-auto bg-card">
                <SheetHeader><SheetTitle>Your Python modules</SheetTitle><SheetDescription>{completed.length} of {lessons.length} available checkpoints passed. Choose an unlocked lesson.</SheetDescription></SheetHeader>
                {message && <p role="alert" className="px-4 text-orange-200">{message}</p>}
                <div className="px-4 pb-6">{lessonNavigation('mobile')}</div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="mb-8">
            <p className="mb-3 text-sm text-cyan-200">
              {moduleLabel(module)}
              {module.id !== "python-start" ? " · " + module.title : ""}
            </p>
            <div className="flex items-center gap-3">
              <Badge className="bg-cyan-300/10 text-cyan-200">
                LESSON {lessonPosition} OF {module.lessons.length}
              </Badge>
              <span className="text-sm text-slate-400">
                {lesson.minutes} min
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
              {lesson.title}
            </h1>
            <p className="mt-4 text-slate-400">
              Learn the idea, practise it, then check your understanding.
            </p>
          </div>
          {focused &&
            completed.includes(index) &&
            lessonPosition === module.lessons.length &&
            module.id !== "python-start" && (
              <section className="panel mb-6 border-cyan-300/25">
                <h2 className="font-semibold">
                  Your next step: module assessment
                </h2>
                <p className="my-3 text-slate-300">
                  Finish five tasks that bring this module’s ideas together.
                  Previously earned access and lesson progress stay with you.
                </p>
                <Button asChild>
                  <a href={assessmentLink(module.id)}>
                    Open module assessment →
                  </a>
                </Button>
              </section>
            )}
          {focused && <LegacyProgress onImport={mutate} />}
          {!focused && (
            <section className="panel mb-6 border-cyan-300/20">
              <p className="text-lg font-semibold">Free lesson preview</p>
              <p className="mt-2 leading-7 text-slate-300">
                Try this lesson and its drill. Choose Python as your primary
                path to study the available free modules and save progress to
                your account.
              </p>
              <a
                className="mt-4 inline-block text-cyan-300 underline"
                href="/explore/python"
              >
                Choose the Python path
              </a>
            </section>
          )}
          {row?.source === "legacy-import" && (
            <p className="mb-4 text-sm text-slate-400">
              Earlier device practice imported. Repeat the drills to check your
              understanding.
            </p>
          )}
          {message && (
            <p
              role="alert"
              className="mb-6 rounded-xl border border-orange-300/30 p-4 text-orange-200"
            >
              {message}
            </p>
          )}
          <Tabs value={step} onValueChange={goStep}>
            <TabsList
              id="lesson-steps"
              aria-label="Lesson steps"
              className="mb-5 w-full scroll-mt-36"
            >
              <TabsTrigger value="learn">1. Learn</TabsTrigger>
              <TabsTrigger value="practice">2. Practice</TabsTrigger>
              <TabsTrigger value="checkpoint">3. Checkpoint</TabsTrigger>
            </TabsList>
            <TabsContent
              value="learn"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              {index === 0 && (
                <section className="panel mb-8">
                  <p className="eyebrow">BEFORE YOUR FIRST LINE OF CODE</p>
                  <h2 className="mt-3 text-xl font-bold">
                    What is programming?
                  </h2>
                  <p className="mt-3 leading-7 text-slate-300">
                    Programming is writing precise instructions a computer can
                    follow. Think of calculating a shopping bill: the prices are
                    input, adding them is processing, and the total is output.
                    Python is a language for writing those steps.
                  </p>
                  <a
                    href="/start#python"
                    className="mt-4 inline-block text-cyan-300 underline"
                  >
                    Read the full beginner introduction and try a tiny example
                  </a>
                </section>
              )}
              <section className="mb-8 rounded-2xl border border-foreground/8 bg-card p-5">
                <h2 className="flex items-center gap-2 font-semibold">
                  <BookOpen className="text-cyan-300" size={19} />
                  By the end, you can
                </h2>
                <ul className="mt-3 grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
                  {lesson.objectives.map((o) => (
                    <li key={o} className="flex gap-2">
                      <Check className="mt-0.5 text-emerald-300" size={16} />
                      {o}
                    </li>
                  ))}
                </ul>
              </section>
              {video && (
                <LessonVideo
                  key={video.id}
                  video={video}
                  active={step === "learn"}
                />
              )}
              <section className="lesson">
                <p>{lesson.intro}</p>
                <h2>{lesson.heading}</h2>
                <p>{lesson.detail}</p>
                <pre>
                  <code>{lesson.code}</code>
                </pre>
                <h2>Remember these points</h2>
                <ul>
                  {lesson.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="note">
                  <Lightbulb size={20} />
                  <p>{lesson.tip}</p>
                </div>
              </section>
              <LearningNote id={lessonId(index)}/>
              {module.projectLessonId===lessonId(index)&&<GuidedProjectPlan moduleId={module.id}/>}
              <DeepLesson
                key={"concept-" + index}
                index={index}
                section="learn"
                onPracticePassed={() => {}}
              />
              {lessonPosition === module.lessons.length && (
                <ModuleRecap moduleId={module.id} />
              )}
              <Button className="mt-6" onClick={() => goStep("practice")}>
                Try the practice
                <ChevronRight />
              </Button>
            </TabsContent>
            <TabsContent
              value="practice"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <p className="rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4 leading-7 text-slate-300">
                There are two separate practice requirements: written reasoning
                answers and a coding drill. Passing the code tests does not
                answer the reasoning questions. Complete both before the final
                knowledge question.
              </p>
              <div className="my-4 flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => openPractice("reasoning-checks")}
                >
                  Reasoning: {reasoningCount}/{checkCount}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => openPractice("coding-drill")}
                >
                  Coding drill: {codePassed ? "Passed" : "To do"}
                </Button>
              </div>
              {beginner && (
                <Drill
                  key={"drill-" + index}
                  index={index}
                  initialDraft={focused ? row?.draft : null}
                  initialRevision={row?.revision || 0}
                  onBusy={setDrillBusy}
                  initialPassed={focused ? !!row?.drill_passed : false}
                  onDirty={setDirty}
                  onSave={
                    focused
                      ? async (code, revision) => {
                          const saved = await mutate({
                            action: "draft",
                            lessonId: lessonId(index),
                            code,
                            revision,
                          });
                          return saved.progress.find(
                            (p) => p.lesson_id === lessonId(index),
                          )!.revision;
                        }
                      : undefined
                  }
                  onReport={
                    focused
                      ? async (results, code, revision) => {
                          const saved = await mutate({
                            action: "drill",
                            lessonId: lessonId(index),
                            results,
                            code,
                            revision,
                          });
                          return saved.progress.find(
                            (p) => p.lesson_id === lessonId(index),
                          )!.revision;
                        }
                      : undefined
                  }
                  onPassed={() => setDrillReady(true)}
                />
              )}
              <DeepLesson
                key={index}
                index={index}
                section="practice"
                onBusy={setReasoningBusy}
                initialMask={focused ? row?.reasoning_mask || 0 : 0}
                onCheck={
                  focused
                    ? async (question, answer) => {
                        await mutate({
                          action: "reasoning",
                          lessonId: lessonId(index),
                          question,
                          answer,
                        });
                      }
                    : undefined
                }
                onPracticePassed={() => {}}
                onProgress={setReasoningMask}
              />
              {!beginner && (
                <Drill
                  key={"drill-" + index}
                  index={index}
                  initialDraft={focused ? row?.draft : null}
                  initialRevision={row?.revision || 0}
                  onBusy={setDrillBusy}
                  initialPassed={focused ? !!row?.drill_passed : false}
                  onDirty={setDirty}
                  onSave={
                    focused
                      ? async (code, revision) => {
                          const saved = await mutate({
                            action: "draft",
                            lessonId: lessonId(index),
                            code,
                            revision,
                          });
                          return saved.progress.find(
                            (p) => p.lesson_id === lessonId(index),
                          )!.revision;
                        }
                      : undefined
                  }
                  onReport={
                    focused
                      ? async (results, code, revision) => {
                          const saved = await mutate({
                            action: "drill",
                            lessonId: lessonId(index),
                            results,
                            code,
                            revision,
                          });
                          return saved.progress.find(
                            (p) => p.lesson_id === lessonId(index),
                          )!.revision;
                        }
                      : undefined
                  }
                  onPassed={() => setDrillReady(true)}
                />
              )}
              <section className="panel mt-6" aria-live="polite">
                <h2 className="text-xl font-semibold">Your next step</h2>
                <p className="my-3 text-slate-300">
                  {!codePassed
                    ? "Pass the coding drill and save its result."
                    : !reasoningPassed
                      ? `${focused ? 'Your coding drill is saved to your account.' : 'Your coding drill passed in this preview; it is not saved to an account.'} Complete ${checkCount - reasoningCount} remaining written reasoning check(s).`
                      : "Both practice requirements are complete. You can now answer the checkpoint question."}
                </p>
                {!codePassed ? (
                  <Button onClick={() => openPractice("coding-drill")}>
                    Go to coding drill
                  </Button>
                ) : !reasoningPassed ? (
                  <Button onClick={() => openPractice("reasoning-checks")}>
                    Finish written reasoning
                  </Button>
                ) : (
                  <Button onClick={() => goStep("checkpoint")}>
                    Open checkpoint
                    <ChevronRight />
                  </Button>
                )}
              </section>
            </TabsContent>
            <TabsContent
              value="checkpoint"
              forceMount
              className="data-[state=inactive]:hidden"
            >
              <section
                className="panel mb-5"
                aria-label="Checkpoint requirements"
              >
                <h2 className="text-xl font-semibold">
                  Your checkpoint checklist
                </h2>
                <ul className="my-4 space-y-3 text-slate-300">
                  <li>
                    {reasoningCount === checkCount ? "✓" : "○"} Written
                    reasoning: {reasoningCount} of {checkCount} passed
                  </li>
                  <li>
                    {codePassed ? "✓" : "○"} Coding drill:{" "}
                    {codePassed ? "passed" : "not yet passed"}
                  </li>
                  <li>
                    {choice !== null ? "✓" : "○"} Final answer:{" "}
                    {choice !== null ? "selected" : "choose an option below"}
                  </li>
                </ul>
                <div className="flex flex-wrap gap-3">
                  {reasoningCount < checkCount && (
                    <Button onClick={() => openPractice("reasoning-checks")}>
                      Complete missing reasoning
                    </Button>
                  )}
                  {!codePassed && (
                    <Button
                      variant="outline"
                      onClick={() => openPractice("coding-drill")}
                    >
                      Open coding drill
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() => void reload()}
                  >
                    Refresh saved progress
                  </Button>
                </div>
                {error && (
                  <p role="alert" className="mt-3 text-orange-200">
                    {error}
                  </p>
                )}
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  If you passed these checks on another page, refresh to
                  retrieve the saved result. Your current draft stays in this
                  editor.
                </p>
              </section>
              <section className="rounded-[24px] border border-violet-300/20 themed-hero p-5 sm:p-7">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-violet-300">KNOWLEDGE CHECK</p>
                  <span className="text-sm text-slate-500">Required</span>
                </div>
                <h2 className="mt-4 whitespace-pre-line text-xl font-semibold leading-8">
                  {lesson.question}
                </h2>
                <div className="mt-5 grid gap-3">
                  {lesson.options.map((o, i) => (
                    <button
                      key={o}
                      aria-pressed={choice === i}
                      onClick={() => {
                        setChoice(i);
                        setResult(null);
                      }}
                      className={`rounded-xl border p-4 text-left transition ${choice === i ? "border-violet-300 bg-violet-300/10" : "border-foreground/10 bg-background/60 hover:border-foreground/20"}`}
                    >
                      <span className="mr-3 text-slate-500">
                        {String.fromCharCode(65 + i)}.
                      </span>
                      {o}
                    </button>
                  ))}
                </div>
                {result && (
                  <div
                    className={`mt-5 rounded-xl border p-4 ${result === "right" ? "border-emerald-300/20 bg-emerald-300/8 text-emerald-100" : "border-orange-300/20 bg-orange-300/8 text-orange-100"}`}
                  >
                    <b>
                      {result === "right"
                        ? "Correct. Knowledge checks passed."
                        : "Not yet. Try again."}
                    </b>
                    <p className="mt-1 text-sm leading-6 opacity-80">
                      {result === "right"
                        ? lesson.explanation
                        : "Review the explanation and compare every option carefully."}
                    </p>
                  </div>
                )}
                {result === "right" && earnedXP > 0 && (
                  <p
                    role="status"
                    className="reward-celebration mt-4 rounded-xl border border-cyan-300/30 bg-cyan-300/10 p-4 text-cyan-100"
                  >
                    +{earnedXP} XP. A new checkpoint completed. Your learning
                    day counts toward your streak.
                  </p>
                )}
                {!reasoningPassed && (
                  <p className="mt-4 text-sm text-slate-300">
                    The coding drill and written reasoning are separate.{" "}
                    {checkCount - reasoningCount} reasoning answer(s) still need
                    to pass. Use Complete missing reasoning above.
                  </p>
                )}
                {!codePassed && (
                  <p className="mt-3 text-sm text-slate-300">
                    Pass the coding drill in Practice before completing this
                    checkpoint.
                  </p>
                )}
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => goStep("practice")}
                >
                  Return to practice
                </Button>
                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <Button
                    onClick={submit}
                    disabled={
                      busy ||
                      drillBusy ||
                      choice === null ||
                      !reasoningPassed ||
                      !codePassed
                    }
                    className="bg-violet-400 text-primary-foreground hover:bg-violet-300"
                  >
                    {busy ? "Saving answer…" : "Check answer"}
                  </Button>
                  {completed.includes(index) &&
                    lessonPosition === module.lessons.length &&
                    module.id !== "python-start" && (
                      <Button asChild>
                        <a href={assessmentLink(module.id)}>
                          Open module assessment →
                        </a>
                      </Button>
                    )}
                  {completed.includes(index) &&
                    nextIndex >= 0 &&
                    lessonStatus(data, nextIndex).unlocked && (
                      <Button
                        onClick={next}
                        className="bg-cyan-300 text-primary-foreground hover:bg-cyan-200"
                      >
                        {lessonPosition === module.lessons.length
                          ? "Start next module"
                          : "Next lesson"}
                        <ChevronRight />
                      </Button>
                    )}
                </div>
                {completed.includes(index) &&
                  lessonPosition === module.lessons.length && (
                    <p className="mt-5 text-emerald-200">
                      {beginner
                        ? "Start Here complete. Keep a copy of your learner card, then continue to Foundations."
                        : "Lesson checkpoints complete. Pass the five-task module assessment, then finish your independent project, README and test log."}{" "}
                      <a
                        className="underline"
                        href={"/practice?view=project&module=" + module.id}
                      >
                        Open project brief
                      </a>
                    </p>
                  )}
                {!focused && result === "right" && (
                  <a
                    className="mt-4 block text-cyan-300 underline"
                    href="/explore/python"
                  >
                    Choose Python to save progress and continue
                  </a>
                )}
              </section>
            </TabsContent>
          </Tabs>
          <a
            className="mt-8 block text-primary underline"
            href={"/feedback?from=" + encodeURIComponent(lessonLink(index))}
          >
            Report a problem with this lesson
          </a>
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              disabled={
                previousIndex < 0 || !lessonStatus(data, previousIndex).unlocked
              }
              onClick={() => selectLesson(previousIndex)}
            >
              <ChevronLeft />
              Previous
            </Button>
            <span className="text-xs text-slate-500 sm:text-sm">
              {focused
                ? "Checkpoints saved to your account"
                : "Preview only · progress is not saved to an account"}
            </span>
          </div>
        </article>
      </div>
      </main>
    </>
  );
}
