import records from "./media.json";
export type PublishedVideo = {
  id: string;
  title: string;
  placement: { kind: "skill" | "lesson" | "module"; id: string };
  status: "published";
  src: string;
  poster?: string;
  captions: { src: string; language: string; label: string }[];
  transcript: string;
  durationSeconds: number;
  reviewedOn: string;
};
export type PlannedVideo = {
  id: string;
  title: string;
  placement: PublishedVideo["placement"];
  status: "planned";
  brief: string;
  targetMinutes: number;
};
export const media = records as (PublishedVideo | PlannedVideo)[];
export function publishedVideos() {
  return media.filter(
    (item): item is PublishedVideo => item.status === "published",
  );
}
export function videoFor(kind: "skill" | "lesson" | "module", id: string) {
  return publishedVideos().find(
    (item) => item.placement.kind === kind && item.placement.id === id,
  );
}
