# Instructional visual system

NathLab uses instructional visuals to clarify a specific concept. A visual is part of the lesson explanation; it is not a decorative banner and does not replace the text alternative.

## Current verified coverage

Five reviewed foundational lessons have an original, code-native diagram:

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
