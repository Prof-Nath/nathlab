# Sprint 3: learner acceptance, first video kit and launch readiness

14 October 2026 · THE BLUES. Verified starting commit: `c530f9285a0f58802a858c8eb602ba6d72ba80c9`, 44 commits. The final additive commit is reported after Git creates it. Production remains revision 38 / `e4b21a81e8c5656b1300f19451790b6624a06e63`; its existing deployment was read-only checked as succeeded. No deployment, saved Site version, production database read/write, billing/provider activation or history rewrite occurred.

## Acceptance result and capability limits

**Development checks pass; real authenticated learner acceptance remains blocked.** This is not a launch approval. The available managed Sites workflow has no `$control-browser` capability, so no preview browser was installed or started. Plugin discovery returned optional unconnected video/browser providers, not authorized connected recording, narration or acceptance tools. No paid service was connected or activated. The environment has a media assembler but no supplied/recorded narration or actual screen recording. No fictional production accounts were created.

The actual sign-in implementation is Sites ChatGPT authentication, not a password-registration service. Local Miniflare tests use trusted-identity header fixtures with disposable databases. They exercise application routes and ownership rules, not real ChatGPT registration, OAuth callback transport, cookie/session expiry or the hosting edge's removal of forged identity headers. Android, TalkBack, desktop screen-reader, full browser focus interaction, real low-bandwidth and actual recorded-video acceptance were not performed. The pending owner checklist describes each gate precisely.

## Confirmed defects and bounded changes

| Finding in actual source | Repair | Evidence and remaining limit |
| --- | --- | --- |
| Python mobile sidebar was only translated offscreen; closed controls stayed available to keyboard focus. Custom overlay had no modal focus/Escape contract. | Reuse existing Radix-backed Sheet for mobile Lessons; desktop navigation uses display:none below desktop. Distinct desktop/mobile IDs; dirty/save messages remain inside the open menu; close on return to desktop. | Actual component open/closed fixtures and ID checks pass. Real Tab/Escape/focus-return acceptance remains pending. |
| Shared workshop, lab, Arena and Owner Preview pages nested a second main inside PageFrame. Shared learner header offered no skip route. | One focusable main per page, skip link, correct header/main separation in Python Learn, visible scroller focus and sticky-header scroll offset. | Thirteen actual locally served page renders verify one main and one valid skip target, without creating profiles. Screen-reader acceptance remains pending. |
| Fourteen focused SVGs were hidden on phones, leaving only the text alternatives. | Make labelled SVGs available in bounded horizontal scrollers at every width; retain full ordered text and phone scroll guidance. | Existing geometry/labels/unique IDs and lesson integration pass. Physical phone/zoom checks remain pending. |
| Web code textarea allowed phone keyboard capitalization/correction and fixed editor IDs. Preview scroller lacked a named keyboard route. | Disable capitalization/autocorrection, use unique editor/help IDs and a named focusable preview region. Preserve sandbox, diagnostic origin/session checks and explicit Run. | Focused lint and existing sandbox/practice tests pass. Android keyboard/iframe acceptance remains pending. |
| Shared compact buttons were 36px, with a much smaller sheet-close control on touch screens. | Coarse-pointer button and sheet-close targets get 44px minimum dimensions; allow wrapped button labels. | CSS contract checked. No measured device-target or whole-site WCAG conformance claim. |
| Failed Nath AI history loading left saving disabled with no in-dialog retry; requests could wait without the existing learning API's bound. | Add visible loading/retry, bound requests to 20 seconds, retain typed question/attempt and disable sending while history is unavailable. | Offline → retry → send component fixture preserves the question, Coach/hint and context; unshared attempt/feedback stays out of payload. Read-only preview sends no requests. Live provider remains inactive. |

No runtime dependencies or database/schema/migration changes were introduced. Curriculum/assessment IDs and all grading/test cases, initial prerequisites, source branding configuration and private owner authorization are unchanged. Native navigation is retained. No full-course, secure cyber-range, live-model, professional certification or new mobile-app claim was introduced.

## Learning review performed

Read the required roadmap/handbook/Sprint 2 report and actual Learn/drill, workshop, web/design workspace, lab, tutor, media, authentication/account and recovery implementations. Reviewed first-workshop explanations, demonstrations, guided/independent tasks, hints, checks and project rubrics in:

- `cybersecurity-workshop-1`: assets/risk/permission, fictional evidence and residual-risk project.
- `ai-workshop-1`: rule/model/human choice and an evidence-based decision brief.
- `web-workshop-1`: semantic page, headings/link/list and independent page evidence.
- `design-workshop-1`: user task/constraints, assumptions versus observation and a design brief.
- `ai-workshop-6`: bounded prompts, absent evidence, supplied outputs and malicious quoted instructions.
- Python `python-foundations-1-1`: variables worked example, checked starting_count contract, hints and the prioritized pilot; regression execution covers all existing drills and five Sprint 2 worked examples.

The first-module workshop projects follow their stated teaching; separate reviewed evidence and conceptual checkpoints remain distinct. Sprint 2's five Python and nine workshop visual placements remain intact and tested. This is representative review, not a fresh manual review of every authored item. Existing deeper instruction and independent project review still need real learners. Discovery-only Data Analysis, Data Science, Cloud, SQL and GIS remain planned full paths.

## Three video pilots: zero recorded or published

Reviewed all three existing script/narration/scene/transcript/draft-caption packages. Prioritized `python-values` at lesson `python-foundations-1-1` before the other two. Its `docs/video-pilot/variables-kit/` now contains:

- Eight original, reproducible 1920×1080 SVG scene assets with titles and descriptions.
- A real executable demo plus expected output; script execution and the controlled variation are independently covered.
- Original-artwork SHA-256 manifest, voice/rights gates, exact Windows recording workflow, scene/action/observation table and existing script/transcript references.
- Untimed caption template and a helper requiring measured timings; missing, overlapping, out-of-duration, rounded-zero and unsafe cues fail, and existing output files cannot be overwritten.

All eight scene assets were rasterized and statically inspected. An overflowing name label was corrected and reinspected. That does not establish video, audio, caption synchronization or phone acceptance. No silent slide reel, synthetic narration or placeholder was wired to the player. The caption helper checks syntax/timing bounds, not whether speech matches. The kit remains outside public media; `python-values` retains its planned status. `python-repetition-2-recap` and `cybersecurity-introduction` remain unrecorded, queued until the first actual pilot passes review. Inventory: **0/3 recorded, 0 published videos, 30 planned briefs**.

## Automated verification actually executed

| Group | Observed result |
| --- | --- |
| TypeScript / build / whitespace | `tsc --noEmit`, production build and `git diff --check` pass. |
| New usability component fixtures | `verify-learner-usability`: menu closed/open structure, unique IDs, existing modal primitive contract, tutor offline/retry/retained question, hint-first context, opt-in sharing and zero read-only requests pass. Presentation/hook fixtures are not browser acceptance. |
| New page structure | `verify-learner-page-structure`: 13 actual local learner/owner route renders, single main, focusable skip target and no profile creation pass. |
| New video kit | `verify-video-pilot-kit`: eight scene hashes/standalone SVGs, demo output, untimed-template rejection, measured-caption validation and non-overwrite behavior pass. |
| Curriculum / practice / media | `verify-curriculum`, `verify-workshops`, `verify-media`, `verify-practical-v25`, `verify-ai-labs`, `verify-instructional-content`, `verify-learning-ui-state`, `verify-preview-components`, `verify-rewards` and `verify-themes` pass. Counts: 26 Python modules/83 stable items, 65 workshops, 19 note placements, five worked examples and zero published videos. |
| Python environments | `verify-drills`: 270 real Python cases plus 22 teaching examples; `verify-arena`: 70 real Pyodide public cases/eight challenges; `verify-ai-python`: nine real Pyodide cases pass. Worker limits, wrong/blank cases and boundaries are exercised; no physical-browser execution claim. |
| Progression / assessments / projects | `verify-platform` passes actual migrations, onboarding privacy preservation, path switching, gates, draft conflicts, repeat checkpoints, 25 module assessments, milestone/Arena APIs and 22 page renders. `verify-v26` passes nine lab/project save/check/submit/review/revise/accept workflows, immutable history and account isolation. |
| Owner / feedback | `verify-owner-preview` passes 83 Python items, 65 workshops, nine labs, ten introductions, forged/cross-path rejection and unchanged rows in 24 isolated tables. `verify-teaching-feedback` passes nine actual workshop routes, incorrect/missing-attempt no-write checks and safe feedback. |
| Policy / navigation | `verify-v27`, `verify-v28`, `verify-v30`, `verify-v32`, `verify-entry-navigation` and `verify-launch-sprint` pass. They cover disabled billing, context/privacy/usage foundations with mocked adapters, career privacy, routing and honest launch configuration. No real paid model/payment request was made. |

Build-dependent integration tests ran only after the final build. All integration databases were disposable. The tests do not contact production D1.

Focused lint passes for Nath AI, Web Playground, concept diagram, lab workspace and owner preview. Baseline/current rule counts were compared for all nine edited TSX files. Existing unchanged debt: Learn 4 errors/1 warning, shell 2 errors, workshop 1 error/2 warnings, Arena 1 error; other five files zero. Findings are existing native-link, module-variable, state-in-effect, unused-variable and hook-dependency rules. Repository-wide lint is not claimed clean. The build retains its >500 kB chunk and Vinext route-classification warnings; no dependency or unrelated routing rewrite was introduced.

## Recovery and source preservation

`docs/DATA-RECOVERY-READINESS.md` distinguishes verified source recovery from blocked production-data recovery, and specifies the operator's database identification, consistent backup, isolated provisioning/restore, masking, validation and audit evidence. Available database inspection does not provide that guarantee. `docs/OWNER-ACCEPTANCE-CHECKLIST.md` is the current testing/release checklist; its manual gates remain pending.

GitHub synchronization must add one child to the verified 44-commit checkpoint with an expected-head check and `force:false`, compare the full remote/local commit set and retain the old checkpoint. The final SHA and history count are reported after synchronization. No secrets, learner database records or local test state belong in the commit.

## Recommended priorities after this sprint

1. Provider-supported isolated staging with authorized learner A/B and owner identities; execute and record the real browser/device/accessibility checklist.
2. Supported production-data backup and isolated restore proof with the Sites operator.
3. Record/review the variables pilot's actual voice, demo and synchronized captions before the other two.
4. Repair observed learner findings and review support/legal/operational gates before deciding on a beta deployment. Keep paid AI/billing and future-path expansion separately scoped.

Sprint 3 stops after verified source synchronization. No Sprint 4 or deployment begins automatically.

Accessibility references used for the bounded repairs: [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [target-size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) and [target-size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Using these patterns and a component primitive does not certify the application.
