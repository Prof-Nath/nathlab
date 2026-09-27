import { modules } from "@/lib/learning/curriculum";
import { json } from "@/lib/server";
export async function GET() {
  return json({
    modules: modules.map((m) => ({
      id: m.id,
      skillId: m.skillId,
      title: m.title,
      summary: m.summary,
      projectTitle: m.projectTitle,
      projectLessonId: m.projectLessonId,
      lessons: m.lessons.map((l) => ({
        id: l.id,
        title: l.lesson.title,
        minutes: l.lesson.minutes,
        objectives: l.lesson.objectives,
        prerequisites: l.prerequisites,
        preview: l.preview,
        reasoningChecks: l.content.checks.length,
      })),
    })),
  });
}
