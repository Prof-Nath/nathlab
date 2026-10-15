"use client";
import {GuidedProjectPlan} from '@/components/guided-project';
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { useLearning } from "@/lib/learning/use-learning";
import { skillById } from "@/lib/learning/catalog";
import { lessonStatus, lessonLink } from "@/lib/learning/navigation";
import {
  modules,
  lessonIndex,
  moduleLabel,
  requiredMask,
} from "@/lib/learning/curriculum";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Code2, ArrowRight } from "lucide-react";
import { hasPath, pathHref } from "@/lib/paths/catalog";
export default function Practice() {
  const { data, loading, error, reload } = useLearning(),
    [view, setView] = useState("drills"),
    [moduleId, setModuleId] = useState(modules[0].id);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    if (p.get("view") === "project") setView("project");
    if (modules.some((m) => m.id === p.get("module")))
      setModuleId(p.get("module")!);
  }, []);
  const module = modules.find((m) => m.id === moduleId)!,
    project = module.lessons.find((l) => l.id === module.projectLessonId)!;
  const skill = skillById(data?.state?.primary_skill),
    python = skill?.id === "python";
  function update(nextView: string, nextModule: string) {
    setView(nextView);
    setModuleId(nextModule);
    history.replaceState(
      null,
      "",
      "/practice?view=" + nextView + "&module=" + nextModule,
    );
  }
  return (
    <PageFrame>
      <div className="mb-5 flex flex-wrap gap-4"><a href="/labs" className="text-primary underline">Practical labs</a><a href="/portfolio" className="text-primary underline">My private portfolio</a></div>
      <p className="eyebrow">PRACTICE & PROJECTS</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        Put your learning to work.
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">
        Return to a drill, continue a saved code draft or work through your
        project brief.
      </p>
      {loading ? (
        <p className="panel mt-6" role="status">
          Loading your practice…
        </p>
      ) : error ? (
        <div className="panel mt-6" role="alert">
          <p>{error}</p>
          <Button className="mt-3" onClick={() => void reload()}>
            Retry
          </Button>
        </div>
      ) : !python ? (
        <section className="panel mt-6">
          <h2 className="text-xl font-semibold">
            {skill
              ? hasPath(skill.id)
                ? skill.name + " practice is ready."
                : skill.name + " practice is in preparation."
              : "Choose a path to build your practice collection."}
          </h2>
          <p className="my-4 leading-7 text-slate-300">
            {skill && hasPath(skill.id)
              ? "Open its roadmap to use the guided workspace, independent practice, checkpoints and reviewable projects."
              : "You can try the first Python drill as a free preview. Saved Python work stays in your account when you choose another primary skill."}
          </p>
          <div className="flex flex-wrap gap-4">
            {skill && hasPath(skill.id) ? (
              <Button asChild>
                <a href={pathHref(skill.id)}>Open my practice modules</a>
              </Button>
            ) : (
              <Button asChild>
                <a href="/learn?sample=1&step=practice">Try the Python drill</a>
              </Button>
            )}
            <Button asChild variant="outline">
              <a href="/explore">Explore skills</a>
            </Button>
          </div>
        </section>
      ) : (
        <>
          <section className="panel mt-6"><p className="eyebrow">MIXED CONCEPTS</p><h2 className="mt-2 text-xl font-semibold">Python Arena</h2><p className="mt-3">Bring several modules together in independent coding problems. Save your drafts and track practice passes separately from lessons.</p><Button asChild className="mt-4"><a href="/arena/python">Open Python Arena</a></Button></section>
          <div className="my-6 max-w-md">
            <label
              id="practice-module-label"
              className="mb-2 block text-sm text-slate-300"
            >
              Choose a module
            </label>
            <Select
              value={moduleId}
              onValueChange={(value) => update(view, value)}
            >
              <SelectTrigger
                aria-labelledby="practice-module-label"
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {modules.map((m, i) => (
                  <SelectItem key={m.id} value={m.id}>
                    {moduleLabel(m)}
                    {m.id !== "python-start" ? ": " + m.title : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Tabs value={view} onValueChange={(value) => update(value, moduleId)}>
            <TabsList
              aria-label="Practice type"
              className="mb-4 w-full sm:w-fit"
            >
              <TabsTrigger value="drills">Coding drills</TabsTrigger>
              <TabsTrigger value="project">Module project</TabsTrigger>
            </TabsList>
            <TabsContent value="drills">
              <div className="grid gap-4 md:grid-cols-2">
                {module.lessons.map((entry, li) => {
                  const d = entry.drill,
                    i = lessonIndex(entry.id),
                    s = lessonStatus(data, i);
                  return (
                    <article key={d.id} className="panel flex flex-col">
                      <div className="flex justify-between gap-4">
                        <Code2 className="text-cyan-300" />
                        <span className="text-sm text-slate-400">
                          Lesson {li + 1} · {d.cases.length} cases
                        </span>
                      </div>
                      <h2 className="mt-4 text-xl font-semibold">{d.title}</h2>
                      <p className="mt-3 flex-1 leading-7 text-slate-300">
                        {d.brief}
                      </p>
                      <div className="my-4 flex flex-wrap gap-2 text-sm">
                        <span className="rounded-lg bg-foreground/5 px-3 py-2">
                          {s.row?.drill_passed
                            ? "Coding drill passed"
                            : s.unlocked
                              ? "Ready to practise"
                              : "Locked"}
                        </span>
                        {s.unlocked && (
                          <span className="rounded-lg bg-foreground/5 px-3 py-2">
                            Reasoning:{" "}
                            {
                              entry.content.checks.filter(
                                (_, q) =>
                                  (s.row?.reasoning_mask || 0) & (1 << q),
                              ).length
                            }
                            /{entry.content.checks.length}
                          </span>
                        )}
                        {s.row?.draft != null && (
                          <span className="rounded-lg bg-cyan-300/10 px-3 py-2 text-cyan-200">
                            Saved draft
                          </span>
                        )}
                      </div>
                      {s.unlocked ? (
                        <Button asChild variant="outline">
                          <a href={lessonLink(i, "practice") + "#coding-drill"}>
                            {s.row?.draft ? "Continue draft" : "Open drill"}
                            <ArrowRight size={17} />
                          </a>
                        </Button>
                      ) : (
                        <p className="text-sm text-slate-400">
                          Pass the required earlier checkpoint to unlock.
                        </p>
                      )}
                      {s.unlocked && !!s.row?.drill_passed && (
                        <a
                          className="mt-4 text-sm text-cyan-200 underline"
                          href={
                            lessonLink(
                              i,
                              s.row.reasoning_mask === requiredMask(i)
                                ? "checkpoint"
                                : "practice",
                            ) +
                            (s.row.reasoning_mask === requiredMask(i)
                              ? ""
                              : "#reasoning-checks")
                          }
                        >
                          {s.complete
                            ? "Review checkpoint"
                            : s.row.reasoning_mask === requiredMask(i)
                              ? "Answer checkpoint"
                              : "Complete written reasoning"}
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
              <p className="mt-5 text-sm leading-6 text-slate-400">
                Drills test specific tasks in your browser. A passed drill is
                practice evidence, not an independently verified assessment.
              </p>
            </TabsContent>
            <TabsContent value="project">
              <article className="panel prose-copy max-w-4xl">
                <p className="eyebrow">
                  PYTHON · {module.title.toUpperCase()} PROJECT
                </p>
                {module.id === "python-problem-solving-7" && (
                  <p>
                    <a
                      href="/milestones/python-7"
                      className="text-primary underline"
                    >
                      Next: the Modules 1–7 cumulative challenge and expense
                      tracker →
                    </a>
                  </p>
                )}
                <h2>{module.projectTitle}</h2>
                <p>{project.content.assignment}</p>
                <GuidedProjectPlan moduleId={module.id}/>
                <h3>What to hand in to a reviewer</h3>
                <ul>
                  <li>Your Python source file.</li>
                  {!project.drill.beginner && (
                    <>
                      <li>
                        A README explaining how to run the program and the
                        decisions you made.
                      </li>
                      <li>
                        A test log covering valid, invalid and boundary inputs.
                      </li>
                    </>
                  )}
                </ul>
                <h3>Review your work</h3>
                <ul>
                  {project.content.rubric.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p>
                  Save a separate project draft, add your source code or a
                  repository link, and submit your explanation and test results
                  for owner review. Keep a backup of your files on your
                  computer.
                </p>
                <Button asChild className="mr-3 mb-3">
                  <a href={"/projects?module=" + module.id}>
                    Open project workspace
                  </a>
                </Button>
                {lessonStatus(data, lessonIndex(project.id)).unlocked ? (
                  <Button asChild>
                    <a href={lessonLink(lessonIndex(project.id), "practice")}>
                      Open project lesson
                      <ArrowRight />
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <a href="/my-learning">
                      Continue learning to unlock the project drill
                    </a>
                  </Button>
                )}
              </article>
            </TabsContent>
          </Tabs>
        </>
      )}
    </PageFrame>
  );
}
