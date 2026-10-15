# V27: access and billing foundation

Starting production revision: 28 (V26). Existing IDs, five tracks, rewards and evidence remain unchanged. Migrations 0008–0009 only create billing_config, pro_grants, billing_audit, billing_subscriptions and billing_events and billing_legacy_access plus indexes. It does not update, delete, seed or rename any learner record. Missing subscription rows resolve to Free; missing config resolves to open_beta.

## Deployment policy

Production remains open_beta. There is no checkout, configured merchant, paid API or live webhook processor. Public previews remain readable. Server enforcement applies to authenticated lesson/checkpoint, draft, assessment, Arena, lab and project write operations. The existing curriculum delivery includes public examples/content; this is not a confidential paywalled content repository.

Prepared Free coverage: Python Start Here + Modules 1–7; Cybersecurity 1–4; AI 1–10; Web/UIUX 1–4. Arena problems with prerequisite <=7 are Free. Authentication/phishing Cyber labs and vague/missing-context AI prompt labs are Free. Remaining content is Pro-classified. Owner category overrides can make more activities Free; foundation minima cannot be reduced. Projects follow their related activity classification. Profile, basic private portfolio, historical evidence, XP/streak history and exploring all tracks remain Free.

Switching to enforced mode sets an immutable existing-learner protection timestamp on the server. Learners with prior server records are snapshotted into billing_legacy_access in the same owner operation; their protection survives later changes to profile/progress timestamps. Started modules/activities remain finishable after expiration; new protected activities require Pro. Switching back to open beta reopens access. No learning/XP records are modified by billing. Pro never bypasses primary-skill or progression gates, rubric requirements, or owner review.

## Owner operations

/admin/billing and /api/v1/owner/billing use the existing owner authorization. Configuration uses a revision/CAS check; writes and audit entries are atomic. Grants require a registered learner, reason and expiry <=366 days. Revocation is idempotent. Owner actions cannot configure a provider or enable billing. Draft NGN/USD monthly/annual prices use integer minor units and are not advertised as finalized prices. Free foundations, category restrictions and future AI allowances are configurable. Trials/discounts are not implemented; future AI allowances return zero actual usage while no provider exists.

## Subscription and provider boundary

Subscription rows store state, period end, cancellation flag, environment and server-only provider reference. Free, trial, active, pending_payment, payment_failed, past_due, canceled, expired, refunded and revoked are modeled. Active/trial/past_due/canceled access requires a future paid/trial period end; cancellation stops renewal conceptually without truncating that period. Refund/revoke deny future access and cannot be undone by a stale renewal on the same reference. No scheduled cleanup is required for expiration decisions.

Temporary grants are distinct from subscriptions/revenue. Test subscription records cannot grant paid production access. Browser redirects and client flags do not change billing state. User billing reads are identity-keyed; another user ID in the query is ignored.

BillingProvider specifies hosted initialization, verification, cancellation and refund; DisabledProvider rejects all operations. The production checkout and webhook endpoints reject requests (503); no signature can activate them. HMAC helpers and expected amount/currency/user/reference matching are controlled-test primitives, not finished provider adapters. applyTestEvent is internal, test-environment-only, not an HTTP route. It uses unique event IDs, reference/account matching, event ordering and optimistic revisions, with atomic event/state batches. It never unlocks a real account. Production provider initialization, real reconciliation, webhook mapping, cancellation/refund network calls and provider sandbox acceptance remain future work.

## Provider evaluation (official documentation checked 2026-10-09)

Paystack: https://paystack.com/docs/payments/subscriptions/ supports recurring cards and Nigerian Direct Debit; monthly/annual plans; failed subscription charges are not retried. International payments require account capability approval; USD settlement has additional requirements: https://support.paystack.com/en/articles/2130690 . Current fees must be reconfirmed against https://paystack.com/pricing before selecting commercial prices.

Flutterwave: https://developer.flutterwave.com/docs/payment-plans-1 supports payment-plan subscriptions, card-only recurring checkout, cancellation and charge/cancellation notifications. Its documented retry behavior differs from Paystack. https://developer.flutterwave.com/docs/webhooks requires server transaction re-verification. Choose the API version first, then implement its exact signature/header encoding; the generic hex HMAC helper is not a ready Flutterwave adapter. Merchant country/currency approval and current fees need confirmation against the owner's actual business setup.

Neither provider is selected/configured. Registration, merchant eligibility, test credentials, fee/settlement/renewal policy, webhook verification/reconciliation, billing support, monitoring and explicit live-billing approval are required before activation. No raw PAN/CVV or payment credential is stored.

## Testing and rollback

verify-v27.mjs uses temporary Miniflare databases: meaningful Free checkpoint/XP, direct protected requests, forged client Pro, legacy/started-work protection, owner grants/revocations/CAS audit, lifecycle decisions, test-ledger replay/races, amount/currency/reference checks, HMAC primitives and identity isolation. V26/other regression suites remain applicable. These do not prove provider sandbox or production signed-in/device acceptance.

Rolling back to revision 28 leaves the additive tables in place and resumes V26 behavior; no destructive down migration is required. Do not delete new audit/subscription records as a rollback mechanism. Existing large client chunks and repository-wide lint findings remain; targeted V27 lint is the checked scope.

V28: preserve this central boundary for provider-approved Nath AI usage metering. Implement durable quotas/reservations, cost ceilings and abuse prevention before enabling a paid model. Billing activation is a separate approved integration task, not implicit in V28.

## 15 October 2026 clarification (supersedes price/trial draft notes above)

₦2,250/month is now owner-confirmed. Source defaults use 225000 kobo; existing stored prices are not overwritten. The introductory trial draft is 7 days, configurable to 30 through owner-only policy updates; trials are not activated. Internal test-only claims use the existing atomic billing ledger and stable one-use event per registered account. These never grant a real learner entitlement. No separate payment system, database table or migration was introduced. Invalid/unparseable subscription timestamps now fail closed with numerical time comparisons. See `MONTHLY-SUBSCRIPTION-REVIEW.md` for exact evidence and blocked operational work.
