"use client";
import { useState } from "react";
import Link from "next/link";
import { PageFrame, Greeting } from "./site-shell";
import { WelcomeInvite } from "./welcome/welcome-flow";
import { LearningActivity } from "./learning-activity";
import { brand } from "@/lib/site-config";
import { OpportunitiesLink } from './opportunities-link';
import { useLearning } from "@/lib/learning/use-learning";
import { skillById } from "@/lib/learning/catalog";
import { assessmentLink } from "@/lib/learning/module-gates";
import { modulesFor } from "@/lib/learning/curriculum";
import { courseLessons } from "@/lib/learning/curriculum";
import { lessonLink, lessonStatus, resumeIndex } from "@/lib/learning/navigation";
import { hasPath, pathFor, pathHref } from "@/lib/paths/catalog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SkillArtwork } from "@/components/skill-artwork";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ArrowRight, Sparkles } from "lucide-react";
export default function LearnerDashboard() {
  const { data, loading, error, reload } = useLearning(),
    skill = skillById(data?.state?.primary_skill);
  const modules = modulesFor(skill?.id || ""),
    entries = modules.flatMap((m) => m.lessons),
    pathEntries = hasPath(skill?.id) ? pathFor(skill!.id) : [],
    learningEntries = entries.length ? entries : pathEntries,
    total = learningEntries.length;
  const completed = learningEntries.filter((entry) =>
    data?.progress.some((p) => p.lesson_id === entry.id && p.completed_at),
  ).length;
  const pendingAssessment = modules.find(
    (m) =>
      m.id !== "python-start" &&
      m.lessons.every((l) =>
        data?.progress.some((p) => p.lesson_id === l.id && p.completed_at),
      ) &&
      !data?.assessments?.some((a) => a.module_id === m.id && a.completed_at),
  );
  const finished = total > 0 && completed === total,
    learningHref = hasPath(skill?.id) ? pathHref(skill!.id) : "/learn",
    nextPythonIndex = skill?.id === "python" ? resumeIndex(data) : -1,
    nextPython = nextPythonIndex >= 0 ? courseLessons[nextPythonIndex] : null,
    nextWorkshop = pathEntries.find((entry) =>
      !data?.progress.some((row) => row.lesson_id === entry.id && row.completed_at),
    ),
    nextTitle = nextPython?.lesson.title || nextWorkshop?.title || "Review your project",
    nextHref = nextPython
      ? lessonLink(nextPythonIndex, lessonStatus(data, nextPythonIndex).row?.drill_passed ? "checkpoint" : "learn")
      : nextWorkshop
        ? pathHref(skill!.id, nextWorkshop.id)
        : hasPath(skill?.id)
          ? "/projects?module=" + pathEntries[pathEntries.length - 1]?.id
          : "/my-learning",
    projectHref =
      hasPath(skill?.id) && pathEntries.length
        ? "/projects?module=" +
          (pathEntries.find((entry) =>
            data?.progress.some(
              (row) => row.lesson_id === entry.id && row.completed_at,
            ),
          )?.id || pathEntries[0].id)
        : "/practice?view=project";
  const [answer, setAnswer] = useState(""),
    [feedback, setFeedback] = useState("");
  return (
    <PageFrame>
      <WelcomeInvite />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-slate-300">
          <Greeting />
        </p>
        <Link href="/explore" className="text-sm text-cyan-300">
          Explore all skills ↗
        </Link>
      </div>
      {loading ? (
        <section className="panel" role="status">
          Loading your learning space…
        </section>
      ) : error ? (
        <section className="panel" role="alert">
          <p>{error}</p>
          <Button className="mt-4" onClick={() => void reload()}>
            Retry
          </Button>
        </section>
      ) : !skill ? (
        <section className="panel border-cyan-300/20 themed-hero">
          <p className="eyebrow">YOUR NEXT STEP</p>
          <h1 className="mt-4 text-3xl font-bold sm:text-5xl">
            Find your first focus.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Explore what each skill is used for, try an introductory activity
            and choose the path you want to study first.
          </p>
          <Button asChild className="mt-6">
            <Link href="/explore">
              Explore the skill catalog
              <ArrowRight />
            </Link>
          </Button>
          <a
            href="/learn?sample=1"
            className="mt-5 block text-cyan-300 underline"
          >
            Try a Python lesson
          </a>
          <ol className="mt-8 grid gap-3 border-t border-foreground/10 pt-6 sm:grid-cols-3" aria-label="Your first learning session">
            <li className="first-step"><span>01 · EXPLORE</span><strong>See what each skill does</strong></li>
            <li className="first-step"><span>02 · FOCUS</span><strong>Choose your primary path</strong></li>
            <li className="first-step"><span>03 · LEARN</span><strong>Complete your first activity</strong></li>
          </ol>
        </section>
      ) : (
        <>
          <section className="panel border-cyan-300/20 themed-hero">
            <SkillArtwork skill={skill.id} className="focus-skill-artwork" eager />
            <p className="eyebrow">FOCUS MODE · YOUR PRIMARY PATH</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{skill.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">
              {skill.available
                ? pendingAssessment
                  ? "Your next step is a five-task module assessment. Bring together what you learned, then open the next module."
                  : finished
                    ? "Available module checkpoints complete. Review your independent project and explain the decisions you made."
                    : "One idea at a time. Read the explanation, practise it, then pass the checkpoint to move forward."
                : "Start with the introduction and its practice question. Your complete learning path is still in preparation."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Button asChild>
                <a
                  href={
                    skill.available
                      ? pendingAssessment
                        ? assessmentLink(pendingAssessment.id)
                        : finished
                          ? projectHref
                          : nextHref
                      : "/explore/" + skill.id
                  }
                >
                  {skill.available
                    ? pendingAssessment
                      ? "Open module assessment"
                      : finished
                        ? "Review my project"
                        : "Continue learning"
                    : "Read the introduction"}
                  <ArrowRight />
                </a>
              </Button>
              <Link href="/explore" className="text-sm text-cyan-300 underline">
                Change primary path
              </Link>
            </div>
          </section>
          {skill.available && !pendingAssessment && !finished && (
            <section className="next-learning mt-6 rounded-3xl border border-cyan-300/20 p-6 sm:p-8" aria-labelledby="next-learning-title">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="max-w-2xl">
                  <p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
                  <h2 id="next-learning-title" className="mt-2 text-2xl font-semibold sm:text-3xl">{nextTitle}</h2>
                  <p className="mt-3 leading-7 text-slate-300">
                    {nextPython?.lesson.intro || nextWorkshop?.outcome || "Choose your next activity from the roadmap."}
                  </p>
                </div>
                <Button asChild><a href={nextHref}>Open this lesson <ArrowRight /></a></Button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-foreground/10 pt-5">
                <span className="text-sm text-slate-300">{completed} of {total} checkpoints passed</span>
                <a href="/my-learning" className="text-sm text-cyan-200 underline">See the full roadmap</a>
              </div>
            </section>
          )}
          {skill.available && <LearningActivity />}
          {skill.id === "python" && skill.available && (
            <section className="mt-6 grid gap-4 sm:grid-cols-3">
              <a href="/my-learning" className="panel hover:border-cyan-300/30">
                <p className="eyebrow">MY LEARNING</p>
                <h2 className="mt-3 text-xl font-semibold">
                  Your available modules
                </h2>
                <p className="mt-3 text-slate-300">
                  {completed} of {total} checkpoints complete · {entries.length ? modules.length : pathEntries.length}{" "}
                  modules
                </p>
                <Progress
                  aria-label="Module progress"
                  value={total ? (completed / total) * 100 : 0}
                  className="mt-5 [&>div]:bg-cyan-300"
                />
                <p className="mt-4 text-sm text-cyan-200">
                  View modules and lessons →
                </p>
              </a>
              <a href={learningHref} className="panel hover:border-cyan-300/30">
                <p className="eyebrow">PRACTICE</p>
                <h2 className="mt-3 text-xl font-semibold">
                  Your practice workspace
                </h2>
                <p className="mt-3 leading-7 text-slate-300">
                  Choose a module and return to your saved independent work.
                </p>
                <p className="mt-4 text-sm text-cyan-200">Open practice →</p>
              </a>
              <a
                href={projectHref}
                className="panel hover:border-cyan-300/30"
              >
                <p className="eyebrow">BUILD</p>
                <h2 className="mt-3 text-xl font-semibold">
                  Your module projects
                </h2>
                <p className="mt-3 leading-7 text-slate-300">
                  Build from each module’s brief and review your work.
                </p>
                <p className="mt-4 text-sm text-cyan-200">
                  View project brief →
                </p>
              </a>
            </section>
          )}
          {skill.id === 'python' && skill.available && (
            <details className="mt-6 rounded-2xl border border-foreground/10 p-5">
              <summary className="cursor-pointer text-slate-300">
                Try a quick Python question
              </summary>
              <div className="mt-4">
                <section className="panel">
                  <p className="eyebrow">OPTIONAL QUICK CHECK</p>
                  <h2 className="mt-3 text-xl font-semibold">
                    Conditions and decisions
                  </h2>
                  <p className="mt-3 leading-7 text-slate-300">
                    What is the smallest whole-number age that makes{" "}
                    <code>age &gt;= 18</code> return True?
                  </p>
                  <label htmlFor="quick-answer" className="mt-4 block">
                    Your answer
                  </label>
                  <input
                    id="quick-answer"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-foreground/20 bg-[var(--code-bg)] p-3"
                  />
                  <Button
                    className="mt-3"
                    onClick={() =>
                      setFeedback(
                        answer.trim() === "18"
                          ? "Correct. 18 meets the minimum age."
                          : "Try again. Include the boundary value.",
                      )
                    }
                  >
                    Check
                  </Button>
                  <p role="status" className="mt-3 text-sm text-cyan-200">
                    {feedback}
                  </p>
                </section>
              </div>
            </details>
          )}
        </>
      )}
      <OpportunitiesLink />
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Beginner introductions", "Start with everyday examples.", "/start"],
          [
            "Your profile",
            "Choose your learner name and preferences.",
            "/profile",
          ],
          [
            "Course updates",
            "Manage your newsletter subscription.",
            "/newsletter",
          ],
        ].map(([title, copy, url]) => (
          <a href={url} key={url} className="panel hover:border-cyan-300/30">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 leading-7 text-slate-300">{copy}</p>
          </a>
        ))}
      </section>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            className="fixed bottom-5 right-5 z-40 h-14 rounded-2xl shadow-xl"
            aria-label={"Open " + brand.assistant}
          >
            <Sparkles />
            {brand.assistant}
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>{brand.assistant}</DialogTitle>
            <DialogDescription>Lesson guidance</DialogDescription>
          </DialogHeader>
          <p className="leading-7 text-slate-300">
            Open a lesson to see its explanations and ask for structured hints.
            Live AI responses are not active yet.
          </p>
          <Button asChild>
            <a href={skill?.available ? learningHref : "/explore"}>
              Open learning resources
            </a>
          </Button>
        </DialogContent>
      </Dialog>
    </PageFrame>
  );
}
