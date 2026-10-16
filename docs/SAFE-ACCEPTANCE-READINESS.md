# Safe staging, owner acceptance and invited-beta readiness

16 October 2026 · THE BLUES. **Decision: NO-GO for invited hosted learner beta; local owner preparation is available.** Starting GitHub/source SHA `e09790567fedcf95e26cebdd4db4ae1ba587ec02`, 49 commits; saved development revision 39. Production revision 38 remains `e4b21a81e8c5656b1300f19451790b6624a06e63`. Final source SHA and new non-deployed development revision are reported after synchronization; no live release, account invitation or billing activation is authorized.

## Environment findings and delivered preparation

- Rechecked complete owner/editable Sites inventory: NathLab, Opportunity Checker and Blue Studio; no identified isolated NathLab staging Site. NathLab's `current_preview_url` is null. Revision 39 has no deployment ID. The existing public live URL is production revision 38, not staging.
- Native controls provide saved versions, hosting/access settings and bounded D1 inspection, but no supported independent database provisioning, full export, isolated restore or staging binding workflow. A new Site alone would not prove separate resources or safe identity scope; none was created or published.
- Read-only live database overview confirms `DB` and 24 application table names with no omitted identifiers. No production rows, backup or database credentials were retrieved. Source declares no R2 storage. Provider account/database UUID, actual backup retention and restoration authority remain unverified.
- Prepared a separate portable local acceptance database at `.sites-runtime/local-acceptance/.wrangler/state`, with a fixed placeholder ID and explicit `--local` CLI operations. Setup is idempotent, has no reset/remote option and does not change production configuration or ordinary local preview storage. Four npm scripts cover setup, start, export and restore checking.
- Added opt-in, predefined local owner/A/B profiles to the existing loopback development middleware. Hosted/managed identity handling and application owner policy are unchanged; arbitrary profile values and forged identity headers are rejected. Local fixture cookies are owner-selectable development aids, not real authentication or an adversarial boundary against the machine owner.
- Corrected public privacy wording that described an open beta as if readiness had already been established. It now describes Free access while supervised-beta readiness is reviewed. Existing curriculum, six guided projects, 25 teaching placements, assessment contracts, Nath AI architecture, branding, inactive ₦2,250/month plan/trial and disabled Opportunity Checker foundations are preserved.
- Added `legal/INVITED-BETA-REVIEW-PACKET.md`: unapproved Terms, privacy/retention/data-request wording, media/dependency/credential review and explicit owner decisions. Drafts are not published Terms, legal clearance or certification.

## What was actually verified in this sprint

| Evidence | Result and limit |
| --- | --- |
| Local identity middleware | PASS: three predefined profiles, cookie return/logout, explicit A/B mode, invalid/duplicate cookie denial, prefetch/origin/loopback/open-redirect guards and forged header stripping. Direct middleware fixtures, no browser or OAuth. |
| Local D1 setup and recovery | PASS: real Wrangler local migration/export/import into an independently created local directory; 24 application tables plus migration history, table contents/schema, indexes/triggers, Unicode/newlines, foreign keys and uniqueness retained; checksum tamper rejected, original source DB unchanged. Local fixture recovery only. |
| Built-worker A/B boundaries | PASS: synthetic profile/onboarding/focus/draft requests, identity ignored in body/query, separate reads/writes, stale revision denial, owner authorization/no-write preview. Local fixture cookie/identity cannot become owner in the production build. |
| Disabled services and disclosure | PASS: billing/trial/checkout/webhook refusal, actual AI usage allowance zero, revised privacy notice renders. No real provider transaction or model call. |
| TypeScript, build, targeted lint | PASS for changed code/scripts, including normally ignored build helper files checked with `--no-ignore`. Existing large-chunk and Vinext route-classification warnings remain. No dependency or schema change. |
| Real sign-in and learner journey | BLOCKED: no isolated hosted target and authorized real disposable sessions; no OAuth consent/callback or browser flow performed. |
| Physical devices / accessibility acceptance | BLOCKED: no Android, screen reader or supported browser-control surface. Existing responsive/accessible source and prior tests are historical evidence, not new physical-device acceptance. |
| Production backup and restore | BLOCKED: no operator export/restore capability; local fixture proof cannot establish recoverability of production learner records. |

Commands executed: `node scripts/verify-local-acceptance.mjs`, `node scripts/verify-acceptance-boundaries.mjs`, TypeScript, production build and targeted ESLint. Broad curriculum/drill/Arena/project sprints were not repeated. Their prior results remain documented at their source checkpoints. New local D1 fixtures are not real ChatGPT users and never touch production.

## Seven mandatory hosted-beta gates

| Gate | Status | Outstanding evidence |
| --- | --- | --- |
| Functional workflows and devices | BLOCKED | Actual first/returning learner, advanced gated work/project, phone and keyboard/screen-reader acceptance |
| Security and critical defects | BLOCKED | Real dispatch/session trust, isolated authorization tests, operator secret/access review and resolved critical issues; bounded fixture tests are not full security sign-off |
| Privacy and learner isolation | BLOCKED | Real A/B acceptance, approved data handling/retention, working support/export/removal and incident operations |
| Backup and recovery | BLOCKED | Supported confidential production export plus independent isolated restore validation and operator authority |
| Legal/content/media licensing | FAIL | Final controller, age, Terms/privacy, rights and operational review/sign-off still missing; drafts alone do not satisfy this gate |
| Real-user acceptance | BLOCKED | Recorded authorized learner/owner browser sessions and observed outcomes |
| Safe deployment and rollback | BLOCKED | Approved exact build/source/access/binding plan, compatible migration/rollback procedure, monitoring and recovery evidence |

No mandatory gate is promoted to PASS by local tooling. A small invitation list does not remove these requirements.

## Exact owner actions, in order

1. Use `WINDOWS-LOCAL-ACCEPTANCE.md` for the latest source in a fresh Windows checkout. Install pinned dependencies, run `npm run preview:setup`, then `npm run preview:local`. Open the printed loopback URL in separate browser profiles for owner/A/B and perform the bounded checklist. Record failures with source/browser/steps; no hosted publishing is needed.
2. Stop the server, run `npm run preview:backup` and `npm run preview:restore-check`. Keep the unencrypted fictional export and receipt private. This is practice and local continuity, not a production backup.
3. Ask the authorized Sites operator for a concrete access-restricted staging proposal: exact URL/source/audience, separate clean D1 UUID/binding and any future R2, supported real identity scope/test accounts, side-effect controls, cost and cleanup. Do not repoint production or copy real learner data into disposable acceptance. No password/token should be provided in chat.
4. Separately obtain a provider-supported production backup and restore plan/evidence from the operator. Identify production/target databases separately; preserve personal records in restricted storage and use a different confidential restore exercise. Define recovery point/time, permissions, checksum/migration state and retention. Do not use production restore as a test.
5. Review the legal packet with a qualified adviser. Decide the actual controller/contact, age/eligibility, lawful purposes/retention, user rights/support/incident processes, media/dependency permissions and honest service claims. Verify inbox routing manually. Keep billing, trials and paid providers disabled; the monthly price and proposed 7-day configurable trial are preserved, not activated.
6. Complete genuine A/B/owner browser and device acceptance on approved staging; record every manual item separately. Reassess all seven gates. Only then consider an explicit approval for a particular invitation-only release: source/build, audience/testers, resource bindings, safeguards, monitoring and rollback. No invitations or production deployment have been performed.

The existing `OWNER-ACCEPTANCE-CHECKLIST.md`, `DATA-RECOVERY-READINESS.md` and `SITES-OPERATOR-HANDOFF.md` remain the detailed operator records. No emails/messages were sent and no paid browser run was started.
