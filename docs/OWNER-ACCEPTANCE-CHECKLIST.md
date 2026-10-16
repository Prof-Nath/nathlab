# Owner acceptance and launch gates

Updated 16 October 2026; Sprint 4 capability review retains the Sprint 3 journey steps. Production stays revision 38. The source has improvements not deployed there. **Every manual item below is pending**, unless a tester records a date, source commit, environment, device/browser, steps, actual result and evidence. Automated checks are listed in the sprint report and do not complete these manual gates.

For local preparation without publishing, use `WINDOWS-LOCAL-ACCEPTANCE.md`. The new middleware/CLI and isolated Worker checks are automated fixture evidence only. All human browser/device items below remain pending. `SAFE-ACCEPTANCE-READINESS.md` records the current NO-GO decision.

## Prepare an isolated session

- [ ] Ask the Sites operator for a separate test deployment **and a separate D1 database**, using the exact source commit. Confirm the binding cannot reach production, URL/audience are correct, outbound paid providers and billing are disabled, and debug identity headers cannot be supplied by an untrusted visitor.
- [ ] Use two owner-authorized disposable learner identities (A and B) and an authorized owner identity. Use no real learner data. Prefer isolated, signed-in browser profiles; do not share passwords or tokens in chat. Sites ChatGPT sign-in is the existing registration mechanism; there is no separate password-registration form.
- [ ] Save a before-test snapshot of the isolated database and establish cleanup with the operator. Do not create fictional production users. Existing automated fixtures do not create real ChatGPT accounts or test OAuth.

## Journey with learner A

- [ ] From signed out, choose Get started → ChatGPT sign-in → return to onboarding. Try cancel, expired session and return visit. Verify the real dispatch callback and no open redirect. Save a nickname; reload and verify it persists without changing privacy settings.
- [ ] Explore the ten catalogue introductions. Select Python as Primary Skill; inspect focus/dashboard/next action. Explore another path and confirm it does not silently change Primary Skill. Choose another authored primary skill through the normal control to test that journey separately.
- [ ] Open Start Here; use Learn → Practice → Checkpoint and the lesson menu. Locked lessons must remain locked. Reopen a stable lesson URL and verify the correct lesson and saved position. A sample must say preview and must not pretend to be a full course.
- [ ] Run code, interrupt a bounded test, reset/cancel reset, reveal hints, insert spaces, download and save a draft. Run once with a wrong answer, inspect expected/actual feedback, repair it and use Check drill. Verify no award from simply running/resetting/viewing.
- [ ] Complete reasoning plus drill plus checkpoint through actual controls. Verify progress/XP once, repeat completion to confirm no duplicate award, reload and sign out/in to resume. Check current/longest streak behavior in the chosen timezone; do not change device clocks or real learner rows to manufacture evidence.
- [ ] Complete a representative module assessment and Arena challenge after prerequisites. Confirm locked/invalid attempts fail, retry works, saved drafts survive reload, and local Python cases are not described as secure credential assessment.
- [ ] For each authored non-Python path, inspect a first workshop and a workshop with a Sprint 2 diagram. Follow guided practice → workspace → concept checkpoint → separate project evidence. Try wrong/missing answers and an unconfirmed practice checkbox; inspect helpful feedback, save, correct and retry.
- [ ] Cybersecurity: inspect fictional records and authorized scope; save/check the stated lab artifact. AI: recompute one calculator and test a supplied-example prompt exercise; no live-model claim. Web: edit HTML/CSS/JS, Run/Stop, inspect logs, try each viewport and use keyboard inside preview; external requests/storage stay blocked. UI/UX: edit evidence/prototype, inspect validation/contrast and state limits; do not claim participant research occurred.
- [ ] Save a project, submit an immutable version, receive owner changes requested, revise and resubmit, then accept via the legitimate owner workflow. Verify review history and private portfolio eligibility. Refresh during save/network loss; preserve work, expose recoverable errors and reject stale revisions.

## Learner B, owner and Nath AI

- [ ] Sign in as B in another profile. A's drafts, code, feedback, projects, tutor questions and private portfolio must never appear. Try changing user IDs/query parameters and requesting private object IDs. Anonymous/B owner pages and APIs must reject access.
- [ ] As owner, inspect all five authored paths, introductions/samples, labs, Arena, assessments and media. Run/check/reset and progressive local hints in Preview. Compare isolated before/after data: no XP, progress, streak, assessment, certificate, project, tutor usage or saved conversation changes. Learner Mode explicitly leaves read-only preview and keeps normal gates.
- [ ] Open Nath AI with the current lesson/draft. Verify Coach/hint starts first, history retry retains typed work after simulated network loss, and sharing attempt/feedback requires an explicit checkbox. Without sharing, neither appears in the request. Live AI is inactive; no provider is contacted. Test conversation privacy/deletion on disposable data.

## Android, keyboard and bandwidth

- [ ] Inspect Android Chrome at 360px and 320px where supported, tablet and desktop, portrait/landscape, 200% zoom and increased font size. Keep controls readable and avoid page-wide horizontal overflow; code/diagrams/preview can scroll within their own labelled areas.
- [ ] In Python, closed mobile menu controls must be absent from the focus route. Open Lessons; focus stays inside, Escape dismisses, focus returns to Lessons, backdrop closes, and lesson selection respects dirty/save restrictions. Resize to desktop and verify no stuck modal. The desktop module sidebar remains available.
- [ ] Begin at the top and press Tab: Skip to learning content must appear and reach the main content. Test all navigation, forms, radio groups, hints, dialogs and scrollers by keyboard. Inspect focus visibility and order; use TalkBack on Android and a desktop screen reader for headings, landmarks, labels and errors. Do not mark these complete from rendered HTML alone.
- [ ] Inspect all four themes for body/error/control/focus contrast and diagram labels. Check coarse-pointer target spacing, touch keyboard behavior in both code editors, and successful/incorrect feedback announcements.
- [ ] Throttle the network and test loss/reconnect. Text and transcripts should remain useful before heavy Python/video downloads; the Python runtime is about 14 MB on first run. No new offline/course-cache capability is claimed. Test Stop/retry without losing code, and verify account/session errors are recoverable.

## Recording and release decision

- [ ] Complete the variables pilot using `docs/video-pilot/variables-kit/RECORDING.md`; record real narration and execution, synchronize captions and approve accuracy, audio, phone readability and rights. Then decide whether to record the other two. Currently 0/3 recorded and 0 published videos.
- [ ] Obtain a supported production-data backup and successful isolated restore proof using `docs/DATA-RECOVERY-READINESS.md`. A Git bundle is code history, not learner-data backup.
- [ ] Record unresolved defects and owner acceptance before any public-beta decision. Review privacy/data requests, support inbox ownership, legal terms, monitoring and review capacity. Keep payments/live AI/public leaderboard/credentials and planned future paths accurately labelled.
- [ ] Deployment remains a separate explicit owner decision, identifying the exact tested commit and recovery plan. Passing these checks or pushing GitHub does not authorize deployment. Stop after Sprint 3.

Sprint 4 outcome: **0 mandatory gates passed, 1 failed, 6 blocked**. No manual item above was completed in that review. See `docs/SPRINT-4-READINESS-GATES.md` for precise evidence and `docs/SITES-OPERATOR-HANDOFF.md` for the access/setup request. A connected GitHub/Sites owner session or service credential is not an authenticated learner-browser session.
