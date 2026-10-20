"use client";
import { pathFor, pathHref } from "@/lib/paths/catalog";
import { skillById } from "@/lib/learning/catalog";
import { useLearning } from "@/lib/learning/use-learning";
import { PageFrame } from "@/app/site-shell";
import { LearningActivity } from "@/app/learning-activity";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PathEvidence } from './path-evidence';
import { pathPlans } from '@/lib/paths/practical';
import { NathTutor } from "@/app/nath-tutor";
import { SkillArtwork } from "@/components/skill-artwork";

export function PathRoadmap({ skill }: { skill: string }) {
  const { data, loading, error, reload } = useLearning(),
    rows = pathFor(skill),
    plan = pathPlans[skill],
    name = skillById(skill)?.name || skill,
    done = new Set(
      data?.progress.filter((row) => row.completed_at).map((row) => row.lesson_id),
    ),
    count = rows.filter((module) => done.has(module.id)).length,
    next = rows.find((module) => !done.has(module.id));
  return (
    <PageFrame>
      <a className="text-primary underline" href="/">
        Back to dashboard
      </a>
      {loading ? (
        <p className="panel mt-6" role="status">
          Loading your progress…
        </p>
      ) : error ? (
        <div className="panel mt-6" role="alert">
          <p>{error}</p>
          <Button className="mt-3" onClick={() => void reload()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          <section className="panel themed-hero mt-6">
            <SkillArtwork skill={skill} className="focus-skill-artwork" eager />
            <p className="eyebrow">
              {data?.state?.primary_skill === skill
                ? "YOUR FOCUS"
                : "EXPLORE THE PATH"}{" "}
              · FOUNDATION SERIES
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{name}</h1>
            <p className="mt-4 max-w-3xl leading-7">
              {rows.length} practical workshops: understand the idea, follow a
              demonstration, practise independently, pass a checkpoint and
              submit project evidence. Later modules bring earlier work together.
            </p>
            <p className="mt-3 text-muted-foreground">
              This foundation series builds practical ability. Professional
              readiness also needs specialization and independent experience.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <a href={next ? pathHref(skill, next.id) : "/projects?module=" + rows[rows.length - 1].id}>
                  {next ? "Start or continue learning" : "Submit your capstone"}
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={"/explore/" + skill}>
                  {data?.state?.primary_skill === skill
                    ? "About this skill"
                    : "Choose as my primary path"}
                </a>
              </Button>
              <NathTutor context={{ skill, title: name }} />
            </div>
            <p className="mt-5 text-sm">
              {count} of {rows.length} workshop checkpoints passed
            </p>
            <Progress
              className="mt-2"
              aria-label="Workshop checkpoint progress"
              value={rows.length ? (count / rows.length) * 100 : 0}
            />
          </section>
          {plan && <section className="panel mt-6" aria-label="Path preparation and practice environment"><h2 className="text-xl font-semibold">Before you begin</h2><p className="mt-3 leading-7">{plan.preparation}</p><p className="mt-3 leading-7">{plan.environment}</p><p className="mt-3 text-sm leading-7">Introduction → fundamentals → guided lessons → practice → challenges → projects → assessment → completion → next step. Each stage below builds on the previous work; the module outcome states what you should be able to demonstrate.</p><a className="mt-3 inline-block text-primary underline" href={'/explore/' + skill}>Read the free skill introduction</a></section>}
          <div className="mt-6 space-y-4">
            {rows.map((module, index) => {
              const unlocked = rows
                .slice(0, index)
                .every((item) => done.has(item.id));
              const stage = plan?.stages.find(stage => stage.from === index + 1);
              return (
                <div key={module.id}>
                  {stage && <header className="px-2 pb-4 pt-6"><h2 className="text-2xl font-semibold">{stage.title}</h2><p className="mt-2 leading-7 text-muted-foreground">{stage.outcome}</p></header>}
                <section className="panel">
                  <p className="eyebrow">
                    {module.stage} · Module {index + 1} · about {module.minutes}
                    min + project
                  </p>
                  <h3 className="mt-3 text-xl font-semibold">{module.title}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">
                    {module.outcome}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-5">
                    <a className="text-primary underline" href={pathHref(skill, module.id)}>
                      {done.has(module.id)
                        ? "Review module"
                        : unlocked
                          ? "Open module"
                          : "Preview module"}
                    </a>
                    <a
                      className="text-primary underline"
                      href={"/projects?module=" + module.id}
                    >
                      Project workspace
                    </a>
                    <span className="text-sm text-muted-foreground">
                      {done.has(module.id)
                        ? "Checkpoint passed"
                        : unlocked
                          ? "Ready for practice"
                          : "Complete earlier checkpoints to save progress"}
                    </span>
                  </div>
                </section></div>
              );
            })}
          </div>
          <PathEvidence skill={skill}/>
          <LearningActivity />
        </>
      )}
    </PageFrame>
  );
}

