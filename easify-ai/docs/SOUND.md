# Sound: music, effects and voice (the approved Easify AI mix)

The result the owner approved has three parts:
- **One punchy track** whose drop lands on the big visual moment.
- **One fitting effect per on-screen event.** They vary: never the same effect over and over,
  and no bells or chimes.
- **A voice that is always clearly on top.** The viewer should feel engaged, not relaxed.

Everything is in `audio/mix.py` (the v24 mix). Copy it for a new film and change the paths,
times and effect list.

## 1. Music
- **Source: Mixkit.** Free for commercial use, with no credit needed. Music is at
  `https://assets.mixkit.co/music/<id>/<id>.mp3`. Listing pages carry JSON-LD `MusicRecording`
  entries with the name, genre and duration. Confirm the licence at https://mixkit.co/license/
  before release. Don't commit the files (`scripts/fetch-mixkit.sh` downloads them).
- **Shortlist about 5 punchy tracks:** EDM, house, future bass, dance-pop or driving build-ups.
  Measure them rather than guessing:
  - `ffmpeg -af ebur128` gives short-term loudness over the first 40 s.
  - `python3 audio/scripts/find_drop.py track.mp3` finds the drop.
- **Line the drop up with the big moment.** For Easify it's the lights-on hit at 7.55 s. Start the
  track at `drop − moment` (`M0 = 17.45` in mix.py: the drop at 25.0 s lands on 7.55).
- **Claude can't listen, so the owner picks by ear.** Render the same cut once per candidate
  (`film-v18-<track>.mp4`) and give each a one-line character description. Warn that dance-pop
  and future bass may have sung vocals. The owner picked **m1210**.
- **Track too short?** Repeat bars on the beat: `python3 audio/scripts/find_loop.py track.mp3
  <bpm> 8` finds a matching 8-bar jump, then splice it with `acrossfade=d=0.04`. Easify uses
  `JUMP_FROM 80.926 → JUMP_TO 68.094` at 149.6 BPM. Let the track's own ending land on the end
  card: make the end card longer rather than fading the music early.
- **Earlier versions** used an original track generated in code (no samples). It was replaced by Mixkit m1210, which the owner picked by ear from the candidate cuts. `build/music.mjs` (Gemini music) is kept for experiments.
  tried and lost to Mixkit on punch.

## 2. Effects (one per event, peak on the frame)
- Mixkit SFX previews are at `https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3`.
  Category pages (`/free-sound-effects/<cat>/`) list ids and titles.
- **Place the peak, not the start.** Measure each file's onset and peak, then trim and delay so
  the peak hits the frame of the visual event.
- `audio/cues.json` is the list of scene event times (pop, click, success, whoosh, typing ticks),
  in an older clock: this cut + 6.856 s. mix.py maps each event type to a rotating set of Mixkit
  sounds.

**The approved map:**

| Moment | Sound (Mixkit id) | Gain |
|---|---|---|
| Logo appears (0.0) | deep impact 1143 | −4 |
| Arcs spin (0.5) | swirl 1493 | −8 |
| Shell forms (2.3) | fast whoosh 1490 | −9 |
| Eyes switch on (4.6) | light pop 3005 | −6 |
| Into the visor | riser 790, peak just before the hit | −6 |
| **Lights on (7.55)** | big hit 788 | −2 |
| Rim turns into arcs (6.75) | fast swirl 1492 | −8 |
| Arcs settle (7.9) | sparkle 2350 | −12 |
| Scatter (12.15) | air whoosh 1489 | −10 |
| Bot flies into the pill (13.3) / pill lands | whoosh 1491 / pop 2357 | −11 / −13 |
| Chips come up | soft 2573 | −17 |
| Typing | real keyboard take 2537, **a different stretch per burst** (never one tick per key) | −11 (pill) / −13 (chat) |
| Send / clicks | 1109, 2577 alternating | −12 |
| Pops (cards appear) | 2357 → 2356 → 3005 rotating | cue − 3 |
| Whooshes (scene moves) | 1491 → 1489 → 1492 → 1490 rotating | −12 |
| Confirm / success | 2867 | −15 |
| Customer's SMS lands on the phone | 2354 | −12 |
| Montage gathers / starts | swirl 1493 / fast swirl 1492 | −11 / −12 |
| Into the logo | riser 790 → deep impact 1143 + low sparkle 2350 | −7 / −3 / −14 |
| Last sheen on the end card | sparkle 2350 | −18 |

General gains: hits −2…−6 dB, whooshes −8…−12, UI −12…−19. The owner asked for the typing to be
clearly audible, so it moved from −17 to −11, and **typing during waits** (the AI "working")
also gets a burst.

## 3. Voice on top
- Gemini TTS, voice **Achird**, one WAV per line (`voice/lines/Lnn.wav`). Start times are in
  `voice/placement.json`; mix.py applies the cut's offset.
- Voice chain: `highpass=f=90, acompressor=threshold=-20dB:ratio=3:attack=5:release=80,
  equalizer=f=3000:t=q:w=1:g=3, volume=+4dB`. Lift single lines that sit on dense bars
  (`LIFT = {12: 2}`, +2 dB).
- **Music ducking:** a fixed −9 dB envelope under each line (0.15 s in, 0.4 s out, from 0.25 s
  before to 0.35 s after the line). Windows closer than 0.6 s are merged.
  - It's a fixed envelope, not a sidechain, so there's no pumping and the music stays strong
    between lines.
  - Effects get −5 dB under the same windows.
- **Check every line:** `audio/scripts/voice_gap.py` compares the voice to the music plus
  effects. Aim for 8–10 LU above.
  - First make the stems:
    `python3 audio/mix.py vox.wav vox && python3 audio/mix.py bed.wav bed`
  - Then run: `python3 audio/scripts/voice_gap.py vox.wav bed.wav <start>:<dur> …`
  - The v24 lines measure 8.3–11.7 LU.
- **Master:** two-pass `loudnorm` (linear) to −14 LUFS, −1 dBTP.

## Voice lines (v24)

| Line | Starts (s) | Length | Text |
|---|---|---|---|
| L01 | 9.04 | 2.0 | Easify just got even easier. |
| L02 | 11.24 | 1.6 | Meet Easify AI. |
| L03 | 14.54 | 1.2 | Just tell it what you need. |
| L04 | 21.04 | 3.7 | Need a local number? Just ask. It's yours in seconds. |
| L05 | 28.44 | 3.1 | Bring in your customers. Every column is matched for you. |
| L06 | 35.44 | 5.1 | Your first campaign? One sentence. Easify AI builds it. You approve it. |
| L07 | 46.04 | 3.7 | When replies come in, it drafts the answer. You just tap send. |
| L08 | 53.04 | 2.4 | Wondering if you're ready to send? Just ask. |
| L09 | 59.04 | 3.7 | And nothing sends, spends or deletes without your yes. |
| L10 | 67.04 | 2.7 | From sign-up to your first campaign, in minutes. |
| L12 | 77.74 | 3.7 | Easify AI. Marketing, made effortless. (as the logo settles) |

L11 ("Easify just got even easier." at the end) was dropped in v24: it repeated the opening and
made the ending say "Easify" twice before "Easify AI".

## Gotchas
- `amix` ends at its shortest input, so pad the voice (`apad=whole_dur=…`).
- `afade d=.7` fails, and xfade's `duration=.15` fails too: write `0.7` and `0.15`.
- ffmpeg 7+ takes a graph file as `-/filter_complex file` (the graph is too long for argv).
- Re-running the mix isn't bit-identical (ffmpeg mixing), but the loudness matches to 0.1 LU.
