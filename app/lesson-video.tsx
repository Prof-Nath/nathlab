"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { PublishedVideo } from "@/lib/learning/media";
export function LessonVideo({
  video,
  active = true,
}: {
  video: PublishedVideo;
  active?: boolean;
}) {
  const player = useRef<HTMLVideoElement>(null),
    [failed, setFailed] = useState(false),
    [captionError, setCaptionError] = useState(false),
    [showYouTube, setShowYouTube] = useState(false);
  useEffect(() => {
    if (!active) player.current?.pause();
  }, [active]);
  return (
    <section
      aria-labelledby={video.id + "-heading"}
      className="my-7 rounded-2xl border border-foreground/10 bg-card p-4 sm:p-6"
    >
      <p className="eyebrow">
        VISUAL WALKTHROUGH · {Math.ceil(video.durationSeconds / 60)} MIN
      </p>
      <h2 id={video.id + "-heading"} className="my-3 text-xl font-semibold">
        {video.title}
      </h2>
      <p className="mb-4 text-sm leading-6 text-slate-400">
        Watch when it helps. The explanation and transcript are available
        without playing the video.
      </p>
      {video.youtubeId ? (
        <div className="overflow-hidden rounded-xl bg-black">
          {active && showYouTube ? (
            <iframe
              title={video.title}
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="aspect-video w-full"
            />
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
              <p>Play this reviewed lesson on YouTube</p>
              <Button onClick={() => setShowYouTube(true)}>Load video</Button>
              <p className="max-w-lg text-sm text-slate-300">YouTube loads only when you choose to play. The written transcript is below.</p>
            </div>
          )}
        </div>
      ) : (
      <video
        ref={player}
        controls
        playsInline
        preload="none"
        poster={video.poster}
        aria-label={video.title}
        onError={() => setFailed(true)}
        className="aspect-video w-full rounded-xl bg-black"
      >
        <source
          src={video.src}
          type={video.src?.endsWith(".webm") ? "video/webm" : "video/mp4"}
        />
        {video.captions.map((track, i) => (
          <track
            key={track.src}
            kind="captions"
            src={track.src}
            srcLang={track.language}
            label={track.label}
            default={i === 0}
            onError={() => setCaptionError(true)}
          />
        ))}
        Your browser cannot play this video. Read the transcript below.
      </video>
      )}
      {failed && (
        <div role="alert" className="mt-4 text-orange-200">
          <p>
            The video could not load. You can keep learning with the transcript.
          </p>
          <Button
            variant="outline"
            className="mt-3"
            onClick={() => {
              setFailed(false);
              player.current?.load();
            }}
          >
            Retry video
          </Button>
        </div>
      )}
      {captionError && (
        <p role="status" className="mt-3 text-orange-200">
          Captions could not load. The transcript is available below.
        </p>
      )}
      <details
        open={failed || captionError ? true : undefined}
        className="mt-4 rounded-xl border border-foreground/10 p-4"
      >
        <summary className="cursor-pointer font-semibold text-cyan-200">
          Read the full transcript
        </summary>
        <div className="mt-4 whitespace-pre-wrap leading-8 text-slate-300">
          {video.transcript}
        </div>
      </details>
      <p className="mt-4 text-sm text-slate-400">
        Watching is optional. Your practice and checkpoint demonstrate what you
        learned.
      </p>
    </section>
  );
}
