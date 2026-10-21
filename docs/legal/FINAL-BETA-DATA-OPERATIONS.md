# Private beta data operations — unapproved owner/operator runbook

21 October 2026. No actual account deletion or hosted database restore was performed. Do not treat this document as legal approval or permission to delete any learner.

## Implemented learner copy

Profile offers an explicit same-origin authenticated download. The server selects only the Site's authenticated subject, never a caller-provided ID/table. It includes saved account, learning, assessment, project, learner-visible certificate/publication, tutor, support and relevant access records. Feedback messages are joined through that subject's tickets. Other users, global notices, configuration/owner audit, operational counters, detached analytics and selected internal actor/provider fields are excluded. Exported JSON contains private code and messages; it is returned as a private/no-store attachment, never saved as a public hosted file.

Limits: five requests per fifteen-minute window, 2,000 rows per included table, approximately 4 MB before indentation. Oversize requests fail completely; request assisted export through signed-in Help. Records may change during assembly. This is not a consistent database backup or a guarantee of complete statutory subject access.

## Assisted export, correction or deletion

1. Obtain a signed-in private Help ticket and its Site-scoped subject ID. Email matching across products is not identity proof. Recover anonymous requests through an approved real-account recovery procedure; never collect passwords, tokens or one-time codes.
2. Confirm scope and irreversible effects through the same ticket. Distinguish draft removal, shared-link withdrawal, tutor-history deletion, correction and full account deletion. Existing narrower controls should be used where sufficient.
3. The owner assigns an authorized operator, decides approved retention/minimal integrity records and legal exceptions, and verifies provider backup/recovery authority. If these controls are unavailable, record the blocker and escalate through the supported provider/owner channel. Do not claim completion.
4. Before mutation, verify exact Site/binding/subject, record counts, approved transaction and confidential recovery target. Revoke relevant sharing/access only under the confirmed scope. Feedback messages depend on the subject's tickets; notice reads on the subject's notices. Do not change global notices, owner configuration, peers or another THE BLUES application. Avoid email-based cascading deletion.
5. The authorized operator applies the reviewed subject-filtered procedure for profile/newsletter, learning/preferences/progress/XP, assessments/milestones, drafts/submissions/reviews, publications/certificates, private notices/read receipts, tutor records, subject-linked analytics, access/billing and ephemeral counters. Deletion versus redacted certificate/review tombstones requires the retention decision. Check counts, disabled verification links and peer isolation afterward.
6. Reply privately with exactly what changed, what remains and why, backup limitations and escalation. Keep only the approved minimal decision receipt, not a copy of deleted code. Rehearse with synthetic accounts before real requests.

No arbitrary owner SQL/delete endpoint exists. Demonstrate a staffed support workflow and an operator who can perform this procedure before invitations.

## Recovery and access

Sites currently exposes database overview/bounded row inspection, not consistent whole-database export/import, provider snapshot administration or independent hosted restore. Source credentials are not database credentials. Do not scrape real learner rows into source to imitate a backup. Provider database UUID, recovery window, retention and restore authority remain unverified.

The local recovery test uses only synthetic records and real migrations. It exports/restores a new local target, compares all schema/data/indexes, preserves saved code, progress/XP, assessments and immutable project review history, checks foreign keys/uniqueness and rejects a tampered checksum. This does not establish hosted-data recovery.

Staging remains one owner, no groups/external visitors. After all admission gates pass and explicit approval of named testers, use native Site allowlisting and test real allowed A/B sessions plus an unauthorized session. A shared URL is not access control; public registration remains closed.

Code rollback: redeploy the previously verified private staging revision 4 / Sites source `6316ed9f8f18e1ac5d4d21ae6b0b2aad26aa9557`, whose application matches GitHub `228814810abe6187a4d5e0dfb9b3a67d7cac1051`. It does not restore learner data. Migration 0013 only adds `request_limits`/index; old code ignores it. Never drop data, rewrite applied migrations or restore over production for a test. Production revision 38 remains protected.
