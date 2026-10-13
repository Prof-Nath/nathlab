import { identity, json, owner, unavailable, sameOrigin } from "@/lib/server";
import { modules } from "@/lib/learning/curriculum";
import { assessmentBank } from "@/lib/learning/assessment-server";
import { milestone7, anagramDrill } from "@/lib/learning/milestone-7";
import { labs, labById, serializeLabArtifact, parseLabArtifact } from "@/lib/labs/catalog";
import { evaluateLab } from "@/lib/labs/evaluate";
import { skills, skillById } from "@/lib/learning/catalog";
import { media, publishedVideos } from "@/lib/learning/media";
import { pathFor, pathSkills } from "@/lib/paths/catalog";
import { workshopById } from "@/lib/paths/content";
export const dynamic = "force-dynamic";

// Read-only inspection and deterministic lab checks. No learning-state writes or progression exceptions exist
// in this route. The ordinary lesson/project APIs keep their existing gates.
export async function GET(request: Request) {
  try {
    const user = await identity();
    if (!owner(user)) return json({ error: "Owner access required." }, 403);
    const params = new URL(request.url).searchParams;
    const skill = params.get("skill");
    const moduleId = params.get("module");
    const lessonId = params.get("lesson");
    const labId = params.get("lab"), introduction = params.get("introduction");
    const hasMedia = params.has("media");
    if ([!!(skill || moduleId || lessonId), !!labId, !!introduction, hasMedia].filter(Boolean).length > 1)
      return json({ error: "Choose one preview resource." }, 400);
    if (labId) {
      const lab = labById(labId);
      return lab ? json({ mode: "owner-preview", kind: "lab", lab }) : json({ error: "Unknown lab." }, 404);
    }
    if (introduction) {
      const entry = skillById(introduction);
      return entry ? json({ mode: "owner-preview", kind: "introduction", introduction: entry,
        pathAvailable: entry.id === "python" || pathSkills.includes(entry.id),
        media: media.filter(v => v.placement.kind === "skill" && v.placement.id === entry.id),
      }) : json({ error: "Unknown introduction." }, 404);
    }
    if (hasMedia) return json({ mode: "owner-preview", kind: "media", media });
    if (!skill && !moduleId && !lessonId) {
      return json({
        mode: "owner-preview",
        labs: labs.map(({ id, skill, title, level }) => ({ id, skill, title, level })),
        introductions: skills.map(({ id, name }) => ({ id, name })),
        media: { published: publishedVideos().length, planned: media.filter(v => v.status === "planned").length },
        tracks: [
          {
            id: "python", name: "Python", moduleCount: modules.length,
            modules: modules.map((m) => ({
              id: m.id, title: m.title, stage: m.id === "python-start" ? "Start Here" : "Core",
              lessonCount: m.lessons.length, sectionCount: m.lessons.reduce((n, l) => n + l.content.sections.length, 0), assessmentCount: assessmentBank.some((a) => a.moduleId === m.id) ? 1 : 0,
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
                lessonCount: 1, sectionCount: detail.sections.length, assessmentCount: 0,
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
      return json({ mode: "owner-preview", kind: "python", skill, media: media.filter(v =>
        (v.placement.kind === "skill" && v.placement.id === skill) ||
        (v.placement.kind === "module" && v.placement.id === selected.id) ||
        (v.placement.kind === "lesson" && v.placement.id === lesson.id)), module: {
        id: selected.id, title: selected.title, summary: selected.summary,
        project: { title: selected.projectTitle, lessonId: selected.projectLessonId,
          brief: selected.lessons.find(l => l.id === selected.projectLessonId)?.content.assignment || "",
          rubric: selected.lessons.find((l) => l.id === selected.projectLessonId)?.content.rubric || [] },
        lessons: selected.lessons.map((l) => ({ id: l.id, title: l.lesson.title, objectives: l.lesson.objectives,
          prerequisites: l.prerequisites, checks: l.content.checks.length, drill: l.drill.title })),
      }, lesson, assessment: assessmentBank.find((a) => a.moduleId === selected.id) || null,
      milestone: selected.id === milestone7.moduleId ? { ...milestone7, drill: anagramDrill } : null });
    }
    if (!pathSkills.includes(skill)) return json({ error: "Unknown skill." }, 404);
    const selected = workshopById(moduleId);
    if (!selected || selected.skillId !== skill) return json({ error: "Unknown module." }, 404);
    return json({ mode: "owner-preview", kind: "workshop", skill, module: selected,
      media: media.filter(v => (v.placement.kind === "skill" && v.placement.id === skill) ||
        (["module", "lesson"].includes(v.placement.kind) && v.placement.id === selected.id)) });
  } catch (error) {
    return unavailable(error);
  }
}

// This POST evaluates an unsaved fictional artifact; it never writes to a database,
// logs the artifact, creates evidence, changes rewards or calls an external provider.
export async function POST(request: Request) {
  try {
    const user = await identity();
    if (!owner(user)) return json({ error: "Owner access required." }, 403);
    if (!sameOrigin(request)) return json({ error: "Same-origin request required." }, 403);
    const body = await request.text();
    if (body.length > 30000) return json({ error: "Preview artifact is too large." }, 400);
    let data: { lab?: unknown; artifact?: unknown };
    try { data = JSON.parse(body); } catch { return json({ error: "Invalid preview artifact." }, 400); }
    if (!data || typeof data !== "object" || typeof data.lab !== "string")
      return json({ error: "Choose a valid lab." }, 400);
    const lab = labById(data.lab);
    if (!lab) return json({ error: "Unknown lab." }, 404);
    const artifact = parseLabArtifact(JSON.stringify(data.artifact));
    if (!artifact) return json({ error: "Invalid preview artifact." }, 400);
    return json({ ...evaluateLab(lab, serializeLabArtifact(artifact)), saved: false });
  } catch (error) { return unavailable(error); }
}
