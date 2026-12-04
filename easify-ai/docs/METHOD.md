# Method: how the Easify AI launch film was made (and how to make the next one)

The order that worked, with what to produce and check at each step. ⏸ marks the points where the
owner approves before you go on. Never skip those: each one saves a full re-render.

## 0. Ground rules for the whole project
- **One folder per film** (copy `easify-ai/` and rename). Renders go in `out/`, and temp files go
  in a scratch folder.
- **Version everything.** Every change round produces `out/<film>-vNN.mp4` and a `## vNN` section
  in the film's README (what changed, which scenes were re-rendered, the assembly line). Before
  editing a scene or lib file for a new round, copy it to `name.vNN.ext`.
- **Re-render only the scenes you touched.** Keep the other scenes' mp4s and re-assemble.
- **Check frames before you report.** Look at stills of every changed moment yourself.
  Step through hand-offs frame by frame, and measure (`--eval`, pixel sampling) when it's about
  colour or position.
- Don't delete, commit or push unless asked. Never print API keys.

## 1. Concept: make it about the viewer's first win (⏸ brief)
1. **Start from real usage, not the feature list.** For Easify, the analytics (Contentsquare,
   30 days) showed where new users fall out: sign-up → first campaign went 310 → 94 → 11 → 1 → 0.
   Other weak spots were failed number buys, rejected CSV headers and the 10DLC page. The story
   follows that setup path: number → customers → first campaign → replies → "am I ready?" →
   "you stay in control".
2. **Pick the audience's world for the demo data.** Easify's main customers are fintech, so the
   demo business became the fictional *Fernway* (savings rate, "Premier Members", "Accounts
   opened"). The first draft, a bakery, felt generic. Keep the data fictional: 555-01xx numbers
   and made-up names.
3. **Give the product a face.** The Easify AI bot (white glass speech bubble, black visor, two
   eyes) carries the intro, the montage and the outro.
4. **Taglines: one opening, one closing, never two at the end.** The opening is "Easify just got
   even easier." The end card is "Marketing, made effortless." with the logo and an ask bar.
5. Write `brief.md`: goal, why these scenes (with the data), brand, taglines, and a shot-list
   table (time, picture, on-screen text and voice), plus pacing (one idea per scene, 6–8 s, every
   UI beat on a sound). See `brief-v2.md`.

## 2. Style test before the whole film (⏸ look)
Build two scenes only (here, "lights on" and the ask pill) at full quality and get the look
approved. Don't build the full story first.

## 3. Reference frames: Claude makes the pictures that Flow animates
Flow (Veo) is used only for shots that code can't do well: the logo → bot transformation, the
visor push-in, and the bot's reactions (nod, look). **Never prompt Flow without our own
frames.**
1. Render the exact start frame (and end frame when needed) from code, with the same logo, bot,
   framing and background as the film. Easify's are `A0-logo-on-black.png` and
   `A0-bot-on-black.png`, plus `04-outro-start-bot-light.png` for reactions on the light
   background.
2. The owner runs Flow with those frames and a short motion-only prompt (see FLOW.md), and makes
   2–4 takes.
3. Check every take frame by frame (shape drift, warping, extra objects). Keep the best and say
   why the others failed.
4. Clean the clip (watermark, crushed blacks, denoise, sharpen, maybe 120 fps interpolation) and
   place it in a scene (see FLOW.md).

## 4. Build the scenes (HTML pages)
A scene page must provide this contract (see any file in `build/scenes/`):
- `window.DURATION`: its length in seconds.
- `window.render(t)`: draws the frame for time `t`. It is **deterministic**: no
  `Math.random`, no clocks and no CSS animations; everything is computed from `t`. It can be
  `async`, for example to seek a video.
- `window.READY = false` until assets are loaded, then `true`.

How the Easify scenes are put together:
- **Product UI redrawn, not screenshotted.** Use the app's real look (ask pill, chat, cards,
  rows), but cleaner and larger for video. Build it from `lib/ui.css` and the `Chat` stack in
  `lib/anim.js`, which measures heights live, folds items and fades the top only once the stack
  has scrolled.
- **Use the product's own assets, never generic icons.** App icons come from the app repo (the
  sidebar glyphs plus the pricing icons: credits, phone, sms-delivered/received/success/
  scheduled), copied by `make-appicons.py` → `window.APPICON`. A missing icon (CSV) gets drawn
  in the same style. Lucide is used only where the app itself uses it.
- **3D glass** (`lib/glass.js`, three.js): the logo arcs as refractive glass tubes plus beads,
  over a soft brand backdrop. Pose fields include `tubes`, `spread`, `rich` and `flat`.
  `montarcs.js` turns three floating arcs into the exact flat logo (geometry measured from the
  SVG at its on-screen size). The `flat` option plus `acesInv` makes the glass show the exact
  brand hex through ACES tone mapping, so the hand-off to the flat SVG logo has no jump.
- **Flow clips in light scenes** go through `lib/flowbot.js`. It draws the clip on a canvas with
  a soft round radial mask, so the clip's own background and shadow blend in. There is no
  cut-out outline, which is what looked badly cropped before.
- **Camera:** slow push-ins on the key card of each beat. No fast spins. Text types itself in
  sync with the sound.
- **Hand-offs between scenes** must match exactly: the same element at the same position, size
  and colour on both sides. Measure the last frame of A and the first frame of B, then pick the
  dissolve length.

Check each scene with stills: `node capture.mjs scenes/X.html ../out/x --stills 1,2.5,4`, then
`./sheet.sh ../out/x 4 480`. Use `--eval "<js>"` to print positions and sizes, for layout
balance (for example, the end-card stack centred on 540). Around transitions, render
**every frame** (`--stills` at 1/30 s steps) and look at each one.

## 5. Voice (⏸ script and voice)
- Write one short line per beat (`voice/script.txt`); the film must still work muted, because
  all key lines are on screen. Don't repeat the brand name in back-to-back lines. In v24, line 11
  "Easify just got even easier." was dropped so the ending isn't "Easify… Easify AI".
- Use Gemini TTS, **one file per line** (`build/tts.mjs <voice> <out.wav> "<text>" "<direction>"`).
  The voice is Achird with a "premium, warm, confident" direction. Audition 3–5 voices first
  (one sample each) and let the owner pick by ear.
- Placement lives in `voice/placement.json`. Line starts follow the scene beats: the voice comes
  in just after the headline appears.

## 6. Sound (⏸ music pick)
See SOUND.md. In short:
1. Shortlist 5 Mixkit tracks and measure where each one's drop is.
2. Line the drop up with the big visual moment (the lights-on hit).
3. Render one cut per track so the owner can pick by ear.
4. Add one effect per on-screen event, varied, with no bells.
5. Keep the voice 8–10 LU on top, and master to −14 LUFS.

## 7. Assemble, check, report
1. Assemble with `scripts/assemble.sh` into `out/<film>-vNN.mp4`.
2. Check the result: the duration, `loudnorm` integrated loudness (−14), and stills at every
   changed moment taken **from the final mp4**, not just the scene renders.
3. Report to the owner in plain words:
   - what changed
   - why (when you made a call)
   - what you checked
   - anything you couldn't do

   Ask only real decisions, with 2–4 options and a recommendation, for example "Darken ~10%"
   vs "Darken ~20%" vs "Keep". Offer previews when the choice is visual.

## 8. Review rounds (what the Easify rounds looked like)
The owner reviews with screenshots and timecodes ("1:07 the blue arc is not in order"). For
each point:
- Reproduce it at the exact global time: work out which scene it is and convert to local time
  using the timeline.
- Fix the cause, not the frame. Example: the first chat message was hidden by a fixed top
  fade. It was fixed in the `Chat` class for every mockup, not in one scene.
- Re-check the neighbours of the fix (the frames before and after, and the other scenes using
  the same lib).
- Add the version section to the README.

## 9. Wrap-up
When the film is approved:
1. Keep only the first and the final version, plus the scene renders the final is assembled
   from.
2. Move the rest to the Trash (not `rm`) after asking.
3. Make sure that what remains still renders: one still per scene, and rebuild the mix.
