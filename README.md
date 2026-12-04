# video-kit

Remotion kit for product tutorial and feature videos. One storyboard per video; the kit handles
layout, timing, crossfades, the chapter bar and voiceover. The `/feature-video` Claude Code
skill (in `plugin/`, see "Setup") drives the whole flow.

**Launch films:** [`easify-ai/`](easify-ai/README.md) is a second, separate kit for cinematic launch,
promo and brand films: HTML scenes rendered frame by frame, 3D glass, Google Flow clips, music,
effects and voice. It holds the full source of the Easify AI launch video and the method behind it
(concept, Flow reference frames and prompts, sound placement and mixing). The `/launch-video` skill
in the same plugin drives it.

## Setup

Needs Node 20.11 or later and ffmpeg (`brew install ffmpeg`). `npm install` also downloads the
Chromium that captures use.

    git clone https://github.com/akash-no-iocod/video-kit.git ~/video-kit
    cd ~/video-kit && npm install
    cp .env.example .env

Put your own `GEMINI_API_KEY` in `.env`, or leave it out and make voices in AI Studio.

Then install the skill in Claude Code (the repo is private: your GitHub login needs access):

    /plugin install feature-video --marketplace akash-no-iocod/video-kit

or, on older versions:

    /plugin marketplace add akash-no-iocod/video-kit
    /plugin install feature-video@video-kit

If you had the skill as a plain folder before, remove it, or `/feature-video` keeps opening the
old copy: `rm -rf ~/.claude/skills/feature-video`.

Ask Claude for a video of a feature from any project, or run the skill by name. The skill
expects the kit at `~/video-kit`; if yours is elsewhere, set `VIDEO_KIT` to its folder in your
shell profile. The skill pulls the kit before each video, so the two stay in step.

### Updating the skill

Changes to the skill go in `plugin/skills/feature-video/`. Bump `version` in
`plugin/.claude-plugin/plugin.json` with every change, or nobody gets it. Teammates are not
updated automatically; they run:

    /plugin marketplace update video-kit
    /plugin update feature-video@video-kit

## Commands

    npm run new -- <id> --brand <export> --title "..." --url <app>   start a video
    npm run capture -- <id> [--login] [--headed]                    screenshots + click targets
    npm run tts -- <id> [--only a,b] [--force] [--dry]              voice via Gemini (needs .env)
    npm run script -- <id> [--only a,b]                             text to paste in AI Studio
    npm run split -- <id> <take.wav> [--only a,b] [--cuts t1,t2]    cut an AI Studio take into lines
    npm run studio                                                  preview at http://localhost:3000
    npm run render -- <id>                                          out/<id>.mp4
    npm run still -- <id>--<scene> out/x.png --frame=60             one scene, one frame
    npm run audio:index [-- <id>]                                   after copying clips in by hand

## Flow

1. `npm run new` creates `videos/<id>/` (storyboard + capture config) and registers it.
2. `capture.ts` lists the click path; each `{ shot, targets }` step saves a 2x PNG and a JSON
   with the box of every target, so scenes point at buttons without measuring anything.
   `replace` / `blur` / `hide` scrub private data before each shot. Logins are saved per host
   in `.auth/` (git-ignored); the person signs in themselves with `--login` and closes the
   window when done. A failed step leaves a scrubbed screenshot in `out/capture-<id>/`.
3. The storyboard lists scenes in order. Prefer the kit scenes: `ChapterCard` (Arcade-style
   intro and outro: title, subtitle and button on the left, the screen as a card on the right over
   a blurred backdrop), `Checklist`, `BrowserSteps` (captured screens, cursor, clicks, zoom),
   `PhoneSteps` (phone screenshots, taps), `LogoOutro` (Arcade-style closing logo build-up:
   arcs spin in, the word wipes in behind a bar that drops into the dot; needs the brand's
   `logoParts`, see `brands/easify-logo.ts`), and the older `TitleCard` / `EndCard`.
   Video-specific scenes go in `videos/<id>/scenes/`.
   `BrowserSteps` defaults to the Arcade-style `center` layout, with one cue per step at most:
   clicks are shown by the cursor alone; a `highlight` step (typing, reading) gets a spotlight
   box (rest of the screen dimmed) and its `label` ("Enter your **email**") beside it; other
   steps get nothing unless they set a `label`. Captions are not shown here, so add labels only
   where the cursor and voice are not enough. Colour: the brand's `colors.hotspot` (Easify blue
   `#194B89`). `cursor={false}` swaps the cursor for a pulsing dot. `layout="right"` / `"top"`
   keep side captions.
   Finished videos are kept out of this repo (see "Finished videos" below).
4. Each scene's `say` lines hold the script. `npm run tts` turns them into clips; or paste
   `npm run script` into AI Studio and `npm run split` the take.
5. Preview in the Studio (each scene also has its own composition), then render.

## Layout

    kit/                 same for every project
      brand.tsx          Brand + Voice types, <BrandProvider>, useBrand()
      storyboard.ts      Storyboard / Scene / Line types, defineVideo()
      capture.ts         capture config types, Shot, asShot()
      Video.tsx          composition: audio-driven timing, crossfades, chapters, voiceover
      anim.ts, time.ts   easing helpers, FPS and sec()
      components/        Browser, Phone, Highlight, Hotspot (dot, label, spotlight), Touch, Cursor, StepText, StepHeader, Reveal,
                         ChapterBar, Flow, NewChip, Icon (Lucide subset in icon-data.ts)
      scenes/            ChapterCard, LogoOutro, TitleCard, Checklist, BrowserSteps, PhoneSteps, EndCard
    brands/<name>.ts     colours, font, logos, site, narrator voice (easify: light + dark; acme: demo)
    videos/<id>/         storyboard.tsx, capture.ts, scenes/, audio-src/ (original takes)
    videos/index.ts      list of videos
    scripts/             the npm commands above
    plugin/              the /feature-video Claude Code skill; .claude-plugin/ is its marketplace
    public/brands/...    fonts, logos
    public/videos/<id>/  screens/ (captures), audio/ (<line-id>.wav, durations.json), other assets

`videos/kit-demo` is a small end-to-end example on the neutral Acme brand: a sample app in
`videos/kit-demo/app`, captured with `npm run capture -- kit-demo`, played with
`BrowserSteps` and `PhoneSteps`.

## Timing comes from the voiceover

Each scene has `minSecs` (its own animation) and `say` lines placed `at` seconds in. The kit
reads `audio/durations.json` and makes the scene last until its last line ends plus
`tailSecs` (0.5s), or `minSecs`, whichever is longer. Lines without audio are skipped, so a
video renders before its voiceover exists.

## Voice

Set the narrator on the brand (`voice: { name, style }`); a storyboard can override it. The
TTS script uses the Gemini Interactions API (`gemini-3.8-flash-tts` by default), trims
silence, matches loudness, keeps raw output in `audio-src/tts/`, and remembers what each clip
was made from, so only changed lines are regenerated. Clips it did not make (recorded takes)
are kept unless `--force`.

## Rules learned the hard way

- One audio file per line. A trimmed `<Audio>` in the Studio briefly plays from the start of
  its file before seeking, which doubles the voice.
- Cutting with ffmpeg: `-ss` before `-i`, or `afade` timestamps are off and the clip comes out
  silent. The scripts check every clip's loudness.
- Keep original takes in `audio-src/`.
- Scrub real phone numbers, emails and names; use 555 numbers in rebuilt screens.
- Screen recordings: export frames at 30fps (`-vf fps=30`) and play them with
  `recFrame(dir, frame, count)` so a scene longer than the clip holds the last frame.
- Say each instruction once.

Remotion is free for individuals and small teams; larger companies need a company license
(see remotion.dev/license).

## Finished videos

The repo holds the kit and one small example (`videos/kit-demo`). A video's folders
(`videos/<id>/` and `public/videos/<id>/`, with its captures, recordings and takes) can hold
private screens, so `.gitignore` keeps every video but the demo out of git. Do not commit its
line in `videos/index.ts` either. Once the MP4 is delivered, move both folders somewhere else
and remove the video's line from `videos/index.ts`. To work on one again, move
both folders back to the same places and add the line back.
