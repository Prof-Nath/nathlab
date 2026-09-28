import { database } from "@/lib/server";
import { coreModules } from "./module-gates";
import { gateState } from "./gate-server";
import { milestone7 } from "./milestone-7";
export async function milestoneState(uid: string) {
  const db = database();
  const [state, progress, assessments, challenge, approved] = await Promise.all(
    [
      gateState(uid),
      db
        .prepare(
          "SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL",
        )
        .bind(uid)
        .all(),
      db
        .prepare(
          "SELECT module_id FROM module_assessments WHERE user_id=? AND completed_at IS NOT NULL",
        )
        .bind(uid)
        .all(),
      db
        .prepare(
          "SELECT draft,revision,passed_at FROM milestone_progress WHERE user_id=? AND milestone_id=?",
        )
        .bind(uid, milestone7.id)
        .first(),
      db
        .prepare(
          "SELECT id FROM project_submissions WHERE user_id=? AND module_id=? AND status='approved' LIMIT 1",
        )
        .bind(uid, milestone7.id)
        .first(),
    ],
  );
  const missing = coreModules
    .slice(0, 7)
    .filter(
      (m) =>
        !m.lessons.every((l) =>
          progress.results.some((p) => p.lesson_id === l.id),
        ) || !assessments.results.some((a) => a.module_id === m.id),
    )
    .map((m) => ({ id: m.id, title: m.title }));
  return {
    ready: state?.primary_skill === "python" && !missing.length,
    missing,
    primaryPython: state?.primary_skill === "python",
    draft: String(challenge?.draft ?? ""),
    revision: Number(challenge?.revision ?? 0),
    passedAt: (challenge?.passed_at as string | null) ?? null,
    projectApproved: !!approved,
  };
}
