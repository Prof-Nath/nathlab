# Instructional visual system

NathLab uses instructional visuals to clarify a specific concept. A visual is part of the lesson explanation; it is not a decorative banner and does not replace the text alternative.

## Current verified coverage

The five original diagram placements below are preserved. Sprint 2 adds 14 reviewed topic-specific placements (19 total); see the exact inventory in `docs/SPRINT-2-LEARNING-QUALITY.md`. Coverage remains partial.

Original placements:

| Track | Lesson | Visual purpose |
| --- | --- | --- |
| Python | `python-start-hello` | Source → run → interpreter → output or error |
| Cybersecurity | `cybersecurity-workshop-1` | Observed fact → possible event → impact → safe validation |
| Artificial Intelligence | `ai-workshop-5` | Labelled data → outcome counts → metric → error-cost decision |
| Web Development | `web-workshop-1` | Browser request → response → DOM → render and test |
| UI/UX | `design-workshop-1` | User task → assumption → prototype → observation and revision |

This is targeted coverage. It does not mean that every lesson has a reviewed diagram.

## Authoring rules

1. State the exact concept the visual teaches.
2. Check every label and relationship against the lesson.
3. Supply a concise accessible description and a caption that explains the learner's takeaway.
4. Keep labels legible at phone width. When horizontal space is essential, use a keyboard-focusable horizontal scroller and provide the same meaning in text.
5. Use SVG or HTML for diagrams whose meaning depends on exact labels. Use raster images only when screenshots or realistic scenes improve learning.
6. Avoid meaning carried only by colour. Keep adequate contrast and a logical reading order.
7. Mark synthetic data and fictional scenarios explicitly.
8. Review the diagram together with the exercise; a diagram should help the learner make a decision or complete a task.

The reusable renderer is `components/instructional-visual.tsx`. Reviewed lesson additions and their stable lesson IDs are in `lib/learning/lesson-notes.ts`.

## Adding a diagram

1. Add a named visual definition and accessible description to `components/instructional-visual.tsx`.
2. Reference that name from a reviewed lesson note.
3. Run TypeScript, targeted lint, the curriculum validator, and the production build.
4. Inspect the lesson at phone and desktop widths before publication.
5. Record the reviewed coverage here. Do not label planned artwork as published.

Video plans remain in `lib/learning/media.json`. Entries marked `planned` are briefs only. A published video requires a reviewed source, captions, and transcript as described in `docs/VIDEO-LESSONS.md`.

## Topic-specific diagrams

`lib/learning/concept-diagrams.ts` defines SVG nodes, labelled edges, captions, descriptions and equivalent ordered reading steps. `components/concept-diagram.tsx` preserves unique accessible IDs, legible larger diagrams with a focusable scroller, and a text route on phones. Compare/branch/reference diagrams replace a one-layout-for-every-concept approach. `focused-lesson-notes.ts` integrates them into the actual learner lessons and read-only Owner Preview. Five executed Python examples and trace tables support prediction before practice. Run `verify-instructional-content.mjs` and the documented browser/device checklist before any publication. Static SVG render review is not browser acceptance.

Sprint 3: the 14 focused SVGs now remain available on small screens in labelled, focusable horizontal scrollers, alongside the same visible ordered text explanations. Coarse-pointer and keyboard focus styles are preserved. This is a source/component improvement, not proof of physical-device or screen-reader acceptance; record those checks separately.

## Current focused expansion

Six additional diagrams bring the supported concept-diagram collection to 20 and all teaching-note placements to 25. They reuse the same accessible SVG renderer, focusable horizontal scroller, ordered text explanations and actual learner/owner placements. Exact lesson IDs and practice tasks are in `LEARNING-QUALITY-PROJECTS-SPRINT.md`. Coverage remains partial; no new full Cloud/SQL course or professional security environment is implied.
