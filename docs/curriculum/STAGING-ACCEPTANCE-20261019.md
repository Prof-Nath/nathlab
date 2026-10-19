# NathLab private curriculum acceptance

19 October 2026 · THE BLUES

## Preserved source

The existing curriculum increment is preserved in draft PR #1 on `work/multi-skill-curriculum`, GitHub commit `6b3a869201b55285958bcc20534e1d1be5f9eb70`. Main was verified at `9b21dbf43190eaacf95c7fc5bcc76a96c52d8ea9`. Workspace maintenance removed the checkout. Source was restored from the supported Sites source repository, then the 21 changed PR files were retrieved at the exact GitHub SHA. The reconstructed tree matched `285e79741f694d14de61ad930fae19da074bef7f` exactly before staging-only changes.

Acceptance work uses a new branch, `work/curriculum-staging-acceptance-20261019`. No existing GitHub branch is overwritten and no PR is merged. This branch has a staging Site identity and must not be merged wholesale into production.

## Staging identity and boundaries

- Separate private Site: `appgprj_6ad5e0b84d788191a766219cf25f0b98`.
- Address: https://nathlab-private-staging.prof-nath.chatgpt.site
- Owner guide: https://nathlab-private-staging.prof-nath.chatgpt.site/acceptance
- Access was confirmed as custom with one explicitly allowed owner and no groups before publication.
- Separate Site provisioning owns its own `DB` D1 binding. Existing schema migrations initialize it; no production export, learner copy, seeded completion, XP, project review or certificate is included.
- Production Site `appgprj_6ab6ebb4d8348191af7ff384b69335c7` remains untouched. Its saved version number is 41; saved versions do not by themselves prove what is currently deployed. The owner-reported live revision 38 and any newer live deployment are protected.
- No production Site save/deploy, database mutation, payment activation, provider secret or AI activation is part of this sprint.

## Confirmed pathways

| Pathway | Existing workshops | Verified practical support |
| --- | --- | --- |
| Cybersecurity | 16 | Scope, systems, identity, triage, response, recovery and specialization; 16 transfer tasks, 32 formative cases, 6 milestone guides; two evidence classifiers and one bounded CSV calculator |
| AI | 17 | Framing, data, baselines, evaluation, grounding, oversight and experiments; 17 transfer tasks, 34 cases, 3 guides; 5 existing arithmetic simulations and optional core-Python practice |
| Web Development | 16 | HTML/CSS/JS, responsive layouts, forms, state, simulated responses and apps; 16 transfer tasks, 32 cases, 3 guides; existing editable preview and seven challenge packs |
| UI/UX | 16 | Task research, evidence, flows, wireframes, accessibility, state, usability and handoff; 16 transfer tasks, 32 cases, 3 guides; existing critique/prototype rehearsal workspaces |

Python remains Start Here plus 25 core modules and 83 stable lessons. Its authored curriculum and progress IDs are preserved. The existing 65 non-Python workshops and 285 graded questions are retained; this acceptance increment does not inflate counts or rebuild those pathways.

## Changes in this acceptance sprint

Added a persistent, accessible staging notice with a route to the owner testing guide. The owner-only `/acceptance` page links directly to representative exercises, advanced briefs, project workspaces, the read-only owner preview and the preserved Python roadmap. It explains how to prove a small signed-in learning loop, how to distinguish saved and unsaved work, and what each simulator actually does. The staging branch's canonical site URL follows the isolated Site rather than production.

Nath AI retains verified skill/module context, hints, misconception guidance and consented attempt sharing. It remains deterministic curriculum guidance; live model output is inactive. Existing pricing, Free/Pro policy, usage limits, assessment gates, streak and XP rules are unchanged. Checkout remains disabled. No new certification service or external accreditation claim is introduced.

## Owner access

Open the guide in a normal top-level Windows Chrome/Edge or Android Chrome tab. Sign in with the same ChatGPT account that owns this Site (the expected owner email is `ajibolaseyi.62@gmail.com`). This is ChatGPT-managed sign-in; the application has no password form. A service-access HTTP check is not an interactive owner session.

On the first visit, create only a fictional staging profile and choose a primary skill. Production learning records will not appear here. The owner preview can inspect advanced material without satisfying or bypassing learner gates. Use the normal learning route to test real staging progress.

If sign-in loops, record the address, time and browser, then retry in the browser's normal signed-in session. Do not share passwords, tokens or cookies. Private access is retained; no public fallback or embedded login workaround is authorized.

## Windows and Android checklist

1. Open `/acceptance`; confirm the private staging notice and owner guide appear.
2. Open Explore, choose one Primary Skill and return to the dashboard. Confirm Focus and roadmap agree.
3. Open its first workshop; inspect objectives, explanation, demonstration, guided steps, transfer exercise and two self-check cases.
4. Change the starter, use Hint and Ask Nath AI. Verify hints explain reasoning and do not pretend code/model execution or project approval.
5. Save the draft, reload, then sign out/in with the same account. Compare exact saved text and checkpoint progress.
6. Submit a wrong checkpoint answer. Confirm useful feedback, unchanged XP and intact draft. Pass with your own reasoning, verify the next gate, then retry and confirm XP does not duplicate. Check streak/achievement wording against recorded activity.
7. Web: edit HTML/CSS/JavaScript, run/refresh, inspect output, use Stop/Reset on disposable work, and try 360/768/1024 viewports. Test long titles, invalid inputs, keyboard focus, empty results and recovery.
8. Cybersecurity: classify the login and endpoint evidence. For the supplied CSV, expect six data rows = four valid unique + one duplicate + one rejected; edit a row and confirm old output clears before rerunning. No live targets are involved.
9. AI: compare deterministic arithmetic with your manual calculation, alter a threshold and inspect errors. Do not label the results model training or operational validation.
10. UI/UX: save critique/rationale/flow/test-plan fields, try the small prototype, download your artifact and mark participant evidence as synthetic unless real research occurred.
11. Submit fictional project evidence; inspect pending/revision/accepted states using owner review. Confirm later draft edits do not change accepted snapshots or invent portfolio achievements.
12. Inspect completion summaries and portfolio: checkpoints and accepted capstones are separate, credentials are not fabricated and external accreditation is not claimed.
13. Windows: keyboard-only navigation, visible focus, zoom/enlarged text, errors and long editor content. Android: portrait/landscape, keyboard-open scrolling, touch controls, dialogs and return navigation. First Python runtime load may require network access.
14. Two real learner accounts are not granted access by this sprint. Cross-account isolation has local automated fixtures; real hosted two-account acceptance requires an intentional access grant later.

## Verification and limitations

TypeScript, a framework build, curriculum/unit/component/API suites and a staging-specific HTTP fixture are run against this candidate. The result matrix is recorded in `STAGING-TEST-RESULTS.json`. Tests use fresh local D1 stores and synthetic identities; they do not write production or invent real users. All 65 workshop routes and canonical checkpoint answers are exercised, along with draft conflict/retry handling, XP idempotency, owner review, immutable evidence, portfolio isolation, disabled billing and hint boundaries.

Graphical browser infrastructure and physical devices are unavailable in this session. No local preview server or substitute browser installation was used. Actual Windows/Android layouts, touch interaction, Python runtime startup, keyboard/screen-reader behavior and ChatGPT sign-in continuity remain owner acceptance items. Hosted service-access checks, when available, establish reachability and selected authorization boundaries only.

Remaining gaps: live isolated security environments, actual Web backend persistence projects, real participant studies, external ML-library execution, captioned media completion, public portfolios, certificate issuance and full launch/legal acceptance. The course material remains a foundation series rather than a professional qualification or employment guarantee.

## Recommended next sprint

First repair any owner-reported access or learning-loop failure in this staging copy. Then observe one beginner per priority pathway completing a foundation project and inspect the resulting evidence. Prioritize the worst verified instructional obstacle before adding another skill or making a public launch decision.

## Verified publication receipt

Private staging revision 1 deployed successfully on 19 October 2026. The deployment service returned the exact address above, with deployment `appgdep_6ad5e2085b388191939dbd58ecdf61d6` and source commit `2157c028f5b08859e814cc94526eca2b457fe82b`. Its saved version ID is `appgprj_6ad5e0b84d788191a766219cf25f0b98~appgver_b6e50d4c57b081919200f0c8c191a3d9`.

Read-only hosted checks using supported private service access returned 200 for `/welcome`, Web workshop 1 and Cybersecurity workshop 15, all with the staging notice. `/acceptance` returned the expected 307 redirect to ChatGPT sign-in because service access supplies no visitor identity. `/api/account` reported `signedIn: false`; private project records returned 401. These checks verify deployed reachability and identity boundaries, not the owner's signed-in browser journey.

All 20 local suites passed after one fixture correction: the staging HTTP test must use `redirect: manual` to inspect the ChatGPT sign-in redirect rather than follow it into a dispatch-owned route unavailable in Miniflare. No application defect was hidden by this correction; the hosted redirect was verified separately. No unresolved automated test failure remains.

This publication receipt was added after deployment. The GitHub acceptance branch preserves the same application files plus these documentation updates; the deployed Sites source SHA above identifies the exact published archive. The post-publication documentation commit does not trigger another deployment.
