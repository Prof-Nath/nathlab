# Python curriculum V1: authoring and assessment standard

Reviewed: 27 September 2026. Status: first written course release; videos, independent project review and verified final assessment remain pending.

## Scope and source of truth

`lib/learning/python-roadmap.json` is the canonical plan: Start Here followed by 25 numbered core modules. It contains ordered topics, observable outcomes, drills, an independent challenge, a project brief, evidence criteria, review guidance, recommended prerequisites and source references for every module. `/curriculum/python` renders that plan. Availability is derived from the published course registry, not stored as an optimistic planning flag.

Start Here and all 25 core modules now contain written teaching material, with 83 lessons altogether. Modules 3–25 add 69 lessons, each with an example, guided concept drill, independent assignment and a knowledge check. Later modules require local practical work; their browser drills do not claim to execute databases, APIs, classes or packaging. A topic in the map is not necessarily one lesson: split topics when cognitive load requires it. Do not invent a final lesson count or promise a completion date before authoring and beginner testing.

The target is independent intermediate Python ability with a clear next specialization. It is not exhaustive mastery of the language, a guarantee of employment, or preparation for every Python-related role. Metaclasses, native extensions, deep interpreter internals, production distributed systems and framework-specific professional practice belong in specialist paths or optional later material.

Keep the temporary platform name out of curriculum identifiers. Preserve existing lesson IDs and the legacy numeric compatibility ordering. The map's recommended prerequisite chain is advisory; it must never replace the actual published lesson prerequisites or retroactively lock existing learners out.

## Teaching standard for every new lesson

1. State one main question and two or three observable outcomes. Explain every new technical term before using it in an instruction.
2. Start with a concrete scenario. Explain both the usefulness and the limits of any analogy.
3. Show a small worked example with exact input, code, output and a line-by-line explanation. Ask learners to predict one result before revealing it.
4. Provide a guided variation with a hint ladder: concept reminder, location of the issue, partial structure, then an explained solution. Never punish the use of a hint.
5. Give an independent task with different values or rules. It must require transfer, not copying the example and changing one word.
6. Include a reasoning check, a debugging task and feedback that explains a cause and the next useful action.
7. Retrieve at least one earlier concept in a later task. At module boundaries, offer a cumulative challenge and targeted review links.
8. Include readable text alongside visual material. Selected video lessons need captions, a transcript, accurate code and a following activity. Video completion alone does not prove understanding.

Aim for small teaching units that can be paused and resumed. Reading estimates do not include practice, debugging or project time. Do not use speed as a mastery requirement. New learners should always have an obvious next action and be able to revisit explanations without losing their draft.

## Planned assessment model

These are authoring targets. They are not a claim that secure project review or final assessment is already implemented.

For ordinary practice, start with one visible example, then test relevant normal, empty, boundary and invalid cases. Compare behavior rather than forcing one exact implementation unless the concept explicitly requires a construct. Display which requirement failed without disclosing all hidden solutions. A blank or hard-coded solution must not pass a parameterized task.

For a substantial project, publish an outcome-based rubric before the learner starts. Score each applicable dimension from 0 to 3:

| Dimension | Evidence |
| --- | --- |
| Correctness | Stated requirements work on normal and boundary cases. |
| Reliability | Invalid input and expected failures have deliberate behavior. |
| Design | Data structures and functions fit the problem and can be explained. |
| Testing | Tests expose a real defect and protect meaningful behavior. |
| Reproducibility | Another learner can run the project using its instructions. |
| Explanation | The author explains decisions, limitations and a requested change. |

Levels: 0 = absent or incorrect; 1 = partial with substantial help; 2 = meets the requirement independently using documentation; 3 = meets it and explains tradeoffs or alternatives. Require at least 2 in every applicable dimension instead of hiding a serious gap inside an average. Before local tools and automated tests are taught, accept trace tables and documented manual cases; do not grade learners on untaught tools.

A retry uses a meaningful variation plus targeted feedback. Core explanations, practice and previously completed work remain accessible. Do not describe a learner as incapable because a challenge takes several attempts.

Final assessment requires an unseen practical task, a debugging task, a project walkthrough and a small change request. Documentation is allowed. Record assistance transparently; ask for an independent explanation or variation to check ownership. At least three substantial reviewed projects should support a portfolio, including one independently scoped capstone. Small exercises and repeated versions of one program are not automatically three separate portfolio projects.

Current limitation: browser-reported drill results support practice; they are not trusted evidence for secure certification. Before verified credentials or high-stakes assessment, implement isolated execution or an appropriate trusted review process, versioned rubrics, stored submissions, feedback and appeals/retries. Never run untrusted Python in the application server.

## Execution and lesson production dependencies

| Course stage | Required delivery work before lessons can launch |
| --- | --- |
| Start Here, 1–2 | Existing browser environment and checkpoints. Continue beginner usability checks. |
| 3–7 | Selected string/collection methods and core functions are enabled. Imports, class definitions, file access, arbitrary attributes and the JS bridge remain unavailable. Preserve worker isolation and time limits. |
| 8 | Written command variants and terminal vocabulary are present. Device-specific install walkthroughs still need beginner testing and expansion. |
| 9–17 | Inline synthetic examples, expected results and local assignments are present. Expand downloadable project fixture packs and add submission/review support before claiming reviewed project completion. |
| 18–20 | Use temporary databases, offline API fixtures and dedicated disposable file directories. No personal files, real credentials or paid API account required for core exercises. |
| 21–23 | Provide small reviewable repositories, deterministic concurrency fixtures, reproducible environments and local packaging instructions. |
| 24–25 | Deliver capstone review, evidence storage and final practical assessment before offering verified completion. |

## Production order

The first written pass is available across all modules. Next, run beginner usability sessions, expand any compressed topic that causes confusion, produce the planned videos, and connect project submissions and review. The course authoring source is scripts/author-python-course.py; it generates extended-modules.json, extended.json and the verification solutions. Keep those generated artifacts aligned. New broad coverage does not establish job readiness without independent evidence.

Suggested selected visual explanations: program flow and variables; loop state tracing; references and mutation; print versus return; reading a traceback; files and working directories; request/response; and the capstone walkthrough. These are production briefs, not generated videos. Keep original scripts and visuals. YouTube or another host is a delivery choice, not the source of the curriculum.

## Content release gate

- Verify new technical explanations against the linked primary sources; record the tested Python/runtime versions and review date.
- Run all examples and guided solutions, including input/output checks. Check that invalid and alternate valid solutions receive appropriate feedback.
- Check that the prerequisites teach everything the task requires. Provide a glossary and an answer explanation, not only a pass/fail label.
- Confirm working lesson navigation, saved drafts, checkpoint progression and no duplicate XP for retries.
- Test keyboard use, readable mobile layout and the full desktop exercise. Avoid requiring color, animation, sound or video alone to understand a concept.
- Ask a complete beginner to perform a representative task unaided. Record where they hesitate and revise the explanation or interaction. Automated tests cannot establish beginner friendliness.
- Mark availability only when usable lessons exist. Preserve existing account history. Update the map and course registry together when a module is published.

## Sources and licensing

Primary reference links and the review date live in `python-roadmap.json`. Python's official tutorial assumes basic programming knowledge, so it is a coverage reference rather than a ready-made beginner syllabus. PyPA informs environment and packaging coverage; Python library documentation, pytest and Git documentation inform their respective topic areas. The pedagogical sequence, scenarios and project briefs are original plans. Do not copy another platform's lesson text, videos, exercise banks or visual identity.

## 27 September quality and checkpoint follow-up

The reported foundation checkpoint screenshot was consistent with an uncompleted written-reasoning requirement, but the tester's exact browser state was not captured. Do not claim that the screenshot alone proves a persistence defect.

Confirmed issues corrected in this pass:

- Practice cards labelled the coding drill as “Practice passed”, despite reasoning remaining separate. Cards now distinguish code, reasoning and checkpoint, and link directly to the missing activity.
- Drill draft and pass were saved by separate requests. The current client saves both in one conditional database update. Identical retries are safe after a lost response; a different newer draft is protected by its revision.
- The editor now offers a save-result retry after successful code tests, keeps its own draft revision, and prevents in-page lesson changes during a running check or save.
- Account checkpoint gating reads the server snapshot. Returning to a visible page or a back-cache restored page refreshes progress without replacing the editor's current text. Network errors do not label a correct answer as wrong.
- 22 early guided solutions and one worked example used compact constructs before their formal introduction. They now use previously taught loops and statement blocks. Module 15 remains the introduction to comprehensions; this is a sequencing correction, not a claim of a full expert editorial review.

Validation includes the foundation sequence with two reasoning checks, a code-only attempt, a partially finished reasoning attempt, saved progress retrieval, checkpoint completion and the next lesson; draft conflicts and lost-response retries; the existing full-course progression suite; all drill reference solutions; and local examples. Browser/device interaction testing still needs a learner walkthrough because the prescribed browser QA capability is unavailable in this environment.

Remaining content review priorities: break up dense multi-concept lessons when beginner feedback shows overload; provide downloadable fixtures for local projects; expand specific hint ladders and independent debugging tasks; implement project submissions/review and verified assessments. Videos remain planned. None of these are implied complete by 83 published written lessons.
