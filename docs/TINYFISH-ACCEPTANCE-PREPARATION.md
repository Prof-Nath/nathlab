# TinyFish acceptance preparation

15 October 2026 · THE BLUES. Starting checkpoint: `2a45cb5bea31eed6c1e5229f98e1f0c2092575e9` (46 commits). This is a preparation record, **not execution or spending approval**. Production remains revision 38 / `e4b21a81e8c5656b1300f19451790b6624a06e63`.

## Existing staging discovery: blocked

The entire accessible Sites inventory was read: three owner Sites and zero shared editor Sites, both with no further cursor. Only the existing NathLab production project was identified as NathLab; no independently identified NathLab staging Site was returned. This does not rule out an environment outside the account's accessible inventory.

Verified NathLab project: `appgprj_6ab6ebb4d8348191af7ff384b69335c7`, active, owner role, public, revision 38. Its live URL is `https://nathlab.prof-nath.chatgpt.site`; current preview URL is null. That production URL is **not** a staging target and must not be used for disposable-account writes. The current source manifest declares D1 `DB`, no R2 binding, and no staging identity/configuration. Local disposable integration databases are not hosted authenticated staging.

**No verified staging URL can be supplied. The browser-testing portion stopped at discovery.** No browser automation, login setup, new accounts, storage provisioning, real learner-record reads, deployments or paid operations were performed. Completed automated regression suites were not rerun.

## Exact setup required before a browser run

1. Take `docs/SITES-OPERATOR-HANDOFF.md` to the authorized Sites operator. Ask for a concrete access-restricted staging proposal from the existing NathLab source, leaving the production project/audience/bindings untouched. Obtain the operator's exact staging project ID, URL, source SHA, access policy and deployment approval request. No guessed URL, renamed production alias or preview label is sufficient.
2. Require independent D1 identity/binding evidence: staging database UUID must differ from production, with no remote production binding or background side effects. Use clean synthetic disposable test data. Current NathLab uses no R2; keep it unbound unless needed. If R2 is used in the proposal, require a separate bucket and binding with no production credentials/objects. Do not create paid resources or deploy until the owner approves the concrete setup.
3. Approve two disposable learner identities A/B and a legitimate owner identity through the existing owner policy. Have the operator confirm real ChatGPT sign-in/return/logout on the restricted URL. Different Sites have different identity scopes; do not copy production IDs or silently match users by email.
4. Once that isolated target is verified, ask the owner to prepare separate TinyFish profiles for A and B through its secure sign-in setup, with explicit approval. The owner enters credentials there, never in chat. No profile creation/setup is authorized by this document. Preserve the original owner policy; do not grant a fictional owner.
5. Recheck the provider's billing/cap guarantees and obtain explicit authorization for the particular bounded run. Authentication capability remains unverified until the actual authorized staging session works; an installed plugin or saved profile is not a successful login.

## TinyFish state actually observed

Tools are connected. Read-only profile inventory contains one Default profile with zero saved domains and no recorded signed-in sites. No profile with a recorded NathLab/staging sign-in was found; no setup session was started. TinyFish supports a secure browser-state setup workflow, but it is not evidence that this Site's authentication succeeds.

Read-only wallet state at 2026-10-15 09:00 UTC: USD 10 available, auto-reload unconfigured, no pending top-up. Quoted rates: agent USD 0.016 per step; browser USD 0.002 per minute. No wallet credit has been spent by this preparation. Existing credit is not spending authorization.

## Minimal proposed acceptance sequence — all pending

Scope: a small smoke test of sign-in, persistent sessions, learner navigation and saved-state separation. It does not complete the seven public-beta gates, owner-preview acceptance, all workshop/projects, security certification, physical Android or screen-reader testing.

| Run | Authorized profile | Bounded actions and required evidence |
| --- | --- | --- |
| 1 | Learner A | On the verified restricted staging URL, use the normal sign-in entry and confirm the expected disposable identity without recording credentials. Navigate Explore → Python Primary Skill → first available lesson. Save a harmless unique draft marker such as `# TF-A-check`; record selected skill/lesson and save acknowledgement. Do not complete an assessment, use owner tools or expose private learner records. |
| 2 | Same A profile, new browser run | Reopen through the normal entry to verify returning-session behavior. Confirm the selected skill/lesson and saved marker persist after navigation/reload. Record actual results; if a sign-in wall or identity mismatch appears, fail closed instead of repairing authentication automatically. |
| 3 | Separate learner B profile | Confirm B's authorized disposable identity, open the same public lesson and inspect **B's own** saved-state view. A's marker/progress must not appear. This proves only the tested saved-state separation; do not request real learner object IDs, read A's private data as B or claim full project/tutor isolation. |

Each run is limited to 15 tool-call steps and 180 wall-clock seconds, strict mode, standard browser, no proxy, no vault, no webhook and minimal redacted result capture. Use only exact approved URLs and returned profile IDs. Do not add profiles, runs, retries or monitoring. The step budget may be too small to finish: report partial/blocked, never increase it silently.

Stop the run's task immediately on an unexpected login/consent/MFA/CAPTCHA wall, failed callback, session expiry, wrong identity, production redirect, missing isolation evidence or any suspected private-data exposure. Return a redacted blocker and do not start runs 2/3 after run 1 authentication fails. No automated credential repair, account creation or alternate login is permitted. A local polling timeout does not mean the provider run stopped; use its wait operation and do not launch a duplicate.

## Strict USD 1 policy and enforcement limitation

| Planned ceiling | Calculation at the observed rates |
| --- | --- |
| One run, 15 steps / 3 minutes | 15 × $0.016 + 3 × $0.002 = **$0.246** |
| At most three sequential runs | 45 × $0.016 + 9 × $0.002 = **$0.738** |
| Remaining allowance below $1 | **$0.262**; no further run or retry authorized |

**The total authorized ceiling, if later approved, is USD 1 across the entire acceptance attempt, not USD 1 per run.** Today the authorization is USD 0: start no chargeable operation.

The tool exposes `max_steps`, `max_duration_seconds` and strict mode, but no `max_cost_usd`/per-task dollar cap. Its step limit describes tool-call steps; no billing guarantee was returned proving that this bounds every metered agent step, browser rounding, login setup or other charges. The arithmetic above is therefore a proposal/estimate, **not a verified monetary hard cap**. A $10 wallet does not enforce a $1 test limit.

To meet the requested strict ceiling, require provider confirmation that all billable units are bounded by these caps at the unchanged rates with total <= $1, or an actual enforceable provider-side budget limit for this task. Include any setup/capture/rounding/additional charges in that calculation. Read the wallet/rates before each sequential run and reconcile actual usage after it; do not start another if the remaining allowance cannot cover its verified maximum. Wallet checks alone are not a substitute for a cap on the running task.

If a strict <= $1 bound cannot be established through supported controls, **do not begin the paid run**, even if staging and spending approval later exist. Do not top up, configure auto-reload, purchase a plan or alter the wallet to manufacture a cap.

## Owner-facing next action

Request the concrete restricted-staging/separate-storage plan from the Sites operator using the existing handoff. There is no staging URL to ask the owner to sign into yet, so no login session or spending approval is requested now. After the setup is explicitly approved and independently verified, confirm authorized A/B sessions and an enforceable <= $1 budget before proposing execution. Production and all original history remain protected.
