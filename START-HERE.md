# NathLab on your laptop

This package contains the website's editable source, lessons, drills, Python
runtime, server routes and database migrations. It is a snapshot of the site,
not a live connection to the hosted source.

It does not contain learner records, hosted database contents, passwords,
API keys, node_modules, Git credentials or hosting access tokens.

## 1. Open the project

Extract the ZIP to a folder such as C:\Users\Prof Nath\Projects\NathLab.
Open that folder in VS Code. Open Terminal > New Terminal.

Install Node.js 22.13 or newer (Node 24 is suitable for this project).
Check it with:

    node --version
    npm --version

Install the package manager used by this project, then its dependencies:

    npm install --global pnpm@11.25.0
    pnpm install --frozen-lockfile

The download needs an internet connection. The bundled Python drill runtime
is already included, so drills do not depend on a third-party CDN.

## 2. Prepare your separate local database

Build once to generate the local Worker configuration:

    pnpm build
    node scripts/setup-local-db.mjs

This creates a database on your laptop. It never downloads or changes the
live database. The setup command records applied migrations and can be
run again after you receive new migrations.

## 3. Preview and edit

    pnpm dev

Open the loopback URL printed by the terminal, normally http://localhost:5173.
Keep that terminal running. Edit a file, save, and watch the preview update.
Press Ctrl+C to stop.

Use the profile page's sign-in link in local development. The starter uses a
development identity, Seedy (seedy@sites.test). That local identity can open
the owner dashboard only while running the development server. It is not a
real account and cannot access the hosted site's owner dashboard.

The production owner check lives in lib/server.ts. It allows your authenticated
account email. Do not turn production owner checks off to make testing easier.

## Where to make changes

| Change | File or folder |
| --- | --- |
| Brand name and assistant name | lib/site-config.ts |
| Browser title and description | app/layout.tsx |
| Logo icon | public/favicon.svg and app/site-shell.tsx |
| Colour, spacing and animations | app/globals.css |
| Dashboard | app/page.tsx |
| Module and lesson navigation | app/my-learning/page.tsx |
| Drills and project brief | app/practice/page.tsx |
| Lesson steps | app/learn/page.tsx and deep-lesson.tsx |
| Skill introductions | app/start/page.tsx |
| Skill catalog and discovery content | lib/learning/catalog.ts |
| Modules, prerequisites and permanent IDs | lib/learning/curriculum.ts |
| Module 1 summaries and checkpoints | lib/learning/module1-lessons.ts |
| Module 2 teaching and checkpoints | lib/learning/module2.json |
| Lesson format and review checklist | docs/COURSE-AUTHORING.md |
| Learning state API | app/api/v1/learning/route.ts |
| V1 stages and V2 backlog | docs/V1-SCOPE.md |
| XP and streak rules | lib/learning/rewards.ts |
| Learning activity and preferences | app/learning-activity.tsx |
| Private owner rankings | app/admin/leaderboard.tsx |
| Welcome flow and illustration | app/welcome/ and public/images/welcome-guide.png |
| Video records and production instructions | lib/learning/media.json and docs/VIDEO-LESSONS.md |
| Detailed lesson content | app/learn/enrichment.json |
| Coding drills and module catalog | public/drills/module1.json, module2.json and catalog.json |
| Drill editor | app/learn/drill.tsx |
| Python runner | public/drills/runner.py and python-worker.js |
| Menu, shared header and learner greeting | app/site-shell.tsx |
| Profile and newsletter pages | app/profile/ and app/newsletter/ |
| Owner dashboard | app/admin/page.tsx |
| Server endpoints | app/api/ |
| Database schema | db/schema.ts |
| Database migrations | drizzle/ |

Brand configuration centralises the main visible labels. Renaming the entire
product also needs a review of page copy, metadata and assets. Changing the
domain is a separate hosting step; the course content can remain intact.

## What is connected

- Fourteen Python lessons: Start Here, foundations and loops, with coding drills and account-backed checkpoints/drafts.
- Explore Mode for ten skills, a saved primary path and Focus Mode.
- Introductions to Python, cybersecurity, web development and UI/UX.
- Account-backed learner names, LinkedIn profile links and analytics consent.
- Newsletter subscription and unsubscribe records for the signed-in email.
- An owner-only dashboard for consented page visits, link clicks and subscribers.

## What remains to be connected

- Newsletter delivery and the sender's email domain.
- Payments and paid subscriptions.
- Nath AI's tutoring service.
- External-account login beyond the current Sites sign-in.
- LinkedIn OAuth and job-application integrations.
- Public leaderboard controls, reminder delivery and paid entitlement controls.

Profile, primary path, lesson position, checkpoints and saved code drafts are
stored in the account database. Use Save draft, or pass Check drill, to save
code edits. Unsaved edits stay on the current page. Earlier device-only practice
can be explicitly imported from the lessons page. It stays labelled as imported.
Keep the same backend/account identity when changing a domain.

## Checks

    pnpm exec tsc --noEmit
    node scripts/verify-media.mjs
    node scripts/verify-curriculum.mjs
    node scripts/verify-drills.mjs
    node scripts/verify-rewards.mjs
    pnpm build
    node scripts/verify-platform.mjs

The platform check uses a disposable local database and fictional learners.
It does not send newsletters or alter the live site. Browser appearance and
keyboard/touch interaction still need a manual check after significant UI edits.

## Publishing

Saving code on your laptop does not change the live website. The current site
uses Sites hosting. Share your changed source for review and publishing through
that workflow. This package does not contain credentials that can publish it.

Keep your own changes in Git or another backup. If the hosted site changes after
this ZIP was created, merge those changes before publishing your laptop copy.
Do not replace newer work with an older ZIP.

## Privacy and access

The dashboard counts only signed-in learners who opted into analytics. A click
alone does not reveal an email address. Newsletter consent is separate.
The current hosted site is private; this update does not open it to the public.

Third-party libraries keep their own licences. Pyodide's notices are included
under public/vendor/pyodide/LICENSE.
