# Learner support and appearance

Light, Midnight, Slate and Ocean share semantic colour tokens, including teaching
content and code editors. Device preference is supported. Preferences stay in
localStorage; lesson and account records are unaffected. Update popups can be disabled.

Learners use /feedback. The owner uses /admin/feedback. Both use the same
/api/v1/feedback backend with identity and per-ticket authorization. Reports store
the sender's authenticated email, display name, category, subject and sanitized
local page context. They are private. Conversation text is rendered as text, not HTML.

Creation accepts at most five new reports per account per hour. IDs make ordinary
retry-after-response-loss safe. Conversations hold at most 200 messages; the UI
asks for a new report after that. Lists page through 20 reports at a time.

Only the owner can change status or publish announcements. Owner replies create
a targeted notice in the same database batch. Learners can read only global notices
and their own targeted notices; read receipts are per account. A dismissed popup
stays dismissed for that browser session until a newer unread item arrives.

Email links open the owner's mail client. No email is sent by this backend, and
newsletter delivery is not configured. Notifications arrive within the site on
page entry, explicit refresh or return to the visible tab; they are not OS push.

For each meaningful release, publish a concise note through /updates as owner,
or add one uniquely keyed release notice via a migration. Do not claim that every
deployment automatically describes its own changes. Never add fictional feedback.

Coursera research informed making support discoverable from the affected lesson,
separating content problems from general feedback and providing a clear place to
follow up. NathLab's layout and copy are original.
Sources reviewed 27 September 2026:
- https://www.coursera.org/about/contact
- https://www.coursera.support/s/learner-help-center-troubleshoot?language=en_US

Later module gates remain a separate work item: 5–7 progressively challenging,
varied tasks per module, personalized inputs where appropriate, deterministic
server-side attempt records, and explicit preservation of existing learner access.
Do not replace prior earned completions or describe concept drills as verified
project assessments.
