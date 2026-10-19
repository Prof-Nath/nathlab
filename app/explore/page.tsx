import { PageFrame } from "@/app/site-shell";
import { skills } from "@/lib/learning/catalog";
import { ArrowUpRight } from "lucide-react";
import { SkillArtwork } from "@/components/skill-artwork";
export default function Explore() {
  return (
    <PageFrame>
      <p className="eyebrow">EXPLORE FREELY</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
        What do you want to master first?
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
        Discover what each skill means, try a small idea, then choose your
        focus. Every introduction is free to explore.
      </p>
      <div className="mb-8 mt-6 rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4 text-slate-300">
        Start with Python or explore practical workshops in Cybersecurity,
        Artificial Intelligence, Web Development and UI/UX. Other skills have
        introductions while their learning paths are in preparation.
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Technology skills">
        {skills.map((s) => (
          <a
            href={"/explore/" + s.id}
            key={s.id}
            className="panel group flex flex-col transition hover:-translate-y-1 hover:border-cyan-300/40 focus-visible:outline-2 focus-visible:outline-cyan-300 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <SkillArtwork skill={s.id} className="mb-5" />
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-2xl text-cyan-300"
                aria-hidden="true"
              >
                {s.symbol}
              </span>
              <span className="text-sm text-slate-400">
                {s.available ? "Lessons available" : "Introduction"}
              </span>
            </div>
            <h2 className="mt-6 text-xl font-semibold">{s.name}</h2>
            <p className="mb-6 mt-3 flex-1 leading-7 text-slate-300">
              {s.intro}
            </p>
            <span className="flex items-center justify-between text-sm text-cyan-200">
              Explore {s.name}
              <ArrowUpRight size={18} />
            </span>
          </a>
        ))}
      </div>
    </PageFrame>
  );
}
