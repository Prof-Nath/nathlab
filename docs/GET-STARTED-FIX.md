# Focused landing-page entry fix

13 October 2026. Starting production revision: 37. Source baseline: `e10117370ef2210b2b8dbb41104acb5203845d91` (documentation checkpoint after deployed `d1cf3d3`).

## Reproduced failure

In the production browser, clicking Get Started or Explore Skills did not leave the homepage. Console errors came from the hosted vinext `next/link` client-navigation chunk: RSC prefetch setup failed and the click handler raised `TypeError: e is not a function`. This was not a missing `/welcome` page: direct document navigation loaded onboarding, and its existing native Explore first link reached the catalogue.

## Change

- Landing-page navigation now uses native anchors, preserving all existing classes, content, branding, imagery, section anchors, and destination paths.
- All three Get Started links navigate at the top level to `/get-started`.
- Desktop and mobile Sign In links return from dispatch-owned sign-in to `/get-started`.
- `/get-started` performs authenticated, read-only, account-specific routing:
  - Anonymous: `/signin-with-chatgpt?return_to=%2Fget-started`.
  - Signed in without profile or Primary Skill: `/welcome` to use existing name setup.
  - Saved profile without a valid Primary Skill: `/explore`.
  - Existing valid Primary Skill: `/` (existing learner dashboard).
- Redirects are private/no-store and ignore client-supplied account IDs, skill values, and return destinations.
- No account, profile, curriculum, progress, XP, evidence, branding, or database schema is changed by this entry route.

Account registration still uses the existing ChatGPT/OpenAI sign-in provider. This fix does not add separate password registration, alter OAuth callbacks, or create production test accounts.

## Verification

- TypeScript: passed.
- Targeted lint: passed. A file-scoped Next lint exception documents why native links are required for this reproduced client-router failure; no global rule was changed.
- Production build: passed. The pre-existing large-chunk warning remains.
- `node scripts/verify-entry-navigation.mjs`: passed actual landing-component markup, anonymous authentication return, fresh/profile/focused account routing for all five tracks, no query-based account bypass, private redirects, no writes, and seven destination page renders.
- `node scripts/verify-platform.mjs`: passed account isolation, onboarding preference preservation, learning/checkpoint persistence, XP idempotency, private drafts and projects, owner reviews, milestone and Arena APIs, and 22 page renders.
- Production browser: reproduced Get Started and Explore Skills failure; confirmed Sign In reaches OpenAI's login/sign-up screen; direct onboarding and its native link reached Explore.

No credentials were entered, no full production registration or signed-in journey was completed, and no physical-device test is claimed. The corrected entry route was tested in an isolated built Worker environment. The exact patched landing page has not been clicked in production because deployment is deliberately pending owner approval.

## Deployment status

Source fix only. Do not deploy without the owner's explicit approval. Production remains revision 37. After approval, publish the tested commit to the existing Site, then click the header, hero, and closing Get Started actions and Explore Skills in the deployed browser. Complete real signed-in acceptance using authorized accounts.
