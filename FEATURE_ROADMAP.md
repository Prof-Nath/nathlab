# Feature roadmap

Document version: 1.6 · 16 October 2026 · THE BLUES

Production baseline: revision 38, commit `e4b21a81e8c5656b1300f19451790b6624a06e63`. Launch-sprint source changes are not deployed without owner approval. NathLab remains a replaceable codename; Nath AI keeps its name.

**Completed** means an implemented capability with the stated available checks, not complete product certification. **Partial** identifies real capability with gaps. **Blocked** needs access, approval or an operational dependency. **Planned** is not implemented. Counts do not establish teaching quality or curriculum completeness.

| Feature | Status | Actual implementation / remaining gap |
| --- | --- | --- |
| Explore / Focus / Primary Skill | Completed | Skill introductions, one primary selection, dashboard guidance; cross-track exploration preserves focus |
| Python | Completed core; Partial full mastery journey | Start Here + 25 core modules, 83 items, 270 drill cases, 8 Arena challenges/70 cases, module assessments and projects; full manual teaching-quality review remains |
| Cybersecurity | Partial | 16 defensive workshops and 3 fictional investigations; no VM cyber range |
| AI | Partial | 17 workshops, 85 checkpoints, 5 calculators, 9 Python cases, 6 prompt exercises; supplied outputs are not live models |
| Web Development | Partial | 16 workshops, 7 code challenges, real isolated HTML/CSS/JS preview, viewport controls; browser/device acceptance and depth review remain |
| UI/UX | Partial | 16 workshops/cases, component prototypes, contrast, critique, flows and testing plans; no full Figma editor or fabricated research |
| Data Analysis / Data Science / Cloud / SQL / GIS | Planned full paths | Introductions/sample discovery only. Do not advertise full authored courses |
| New skills | Planned | Expand after validating current learning quality and launch reliability |
| Structured learning progression | Completed | Lesson/practice/checkpoint gates, stable IDs and persisted drafts; actual signed-in production journey remains Blocked for acceptance |
| Videos | Partial framework; Planned production | Hosted/YouTube metadata validation aligned, caption filename fix, workshop placements and transcript readability; 0 published, 30 planned briefs; three original unrecorded pilot scripts; variables has eight original recording scenes, executable demo, measured-caption tooling and release instructions; no recording exists |
| Instructional diagrams | Partial | 25 supported teaching placements: five original diagrams plus 20 topic-specific SVG diagrams and explanations; learner/owner integration, phone-accessible scrollable SVGs and text alternatives; full coverage and real-device acceptance remain incomplete |
| Coding/playgrounds/labs | Partial | Real local Pyodide practice, sandboxed browser preview, deterministic defensive/AI/design labs; local Python is not a secure high-stakes assessment runner |
| Projects / evidence / review | Completed foundation | Private drafts, immutable submissions, review criteria, owner feedback and revision workflow; six additive guided project plans with milestones/hints/test packets; human review capacity must be planned |
| Private portfolio / career preparation | Partial | Reviewed-evidence summaries and manual LinkedIn-ready copies; edited descriptions session-only |
| Public portfolio publishing | Planned | Consent-based snapshots, selective fields, revocable links and private default still required |
| Certificates / verification | Planned | No issuing registry or public verification endpoint. Never label lesson visits as credentials |
| Nath AI | Partial; live provider Blocked | Context resources, teaching modes, hints, privacy, retention, limits and usage foundations; provider inactive, no live model claims; private-history retry and bounded requests preserve typed questions |
| XP / streaks / goals / motivation | Completed | Recorded meaningful activities, idempotent rewards, timezone-sensitive streaks, dismissible encouragement |
| Friendly reminders | Partial | On-site notices/updates exist; automated learning reminders and mobile push remain Planned |
| Leaderboard | Partial | Owner-only rankings, public disabled, minimum 500 reported; manual public-enable toggle/public route not implemented |
| Profile / avatars / themes | Completed foundation | Profile preferences and code-rendered character choices; original supplied avatar references Blocked because assets are missing |
| LinkedIn | Partial | Private canonical validated/editable/removable URL; privacy-safe manual accepted-project drafts, explicit repository inclusion and consented on-site preparation counts; no OAuth, API posting, LinkedIn views/referral attribution or credential synchronization |
| Newsletter | Partial | Consent/subscription records and owner counts; email delivery is not connected |
| Owner Preview | Completed bounded sprint; authenticated browser acceptance Blocked | Server-authorized inventory for five authored paths, ten introductions, nine labs, Python Arena, assessments/project briefs and honest media status; local-only hints and no learning-state writes in isolated tests |
| Owner analytics | Partial | Real recorded counts, consented activity, paths, projects, feedback, billing/tutor foundations; no invented revenue, retention or conversions |
| Sponsorships / partnerships | Partial | Enquiry information and private owner queue; no funded-cohort allocation, scholarship administration, donation processing or existing-partner claims |
| Free/Pro | Partial | Server entitlement rules, open-beta protection, administrative grants, subscription-state foundations; billing remains disabled |
| Focus Pro monthly subscription | Partial, owner-confirmed price; launch disabled | ₦2,250/month = 225,000 kobo, Recommended for deeper study, not on sale; 7-day trial draft configurable to 30, issuance disabled; annual/international prices unset; stored owner configuration not overwritten |
| Payments | Blocked | Disabled provider and checkout/webhooks; verification/HMAC/ledger primitives tested. Merchant eligibility, approved credentials, concrete adapter, sandbox acceptance, reconciliation/cancellation/refund testing and explicit live approval remain |
| Public contact identity | Completed source; not deployed | General `thebluesinternational@gmail.com`, support `thebluessupport@gmail.com`, centralized reusable contact links; no mail delivery service activated |
| Owner authorization | Preserved | Private `ajibolaseyi.62@gmail.com` remains server owner policy; public contact changes must never broaden authorization |
| Multilingual interface / Yoruba | Planned | No reviewed whole-interface translations, locale routing or complete multilingual curriculum; use message catalogues and human review before paid translation |
| Future mobile apps | Planned clients | Existing versioned backend/account data can be reused; no native Android/iOS app delivered |
| Opportunity Checker | Partial | Optional configured data-free referral and preparation guidance; no account matching, shared login, private-data transfer or outcome guarantee |
| Registration / onboarding | Partial verified; acceptance Blocked | Revision 38 buttons and OAuth entry visually checked; isolated routing/profile tests pass. Real sign-up, consent, return callback, save/focus/resume on authorized accounts still needed |
| Mobile/accessibility | Partial | Responsive code, shared modal Python menu, skip targets/single main landmarks, coarse-pointer button sizing, phone code-input safeguards and labelled diagram scrollers; physical-device, full keyboard/screen-reader and low-bandwidth acceptance remain |
| Legal / privacy / data rights | Partial | Accurate beta data notice, contact fallback, private evidence disclosures; final Terms, retention policy, verified export/deletion process, jurisdiction/eligibility review remain |
| Backups / recovery | Partial source; data recovery Blocked | Persistent Sites Git source and validated code export. No verified production D1 export or restore; source is not learner-data backup |
| Monitoring / operations | Partial | Application error handling and owner overview; complete alerting, incident procedure and recovery drills not verified |
| Branding | Completed configurable foundation | Temporary platform branding and THE BLUES attribution; final name/logo approval, domain/trademark checks Planned; Nath AI unchanged |

## Launch blockers in dependency order

1. **Preserved source prerequisite.** GitHub `main` was verified at the 44-commit Sprint 2 checkpoint. Continue additive commits with expected-head checks; compare complete ancestry after each synchronization. Source preservation does not complete learner-data recovery.
2. **P0: authenticated acceptance.** Authorized fresh/returning learner and owner accounts; sign-up/login, profile/name, focus, first practice, checkpoint, XP, save/reload/logout/login, two-account isolation, project review and revision.
3. **P0: learner-data recovery.** Provider-supported restorable production backup and isolated restore proof before risky data changes. Do not substitute a source archive.
4. **P0: security/assessment integrity.** Authorization, direct API bypass, untrusted code/preview boundaries, private evidence and answer separation; do not use the browser Python worker for high-stakes credentials.
5. **P1: real teaching and device checks.** Review foundational explanations/tasks in all five tracks, unresolved learner drill/checkpoint reports, phone navigation, keyboard, errors and slow connection behavior.
6. **P1: support/legal operations.** Test owner enquiry handling, privacy-request process, support inbox access, final legal review and honest service disclosures. No fabricated delivery guarantees.
7. **P1: instructional media.** Expand difficult-topic diagrams and review scripts/captions/transcripts. Video production must not block a useful text/practice beta; unpublished briefs remain unavailable.
8. **P2: controlled monetization.** Validate Free value, proposed price and operational review capacity; test provider sandbox and lifecycle before separately approving any live charges.

## Deferred versions

- Next acceptance milestone: authorized real learner/owner journeys and verified recovery, then a narrow public-beta decision.
- Curriculum/visual increments: topic-specific diagrams, reviewed videos and deeper authored lessons while retaining IDs.
- Portfolio/credentials: selective public snapshots and legitimate review/issuance rules.
- Nath AI: explicit provider/privacy/cost approval, secure configuration and live acceptance.
- Multilingual: locale/message architecture, glossary and human-reviewed Yoruba; no blanket auto-translation claim.
- Mobile: shared API contracts and separate client development after web acceptance.
- Opportunity connection: explicit account consent, scoped data selection, revocation and no email matching.
- Sponsorship: consented funded-cohort allocation, auditable access grants and real partnership operations.

Update this file in the same commit as future implementation changes. Preserve status history through Git; do not silently relabel planned work as completed.

## Sprint 1 checkpoint · source only

See `docs/SPRINT-1-LEARNER-EXPERIENCE.md` for the audit, fixes and evidence. Production remains revision 38. Source synchronization is not deployment. All existing future requirements above are preserved; no planned feature became complete solely through navigation improvements. The five previously reported invisible features were not individually named in the documents or recoverable conversation context, so their exact acceptance list remains unresolved.

## Sprint 2 checkpoint · source only

See `docs/SPRINT-2-LEARNING-QUALITY.md` for the 14 reviewed targets, exact learner locations, teaching/practice fixes, three unrecorded pilot packages and manual acceptance checklist. All previous roadmap requirements are retained. Production remains revision 38. Lesson IDs, task cases and assessment banks are preserved. Visual coverage and pilot scripts do not establish complete curricula, published videos or launch readiness.

## Sprint 3 checkpoint · source only

See `docs/SPRINT-3-ACCEPTANCE-READINESS.md` for source-confirmed usability repairs, isolated test evidence and capability limits. `docs/OWNER-ACCEPTANCE-CHECKLIST.md` records pending authenticated/browser/device gates; `docs/DATA-RECOVERY-READINESS.md` identifies the exact backup/isolated-restore operator assistance required. The first recording kit is complete as artwork/instructions, not as a recorded video. No new course, provider, billing activation, production data change or deployment is included. All future requirements above remain tracked.

## Sprint 4 gates · no runtime change

`docs/SPRINT-4-READINESS-GATES.md` records fresh capability/live-metadata verification: **0 PASS, 1 FAIL, 6 BLOCKED** across the seven mandatory public-beta gates. Legal/operational readiness is unmet; real authenticated/device acceptance, security/privacy acceptance, production backup/isolated restore and deployment/rollback evidence remain blocked. Database overview confirms `DB` and 24 table names only. Provider-documented recovery features do not grant Sites administrative access. Use `docs/SITES-OPERATOR-HANDOFF.md` for the concrete owner/operator actions. No application defect was newly reproduced; no runtime change, regression-suite rerun, recording, paid activation or deployment is claimed. Production remains revision 38; all future requirements above are preserved.

## TinyFish acceptance preparation · 15 October 2026

TinyFish is connected, but paid automation remains unauthorized. Complete accessible owner/editor Site inventory found no identified NathLab staging target; production remains public revision 38. See `docs/TINYFISH-ACCEPTANCE-PREPARATION.md` for separate-storage/access requirements, three proposed smoke-test runs, authentication stop conditions and the unenforced dollar-cap limitation. No readiness gate changes to PASS, runtime changes, real-user test results or video publication are implied.

## Monthly subscription and cross-product preparation · 15 October 2026

Owner confirmed ₦2,250 per month, permanent Free and a proposed 7-day trial configurable to 30. `docs/MONTHLY-SUBSCRIPTION-REVIEW.md` separates CONFIGURED / TESTED / LIVE and records the invalid-expiry defect, test-only one-use ledger and outstanding merchant/staging gates. No checkout, live trial or renewal is enabled. `docs/BLUES-FEATURE-REGISTER.md` preserves both products' inventories, and `docs/BLUES-INTEGRATION-CONTRACT.md` documents the disabled consent prototype. Certificate issuance, actual linking, authenticated service transport and real Passport imports remain unavailable. Production stays revision 38.

## Learning quality implementation · 15 October 2026

Six additional learner-integrated diagrams cover dictionary validation, test design, database transactions, layered network/application controls, cloud responsibility and retrieval evidence. Six existing Python/cybersecurity projects now include progressive milestones, hints and explicit expected/actual evidence guidance. A code-download defect no longer clears unsaved account-draft protection; three drill/project hint mismatches and a Python-only project lock message are corrected. Nath AI gains local error-reading prompts and project milestone hints; the external provider stays disabled. See `docs/LEARNING-QUALITY-PROJECTS-SPRINT.md` for exact locations, tests and preview instructions. Existing curriculum IDs, grading, progress, Free/Pro foundation, consent prototype and planned roadmap requirements are preserved. Source synchronization and a saved development version do not deploy production revision 38.

## Safe acceptance preparation · 16 October 2026

No identified hosted staging/preview is available. `docs/WINDOWS-LOCAL-ACCEPTANCE.md` and four `preview:*` scripts prepare loopback-only owner/A/B fixture sessions and separate local D1 storage, plus verified local SQL export/isolated restore. Production backup and genuine browser/device acceptance remain blocked; local fixtures do not mark them complete. Unapproved legal drafts are in `docs/legal/INVITED-BETA-REVIEW-PACKET.md`. `docs/SAFE-ACCEPTANCE-READINESS.md` records NO-GO for hosted invited beta and exact owner/operator actions. Production stays revision 38; all prior features, permanent Free, owner-confirmed proposed monthly plan and disabled paid/integration boundaries are retained.

## LinkedIn sharing increment · 16 October 2026

`docs/LINKEDIN-SHARING-SPRINT.md` records optional URL validation/removal, private-default sharing text, retained custom drafts, exact clipboard fallback and explicit repository selection. Owner counts describe consented on-site navigation only. Public portfolio snapshots, legitimate issued-credential sharing, OAuth, API posting and external referral attribution remain planned/blocked; no account is connected by URL or email matching. All existing pathways, billing safeguards, Nath AI, Opportunity Checker consent foundation and beta-readiness blockers remain intact. Production remains revision 38.

## Multi-skill curriculum increment · 16 October 2026

Development-only branch `work/multi-skill-curriculum` strengthens the four confirmed non-Python active paths: 65 targeted transfer challenges, 130 formative cases, observable criteria appended to existing project rubrics, 12 staged project guides, three local synthetic Cybersecurity exercises and four staged roadmaps with private checkpoint/capstone evidence summaries. Tutor context includes module-specific pitfalls and new project milestone hints. Python's 26 modules/83 lessons, the original 285 non-Python graded questions, IDs, learner gates and billing remain unchanged. No certificate issuance, public portfolio, external AI provider or live network lab is claimed. See `docs/curriculum/MULTI-SKILL-STRENGTHENING.md` for coverage, checks and unverified device acceptance. Production revision 38 is not deployed or modified by this work.
