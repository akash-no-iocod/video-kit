---
name: feature-video
description: >
  Make a product tutorial or new-feature video with the Remotion video kit at ~/video-kit:
  script, shot list, screen capture, voiceover (Gemini TTS or AI Studio), preview stills and
  the final MP4. Use when the user asks for a video, tutorial video, feature announcement
  video, walkthrough or explainer for a feature, in any project.
user-invocable: true
argument-hint: "[feature or video id]"
---

# Feature video

The kit lives at `~/video-kit`. Read its `README.md` first; it is the reference for layout,
commands and the rules below. Work from the kit folder for every command.

If `~/video-kit` does not exist, set it up (ask before cloning):
`git clone https://github.com/akash-no-iocod/video-kit.git ~/video-kit && cd ~/video-kit && npm install`,
then the user copies `.env.example` to `.env` and adds their own Gemini key (or uses AI Studio).

The user should only have to: approve the script and shots, sign in once for captures, supply
the API key or the AI Studio take, and review the result. Do everything else.

## 1. Understand the feature (no questions yet)

- Read the code, docs and recent diff for the feature in the current project. Find: who it is
  for, what it lets them do, the exact UI path (pages, buttons, their ids), prerequisites,
  and any limits worth saying.
- Look at `videos/kit-demo/storyboard.tsx` (and any other `videos/*/storyboard.tsx`) for tone
  and scene pacing. Finished videos are kept outside the repo, so there may be only the demo.
- Check `brands/` for the project's brand. If there is none, make one (copy `brands/acme.ts`;
  take colours, font and logos from the project's design tokens and assets).

## 2. Checkpoint: script and shot list

Write a table for the user: scene id, chapter, what is on screen, the voice line(s), and the
asset each needs (captured page, phone screenshot or screen recording to supply, or rebuilt
UI). Aim for 45-90s; a single short task can be 20-30s. Shape that works: intro card - hook
(what it is) - what you need - steps - result - outro.

Voice lines: short, one instruction each, said once. No stage directions inside the text.

**Stop and get approval before building.**

## 3. Build

- `npm run new -- <id> --brand <export> --title "..." --url <app url>`
- Browser steps: fill `videos/<id>/capture.ts` with the click path and a `shot` per screen,
  naming `targets` (prefer the element ids; the app's Playwright ids are stable). Run
  `npm run capture -- <id>`. If it needs a login, ask the user to run
  `! cd ~/video-kit && npm run capture -- <id> --login` (they sign in themselves; never type
  their credentials). Pages that redirect signed-in users (a login page) need a separate
  signed-out run; switch on an env var in `capture.ts`. Open the PNGs and check the privacy
  pass worked (no real numbers, emails, names, balances, avatars; no chat widgets or tour
  popovers); add `replace` / `blur` / `hide` rules until it does.
- Scenes, from `kit/scenes`, before writing a custom one:
  - `ChapterCard` for the intro (title, line, button; the screen as a card on the right).
  - `BrowserSteps` for captured screens. Default `center` layout, **one cue per step at
    most**: clicks are shown by the cursor alone (no label, no dot); give a `highlight` plus
    a `label` only where nothing else points at the action (typing into fields, reading a
    value); other steps get no guide, the voice carries them. Never put a label on the
    thing the cursor is about to click.
  - `LogoOutro` for the ending when the brand has `logoParts`; otherwise `EndCard`.
  - `PhoneSteps`, `Checklist`, `TitleCard` as needed.
  Custom scenes go in `videos/<id>/scenes/` and read colours from `useBrand()`.
- Screen recordings the user sends (Jam, Loom, a file): use only the time range they name.
  Export frames with ffmpeg into `public/videos/<id>/rec/<name>/f%04d.jpg` (`-ss` before
  `-i`), cropped to the app (no browser chrome, recorder toolbar or extension bubbles), with
  private text painted out in the frames themselves (`drawbox`, `boxblur`), so real data
  never lands in `public/`. Draw 555 numbers back in the scene, and play the frames with
  `recFrame()` inside `Browser`.
- Phone screenshots come from the user. Find tap boxes by viewing the image; use 555 numbers
  in anything you rebuild. Never invent screens of an app that the user can screenshot; if
  you must rebuild one, say so in your summary.

## 4. Voice

- Keep one narrator per video. If earlier lines were recorded or made in AI Studio, ask the
  user for the same voice rather than mixing in TTS.
- With `GEMINI_API_KEY` in `~/video-kit/.env`: `npm run tts -- <id>` (only new or changed
  lines are generated; hand-recorded clips are kept unless `--force`). The free tier allows
  about 3 requests a minute; retry the failed lines with `--only` after a minute.
- Without a key: `npm run script -- <id>` prints a block to paste into Google AI Studio; when
  the user sends the take, `npm run split -- <id> <take.wav>`. Read the table: if it warns or
  a clip length looks wrong for its text, re-run with `--cuts t1,t2,...`. You cannot listen,
  so tell the user which clips to spot-check.
- The voice sets the timing: scenes stretch to fit their lines. If a line lands on the wrong
  moment, move its `at`, not the audio. Check that consecutive lines do not overlap, and
  that new clips match the others' mean volume.

## 5. Checkpoint: review

- Render stills of every scene (`npx remotion still <id>--<scene> <out.png> --frame=<n>`)
  and look at them yourself first: cut-off buttons, guides off target, overlapping text,
  more than one cue on the same thing.
- `npm run render -- <id>`, check silent gaps:
  `ffmpeg -i out/<id>.mp4 -af silencedetect=n=-40dB:d=1.5 -f null -`
- Copy the MP4 to the Desktop (a new name when updating a video the user already has) and
  give the user: the file, its length, anything you rebuilt rather than captured, and lines
  whose wording you could not confirm.
- Once the user is happy, offer to move the video's folders out of the kit (README,
  "Finished videos"), so the kit repo never holds captures or recordings.

## Rules

- Never delete takes in `videos/<id>/audio-src/`.
- One audio file per line (the Studio doubles trimmed audio).
- ffmpeg cuts: `-ss` before `-i`; check every clip's mean volume.
- Real phone numbers, emails, names and balances never go into `public/` or the repo.
- Do not commit or push unless the user asks.
