# Google Flow (Veo) for launch films: reference images, prompts, cleanup

Flow makes the shots that code can't do convincingly: an organic transformation (logo → bot), a
camera move into real-looking glass, and small character acting (nod, look). Everything else is
built in code. Below is what worked, what failed and why, from the Easify AI film. The raw rounds
are in `flow/prompts-v2…v5.md`, and the reference frames are in `flow/refs/`.

## The rules that made Flow usable
1. **Claude renders the reference frames, then Flow animates them.** Use Frames to Video with our
   exact start frame, and an end frame when the shot must land on a known pose. Without frames,
   Flow invents shapes and colours: the "glass shapes" test came back as generic, off-brand
   blobs.
2. **Prompts describe only the motion.** The frame already sets the look. Material words
   ("liquid", "wet", "glow") made Flow add water droplets, beige flares and light blobs.
   - Good: *"The bot gives two small, happy nods, its eyes squint into gentle smiles, then it
     settles back to looking at the camera. Locked camera. Only the bot moves; the background
     stays exactly the same."*
3. **Use the same image as both the start and end frame** for character reactions. The clip then
   starts and ends on the exact pose, so it cuts in and out cleanly.
4. **Backgrounds:**
   - Use pure black for anything composited on a dark stage.
   - For light shots, use the exact light frame from the film.
   - Keep the bottom-right corner plain, because that's where the watermark sits.
5. **Settings:** Veo 3.1 **Quality** (not Fast), 16:9, 1080p (take the 4K upscale if
   offered), 2–4 takes per shot.
6. Claude checks every take frame by frame before anything is built on it, looking for shape
   drift, warping, extra objects and colour shifts.

## Making the reference frames (Claude)
- Draw the frame with the same scene code or SVG as the film, at 1920×1080: the logo from
  `assets/easify-logo-textless.svg`, and the bot in its final look. Files:
  - `refs/01-first-frame-easify-logo.png`: the logo on black (start of the intro)
  - `refs/02-last-frame-easify-ai-bot.png`: the bot on black (end of the intro, start of the
    visor push)
  - `refs/03-extra-bot-shell-no-eyes.png`: the shell without eyes (an in-between option)
  - `refs/04-outro-start-bot-light.png`: the bot on the film's light background (reactions)
  - `refs/05-outro-end-logo-light.png`: the logo on the light background (outro end-frame test)
- Frame the subject where the scene needs it: the same size and position as the code element it
  will replace or join. That makes the composite a pure placement problem.
- For still plates (Flow → Create image with a reference image): first make the background
  image, then use it as the second reference for the subject image, so both share the identical
  background (prompts in `prompts-v5.md`).

## Shots that made the final film

| Shot | Frames | Prompt (short) | Used as |
|---|---|---|---|
| Intro: logo → bot (8 s) | start `01`, end `02` | "Smooth premium logo-to-character transformation… The three logo arcs (yellow, red, blue) start rotating around their shared centre, slowly then faster, and glide together into one continuous ring… the ring becomes a rounded-rectangle visor, its centre fills with glossy black, and a white speech-bubble shell grows around it with a small tail at the bottom left. Two white eyes switch on and blink once… Very slow push-in. Pure black background. No text, no extra objects, no particles." (full text: `prompts-v5.md` shot A) | `assets/intro-k.mp4`, time-remapped in `s01-intro` (1x through the spin, 2.5x through the shell, 1x for the blink) |
| Visor glow "B" (take 1) | start `02` | a slow push-in where the eyes fade and soft white light grows inside the visor. The tightened re-prompt is `prompts-v2.md` 1c ("…the camera stops while the whole bot head is still inside the frame… the lower-right corner plain black…"); the take actually used is the earlier take 1, which pushed in closer | `assets/visor-k120.mp4` (interpolated to 120 fps), in `s01b-visor`, which also adds the light fill and push-through in code |
| R1 happy nod | start = end `04` | the nod prompt above (`prompts-v3.md`) | `assets/r1-full60.mp4` (60 fps), the bot in s02i, the montage and the outro, through `lib/flowbot.js` |
| R2 listening look | start = end `04` | "The bot slowly looks to the left as if listening, blinks once, then turns back to look at the camera. Locked camera…" | `assets/r2.mp4` (s03) |

## What failed (don't repeat)
- **The liquid push-in** ("thick, wet, glossy liquid glass…") came back with water droplets and
  a beige flare. Too liquid; it isn't the UI's style.
- **Flat visor glow (take C):** dull.
- **Glass shapes with no reference:** generic blobs in the wrong colours.
- **Background plates from Flow images** (a photographed studio or gallery room), with the bot
  cut out and placed on them: they looked pasted on, because the light never matches. Either Flow
  makes the whole shot with its background, or the clip goes through a soft mask (below).
- **Cut-outs with a fixed outline** (`botclip-mask.png`) crop the head when the bot turns. Use a
  soft round mask instead.
- **Motion interpolation on fast spins** tears the arcs. Only interpolate slow camera moves.
- **Speed ramps on the logo** (3x → 1x) looked cheap. Ramp only the in-between part (the shell
  forming), and keep the logo spin and the blink at 1x.

## Cleanup of a Flow clip (before it goes into a scene)
1. **Watermark (bottom right).** Remove it by **reverse alpha**. The mark is a semi-transparent
   white overlay with a fixed alpha map `a(x,y)`, so `clean = (frame − 255·a) / (1 − a)`.
   - `flow/wm-mask.png` (1920×1080, grey = alpha) was measured on a pure-black corner of a 1080p
     clip.
   - `flow/wm-edge.png` marks the anti-aliased rim to soften afterwards. `flow/wm-patch.png` is
     a 160×160 detail patch.
   - Re-measure them if Flow changes its mark: average the corner over frames where the
     background behind it is pure black.
   - This only works cleanly where the corner is dark or plain, which is why the prompts ask for
     a plain corner.
2. **Blacks.** Flow's "black" sits at about 7/255 and shows as a lifted box over a darker stage.
   Crush the near-black with a curve, denoise lightly (hqdn3d), and sharpen lightly (unsharp).
3. **Frame rate.**
   - Re-time 24 fps Flow clips for 30 fps scenes (speed 1.25 maps 24 → 30).
   - Slow push-ins can be motion-interpolated to 60 or 120 fps (minterpolate, mci), so speed
     ramps don't stutter. Never do this on spinning arcs.
4. Name the cleaned file `assets/<shot>-k.mp4` (or `-full60`, `-k120`) and keep the raw take in
   `flow/`.

## Putting a clip into a scene
- **Dark scenes** (s01): play the cleaned clip full-frame, with the code background (galaxy)
  composited behind it in screen blend. Remap time in `window.render` (see `s01-intro.html`:
  `srcAt(t)`) instead of re-encoding speed changes.
- **Light scenes** use `lib/flowbot.js`:
  - `createFlowBot(canvas, video)` returns `draw(x, y, scale, opacity, srcTime)`. It seeks the
    video, draws the frame with the visor centre at (x, y), and masks it with a soft radial
    gradient, so the clip's own background and floor shadow fade into the scene.
  - The position and scale come from the code bot it replaces, so the two can swap mid-shot.
- **Seeking is async.** `render(t)` must `await` the seek, so every frame shows the right video
  frame. The capture waits for the render promise.
- Match the hand-off by measurement: the visor centre, its size and its colour at the last frame
  of the clip versus the first frame of the code element (`--eval` plus pixel sampling).
