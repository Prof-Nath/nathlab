export const tutorModes = [
  "Teacher",
  "Coach",
  "Challenge",
  "Assessment",
  "Review",
] as const;
export type TutorMode = (typeof tutorModes)[number];
export type TutorContext = {
  skill: string;
  lessonId?: string;
  title: string;
  concept?: string;
  objective?: string;
  caseFile?: string;
  hints?: string[];
  challenge?: string;
  rubric?: string[];
  draft?: string;
};
export type TutorRequest = {
  mode: TutorMode;
  question: string;
  context: TutorContext;
};
export type TutorResponse = {
  text: string;
  source: "curriculum" | "provider";
  suggestedNextStep?: string;
};
export interface TutorProvider {
  respond(request: TutorRequest, signal?: AbortSignal): Promise<TutorResponse>;
}
export const tutorStatus = { providerConfigured: false } as const;

