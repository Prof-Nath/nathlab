# Windows owner and learner acceptance · isolated local workflow

16 October 2026. This is a loopback-only preview of the existing application, not a production deployment or actual ChatGPT OAuth test. Use only fictional work. There is no identified hosted staging URL in the accessible Sites inventory. Development revision 39 is saved, not deployed; production revision 38 remains separate. Later source commits from this preparation are included when you clone current `main`.

## 1. Prepare a fresh checkout

Install Git for Windows and Node.js meeting `package.json` (`>=22.13.0`). Use PowerShell. Authenticate Git through its normal GitHub browser/credential-manager flow when prompted; never paste credentials into chat. Use a new folder, not a checkout containing real local work, custom environment files or old database state.

```powershell
node --version
git --version
git clone https://github.com/Prof-Nath/nathlab.git nathlab-owner-acceptance
cd nathlab-owner-acceptance
git status --short
git rev-parse HEAD
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
npm run preview:setup
npm run preview:local
```

The pnpm version is pinned by this repository. Installing dependencies requires an internet connection and disk space; no payment provider or paid service is activated. If pnpm is already installed at that exact version, omit the global install. PowerShell blocking `npm.ps1`/`pnpm.ps1` can be avoided by using `npm.cmd`/`pnpm.cmd`; do not weaken machine-wide execution policy. If installation fails, keep its exact error and stop rather than changing dependencies/lockfiles.

Keep the terminal open and use its printed local URL, normally `http://127.0.0.1:5173`. The start script fixes loopback hosting and sets acceptance mode only in the child development process. It refuses this managed Work environment's profile; its supported preview/browser supervisor is unavailable here, so the local browser steps were not performed in Work or on physical Windows.

`preview:setup` applies migrations only through Wrangler `--local`, with a generated config containing a placeholder database ID. It is idempotent and does not reset local records. Application storage is **`.sites-runtime/local-acceptance/.wrangler/state`**, separate from the ordinary `.wrangler/state` and all hosted storage. No R2 binding is declared. Neither `.openai/hosting.json` nor production bindings are changed. The generated config is checked before each operation; unknown actions/remote options are rejected. Do not edit it or add live environment secrets. The preview does not access production learner rows.

## 2. Open three disposable fixture sessions

Use three separate browser profiles or independent browser applications; ordinary tabs in one profile share the identity cookie. On the printed local origin, open:

| Session | Local path | Purpose |
| --- | --- | --- |
| Owner | `/signin-with-chatgpt?profile=owner&return_to=%2Fadmin%2Fpreview` | Read-only curriculum/assessment/project inspection |
| Learner A | `/signin-with-chatgpt?profile=learner-a&return_to=%2Fmy-learning` | Fresh learner and normal progression |
| Learner B | `/signin-with-chatgpt?profile=learner-b&return_to=%2Fmy-learning` | Separate saved work and denial of owner access |

These are three predefined **simulated development identities**, not created ChatGPT accounts. Owner is the pre-existing development-only `local_seedy` policy; A/B have distinct IDs/emails under `sites.test`. Selecting an arbitrary identity is rejected. Ordinary portable dev retains only its original owner fixture; A/B require `preview:local`. Managed/hosted authentication is unchanged. A local fixture cookie is deliberately selectable by the owner running the machine; it is not a security boundary against that machine's operator and cannot establish real-account authentication acceptance.

Use `/signout-with-chatgpt?return_to=%2F` to sign out. Close/reopen the browser profile, return and sign in to the same fixture to check saved work. The local session cookie is not a real OAuth callback/credential. Actual sign-up, provider consent/callback, expired hosted sessions and secure cross-device login remain untested until isolated hosted staging and authorized real disposable accounts exist.

## 3. Bounded owner/learner sequence

Record source SHA, date, browser/version, screen size, session, steps, expected result and actual observations. Leave every item PENDING until a human performs it. Local component/CLI checks do not pre-fill a browser result.

1. **A:** sign in, complete profile/onboarding, explore skills, choose Python, open Start Here. Verify the dashboard and next lesson; exploring cybersecurity must not silently switch primary skill. Save a small draft, refresh, sign out/in and reopen the same lesson.
2. **A:** run a wrong Python attempt, inspect actual output/error and local hints; edit, Run, Stop, cancel Reset, confirm Reset, and retry. Download must retain the unsaved account warning. Save draft should clear it; Check drill and reasoning/checkpoint should award legitimate progress/XP once. Repeat completion and check no duplicate award. A current streak may require another real calendar day; do not fabricate it by changing clocks or data.
3. **B:** sign in separately, choose a primary skill and save visibly different fictional work. Verify B does not see A's draft, progress, private portfolio or project history. Owner routes/API must deny B. Record direct denial in supported browser developer tools only on this local origin; do not reuse spoofed authentication headers as evidence of a real login.
4. **Owner:** inspect all six new diagrams and all six guided project plans. Select Python modules `python-repetition-2`, `python-mappings-5`, `python-files-10`, and cybersecurity workshops 2, 5 and 8 in `/admin/preview`. Expand hints/criteria and run supported local preview drills. Confirm no XP, streak, checkpoint, project submission or conversation is created by preview. Database schema is initialized locally; do not seed fake completion to bypass gates during manual acceptance.
5. **A/B:** through normal prerequisites, test a Python assessment, a fictional defensive workshop/lab and one project save/submit/review/revision. For full advanced projects, the owner can inspect read-only content immediately; learner submission is a separate gated journey and must not be marked accepted just from owner inspection. Preserve the six project completion/portfolio criteria in the prior sprint report.
6. **Tutor:** ask for a hint, explicitly choose whether to share an attempt/feedback, retry a failed request and inspect private history/deletion. Only deterministic curriculum resources/static error prompts are available. No live model, provider cost or fabricated execution diagnosis should appear.
7. **Keyboard/mobile:** test all controls with Tab/Shift+Tab/Enter/Escape, visible focus, labels, lesson menu, diagram/text order, horizontal scrollers and project text fields. Test a narrow browser viewport separately from physical Android. Check light/dark contrast and errors. Record actual TalkBack/NVDA results separately; no screen reader or physical-device test was performed here.

Exact lesson IDs, diagram locations, guided projects and local/browser distinctions are in `LEARNING-QUALITY-PROJECTS-SPRINT.md`. The preserved permanent Free policy and normal progression remain in force. Do not enable billing, trials, AI or real integration to make this checklist pass.

## 4. Stop, export and verify an isolated restore

Stop the local dev server with **Ctrl+C** before backup. In the same folder:

```powershell
npm run preview:backup
npm run preview:restore-check
```

Backup writes a uniquely named SQL export plus SHA-256 receipt under `.sites-runtime/local-acceptance/backups`. Restore-check uses that receipt and a **new** directory under `.sites-runtime/local-acceptance/restores`, verifies table/schema/data/index/trigger hashes and foreign keys against the captured snapshot, and leaves the original database untouched. It never redirects the running app to the restore. There is no production, remote or reset action. If the checksum or comparison fails, keep the evidence and stop; do not edit the receipt to force success.

These exports are **unencrypted local fixture data**. Keep them private, out of Git and out of chat; use no real learner information. The workspace is already ignored by Git. A fresh clone starts another independent local environment; the scripts never automatically delete an existing environment. Retain or remove the entire disposable checkout manually only after confirming it contains no work you need.

This sprint verified the local CLI/middleware path, all 24 application tables plus migration history, Unicode/newline project data, indexes, constraints, checksum rejection and unchanged source data. It did **not** verify a physical Windows browser, Cloudflare account permissions, a hosted backup, R2 recovery or production restore. Source Git history is separate from learner-data backup.

## 5. Hosted beta remains blocked

An operator must supply a restricted staging URL, genuine sign-in sessions and independently identified database/storage bindings. Separately provide a confidential production backup and isolated restore proof, approved privacy/Terms/age/retention/media decisions and a deployment/rollback plan. Do not invite users to production or publish a new version based solely on these local tools. See `SAFE-ACCEPTANCE-READINESS.md` for the GO/NO-GO decision and exact owner actions.
