# NathLab V1 build specification

Accepted 26 September 2026 from Prof Nath's master prompt. Future ideas belong
in V2 unless they fix a V1 defect. This is a staged build, not a declaration
that the full master prompt has been implemented.

## Product commitments

Broad platform. Focused learner. Explore freely; commit deliberately.
Learn → Try → Challenge → Build → Prove → Share.
One account owns every skill, project, progress record and future entitlement.
The desktop website is the complete workspace; mobile prioritizes convenience.
Short explanations, everyday examples, guided practice, independent challenges,
projects and assessment must replace passive page completion.
Free learning must be useful. Paid features must add substantial value.
Encouragement must never shame learners or pressure unhealthy screen time.
Names, visual identity and domain may change without replacing course content.
NathLab is the platform's working name. Keep the tutor name Nath AI when the
platform is renamed.

## Stage 1: exploration and learning persistence

Implemented in this change:

- Ten discoverable skills, each with a plain-language introduction, real-world
  use, career context, tools, difficulty, planned journey, project and mini activity.
- Published Python Module 1 is explicitly distinguished from future courses.
- A saved primary skill, focused dashboard and deliberate switching without
  deleting past work. Other introductions remain accessible.
- Existing six Python units, reasoning checks, actual browser Python drills,
  independent project brief and ordered knowledge checkpoints are preserved.
- Account-backed progress, last opened lesson, code drafts and browser practice
  results. Drafts save explicitly and after passing a drill; they are not autosaved
  on every keystroke. Optimistic draft revisions prevent silent overwrites.
- Explicit import of earlier device practice. Original records remain local.
  Imports do not count as verified assessment evidence.
- Owner-only aggregate path selections and checkpoint counts.
- Correct working assistant name, Nath AI. No simulated AI responses.
- Optional video/transcript fields in catalog data; no videos produced yet.
- Versioned learning API and additive database migration.

Acceptance: unauthenticated sample access; one chosen primary path; preserved
history after switching; signed-in isolation; server checkpoint prerequisites;
wrong answers rejected; retries and load errors visible; stale drafts rejected;
owner data protected; migration applies to the existing database.

## Setup progress and remaining V1 stages

Welcome and media support pass, 26 September 2026:

- Dedicated `/welcome` route with original welcome illustration, brief entrance
  animation, reduced-motion support, preferred-name entry and a route to Explore.
  The dashboard invites learners without a profile; existing learners can replay
  the welcome from Profile. It is not a forced tour.
- Name-only account updates preserve LinkedIn and analytics settings. Replaying
  the welcome does not clear learning progress or replace the chosen path.
- Shared video records support lesson/skill placement, native player controls,
  captions and transcript, optional poster, retry and no autoplay. Leaving the
  Learn tab pauses playback. Watching does not complete a checkpoint.
- Owner-only `/admin/media` shows four production briefs. No tutorial recordings
  have been created or published. The source-managed list has no upload controls.
- `/api/v1/media` returns only published media, usable by future app clients.
  Preflight validates required media assets and caption/transcript metadata.
- YouTube embedding remains an option to evaluate for our own introductions;
  it is not implemented by this native-video support pass.

### Content-readiness gate

Beginner entry pass, 27 September 2026:

- Start Here adds three short lessons: run and change a print instruction,
  read and repair an error, then build a three-line learner card independently.
- First-time learning accounts start here. Existing accounts keep their saved
  position; the introductory lessons are a recommended entry rather than a
  retroactive prerequisite for Module 1.
- The introductory editor hides unused input/indentation controls and puts
  the drill before the other practice. One reasoning question per lesson keeps
  this first experience small. Each completed checkpoint still earns 50 XP once.
- Display order and next/previous navigation are independent of legacy numeric
  lesson IDs. Start Here leads to Module 1 without changing existing records.
- Fourteen lessons are now published: three introductory lessons plus six
  foundation lessons and five loop lessons. These are not the full Python course.
- Manual beginner observation, accessibility and touch testing remain necessary;
  automated code/output checks do not establish teaching effectiveness.

Multi-module pass, 27 September 2026:

- The curriculum registry now owns module/lesson identity, prerequisites, project
  briefs, lesson content, reasoning count and drill mapping. Navigation, totals,
  practice and server checkpoint rules read this registry.
- Python Module 2 adds five original lessons on for/range, while, accumulators,
  break/continue and an expense-tracker project. There are 11 published lessons
  across two modules; the full planned Python curriculum is not yet published.
- Permanent lesson IDs are used by links and updates. Existing Module 1 IDs,
  saved work and numeric links remain compatible. An additive resume-ID column
  preserves earlier records and supports future changes in display order.
- Module 2 unlocks after Module 1's last checkpoint. The final project requires
  three reasoning checks; requirements no longer assume two checks per lesson.
- Browser drills load a module catalog. The same restricted Python runner still
  executes practice locally; this has not introduced verified server grading.
- `docs/COURSE-AUTHORING.md` defines the lesson schema, original-content checklist,
  registration steps, tests and current limitations. `/api/v1/curriculum` exposes
  the published outline for future clients.

The next content work can use this structure without rewriting module navigation.
Basic project submission/review tracking and shared access entitlements remain
unfinished. Payment, AI and native mobile apps are not prerequisites for drafting
accurate lessons. Every later learning tool still needs its own reviewed adapter.

### Honest launch backlog

Current priority foundations are partial, not complete: independent accounts
and mobile authentication; subscription/entitlement enforcement; extensible
multi-module learning; owner course editing and staff roles; real project
submissions, review and assessment evidence; exact resume positions; additional
activity rewards and milestones; reminders; operational hardening and manual
responsive/accessibility checks remain. Before paid/public launch, add reliable
payments, privacy/account controls, monitoring, rate limits and tested restores.

The broader master prompt also includes the still-unbuilt Nath AI service,
portfolio/skill passport, certificates, sponsorship/support area, specialized
labs, newsletter delivery and Android/iOS clients. Opportunity listings and
advanced institutional/regional plans were explicitly future work. The support
area is in the master vision and has not been delivered; its scheduling remains
open rather than silently treating it as completed or removed from V1.

Rewards setup pass, 26 September 2026:

- A new, first-time completed checkpoint earns 50 practice XP. Reward insertion
  and checkpoint completion share a database transaction; a unique activity key
  prevents duplicate points. No retroactive awards for completed/imported work.
- Daily goals count one newly completed checkpoint. Revisits and repeated answers
  do not extend streaks. As more modules become available, add reviewed meaningful
  practice activities; do not award XP for clicks or elapsed screen time.
- Account timezone preferences group UTC event timestamps into learning dates.
  Changing timezone regroups history but never adds XP. Weeks start Monday.
  Current/longest streak, today/week/total XP, learning days and recent activity
  are computed from the reward ledger. Default timezone is UTC until selected.
- A brief, nonblocking dashboard encouragement uses actual activity. It fades
  after about three seconds; its text remains available in the explanation.
  Learners can disable it. Reduced motion is respected.
- Owner-only rankings support daily, weekly, monthly and total XP, current and
  longest streak. No email addresses appear. Ranking XP periods use UTC; streaks
  use saved learner timezones. Results are limited to 100 displayed learners.
- Public leaderboard remains OFF with no public route. The owner sees account
  count and the 500-account minimum. The actual public enable control remains
  deferred until scoring review and display-name/privacy controls are ready;
  500 accounts alone must never publish rankings.
- The leaderboard is formative practice, not verified competitive scoring.
  Browser drill reports remain client-provided. No credentials depend on XP.

Remaining reward work includes milestone celebrations, additional meaningful
review activities, reminder settings/delivery and public leaderboard controls.

Organization pass, 26 September 2026:

- Main navigation separates Dashboard, Explore, My Learning, and Practice &
  Projects; account resources and owner tools have separate menu groups.
- My Learning owns the module and lesson list; the dashboard offers a next action
  and compact links instead of duplicating the full lesson list.
- Practice lists drills, saved drafts and unlock status. The project tab holds
  the current brief and rubric, with honest notice that uploads are not connected.
- Lessons have Learn, Practice and Checkpoint tabs. Panels remain mounted so
  moving between steps does not discard the current editor or reasoning answers.
- Existing lesson identifiers, progress records and backend checks are unchanged.

1. Learning quality and curriculum: expand Python from beginner to intermediate
   through loops, functions, collections, errors, files, modules, environments,
   testing, debugging, OOP, APIs, databases and independent capstones. Review
   original content against authoritative sources. Add assessments with
   rubrics and human/project review; do not promise employment from attendance.
   Cybersecurity follows computing/network/Linux foundations and legal,
   isolated defensive practice. Every new skill uses the same progression model.
2. Rewards: account event ledger, idempotent XP, learner-timezone daily activity,
   current/longest streak, today/week/total XP, goals and milestones. A meaningful
   completed activity protects the streak. Imported/browser reports must not
   be treated as trustworthy public competitive scores.
3. Private leaderboard: owner-only daily/weekly/monthly/total XP and streak
   rankings. Public OFF by default. Enforce at least 500 registered accounts
   on the server AND an explicit owner toggle before public release; reaching
   the threshold never enables it automatically. Use display names.
4. Access and subscriptions: shared entitlement service, clear free foundations
   and samples, paid full paths/advanced projects/assessments/labs, additional
   active paths and tutor limits. Payment provider and pricing remain undecided.
   No paid flags accepted from a browser; verified payment events are required.
5. Media and motivation: concise visual introductions/demonstrations with
   captions/transcripts, playback position, short contextual motivation that
   does not block learning, reduced-motion support and reminder preferences.
6. Platform hardening: staff role permissions; rate limits; monitoring and
   structured errors; backups with tested restores; staging/production
   separation; accessibility and slow-connection QA; documented operations.
   Existing Sites identity is used now. Independent public authentication,
   password handling and mobile-client token flows are not implemented.

## Architecture boundaries

Start as a modular monolith. Authentication, learning, projects, payments,
AI, notifications, analytics and administration remain logical modules.
Web and future Android/iOS apps must use the same backend and account identity.
Current /api/v1/learning owns learning state. Other existing endpoints remain
unversioned and require an orderly compatibility migration before mobile use.
Stable lesson identifiers do not contain display-brand names.

Current practice code executes in a restricted Pyodide browser worker. The
server validates reasoning answers and knowledge prerequisites, but browser
drill reports and imported progress are user-controlled. They are suitable
for formative practice, not verified credentials, paid exams or public rankings.
Before those features launch, add isolated server grading and assessment review.

Current learning position is the lesson, not exact scroll, video time or
editor cursor. Saved drafts sync, unsaved edits do not. Future exact-resume
support must add typed positions without replacing existing records.

## Prepared for later / V2 backlog

- Nath AI: lesson, primary path, submitted work, attempts, struggles, goals and
  projects as context. Hint-first tutoring with explicit answer disclosure.
- Specialized playgrounds: HTML/CSS/JS with browser preview, SQL databases,
  datasets/charts, and isolated authorized security labs.
- Project portfolio and public/private skill passport: demonstrated abilities,
  projects, reviewed assessments and certificates; evidence before badges.
- Personalized opt-in reminders, web notifications, later mobile push.
- Android and iOS clients sharing account, courses, progress, XP, subscriptions,
  projects, certificates, AI context, notifications and analytics.
- Separate partner inquiries, learner/cohort scholarships and sponsorship,
  platform support and donations, with transparent use of funds.
- Opportunity ecosystem: internships, scholarships, hackathons, entry-level jobs,
  training and hiring relationships; no fabricated listings.
- Student/regional pricing, scholarships, sponsored accounts, monthly/annual
  plans and organization packages after core payment reliability.
- Public launch, global payments, independent login and a final domain/brand.
- Newsletter delivery; LinkedIn account linking (the current profile URL is
  only a saved link).

## Maintenance rule

Each stage needs a concrete working result, appropriate checks and an honest
release note. Do not display invented usage counts, mastery, projects completed,
video availability, certification, AI responses or subscription success.
Do not claim all future skills are published because their catalog cards exist.


## Python curriculum map (27 September 2026)

Published `/curriculum/python`, linked from Python Explore and My Learning. Start Here + 25 core modules grouped into six stages, each with outcomes, ordered topics, drills, challenge, project brief, evidence criteria and review guidance. Current availability is derived from real lesson data: still 14 lessons across Start Here and Modules 1–2. Later entries have no fake lesson links or progress. The map is a plan, not a new assessment engine, subscription entitlement or completion certificate. See `docs/PYTHON-CURRICULUM-V1.md` for authoring, execution dependencies and proposed assessment standards. Next content: Module 3, strings and text processing, after checking browser support.


## Written Python course and checkpoint clarity (27 September 2026)

Start Here plus all 25 core modules now have a first written release: 83 lessons, including 69 newly authored units across Modules 3–25. Each new unit includes explanation, a verified local example, a browser concept drill, a guided solution, a separate independent assignment and a knowledge question. All modules have a written recap on the final lesson. Later work requires local Python; browser checks explicitly do not certify completion of local projects. There are 30 planned videos, including 26 module recaps, and zero produced videos. Full V1, verified assessment, project review, video production and beginner/device testing are not complete.

Tester report: passing a coding drill left Check answer disabled with an unmet reasoning message. The two requirements are intentional, but the interface did not make them distinct enough. Added counts, a three-part checkpoint checklist and direct navigation to missing reasoning or code. Reasoning UI now synchronizes saved masks; progress writes and refreshes are serialized to prevent stale responses replacing newer state. Refresh preserves the visible editor instead of remounting it. Added supplied-variable displays to drill cases, valid Python literals in downloads, and deep copies of mutable case inputs to prevent one run contaminating later runs. No prerequisite was bypassed and no learner progress was deleted.

## Appearance and learner support release (27 September 2026)

Implemented: four theme palettes and system mode, remembered per browser; private
feedback/problem reports with lesson context; owner inbox, reply and status tools;
private on-site reply notices; owner announcements and read receipts; dismissible
update notices with an off preference. Email buttons open the owner's mail client.
Automatic email delivery and OS push remain unconnected.

Source delivery includes formatted editable application code and an updated
START-HERE.md for Windows/VS Code, local preview, separate local DB, inspection
and future private GitHub setup. No GitHub account or connector has been created.

Next curriculum phase remains separate: design and implement 5–7 varied module
assessment tasks, increasing difficulty and supporting personalized input. Plan
compatibility for earned progress before introducing additional module gates.


## Module assessment release (27 September 2026)

Implemented the next curriculum phase: five varied tasks for each of the 25 core
Python modules (125 tasks), eight saved output-tracing variants per module,
shuffled choice order, a display-name-aware first coding task and 25 original
coding challenges. New learners pass all five tasks to open the next module.
Existing access is preserved without inventing assessment passes. The server
checks progression, stores attempts/drafts and prevents stale overwrites.
My Learning and completed module lessons link to the assessment workspace.

These are learning checks, not verified credentials. Advanced local projects,
project review, video production and full device testing remain pending.
See MODULE-ASSESSMENTS.md for the data model and validation details.

## Project submission and review release (28 September 2026)

Added private project workspaces for available Python modules: saved source/repository,
README, test results and reflection; immutable submitted versions; owner rubric review;
changes requested/approved decisions; resubmission history; private review notices.
Linked from Practice projects and the owner dashboard. Draft conflict and duplicate
submission protection preserve learner work. Project submissions require the module's
saved checkpoints and assessment; existing lesson gates and rewards are unchanged.

Project review is now connected. Binary uploads, public portfolios, certificates,
staff reviewer roles, automated grading of full projects, video generation, additional
full skill tracks and native mobile apps remain separate future work. See
PROJECT-REVIEW.md for the actual supported workflow and boundaries.

## First cumulative milestone (28 September 2026)

Published a Modules 1–7 milestone: independent anagram function challenge with 11
browser test cases, plus a cumulative expense tracker with requirements, acceptance
scenarios and seven review criteria. Its separate project workspace and owner review
preserve the original module projects. Preparation and challenge passes are checked
before submission, while normal course progression is preserved. Milestones for
Modules 14, 20 and 25 remain planned. See MILESTONE-7.md.
