import bank from "./module-assessment-bank.json";
import type { AssessmentData } from "./assessment-types";
import { coreModules } from "./module-gates";
export const assessmentBank = bank;
export function choiceOrder(variant: number, task: number) {
  const orders = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
    [1, 0, 2],
  ];
  return orders[(variant + task * 2) % orders.length];
}
export function assessmentView(
  entry: (typeof bank)[number],
  row: Record<string, unknown> | null,
  ready: boolean,
): AssessmentData {
  const variant = Number(row?.variant ?? 0),
    learnerName = String(row?.learner_name ?? "Dev");
  const drill = structuredClone(entry.drill);
  for (const c of drill.cases) {
    if ("name" in c.setup && c.setup.name === "{{learner}}")
      c.setup.name = learnerName;
    c.expected = c.expected.replaceAll("{{learner}}", learnerName);
  }
  const index = coreModules.findIndex((m) => m.id === entry.moduleId);
  return {
    moduleId: entry.moduleId,
    title: entry.title,
    ready,
    started: !!row,
    passedMask: Number(row?.passed_mask ?? 0),
    attempts: Number(row?.attempts ?? 0),
    draft: String(row?.draft ?? ""),
    revision: Number(row?.revision ?? 0),
    completedAt: (row?.completed_at as string | null) ?? null,
    learnerName,
    trace: entry.variants[variant % entry.variants.length].code,
    questions: entry.questions.map((q, i) => ({
      prompt: q.prompt,
      options: choiceOrder(variant, i).map((n) => q.options[n]),
    })),
    drill,
    nextLessonId: coreModules[index + 1]?.lessons[0].id ?? null,
  };
}
