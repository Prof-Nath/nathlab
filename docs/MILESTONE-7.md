# First cumulative Python milestone

`/milestones/python-7` combines Modules 1–7 into an independent function challenge and an expense-tracker project. It is linked from Module 7 in My Learning and Practice. Later milestones at 14, 20 and 25 are planned, not implemented by this release.

Preparation: all lessons and five-task assessments in core Modules 1–7, with Python selected. The page brief remains readable before preparation is complete. The optional Start Here introduction is not a prerequisite. Normal lesson/module gates are unchanged; owner review does not block learners from continuing their regular lessons.

The anagram task checks a named function returning a Boolean against 11 cases. The existing browser worker now supports optional per-drill loop/shortcut constraints and function-return checks; ordinary drills retain their previous behavior. Wrong repeated counts, empty inputs, case differences, whitespace and punctuation are covered. These remain browser practice reports, not secure exam evidence. A new schema-only migration stores revision-protected milestone drafts and the first saved pass.

The expense tracker uses only core Python taught in the first seven modules: in-memory records, integer money, text normalization, validation, loops, collections and returned values. No database, file persistence, OOP, API, or external dependency is required. Concrete scenarios and a seven-part rubric accompany the brief.

The milestone uses a distinct project identity `python-milestone-7`; it does not replace the Module 7 group allocator, earlier submissions or existing review rubrics. Drafts unlock after preparation, and submission additionally requires the challenge pass. It reuses the private project workspace, frozen submission snapshots, owner review and notification flow. Milestone completion displays only after both a saved challenge pass and an approved project submission.

Validation: `verify-milestone-7.mjs` tests actual Python return values and incorrect approaches in the production worker; existing drill tests cover regression risk. `verify-milestone-api.mjs` runs inside `verify-platform.mjs` to check preparation, privacy, conflicts/retries, project gates and approval. Manual visual/device testing remains pending.
