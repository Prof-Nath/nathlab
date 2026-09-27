import type { CodingDrill } from "./curriculum";
export type AssessmentData = {
  moduleId: string;
  title: string;
  ready: boolean;
  started: boolean;
  passedMask: number;
  attempts: number;
  draft: string;
  revision: number;
  completedAt: string | null;
  learnerName: string;
  trace: string;
  questions: { prompt: string; options: string[] }[];
  drill: CodingDrill;
  nextLessonId: string | null;
};
