export type ProgressRow = {
  lesson_id: string;
  draft: string | null;
  revision: number;
  reasoning_mask: number;
  drill_passed: number;
  completed_at: string | null;
  source: string;
};
export type LearningData = {
  signedIn: boolean;
  state: {
    primary_skill: string | null;
    resume_lesson: number;
    resume_lesson_id?: string | null;
  } | null;
  progress: ProgressRow[];
  earnedXP?: number;
};
