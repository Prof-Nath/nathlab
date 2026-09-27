# Adding a module without rewriting the learning flow

The working course registry is `lib/learning/curriculum.ts`. It supplies module navigation, lesson content, project briefs, prerequisites, progress totals and server checkpoint rules. Current publication contains Start Here (three lessons), Python foundations (six lessons) and loops/repetition (five lessons). Other skills are introductions only. This is not the full planned Python course.

The `modules` array controls presentation order. `courseLessons` preserves legacy numeric compatibility; do not reorder its existing entries. Use `adjacentLessonIndex` for next/previous learning navigation, not numeric addition. New accounts begin at `firstLessonId`. Older accounts keep their saved position, and Start Here does not retroactively lock their foundation lessons.

## Stable identity

Every module, lesson and drill has a permanent ID. Keep the six existing `python-foundations-1-*` lesson IDs and drill IDs unchanged. Never rename IDs when changing display names or branding. Do not repurpose a completed lesson ID for unrelated new learning objectives. Create a new ID for materially different assessment requirements.

New lesson links use `lessonId`; numeric Module 1 links and API requests remain compatible. `resume_lesson_id` is the durable resume key. Old records with only `resume_lesson` are read using the original order until their next save; no destructive backfill is needed. Keep Module 1's legacy numeric mapping fixed. Drafts, completion and XP already use permanent IDs. Prerequisites are lesson IDs and are checked on the server as well as in the UI.

## Required lesson structure

Use `module2.json` as the complete example. Each record contains:

- ID, explicit prerequisite IDs and its drill ID.
- A short lesson: title, realistic practice duration, measurable objectives, concept, simple explanation, code example, key points, misconception/tip and checkpoint question with feedback.
- Detailed teaching: original everyday scenario, worked examples with exact output and line-by-line reasoning, common mistakes, guided task with gradual hints and a worked solution.
- Independent assignment, review rubric, reasoning questions with expected answers and corrective hints, and authoritative reference links.
- A browser drill with supplied inputs, starter code, hints and tests for typical, empty, invalid and boundary cases where relevant.

Lessons can have 1–8 reasoning checks. Every configured check, the coding drill and the knowledge question must pass. Completion creates one 50-XP event, never repeated XP for rereading or resubmission. All current modules are free; payment entitlements are a separate unfinished feature.

## Register and verify

1. Add original lesson data under `lib/learning/` and drill data under `public/drills/`. Use the exported TypeScript shapes in the registry. Keep immutable IDs and existing content intact.
2. Register the new module in `curriculum.ts`, including its project title, project lesson and summary. Import its data there. Append its drill file URL to `public/drills/catalog.json`. Navigation, counts, server prerequisites and practice views read these registries.
3. Keep prerequisites earlier than the dependent lesson and do not create cycles. Connect a module's first lesson to the required final checkpoint of the previous module. The registry order defines the linear next-lesson action.
4. Add reference solutions to the local drill checks and test common wrong approaches. Never use only the same happy-path example as the lesson.
5. Run `node scripts/verify-curriculum.mjs`, `node scripts/verify-drills.mjs`, TypeScript, the production build and `node scripts/verify-platform.mjs`. Run `verify-media.mjs` when media placements change.
6. Review phone/desktop navigation, readability, keyboard access, dirty-draft protection and actual teaching flow before broad learner release.

## Content review checklist

- Can a zero-experience learner explain the objective and prerequisite vocabulary?
- Is the real-life analogy helpful without making a technically false claim?
- Have code examples, displayed outputs, solutions and boundary cases been executed?
- Does the learner practise a variation before seeing a full solution?
- Do hints diagnose mistakes instead of only revealing an answer?
- Does the independent assignment require transfer beyond the worked example?
- Is there a clear rubric, reproducible test log and honest explanation of what passing proves?
- Are source links authoritative, and is the lesson original rather than copied from another course?
- Can the learner continue without a video or AI connection?

## Limits to preserve honestly

The Python editor supports a restricted beginner language subset. New subjects such as imports, filesystem work, methods and classes require deliberate runner changes and isolation review, or an explicitly local assignment. Do not silently present unsupported code as runnable in the browser.

Client-reported drill results are formative practice, not independent proof. Project uploads/reviews, certificates and paid exams are not implemented. A module project checkpoint checks its drill and reasoning; it does not mean an independent project has been reviewed.

`GET /api/v1/curriculum` provides the available module outline and prerequisites for future clients. Native mobile authentication, full content delivery, paid access and exact in-lesson resume still need work. Non-Python learning tools require their own reviewed exercise adapters; registering a catalog card alone does not create a complete course.
