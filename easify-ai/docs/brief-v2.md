# Easify AI — launch + onboarding video (brief v2, 2026-12-03)

## Goal
One ~78 s video that makes a new or stuck user think "I can do this today" and open Easify.
Not a feature tour: a short story of **your first day with Easify AI**, ending with a wow and a reason to start.

## Why these scenes (real usage, Contentsquare 30 days to 2 Dec — research/contentsquare-usage.md)
- New users leave early: new sessions last 68 s vs 23.8 min overall; sign-up → first campaign path goes 310 → 94 → 11 → 1 → 0.
- SMS campaigns: ~12 min and 26 pages per session. Chat replies: 37% of all sessions, the biggest time sink.
- Buying a number: many empty searches and failed buys; few new users get there.
- Contacts import: rejected CSV headers; only 3.8% of new-user sessions reach Contacts.
- 10DLC page: longest time per page (172 s), 27% of sessions end there.
So the story follows the setup path the data shows people fall out of: number → customers → first campaign → replies → "am I ready?".

## Brand
- Light theme after the reveal: off-white `#F8F3F0` / `#F4F5F8`, white glass cards, thin borders, soft shadows.
- Gradient: rose `#E35A6A`, soft blue `#6F98C2`, warm yellow `#F2C94C` (blend `#B07A9B`). Ink `#0B0B0C`.
- Type: Poppins (600 for headlines, 400 body). Big, centred, few words.
- Bot: white glass speech bubble, black visor, gradient rim, two white eyes (assets 01/02, Flow intro).
- UI: Easify AI's real look (ask pill, chat, cards) redrawn cleaner and larger for video. Fictional demo business; phone numbers in the 555-01xx range only.

## Taglines
- Opening: **Easify just got even easier.**
- Reveal: **Meet Easify AI.**
- End card: **Easify AI. Marketing, made effortless.** + "Open Easify and just ask."

## Script and shot list (16:9, 1920×1080, 30 fps)

| # | Time | Picture | On screen / voice-over |
|---|---|---|---|
| 1 | 0.0–7.9 | Flow intro (`flow/intro-v1-clean.mp4`): logo → glass ring → bot → blink | — (sound: soft rise, glass chime at the ring, blip on the blink) |
| 2 | 7.9–10.5 | **Lights on**: on the blink, white light floods out from the visor; black → off-white; bot settles, soft gradient glow behind | **Easify just got even easier.** |
| 3 | 10.5–13 | Bot slides up-left, title builds | **Meet Easify AI.** |
| 4 | 13–19 | The ask pill rises from the bottom; prompts type and swap ("Get me a number in Dallas", "Text my VIPs tomorrow at 10", "Am I ready to send?") | VO: "Just tell it what you need." |
| 5 | 19–26 | **Number.** "Get me a number in Dallas" → 3 numbers in glass rows → tap → confirm card "Add this number?" → ✓ | "A local number, in seconds." |
| 6 | 26–33 | **Customers.** A CSV file drops into the chat → import card → columns matched → "248 contacts added to VIP" | "Bring your customers in. It sorts the columns for you." |
| 7 | 33–44 | **First campaign.** "Text my VIPs about the weekend sale, tomorrow 10 am" → plan tracker (Recipients → Numbers → Message → Schedule) fills → draft card (recipients, message, cost) → **Schedule this campaign?** → click → ✓ Scheduled | "Your first campaign, from one sentence." |
| 8 | 44–51 | **Replies.** Phone-style replies pop in ("Is it 20% off everything?") → AI suggests a reply → send | "Replies? It helps you answer, fast." |
| 9 | 51–57 | **Am I ready?** "Is my 10DLC done? How many credits?" → status card with progress ring + credits | "Ask anything about your account." |
| 10 | 57–64 | **You're in control.** Three confirm cards fan out (send, spend, delete) with Yes / Not now, then an Undo chip | "Nothing sends, spends or deletes without your yes." |
| 11 | 64–70 | Pull back: all the cards from the video float as a glass constellation around the bot; gradient sweep | "From sign-up to your first campaign, in minutes." |
| 12 | 70–78 | Bot blinks → turns back into the Easify logo (Flow outro or code) → end card | **Easify just got even easier.** → **Easify AI. Marketing, made effortless.** / Open Easify and just ask. |

Pacing: one idea per scene, 6–8 s each, every UI moment lands on a sound. Camera: slow angled drifts and push-ins on cards (Linear-style), no fast spins.

## Sound
- Music: Pixabay, warm minimal uplifting, ~100–115 BPM (licence proof saved per track). Duck under voice.
- SFX: Mixkit / Freesound CC0 — soft clicks for taps, typing ticks, glass chimes on confirms, airy whoosh on scene changes.
- Voice: optional. Default is a calm human voice; fallback Gemini TTS. The video must also work muted (all key lines on screen).

## Build
- Scenes as HTML/CSS + GSAP pages, captured frame by frame with Playwright, assembled with ffmpeg (free; no Remotion company licence needed).
- Ideas borrowed from video-kit (not its code): capture by element id with privacy scrub, scene length from voice line length, silence check on the final render.
- Outputs: 16:9 master; 9:16 and 1:1 cuts after approval.
- Files: one video folder (flow/, research/, review/, build/, out/), now `easify-ai/` in video-kit. Nothing in the app repo.

## Steps
1. Style test: scene 2 (lights on) + scene 4 (ask pill) → owner approves look. ← next
2. All scenes as frames → stills review.
3. First full cut with music + SFX → owner review.
4. Voice-over, final mix, exports.

## Open questions for the owner
- Voice-over: human recording, Gemini TTS, or music only?
- Outro: second Flow clip (bot → logo, before Veo 3.1 Quality leaves Dec 5) or built in code?
- Demo business name for the story (fictional), e.g. "Bloom Bakery".
