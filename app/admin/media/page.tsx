import { PageFrame } from "@/app/site-shell";
import Link from "next/link";
import { identity, owner } from "@/lib/server";
import { media, publishedVideos } from "@/lib/learning/media";
export const dynamic = "force-dynamic";
export default async function MediaProduction() {
  const user = await identity();
  if (!owner(user))
    return (
      <PageFrame>
        <h1 className="text-3xl font-bold">Owner access required</h1>
        <p className="mt-4 text-slate-300">
          Sign in with the owner account to view video production.
        </p>
        <Link href="/" className="mt-5 inline-block text-cyan-300">
          Back to dashboard
        </Link>
      </PageFrame>
    );
  const published = publishedVideos().length;
  return (
    <PageFrame>
      <a href="/admin" className="text-cyan-300">
        ← Owner dashboard
      </a>
      <p className="eyebrow mt-8">TEACHING MEDIA</p>
      <h1 className="mt-3 text-4xl font-bold">Visual lesson production</h1>
      <p className="mt-5 max-w-3xl leading-8 text-slate-300">
        {published} published · {media.length - published} planned. The player
        supports hosted videos and reviewed YouTube embeds with transcripts. Planned tutorials appear here
        until they have been produced, checked for accuracy and published.
      </p>
      <section className="panel my-7">
        <h2 className="text-xl font-semibold">A clear teaching sequence</h2>
        <p className="mt-3 leading-7 text-slate-300">
          Why it matters → Simple concept → Real-life example → Visual
          demonstration → Try it yourself.
        </p>
        <p className="mt-3 leading-7 text-slate-400">
          A script or an AI-generated recording needs a teaching review before
          learners see it. Uploading and reviewing media from this dashboard is
          a later step; this list currently comes from the course source files.
        </p>
        <p className="mt-3 leading-7 text-slate-400">
          A reviewed YouTube video can be published by adding its eleven-character video ID,
          duration, review date and transcript to the media catalog. The learner chooses
          when to load the privacy-enhanced player. Videos without a transcript stay hidden.
        </p>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        {media.map((v) => (
          <article key={v.id} className="panel">
            <p className="eyebrow">
              {v.status === "published" ? "PUBLISHED" : "AWAITING PRODUCTION"}
            </p>
            <h2 className="mt-3 text-xl font-semibold">{v.title}</h2>
            <p className="mt-3 text-sm text-slate-400">
              {v.placement.kind === "skill"
                ? "Skill introduction"
                : v.placement.kind === "module"
                  ? "Module recap"
                  : "Lesson walkthrough"}{" "}
              · {v.placement.id}
            </p>
            <p className="mt-4 leading-7 text-slate-300">
              {v.status === "planned"
                ? v.brief
                : "Video, captions and transcript configured."}
            </p>
            <p className="mt-4 text-sm text-cyan-200">
              {v.status === "planned"
                ? `Target: about ${v.targetMinutes} minutes`
                : `Reviewed: ${v.reviewedOn}`}
            </p>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
