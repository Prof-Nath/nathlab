# LinkedIn and portfolio sharing · 16 October 2026

Starting GitHub/Sites source: `c828d39bd3906dd4934c38be797b2292de2062e8` (50 commits), saved development revision 40. Production stays revision 38. This is a source-only integration increment, not beta clearance or deployment. The delivery message records the resulting canonical commit and saved version; this file cannot contain its own commit hash.

## Implemented scope

- `/profile#linkedin-profile`: existing optional private field is editable/removable. Explicit Remove clears the form; Save persists removal. Shared server/client validation canonicalizes HTTPS LinkedIn `/in/` URLs to `www.linkedin.com`, rejects foreign hosts, nondefault ports, credentials, tracking/query/fragment parts, encoded separators/control characters, excessive lengths and malformed URLs. No profile existence or identity verification is implied. Existing stored fields are not bulk rewritten; unsafe legacy values are not rendered as external links.
- `/portfolio#career-profile`: existing owner-accepted immutable project versions remain the only reviewed career evidence. Default descriptions now contain real paragraph breaks and exclude private README excerpts, internal submission identifiers and repository URLs. No code, feedback or project files are posted. The authenticated private evidence API and its identifiers remain available for inspecting one's own review history.
- Custom descriptions survive tools edits; clearing a description no longer resurrects generated text. An explicit Use generated description action restores it. Copy failures expose the exact requested text in a labelled read-only field for manual copying.
- A learner must separately choose to include the submitted repository URL and confirm its public/safe status in the copied post. This checkbox neither changes repository visibility nor proves it is public. Deselecting excludes it from subsequent post copies. The learner reviews/edits text, copies it, opens LinkedIn, chooses an audience and publishes there manually. No external action occurs on load. No LinkedIn JavaScript SDK, scraper, token exchange, API post or password collection exists.
- `/admin`: today's existing consented internal-link click aggregates now include portfolio navigation, career preparation and LinkedIn URL settings. Counts describe repeated on-site actions only. Existing optional analytics consent, server checks, owner authorization and withdrawal anonymization remain intact. External opening/posting, profile views, inbound referral attribution and conversions are not tracked. No external URL, submission ID or copied text is an analytics target. Recent opted-in activity retains its existing disclosed owner-visible identity behavior; this is not an anonymous-analytics product.
- The Privacy page explains preparation, per-copy choices, URL removal and the distinction between removing a saved link and deleting a post on LinkedIn.

## Explicitly unavailable

There is no public NathLab portfolio publishing endpoint or issued-certificate registry. Private `/portfolio` URLs must not be advertised as public shares. Practice completion, an owner rubric review and self-declared tools are not accredited qualifications or externally endorsed credentials. No certificate sharing button or invented certificate URL is added. Selective public snapshots and eligible issued-credential sharing remain planned until issuance, verification, publication consent and revocation contracts exist.

The NathLab–Opportunity Checker consent contract, disabled linking and existing data-free referral are unchanged. No email matching, new shared identity, automatic portfolio export or Passport import was enabled. The permanent Free tier, proposed ₦2,250/month plan, disabled billing/trial activation, Nath AI controls, curricula and progress contracts are unchanged.

## Official LinkedIn capabilities and owner actions

Official references checked 16 October 2026:

1. [Sign In with LinkedIn using OpenID Connect](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2): `openid` authenticates, `profile` retrieves lite profile, `email` retrieves email. Product access is provisioned/requested in the Developer Portal. LinkedIn explicitly says OIDC does not verify user identities. A future linking flow should minimize scope, avoid email unless needed, and never merge accounts by matching emails.
2. [Share on LinkedIn](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin): posting on a member's behalf needs their authorization and `w_member_social`, provisioned through the Share on LinkedIn product. Sign-in is not posting permission. API/version requirements must be revalidated when implementation is authorized.
3. [Share plugin](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/plugins/share-plugin): an official SDK-based option exists, subject to plugin terms. It is not embedded here because the current portfolio is private and external scripts must not receive private page context implicitly.
4. [Website share metadata](https://www.linkedin.com/help/linkedin/answer/a521928): future explicitly public snapshot pages need appropriate Open Graph tags and permitted preview media. Do not expose private evidence to satisfy crawler requirements.

Source inspection found no LinkedIn OAuth routes/token storage. A read-only Sites environment inspection found revision 0 and no configured variable keys. This does not establish whether the owner separately has a developer app. OAuth and API posting remain disabled; adding credentials alone cannot enable an unfinished implementation.

Before authorizing an OAuth implementation, the owner must supply a properly owned developer app and provisioned products, approved privacy/terms and redirect URLs on isolated staging; authorize precise scopes and retention/revocation terms; arrange secure server-side secret configuration (never chat/source); and approve a bounded implementation/test pass. It must bind consent to an already authenticated NathLab account, protect state/nonce and callbacks, validate token signature/issuer/audience/expiry, prevent account takeover/duplicate linking, protect stored tokens, support local disconnect/provider revocation, and pass isolated negative/security tests. No credentials should be collected in chat. API posting requires a separate explicit per-post review/authorization and its own product permission.

## Verification and owner acceptance

Automated commands for this increment:

```sh
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run build
node scripts/verify-linkedin.mjs
node scripts/verify-v32.mjs
node scripts/verify-connection-contract.mjs
node node_modules/eslint/bin/eslint.js app/portfolio/career-panel.tsx app/profile/profile-form.tsx app/admin/page.tsx app/privacy/page.tsx lib/portfolio/career.ts lib/portfolio/linkedin.ts lib/validation.ts scripts/verify-linkedin.mjs
```

Results for the delivered source: TypeScript PASS; production build PASS; `verify-linkedin.mjs` PASS; `verify-v32.mjs` PASS; `verify-connection-contract.mjs` PASS. Targeted lint of career UI, Privacy, both portfolio helpers, validation and the new test PASS. The full requested changed-file lint invocation reports two pre-existing `react-hooks/set-state-in-effect` errors: `app/admin/page.tsx:56` and `app/profile/profile-form.tsx:17`. Running lint on each starting-commit file reproduced the same error. Both changed files pass with only that rule disabled for a diagnostic invocation; no lint suppression or unrelated hook rewrite was committed. Existing build warnings remain: >500 kB client chunks, Vinext unknown static route classifications, proxy/npm environment and plugin timing notices. No new dependency or migration was introduced.

The LinkedIn suite uses component handlers and a new ephemeral Miniflare database. It checks private defaults, paragraph breaks, custom-draft retention/empty/reset, repository inclusion and withdrawal, denied clipboard fallback, URL validation/edit/removal, unauthenticated/cross-account/origin boundaries, consented internal click aggregates, analytics withdrawal, owner-only metrics and no XP. The existing career suite covers accepted-version eligibility, account isolation, malformed/unreviewed evidence rejection and absence of issued credentials. These fixtures are not real ChatGPT or LinkedIn authentication, browser publication, Android, keyboard focus or screen-reader acceptance.

Use `docs/WINDOWS-LOCAL-ACCEPTANCE.md` on a fresh local checkout for owner testing without production. Local fixture identities are not secure hosted staging or OAuth acceptance. Check:

1. As local learner A, save/edit/remove a valid URL; reject a foreign-host/tracking URL. Reload and verify persistence. Learner B must see only their own field.
2. Submit synthetic project evidence and use local owner review to accept a version. A sees it in the career selector; B does not. A later unreviewed edit must not replace accepted evidence.
3. Edit a description, then tools; confirm the description survives. Clear/reset it. Copy each draft; confirm paragraph breaks and no private README/ID. Repository is absent until explicitly selected, and absent again after deselecting.
4. Deny clipboard permission and copy the complete fallback manually. Check mobile wrapping, keyboard order, checkbox/textarea labels, focus/status feedback and link opening. Do not publish synthetic evidence on a real LinkedIn profile.
5. Opt into analytics and follow internal portfolio/settings links; owner counts increase. Turn consent off and verify collection stops and prior identity is removed. Do not interpret counts as actual LinkedIn publishing/views.
6. Verify no public portfolio/certificate/OAuth claim, no automatic external request, no Opportunity Checker sharing and no payment activation.

No authenticated browser, physical-device, screen-reader, LinkedIn post or real OAuth acceptance is claimed. Hosted staging, production backup/restore and legal readiness blockers in `SAFE-ACCEPTANCE-READINESS.md` remain; invited beta remains NO-GO. No paid automation, new services, production data access or deployment was performed.
