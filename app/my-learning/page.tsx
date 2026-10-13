"use client";
import { assessmentLink } from "@/lib/learning/module-gates";
import { PageFrame } from "@/app/site-shell";
import { useLearning } from "@/lib/learning/use-learning";
import { skillById } from "@/lib/learning/catalog";
import {
  modulesFor,
  lessonIndex,
  moduleLabel,
} from "@/lib/learning/curriculum";
import { lessonStatus, lessonLink } from "@/lib/learning/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Check, LockKeyhole, ArrowRight } from "lucide-react";
import { hasPath, pathFor, pathHref } from "@/lib/paths/catalog";
export default function MyLearning() {
  const { data, loading, error, reload } = useLearning(),
    skill = skillById(data?.state?.primary_skill);
  const modules = modulesFor(skill?.id || ""),
    entries = modules.flatMap((m) => m.lessons);
  const completed = entries.filter(
    (l) => lessonStatus(data, lessonIndex(l.id)).complete,
  ).length;
  const pendingAssessment = modules.find(
    (m) =>
      m.id !== "python-start" &&
      m.lessons.every((l) => lessonStatus(data, lessonIndex(l.id)).complete) &&
      !data?.assessments?.some((a) => a.module_id === m.id && a.completed_at),
  );
  const finished = entries.length > 0 && completed === entries.length;
  return (
    <PageFrame>
      <p className="eyebrow">MY LEARNING</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold sm:text-4xl">
          {skill ? skill.name + " learning path" : "Your learning path"}
        </h1>
        <a href="/explore" className="text-sm text-cyan-300 underline">
          Explore or change path
        </a>
      </div>
      {loading ? (
        <p role="status" className="panel mt-6">
          Loading your path…
        </p>
      ) : error ? (
        <div role="alert" className="panel mt-6">
          <p>{error}</p>
          <Button className="mt-3" onClick={() => void reload()}>
            Retry
          </Button>
        </div>
      ) : !skill ? (
        <section className="panel mt-6">
          <h2 className="text-xl font-semibold">
            Choose what you want to learn first.
          </h2>
          <p className="my-4 text-slate-300">
            Browse the introductions and pick a primary skill. Your modules and
            progress will live here.
          </p>
          <Button asChild>
            <a href="/explore">
              Choose a skill
              <ArrowRight />
            </a>
          </Button>
        </section>
      ) : !entries.length && skill && hasPath(skill.id) ? (
        <section className="mt-6 space-y-4">
          <div className="panel themed-hero">
            <p className="eyebrow">{pathFor(skill.id).length}-WORKSHOP FOUNDATION SERIES</p>
            <h2 className="mt-3 text-2xl font-semibold">
              Learn, practise, checkpoint and build.
            </h2>
            <p className="my-4 max-w-3xl leading-7 text-slate-300">
              Every module contains an explanation, demonstration, guided and
              independent practice, debugging work, a saved checkpoint and a
              project that can be submitted for review.
            </p>
            <Button asChild>
              <a href={pathHref(skill.id)}>Open the complete roadmap</a>
            </Button>
          </div>
          {pathFor(skill.id).map((module, index) => {
            const done = data?.progress.some(
              (row) => row.lesson_id === module.id && row.completed_at,
            );
            const unlocked = pathFor(skill.id)
              .slice(0, index)
              .every((earlier) =>
                data?.progress.some(
                  (row) => row.lesson_id === earlier.id && row.completed_at,
                ),
              );
            return (
              <article className="panel" key={module.id}>
                <p className="eyebrow">
                  {module.stage} · Module {index + 1}
                </p>
                <h2 className="mt-2 text-xl font-semibold">{module.title}</h2>
                <p className="mt-2 text-slate-300">{module.outcome}</p>
                <a
                  className="mt-4 inline-block text-cyan-300 underline"
                  href={pathHref(skill.id, module.id)}
                >
                  {done ? "Review module" : unlocked ? "Open module" : "Preview module"}
                </a>
              </article>
            );
          })}
        </section>
      ) : !entries.length ? (
        <section className="panel mt-6">
          <h2 className="text-xl font-semibold">
            Start with the {skill.name} introduction.
          </h2>
          <p className="my-4 leading-7 text-slate-300">
            Your interest is saved. The full course is in preparation; its
            introduction and sample activity are available now.
          </p>
          <Button asChild>
            <a href={"/explore/" + skill.id}>Open introduction</a>
          </Button>
        </section>
      ) : (
        <>
          <p className="mt-4 leading-7 text-slate-300">
            {modules.length} available modules · {completed} of {entries.length}{" "}
            checkpoints passed. This measures the published lessons, not the
            complete planned Python curriculum.
          </p>
          <a
            href="/curriculum/python"
            className="mt-4 inline-block text-cyan-300 underline"
          >
            View the full Python curriculum: available and planned modules →
          </a>
          <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-6">
              {modules.map((module, mi) => {
                const done = module.lessons.filter(
                  (l) => lessonStatus(data, lessonIndex(l.id)).complete,
                ).length;
                return (
                  <section key={module.id} className="panel">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="eyebrow">
                          {moduleLabel(module).toUpperCase()} · FREE
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold">
                          {module.title}
                        </h2>
                        <p className="mt-2 leading-7 text-slate-300">
                          {module.summary}
                        </p>
                      </div>
                      <span className="shrink-0 text-cyan-200">
                        {done}/{module.lessons.length}
                      </span>
                    </div>
                    <Progress
                      aria-label={module.title + " completion"}
                      value={(done / module.lessons.length) * 100}
                      className="my-6 [&>div]:bg-cyan-300"
                    />
                    <ol className="divide-y divide-white/10">
                      {module.lessons.map((entry, li) => {
                        const i = lessonIndex(entry.id),
                          status = lessonStatus(data, i),
                          l = entry.lesson;
                        return (
                          <li
                            key={entry.id}
                            className="flex items-center gap-3 py-5"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-foreground/5 text-cyan-200">
                              {status.complete ? (
                                <Check size={19} />
                              ) : status.unlocked ? (
                                String(li + 1).padStart(2, "0")
                              ) : (
                                <LockKeyhole size={17} />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold">{l.title}</h3>
                              <p className="mt-1 text-sm text-slate-400">
                                {status.complete
                                  ? "Checkpoint complete"
                                  : status.unlocked
                                    ? "Ready to study"
                                    : "Complete the required earlier checkpoint"}{" "}
                                · {l.minutes} min
                              </p>
                            </div>
                            {status.unlocked && (
                              <a
                                aria-label={
                                  (status.complete ? "Review " : "Open ") +
                                  l.title
                                }
                                href={lessonLink(i)}
                                className="rounded-lg p-3 text-cyan-300 hover:bg-foreground/5"
                              >
                                <ArrowRight size={20} />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                    {module.id !== "python-start" && (
                      <div className="mt-5 rounded-xl border border-border p-4">
                        <h3 className="font-semibold">
                          Five-task module assessment
                        </h3>
                        <p className="my-2 text-sm text-slate-300">
                          {data?.assessments?.some(
                            (a) => a.module_id === module.id && a.completed_at,
                          )
                            ? "All five tasks passed."
                            : done === module.lessons.length
                              ? "Lesson checkpoints complete. Trace, debug, test, decide and build."
                              : "Complete this module’s lesson checkpoints to begin."}
                        </p>
                        <a
                          className="text-cyan-300 underline"
                          href={assessmentLink(module.id)}
                        >
                          Open module assessment →
                        </a>
                      </div>
                    )}
                    {module.id === "python-problem-solving-7" && (
                      <div className="mt-5 rounded-xl border border-primary/30 p-4">
                        <h3 className="font-semibold">
                          Bring Modules 1–7 together
                        </h3>
                        <p className="my-2 text-sm text-muted-foreground">
                          Solve an independent anagram challenge and build your
                          own expense tracker.
                        </p>
                        <a
                          className="text-primary underline"
                          href="/milestones/python-7"
                        >
                          Open the cumulative milestone →
                        </a>
                      </div>
                    )}
                    <a
                      href={"/practice?view=project&module=" + module.id}
                      className="mt-4 inline-block text-cyan-300 underline"
                    >
                      View this module’s project
                    </a>
                  </section>
                );
              })}
            </div>
            <aside className="space-y-5 lg:sticky lg:top-24">
              <section className="panel border-cyan-300/25">
                <p className="eyebrow">YOUR NEXT ACTION</p>
                <h2 className="mt-3 text-xl font-semibold">
                  {pendingAssessment
                    ? "Put this module into practice"
                    : finished
                      ? "Build beyond the checkpoints"
                      : "Keep your next step small."}
                </h2>
                <p className="my-4 leading-7 text-slate-300">
                  {finished
                    ? "Review your independent projects and explain the decisions you made."
                    : "Read, practise and pass each checkpoint. Pass all five module assessment tasks to unlock the next module."}
                </p>
                <Button asChild className="w-full">
                  <a
                    href={
                      pendingAssessment
                        ? assessmentLink(pendingAssessment.id)
                        : finished
                          ? "/practice?view=project"
                          : "/learn"
                    }
                  >
                    {pendingAssessment
                      ? "Open module assessment"
                      : finished
                        ? "Review project briefs"
                        : "Continue learning"}
                  </a>
                </Button>
              </section>
              <section className="panel">
                <h2 className="font-semibold">Your work stays with you</h2>
                <p className="mt-3 leading-7 text-slate-300">
                  Saved drafts and completed checkpoints remain in your account
                  when you switch your primary skill.
                </p>
                <a
                  href="/practice"
                  className="mt-4 inline-block text-cyan-300 underline"
                >
                  Find your drills and saved drafts
                </a>
              </section>
            </aside>
          </div>
        </>
      )}
    </PageFrame>
  );
}
