import { database } from "@/lib/server";
import { coreModules, moduleNumber } from "./module-gates";
export async function gateState(uid: string) {
  const db = database();
  let state = await db
    .prepare("SELECT * FROM learning_state WHERE user_id=?")
    .bind(uid)
    .first();
  if (state && !state.gate_policy) {
    const rows = (
      await db
        .prepare(
          "SELECT lesson_id,completed_at FROM lesson_progress WHERE user_id=?",
        )
        .bind(uid)
        .all()
    ).results;
    let floor = 1;
    for (const [i, module] of coreModules.entries()) {
      if (rows.some((r) => module.lessons.some((l) => l.id === r.lesson_id)))
        floor = Math.max(floor, i + 1);
      if (
        rows.some(
          (r) => r.lesson_id === module.lessons.at(-1)?.id && r.completed_at,
        )
      )
        floor = Math.max(floor, Math.min(coreModules.length, i + 2));
    }
    // Freeze compatibility once. New work can never increase this exemption.
    await db
      .prepare(
        "UPDATE learning_state SET gate_policy=1,gate_floor=? WHERE user_id=? AND gate_policy=0",
      )
      .bind(floor, uid)
      .run();
    state = await db
      .prepare("SELECT * FROM learning_state WHERE user_id=?")
      .bind(uid)
      .first();
  }
  return state;
}
export async function canStudyModule(
  uid: string,
  id: string,
  state?: Record<string, unknown> | null,
) {
  const number = moduleNumber(id);
  const saved = state === undefined ? await gateState(uid) : state;
  if (number <= 1 || number <= Number(saved?.gate_floor ?? 1)) return true;
  const previous = await database()
    .prepare(
      "SELECT completed_at FROM module_assessments WHERE user_id=? AND module_id=?",
    )
    .bind(uid, coreModules[number - 2].id)
    .first();
  return !!previous?.completed_at;
}
