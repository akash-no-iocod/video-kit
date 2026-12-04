# Lessons: owner feedback turned into rules

Every rule below came from a review round on the Easify AI film. Apply them from the start on
the next film.

## Story and copy
- **Speak to the main customers.** Fintech is Easify's core, so the demo is a fintech (Fernway,
  a savings-rate campaign, "Accounts opened"), not a bakery.
- **One tagline at the end.** Two stacked taglines ("easify just got even easier" plus
  "easify AI marketing made effortless") looked bad. The end card now has the logo, one line
  ("Marketing, made effortless."), and the ask bar.
- **Don't repeat the brand in the voice.** "Easify… Easify… Easify AI" in the last 10 s felt
  heavy. Drop or merge lines.
- **No gradient text on the end card.** Plain ink reads as more premium. Gradient words are fine
  in the story headlines.

## UI in the film
- **Use the product's own icons and assets** (sidebar glyphs, pricing icons, brand colours)
  instead of Lucide or other generic icons. Make Claude find them across the app repo (sidebar,
  pricing, 10DLC, custom-icons).
- **Draw a missing icon in the app's style.** The CSV file chip became a file shape with a
  folded corner, a grid and the letters "CSV".
- **The app's real primary action is a black button.** The send button is ink (#1F1E1C), not
  red.
- **Don't hide the first chat message.** A fixed top fade on the chat body hid it in every
  mockup. The fade appears only once the stack scrolls, and the first item starts 24 px down.
- **The ask bar on the end card mirrors the intro's ask pill:** "Ask Easify AI anything…",
  black send button, 640 px. The logo, tagline and ask bar form one stack centred on the frame.
- **Typing during waits.** When the AI is "working", let the keyboard sound run, so the pause
  has life.

## Motion and the glass arcs
- **Arcs never touch and stay in order.** The montage ring is yellow C on the left, red top
  right and blue bottom right, with gaps between them, a slow turn and a float. The blue arc
  nested inside the others read as "out of order".
- **Turning the arcs into the logo is the signature move.** Morph to the exact logo geometry
  (measured from the SVG at its on-screen size). Pull the round end caps in so they never poke
  past the logo's flat cuts.
- **Dissolves must have zero bad frames.** Check every frame of a hand-off. Fixes that worked:
  - flatten the glass (`flat`) before the cross-fade, so there's no two-layer frame
  - a 4-frame icon fade
  - hide the glass the frame after
- **The colour at the hand-off must be the brand colour.** Solve the emissive colour through the
  tone mapper (`acesInv`, Newton) so the glass shows the exact hex.
- **Bot shots from Flow use a soft round mask, not a cut-out.** The cut-out cropped the head when
  the bot turned.

## Colour
- **The logo ends ~10% darker than the brand file** (owner's choice from Keep / ~10% / ~20%):
  - flat logo #D19D20 / #BC1E27 / #2F588A
  - full lockup #D29D1E / #BC1B24 / #2C5689
  - ink #1F1E1C
- **`display-p3` style fills in an SVG render more saturated in Chrome than their hex.** That's
  why the lockup looked brighter than the icon. The `*-dark10.svg` files have them stripped.
- Use semantic, measured colours. Sample pixels from the rendered frame to confirm (within about
  6/255).

## Process
- The owner reviews by timecode and screenshot. Map each note to the scene and its local time,
  fix the cause, and re-check the neighbours.
- **Ask only real decisions, with options** ("Darken ~10%" vs "~20%" vs "Keep"). Decide the
  small things yourself and say what you chose and why. For example, the black send button was
  "you choose", and black won because it matches the app.
- Version every round (vNN), back up files before editing (`*.vNN.*`), and re-render only what
  changed.
- When done, keep the first and last versions. Move the rest to the Trash only after asking.

## Technical gotchas
- Mixed timebases break `xfade`. Pass every input through `settb=1/15360,fps=30`.
- Use real Chrome (`--use-angle=metal`, `--force-color-profile=srgb`, set in capture.mjs) for the three.js glass and H.264 `<video>`. The scenes were only ever rendered that way, and Chrome's own build plays H.264.
  H.264 `<video>`. Chromium headless shell lacks both.
- Scene JS: an inline `// comment` inside a one-line block swallows the rest of the line
  (`, mv = …` disappeared, causing a ReferenceError). Put comments at the end of the line.
- `Math.max(...hugeArray)` overflows the stack. Loop instead.
- In zsh, a glob with no match aborts the whole command chain.
- Absolute-positioned items ignore the parent's padding, so offset them explicitly.
- Fixed-point inverse tone mapping diverges for dark saturated reds (it gave lime green). Use
  Newton on the unclamped curve.
