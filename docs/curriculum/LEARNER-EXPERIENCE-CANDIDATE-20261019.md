# NathLab learner experience candidate — 19 October 2026

Baseline: GitHub PR #3, `a007698a920c2496de894699c0135ca79514779d`. The recovered Sites checkout has the exact same source tree, `f1f6ddeb17eb6ea7d5607ab4803c8e2e84433c3e`. Existing draft PRs #1–#3 are unchanged. Dedicated branch: `work/learner-experience-candidate-20261019`.

## Implemented repairs

- Fixed the confirmed mobile defect in `InstructionalVisual`: the actual SVG is no longer hidden below the tablet breakpoint. It remains horizontally scrollable and keyboard focusable; accessible titles, descriptions and the mobile numbered text alternative remain available.
- Added five original, self-contained SVG course illustrations for Python, Cybersecurity, AI, Web Development and UI/UX. Same-origin files require no image service, remote font, feature flag or paid API. Explicit intrinsic dimensions reserve layout space; informative alt text remains available if loading fails.
- Integrated artwork into the landing skill cards, catalogue, skill introductions, focused dashboard and four workshop roadmaps. Unknown/introduction-only skills keep their existing presentation.
- Preserved the original welcome mascot and actual Python lesson screenshot. No existing approved image was replaced. Updated the owner guide with illustration and local-runtime acceptance steps.

## Preserved feature inventory

| Area | Candidate status |
| --- | --- |
| Python | Curriculum, progress identifiers and runtime unchanged; real Pyodide execution checked locally |
| Cybersecurity / AI / Web / UI/UX | All 65 workshops and 285 checkpoint answer keys retained; four synthetic first-project journeys pass |
| Web practice | Existing editable preview, responsive controls and challenges retained |
| Nath AI | Contextual, hint-first curriculum guidance; no paid live model enabled |
| Progress / engagement | Explore/Focus, primary skill, saved drafts, gates, XP retry protection, streaks and Daily Motivation retained |
| Certificates | Evidence-based eligibility, owner-only issuance, verification reference, learner sharing/withdrawal and revocation preserved and regression checked; no accreditation claim |
| Portfolio | Private defaults, reviewed evidence, consented snapshots, optional repository/LinkedIn sharing and removal retained and regression checked |
| Privacy | Synthetic local identities only; ownership, isolation, interruption and deletion regression coverage retained; no hosted fake learners or learner publications created |
| Production / access | Only the existing owner-private staging candidate may be updated; no production, payments, registration or access expansion |

## Verification and limits

TypeScript and the framework build pass. `LEARNER-EXPERIENCE-TEST-RESULTS.json` records the final suite results. The real worker/Pyodide suite executes 270 Python cases plus 22 teaching examples and checks wrong/blank solutions, type and boundary mistakes, input, syntax/runtime errors, output limits and infinite-loop termination. This adapts worker transport to Node; it does not prove browser asset delivery, Web Worker startup or Android performance.

The asset suite checks actual catalogue and five introduction route renders, descriptive alt text, SVG dependency safety, exact assets in `dist/client`, and mobile-visible diagram markup. All five SVGs also rendered successfully in a local SVG rasterizer and were visually inspected. This is asset inspection, not browser layout acceptance. Existing theme contrast checks pass; full rendered UI contrast, keyboard navigation, screen-reader behavior and physical devices remain unverified. Browser preview was skipped because the required control-browser capability is unavailable.

The production build retains an existing client chunk-size advisory. No dependency or curriculum expansion was introduced.

## Owner acceptance

Use https://nathlab-private-staging.prof-nath.chatgpt.site/acceptance with the owner ChatGPT account on Windows and Android.

1. Inspect all five course images in Explore, introductions, dashboard and roadmaps. Confirm actual artwork; scroll introductory diagrams on a narrow screen.
2. Run a Python drill, provoke an error, stop an infinite loop and run again. Test Run/Reset/Hint/Ask Nath AI and Web responsive preview.
3. Save and refresh; sign out/in and return to exact saved work. Retry a completed checkpoint and confirm no duplicate XP. Unsaved edits are not account records.
4. Follow `BEGINNER-BETA-PROTOCOL.md`: risk register (Cybersecurity), decision brief (AI), semantic event page (Web), design brief (UI/UX). Record each learner's time, hints, errors, saved version and pass/fail result in private feedback.
5. Review synthetic project evidence and test explicit sharing/removal. Check incomplete-path certificate refusal, owner review, verification and withdrawal/revocation with disposable test evidence.
6. Use keyboard-only navigation, screen reader, 200% zoom and Android portrait/landscape with the keyboard open. Record device/browser and exact expected/actual results.

## Admission decision

GO for owner acceptance only. NO-GO for learner invitations until real owner/learner sign-in, Windows/Android runtime/layout/accessibility acceptance, observed beginner project sessions and privacy/legal/manual account-data procedures pass. A successful automated identity fixture is not real authentication acceptance. Access remains owner-only; inviting learners requires a separate explicit owner decision.

Future multilingual support, including Yoruba, remains in the roadmap. Broader live security labs, external ML execution, participant research and backend hosting projects remain separately scoped curriculum gaps.

## Private staging receipt

Revision 3 deployed successfully at the existing private address. Deployed Sites source: `395a54e31ff90d035b1164348f576741d31b64fa`. GitHub application commit: `c79741e4125bc51635c6c3205dce22c0f5fe2935`. Both identify source tree `271801a7ed4603792d5a5736bf5ad2023199f096`; this receipt is a later documentation-only checkpoint. Draft PR #4 is stacked on unchanged PR #3.

All 13 hosted image/runtime/worker files returned HTTP 200, the expected MIME types and byte-for-byte matches with local tested files. Catalogue and five introduction pages returned 200 with actual image elements. Anonymous evidence management returned 401 and the owner guide redirected to native sign-in. Access remains one owner, no groups and no external visitors. `LEARNER-EXPERIENCE-HOSTED.json` records these read-only service checks.

The deployment crawler logged two 404 responses on the platform-owned native sign-in path. This does not prove the real owner flow fails, but it reinforces the outstanding real sign-in acceptance gate. The application uses the documented Sites auth helper; Sites owns this route, and no replacement auth route was added. If reproduced by the owner, it requires platform authentication repair before invitations. No learner credentials or signed-in browser session were exercised.
