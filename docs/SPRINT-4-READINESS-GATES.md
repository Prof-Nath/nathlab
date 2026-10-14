# Sprint 4: real-user acceptance and data recovery gates

14 October 2026 · THE BLUES. Starting GitHub/source checkpoint: `96537285c074f39b34dc8284349eb1905dcb3300`, 45 commits. Final documentation commit and verified history count are reported after synchronization. **Public-beta readiness is not established.** Production remains revision 38 / `e4b21a81e8c5656b1300f19451790b6624a06e63`.

## Work actually performed in this sprint

- Verified a clean checkout, exact GitHub main SHA/tree and all 45 remote/local commit IDs.
- Re-read the Sprint 3 evidence, recovery/owner acceptance documents, variables recording kit, actual privacy page, billing disclosure and available licensing files.
- Rechecked Sites owner metadata, saved revision 38 and its existing successful deployment. No deployment/version save was requested.
- Successfully used the native live-database overview: exact binding `DB`, 24 application table names, no omitted identifiers. This was metadata inspection only; no learner rows, counts, code submissions, tutor text, secrets or database exports were collected. Schema-name visibility does not grant export, import, Time Travel or staging administration.
- Rechecked connected tool capabilities and plugin discovery. No supported control-browser, physical Android/TalkBack, desktop screen-reader, microphone/screen recording or narration tool is connected. TinyFish was suggested, not installed or connected. It may help with an approved hosted test environment; it does not establish isolated data, test identities, physical-device access, free usage or compatibility with the prescribed local preview workflow. No alternative hosting, database or paid media service was activated.
- Checked current primary Cloudflare documentation for export/import, Time Travel and separate-environment bindings; findings are recorded in the recovery handoff. This verifies provider features, not this account's administrative access.
- Preserved the first video kit and all curriculum/application files. No new application defect was reproduced; **no application repair or runtime change** is claimed.

No real registration/login/OAuth, returning-user browser session, learner-to-learner browser isolation, Android/device, screen-reader, recorded-media, production backup or isolated restore acceptance was performed. None is replaced by a fixture result.

## Seven mandatory public-beta gates

PASS requires the gate's evidence, not just available code. FAIL means a known readiness requirement is unmet; BLOCKED means the necessary environment/access/acceptance evidence is unavailable. None of these decisions is a claim of legal compliance or an exhaustive security audit.

| # | Gate | Status | Evidence / exact missing proof |
| --- | --- | --- | --- |
| 1 | Functional core workflows and devices | **BLOCKED** | Sprint 3 local tests passed, but no isolated signed-in browser environment, Android or assistive-technology session is available. Registration → focus → exercises/workshops → completion → projects → return/resume remains unaccepted by real users at the new source. |
| 2 | Security and critical defect review | **BLOCKED** | Historical application authorization/sandbox tests remain valid evidence for their bounded scope. Actual hosting-edge identity handling, session expiry/logout, current deployed-source acceptance and critical-defect sign-off have not been verified. No new critical defect is asserted from absence of testing. |
| 3 | Privacy and learner data isolation | **BLOCKED** | Sprint 3 disposable-data API ownership/no-write checks passed. No real A/B/owner authenticated browser isolation or operational export/deletion process has been accepted. Live table names reveal no row-level isolation or ownership proof. |
| 4 | Verified backup and recovery | **BLOCKED** | Live `DB`/24-table overview works. No provider database UUID/account mapping, authorized export/snapshot, measured backup artifact or isolated restore result is available. Provider-documented capabilities alone cannot pass this gate. |
| 5 | Legal, content and media licensing readiness | **FAIL** | `app/privacy/page.tsx` explicitly says full privacy/legal launch review is pending and manual export/removal handling is unverified. Final Terms and data-request/retention operations remain outstanding in the roadmap. License files and original teaching-kit provenance exist, but complete release review and any actual recording/voice rights are not signed off. This is an unmet project readiness requirement, not a legal ruling. |
| 6 | Real-user acceptance | **BLOCKED** | No authorized isolated learner A/B and owner sessions, observed tasks, tester findings or signed-off results exist for this sprint. No fictional production users were created. |
| 7 | Safe deployment and rollback | **BLOCKED** | Existing revision 38 is succeeded and all source ancestry is preserved. No staging deployment/rollback drill, verified data recovery, release approval or measured operational recovery procedure is available. Schema/hosting files have no source differences from revision 38, but that does not prove database recovery or a successful rollback drill. |

**Result: 0 PASS, 1 FAIL, 6 BLOCKED. No public-beta or deployment approval.** Passing a component of a gate does not pass the entire gate.

## Exact authentication and device blockers

1. No isolated hosted URL with a verified separate database is available. The only verified hosted environment is production revision 38; testing its real users would not accept undeployed Sprint 3 code.
2. Sites supplies visitor identity through its sign-in service. Sites owner permissions and GitHub push permissions do not establish a browser session. The Sites identity reference explicitly says service access supplies neither visitor identity nor connected-app consent. Do not forge authentication headers or mint fake production learners.
3. The managed preview workflow has no available `$control-browser`. The exact [Sites SKILL.md](skill://plugin_connector_1p_689987207de08191979cf68eca2941c6/sites/SKILL.md) says: “If `$control-browser` is unavailable, skip browser QA”. No preview server, downloaded browser or alternative local browser-control path was improvised. Connecting a third-party hosted-browser plugin would not by itself clear blockers 1 or 2.
4. No physical device connection or screen-reader session is exposed. Use the owner's Android/TalkBack and Windows keyboard/screen-reader session against an approved staging target, recording actual observations. A desktop viewport simulation must remain separately labelled.

Owner action: use `docs/SITES-OPERATOR-HANDOFF.md` to request the missing infrastructure/access plan, then explicitly authorize its concrete staging setup. Select two owned/authorized disposable learner identities and use the legitimate owner identity for owner journeys. Do not broaden the server owner policy or share account credentials in chat. The existing `docs/OWNER-ACCEPTANCE-CHECKLIST.md` remains pending; it is the actual journey script once these prerequisites exist.

Sites identity IDs are scoped to each Site. If an operator uses another Site for staging, production user IDs cannot be assumed to match its sign-in identities. Keep clean disposable-account acceptance separate from confidential backup-restore validation. Do not silently match users by email or expose restored production records to test learners.

## First video: preserved, unrecorded

The existing variables kit contains eight original SVG scenes, narration/script/transcript references, an executable demo, caption template, rights gates and recording/integration instructions. It remains outside public media. There is no new audio or video, and no player/catalog change. The media catalogue is still zero published / 30 planned; all three pilots are unrecorded.

A media assembler is available, but no recording/narration source is supplied or connected. Remaining production steps: record original narration and actual demonstration; edit/export and measure the file; enter actual cue times and generate candidate VTT; compare the complete narration/transcript/captions; review rights, audio clarity, teaching accuracy, phone/fullscreen and sound-off playback; only then propose the existing `python-values` placement at `python-foundations-1-1`. Follow `docs/video-pilot/variables-kit/RECORDING.md`. No silent slideshow or old rehearsal VTT is a finished lesson.

## Verification boundary

This sprint rechecked live metadata, provider documentation, source-history integrity and preservation of the video assets. Documentation validation and Git whitespace checks apply to this change. The complete Sprint 3 TypeScript/build/regression results are **historical evidence at the unchanged application checkpoint**, not new Sprint 4 runs. No repeated regression suite, simulated browser/device acceptance or restore experiment is claimed. No new tests or dependencies were added for this documentation-only change.

The source update must be a single child of the verified 45-commit checkpoint, with expected-head checking, no force and a full-history comparison after synchronization. Production data, accounts, Site audience, provider/billing configuration, curriculum IDs, cases, assessments and branding remain unchanged.

Stop after reporting and preserving these findings. The next useful action is operator-assisted access and real acceptance evidence, not another speculative development sprint.
