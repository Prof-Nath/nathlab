import workshopsJSON from "./workshops.json";
import type { PathModule, PublicPathModule } from "./types";
import { supportFor } from './practical';
export const workshops = (workshopsJSON as PathModule[]).map(module => {
  const support = supportFor(module.id);
  return support ? { ...module, project: { ...module.project,
    // Existing submitted versions retain their stored rubric snapshot.
    rubric: [...support.criteria.map((criterion, index) => module.project.rubric[index] + '. ' + criterion), module.project.rubric[2], module.project.rubric[3]],
  } } : module;
});
export const workshopById = (id: string) =>
  workshops.find((module) => module.id === id);
export function publicModule(module: PathModule): PublicPathModule {
  return {
    ...module,
    checks: module.checks.map(({ prompt, options }) => ({ prompt, options })),
  };
}

