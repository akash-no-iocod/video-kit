---
name: launch-video
description: >
  Make or edit a cinematic launch, promo or brand film (like the Easify AI launch video) with the
  HTML-scene kit in video-kit/easify-ai: concept from real usage data, script, reference frames
  for Google Flow with motion-only prompts, scenes built in code (3D glass, animated product UI),
  Gemini voice, Mixkit music and effects placed per event, mix, assembly and frame-by-frame checks.
  Use for a launch/teaser/promo/brand video, for any change to the Easify AI video (scene, timing,
  colour, tagline, voice, music, effects), or for Flow prompts and reference images. For
  step-by-step feature tutorials use the feature-video skill instead.
user-invocable: true
argument-hint: "[film folder or what to change]"
---

# Launch video

The kit is the `easify-ai/` folder in the video kit: `$VIDEO_KIT/easify-ai` if `VIDEO_KIT` is
set, otherwise `~/video-kit/easify-ai`. Before anything else, read its `README.md` (layout,
commands, timeline). Then read the doc for the task:

| Task | Read |
|---|---|
| New film, or any change to the plan | `docs/METHOD.md` (the full flow and checkpoints) |
| Anything involving Google Flow, reference images, clip cleanup or placing a clip | `docs/FLOW.md` |
| Music, effects, voice, mix, loudness | `docs/SOUND.md` |
| Any visual change (always skim it) | `docs/LESSONS.md`: the owner's rules from past reviews |

If the kit is missing, ask before cloning
`git clone https://github.com/akash-no-iocod/video-kit.git ~/video-kit`. Then run
`cd ~/video-kit/easify-ai/build && npm install && cd .. && scripts/fetch-mixkit.sh`. It needs
Node 20+, ffmpeg 7+, Python 3 and Google Chrome.

## Rules (always)
- Don't delete, commit or push unless the user asks. Temp files go in the session's scratch
  folder. Never print API keys: `GEMINI_API_KEY` comes from the user's environment or env file.
- **Work on a copy for a new film.** Copy `easify-ai/` to a new folder, and keep the Easify film
  as the reference.
- **Every round is a version.**
  - Before editing a scene or lib file, back it up as `name.vNN.ext`.
  - Re-render only the scenes you touched, and assemble `out/<film>-vNN.mp4`.
  - Add a `## vNN` section to the film's README: what changed, which files were re-rendered,
    the assembly.
- **Check frames before reporting.**
  - Take stills of every changed moment from the final mp4.
  - Look at every frame across a hand-off or dissolve.
  - Measure (`capture.mjs --eval`, pixel sampling) for position and colour claims.
  - Check loudness at −14 LUFS and the voice at 8–10 LU over the bed.
- **Report in plain words:**
  - what changed, and why when you made the call
  - what you checked
  - anything left undone

  Ask only real decisions, as 2–4 options with a recommendation.

## New film: the flow (details in docs/METHOD.md)
1. **Concept from real data.** Find where users get stuck (analytics, support), and give the
   story the audience's world (Easify: fintech demo data). Write the brief, script and shot list.
   ⏸ owner approves.
2. **Style test.** Build two scenes at full quality. ⏸ owner approves the look.
3. **Reference frames for Flow.**
   - Render exact start and end frames in code (same subject, framing and background).
   - Write motion-only prompts (FLOW.md has the ones that worked).
   - The owner runs Flow (Veo 3.1 Quality, 16:9, 2–4 takes) and sends the clips back.
   - Check every take frame by frame.
   - Clean the chosen take (watermark by reverse alpha, crushed blacks, denoise, sharpen,
     interpolation only on slow moves).
4. **Scenes.**
   - One HTML page per scene with `window.DURATION` and a deterministic `window.render(t)`.
   - Use the product's own UI look, icons and colours, taken from its repo, not generic icons.
   - The 3D glass arcs come from `lib/glass.js` and `lib/montarcs.js`; Flow clips go into light
     scenes through `lib/flowbot.js`.
5. **Voice.**
   - One Gemini TTS file per line. ⏸ the owner picks the voice from 3–5 samples.
   - Don't repeat the brand name in back-to-back lines.
6. **Sound.**
   - Shortlist about 5 Mixkit tracks and line each one's drop up with the big moment.
   - Render one cut per track. ⏸ the owner picks by ear.
   - Add one varied effect per event, with its peak on the frame.
   - Keep the voice on top and master to −14 LUFS (`audio/mix.py` is the template).
7. **Assemble and check.** Run `scripts/assemble.sh`, check stills, loudness and the voice gap,
   then report.

## Editing the Easify AI film
1. Map the user's timecode to a scene with the README timeline (s03 local = global − 20.544,
   s04 local = global − 72.044).
2. Render stills there to see the problem before changing anything.
3. Fix the cause, in the shared lib if the problem shows up in more than one place (for example
   the `Chat` class for every chat mockup).
4. Re-render that scene to `out/<scene>-vNN.mp4` and assemble with the unchanged scene renders.
   Re-run `audio/mix.py` only if the voice, effects or timing changed.
5. Check the frames, update the README, and report.

## Quick commands (from the kit folder)
```bash
cd build && node capture.mjs scenes/s04-outro.html ../out/s04-v25.mp4
node capture.mjs scenes/s04-outro.html ../out/chk --stills 5,6.6,10 && ./sheet.sh ../out/chk 4 480
node capture.mjs scenes/s04-outro.html x --stills 10 --eval "JSON.stringify(document.querySelector('#cta').getBoundingClientRect())"
cd .. && python3 audio/mix.py audio/mix.wav
python3 audio/mix.py /tmp/vox.wav vox && python3 audio/mix.py /tmp/bed.wav bed && python3 audio/scripts/voice_gap.py /tmp/vox.wav /tmp/bed.wav 77.744:3.72
scripts/assemble.sh out/easify-ai-v25.mp4 out/s01.mp4 out/s01b.mp4 out/s02i.mp4 out/s03.mp4 out/s04-v25.mp4 audio/mix.wav
```
