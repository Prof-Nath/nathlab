# Owner handoff: unblock NathLab acceptance and recovery

Updated 16 October 2026. This is an unsent request/checklist for the owner and authorized Sites operator. It does not authorize deployment, resource creation, production restore, migration, billing or paid-service activation.

## Where to take it

Use the existing Sites management/support channel. If no Sites operator route is available, open [OpenAI Help Center](https://help.openai.com/) and use its bottom-right support chat, asking which team manages this Site's D1 database and isolated testing. This is the [documented support entry](https://help.openai.com/en/articles/6614161-how-can-i-contact-support); routing to a database operator is a request, not a guaranteed support capability. Provide project/source identifiers below through that private support channel, not passwords, one-time codes or API keys.

- Existing project: `appgprj_6ab6ebb4d8348191af7ff384b69335c7`
- Existing live URL: `https://nathlab.prof-nath.chatgpt.site`
- Production: revision 38, `e4b21a81e8c5656b1300f19451790b6624a06e63`
- Requested application acceptance baseline: current verified GitHub `main` in `Prof-Nath/nathlab`; this preparation began at `e09790567fedcf95e26cebdd4db4ae1ba587ec02` (saved development revision 39). Use the final SHA/version reported with this handoff; subsequent source changes include real teaching and local acceptance improvements.
- Verified current control: `DB` binding with 24 application tables; overview/row inspection tools only. No export, restore or staging administration is exposed in the current session.

## Ask the operator for these concrete answers

1. **Database authority:** Which provider account and exact D1 database UUID serve this project? Is the Cloudflare account owner-managed or Sites-managed? Who is authorized to export it and to provision a separate test database? Is a supported backup/restore interface available to this owner? Confirm backend type, effective recovery window, quotas/cost and support ownership without supplying credentials in chat.
2. **Safe export plan:** Propose a provider-supported schema-plus-data export or restorable snapshot with timestamp, integrity checks, migration state, private storage and retention. Address workload interruption and unsupported table/types before execution. Cloudflare documents that a running export blocks other requests; do not launch a production export casually or remove tables to make it work. Request an approved maintenance procedure/window if needed.
3. **Separate restore target:** Propose an isolated destination database and an operator-only restore verification procedure. Identify production and target UUIDs separately, prove the target binding cannot point at production, and keep restored personal records out of learner acceptance. Do not use Time Travel on production as an experiment: documented restore overwrites the selected database in place and is not a clone operation.
4. **Authenticated acceptance target:** Propose a private test deployment of the existing source using a separate clean database and the supported real ChatGPT sign-in flow. Confirm exact URL/source/audience/database mapping, callback/logout behavior, no shared production database, no billing/AI/email side effects and cleanup. Submit the concrete plan/cost for owner approval before creating or publishing it. Do not replace the existing Site or change its production audience.
5. **Identity and test access:** Explain how authorized learner A/B and owner sessions can be used. Preserve the existing server owner policy. If test hosting changes Site identity scope, provide an explicit safe test-data plan rather than matching by email or using production IDs. A service bypass token is not a learner login.
6. **Evidence returned:** Provide the approved destination/backup identifiers, checksum/size/format, timestamp, migration state, restore-validation observations, measured recovery time and failures, plus the isolated browser target once separately approved. Return redacted operator evidence, never the backup itself or learner rows in a source repository.

## Owner actions after the answers

- Review and authorize a concrete isolated setup and any necessary export window/cost; production restore and production deployment remain separately prohibited.
- Use two authorized learner accounts and your legitimate owner account on the isolated target. Follow `docs/OWNER-ACCEPTANCE-CHECKLIST.md`, including sign-in/cancel/return, saved work, checkpoints, XP, projects, A/B isolation and preview no-write behavior. A connected hosted-browser tool may help only after its actual session/login capability is confirmed. No connection has been established by this handoff.
- Run the Android/TalkBack and Windows keyboard/screen-reader cases on actual devices and record browser/version, source commit, date, steps, expected/actual result and privacy-safe evidence. Do not mark desktop emulation as physical testing.
- Complete final Terms/privacy/retention and identity-verified data-request operations; confirm full content/dependency/media-rights release review. Existing license files are evidence, not complete sign-off.
- Record the variables pilot using the existing kit, retime actual speech captions and review playback before proposing integration. Do not purchase or enable media generation to bypass this step.

If the operator cannot provide an isolated target and safe recovery, report those gates BLOCKED. Do not repeat completed local tests as a replacement. No message has been sent on the owner's behalf.
