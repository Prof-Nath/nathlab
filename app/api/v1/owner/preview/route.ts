import { identity, json, owner, unavailable } from "@/lib/server";
import { modules } from "@/lib/learning/curriculum";
import { assessmentBank } from "@/lib/learning/assessment-server";
import { milestone7, anagramDrill } from "@/lib/learning/milestone-7";
import { pathFor, pathSkills } from "@/lib/paths/catalog";
import { workshopById } from "@/lib/paths/content";
export const dynamic = "force-dynamic";

// Read-only inspection. No learning-state writes or progression exceptions exist
// in this route. The ordinary lesson/project APIs keep their existing gates.
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!owner(user)) return json({ error: "Owner access required." }, 403);
    const params = new URL(request.url).searchParams;
    const skill = params.get("skill");
    const moduleId = params.get("module");
    const lessonId = params.get("lesson");
    if (!skill && !moduleId && !lessonId) {
      return json({
        mode: "owner-preview",
        tracks: [
          {
            id: "python", name: "Python", moduleCount: modules.length,
            modules: modules.map((m) => ({
              id: m.id, title: m.title, stage: m.id === "python-start" ? "Start Here" : "Core",
              lessonCount: m.lessons.length, assessmentCount: assessmentBank.some((a) => a.moduleId === m.id) ? 1 : 0,
              challengeCount: m.id === milestone7.moduleId ? 1 : 0,
              projectCount: 1, checkpointCount: m.lessons.length,
            })),
          },
          ...pathSkills.map((id) => ({
            id, name: ({ cybersecurity: "Cybersecurity", ai: "Artificial Intelligence", web: "Web Development", design: "UI/UX" } as Record<string, string>)[id],
            moduleCount: pathFor(id).length,
            modules: pathFor(id).map((m) => {
              const detail = workshopById(m.id)!;
              return { id: m.id, title: m.title, stage: m.stage,
                lessonCount: detail.sections.length, assessmentCount: 0,
                challengeCount: detail.lab ? 1 : 0, projectCount: 1,
                checkpointCount: detail.checks.length };
            }),
          })),
        ],
      });
    }
    if (!skill || !moduleId || (lessonId && skill !== "python"))
      return json({ error: "Unknown preview selection." }, 404);
    if (skill === "python") {
      const selected = modules.find((m) => m.id === moduleId);
      if (!selected) return json({ error: "Unknown module." }, 404);
      const lesson = lessonId ? selected.lessons.find((l) => l.id === lessonId) : selected.lessons[0];
      if (!lesson) return json({ error: "Unknown lesson." }, 404);
      return json({ mode: "owner-preview", skill, module: {
        id: selected.id, title: selected.title, summary: selected.summary,
        project: { title: selected.projectTitle, lessonId: selected.projectLessonId,
          rubric: selected.lessons.find((l) => l.id === selected.projectLessonId)?.content.rubric || [] },
        lessons: selected.lessons.map((l) => ({ id: l.id, title: l.lesson.title, objectives: l.lesson.objectives,
          prerequisites: l.prerequisites, checks: l.content.checks.length, drill: l.drill.title })),
      }, lesson, assessment: assessmentBank.find((a) => a.moduleId === selected.id) || null,
      milestone: selected.id === milestone7.moduleId ? { ...milestone7, drill: anagramDrill } : null });
    }
    if (!pathSkills.includes(skill)) return json({ error: "Unknown skill." }, 404);
    const selected = workshopById(moduleId);
    if (!selected || selected.skillId !== skill) return json({ error: "Unknown module." }, 404);
    return json({ mode: "owner-preview", skill, module: selected });
  } catch (error) {
    return unavailable(error);
  }
}
