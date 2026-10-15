# NathLab monthly subscription review

15 October 2026 · THE BLUES · source only. Starting GitHub/source SHA `e3dc76658bf1a2157789d6f197ad46e4534555a4` (47 commits). Production inspected at revision **38**, SHA `e4b21a81e8c5656b1300f19451790b6624a06e63`. Opportunity Checker source is `041b2a37cb684b3cab9b0e5cc987c69507c135e6` (21 commits); its private production remains revision **14**, SHA `1f92801d584e090926e002db32cf02c262c29cd6`. Neither production is changed by this source work.

## CONFIGURED / TESTED / LIVE

| Boundary | Finding |
| --- | --- |
| CONFIGURED in current source | Owner-confirmed ₦2,250 **per month**, integer 225000 kobo. Default NGN monthly price already existed; no second payment system was created. Annual/USD prices remain unset. Existing owner-saved prices are preserved. |
| CONFIGURED trial draft | Default 7 days, validated configurable 1–30 days using existing owner-only revision/audit policy controls. Old saved JSON without `trialDays` defaults to 7; old clients omitting the field cannot reset a saved duration. All trial activation flags remain false. |
| Production price | Revision 38's source has null fallback prices, no trial configuration and a DisabledProvider. Actual saved billing_config rows were deliberately not queried, modified or represented as inspected. Source fallback is not proof of a saved production value. |
| TESTED locally | New monthly/trial checks, existing V27 billing and launch tests, career/project evidence regressions; strict integration contract in both projects; Opportunity Checker unit suite including recommendation exclusions; TypeScript, production builds and targeted lint. See commands below. |
| NOT TESTED | No hosted provider sandbox checkout, genuine payment, provider webhook/callback, real cancellation/refund, live premium unlock, OAuth browser acceptance or physical device testing. |
| LIVE | No app payment integration is active: deployed checkout and webhook code reject requests; production environment revision 0 returns no configured variable entries. No merchant adapter, key, payment plan or runtime activation exists in inspected code/settings. This cannot audit an owner's separate merchant dashboard or other sales channels. No live transaction was attempted. |

## Verified repair and prepared trial

`lib/billing/policy.ts` previously compared timestamps lexically: a corrupt expiry such as `invalid` could appear greater than the current ISO timestamp and authorize access. It now denies invalid expiry/current time and compares parsed times; malformed event/renewal times are rejected. An offset-aware regression prevents a valid-looking but already expired offset timestamp granting access. Existing successful/pending/failed/canceled/expired/refunded/revoked reducers and entitlement guards still pass their relevant tests.

`lib/billing/trial.ts` adds an **internal, test-environment-only** claim function using the existing billing tables. It requires a registered server-side user ID and no existing subscription. A stable unique `trial:v1:<subject>` event and atomic batch produce one claim and one audit entry; duplicate/racing claims do not extend access. A saved event prevents reissuing after expiry, a changed duration or even deletion of a subscription row. Trial dates are snapshotted at claim time. All rows are test-labeled, have no recurring authorization, and cannot unlock live learner premium access through `subscriptionStatus`. No production rows or schema are added or modified.

`/api/v1/billing/trial` checks same-origin/authentication and always returns 503 for an authenticated same-origin attempt. It never calls the internal helper. Checkout/webhooks remain disabled. No owner UI control, browser flag or environment variable can activate trials/billing. Live trial issuance and actual learner trial entitlement remain BLOCKED, not completed.

`/billing` now explains the confirmed monthly amount, configured trial draft, no card/no auto-renew preparation, separate authorization requirement, cancellation-before-next-charge expectation and retained Free account/progress. `/admin/billing` prepares duration without enabling it. Existing permanent Free coverage, open beta, grandfathering, started-work protection and independent owner grants remain intact. Trial AI daily/monthly usage is zero while the provider remains inactive.

## Safest proposed flow and remaining work

Prepare a card-free, non-renewing introductory trial. At expiry return to Free without deleting progress. Do not create a zero-value provider subscription, tokenize a card or authorize future debits merely to claim a trial. If a learner later elects to subscribe, use a separate provider-hosted checkout with ₦2,250/month, first charge/renewal date, interval, cancellation route and explicit recurring authorization. Do not interpret a browser redirect as payment success. This flow is prepared for owner review; it is not a launched trial or functioning checkout.

Provider documentation rechecked 15 October 2026:
- Paystack subscriptions support authorization-based recurring billing and a hosted management/cancellation flow: https://paystack.com/docs/payments/subscriptions/ . Supported payment methods and merchant approval must be tested for the actual Nigerian merchant account. Some authorization/tokenization steps can involve a charge, so they are unsuitable as an assumed card-free trial requirement: https://paystack.com/docs/payments/recurring-charges/ and https://paystack.com/docs/payments/direct-debit/ .
- Flutterwave plans subscribe a customer when first charged and manage subsequent billing: https://developer.flutterwave.com/docs/payment-plans-1 . No plan is created or selected here.

Owner/operator decisions still required: choose the merchant/provider and sandbox credentials through secure configuration; approve proposed card-free non-renewing trial activation flow; approve eligibility/retention, reminder and cancellation/refund disclosures; supply isolated staging and authorized accounts; verify backup/restore. The price and proposed 7-day default are already confirmed and are not reopened for decision. No live activation or paid service is implied by selecting a provider for sandbox evaluation.

Before live release, implement and accept concrete initialization/verification, signed webhook mapping, exact amount/currency/reference/account/interval and period verification, duplicate/out-of-order handling, pending/failure recovery, subscription upgrades after trial, reconciliation, cancellation confirmation and refund processing. Never claim local reducers equal provider acceptance. Confirm trial abuse safeguards against account recycling/multiple identities without invasive fingerprinting or requiring an undisclosed card. Preserve minimal one-use/audit records only under an approved privacy policy; define account deletion/retention explicitly. Per-subject replay protection alone cannot prevent multiple-account trial farming.

## Tests and review commands

NathLab:
```
node node_modules/typescript/bin/tsc --noEmit
npm run build
node scripts/verify-monthly-trial.mjs
node scripts/verify-v27.mjs
node scripts/verify-launch-sprint.mjs
node scripts/verify-v32.mjs
node scripts/verify-connection-contract.mjs
```
Targeted ESLint covers all touched TypeScript/TSX and new scripts. `verify-monthly-trial` checks 7/30-day configuration, invalid values, invalid and offset timestamps, unregistered user denial, single use after expiry/deletion, eight concurrent attempts, one audit per claim, test/live separation, no learning writes, owner/origin boundaries, old-client compatibility and disabled payment/trial routes. Tests use isolated temporary Miniflare D1 with synthetic identities; none establishes real authentication acceptance.

Opportunity Checker: `npm test` (125 passing tests), `node scripts/verify-connection-contract.mjs`, TypeScript with `--incremental false`, build and targeted lint. No production endpoints or storage operations changed there. The integration helpers remain pure and disconnected. Cross-project contract/register/test copies are compared byte-for-byte.

NathLab's existing >500 kB client chunk warning and Vinext route-classification notices are build warnings, not newly introduced failures. Opportunity Checker also reports Vinext classification notices. Repository-wide historical lint debt was not rewritten or claimed clean; targeted lint passes.

## Owner acceptance and source preservation

Review the disabled monthly/trial disclosure and owner duration control locally or in approved isolated staging. Then perform actual two-learner/owner identity and entitlement acceptance, provider sandbox checkout/lifecycle, cancellation-to-Free, privacy and trial replay testing. Use `docs/BLUES-INTEGRATION-CONTRACT.md` and the shared feature register for linking, Passport, certificate and revocation blockers. Both applications remain independent; no real evidence sharing or live AI provider exists. No production deployment, account creation, data migration, payment or paid browser automation is performed. GitHub changes must append to the exact baselines above with expected-head checks; never force-push or replace history.
