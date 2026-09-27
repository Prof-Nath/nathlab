import { moduleAccessible } from "./module-gates";
import {
  lessonId,
  courseLessons,
  lessonIndex,
  firstLessonId,
  adjacentLessonIndex,
} from "./curriculum";
import type { LearningData } from "./types";
export function lessonStatus(data: LearningData | null, index: number) {
  const row = data?.progress.find((p) => p.lesson_id === lessonId(index));
  const lesson = courseLessons[index];
  const focused =
    data?.signedIn && data?.state?.primary_skill === lesson?.skillId;
  const unlocked =
    !!lesson &&
    (lesson.preview ||
      (!!focused &&
        moduleAccessible(data, lesson.moduleId) &&
        lesson.prerequisites.every((id) =>
          data?.progress.some((p) => p.lesson_id === id && p.completed_at),
        )));
  return { row, unlocked, complete: !!row?.completed_at };
}
export function lessonLink(
  index: number,
  step: "learn" | "practice" | "checkpoint" = "learn",
) {
  return (
    "/learn?lessonId=" + encodeURIComponent(lessonId(index)) + "&step=" + step
  );
}
export function resumeIndex(data: LearningData | null) {
  const saved = data?.state?.resume_lesson_id;
  const index = saved
    ? lessonIndex(saved)
    : (data?.state?.resume_lesson ?? lessonIndex(firstLessonId));
  const next = adjacentLessonIndex(index, 1);
  if (
    index >= 0 &&
    lessonStatus(data, index).complete &&
    next >= 0 &&
    lessonStatus(data, next).unlocked
  )
    return next;
  return index >= 0 && lessonStatus(data, index).unlocked
    ? index
    : courseLessons.findIndex(
        (_, i) =>
          lessonStatus(data, i).unlocked && !lessonStatus(data, i).complete,
      );
}
