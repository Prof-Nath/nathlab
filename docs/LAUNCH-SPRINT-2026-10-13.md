# Launch sprint checkpoint

Starting production: revision 38, `e4b21a81e8c5656b1300f19451790b6624a06e63`. The persistent Sites source was reopened and verified at the same commit before changes. No new deployment is authorized by this sprint.

## Bounded implementation

- Owner-approved general/support email configuration and reusable links in landing, interior footer, privacy and partnership surfaces.
- Private owner authorization address preserved in server policy, not exposed as public support.
- Focus Pro proposal: 225,000 kobo / ₦2,250 monthly, clearly draft and not on sale. The fallback policy uses that draft; existing saved pricing is not overwritten. Open-beta mode, entitlements and disabled payment endpoints are unchanged.
- Partnership enquiry and Plans & Access links use native document navigation to avoid the same hosted client-router defect observed during revision 38 work.
- Privacy page gives a real support contact for manual data requests and explicitly states that self-service deletion/export are absent.
- Complete vision retained in versioned `FEATURE_ROADMAP.md` with Completed, Partial, Blocked and Planned boundaries.
- Private GitHub/recovery instructions prepared. GitHub connection is not confirmed; exact owner/repository URL and repository-scoped authorization remain required.

## Billing readiness boundary

The existing provider abstraction, signature/amount/reference checks, server entitlements, administrative grants, expiration and test ledger remain. Checkout/webhooks stay disabled. Concrete merchant initialization, real verification/reconciliation, recurring events, provider cancellation/refund calls and sandbox acceptance are not complete. No real money can be charged by these routes.

## Preservation boundary

No database migration, production-record mutation, new course, curriculum-ID change, logo change, live AI activation, real payment activation, shared authentication or account matching. No unchanged-code deployment. Source recovery exports contain code/history only, never learner database records.

## Acceptance still required

Authorized real sign-up/login/onboarding and two-account/owner journeys; physical-device and screen-reader checks; supported production D1 export/restore; final privacy/Terms and retention/deletion operations; functioning support inbox ownership; continued lesson-quality review. Diagrams currently cover five targeted lessons, videos remain 0 published/30 planned, and certificates/public portfolio sharing remain absent.

## Checks completed in this sprint

- TypeScript, targeted public/config/component lint, and fresh production build passed.
- `verify-launch-sprint.mjs` passed public-contact rendering/private owner separation, draft amount, stored-price preservation, open-beta mode, disabled checkout/webhooks, no payment events and support/privacy route renders.
- `verify-v27.mjs` passed entitlement, owner authorization/grants, billing isolation, state lifecycle, amount matching, HMAC and replay/concurrency primitive checks. These are not live merchant tests.
- `verify-entry-navigation.mjs` and `verify-platform.mjs` passed onboarding routing, account isolation, learning persistence, XP idempotency, private drafts/submissions, owner-review gates and existing route renders.
- Curriculum, all 65 workshop structures, media boundary and V32 private career evidence checks passed.
- No Python/curriculum fixtures or runtime were changed. Previously verified 270 drill, 70 Arena and nine AI/Python case baselines are preserved; their execution suites were not unnecessarily rerun in this pricing/contact sprint.
- Screening of 41 existing history commits found no matches for the specific common credential/private-key patterns checked. This is not a comprehensive secret or security audit.
- Existing two lint findings in `app/site-shell.tsx` remain: account refresh state-in-effect and a pre-existing native home anchor. The sprint adds contact presentation only in that file. Repository-wide lint is not claimed clean.
- The >500 kB build-chunk warning remains. No new signed-in browser or physical-device acceptance is claimed.
