import type { CourseLesson, CodingDrill } from '@/lib/learning/curriculum';
import type { PathModule } from '@/lib/paths/types';
import type { Lab, LabArtifact } from '@/lib/labs/catalog';
import type { Skill } from '@/lib/learning/catalog';
import type { PublishedVideo, PlannedVideo } from '@/lib/learning/media';
import type { assessmentBank } from '@/lib/learning/assessment-server';
import type { milestone7 } from '@/lib/learning/milestone-7';

export type PreviewEntry = {
  id: string; title: string; stage: string; lessonCount: number; sectionCount: number;
  assessmentCount: number; challengeCount: number; projectCount: number; checkpointCount: number;
};
export type PreviewTrack = { id: string; name: string; moduleCount: number; modules: PreviewEntry[] };
export type PreviewInventory = {
  tracks: PreviewTrack[];
  labs: Pick<Lab, 'id' | 'skill' | 'title' | 'level'>[];
  introductions: Pick<Skill, 'id' | 'name'>[];
  media: { published: number; planned: number };
};
export type PreviewMedia = (PublishedVideo | PlannedVideo)[];
export type PreviewDetail =
  | { kind: 'python'; mode: 'owner-preview'; skill: 'python'; module: {
      id: string; title: string; summary: string;
      project: { title: string; lessonId: string; brief: string; rubric: string[] };
      lessons: { id: string; title: string; objectives: string[]; prerequisites: string[]; checks: number; drill: string }[];
    }; lesson: CourseLesson; assessment: (typeof assessmentBank)[number] | null;
    milestone: (typeof milestone7 & { drill: CodingDrill }) | null; media: PreviewMedia }
  | { kind: 'workshop'; mode: 'owner-preview'; skill: string; module: PathModule; media: PreviewMedia }
  | { kind: 'lab'; mode: 'owner-preview'; lab: Lab }
  | { kind: 'introduction'; mode: 'owner-preview'; introduction: Skill; pathAvailable: boolean; media: PreviewMedia }
  | { kind: 'media'; mode: 'owner-preview'; media: PreviewMedia };
export type PreviewSelection = { skill?: string; module?: string; lesson?: string; lab?: string; introduction?: string; media?: string };
export type PreviewLabResult = { checks: { label: string; passed: boolean }[]; passed: boolean; scope: string };
export const emptyLabArtifact: LabArtifact = { artifact: '', analysis: '', nextStep: '', sampleOutput: '', selections: [] };
