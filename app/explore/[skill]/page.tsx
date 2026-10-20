import { notFound } from "next/navigation";
import { PageFrame } from "@/app/site-shell";
import { skillById } from "@/lib/learning/catalog";
import { FocusChoice } from "../focus-choice";
import { SkillArtwork } from "@/components/skill-artwork";
import { LessonVideo } from "@/app/lesson-video";
import { videoFor } from "@/lib/learning/media";
import { hasPath, pathFor, pathHref } from "@/lib/paths/catalog";
export default async function SkillPage({
  params,
}: {
  params: Promise<{ skill: string }>;
}) {
  const { skill } = await params,
    s = skillById(skill);
  if (!s) notFound();
  const video = videoFor("skill", s.id);
  return (
    <PageFrame>
      <a href="/explore" className="text-cyan-300">
        ← All skills
      </a>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <article className="panel prose-copy">
          <p className="eyebrow">SKILL INTRODUCTION · FREE</p>
          <h1>{s.name}</h1>
          <p className="text-xl">{s.intro}</p>
          <h2>Why it matters in real life</h2>
          <p>{s.example}</p>
          <h2>Where this could take you</h2>
          <p>{s.careers}</p>
          <p>
            A course is a starting point. Professional readiness also needs
            independent projects, feedback and practice.
          </p>
          <h2>Your starting point</h2>
          <p>{s.difficulty}</p>
          <h2>Tools you will meet</h2>
          <p>{s.tools}</p>
          <h2>The learning journey</h2>
          <p>{s.journey}</p>
          {s.id === "python" && (
            <a
              href="/curriculum/python"
              className="inline-block text-cyan-300 underline"
            >
              View the full Python curriculum map →
            </a>
          )}
          {hasPath(s.id) && (
            <a
              href={pathHref(s.id)}
              className="inline-block text-cyan-300 underline"
            >
              View the {pathFor(s.id).length}-module learning roadmap →
            </a>
          )}
          <h2>A project to work toward</h2>
          <p>{s.project}</p>
          <section className="rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-5">
            <p className="eyebrow">TRY A SMALL IDEA</p>
            <h2>{s.question}</h2>
            <p>Think of your answer before opening the explanation.</p>
            <details>
              <summary className="cursor-pointer text-cyan-200">
                Compare your reasoning
              </summary>
              <p>{s.answer}</p>
            </details>
          </section>
          {s.introduction && (
            <a
              className="mt-6 inline-block text-cyan-300 underline"
              href={"/start#" + s.introduction}
            >
              Read the extended beginner introduction
            </a>
          )}
          {video && <LessonVideo video={video} />}
        </article>
        <aside className="space-y-5 lg:sticky lg:top-24">
          <SkillArtwork skill={s.id} eager />
          <FocusChoice skill={s.id} />
          <section className="panel">
            <p className="eyebrow">LEARN → TRY → BUILD</p>
            <h2 className="mt-3 text-xl font-semibold">
              Understand it. Use it.
            </h2>
            <p className="mt-3 leading-7 text-slate-300">
              Clear explanations lead to practice, challenges and projects.
              Checkpoints help you find gaps before moving on.
            </p>
            {s.available && (
              <a
                className="mt-5 block text-cyan-300 underline"
                href={hasPath(s.id) ? pathHref(s.id) : "/learn?sample=1"}
              >
                Try the first learning module
              </a>
            )}
          </section>
        </aside>
      </div>
    </PageFrame>
  );
}
