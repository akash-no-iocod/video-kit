# Flow round 5: the whole intro made in Flow (fresh start, 3 Dec)

Why the intro failed so far: Flow made the bot on pure black, and I cut it out, shrank it and laid it over a background made in code. That loses sharpness, the light never matches, and the result looks pasted on. New rule: **Flow makes the full shot, with the background in it, and I use it as it is** (no cut-out, no shrinking). I only join the shots and add the music.

Settings: Veo 3.1 **Quality** (not Fast), 16:9, 1080p (download the 4K upscale if Flow offers it), 3–4 takes each.
Files: `flow/refs-v5/`.

## Step 1. Two still frames (Flow → Create image, with a reference image)
The background must be identical in both, so make the logo image first, then use it as a second reference for the bot image.

**1a. Logo frame.** Reference: `A0-logo-on-black.png`
> Keep the logo exactly as it is: same shape, size, position and colours. Replace only the black background with a deep, soft charcoal backdrop that has a very gentle out-of-focus glow of warm light behind the logo, fading smoothly to near black at the edges. It should feel like a premium studio: calm, soft, with depth. No room, no floor line, no walls, no objects, no rings, no text.

**1b. Bot frame.** References: `A0-bot-on-black.png` + the image you picked from 1a
> Keep the character exactly as it is in the first image: same shape, size, position and colours. Put it on exactly the same background as the second image. No other changes.

## Step 2. Shot A: logo becomes the bot (8 s)
Frames to Video. Start frame: 1a. End frame: 1b.
> Smooth premium logo-to-character transformation, cinematic and ultra clean. The three logo arcs (yellow, red, blue) start rotating around their shared centre, slowly then faster, and glide together into one continuous ring; the flat colours soften into a glowing rose, soft blue and warm yellow gradient, like light through frosted glass. The ring becomes a rounded-rectangle visor, its centre fills with glossy black, and a white speech-bubble shell grows around it with a small tail at the bottom left. Two white eyes switch on and blink once, and the character settles. Very slow push-in. The soft background stays the same throughout. No text, no extra objects, no particles.

(This is your first prompt. Only the "pure black background" part is changed, now that the background comes from the frames.)

## Step 3. Shot B: into the visor (6–8 s)
Frames to Video. Start frame: the last frame of your chosen shot A (send me the clip and I'll export it, or use Flow's Extend). No end frame.
> Slow, smooth camera push-in toward the character's black glass visor. Soft reflections glide across the curved glass. The eyes fade into the black. The camera keeps moving in until the black glass fills the whole frame. No light inside the visor, no glow, no flash, nothing added.

I join shot B to the light world with a soft fade from the black glass to the pastel scene (`B-end-light-world.png` is the first frame of that scene), timed to the music.

Optional (try one take): give `B-end-light-world.png` as the end frame of shot B, so Flow itself moves through the glass into the light scene. If the bot changes shape or anything warps, we keep my fade.
