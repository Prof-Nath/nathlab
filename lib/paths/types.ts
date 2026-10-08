export type PathCheck = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};
export type AISimulation =
  | { type: "audit"; rows: { id: string; label: string | number | null }[] }
  | { type: "regression"; rows: { truth: number; baseline: number; candidate: number }[] }
  | { type: "classification"; rows: { score: number; truth: 0 | 1 }[]; defaultThreshold: number };
export type PathModule = {
  id: string;
  skillId: string;
  title: string;
  stage: string;
  minutes: number;
  outcome: string;
  sections: { title: string; text: string }[];
  lab?: { title: string; scope: string; data: string; tasks: string[]; evidence: string[]; simulation?: AISimulation };
  pythonPrerequisite?: string;
  pythonDrill?: import("@/lib/learning/curriculum").CodingDrill;
  webChallenge?: import("./web-challenge").WebChallenge;
  designCase?: import("./design-practice").DesignCase;
  crossTrack?: {skill:string;module:string;brief:string};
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

