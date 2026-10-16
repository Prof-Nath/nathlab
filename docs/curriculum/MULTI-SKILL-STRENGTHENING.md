# Multi-skill curriculum strengthening

16 October 2026 · THE BLUES · development only

## Source and scope

GitHub `Prof-Nath/nathlab` main was verified at `9b21dbf43190eaacf95c7fc5bcc76a96c52d8ea9`. The inspected Sites project reported latest saved development revision 41. Production revision 38 is the owner-specified protected baseline. This sprint performs no Sites save, deployment, merge, pricing update, data migration or production database write. Work is isolated in `work/multi-skill-curriculum` in its own checkout.

The catalog has ten skills, but only **Python, Cybersecurity, Web Development, UI/UX Design and AI** are active authored pathways. The four remaining active paths are the scope; Data Analysis, Data Science, Cloud, SQL and GIS remain introductory/planned catalog entries. No fifth priority pathway was invented.

Python remains the benchmark: Start Here plus 25 core modules, 83 stable lessons, reasoning checks, checked coding drills, projects, module gates and local-environment boundaries. Its authored curriculum, lesson IDs, exercises, graded assessments and progress rules are unchanged.

## Before and after

Counts below distinguish newly authored support from existing teaching. A workshop is the existing persisted module/lesson unit; this change does not rename it or inflate lesson counts.

| Pathway | Workshops, before → after | Graded questions, unchanged | Transfer challenges, added | Formative cases, added | Milestone project guides, before → after |
| --- | --- | --- | --- | --- | --- |
| Cybersecurity | 16 → 16 | 80 | 16 | 32 | 3 → 6 |
| Web Development | 16 → 16 | 60 | 16 | 32 | 0 → 3 |
| UI/UX Design | 16 → 16 | 60 | 16 | 32 | 0 → 3 |
| AI | 17 → 17 | 85 | 17 | 34 | 0 → 3 |
| Total | 65 → 65 | 285 | 65 | 130 | 3 → 15 |

Each of the 65 workshops already had an outcome, written explanations, demonstration, guided steps, independent work, a case file, checkpoint and project brief. Weaknesses included broad shared rubrics, copied guided/demonstration steps in some modules, few explicit transfer cases and limited project milestones. This sprint adds a targeted misconception/correction, transfer challenge, two prediction/self-check cases, two observable project criteria and a stretch goal to every workshop. These additions render on both the learner workshop and project workspace. Original explanations and demonstrations remain available; this is a focused depth increment, not a claim that every paragraph has been rewritten or externally peer-reviewed.

`lib/paths/practical.json` contains public instructional support. `lib/paths/content.ts` appends its two observable criteria to the first two existing rubric requirements, preserving all original requirements and four review criteria. Previously submitted versions keep their stored rubric snapshot. The original `workshops.json`, metadata, graded prompts/options/keys, IDs and order are unchanged.

## Stages and completion

Each roadmap now states preparation, the actual practice environment and four meaningful stages. The progression is introduction → fundamentals → guided learning → practice → challenge → project → assessment → completion → next step. There are free introduction links and a practical outcome for each stage.

- Cybersecurity: systems/scope (1–3), investigate/respond (4–9), integrated defence (10), defensive specialization (11–16).
- Web: semantic/responsive foundation (1–3), dependable interactions (4–9), booking frontend (10), independent app work (11–16).
- UI/UX: evidenced problem (1–3), journey design/testing (4–9), booking case study (10), transfer/dashboard case study (11–16).
- AI: framing/data/baselines (1–3), evaluation and failure control (4–9), assistant evaluation (10), reproducible experiment (11–17).

The new private completion panel separates concepts from evidence. Its displayed foundation requirements are all existing workshop checkpoints plus accepted submitted versions of capstone 10 and final capstone 16 (17 for AI). It does not add a prerequisite gate, backfill learner records, award XP, issue certificates or claim external accreditation. It links to each evidence workspace, accepted portfolio work and a discipline-specific next step. Account changes remount the private evidence panel.

`pathState` now requires the same valid, reviewed, all-criteria-accepted immutable evidence used by the career portfolio before reporting a project as accepted. Malformed historical approval rows are excluded from the display; they are not deleted or rewritten. Valid historical snapshots remain valid against their original stored rubric.

## Practical environments and projects

Three new **local formative exercises**, with no server reward/progress writes:

1. Cybersecurity 5: classify a recorded observation, a plausible hypothesis and an unsupported claim from the fictional login/export packet.
2. Cybersecurity 12: perform the same reasoning on the endpoint timeline, without executing a file or contacting a reputation service.
3. Cybersecurity 15: edit a synthetic four-column CSV, predict counts and run bounded validation/deduplication/reconciliation. The calculator supports unquoted fields only, at most 250 data rows and 16,000 characters. It validates UTC timestamps and outcome values, distinguishes identical duplicates from conflicting IDs and reports rejected-row reasons. It is not a general CSV parser, Python execution environment or monitoring service.

Existing Web HTML/CSS/JavaScript preview, seven structural challenge packs and sandbox restrictions are reused. Existing UI/UX prototype/critique workspaces in 16 modules remain small rehearsals, not design-tool exports or actual participant studies. AI retains five deterministic calculators and one optional core-Python drill; no model, external ML library or paid provider is newly connected. Cybersecurity report work remains fictional defensive practice, not a live network lab.

Twelve new three-milestone guides develop increasing independence: workshop 3, capstone 10 and the final capstone in each path. They include prerequisites, honest environment limits, specific tasks, progressive hints, evidence deliverables, test cases and review expectations. Three existing Cybersecurity guides and three Python guides remain intact (18 total platform guides, 15 within the four audited paths). The original 65 project workspaces/briefs are strengthened; no duplicate projects or automatic approval badges were created.

## Nath AI

Existing server-verified context already identifies skill, workshop, objective, source explanation, task, hints and rubric. It now includes the authored module-specific misconception/correction for cautious debug guidance, the transfer challenge for ordinary practice and milestone hints for the new project guides. Debug text calls the pitfall a possibility, not a diagnosis of the learner's attempt. Independent projects retain restricted, hint-first guidance.

Learner attempts, feedback and progress still require existing explicit sharing choices. No new automatic reading, provider, API key, external model request or usage cost was added. The tutor remains deterministic curriculum guidance with live AI inactive. Graded check banks are excluded from the public module/context projection.

## Verification

Passed: TypeScript `tsc --noEmit`, framework production build, `git diff --check` and the 17 suites listed below. All runtime tests use local Miniflare with fresh isolated D1 fixtures. These are not production or learner acceptance tests.

| Suite | Coverage |
| --- | --- |
| `verify-multi-skill.mjs` | 65 support mappings, 130 cases, 12 guide additions, stage coverage, completion boundaries, public projection, independent arithmetic, CSV validation/duplicates/conflicts/limits, evidence classifications |
| `verify-multi-skill-components.mjs` | 65 support renders and verified tutor contexts; classifier and CSV component events; labels, native fieldsets, disabled incomplete checks, feedback/reset, zero network requests |
| `verify-multi-skill-api.mjs` | All 65 actual workshop routes and 285 canonical graded answers; incorrect answers do not write; draft persistence/CAS; sequential gates; repeat XP; 65 enhanced rubrics; eight capstone submission/review lifecycles; immutable snapshots; portfolio isolation; invalid review exclusion; no issued credentials |
| `verify-workshops.mjs` | Original authored curriculum ordering, unique content/checks, IDs, metadata and private answer boundaries |
| `verify-curriculum.mjs` | Python's 26 modules/83 stable lessons, prerequisites, drill mapping, saved positions and roadmap |
| `verify-ai-labs.mjs` | Deterministic AI arithmetic, confusion counts, metrics and undefined denominators |
| `verify-instructional-content.mjs` | Existing concept diagrams, note placements, worked examples and stable assessments |
| `verify-workshop-api.mjs` | Owner preview authorization, four subject checkpoints, storage, project gates and XP |
| `verify-teaching-feedback.mjs` | Actual diagram/guide renders, specific feedback and failed-attempt no-write behavior |
| `verify-learning-sprint.mjs` | Six preserved plus twelve additional guide renders; preserved Python contracts and simulated Worker UI state |
| `verify-learner-page-structure.mjs` | Actual learner/owner route markup, single main landmark and focusable skip target |
| `verify-v32.mjs` | Private career evidence, accepted snapshot integrity, account isolation and no fabricated credentials |
| `verify-monthly-trial.mjs` | Existing pricing, permanent free/test/live boundaries, disabled live billing, trial concurrency and replay controls |
| `verify-v28.mjs` | Existing five-track tutor context, explicit sharing, restricted guidance, throttles and inactive provider boundaries |
| `verify-practical-v25.mjs` | Legacy draft roundtrip, preview policy/bridge, design artifact validation and prior practical content |
| `verify-preview-components.mjs` | Local preview guidance, editor labels, media metadata and no automatic external video loads |
| `verify-linkedin.mjs` | Existing optional profile settings, private sharing drafts, consented analytics and no XP mutation |

The all-workshop API suite confirms 65 idempotent checkpoint awards total 3,250 fixture XP; retries add zero. That is a test assertion, not a learner achievement report. Both source and new data arithmetic are checked for box sizing, training-only mean, illustrative MAE, timestamp normalization and event reconciliation. Existing graded keys are exercised against their canonical source; pedagogical correctness still benefits from specialist review.

Internal workshop routes were rendered and capstone/project/portfolio API destinations exercised. References retain existing HTTPS primary-source URLs; this sprint does not claim a live external-link crawl. A content scan found no unfinished TODO/lorem/coming-soon teaching additions; occurrences of “placeholder” discuss input labels. Existing downloadable/fixture placeholders are not represented as completed capabilities.

## Remaining gaps and next sprint

Graphical browser infrastructure is unavailable in this environment. No preview server or alternative browser installation was used. Actual layout, Android/Windows interaction, keyboard and screen-reader behavior require device acceptance; responsive classes and semantic/component checks are not a substitute. Existing videos, hosted beta readiness and production backup/restore acceptance remain separate unfinished work.

The course series are foundations. Live isolated Linux/network exercises, genuine Web server/database implementation projects, design-tool integration and consented participant studies, and locally executed ML-library experiments remain gaps. Public portfolio publication, certificate issuance/accreditation and verified employment outcomes are not implemented by this change.

Recommended next sprint: observe one beginner in each of the four pathways completing the foundation project; measure time, unclear instructions and evidence quality. Run a Windows/Android keyboard/responsive review of the new panels and cyber exercises. Have discipline reviewers inspect capstone criteria and test cases, then strengthen the worst observed module before adding further skills. For later tooling, prioritize an isolated defensive Linux/log workflow and a real Web persistence exercise with test-only data.

## Review and preservation

This branch is review-only. Do not merge or deploy as part of this sprint. No learner identifiers, original progress records, Python curriculum, billing configuration or production access settings were changed. The draft PR is the durable source handoff; the branch and verified commit are recorded by its GitHub metadata.

## Module coverage appendix

Every listed module received the misconception, correction, transfer challenge, two formative cases, observable project criteria and stretch goal described above. Existing module titles and persisted IDs are retained.

### Cybersecurity

| Existing module ID | Module | New milestone guide |
| --- | --- | --- |
| `cybersecurity-workshop-1` | Assets, risks and permission | — |
| `cybersecurity-workshop-2` | Computers, files and permissions | — |
| `cybersecurity-workshop-3` | Networks, DNS and HTTP | Yes |
| `cybersecurity-workshop-4` | Identity and account protection | — |
| `cybersecurity-workshop-5` | Read logs without jumping to conclusions | — |
| `cybersecurity-workshop-6` | Phishing and trustworthy verification | — |
| `cybersecurity-workshop-7` | Secure application boundaries | — |
| `cybersecurity-workshop-8` | Incident response decisions | — |
| `cybersecurity-workshop-9` | Backups, hardening and recovery | — |
| `cybersecurity-workshop-10` | Capstone: defend a learning centre | Yes |
| `cybersecurity-workshop-11` | Protect data with cryptography | — |
| `cybersecurity-workshop-12` | Triage an endpoint alert | — |
| `cybersecurity-workshop-13` | Prioritize vulnerabilities | — |
| `cybersecurity-workshop-14` | Cloud responsibility and recovery | — |
| `cybersecurity-workshop-15` | Analyze security logs with Python | — |
| `cybersecurity-workshop-16` | Capstone: detect, decide and recover | Yes |

### Web Development

| Existing module ID | Module | New milestone guide |
| --- | --- | --- |
| `web-workshop-1` | Your first semantic page | — |
| `web-workshop-2` | CSS and the box model | — |
| `web-workshop-3` | Responsive layout | Yes |
| `web-workshop-4` | Accessible forms and feedback | — |
| `web-workshop-5` | JavaScript values and decisions | — |
| `web-workshop-6` | DOM events and state | — |
| `web-workshop-7` | Data and asynchronous states | — |
| `web-workshop-8` | Server boundaries and persistent data | — |
| `web-workshop-9` | Debugging, tests and release habits | — |
| `web-workshop-10` | Capstone: event booking frontend | Yes |
| `web-workshop-11` | Build a portfolio with a clear web model | — |
| `web-workshop-12` | Responsive landing page with Grid and Flexbox | — |
| `web-workshop-13` | Filter data with reusable JavaScript functions | — |
| `web-workshop-14` | Validate forms and support recovery | — |
| `web-workshop-15` | Dashboard components, state and storage boundaries | — |
| `web-workshop-16` | Capstone: build, test and present a student web app | Yes |

### UI/UX Design

| Existing module ID | Module | New milestone guide |
| --- | --- | --- |
| `design-workshop-1` | Design starts with a user task | — |
| `design-workshop-2` | Research questions and interviews | — |
| `design-workshop-3` | Synthesize needs and define the problem | Yes |
| `design-workshop-4` | Information architecture and navigation | — |
| `design-workshop-5` | User flows and recovery paths | — |
| `design-workshop-6` | Wireframes and visual hierarchy | — |
| `design-workshop-7` | Accessible interfaces and content | — |
| `design-workshop-8` | Components and consistent states | — |
| `design-workshop-9` | Usability testing and iteration | — |
| `design-workshop-10` | Capstone: evidence-led case study | Yes |
| `design-workshop-11` | Visual hierarchy, type and accessible color | — |
| `design-workshop-12` | Redesign a scholarship application form | — |
| `design-workshop-13` | Recording controls and interaction state | — |
| `design-workshop-14` | Public-service navigation and user journeys | — |
| `design-workshop-15` | Responsive checkout prototype and usability evidence | — |
| `design-workshop-16` | Capstone: accessible student dashboard case study | Yes |

### AI

| Existing module ID | Module | New milestone guide |
| --- | --- | --- |
| `ai-workshop-1` | AI, rules and useful problems | — |
| `ai-workshop-2` | Data, labels and responsible collection | — |
| `ai-workshop-3` | Baselines and honest data splits | Yes |
| `ai-workshop-4` | Prediction, errors and generalization | — |
| `ai-workshop-5` | Classification metrics and tradeoffs | — |
| `ai-workshop-6` | Generative AI and grounded instructions | — |
| `ai-workshop-7` | Retrieval and evidence selection | — |
| `ai-workshop-8` | Reliability, privacy and human review | — |
| `ai-workshop-9` | Evaluate changes and monitor drift | — |
| `ai-workshop-10` | Capstone: evidence-first assistant | Yes |
| `ai-workshop-11` | Prepare data without leakage | — |
| `ai-workshop-12` | Find structure without labels | — |
| `ai-workshop-13` | How neural networks learn | — |
| `ai-workshop-14` | Text, images and recommendations | — |
| `ai-workshop-15` | Use Python tools for AI work | — |
| `ai-workshop-16` | Design a reliable model service | — |
| `ai-workshop-17` | Capstone: build and evaluate a small AI solution | Yes |
