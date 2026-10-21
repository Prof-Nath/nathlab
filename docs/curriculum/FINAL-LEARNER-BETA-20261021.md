# Final learner beta sprint — owner handoff

21 October 2026. GO for owner testing; NO-GO for invited beta until the admission gates below pass. Production revision 38, existing draft PRs and earned learner records were not changed. NathLab is temporary branding; Nath AI remains the tutor.

## Source and access

Branch: `work/final-learner-beta-20261020`, stacked on the unmerged Hello repair `work/python-starter-answer-leak-20261020` (GitHub `228814810abe6187a4d5e0dfb9b3a67d7cac1051`, native source `6316ed9f8f18e1ac5d4d21ae6b0b2aad26aa9557`). Recovery implementation checkpoint: GitHub `7e5222fe1ecdf5076e497de9845a537d362bf7bc`. The final PR/deployment receipt records the final heads without a self-referential commit hash in this file.

Only the existing owner-private staging project `appgprj_6ad5e0b84d788191a766219cf25f0b98` is authorized for deployment. Owner entry: https://nathlab-private-staging.prof-nath.chatgpt.site/acceptance . No invites, group grants, public registration, production deployment, PR merges, payments or live paid AI were activated.

## Hello and curriculum integrity

Exact exercise: Python Start Here / Hello, stable lesson `python-start-hello`; assessed starter in `public/drills/start-here.json` is `print("")`. No opening effect inserts the missing answer. Incorrect and empty output fail; `print("Hello")` passes. Run is independent of Check. Reset restores the incomplete starter. Existing earned progress is preserved: a prior pass can remain labelled Previously passed when practising again; current output still receives its own check result.

The real Python regression executed 270 cases and rejected all 83 untouched assessed starters. Twenty-two intentional worked examples remain intact. No additional passing assessed beginner starter was found. Module and workshop audits retained 83 lessons, 26 modules, 65 workshops and 285 stable checkpoint keys across Python, AI, Cybersecurity, Web Development and UI/UX. No curriculum expansion or bulk reset was made.

## Repairs and safeguards

- Server error handling now logs fixed error categories instead of private error messages.
- Atomic persistent per-subject/resource write limits cover learning, workshop and assessment writes. Denial does not award XP, completion or change drafts. Existing Nath AI limits remain active, with hint-first local guidance and honest unavailable-provider behavior.
- Profile now offers an explicit authenticated same-origin private learner-data copy. Caller IDs cannot select another account. Support messages join through owned tickets; peer data, owner configuration/audit and operational counters are excluded. Five copies per fifteen minutes, 2,000 rows/table and approximately 4 MB caps fail wholly when exceeded. This is not a consistent database backup or a statutory completeness guarantee.
- Append-only migration `0013_final_beta_limits.sql` creates only request_limits and its index. No learner data is reset or rewritten.
- LinkedIn remains optional; learner-controlled portfolio sharing and referral labels are preserved. Automatic cross-product sharing stays disabled. Certificates make no external accreditation promise.

## Validation evidence

TypeScript and production build passed. All 35 suites passed; exact outputs/timings are in `FINAL-BETA-TEST-RESULTS-20261021.json`. Tests cover real Python execution, starter rejection, incorrect/correct checks, reward idempotency, progression, prerequisites, assessments/certificates, project submission, account ownership, feedback, privacy/consent, tutor limits, workshop routes, accessibility structure and responsive content contracts. Four synthetic beginner project journeys passed. These are automated fixtures, not owner-device acceptance.

New security tests use the actual built Worker and all migrations with synthetic A/B identities and an isolated D1 database. They demonstrate 401/403 boundaries, subject-bound exports, support joins, no peer leakage, forged-ID rejection, download caps/oversize refusal, atomic concurrent write limiting, no reward/progress change on refusal, cooldown recovery and learner denial of owner controls. They do not prove the hosted authentication provider boundary.

Actual graphical local browser QA ran the Hello drill using Pyodide: untouched starter failed with useful empty-output feedback; Helo failed with spelling/case/space guidance; Hello passed; Reset confirmed before restoring print-empty; Run printed Welcome without an assessment claim; Hint 1 said to retain lowercase print and brackets. Anonymous preview explicitly did not save account progress. Profile displayed the data controls and a signed-out download attempt showed a sign-in message. Browser QA was local anonymous preview, not native hosted authentication, physical mobile or a complete signed-in journey. Retaining a historical pass after Reset is intentional preservation, not a new completion award.

## Recovery evidence and blocker

Git history is preserved on both GitHub and the staging native repository; local git fsck passed. Source preservation does not back up hosted learner data.

Local synthetic backup/restore used all 27 application tables plus the migration ledger and a new isolated target. Saved Unicode profile/project draft, Hello code/revision/reasoning/drill/completion, learning state, XP reward, completed assessment attempts/draft/revision and immutable submission/review history survived exact schema/data/index comparison. Foreign keys and uniqueness passed; checksum tampering was rejected; source database was unchanged. Backup fixture: 12,013 bytes; SHA-256 `11749b72a6d675d3fd367bfdcb8541bf9553927358a0ba68f3bdfb6e3b52ac09`; snapshot hash `0dd0ab79a68561dedceca17e9f26af93fdff7a82f61b8787dd9a0390873130f4`.

Actual hosted backup/restore is BLOCKED: exposed Sites operations provide overview/bounded inspection, not consistent snapshot/export/import or provider recovery administration. Database recovery authority, retention window and isolated restore remain unverified. No private learner rows were copied into tests. Obtain the supported provider/owner recovery process and demonstrate restore into an approved isolated hosted target before invitations.

## Admission gates and owner decisions

1. On owner devices, complete native sign-in, choose a skill, read, type code, Run, Check, save, leave/return and complete a project. Check narrow mobile layouts, keyboard/screen-reader use, course media, workshop navigation, hints/tutor, assessment and certificate views.
2. After explicit approval of named test accounts, verify native allowlisted A/B isolation and an unauthorized account denial. Check saved code, progress/XP, projects, private portfolio, voluntary sharing and revocation. Do not open public access to run this test.
3. Establish hosted backup/recovery and a staffed, authorized subject export/deletion process; rehearse with synthetic accounts. Automatic account deletion is unavailable.
4. Owner review and approval of draft privacy/terms/certificate language, retention, learner age/eligibility, support ownership and response process are outstanding. Drafts in `docs/legal/INVITED-BETA-REVIEW-PACKET.md` and `FINAL-BETA-DATA-OPERATIONS.md` are not published policies or legal approval. Confirm accurate Free/Pro availability without activating billing.
5. Owner separately approves invitation scope after these gates pass. A staging link alone does not grant admission.

## Rollback

Keep the same private audience. Use native Sites version history to redeploy the last verified owner-private staging revision 4, source `6316ed9f8f18e1ac5d4d21ae6b0b2aad26aa9557` (GitHub equivalent `228814810abe6187a4d5e0dfb9b3a67d7cac1051`). Leave additive migration 0013 in place; old code ignores it. Never edit applied migration history, drop learner tables or overwrite production to test recovery. A code rollback does not undo learner-data writes or substitute for a hosted backup.
