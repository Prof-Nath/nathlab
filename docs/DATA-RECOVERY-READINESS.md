# Data recovery: verified controls and operator handoff

14 October 2026. No production data export, reset, migration, restore or record modification was performed in Sprint 3.

## Verified facts

The existing Sites project is `appgprj_6ab6ebb4d8348191af7ff384b69335c7`. Its successful production deployment is revision 38, source `e4b21a81e8c5656b1300f19451790b6624a06e63`. Sites reports owner access in this session. The app runs as a Cloudflare Worker with D1 binding `DB`, declared in `.openai/hosting.json`; `db/index.ts` and `lib/server.ts` obtain that binding. Ordered SQL migrations and schema are in the repository. Binding name `DB` is not a provider database UUID or evidence of access to a separate Cloudflare dashboard.

Available Sites tools include database overview and paginated table-row inspection. They do **not** expose a complete provider backup/export, snapshot restore or isolated-database provisioning operation. Paginated row reads omit important backup guarantees: consistent snapshot across tables, schema/indices/triggers, full typing and a validated import mechanism. We did not collect real learner rows to approximate a backup. Source credentials do not grant database administration.

Local Miniflare integration tests provision disposable D1-compatible databases and apply the actual migrations. They test account isolation, constraints, persistence/conflicts, reviews and no-write preview behavior. This proves neither a production D1 export nor restoration of production data. No direct Cloudflare account ownership, database UUID, D1 administration permission, Time Travel retention or provider snapshot has been verified in this session.

## What can be recovered now

- The private GitHub repository preserves complete source ancestry. An authorized owner can clone it, compare the expected branch SHA and run `git fsck --full` / `git rev-list --count HEAD`.
- A full Git bundle can preserve every reachable source commit with `git bundle create nathlab-history.bundle --all`, then `git bundle verify nathlab-history.bundle`. Clone/import without force-pushing; compare exact commit IDs before any remote update.
- Saved Sites versions preserve application source/deployment provenance. Rolling back code does not roll back D1 records or migrations. Repository files/static assets do not contain the actual learner database.
- Browser downloads export selected learner work only. They do not constitute account export, a complete database backup or a legal data-rights process.

## Exact assistance required from the Sites operator

Request this through the provider's supported owner/support channel, without sharing credentials in chat:

1. Identify the provider database and account bound to **this exact project and production deployment**. Confirm the operator has authorized read/export and separate test-database administration rights. Confirm whether supported snapshots/Time Travel exist and their retention, with actual provider evidence.
2. Produce a consistent complete provider-supported export or restorable snapshot. Include schema, migration ledger, all application tables/indices/constraints and the snapshot timestamp/source deployment. Keep it encrypted in owner-controlled private storage; record checksum, size, format and access/retention policy. Secrets/configuration remain separately controlled; exclude credentials from source and tickets.
3. Provision a **new isolated database and test deployment**. Do not restore over production, rebind the production Worker, or rely on a “preview” URL that uses production DB. Verify the test binding and audience; disable real payment/provider/email effects and restrict access to the approved testers.
4. Restore into that isolated database using the provider-supported import/snapshot mechanism. Check migration state, row counts and representative relationships, versions, Unicode, timestamps, nullable fields, constraints and immutable project history. Use an approved sampling/masking plan for personal data; do not expose production records to disposable learners.
5. Run the application at the matching source commit against the restored isolated database, using approved test identities. Verify learner ownership, existing progress/drafts, XP/rewards, assessments, submissions/reviews, privacy and owner behavior. Document discrepancies and whether schema/code changes require a separate forward migration. Do not replay all migrations blindly on restored data.
6. Record operator, time, snapshot ID/checksum, isolated destination, validation evidence and recovery duration. Preserve production unchanged. Define retention, cleanup, recovery-point/recovery-time objectives and the explicit incident authorization required for any future production restore.

Until those artifacts and the isolated restore test exist, **production learner-data recovery remains blocked**. The owner may need Sites support to perform these steps if the underlying Cloudflare account is provider-managed; a direct Cloudflare dashboard is not assumed available. No database token/password is requested here.

## Launch gate

Authenticated staging acceptance and a restorable production-data backup remain separate blockers. Automated fixture tests, GitHub synchronization, source archives and an existing successful deployment cannot mark either gate complete. Use `docs/OWNER-ACCEPTANCE-CHECKLIST.md`; obtain explicit approval before deployment or any production restore.

## Sprint 4: fresh live control and provider verification

On 14 October 2026, Sites owner access, successful revision 38 and native database overview were reverified. `DB` exposes 24 exact application table names with no omitted identifiers. No rows, exports, snapshots or provider database UUID were retrieved. Exposed tools still offer no full export/import, Time Travel or staging provisioning operation. Direct Cloudflare administrative access and this database's backend/recovery window remain unverified.

Cloudflare's current [import/export documentation](https://developers.cloudflare.com/d1/best-practices/import-export-data/) supports SQL schema/data export and import into a chosen target. Export can block other database requests and has virtual-table/numeric-precision limitations; an operator must assess applicability and the production interruption plan. Do not remove production tables to work around export limitations. [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) is point-in-time recovery on supported databases, with a plan-dependent window; restore overwrites the selected database rather than cloning it. [Environment bindings](https://developers.cloudflare.com/d1/configuration/environments/) can select different databases for staging/production. These are provider features, not confirmed Sites account controls or performed operations.

No production backup/restore or isolated provisioning was attempted. `docs/SITES-OPERATOR-HANDOFF.md` gives the exact owner/operator request, separation of clean authenticated acceptance from confidential restore verification, and evidence required to unblock the gates.

## 16 October 2026: local fixture recovery verified, production still blocked

The new local acceptance workflow exported and restored 24 application tables plus migration history into a new directory with matching schema/data/indexes, Unicode/newline project content, foreign keys and uniqueness; checksum tampering was rejected and the source stayed unchanged. These are local synthetic records, not a production export. `WINDOWS-LOCAL-ACCEPTANCE.md` documents the private unencrypted local fixture files and separate storage. Fresh accessible controls still expose live overview/rows only, not provider administrative export/restore. Production recovery remains BLOCKED pending the operator evidence above; no production row was read or changed in this sprint.
