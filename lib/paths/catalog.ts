import workshops from "./metadata.json";
export const pathSkills = ["cybersecurity", "ai", "web", "design"];
export const hasPath = (skill?: string | null): skill is string =>
  !!skill && pathSkills.includes(skill);
export const pathModules = workshops.map(
  ({ id, skillId, title, stage, minutes, outcome, projectTitle }) => ({
    id,
    skillId,
    title,
    stage,
    minutes,
    outcome,
    projectTitle,
  }),
);
export const pathFor = (skill: string) =>
  pathModules.filter((module) => module.skillId === skill);
export const pathHref = (skill: string, id?: string) =>
  "/paths/" + skill + (id ? "/" + id : "");

