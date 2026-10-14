# Visual lesson production

Current state: player and placement support are implemented; 30 tutorial briefs are planned. There are **no published recordings yet**. The owner can inspect `/admin/media`. This is a production list, not an upload or video-generation service.

## Teaching and review

Use original scripts grounded in the lesson's learning objective. Explain why the idea matters, show an everyday example, trace a small demonstration, and finish with an activity. Aim for about 5–15 minutes when useful; clarity matters more than length. Narration and diagrams can replace an on-camera presenter. Verify every code example and its output. Do not copy other courses or treat an AI-generated script as reviewed instruction.

Supply accurate synchronized captions and a full transcript, including important visual information. Test the recording on a phone and desktop, on a slow connection, with captions on and sound off. Native controls and transcripts must remain keyboard accessible. The player does not autoplay or download video before the learner starts it. Switching out of the Learn tab pauses playback. Watching never awards checkpoint credit or XP.

## Adding a reviewed recording

1. Save an optimized MP4 or WebM in `public/media/`. Save a WebVTT caption file beside it. Keep filenames simple. Include a small optional poster image. Large-scale video storage/CDN is a later hosting decision; do not bundle a large course library into the application. For YouTube, replace `src` with a valid eleven-character `youtubeId`, retain the full transcript and locally readable WebVTT caption references, and manually verify the actual YouTube captions. Local caption files are not injected into the embedded YouTube player.
2. In `lib/learning/media.json`, replace the corresponding planned item with the structure below. Use a real reviewed recording, not a placeholder. Retain its stable `id` and `placement`.
3. Run `node scripts/verify-media.mjs` before the normal build and platform checks. The preflight catches missing media, captions, transcript, review date and invalid placements; it cannot judge teaching accuracy or synchronization.
4. Review the player in its skill/lesson location, then publish through the normal Sites source and deployment workflow.

```json
{
  "id": "python-introduction",
  "placement": {"kind": "skill", "id": "python"},
  "title": "What is programming? Meet Python",
  "status": "published",
  "src": "/media/python-introduction.mp4",
  "poster": "/media/python-introduction.webp",
  "captions": [{"src": "/media/python-introduction.en.vtt", "language": "en", "label": "English"}],
  "transcript": "Replace this with the complete reviewed narration and descriptions of important visuals.",
  "durationSeconds": 360,
  "reviewedOn": "2026-09-26"
}
```

The example is a schema illustration, not an existing media file. Set the duration and review date from the actual reviewed recording. For a lesson use its permanent curriculum ID, for example `{"kind":"lesson","id":"python-foundations-1-1"}`. The media preflight checks IDs against the curriculum registry. Only published records appear to learners or in `GET /api/v1/media`; planned briefs remain excluded from that response. The same versioned endpoint can supply a future app. Video playback position is not yet synchronized across devices.

## Welcome illustration

`public/images/welcome-guide.png` was generated with the built-in image-generation tool on 2026-09-26. It has genuine transparency and no brand text so it can survive a rename. The animation is a short CSS entrance/tilt of the illustration, with reduced-motion support; it is not a talking avatar or video.

Prompt: One original small friendly robot learning companion for a premium adult technology-learning website, mature and approachable, warm expressive eyes, hand raised in welcome, compact laptop beside it. Polished soft matte 3D illustration, restrained industrial design, rounded forms, full body and laptop visible in a square composition with transparent margins. Soft studio illumination, calm personality, deep navy body and cyan accents, readable on dark navy. Genuinely transparent alpha background; no floor, environment, text, logo, brand details, watermark or checkerboard.

## Sprint 1 media checks

Hosted MP4/WebM and YouTube use the same metadata checks. Exactly one source is required, with a real duration, valid past/current review date, full transcript and captions. Language-suffixed caption filenames (for example `.en.vtt`) are supported. Python and all four workshop paths have validated lesson/module placements. Owner Preview lists planned briefs as unavailable recordings. Learner workshop pages render only valid published placements. No recording was created or published in this sprint. YouTube is loaded only on request and can be unloaded; transcripts use theme-aware readable colors. Metadata checks do not prove availability, rights, caption synchronization or teaching accuracy.

## Sprint 2 pilot package

Three existing planned IDs have original recording packages in `docs/video-pilot/`: `python-values`, `python-repetition-2-recap`, and `cybersecurity-introduction`. Scripts, scene directions, demonstration fixtures, planned narration/visual-description transcripts and draft VTT timings are ready for rehearsal. No video or narration audio exists; captions require synchronization to a real recording. Target durations include demonstration and reflection holds. None of these documents is wired to the player or changes publication status. Run the instructional-content checks, then follow the actual recording/review workflow above.

## Sprint 3 first-pilot recording kit

`docs/video-pilot/variables-kit/RECORDING.md` is the priority handoff: eight original 1920×1080 SVG scenes, tested Python fixture/output, original-artwork hash manifest and untimed caption template. Rebuild artwork with `node scripts/prepare-video-pilot.mjs`. It does not generate audio/video. Record and review this pilot before the other two. Use `scripts/retime-pilot-captions.mjs` only with actual measured cue times; output is a candidate caption file requiring human synchronization review. No pilot is recorded or published. The media catalog, stable placements and player activation remain unchanged.
