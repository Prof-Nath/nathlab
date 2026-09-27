import type { Metadata } from "next";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  pythonRoadmap,
  roadmapEntries,
  roadmapCounts,
  environmentLabels,
} from "@/lib/learning/python-roadmap";
import { ArrowRight, BookOpen, Code2, FolderCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Python curriculum",
  description:
    "Explore a beginner-to-intermediate Python learning plan with practice, projects and clear evidence of progress.",
};

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300 marker:text-cyan-300/70">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function PythonCurriculum() {
  return (
    <PageFrame>
      <a
        href="/explore/python"
        className="text-cyan-300 underline underline-offset-4"
      >
        ← Python introduction
      </a>
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">YOUR PYTHON JOURNEY</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
          From your first line to independent projects.
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">
          Start Here, then {roadmapCounts.coreModules} core modules. Build a
          strong Python foundation before choosing a deeper path in automation,
          backend development, data or cybersecurity.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <a href="/learn">
              Start or continue learning <ArrowRight />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/my-learning">My saved progress</a>
          </Button>
        </div>
      </header>

      <section
        aria-label="Course availability"
        className="panel mt-8 border-cyan-300/25"
      >
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h2 className="text-xl font-semibold">Available now</h2>
            <p className="mt-2 text-slate-300">
              {roadmapCounts.availableLessons} lessons across Start Here and all{" "}
              {roadmapCounts.coreModules} core modules.
            </p>
          </div>
          <span className="rounded-full border border-cyan-300/30 px-4 py-2 text-sm text-cyan-200">
            Curriculum plan · Version {pythonRoadmap.version}
          </span>
        </div>
        <p className="mt-4 leading-7 text-slate-300">
          The written course and concept checks are available. Later modules
          include local practical assignments. Independent project review,
          verified final assessment and videos are still to come. Checkpoint
          completion records practice, not a verified professional
          qualification.
        </p>
      </section>

      <nav
        aria-label="Curriculum stages"
        className="my-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {pythonRoadmap.phases.map((phase, i) => (
          <a
            key={phase.id}
            href={"#" + phase.id}
            className="flex items-center gap-3 rounded-xl border border-foreground/10 p-4 text-sm hover:border-cyan-300/40 focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <span className="text-cyan-300">0{i + 1}</span>
            {phase.title}
          </a>
        ))}
      </nav>

      <div className="space-y-10">
        {pythonRoadmap.phases.map((phase, index) => (
          <section
            key={phase.id}
            id={phase.id}
            className="scroll-mt-24"
            aria-labelledby={phase.id + "-title"}
          >
            <div className="mb-4">
              <p className="eyebrow">STAGE {index + 1}</p>
              <h2
                id={phase.id + "-title"}
                className="mt-2 text-2xl font-semibold"
              >
                {phase.title}
              </h2>
              <p className="mt-2 leading-7 text-slate-300">
                {phase.description}
              </p>
            </div>
            <Accordion
              type="multiple"
              className="overflow-hidden rounded-2xl border border-foreground/10 bg-card"
            >
              {roadmapEntries
                .filter((entry) => entry.phase === phase.id)
                .map((entry) => (
                  <AccordionItem
                    key={entry.id}
                    value={entry.id}
                    className="border-foreground/10 px-5 sm:px-7"
                  >
                    <AccordionTrigger className="py-6 text-base hover:no-underline">
                      <span className="min-w-0 space-y-2">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                          <span className="font-normal text-slate-400">
                            {entry.number === 0
                              ? "START HERE"
                              : "MODULE " +
                                String(entry.number).padStart(2, "0")}
                          </span>
                          <span
                            className={
                              entry.available
                                ? "text-cyan-200"
                                : "text-slate-400"
                            }
                          >
                            {entry.available
                              ? "Available · " +
                                entry.published!.lessons.length +
                                " lessons"
                              : "Planned"}
                          </span>
                        </span>
                        <span className="block text-lg font-semibold sm:text-xl">
                          {entry.title}
                        </span>
                        <span className="block font-normal leading-7 text-slate-300">
                          {entry.outcome}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-7 text-base leading-7">
                      <p className="mb-6 rounded-xl bg-foreground/5 p-4 text-slate-300">
                        {environmentLabels[entry.environment]}
                        {entry.environment === "browser-upgrade"
                          ? ". These lessons require capabilities that are not yet enabled in the current editor."
                          : entry.environment === "local"
                            ? ". Module 8 introduces local setup. The written examples and assignments guide practice in your own Python environment; browser drills check specific supporting concepts."
                            : ". No software installation needed to begin."}
                      </p>
                      <div className="grid gap-7 md:grid-cols-2">
                        <div>
                          <h3 className="flex items-center gap-2 font-semibold">
                            <BookOpen size={18} className="text-cyan-300" />
                            Topics in order
                          </h3>
                          <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-300 marker:text-slate-500">
                            {entry.topics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ol>
                        </div>
                        <div>
                          <h3 className="font-semibold">
                            You should be able to…
                          </h3>
                          <List items={entry.outcomes} />
                        </div>
                        <div>
                          <h3 className="flex items-center gap-2 font-semibold">
                            <Code2 size={18} className="text-cyan-300" />
                            {entry.available
                              ? "Practice focus"
                              : "Planned drills"}
                          </h3>
                          <List items={entry.drills} />
                          <h3 className="mt-5 font-semibold">
                            Independent challenge
                          </h3>
                          <p className="mt-2 text-slate-300">
                            {entry.challenge}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-5">
                          <h3 className="flex items-center gap-2 font-semibold">
                            <FolderCheck
                              size={18}
                              className="shrink-0 text-cyan-300"
                            />
                            {entry.project.title}
                          </h3>
                          <p className="mt-3 text-slate-300">
                            {entry.project.brief}
                          </p>
                          <h4 className="mt-4 font-semibold">
                            Evidence to aim for
                          </h4>
                          <List items={entry.project.criteria} />
                        </div>
                      </div>
                      <div className="mt-6 border-t border-foreground/10 pt-5">
                        <h3 className="font-semibold">Before moving on</h3>
                        <p className="mt-2 text-slate-300">{entry.review}</p>
                        <p className="mt-2 text-sm text-slate-400">
                          {entry.number === 0
                            ? "No prerequisites."
                            : "Recommended preparation: " +
                              (entry.number === 1
                                ? "Start Here"
                                : "Module " + (entry.number - 1)) +
                              ". This map shows study order; available lesson checkpoints control unlocking."}
                        </p>
                      </div>
                      {entry.published && (
                        <div className="mt-6">
                          <a
                            className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-primary-foreground hover:bg-cyan-200"
                            href={
                              "/learn?lessonId=" + entry.published.lessons[0].id
                            }
                          >
                            Open first lesson <ArrowRight size={18} />
                          </a>
                          <p className="mt-2 text-sm text-slate-400">
                            Later lessons require the earlier checkpoints and
                            Python as your primary skill.
                          </p>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
            </Accordion>
          </section>
        ))}
      </div>

      <section className="panel mt-10" aria-labelledby="learning-standard">
        <h2 id="learning-standard" className="text-2xl font-semibold">
          Understanding comes before speed.
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">How each module will teach</h3>
            <List
              items={[
                "A plain-language concept and a real-world example.",
                "A worked example, then guided practice with gradually fewer hints.",
                "An independent variation, useful feedback and a chance to retry.",
                "A project and a review of earlier ideas before the next step.",
              ]}
            />
          </div>
          <div>
            <h3 className="font-semibold">How ability will be demonstrated</h3>
            <List
              items={[
                "Working solutions, including empty, boundary and invalid inputs.",
                "An explanation of why the solution works and where it has limits.",
                "A new task that changes the example instead of repeating it.",
                "Reviewed projects, reproducible tests and a final practical assessment.",
              ]}
            />
          </div>
        </div>
        <p className="mt-6 leading-7 text-slate-300">
          Study at a sustainable pace. A difficult checkpoint calls for practice
          and feedback. It does not erase the progress you have made.
        </p>
      </section>

      <section className="panel mt-6" aria-labelledby="after-python">
        <h2 id="after-python" className="text-2xl font-semibold">
          After core Python
        </h2>
        <p className="mt-3 leading-7 text-slate-300">
          The target is independent intermediate Python work, supported by
          evidence. Readiness for a particular job also needs role-specific
          skills, project review and practice with unfamiliar tasks. A module
          count or certificate cannot guarantee employment.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            [
              "Automation",
              "Build on your command-line tools, testing and operational practice.",
              "/curriculum/python#connect",
            ],
            [
              "Backend development",
              "Continue with web frameworks, authentication, deployment and service design.",
              "/explore/web",
            ],
            [
              "Data work",
              "Continue with SQL, statistics, data analysis libraries and communicating findings.",
              "/explore/data-analysis",
            ],
            [
              "Cybersecurity",
              "Continue with networking, Linux, defensive investigation and authorized practice labs.",
              "/explore/cybersecurity",
            ],
          ].map(([title, description, href]) => (
            <a
              key={title}
              href={href}
              className="rounded-xl border border-foreground/10 p-5 hover:border-cyan-300/40"
            >
              <h3 className="font-semibold text-cyan-200">{title}</h3>
              <p className="mt-2 leading-7 text-slate-300">{description}</p>
            </a>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Specialist paths are introductions or future content. Choose one next
          direction when you are ready.
        </p>
      </section>

      <footer className="mt-10 border-t border-foreground/10 pt-6">
        <h2 className="text-lg font-semibold">References behind the plan</h2>
        <p className="mt-2 leading-7 text-slate-400">
          Original lessons and project briefs, checked against official Python,
          packaging, testing and Git references. The official Python tutorial
          assumes some programming experience; this path adds a beginner
          introduction and more guided practice. Reviewed{" "}
          {pythonRoadmap.reviewedOn}.
        </p>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          {pythonRoadmap.sources.map((source) => (
            <li key={source.id}>
              <a
                href={source.url}
                className="text-cyan-300 underline underline-offset-4"
              >
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </PageFrame>
  );
}
