import workshopsJSON from "./workshops.json";
import type { PathModule, PublicPathModule } from "./types";
export const workshops = workshopsJSON as PathModule[];
export const workshopById = (id: string) =>
  workshops.find((module) => module.id === id);
export function publicModule(module: PathModule): PublicPathModule {
  return {
    ...module,
    checks: module.checks.map(({ prompt, options }) => ({ prompt, options })),
  };
}

