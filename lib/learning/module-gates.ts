import { modules } from "./curriculum";
import type { LearningData } from "./types";
export const coreModules = modules.filter((m) => m.id !== "python-start");
export function moduleNumber(id: string) {
  return coreModules.findIndex((m) => m.id === id) + 1;
}
export function assessmentLink(id: string) {
  return "/assessment?module=" + encodeURIComponent(id);
}
export function moduleAccessible(data: LearningData | null, id: string) {
  const number = moduleNumber(id);
  if (number <= 1 || number <= (data?.state?.gate_floor ?? 1)) return true;
  return !!data?.assessments?.some(
    (a) => a.module_id === coreModules[number - 2].id && a.completed_at,
  );
}
