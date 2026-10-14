# Variables pilot: recording and release handoff

Status: **artwork and executable recording kit; no audio/video recorded**. Work through this pilot before producing the loops and cybersecurity pilots. The media catalogue stays planned. Do not load the slides or draft captions into the lesson player as a substitute for a recording.

## Inputs and scene plan

- Narration and camera/hold directions: `../variables.script.md`.
- Planned narration/visual-description transcript: `../variables.transcript.md`.
- Eight original 1920×1080 SVG scenes: `scene-01.svg` through `scene-08.svg`.
- `demo.py` and `demo.expected.txt`: additional worked example, not the graded exercise solution. Run with `py demo.py` on Windows or `python3 demo.py` elsewhere. Expect two lines: 4, then 5. Change only the initial 4 to 7 and expect 7, then 8; do not overwrite the supplied fixture.
- `caption-timings.template.json`: narration cues with intentionally missing timing. Sprint 2's `../variables.draft.vtt` is for rehearsal only.
- `asset-manifest.json`: original-artwork inventory and SHA-256 hashes. Fonts refer to system sans-serif/monospace; no font files, stock imagery, music or third-party course media are supplied. Verify the actual recorder's font and voice rights before release.

| Scene | Planned window | Action to record / acceptance observation |
| --- | --- | --- |
| 01 | 00:00–00:45 | Introduce two counts and the prediction objective. No private account visible. |
| 02 | 00:45–01:30 | Type `counter = 4`. Explain right-side evaluation before name binding. |
| 03 | 01:30–02:15 | Add `original = counter`. Hold before revealing the reassignment result. |
| 04 | 02:15–03:00 | Highlight `counter + 1`; move only the counter reference. This is not a RAM diagram. |
| 05 | 03:00–03:45 | Record a real execution of demo.py. Keep code and the two output lines readable together. |
| 06 | 03:45–04:30 | Predict 7/8, change the initial value and record the new execution. |
| 07 | 04:30–05:15 | Explain that the actual checked brief supplies starting_count and a different increase. Do not paste a complete checked-task solution. |
| 08 | 05:15–06:00 | Ask the three exit questions and point to types as the next concept. |

These windows are planning targets, including pauses. Measure the recording; do not pad narration to claim a six-minute lesson. Scene 07 may use the supplied slide when an authorized staging learner screen is unavailable. Do not film an authenticated production account or fabricate a learner acceptance session.

## Record on the owner's Windows laptop

1. Create a new local working folder outside the repository for takes. Copy the kit there. Use an empty editor/terminal window with no profile name, email, tokens, browser notifications or real learner work visible. Turn off notifications for the take.
2. Use an available screen recorder. No recorder subscription or paid generation is required by this kit. Confirm microphone permission and record a ten-second sample first. Replay on headphones and the laptop speaker; reject clipping, heavy hiss, missing words or source/output too small to read.
3. Use 1920×1080 at 30 fps where the laptop supports it; 1280×720 is acceptable only after readability review. Increase editor font size and record the code execution, rather than showing a static output while saying it ran. The SVGs are title/relationship cards and editable overlays, not recordings.
4. Narrate the existing script in short takes, reading important names, values and output order aloud. Pause for predictions. Keep the cursor out of labels and leave space for captions. Do not add unlicensed music. Save the original narration and screen takes before editing.
5. Cut mistakes and long setup waits. The final duration must come from the actual export. Export an ordinary H.264 MP4 with AAC audio, or a compatible WebM, at a bitrate appropriate to the measured legibility. Encoding settings alone do not prove quality.
6. Fill measured start/end seconds for every cue in a copy of caption-timings.template.json. Update `durationSeconds` from the actual file and `status` to `timed-against-recording` only after listening. Keep cues readable, normally at most two lines, and break at natural phrases. Do not mechanically reuse the old 45-second scene timings.

From the repository root, generate a **new** VTT (the tool refuses to overwrite):

```text
node scripts/retime-pilot-captions.mjs path/to/measured-timings.json path/to/python-values.en.vtt
```

The tool rejects missing/negative/overlapping/out-of-duration/rounded-zero cues. It cannot hear speech, determine reading speed or prove synchronization. A second reviewer must listen to the full video with captions and correct any mismatch. Revise the transcript to match the edited narration, retaining important visual descriptions.

## Required release evidence — currently all pending

Record reviewer/date and actual observations for: correct prediction/output; no full graded solution; narration intelligible without video; labels legible on phone/fullscreen and desktop; captions synchronized at start/middle/end and after cuts; sound-off comprehension; keyboard controls/transcript fallback; slow-connection fallback; rights/voice consent; real duration/file size/hash. Use a real recording to complete these checks. No sign-off is implied by this kit.

Only after those checks and owner publishing approval: retain media ID `python-values` and placement `{ "kind": "lesson", "id": "python-foundations-1-1" }`; add the actual optimized file, final VTT, matching transcript, measured duration and genuine review date using `docs/VIDEO-LESSONS.md`. Run media/build tests and inspect that lesson in staging. GitHub synchronization is not permission to deploy. Do not start the other recordings until this pilot demonstrates acceptable teaching, audio and caption quality.
