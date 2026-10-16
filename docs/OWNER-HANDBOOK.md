# NathLab owner handbook

This handbook describes controls that exist in the current repository. NathLab is a temporary configurable product name. Nath AI remains the tutor name.

## Owner access

Owner authorization is enforced by the existing server-side owner policy. Owner pages live under `/admin`; normal learners must not be given owner configuration or review permissions.

Current owner surfaces include:

- `/admin` — overview
- `/admin/preview` — read-only curriculum preview
- `/admin/projects` — submitted project review
- `/admin/feedback` — learner feedback and partner enquiries
- `/admin/media` — lesson-media status
- `/admin/tutor` — Nath AI policy and usage state
- `/admin/billing` — plan configuration, grants, and billing state

Preview Mode must remain read-only. It must not award XP, pass checkpoints, alter streaks, or create project evidence.

### Sprint 1 preview navigation

Open `/admin/preview`, then choose one of the five visible path cards. Use the path selector and module buttons to inspect every authored lesson/workshop, project rubric and Python assessment. The teaching notes and five original diagrams are now visible here too. The standalone **Practical labs** view includes all three defensive investigations and six AI prompt exercises; **Introductions and samples** includes all ten catalogue subjects. A sample is not a full course. **Media** separates actual published videos from unproduced briefs; `/admin/media` is also in the owner menu.

Direct selection URLs are supported, for example `/admin/preview?skill=ai&module=ai-workshop-5`, `/admin/preview?lab=lab-cyber-auth` and `/admin/preview?introduction=sql`. Server authorization is required on both the page and the preview API; a query parameter or client flag cannot grant ownership. Wrong-path IDs fail closed.

Run/check/reset in Python, Web and design preview workspaces are local. Lab checks send an unsaved artifact to an owner-only, same-origin endpoint using the existing rule checker; the endpoint does not save drafts, submissions, tutor questions, XP or passes. Preview Nath AI offers local progressive curriculum hints only. No provider is activated. Edits are temporary and should be copied/downloaded before leaving.

The explicitly labeled **Learner Mode** link leaves preview. Normal account locks, saving, XP and prerequisites apply there. It is not a read-only owner shortcut.

## Curriculum and lesson editing

Python curriculum definitions are in `lib/learning/curriculum.ts` and drill fixtures are under `public/drills`. Cross-track workshop content is in `lib/paths/workshops.json`, with privileged checkpoint answers served only through authorized server routes. Preserve all published IDs because progress records reference them.

Use `docs/COURSE-AUTHORING.md` for course conventions and `docs/VISUAL-LEARNING.md` for diagrams. Run the curriculum, drill, Arena, workshop, and build checks before publishing.

## Exercises and assessments

Python drills use the local Pyodide worker under `public/drills`. It is suitable for learning practice; it is not a secure, cheating-resistant server assessment environment. Arena privileged cases remain server-controlled. Web previews retain their sandbox and restrictive resource policy. Never move answer banks into public client data.

## Projects, reviews, and career evidence

Learners save project drafts and submit immutable versions. Owner review is separate from automated checks. The private career panel includes only accepted submissions with complete stored review checks. A submission does not become a verified achievement merely because it was opened or submitted.

There is no public portfolio publishing or credential-issuance registry in this release. LinkedIn preparation is manual and learner-controlled.

## Nath AI

Nath AI uses the provider-independent architecture described in `docs/V28-NATH-AI.md`. The owner tutor page shows the configured policy and usage records. Keep provider keys on the server. A model provider must not be enabled or spending limits raised without an owner-approved cost and privacy review.

## Feedback and partner enquiries

The public `/feedback` and `/partners` flows store private enquiries for the signed-in learner and owner queue. Reply and status changes occur through the authorized feedback API. Keep enquiry content private and do not treat an enquiry as a partnership agreement.

## Plans and subscriptions

`docs/V27-ACCESS-AND-BILLING.md` describes the entitlement system. Payment routes remain disabled until a verified merchant provider, webhook validation, legal terms, and explicit owner approval are in place. Never store raw card data.

## Branding and external links

Brand values live in the central brand configuration. The Opportunity Checker URL is configured with `NEXT_PUBLIC_OPPORTUNITY_CHECKER_URL`. Do not infer or transfer identity through that referral link. The logo directions remain proposals; no deployed logo or favicon should change without owner approval.

## Deployment and recovery

Build with `npm run build`. Publishing uses the existing Sites project ID in `.openai/hosting.json` and the established Sites workflow. Do not create a replacement Site. Apply D1 migrations in numeric order and never replay a production migration blindly. See `docs/RECOVERY-HANDOFF.md` before maintenance or handoff.

## Sprint 2 teaching and pilot controls

Sprint 2 delivered 19 teaching-note placements. The current learning-quality sprint extends this to 25: five original visuals plus 20 focused topic diagrams. Learner and owner views use the same definitions. New diagram data lives in `lib/learning/concept-diagrams.ts`; `components/concept-diagram.tsx` renders labelled SVGs and text alternatives. Additive teaching notes, worked examples and traces live in `lib/learning/focused-lesson-notes.ts`. Preserve stable IDs and task contracts when editing.

Run `node scripts/verify-instructional-content.mjs` for diagram geometry, placement, executed examples and pilot fixtures, then build before `node scripts/verify-teaching-feedback.mjs` and the existing owner/progression/project tests. Incorrect workshop feedback uses safe conceptual prompts in `lib/paths/teaching-feedback.ts`. Task-specific Python hints are in `lib/learning/practice-guidance.ts`; these do not change scoring.

Three original recording packages are in `docs/video-pilot/`. They include narration, scene directions, demonstration fixtures, transcripts for planned narration and draft VTT timings. They are not actual recordings or published captions. Retiming, actual-media checks and separate publishing approval remain required. The media page correctly remains zero published / 30 planned. See the Sprint 2 handoff for exact lesson locations and the acceptance checklist.

## Sprint 3 acceptance and recovery handoff

Use `docs/OWNER-ACCEPTANCE-CHECKLIST.md` to record actual fresh/returning learner, two-account, owner, Android, keyboard/screen-reader and network acceptance. All manual checks remain pending. Local fixture identities do not test the real ChatGPT registration/OAuth flow. Use a separately provisioned test deployment and separate database; do not invent production learners.

Python's mobile Lessons menu now uses the existing modal Sheet primitive; the desktop sidebar remains available. Shared learner pages have a skip link and one focusable main landmark. New diagrams can be scrolled on phones and retain full text explanations. Web code input disables automatic capitalization/correction. Nath AI private-history loading can be retried in the same dialog without discarding typed work; live AI remains inactive.

Run `verify-learner-usability.mjs` (component fixtures), `verify-learner-page-structure.mjs` (after build) and `verify-video-pilot-kit.mjs`, alongside existing regressions. These checks do not establish physical-device, assistive-technology, authenticated browser or caption synchronization acceptance.

The variables pilot now has eight original SVG scenes and an executable demo in `docs/video-pilot/variables-kit/`. Follow its `RECORDING.md` before recording; the caption tool requires measured timings and refuses overwriting. No voice/audio/video is supplied. The other two scripts remain queued until this pilot is recorded and reviewed.

Production D1 backup and isolated restore are not available through the exposed inspection controls. `docs/DATA-RECOVERY-READINESS.md` gives the precise supported-operator handoff. Keep source backup distinct from learner-data backup. No deployment or production restore is authorized by this handbook or a passing test.

## Sprint 4: current public-beta decision

Read `docs/SPRINT-4-READINESS-GATES.md` before planning release: 0 mandatory gates PASS, 1 FAIL and 6 BLOCKED. No new application defect, recording or real-user/device acceptance is claimed. `docs/SITES-OPERATOR-HANDOFF.md` identifies the concrete supported-access, isolated testing and safe recovery assistance to request. The existing manual acceptance checklist remains pending; production remains revision 38.

## TinyFish preparation · 15 October 2026

TinyFish is now connected; no automation spending is authorized. Complete owner/editor inventory discovery found no identified NathLab staging Site. The existing production Site is public revision 38, with no preview URL; source declares D1 but no R2. `docs/TINYFISH-ACCEPTANCE-PREPARATION.md` records the minimal A/B sequence, authentication stop conditions and a $0.738 estimate under small step/time budgets. The tools expose no dollar cap, so the strict total $1 ceiling must be proven enforceable before a paid run. Request the concrete operator staging plan first. No login setup, account creation, test run or deployment was performed.

## Monthly subscription and optional Opportunity Checker connection

The owner-confirmed price is ₦2,250 **per month**. The introductory trial draft defaults to 7 days; `/admin/billing` can prepare 1–30 days using existing owner authorization and revision/audit protection. Old saved policies default to 7 days without a database rewrite; saving an omitted duration preserves the current saved duration. Source defaults do not overwrite saved prices. This page cannot enable billing or trials.

The proposed safest trial is card-free and non-renewing. It expires to Free; a later paid monthly subscription requires a separate disclosed authorization. Cancellation of an eventual verified paid renewal must retain access through the verified period and preserve the Free account/progress. Real provider checkout, cancellation/refund and trial activation are blocked until tested and separately approved. Never describe the internal test-only claim helper as an available learner trial.

Read `docs/MONTHLY-SUBSCRIPTION-REVIEW.md`, `docs/BLUES-INTEGRATION-CONTRACT.md` and `docs/BLUES-FEATURE-REGISTER.md`. Optional linking is disabled; neither a matching email nor a schema-valid upload proves ownership or verified achievement. No new connection UI, shared account or certificate exists. The existing data-free referral link is preserved.

Owner review checklist: confirm monthly disclosure and prepared 7-day terms in local `/billing`; inspect 30-day draft configuration without changing production; review the card-free opt-in proposal and chosen merchant sandbox plan; supply isolated staging and authorized two-learner/owner secure sessions; approve privacy, identity and revocation/retention policies; verify backup/restore; complete actual provider sandbox and authenticated cancellation/expiry/Free fallback tests before requesting any live activation. No new deployment is authorized.

## Learning quality and guided projects · current source

`docs/LEARNING-QUALITY-PROJECTS-SPRINT.md` lists the six new diagrams and six guided project plans with exact route/selection links. Plans are available in the real lesson/project flow and owner preview, without any additional XP, assessment or credential claim. Local error-reading prompts are deterministic; Nath AI still has no live model. Downloading Python now preserves the unsaved warning until an actual account save succeeds. Mobile project code/link fields disable autocorrection/capitalization; workshop notes use readable base-size text.

A saved non-deployed Sites version has no new hosted learner/owner preview URL. For read-only owner content review without deployment, use a fresh local portable checkout and its existing loopback-only simulated sign-in. This is a local fixture identity, not actual OAuth acceptance; do not alter hosted owner authorization or inject browser identity headers. Exact steps and remaining authenticated staging/device checks are in the sprint report. Production stays revision 38.

## Safe local acceptance and legal review · 16 October 2026

Use `WINDOWS-LOCAL-ACCEPTANCE.md` and the `preview:setup`, `preview:local`, `preview:backup`, `preview:restore-check` npm scripts in a fresh portable checkout. Acceptance storage is separate from normal local dev and hosted storage. Predefined owner/A/B cookies are local fixture tools, not secure real accounts. No production permission is bypassed; fixture cookies are rejected by the built hosted worker. Stop the server before making a local backup. Never commit local database/export files or use real learner data in this workspace.

`SAFE-ACCEPTANCE-READINESS.md` records a NO-GO invited-beta decision: local recovery is verified, production recovery and real browser/device acceptance are not. `legal/INVITED-BETA-REVIEW-PACKET.md` is for owner/legal approval, not published Terms or compliance clearance. No separate staging URL, invitations, live billing or production deployment is included.

## LinkedIn preparation and owner counters · 16 October 2026

Read `LINKEDIN-SHARING-SPRINT.md` for exact scope, official products/permissions and local acceptance steps. Learners save/remove a private URL in `/profile`, then prepare owner-accepted project evidence in `/portfolio#career-profile`. Generated copies omit private README text, submission IDs and repository URLs; repository inclusion is a separate explicit learner choice. Custom drafts are session-only and survive tools edits. Copy failure exposes selectable fallback text. Copying/opening LinkedIn never posts automatically. Removing a URL here cannot delete an external post.

The `/admin` career-preparation counters aggregate existing opted-in on-site navigation clicks only. No LinkedIn profile-view identity, publishing success, inbound attribution or conversion is inferred. Existing named internal activity is still governed by profile analytics consent and withdrawal; it is not anonymous tracking. OAuth, API posting, public portfolio URLs and issued credentials are unavailable. Do not paste secrets into chat or configure credentials to bypass the missing secure OAuth implementation. Future OIDC and posting need separate product provisioning, scopes, privacy approval, isolated staging and security tests. Opportunity Checker linking stays disabled; production revision 38 is unchanged.
