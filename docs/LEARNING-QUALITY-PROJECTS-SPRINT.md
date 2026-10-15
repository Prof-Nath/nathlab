# Learning quality, visual education and practical projects

15 October 2026 · THE BLUES. Starting GitHub SHA `5fcacf0cf3ecddc3fbc5ddbbde606b20eb7c279d`, 48 commits. Sites source initially pointed to ancestor `d3f8f55c5f3bc84bfabdbeac29b524884058018e`; synchronization must be a normal fast-forward. Production remains revision 38, SHA `e4b21a81e8c5656b1300f19451790b6624a06e63`. Saving a development version is not deployment or a new hosted preview URL.

## Actual learner changes

Six diagrams extend the existing renderer, rather than replacing its visuals. There are now 20 concept SVGs and five original visual placements, integrated through 25 teaching notes. Each new note includes concepts, a concrete example, a matching practice activity and next-step guidance. The three new Python worked examples run correctly under CPython; the SQLite example explicitly requires local Python, not the restricted browser drill. Geometry/accessibility checks and rendered SVG review cover all six new diagrams; physical-device and assistive-technology acceptance are still pending.

| Lesson/workshop ID | New visual and learning task | Learner location |
| --- | --- | --- |
| `python-mappings-5-dicts` | Validate dictionary records before aggregation; distinguish booleans, missing fields and accepted totals | `/learn?lessonId=python-mappings-5-dicts` |
| `python-tests-13-assertions` | Arrange → Act → Assert; fresh fixtures and deliberate defect detection | `/learn?lessonId=python-tests-13-assertions` |
| `python-database-18-transactions` | Related writes, commit and rollback; query the result after a forced failure | `/learn?lessonId=python-database-18-transactions` |
| `cybersecurity-workshop-7` | Firewall/network policy versus application identity, ownership and validation | `/paths/cybersecurity/cybersecurity-workshop-7` |
| `cybersecurity-workshop-14` | Cloud responsibility, contracted service layers and isolated recovery evidence | `/paths/cybersecurity/cybersecurity-workshop-14` |
| `ai-workshop-7` | Retrieval candidates, provenance/support checks, grounded answer versus abstention | `/paths/ai/ai-workshop-7` |

These are additions to existing authored pathways. No full SQL/Cloud discovery path, real cloud range, live retrieval provider or model service is claimed. Existing IDs, prerequisite gates, checkpoint cases, original project briefs and rubric contracts are unchanged.

## Six substantial existing projects strengthened

`lib/projects/guides.ts` supplies three progressive milestones, three guided hints, prerequisites, a safe environment, a fictional three-case test packet, expected behavior and portfolio evidence for each existing project. The original briefs retain their additional tests and review criteria. Guides appear in Python project lessons, the Practice project tab, workshop learning content, `/projects?module=<ID>` and server-authorized Owner Preview. They do not create a second progress or grading system, award XP or issue certificates.

| Existing module ID | Project and evidence |
| --- | --- |
| `python-repetition-2` | Expense tracker: sentinel and nonnegative integer validation including zero; accepted count/totals; budget 100 for the local assignment; six required sessions, source, README and reflection |
| `python-mappings-5` | Inventory report: field contract, boolean/negative/missing validation, unchanged input, accepted/rejected reconciliation and low-stock policy; explicitly distinguishes raw-dictionary portfolio work from the already validated pair-based browser drill |
| `python-files-10` | Study journal: safe line-format contract, first-run handling, non-truncating add/summary, restart and file-error evidence; explicitly distinguishes real local persistence from the browser text-count drill |
| `cybersecurity-workshop-2` | Access matrix: current versus proposed permissions, two least-privilege corrections and three positive/three negative checks with honest execution labels |
| `cybersecurity-workshop-5` | Triage record: source-referenced timeline, time-zone uncertainty, two competing explanations and three justified evidence requests |
| `cybersecurity-workshop-8` | Incident tabletop: authority/custody record, reversible containment decisions, isolated recovery criteria, failed-recovery exercise and stakeholder handover |

Each project uses the existing private draft, immutable submission and owner-feedback workflow. Approval remains a review of one learning artifact; it does not certify professional competence. Defensive work uses fictional data only. Local file operations require a disposable practice folder, never production or personal source data.

## Confirmed defects repaired

- Python Download previously cleared `dirty` and its unsaved-navigation warning despite never saving the account draft. It now preserves protection and explicitly distinguishes a downloaded copy from an account save. A successful Save draft still clears the warning; Stop and failed execution preserve the code.
- Expense, inventory and journal drill hints mixed the full project with the browser task. They now explain zero acceptance, the supplied drill budget, already validated pair records, exact output and simulated text-count limits. Scoring and cases are unchanged.
- Nath AI's print-versus-return check missed lowercase “return” instructions and could warn even when an attempt actually contained `return`. The bounded static check now handles those cases. Common Python errors receive local conceptual prompts in both drill output and explicitly shared tutor feedback; prompts are not execution, diagnosis or generated solutions.
- Project-mode server context now uses the corresponding milestone hints. Existing assessment restrictions, privacy choices, conversation isolation, provider-independent architecture and usage controls remain in force. No model provider is enabled.
- Locked cybersecurity projects no longer tell learners to “Choose Python.” The message refers to the project's primary skill. Mobile source/link fields disable automatic capitalization/correction; workshop notes use base-size text. Project test tables are keyboard-focusable and horizontally scrollable.
- One older workshop regression incorrectly expected all Owner Preview POSTs to return 405. That route already supports read-only lab checks; an empty action correctly returns 400. The stale assertion is corrected without changing the route.

## Verification evidence

| Check | Actual scope/result |
| --- | --- |
| TypeScript and production build | Pass; no new dependencies, schema migration or provider |
| `verify-learning-sprint.mjs` | Pass: six guide placements/structure, stable source contracts, local error prompts, hint-first behavior, drill-specific hints, simulated component Run/Stop/error/download/save state |
| `verify-instructional-content.mjs` | Pass: 20 concept SVGs / 25 note placements, bounds/non-overlap, labels/IDs/text alternatives/scrollers, actual Python worked examples and existing unrecorded media contracts |
| `verify-drills.mjs` | Pass: 270 actual Pyodide cases and 22 teaching examples; output/errors, invalid inputs and interruption safeguards |
| `verify-arena.mjs` | Pass: 70 actual Pyodide cases across eight problems; original cases preserved |
| Curriculum / usability / preview components | Pass: 83 stable lesson IDs, gates/navigation, retained tutor questions, sharing defaults, read-only controls and label/ID associations |
| `verify-platform.mjs` | Pass: includes actual project helper execution, local authenticated fixture isolation, conflict-safe drafts, lost-response retry, immutable submissions/reviews, assessments, XP and saved positions |
| Owner Preview / workshop / teaching-feedback suites | Pass: server authorization, wrong-path rejection, read-only behavior, unchanged rows across 24 isolated tables, workshop drafts/checkpoints/XP and 12 route diagram renders plus three guided cybersecurity project routes |
| V28 tutor / V32 evidence | Pass: answer-free context, explicit sharing, private persistence, replay/throttles, no real model request; accepted-project evidence and private-data exclusion |
| Monthly trial / consent contract | Pass: existing inactive subscription and disabled integration safeguards preserved |
| Focused lint | New components/modules/script and touched teaching/tutor modules pass. Existing lint debt in older page/components is separately compared with the starting commit; no new rule diagnostics are introduced. Large client chunk and Vinext route-classification notices remain pre-existing warnings. |

Component Worker fixtures test UI transitions; separate Pyodide suites test actual Python execution. All HTTP/data checks use synthetic identities and temporary isolated Miniflare databases. No real learner records, credentials, authenticated hosted browser sessions, physical Android devices or screen readers are used. No video was recorded/published and no paid browser run occurred.

## Simplest owner preview without deployment

The saved Sites development version preserves the new source/build, but Sites supplies no separate preview URL here. Production links still show revision 38. Do not publish merely to inspect this sprint.

For read-only review on your Windows laptop, use a **fresh** local clone with Node >=22.13 and the repository-pinned pnpm available. Authenticate Git to your private repository using its normal secure login, not credentials pasted in chat:

```powershell
git clone https://github.com/Prof-Nath/nathlab.git nathlab-learning-review
cd nathlab-learning-review
pnpm install --frozen-lockfile
npm run dev -- --hostname 127.0.0.1
```

Use the loopback URL printed by the dev server (normally `http://127.0.0.1:5173`). Open `/signin-with-chatgpt?return_to=%2Fadmin%2Fpreview`. A clean portable checkout uses the existing loopback-only simulated `local_seedy` identity, already authorized only in development by the server policy. Mock sign-in is absent from production builds and is not genuine OAuth or two-user acceptance. Do not expose this local server on a network, copy managed `.sites-runtime` settings from this workspace, alter the owner policy or inject authentication headers. These Windows steps are based on the existing portable source contract; they were not physically executed on Windows in this sprint.

Owner Preview reads the curriculum and performs no learner-state writes; it does not require setting up production storage. Select these representative routes on the local origin:

- `/admin/preview?skill=python&module=python-mappings-5&lesson=python-mappings-5-dicts`
- `/admin/preview?skill=python&module=python-files-10`
- `/admin/preview?skill=python&module=python-database-18&lesson=python-database-18-transactions`
- `/admin/preview?skill=cybersecurity&module=cybersecurity-workshop-7`
- `/admin/preview?skill=cybersecurity&module=cybersecurity-workshop-14`
- `/admin/preview?skill=cybersecurity&module=cybersecurity-workshop-5`
- `/admin/preview?skill=ai&module=ai-workshop-7`

Use the same selector for each project module in the table. Expand milestone hints, inspect packet expectations and run supported local drills. The Learner Mode link leaves read-only preview; account saving needs a separately initialized local/staging database and normal gates. No permission or progress bypass was added to demonstrate locked work.

## Remaining owner acceptance

For real sign-in, saved-progress and A/B isolation acceptance, an operator must provide an access-restricted staging target with independent initialized storage, supported secure disposable learner/owner sessions and recovery evidence. Then test first/returning sign-in, exercise errors/retry/Stop/download/save, project save/reload/conflict/submit/review, denied cross-user reads, 360px navigation/diagram/table scrolling, keyboard focus and real screen-reader reading order. Use the existing acceptance checklist and recovery handoff; do not create test production accounts or change production data. No staging, billing activation or deployment is authorized by this report.
