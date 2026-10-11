# V29 learning experience increment

Starting point: production revision 30, source `ffca90ff236ed2ce759cfe0661e3de5ac76eb92e`. The checkout matched that saved revision; the production database retained its existing tables. No schema change was made.

## Implemented

- The dashboard now points to the next available lesson in Python or the next unfinished workshop in the other four practical tracks. It names the activity, explains its outcome, and links to the roadmap. Module assessments and completed paths continue to use their existing destinations.
- Learners without a primary path see a three-step Explore, Focus, Learn guide. The dashboard's optional Python question appears only when Python is the primary path.
- The dashboard tutor entry accurately describes guided resources and inactive live AI.
- Published lesson media may now use a reviewed YouTube ID with a transcript, alongside existing local video. The embed uses `youtube-nocookie.com`, loads only after a learner chooses it, and does not autoplay. Videos without a transcript, invalid IDs, or invalid local paths are excluded from the published catalog. No video was published in this increment.
- Focus, keyboard states, and the next-action card received targeted styling improvements. Existing colors and layout remain configurable through the established theme/brand files.

## Verified baseline and limits

The V28 tutor supplies contextual deterministic guidance, with live provider dispatch compiled off. The production `ai_usage` entry inspected was provider `none`, environment `guidance`, with no token usage. Billing checkout returns an unavailable response; no real payment integration is active. The production billing and AI settings tables were empty at inspection, so the server uses the safe default policies. The existing owner feedback inbox is for learner problems/suggestions. A dedicated sponsorship/partnership enquiry workflow does not yet exist.

Automated checks: TypeScript, targeted ESLint, curriculum validation, workshop validation, V28 tutor integration, V27 billing/entitlements, V26 evidence/account isolation, platform integration, and production build. See the completion response for actual results. The build's pre-existing large chunk warning remains.

No signed-in production browser session or physical-device acceptance was performed. The managed browser control plugin was unavailable in this workspace. The new dashboard action is covered by TypeScript/build and existing progression tests, but needs real learner visual acceptance on phone and desktop.

## Follow-up

Perform signed-in first-session and owner journey testing on phone and desktop, implement a dedicated private partnership enquiry queue with spam control and administrative reply workflow, review/produce first instructional videos, then perform a broader accessibility and visual pass. Live AI and payments remain separate approval and integration milestones.
