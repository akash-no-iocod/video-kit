# easify-ai: launch-film kit (the Easify AI video)

A second way to make videos in this repo, next to the Remotion tutorial kit. Use it for **launch,
promo and brand films**: cinematic intro, 3D glass, an animated product story, music, effects
and voice. The Remotion kit is still the better fit for step-by-step **tutorials**.

Built from the Easify AI launch video (Dec 2026, owner-approved final v24, 85.3 s, 1920×1080,
30 fps, −14 LUFS). Everything needed to re-render or edit that film is here. It is also the
template for the next film. The `launch-video` skill (`plugin/skills/launch-video/`) drives it.

How it works: every scene is an **HTML page** with a deterministic `window.render(t)`.
`build/capture.mjs` (Playwright and real Chrome) screenshots it frame by frame into ffmpeg. The
scenes are joined with short dissolves, and a Python/ffmpeg mix adds music, effects and voice.
There is no Remotion and no licence fee.

| Doc | What's in it |
|---|---|
| [docs/METHOD.md](docs/METHOD.md) | **The whole flow, start to finish**: concept, story, reference frames, Google Flow, scenes, voice, sound, mix, assembly, frame checks, review rounds |
| [docs/FLOW.md](docs/FLOW.md) | Google Flow (Veo): how to make the reference images, prompts that worked and ones that failed, settings, clip cleanup, putting a clip into a scene |
| [docs/SOUND.md](docs/SOUND.md) | Music, sound effects and voice: sources, the exact placement map, gains, ducking, loudness checks |
| [docs/LESSONS.md](docs/LESSONS.md) | Owner feedback turned into rules (design, motion, colour, copy) and technical gotchas |
| `docs/brief-v2.md`, `docs/plan-v5.md`, `docs/references-and-assets.md` | The original brief, the Flow plan and the reference research |

## Setup

Needs Node 20+, ffmpeg 7+, Python 3 and **Google Chrome** (real Chrome, for GPU three.js and
H.264 video in the page; set `CHROME=/path/to/chrome` if it isn't in the macOS default place).

    cd easify-ai/build && npm install          # playwright-core + three (separate from the Remotion kit)
    cd .. && scripts/fetch-mixkit.sh           # music + SFX into audio/mixkit/ (not committed: Mixkit licence)

The voice needs `GEMINI_API_KEY` in your environment, and only for new lines. Never print it.

`out/` is git-ignored. On a fresh clone, render the five scenes once (commands below; s03 takes the
longest), then edit and re-render only what you change.

## Layout

```
easify-ai/
  build/
    capture.mjs        render a scene: mp4, stills, or --eval a JS value at times
    sheet.sh           tile stills into one contact sheet (time order)
    tts.mjs            one voice line with Gemini TTS
    music.mjs          Gemini music test (not used in the final; Mixkit won)
    make-appicons.py   app icons (SVG) → lib/appicons.js (window.APPICON)
    scenes/            s01-intro, s01b-visor, s02i-hero, s03-story, s04-outro (.html)
    lib/               anim.js (helpers, Chat stack, icons), glass.js (three.js glass arcs + beads),
                       montarcs.js (arc ring → exact logo), flowbot.js (Flow clip through a round mask),
                       arcs.js, logoflat.js, galaxy.js (dark intro sky), brand.js (wordmark unit),
                       appicons.js, ui.css (cards, chat, pills, tokens)
    assets/            logos (incl. the ~10% darker *-dark10.svg used at the end), bot PNGs,
                       cleaned Flow clips (intro-k, visor-k120, r1-full60, r2), app-icons/
    fonts/             Poppins
  audio/  mix.py (the v24 mix), cues.json (scene event times), scripts/ (voice_gap, find_drop, find_loop)
  voice/  script.txt, placement.json, lines/L01–L12.wav (approved Gemini takes, voice Achird)
  flow/   prompts-v2…v5.md (what was sent to Flow, in order), wm-*.png (watermark masks)
  scripts/ assemble.sh, fetch-mixkit.sh
  out/    renders (git-ignored)
```

## Commands (from `easify-ai/`)

```bash
cd build
node capture.mjs scenes/s03-story.html ../out/s03.mp4                    # one scene → mp4
node capture.mjs scenes/s04-outro.html ../out/check --stills 5,6.6,10    # stills at scene times
node capture.mjs scenes/s04-outro.html x --stills 10 --eval "document.querySelector('#cta').getBoundingClientRect().top"
./sheet.sh ../out/check 4 480                                            # contact sheet
cd ..
python3 audio/mix.py audio/mix.wav                                       # music + SFX + voice, −14 LUFS
python3 audio/scripts/voice_gap.py vox.wav bed.wav 77.744:3.72          # voice vs bed (aim 8–10 LU)
scripts/assemble.sh out/easify-ai-v25.mp4                                # five scenes + mix → final
```

Render only the scenes you changed. Keep the others' mp4s and pass them to `assemble.sh`.

## Timeline (v24)

| Global | Scene (length) | What |
|---|---|---|
| 0–5.6 | `s01-intro` (5.61, time-remapped Flow clip) | Easify logo → glass ring → bot, on a dark sky |
| 5.46–7.86 | `s01b-visor` (2.4) | push into the visor, light floods out |
| 7.74–20.99 | `s02i-hero` (13.25) | lights on, glass arcs, "Meet Easify AI.", ask pill typing prompts |
| 20.54–72.04 | `s03-story` (51.5; global = local + 20.544) | Number 0–7.6 · Contacts 7.6–14.6 · Campaign 14.6–25.2 · Replies 25.2–32.2 · Account 32.2–38.2 · Control 38.2–45.4 · Montage 45.4–51.5 |
| 72.04–85.34 | `s04-outro` (13.3; global = local + 72.044) | wins fly in, the glass arc ring becomes the flat logo, wordmark, "Marketing, made effortless.", ask bar |

Dissolves: .15 s at 5.464, .12 s at 7.744 and .45 s at 20.544; s04 is a hard cut. Demo business:
the fictional fintech **Fernway** ("Premier Members", savings-rate campaign). Phone numbers are
only in the 555-01xx range, and "Sarah M." is made up.

## Licences
Mixkit music and SFX are free for commercial use with no credit, but the files must not be
redistributed. That is why they are fetched, not committed (check https://mixkit.co/license/
before a release). Poppins is OFL. The Flow clips were made with Google Flow (Veo 3.1) from our
own reference frames. The voice is Gemini TTS. Easify logos and app icons belong to Easify.
