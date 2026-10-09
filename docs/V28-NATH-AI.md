# V28: Nath AI contextual tutoring foundation

Starting point: V27 production revision 29, commit 0c63fc737dcc6de189b918d942ed143f15626e0b. Existing accounts, stable curriculum IDs, learning/evidence records, billing policy, subscription states and grants are preserved. Payments stay disabled and open-beta learning access stays enabled.

## Implemented and active without a model

The integrated tutor retains Teacher, Coach, Challenge, Assessment and Review modes. Python lessons and drills, Arena drills, all four workshop paths, fictional cybersecurity and prompt labs, and private project workspaces expose Ask Nath AI. Sharing code is off by default. Existing workshop/lab entry points are preserved.

The server resolves activity IDs into an explicit curriculum projection: skill, stage/module title, objectives, concept, teaching example, task, hints and rubric. It does not accept client-supplied curriculum, plan, token counts or review outcomes. The projection excludes checkpoint answers, solutions and assessment banks. Context is requested only when the dialog opens; this adds no all-track payload to the client.

Eight actions load clearly labeled guidance: explanation, four-step hint ladder, reasoning walkthrough, deterministic static checklist, practice reflection, teaching example, rubric self-review, and a different reading strategy. They do not generate a personalized answer or pretend to understand arbitrary questions. “Practice reflection” is not an adaptive quiz. “Explain differently” changes study order, not an invented analogy. Live chat remains inactive.

Static checks can flag pass placeholders, print/return mismatches, eval/exec use and missing web input labels. They are deliberately narrow, not a compiler or a comprehensive debugger. Learner-pasted errors are labeled unverified. No new execution occurs. Existing Python worker and browser-preview protections remain intact.

Independent Arena/lab/project contexts and Assessment mode offer conceptual guidance, not complete submissions. No tutor endpoint can award XP, complete a lesson, approve evidence, grant entitlements or modify review state. Projects use actual brief/rubric references, including the Module 7 milestone. Owner feedback and primary-skill/completed-count context are fetched only after the learner explicitly selects them, with user ownership in every query. Entire portfolios and account history are not assembled.

## Privacy and persistence

Signed-in questions and returned resources are stored in ai_turns, scoped by server identity and activity. Explicitly shared code is analyzed for guidance and hashed into the request fingerprint; it is not stored as a standalone code transcript. The question can itself contain code the learner typed, and selected error/review feedback can appear in the saved response. Warn learners not to share secrets. Basic secret-pattern rejection is not comprehensive sensitive-data detection.

History is bounded to 20 recent turns per activity, 100 total. Turns older than 30 days are excluded from reads and removed on the next guidance request for that account. This is opportunistic cleanup, not a scheduled daily purge. Activity conversation deletion removes text but preserves the metadata-only ledger used for replay and throttle protection. Owner controls show aggregate history counts, not conversation text. Database owner access remains administrative access.

Offline requests are limited atomically to six/minute and 80/day per user. Those non-billable service limits are abuse safeguards, not a finalized commercial AI allowance. The ledger survives conversation deletion and does not record model tokens for guidance. Question/code edits remain in the mounted dialog if requests fail. Unsaved typing does not survive page reload.

## Provider and usage architecture: implemented, not live-connected

ModelProvider and DisabledModel define the boundary. OpenAIAdapter prepares a fixed HTTPS Responses request with store:false, no model tools, a bounded output request, explicit trusted/untrusted separation, response/usage validation and no automatic retry. withTimeout aborts and reports timeouts. The adapter was tested only with an injected controlled transport; no real OpenAI requests were made. Gemini was evaluated but has no adapter in this increment.

A durable ai_usage reservation utility uses one atomic INSERT…SELECT for request replay, daily/monthly plan ceilings, six/minute, global concurrency and daily/monthly budget ceilings. Success settles provider-reported tokens and estimated cost once; unknown failed/timed-out usage conservatively retains reserved cost. Test and live environments are separated. Unfinished reserved requests intentionally remain blocked rather than being silently released; recovery/reconciliation must be designed before live activation. Tests exercise reservations directly against disposable SQLite, not through a billable HTTP endpoint.

Free/Pro identity comes from V27 subscriptionStatus, including valid administrative grants. Prepared Pro limits take the smaller of V27 prepared allowances and tutor settings. Open-beta curriculum access does not imply unlimited paid tutoring. Live allowances remain zero. Owner settings support bounded context characters, output tokens, timeout, concurrency, Free/Pro quotas, budgets and a kill switch, with revision-CAS and the existing audit trail. A separate compiled live activation gate is false and no production tutor route invokes a provider. Changing limits or turning the kill switch off cannot activate paid AI.

Owner model metrics separate test from live usage and show provider/model/plan/outcome groups, tokens, estimated micro-USD and uncertain reservations. No fabricated invoice or revenue. Cache hits, provider-specific model availability, advanced-model access, limit-breach counters and scheduled retention are not implemented.

## Provider evaluation snapshot, 9 October 2026

Sources:
- https://developers.openai.com/api/docs/models/gpt-5-mini
- https://developers.openai.com/api/docs/guides/your-data
- https://help.openai.com/en/articles/9039756-managing-billing-settings-on-chatgpt-web-and-platform
- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/docs/rate-limits

| Candidate | Standard text input/output per million tokens | Practical consideration |
| --- | --- | --- |
| OpenAI GPT-5 mini | USD 0.25 / 2.00 | Fixed API adapter prepared; tutor accuracy/latency still need real acceptance. API billing separate from ChatGPT. API data is not trained on by default; provider retention rules still apply. |
| Gemini 2.5 Flash | USD 0.30 / 2.50, including thinking output | Free tier exists with model/account limits and different data-use terms; do not send private learner work merely because it is free. Paid tier data-use terms differ. Adapter not implemented. |

An illustrative 2,000 input + 600 output-token request is USD 0.0017 for GPT-5 mini and USD 0.0021 for Gemini 2.5 Flash under these rates. One thousand such requests would be USD 1.70 / 2.10. This is not a quote or guaranteed bill: system context, conversation length, reasoning output, failed/ambiguous requests, model choice, tools, taxes and future price changes can alter cost. No quality, reliability or latency benchmark has been performed; provider/account-specific RPM/TPM quotas must be checked in the owner's account. No free-credit assumption or unlimited-free production claim.

## Activation requirements

Select a provider/model and obtain explicit owner approval for the cost ceiling, privacy terms and data destination. Configure credentials via supported server-secret setup, never browser input or code. OpenAI secret provisioning should use the approved OpenAI Developers plugin flow when available. Do not ask for keys in chat. Confirm account/model/rate-limit eligibility and current pricing.

Before enabling the deployment gate: wire the provider to server-verified context, re-read effective entitlements and kill switch before dispatch, calculate a conservative reservation from the complete serialized request and tokenizer/rate bounds, handle settlement/reconciliation on ambiguous timeouts, bound provider response bytes, validate output and sensitive-content risks, implement appropriate independent-assessment assistance policy, and verify actual usage/cost behavior. Add proper private recent-turn assembly rather than sending all history. Perform genuine five-track provider acceptance, outage tests, concurrent quota tests, and signed-in browser/privacy acceptance. Prompt-injection instructions alone are not a proven defense against an actual model; no tools or privileges should be granted.

## Migration and rollback

0010_polite_aaron_stack.sql adds only ai_settings, ai_turns, ai_usage and indexes. Earlier migrations/tables are unchanged. No production seeding or learner-data rewrites. Rollback to revision 29 can leave additive tables intact; it must not drop conversations or billing/learning data. Database overview proves original table retention, not a row-by-row production audit. Regression workflows verify preservation on disposable test data.

## Validation and limits

V28 integration checks cover all five context projections, forged curriculum/Pro fields, hidden-answer omission, same-origin/auth, explicit sharing and secret patterns, private history/deletion, feedback ownership, no XP/review mutations, durable throttles/replay, owner CAS/audit, atomic future usage reservations, budget/plan restrictions, settlement, controlled adapter parsing/errors and timeout. Existing V27, V26, workshop API, platform, curriculum, Web/UIUX, AI calculator, 270 Python drill, 70 Arena and nine AI/Python checks are rerun.

Browser QA is unavailable under this session's managed Sites profile because the required control-browser capability is not installed; no preview server is started. No signed-in production browser acceptance, genuine model responses or physical-device tests are claimed. Large existing client chunks and repository-wide lint findings remain; targeted new-code lint passes. No accessibility audit or multilingual expansion.

## V29 preparation

Use the approved brand/configuration and working feature inventory for the redesign. Present live versus guided tutor states distinctly, retain accessible dialogs/labels and reduced motion, add guided onboarding only around real capabilities, and preserve current curriculum/evidence IDs. Plan signed-in desktop/mobile acceptance before public beta. Provider activation is a separate explicit decision, not an automatic consequence of V29.
