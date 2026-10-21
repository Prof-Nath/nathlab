# Landing-root recovery — owner review checkpoint

Date: 21 October 2026. No deployment or production changes made.

## Verified source and cause

Production is version 41, source `9b21dbf43190eaacf95c7fc5bcc76a96c52d8ea9`.
Version 35 and its archive remain preserved, source `f9f6e2e758f4c15efe15213bca2d9c132d8a617c`.
Both version 35 and the current production root use the same account-dependent
page: account loading/error blocks the introduction; signed-in visitors get the
learner dashboard. The landing component was not deleted. Private staging v5
uses the same condition. HTTP GET of both deployed roots returned 200 with the
initial account-loading shell; that is not evidence of successful hydration.

## Implemented, not deployed

- Root always renders the existing PublicLanding, with no account dependency.
- Existing learner dashboard retained at `/dashboard`; no progress schema or
  data changed. Dashboard handles loading, retry and sign-in explicitly.
- Get Started returns focused learners to `/dashboard`; new learners still go
  through the existing profile/welcome/explore steps and dispatch-owned sign-in.
- Focus-choice actions, primary dashboard navigation and acceptance-guide link
  use `/dashboard`. Root/brand links still open the introduction.
- Existing hero, Explore/Focus, five pathways, How It Works, practical work,
  About, FAQ, sponsor/partner links and THE BLUES attribution retained.
- Learn → Build → Prove → Connect → Grow retained. Added an explicit Contact
  anchor in the existing contact area and desktop/mobile navigation.
- Central brand config and existing logo unchanged. No rebranding or copied
  learner data. No payments, AI provider, registration or policy changes.

## Verification

TypeScript and production build pass. Actual packaged Worker route checks pass:
anonymous and synthetic signed-in root renders include the complete landing
content without an account-loading gate; existing dispatch sign-in return,
fresh/profile/focused routing across five paths, forged query rejection,
private no-store redirects, destination rendering and zero progress/account
writes. Learner structure (13 routes), usability component and final beta
security checks pass. All authenticated automated checks use isolated synthetic
accounts, not hosted real sign-in.

Managed graphical preview failed its health check. A stale local Vinext lock
was cleared only after supervised stop and confirming its PID absent; retry
still timed out. Blue Studio's supervisor later reported a running preview but
the supported cloud browser received ERR_CONNECTION_REFUSED. No alternate
browser network, security bypass or fake screenshot was used. A new graphical
screenshot and physical mobile/desktop verification remain pending.

## Existing addresses — unchanged deployments

- Production: https://nathlab.prof-nath.chatgpt.site/
- Owner-private staging: https://nathlab-private-staging.prof-nath.chatgpt.site/

These are existing live URLs, not deployment receipts for this repair.
Owner authorization is required before publishing this source to staging or
production. Production must not be rolled back to v35: current curriculum and
learner data are to be preserved.

## Owner acceptance after authorized private deployment

1. Open root signed out, then signed in: introduction appears in both cases.
2. Check 360–412 px portrait and desktop widths, menu/FAQ/Contact/pathway links.
3. Get Started → normal ChatGPT sign-in → existing learner dashboard, or new
   learner setup. Sign-out returns safely to root. No external registration opened.
4. Confirm existing primary skill, saved drafts, progress and XP unchanged.
5. Inspect approved logo, all original sections and journey text; capture a
   current desktop and Galaxy A14 screenshot before approving production.
