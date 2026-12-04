# Easify AI video, plan v5 (rethink after the Flow tests, 3 Dec)

## What we have and the verdict
| Asset | Verdict | Why |
|---|---|---|
| Flow intro (logo → ring → bot) | ✅ keep | Our reference frames went in; the result matches the brand |
| Flow "visor glow B" (`flow/visor-glow-take1.mp4`) | ✅ use | Clean domed glass; eyes fade; light grows inside the visor. Watermark removed by reverse alpha (`flow/visor-glow-take1-clean.mp4`) |
| Flow push-in A (water droplets, beige flare) | ❌ drop | Too liquid and overdone, not our UI |
| Flow glow C (flat beige visor) | ❌ drop | Dull |
| Flow glass shapes (no reference) | ❌ drop | Generic blobs, off-brand colours |
| Code: light story scenes, UI, outro (v4) | ✅ keep | The owner likes the style |
| Intro background | 🔄 replace | Galaxy = too "AI"; plain studio = too plain → **option D "halo"** (`lib/backdrop.js` mode 3) |

## How to use Flow from now on
1. **Never prompt Flow without our frames.** I render the exact start frame (and end frame when needed) in code: the same bot, background and framing as the video. Flow only adds the motion.
2. **Short prompts that only describe the motion** ("camera slowly pushes in, eyes fade, soft white light grows inside the visor"). The frame already fixes the look, and long material descriptions make Flow invent things (droplets, blobs).
3. **Backgrounds:** pure black for anything I composite on a dark stage; for light shots, give the exact light frame as the start and end frames.
4. **Watermark:** it sits bottom-right. If that corner is pure black for the first second, I measure the mark and remove it exactly (as done for visor B). Otherwise, keep the corner plain.
5. Make 2–4 takes and pick the best; send me the files and I check them frame by frame.

## Shot list v5
| Time | Shot | Source |
|---|---|---|
| 0–7.9 | Logo → ring → bot, on the **halo** background with floor reflection | Flow intro + code background D |
| 7.9–~13 | **Visor glow B**: camera moves in, eyes fade, light grows inside the visor, and that light opens into the light world | Flow visor B (cleaned) + code bloom |
| ~13 → end | Lights on → ask pill → story → control → montage → outro (v4) | Code |

The video gets about 5 s longer: the voice lines, effects and music are shifted to match (the music code has one timing value for the light downbeat).

## Optional Flow shots (only with frames I render)
- Bot reactions on the light background (happy nod, looking around) for the montage. I'll render the start frame on the exact light background.
