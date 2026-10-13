# NathLab recovery and continuation handoff

Checkpoint reverified on 13 October 2026 (Africa/Lagos). See `docs/PROGRESS-CHECKPOINT-2026-10-13.md` for phase status and testing limits. This file records what can be recovered without exposing secrets.

## Identity and deployment

- Existing Sites project ID: `appgprj_6ab6ebb4d8348191af7ff384b69335c7`
- Production URL: `https://nathlab.prof-nath.chatgpt.site`
- V32 career checkpoint: repository commit `40db310afddf30fa79c1a9cd72d9ab6affa1d600`, deployed as production revision 36
- Current production checkpoint: revision 37, commit `d1cf3d3880f636afc496292865f4311dac0bc828`
- Latest verified production: revision 38, navigation fix `e4b21a81e8c5656b1300f19451790b6624a06e63`
- Launch-sprint source is saved separately without deployment; read `FEATURE_ROADMAP.md`, `docs/LAUNCH-SPRINT-2026-10-13.md`, and `docs/GITHUB-RECOVERY.md`.
- Source hosting configuration: `.openai/hosting.json`
- Runtime: Node.js 22+, vinext/React, Cloudflare Worker, D1/Drizzle

The deployed source was recovered from the existing source repository after automated workspace maintenance removed the local checkout. Undeployed sprint commits may be newer than the production commit. Use the tracked-source ZIP and Git-history bundle delivered with the sprint report for code recovery. No production D1 data export or verified restore was created; source exports are not learner-data backups.

## Restore prerequisites

1. Obtain an authorized checkout of the existing Site source repository.
2. Use Node.js 22 or newer and the repository lockfile.
3. Install with `npm run install:ci` in the supported Sites environment.
4. Confirm `.openai/hosting.json` still points to the existing project. Never create another project for a normal update.
5. Configure environment values through Sites. Do not commit secrets.
6. Run the checks below and build the exact commit before saving and deploying a Site version.

## Database and storage

The D1 binding is named `DB`. Drizzle schema is in `db/schema.ts`. Ordered migrations are `drizzle/0000_*.sql` through `drizzle/0011_*.sql`. They cover profiles, learning progress, rewards, preferences, feedback, notices, module assessments, projects, milestones, billing foundations, Arena/labs/portfolio evidence, and Nath AI policy/usage. Inspect the migration ledger before applying anything. Production restore requires a verified provider export or snapshot; the repository alone does not contain learner data.

No general learner file-upload store is introduced by V32. Static assets are under `public`; Pyodide runtime files are vendored under `public/vendor/pyodide`.

## Environment variable names

Application-level public configuration currently uses:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_OPPORTUNITY_CHECKER_URL`

The runtime also uses Cloudflare/Sites build variables. List names from the deployment configuration, keep values out of tickets and documentation, and never copy credentials into browser code.

## Build and verification commands

```bash
npx tsc --noEmit
npx eslint app/feedback/feedback-hub.tsx app/api/v1/portfolio/career/route.ts app/portfolio/career-panel.tsx app/portfolio/page.tsx lib/portfolio/career.ts components/learning-note.tsx components/instructional-visual.tsx lib/learning/lesson-notes.ts
node scripts/verify-v32.mjs
node scripts/verify-platform.mjs
node scripts/verify-v26.mjs
node scripts/verify-v30.mjs
node scripts/verify-curriculum.mjs
node scripts/verify-drills.mjs
node scripts/verify-arena.mjs
node scripts/verify-ai-python.mjs
node scripts/verify-workshops.mjs
node scripts/verify-practical-v25.mjs
node scripts/verify-media.mjs
node scripts/verify-learning-ui-state.mjs
npm run build
```

## Verified feature boundary

Implemented and automated-test covered: account-scoped learning state, progression, project drafts/submissions and owner review, XP idempotency, Python drill/Arena fixtures, five workshop tracks, feedback, private portfolio evidence, billing and Nath AI foundations, motivation, avatars, referrals, and the private V32 career-preparation panel.

Partially verified: responsive layouts and authenticated production journeys. Source styles and automated route renders pass, but no authorized signed-in production test account or physical phone was used in V32.

Not active: real payments, public portfolio links, automatic LinkedIn posting, credential verification registry, full multilingual translation, complete instructional visual coverage, produced course videos, and an owner-approved paid Nath AI provider.

## Assets and approvals

The repository contains `public/images/welcome-guide.png`, `public/images/python-lesson-preview.jpg`, the current favicon, and code-rendered avatar choices. The original owner-supplied avatar reference files are not present in the tracked asset inventory. The Path, The Signal, and The Proof are proposals; final logo adoption remains pending owner approval.

## Immediate next work

1. Conduct authorized signed-in acceptance with two isolated learner accounts and one owner test account.
2. Inspect the five new instructional diagrams at phone, tablet, and desktop widths.
3. Continue reviewed visual coverage for high-difficulty lessons, recording each reviewed lesson in `docs/VISUAL-LEARNING.md`.
4. Produce and review video scripts before rendering or publishing any media.
5. Design public portfolio snapshots and credential verification only after privacy, revocation, and issuance rules are approved.

## Reusable continuation prompt

> Continue from the existing NathLab Site and the exact current Git HEAD. Read `.openai/hosting.json`, `docs/RECOVERY-HANDOFF.md`, and `docs/VISUAL-LEARNING.md`. Verify the deployed Site revision before editing. Preserve all IDs and learner data. Run the documented tests, complete the next highest-priority reviewed visual or acceptance task, commit it, and deploy only to the existing Site. Do not activate payments, paid AI, public portfolios, credentials, or a new logo without explicit owner approval.
