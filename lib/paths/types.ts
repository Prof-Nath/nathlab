export type PathCheck = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};
export type PathModule = {
  id: string;
  skillId: string;
  title: string;
  stage: string;
  minutes: number;
  outcome: string;
  sections: { title: string; text: string }[];
  lab?: { title: string; scope: string; data: string; tasks: string[]; evidence: string[] };
  demonstration: string;
  walkthrough: string[];
  guided: string[];
  independent: string;
  debugging: { prompt: string; explanation: string };
  hints: string[];
  starter: string;
  checks: PathCheck[];
  project: { title: string; brief: string; rubric: string[] };
  sources: { title: string; url: string }[];
};
export type PublicPathModule = Omit<PathModule, "checks"> & {
  checks: Omit<PathCheck, "correct" | "explanation">[];
};
export type PathProgress = {
  lesson_id: string;
  draft: string | null;
  revision: number;
  completed_at: string | null;
};

