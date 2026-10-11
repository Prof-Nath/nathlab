import records from "./media.json";
type VideoBase = {
  id: string;
  title: string;
  placement: { kind: "skill" | "lesson" | "module"; id: string };
  status: "published";
  poster?: string;
  captions: { src: string; language: string; label: string }[];
  transcript: string;
  durationSeconds: number;
  reviewedOn: string;
};
export type PublishedVideo = VideoBase &
  ({ src: string; youtubeId?: never } | { youtubeId: string; src?: never });
export type PlannedVideo = {
  id: string;
  title: string;
  placement: PublishedVideo["placement"];
  status: "planned";
  brief: string;
  targetMinutes: number;
};
export const media = records as (PublishedVideo | PlannedVideo)[];
export function isPublishedVideo(item: PublishedVideo | PlannedVideo): item is PublishedVideo {
  if (item.status !== "published" || typeof item.transcript !== "string" || !item.transcript.trim()) return false;
  if ("youtubeId" in item) return typeof item.youtubeId === "string" && /^[A-Za-z0-9_-]{11}$/.test(item.youtubeId);
  return "src" in item && typeof item.src === "string" && /^\/(?!\/)/.test(item.src);
}
export function publishedVideos() {
  return media.filter(isPublishedVideo);
}
export function videoFor(kind: "skill" | "lesson" | "module", id: string) {
  return publishedVideos().find(
    (item) => item.placement.kind === kind && item.placement.id === id,
  );
}
