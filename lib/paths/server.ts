import { database } from "@/lib/server";
import { pathFor } from "./catalog";
import type { PathProgress } from "./types";
import { acceptedEvidence } from '@/lib/portfolio/career';
export async function pathState(uid: string, skill: string) {
  const db = database();
  const [state, rows, projects] = await Promise.all([
    db
      .prepare("SELECT primary_skill FROM learning_state WHERE user_id=?")
      .bind(uid)
      .first(),
    db
      .prepare(
        "SELECT lesson_id,draft,revision,completed_at FROM lesson_progress WHERE user_id=?",
      )
      .bind(uid)
      .all<PathProgress>(),
    db
      .prepare(
        "SELECT module_id,status,content,rubric,review_checks,reviewed_at FROM project_submissions WHERE user_id=? AND status='approved'",
      )
      .bind(uid)
      .all<{ module_id: string; status: string; content: string; rubric: string; review_checks: string; reviewed_at: string | null }>(),
  ]);
  const modules = pathFor(skill),
    ids = new Set(modules.map((module) => module.id)),
    progress = rows.results.filter((row) => ids.has(row.lesson_id)),
    completed = new Set(
      progress.filter((row) => row.completed_at).map((row) => row.lesson_id),
    ),
    unlocked = modules
      .filter((_, index) =>
        modules.slice(0, index).every((module) => completed.has(module.id)),
      )
      .map((module) => module.id);
  return {
    signedIn: true,
    primarySkill: state?.primary_skill ?? null,
    progress,
    unlocked,
    approved: projects.results
      .filter((row) => ids.has(row.module_id) && acceptedEvidence(row))
      .map((row) => row.module_id),
  };
}

