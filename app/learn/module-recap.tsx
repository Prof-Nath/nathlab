import { modules } from "@/lib/learning/curriculum";
import plan from "@/lib/learning/python-roadmap.json";
import { LessonVideo } from "@/app/lesson-video";
import { videoFor } from "@/lib/learning/media";
export function ModuleRecap({ moduleId }: { moduleId: string }) {
  const entry = plan.modules.find((module) => module.id === moduleId),
    module = modules.find((module) => module.id === moduleId);
  if (!entry || !module) return null;
  const video = videoFor("module", moduleId);
  const next = modules[modules.indexOf(module) + 1];
  return (
    <section
      className="panel mt-8 border-cyan-300/25"
      aria-label="Module recap"
    >
      <p className="eyebrow">MODULE RECAP</p>
      <h2 className="mt-3 text-2xl font-semibold">
        What to take from {module.title}
      </h2>
      <p className="mt-4 leading-7 text-slate-300">{entry.outcome}</p>
      <h3 className="mt-5 font-semibold">
        Explain and demonstrate these skills
      </h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-300">
        {entry.outcomes.map((outcome) => (
          <li key={outcome}>{outcome}</li>
        ))}
      </ul>
      <h3 className="mt-5 font-semibold">Where this becomes useful</h3>
      <p className="mt-2 leading-7 text-slate-300">{entry.project.brief}</p>
      <h3 className="mt-5 font-semibold">Try without the example</h3>
      <p className="mt-2 leading-7 text-slate-300">{entry.challenge}</p>
      <p className="mt-3 leading-7 text-slate-300">{entry.review}</p>
      <a
        className="mt-4 inline-block text-cyan-300 underline"
        href={"/practice?view=project&module=" + moduleId}
      >
        Open the project brief and review criteria
      </a>
      {video ? (
        <LessonVideo video={video} />
      ) : (
        <p className="mt-5 rounded-xl bg-foreground/5 p-4 text-sm leading-6 text-slate-400">
          A short recap video is planned. The written explanation and practice
          are available now.
        </p>
      )}
      <p className="mt-5 leading-7 text-slate-300">
        {next
          ? "Next module: " +
            next.title +
            ". Complete the current checks and review your independent work before moving on."
          : "Next: review your portfolio and choose one specialist path. Course checkpoints do not replace independent project review."}
      </p>
    </section>
  );
}
