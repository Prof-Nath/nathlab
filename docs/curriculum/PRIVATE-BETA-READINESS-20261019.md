# Private learner beta candidate

19 October 2026 · THE BLUES

Verified PR #1 `6b3a869201b55285958bcc20534e1d1be5f9eb70` and PR #2 `399b4ca8957fff3639db986f3fad4ed89d21c8a1` remain open drafts. Work branch: `work/private-beta-readiness-20261019`, stacked on PR #2 without merging either protected PR. After workspace maintenance, the restored local baseline tree exactly matched PR #2 tree `bf1c3547ed11239a56b3f95aedc69f2eb2a23731`.

## Implemented

- Certificate registry: private requests, server-derived eligibility, owner-only revision-safe issuance, unique verification reference, dynamic evidence verification, separate learner sharing consent, withdrawal and terminal revocation. No accreditation/identity/employment claim.
- Python eligibility requires all 83 revalidated checkpoint masks/drill records, all 25 assessments and reviewed projects for all 26 modules. Legacy timestamps alone do not qualify. Non-Python paths require all 16/17 checkpoints and their two existing capstones. Client practice reports are not independent execution evidence; human artifact review and owner issuance remain essential.
- Stored proofs bind original completion timestamps and accepted submission IDs. Later scratch edits do not certify new work or silently replace prior evidence. Removed/invalidated required records/reviews invalidate verification.
- Portfolio publication is a separate learner-written snapshot. Only title, summary, contribution, reviewed path/date and explicitly chosen safe HTTPS repository are shared. No code, README, tests, reflection, owner feedback, email or internal source identifier leaks into the projection. Private form fields are not prefilled. Consent renews after edits; transport retries retain an idempotency reference.
- Shared-copy removal clears text, disables links and keeps a minimal replay-prevention tombstone. Draft deletion checks ownership/revision and preserves immutable submissions, reviews, progress and XP. Full account export/deletion remains manual.
- Portfolio accepted cards/counts validate saved rubric evidence instead of trusting status alone. Workshop Reset confirms before replacing changed work. Mobile skill filter is full-width; new pages retain themed panels, semantic headings, native labels, status/error announcements and wrapping layouts.
- Existing curriculum, 65 workshops (Cyber16/AI17/Web16/Design16), Python26 modules/83 lessons, learning IDs, XP/streaks, Daily Motivation, animations, themes, Explore/Focus, LinkedIn URL validation/preparation and contextual hint-first tutor are preserved. No new lessons, provider or payment dependency. Yoruba/multilingual support remains future roadmap work, without premature translation changes.

## Access and migration

Only the separate owner-private staging Site `appgprj_6ad5e0b84d788191a766219cf25f0b98` is a deployment target. Staging URL: https://nathlab-private-staging.prof-nath.chatgpt.site/acceptance . Sharing links follow approved Site access; no world-public directory or registration is opened. No hosted fake completions, learner reviews or credentials are seeded.

The new 0012 migration creates only two tables/indexes; no existing table alteration, deletion or backfill. Production Site/revision38, main, PRs #1/#2, Blue Studio, Opportunity Checker and disabled cross-product linking are untouched.

## Acceptance limits and decision

See BEGINNER-BETA-PROTOCOL.md for four projects, J1–J12 pass/fail checks and feedback collection. Automated results and deployment receipt are appended after validation. No graphical browser/screen-reader, native hosted sign-in, physical Windows/Android or actual beginner observations are claimed. Python browser runtime startup needs actual device acceptance.

Owner-testing candidate only. NO-GO for inviting real learners until sign-in/device/accessibility, privacy/legal/manual data operations and the four first-project smoke sessions pass. Public launch, payments and paid AI remain separate decisions. Revoked certificates have no automatic reissue; external ML execution, real network labs, backend hosting exercises and participant research remain broader curriculum gaps.

## Final automated validation

TypeScript, framework build and all 24 automated suites passed after restoration. `PRIVATE-BETA-TEST-RESULTS.json` contains the per-suite exit codes and durations. No unresolved automated failure remains. The multi-skill integration suite rendered all 65 workshops and checked the 285 preserved answer keys, gate order, wrong-answer no-write behavior, conflicts/retries and eight capstone review lifecycles. Three new suites cover evidence/privacy/issuance, four complete synthetic first-project journeys and consent/interruption component events. LinkedIn validation and the existing Python, billing, tutor, rewards and page-structure suites passed.

No graphical browser infrastructure was available; no substitute browser or preview server was installed. Actual hosted authentication, physical devices, screen readers, contrast/rendered layout and observed beginner success remain pending. The signed-out/same-identity API sequence is not represented as native sign-out/sign-in.

## Private staging receipt

Staging revision 2 deployed successfully on 19 October 2026 at https://nathlab-private-staging.prof-nath.chatgpt.site . Owner guide: https://nathlab-private-staging.prof-nath.chatgpt.site/acceptance . Sharing/certificate controls: https://nathlab-private-staging.prof-nath.chatgpt.site/evidence .

Exact pushed Sites source: `c81ad57093e4138be20a0ad43a149bf1e6b9d6d4`; archive was built from that source. Saved version: `appgprj_6ad5e0b84d788191a766219cf25f0b98~appgver_ac18d1763d688191a521ca921f05ecff`; deployment: `appgdep_6ad62a56539c8191a8109545b3e389d0`. Access rechecked as custom, one allowed owner and no groups. Production remains untouched; its latest saved version still reports 41, which is distinct from the protected owner-reported live revision38.

Read-only hosted service checks returned 200 for /welcome and /evidence with the staging notice, 401 for unauthenticated evidence management, 404 for missing certificate/project verification references and 307 to native ChatGPT sign-in for /acceptance. These checks exercised the new database-backed verification routes without creating records. Service access supplies no visitor identity; it does not establish native owner sign-in or real learner acceptance. No errors appeared in the inspected recent Worker error log window.

This receipt is a post-deployment documentation checkpoint. GitHub source has identical application files plus this receipt. Do not merge the staging manifest into production. Candidate is GO for owner acceptance only and NO-GO for learner invitations pending the admission gates above.
