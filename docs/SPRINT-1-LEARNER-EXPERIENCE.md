# Sprint 1: learner experience and owner preview

Source-only work for THE BLUES. NathLab remains a configurable working name; Nath AI is unchanged. No deployment, production database operation, paid provider activation or logo replacement is authorized in this sprint.

## Verified baseline

- Starting source and GitHub `main`: `d3f8f55c5f3bc84bfabdbeac29b524884058018e`, 42 original commits.
- Existing Sites project: `appgprj_6ab6ebb4d8348191af7ff384b69335c7`.
- Sites reports active production revision 38 at `https://nathlab.prof-nath.chatgpt.site`.
- Deployed navigation-fix commit: `e4b21a81e8c5656b1300f19451790b6624a06e63` (existing deployment record).
- Roadmap, owner handbook, October 13 progress checkpoint and actual implementation were read before edits. The older checkpoint describes revision 37; it is historical, not current deployment status.

## Confirmed defects and repairs

1. Owner Preview already returned five tracks, so a Python-only backend was not the cause. Its default Python screen and compact selector did not provide a clear cross-track entry. Added visible path cards, separate resource navigation and direct selection URLs. Selection requests are cancelled/ignored after changing resources, with loading, error and retry states; stale content does not remain under a new selection.
2. Preview omitted the standalone defensive and AI prompt labs, introductory samples, teaching notes/diagrams, instructional-media inventory and cumulative milestone drill. Added those inspection surfaces without progression bypasses in learner APIs.
3. Workshop sections were counted as lessons. The owner inventory now reports one workshop and its separate teaching-section count. Eight Arena challenges are labelled from the actual registry instead of the old hard-coded four. My Learning reports the selected path's actual workshop count instead of ten.
4. Preview Arena exposed Nath AI conversation requests capable of saving tutor turns/usage. Added local-only preview guidance and suppressed drill save/report/pass callbacks even if supplied accidentally. The preview page itself now requires server owner authorization, as does every inventory/detail/check request. No client role flag grants access.
5. Reused drill IDs meant multiple open preview drills could target the wrong editor through Insert 4 spaces and duplicate accessible labels. Each editor, input, heading and help reference now has a unique ID. The existing learner `#coding-drill` anchor remains intact.
6. Custom Python drills lost lesson context; optional AI Python drills were described as generic Python rather than their workshop. Drills resolve their curriculum/arena context, and AI workshops pass explicit context. Nath AI begins with Coach/hint guidance. Provider activation, answer boundaries, privacy/retention and learner conversation APIs are preserved.
7. Video authoring validation rejected YouTube configurations supported by the player, rejected documented language-suffixed captions such as `.en.vtt`, and did not recognize workshop placements. Shared validation now covers both delivery modes, full transcripts, valid dates/durations, captions and safe filenames. Workshop pages support reviewed published placements. Transcript colors adapt to themes; embeds remain opt-in and can be unloaded. No actual media was produced or published.
8. Existing diagrams now show numbered steps on narrow screens and retain labelled SVGs and text descriptions on larger screens. IDs remain distinct when the same diagram appears more than once. No decorative substitute or original-avatar claim was introduced.
9. Added Teaching media to the owner navigation. Other existing learning/account links are preserved.

## Audited course and environment coverage

| Path | Actual authored material | Practice and evidence | Status / limitations |
| --- | --- | --- | --- |
| Python | Start Here + 25 core modules, 83 stable learning items | Real local Pyodide drills, eight Arena challenges, module assessments/projects and expense-tracker milestone | Implemented foundation; later imports/files/classes and projects need local Python. Browser practice is not a secure credential assessment. Full manual pedagogy review remains incomplete. |
| Cybersecurity | 16 authored workshops / 80 checkpoint questions | Three standalone fictional investigations plus workshop evidence/tasks | Implemented defensive foundation; no live targets, VM range or professional security certification. |
| Artificial Intelligence | 17 workshops / 85 checkpoint questions | Five local calculators, optional Python exercises, six supplied-example prompt labs | Implemented foundation; deterministic/synthetic outputs, no live model provider. |
| Web Development | 16 workshops | Seven code challenges, isolated browser HTML/CSS/JS preview and project briefs | Implemented foundation; local UI preview is not deployed backend evidence. Browser/mobile acceptance remains incomplete. |
| UI/UX | 16 workshops / design cases | Prototype controls, contrast arithmetic, critique/flow/test-plan tasks and project briefs | Implemented foundation; no Figma clone or fabricated usability research. |
| Data Analysis, Data Science, Cloud, SQL, GIS | Five discovery introductions / small reasoning samples | Future project directions only | Full courses are Planned, not authored professional courses. |

The established learning routes retain introductions, explanations, demonstrations, guided/independent practice, checks, projects and next-step guidance. Workshops use checkpoints rather than a new independent credential-assessment system. Counts and structural validators do not establish teaching quality, employability or learner acceptance. No curriculum ID or existing lesson/answer bank was changed.

## Five invisible features

Neither project documentation nor recovered conversation context individually names the five reported invisible features. That exact acceptance list is unresolved. The confirmed preview/media navigation defects above are real findings, not a guessed replacement list. Names or screenshots are needed to validate each reported feature specifically.

Implemented entry points: `/explore`, `/my-learning`, `/learn`, `/paths/{skill}`, `/practice`, `/arena/python`, `/labs`, `/projects`, `/portfolio`, `/profile`, `/feedback`, `/newsletter`, `/billing`, `/partners`, and owner routes documented in the handbook. The owner-only leaderboard remains private. Profiles contain avatar/preferences and manual LinkedIn URLs; motivation is on the signed-in dashboard. Public portfolios, credentials, automated newsletters/reminders, whole-site Yoruba and native apps remain incomplete/planned as recorded in FEATURE_ROADMAP.md.

## Preview security and data behavior

- Owner page and API check the existing authenticated server owner policy. Learners and anonymous visitors cannot inspect privileged answer keys.
- Same-origin owner POST evaluates only an unsaved fictional lab artifact using the existing deterministic evaluator; valid artifacts have field/selection limits and malformed/oversized inputs fail closed. It writes no evidence, passes, rewards, tutor usage or subscriptions, and invokes no provider.
- No bypass was added to ordinary learning, assessment, entitlement, lab or project APIs. An explicit Learner Mode link leaves preview and uses ordinary account progression rules.
- Run/check/reset in code, web and design preview are local. Local preview edits are temporary; copy/download anything needed before leaving. No portfolio publication or credentials are created.

## Validation evidence

The sprint adds `scripts/verify-owner-preview.mjs` and `scripts/verify-preview-components.mjs`.

- Owner preview integration checks inspect every one of 83 Python items, 65 workshops, nine labs and ten introductions. They reject anonymous/learner/forged-owner and cross-path selections, exercise valid/invalid/oversized artifacts, preserve private no-store responses and compare all actual rows in 24 isolated tables before/after inspection. These are local Miniflare tests with disposable identity fixtures, not authenticated production acceptance.
- Component checks exercise actual tutoring/drill/player implementations with presentation/transport test doubles: opening read-only hints makes no tutor request; editor/label IDs are distinct; preview Save is absent; media metadata fixtures validate safe hosted/YouTube configurations and reject incomplete/unsafe ones; captions/transcripts remain readable and videos do not initially load externally. Test fixtures are not published recordings.
- Existing regression scripts cover curriculum IDs/prerequisites, 270 Python drill cases, 70 Arena cases, nine AI/Python cases, five local AI calculators, Web/UIUX sandbox/unit checks, platform persistence/gates, V26 project/review workflows, V27 entitlements/billing, V28 guidance/privacy/usage, V30 motivation/referral, V32 career privacy and entry navigation.
- Final observed command outcomes are recorded below. Build-dependent scripts run after the build, never while dist is being replaced.

## Verification limits and next safe step

No managed-browser preview capability or authorized real test accounts are available for authenticated browser acceptance. Real registration/OAuth callbacks, phone-width interactions, screen-reader acceptance and physical devices are not claimed tested. Native Python worker/unit/server tests do not replace those checks. No production D1 export/restore proof exists, and original owner-supplied avatars remain missing. Videos: zero published, 30 briefs; scripts/placeholders are not playable lessons. Live Nath AI and billing remain disabled. Existing large-chunk warning and broader lint debt remain subject to the final measured lint report.

Stop after committing/synchronizing this sprint. The next safe operation, separately directed by the owner, is controlled signed-in and physical-device acceptance of preview and the learner journey. Do not deploy or begin another phase automatically.

## Final observed results

Passed: `tsc --noEmit`, final production build, `git diff --check`, targeted preview/tutor/drill/media/diagram lint (zero errors, three existing drill dependency warnings), `verify-owner-preview`, `verify-preview-components`, `verify-curriculum`, `verify-workshops`, `verify-media`, `verify-practical-v25`, `verify-ai-labs`, `verify-v30`, `verify-learning-ui-state`, `verify-platform`, `verify-v26`, `verify-v27`, `verify-v28`, `verify-v32`, `verify-drills`, `verify-arena`, `verify-ai-python`, `verify-entry-navigation`, and `verify-launch-sprint`. Build-dependent integration checks ran after the final build.

Measured unchanged lint debt in edited shared surfaces: My Learning two native-link rule errors / one unused-variable warning; workshop one state-in-effect error / two existing warnings; shared shell two native-link/state-in-effect errors. Native navigation is intentionally preserved because the earlier client-router regression is not being reintroduced. The prior drill state-in-effect error was removed by deriving passed state. Repository-wide lint is not claimed clean. The build still reports a >500 kB chunk and framework route-classification warning.

Source preservation: all 42 original GitHub commit IDs were compared with the local history and matched exactly before synchronization. This sprint will add a single child commit of the verified baseline, with no forced update. The final GitHub SHA is reported in the session result; it cannot be embedded into the same commit before Git creates that commit. Production and database changes remain prohibited.
