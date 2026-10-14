# Sprint 2: learning quality and instructional visuals

Date: 14 October 2026. Source baseline: `0c983cd1785c7eb03c230124decc69283e6bffae` (43 commits). Production remains revision 38, deployed navigation commit `e4b21a81e8c5656b1300f19451790b6624a06e63`. These improvements are source changes, not a production deployment. NathLab is a temporary codename under THE BLUES; Nath AI retains its name.

## Actual teaching review and diagram placements

Reviewed the explanations, demonstrations, guided and independent practice, task hints, checkpoint feedback, project directions and next steps for these 14 targets. The work adds 14 topic-specific diagrams and explanatory notes, preserving the five earlier diagrams for 19 supported placements. This is representative review, not a review of all 83 Python items or all 65 workshops.

| Track / level | Stable learner ID | Added diagram and learning purpose |
| --- | --- | --- |
| Python / beginner | python-foundations-1-1 | Name binding and reassignment; distinguish an earlier value from a live dependency |
| Python / beginner | python-repetition-2-while | True/false branches, loop-back and terminating-state trace |
| Python / foundation | python-sequences-4-lists | Shared list alias versus a new outer shallow copy |
| Python / foundation | python-functions-6-return | Arguments, returned result and separate display |
| Python / intermediate | python-errors-9-exceptions | Expected conversion failure versus success and unrelated defects |
| Cybersecurity / foundation | cybersecurity-workshop-3 | Stage-specific DNS/connection/TLS/HTTP evidence, with scope caveats |
| Cybersecurity / foundation | cybersecurity-workshop-4 | Authentication and exact-object authorization; allowed/denied cases |
| Cybersecurity / intermediate | cybersecurity-workshop-11 | Encoding, hash, encryption and signature goals and trust limits |
| AI / foundation | ai-workshop-3 | Training, validation, held-out test and inference purposes |
| AI / applied foundation | ai-workshop-6 | Governing instructions, untrusted quoted data and missing-evidence branch |
| Web / beginner | web-workshop-2 | Nested box layers and both sizing-model calculations |
| Web / applied foundation | web-workshop-6 | Event → state → render → DOM; single listener and bounded counts |
| UI/UX / foundation | design-workshop-5 | Confirmation, invalid input and uncertain-response recovery branches |
| UI/UX / applied foundation | design-workshop-6 | Annotated narrow-screen hierarchy, facts before action and reading order |

Python learner routes use `/learn?lessonId=<stable ID>&step=learn`. Workshop routes use `/paths/<skill>/<stable ID>`, where skill is cybersecurity, ai, web or design. Notes render directly inside those learner views, not only in an asset folder. Existing `LearningNote` calls in learner and Owner Preview surfaces share the same definitions. Learner prerequisites and Focus permissions remain enforced.

Each new diagram includes an SVG title/description, exact labels, a takeaway caption and a structured text explanation visible at every width. Phones use the readable description and text route instead of squeezing a desktop graph. Larger diagrams have a keyboard-focusable scroller. Geometry/unique IDs are checked, but these code and static-render checks do not establish browser, screen-reader or physical-device acceptance.

## Confirmed teaching and practice defects repaired

- Cybersecurity Workshop 11 incorrectly began with a paragraph about writing a portfolio report. Replaced only that paragraph with cryptography-goal teaching. Its remaining sections, checks, cases, rubric and stable ID are unchanged. Regression checks explicitly isolate this one reviewed correction.
- Wrong workshop answers received the same generic sentence regardless of concept. Added safe concept prompts for the reviewed workshops and guided-step fallbacks elsewhere; no private answer indices or full graded solutions are returned in incorrect-answer feedback.
- Three Python drill hint sets referred to a different worked demonstration rather than the checked task. Task-specific hints now apply in the drill and verified Nath AI lesson context. Existing code cases and task contracts are unchanged.
- Workshop workflow now explains where to practice, how to compare expected and actual results, what simulated environments can prove, and how project evidence differs from concept checks. Added stable workspace/checkpoint anchors.
- Incomplete/unconfirmed workshop checkpoints show answered counts and remain disabled until the learner answers every question and confirms their independent work. The server still validates these requirements. Saving a draft no longer clears existing answer feedback; radio changes clear stale feedback outside the state updater.
- Owner Preview’s Python Learner Mode link used a stable string with the legacy numeric `lesson` parameter. It now uses the actual `lessonId` query contract. Following it leaves read-only preview and retains normal learner progression gates.

The new Python notes include five executed worked examples and explicit warnings where demonstration inputs/output differ from a checked task. Four notes include concrete trace/test tables. The UI/UX notes explain the actual component/evidence workspace limitations instead of advertising a full wireframe editor. Fictional cyber evidence, supplied AI outputs and local Web previews remain honestly labelled.

## Video pilot: ready to record, not recorded

`docs/video-pilot/` contains three original pilot packages tied to existing planned-media IDs:

1. `python-values`: variables and reassignment.
2. `python-repetition-2-recap`: condition/body/update, exit and zero case.
3. `cybersecurity-introduction`: evidence, identity and permission boundaries.

Each has eight scenes, narration, on-screen directions, a narration/visual-description transcript, demonstration requirements and a draft WebVTT file. Targets are six minutes including reflection/demonstration holds; actual length and synchronization require recording and rehearsal. Python demonstrations execute in tests. Draft captions are outside public media and must be retimed against real audio. No actual video, narration audio or published caption track was produced. The media catalog remains **zero published / 30 planned**. No paid provider was activated.

## Verification and scope

New checks: `verify-instructional-content.mjs` covers registry-to-lesson coverage, responsive/accessibility markup, SVG bounds and non-overlapping nodes, reference IDs, arithmetic, executed Python examples, pilot fixtures/draft timings and stable curriculum/assessment/case contracts. `verify-teaching-feedback.mjs` checks real locally served workshop pages, safe incorrect-answer feedback, no wrong-attempt progress/reward changes and the stable-ID query contract. These supplement the existing owner no-write, project persistence, progression and environment regressions; final observed results are recorded after execution.

No runtime dependencies, database migrations, billing configuration, provider activation, learner records, curriculum IDs or logo changes are introduced. No production database was read or modified. Source recovery after workspace maintenance restored the exact Sprint 1 tree and all 43 commits before reconstructing the uncommitted Sprint 2 additions. The final commit hash is reported with the sprint result, rather than embedded into the commit that creates it.

## Manual acceptance checklist — not yet performed

No authorized authenticated browser/control-browser environment is available in this session. Do not relabel component/static/server tests as real-user acceptance.

1. Use an approved staging environment with independent disposable learner/owner accounts, or separately authorize designated production test accounts. Do not create them implicitly.
2. For a learner with the necessary prerequisites, open each listed route. Verify the title, labelled relationships, worked example and practice instructions. Confirm Learn → Practice preserves the selected lesson and task input.
3. At 360px, 768px and desktop widths, inspect readable text, diagrams/scrollers, tables and practice navigation. Use keyboard focus and a screen reader; compare light/dark themes and reduced-motion preferences.
4. Predict/run a Python example; inspect a wrong result and task-specific hint, then retry. Test Web Run/refresh at each provided width and the DOM action sequence; use design evidence fields and clearly simulated controls.
5. Submit an incorrect concept answer, inspect its conceptual hint, save a draft, correct the answer and retry. Verify unchanged prior progress/XP on failed attempts and idempotent awards on a repeat success.
6. Reload, sign out/in and check persisted learner drafts/projects. Verify cross-account isolation and the separate owner review workflow.
7. As owner, inspect diagrams across all paths and switch to Python Learner Mode. Confirm the intended lesson query, normal gates, and no preview XP, pass, project evidence or saved tutor turn.
8. Review the scripts before recording. After real media exists, measure duration, retime captions, test sound-off/phone playback and transcript fallback, then request publishing approval.

## Recommended next phase

Controlled authenticated learner/owner and physical-device acceptance, followed by findings-driven repairs and recording the limited pilot. Broader visual coverage, professional-course certification, live AI, paid billing and production publication are not part of this sprint. Stop after source verification and GitHub synchronization; do not begin Sprint 3 automatically.

## Final observed verification

Passed: TypeScript `tsc --noEmit`, production build, `git diff --check`, focused diagram/note/guidance lint, and `verify-instructional-content`, `verify-teaching-feedback`, `verify-owner-preview`, `verify-preview-components`, `verify-curriculum`, `verify-workshops`, `verify-media`, `verify-practical-v25`, `verify-ai-labs`, `verify-v26`, `verify-v27`, `verify-v28`, `verify-v30`, `verify-v32`, `verify-learning-ui-state`, `verify-platform`, `verify-drills`, `verify-arena`, `verify-ai-python`, `verify-entry-navigation` and `verify-launch-sprint`. Integration checks ran against the completed local build with disposable data.

Evidence includes 270 Python drill cases, 70 Arena cases, nine AI/Python cases, five new executable Python teaching examples, nine actual locally served workshop pages, all 83 Python/65 workshop owner inspections and unchanged rows in 24 isolated tables during owner inspection. Platform checks cover 25 module assessments, persistence, prerequisite gates, repeat checkpoints and account isolation. Static SVG raster inspection caught and corrected label-spacing issues; it does not establish actual browser acceptance.

The build retains the existing >500 kB chunk and Vinext route-classification warnings. Lint on edited shared route/workshop/drill files reports three errors and five warnings, with the same rule counts verified against the starting commit: existing API `any`/`module` rules, workshop state-in-effect and unused/dependency findings, and drill effect dependencies. New diagram/note/guidance files and the preview/context components pass targeted lint. Repository-wide lint is not claimed clean. No unrelated rewrite was introduced.

GitHub `main` was checked at the exact starting commit before synchronization; the source update uses one child commit, an expected-head check and no force. The existing 43-commit ancestry is preserved. The final branch SHA and remote-history comparison are reported separately after synchronization. Sites version history was read-only checked at revision 38 / `e4b21a81e8c5656b1300f19451790b6624a06e63`; no new version or deployment was requested.

## Primary technical references consulted

The additions are original teaching prose and diagrams, checked against these primary/reference sources and the supplied curriculum. They do not copy another course.

- Python tutorial: https://docs.python.org/3/tutorial/controlflow.html ; https://docs.python.org/3/tutorial/datastructures.html ; https://docs.python.org/3/tutorial/errors.html
- MDN box model: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model
- OWASP authorization: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP password/cryptographic storage: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html ; https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- Google Machine Learning Crash Course, data separation: https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets
- W3C WAI page structure: https://www.w3.org/WAI/tutorials/page-structure/
