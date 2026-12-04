# Easify AI video: references and assets (researched 2026-12-03)

Caveat: videos found by search, not watched. The techniques are each brand's known house style, so check them against the actual cut. Re-check prices before buying.

## 1. Reference launch videos
| Video | What to take from it |
|---|---|
| Notion, "Notion AI is here, for everyone": https://www.youtube.com/watch?v=RDZ3mY10zY8 | Warm, human story told through a stylised UI on a plain canvas. Text "types itself" in sync with the music. |
| Linear 7: https://www.youtube.com/watch?v=YhmfjJb-vFk | Slow, angled 3D camera drifts across the UI, depth-of-field blur, and short kinetic lines of type between shots. |
| Apple, "Introducing Apple Intelligence": https://www.youtube.com/watch?v=cW1lFs61v2g | Glowing gradient edge as the "AI is working" cue, big centred Pro-style headlines, and every UI beat landing on a sound hit. |
| Raycast, "Raycast AI in 55 seconds": https://www.youtube.com/watch?v=rnpSOiXG9AE | Fast pace, one feature per 5–8 s, real keystrokes, and tight crops on the result. |
| Intercom, "Meet Fin 2": https://www.youtube.com/watch?v=_WQaeSC5QI4 | Shows the AI as a character or brand mark, plus proof numbers on screen ("51% resolution"). |

Not used: Arc Max, Shopify Sidekick, Granola (no official launch video found).

## 2. Music
- **Pixabay Music:** free, commercial use OK, no attribution needed. Content ID claims can still happen; keep the licence page or certificate for each track.
- **YouTube Audio Library:** the standard licence is reported to cover YouTube only (third-party source; uncertain). Tracks under CC-BY need a credit. Not safe for in-app or web use, so avoid it.
- **Uppbeat Free:** needs a credit, and solo creators only. Paid ads and client work need the Business plan. Not suitable for us without paying.
- **Epidemic Sound / Artlist (paid):** commercial use sits on the Pro/Business tiers (roughly $17–25 a month, or about $300 a year for commercial). Epidemic also sells single-track licences. Confirm the exact tier on each site.
- Search terms: "uplifting minimal 110 bpm", "warm tech optimistic", "modern pluck piano positive", "light electronic inspiring". Filter for 100–115 BPM and look for a build at about 0:45.

## 3. Sound effects
- **Mixkit:** free, commercial use OK, no credit needed. Some items carry a restricted licence, so check each one.
- **Freesound:** licence is per file. Filter to **CC0**; CC-BY files need a credit.
- **ZapSplat:** the free tier needs the credit "Sound effects obtained from zapsplat.com". Gold removes the credit for good.
- Search terms: "ui click soft", "glass chime", "whoosh airy", "sparkle magic", "bubble pop".

## 4. 3D and visual assets
- **Spline Community:** files are CC0 per Spline's docs (remix, commercial use, no credit). The Spline Library is free for commercial use. Best match for the glass bot and glass icons.
- **Poly Haven:** CC0 HDRIs, textures and models, commercial use OK, no credit. A studio HDRI gives soft glass reflections.
- **IconScout:** free assets need attribution (per its help centre). Paid plans remove the credit.
- Background ideas, all buildable in code:
  - Blurred mesh gradient of rose, blue and yellow at 8–15% opacity on #F7F8FA.
  - Frosted cards with `backdrop-filter: blur(24px)`, a 1px white border at 60%, and a soft drop shadow.
  - Fine noise grain to stop banding.

## 5. Remotion
- **Licence (remotion.dev/license):** free for individuals and **companies of up to 3 people**. Above that, a Company Licence is needed. Creators is **$25/month per seat** (manual and Studio work). Automators is $0.01 per render, $100/month minimum. **If Easify has more than 3 people, plan on at least 1 Creators seat (~$25/month).**
- Useful packages (pin every `@remotion/*` to the same version):
  - `@remotion/transitions`: `TransitionSeries`, `springTiming`.
  - `@remotion/motion-blur`: `<HtmlInCanvasMotionBlur>`, Chrome only.
  - `@remotion/lottie`: animated icons.
  - `@remotion/three`: React Three Fiber `ThreeCanvas` for glass 3D.
  - `@remotion/captions`: SRT and transcription captions.
  - Use `spring()` and `interpolate()` for kinetic type.
- **Fully free alternative:** HyperFrames by HeyGen (https://github.com/heygen-com/hyperframes) is Apache-2.0, free for commercial use with no per-render fees. It renders HTML/CSS/GSAP through headless Chrome and FFmpeg and needs Node 22+. DIY option: GSAP timeline, Playwright screenshots each frame, ffmpeg joins them.
