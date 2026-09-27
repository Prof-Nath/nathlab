import plan from "./python-roadmap.json";
import { modules as publishedModules } from "./curriculum";

export const pythonRoadmap = plan;
// Availability is derived from real lessons, never from the planning outline.
export const roadmapEntries = plan.modules.map((entry) => {
  const published = publishedModules.find((module) => module.id === entry.id);
  return {
    ...entry,
    environment: published
      ? entry.number < 8
        ? "browser"
        : "local"
      : entry.environment,
    published,
    available: Boolean(published?.lessons.length),
  };
});
export const roadmapCounts = {
  coreModules: plan.modules.filter((module) => module.number > 0).length,
  availableModules: roadmapEntries.filter((module) => module.available).length,
  availableLessons: roadmapEntries.reduce(
    (sum, module) => sum + (module.published?.lessons.length || 0),
    0,
  ),
};
export const environmentLabels: Record<string, string> = {
  browser: "Practice in the browser",
  "browser-upgrade": "Browser practice planned",
  local: "Local computer practice with a browser concept drill",
};
