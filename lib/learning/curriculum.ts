import { lessons as foundations, type Lesson } from "./module1-lessons";
import foundationContent from "../../app/learn/enrichment.json";
import foundationDrills from "../../public/drills/module1.json";
import repetition from "./module2.json";
import repetitionDrills from "../../public/drills/module2.json";
import introduction from "./start-here.json";
import introductionDrills from "../../public/drills/start-here.json";
import extended from "./extended-modules.json";
import extendedDrills from "../../public/drills/extended.json";
export type Enrichment = {
  sections: { title: string; paragraphs: string[] }[];
  examples: { title: string; code: string; output: string; walk: string[] }[];
  mistakes: string[];
  guided: {
    task: string;
    hints: string[];
    solution: string;
    output: string;
    inputs?: string[];
  };
  assignment: string;
  rubric: string[];
  checks: {
    prompt: string;
    code?: string;
    answer: string;
    hint: string;
    why: string;
  }[];
  sources: string[][];
};
export type DrillCase = {
  functionCheck?: { name: string; args: unknown[]; expected: boolean };
  label: string;
  setup: Record<string, unknown>;
  inputs: string[];
  expected: string;
  variables?: Record<string, { type: string; value: unknown }>;
};
export type CodingDrill = {
  rules?: {
    requireLoop?: boolean;
    forbiddenNames?: string[];
    forbiddenMethods?: string[];
  };
  id: string;
  title: string;
  brief: string;
  starter: string;
  hints: string[];
  cases: DrillCase[];
  beginner?: boolean;
};
export type CourseLesson = {
  id: string;
  skillId: string;
  moduleId: string;
  prerequisites: string[];
  preview: boolean;
  lesson: Lesson;
  content: Enrichment;
  drill: CodingDrill;
};
export type CourseModule = {
  id: string;
  skillId: string;
  title: string;
  summary: string;
  projectTitle: string;
  projectLessonId: string;
  lessons: CourseLesson[];
};
const foundationId = (i: number) => "python-foundations-1-" + (i + 1);
const existingModules: CourseModule[] = [
  {
    id: "python-foundations-1",
    skillId: "python",
    title: "Foundations",
    summary:
      "Values, types, input and decisions, brought together in a small program.",
    projectTitle: "A fictional lab admission checker",
    projectLessonId: foundationId(5),
    lessons: foundations.map((lesson, i) => ({
      id: foundationId(i),
      skillId: "python",
      moduleId: "python-foundations-1",
      prerequisites: i ? [foundationId(i - 1)] : [],
      preview: i === 0,
      lesson,
      content: foundationContent[i],
      drill: foundationDrills[i],
    })),
  },
  {
    id: "python-repetition-2",
    skillId: "python",
    title: "Loops and repetition",
    summary:
      "Repeat work, trace changing values and build a program that accepts several entries.",
    projectTitle: "A simple expense tracker",
    projectLessonId: "python-repetition-2-project",
    lessons: repetition.map((item) => ({
      id: item.id,
      skillId: "python",
      moduleId: "python-repetition-2",
      prerequisites: item.prerequisites,
      preview: false,
      lesson: item.lesson,
      content: item.content,
      drill: repetitionDrills.find((d) => d.id === item.drillId)!,
    })),
  },
];
const startingModule: CourseModule = {
  id: "python-start",
  skillId: "python",
  title: "Start Here",
  summary:
    "Your first code, your first fix and a small project. No installation or previous knowledge needed.",
  projectTitle: "My first learner card",
  projectLessonId: "python-start-card",
  lessons: introduction.map((item) => ({
    id: item.id,
    skillId: "python",
    moduleId: "python-start",
    prerequisites: item.prerequisites,
    preview: item.id === "python-start-hello",
    lesson: item.lesson,
    content: item.content,
    drill: introductionDrills.find((d) => d.id === item.drillId)!,
  })),
};
// Preserve the published numeric compatibility order. Display order is separate.
const extendedModules: CourseModule[] = extended.map((module) => ({
  id: module.id,
  skillId: "python",
  title: module.title,
  summary: module.outcome,
  projectTitle: module.project.title,
  projectLessonId: module.projectLessonId,
  lessons: module.lessons.map((lesson) => ({
    ...lesson,
    drill: extendedDrills.find((drill) => drill.id === lesson.drillId)!,
  })),
}));
export const courseLessons = [
  ...existingModules.flatMap((module) => module.lessons),
  ...startingModule.lessons,
  ...extendedModules.flatMap((module) => module.lessons),
];
export const modules = [startingModule, ...existingModules, ...extendedModules];
export const firstLessonId = startingModule.lessons[0].id;
export const moduleLabel = (module: CourseModule) =>
  module.id === "python-start"
    ? "Start Here"
    : "Module " + modules.indexOf(module);
const learningOrder = modules.flatMap((module) =>
  module.lessons.map((l) => l.id),
);
export function adjacentLessonIndex(index: number, direction: 1 | -1) {
  const position = learningOrder.indexOf(courseLessons[index]?.id);
  return courseLessons.findIndex(
    (l) => l.id === learningOrder[position + direction],
  );
}
export const lessons = courseLessons.map((item) => item.lesson);
export const lessonId = (index: number) => courseLessons[index]?.id || "";
export const lessonIndex = (id: string) =>
  courseLessons.findIndex((item) => item.id === id);
export const lessonById = (id: string) =>
  courseLessons.find((item) => item.id === id);
export const moduleFor = (index: number) =>
  modules.find((module) => module.id === courseLessons[index]?.moduleId)!;
export const requiredMask = (index: number) =>
  (1 << courseLessons[index].content.checks.length) - 1;
export const modulesFor = (skillId: string) =>
  modules.filter((module) => module.skillId === skillId);
