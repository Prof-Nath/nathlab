# First Python starter repair — 20 October 2026

Base: verified GitHub learner candidate `712f4ba3403501316c53388397d49d40631f99c9` (draft PR #4). Isolated repair branch: `work/python-starter-answer-leak-20261020`.

## Exact change

`python-start-hello` / drill `first-hello-v1` (Say Hello) now starts with `print("")`. The required output is still `Hello`. Opening the exercise uses this starter only when no learner draft exists; it does not insert the missing greeting. Existing saved drafts, including empty drafts, remain authoritative. Reset with confirmation restores the new starter; it does not erase prior completion or XP.

The brief now asks the learner to fill the empty quotes. Worked examples remain finished demonstrations and are distinguished from the assessed editor. Empty-output and misspelled-output feedback gives concrete next steps. Hints retain scaffolding without showing a full solution. Run remains available for experimentation without reporting a pass.

New first-lesson pass reports require nonblank submitted code different from the starter. Failed case reports are rejected. Completion still requires the reasoning checks, successful drill and checkpoint; the unique reward record prevents duplicate XP. This is a targeted starter guard on browser practice reports, not a claim that arbitrary Python is independently executed on the server. Existing completion records are not regraded, migrated or reset. Older open clients should refresh before submitting a new first-lesson pass.

## Related introductory audit

Real Pyodide execution checked all 83 assessed Python starters: none can pass unchanged after the repair. The missing-bracket exercise retains its deliberately broken code; the learner-card task retains its blank starter. The learner card's first hint previously supplied its complete first line (not the complete three-line answer); it now gives a conceptual prompt instead. Other useful scaffolding and intentionally completed examples are preserved. No additional fully solved assessed starter was found.

## Verification

`PYTHON-HELLO-REPAIR-TESTS-20261020.json` records TypeScript, build and relevant regression results. Coverage includes:

- Real Python: untouched, empty, incorrect, wrong-case and extra-space answers fail; correct code passes; Run can display another message safely.
- Production Drill component with transport fixtures receiving real results: untouched/wrong checks and Run never call pass/save-report callbacks; a correct Check reports once; existing drafts are restored exactly.
- Isolated HTTP/D1 fixtures: unchanged or missing-code first-pass reports cannot complete the exercise or award XP, even with a success flag; correct work plus reasoning/checkpoint awards XP once; retries award zero; accounts remain isolated; existing completion dates, pass state, revision and drafts survive.
- Full Python runtime regression: 270 case checks, 83 untouched-starter rejections and 22 worked teaching examples, including errors, limits and worker termination.

No production deployment, PR merge, database schema change or hosted learner-data mutation. Physical Windows/Android and graphical browser interaction are not claimed; Python uses real Pyodide with Node worker transport, while component events and HTTP identities are synthetic fixtures.

Private owner test: https://nathlab-private-staging.prof-nath.chatgpt.site/learn?lessonId=python-start-hello&step=practice . If earlier saved work is restored, use Reset and confirm before checking the new empty-quotes starter. Verify failure unchanged, then type the greeting and check again.
