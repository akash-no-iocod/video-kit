// v21: the montage's three glass arcs (owner: like the intro ring — yellow C left, red top-right, blue bottom-right,
// never touching, slowly floating) and their morph into the exact flat Easify logo for the outro hand-off.
// montArcs(T, { kIn, kLogo, rich }) → tubes for glass.js draw({ tubes }).
//   T: a running clock (drift); kIn 0..1: fly in from outside; kLogo 0..1: morph to the flat logo; rich 0..1: brand colours.
// The logo target is measured from assets/easify-logo-textless.svg drawn at the outro's icon size and place
// (s04: D = 2 × 408.6 × .62 px, centre LC (960, 480)), so the flat icon lands exactly on the glass.
;(function () {
  const lerp = (a, b, k) => a + (b - a) * k, D2R = Math.PI / 180
  const C = { x: 960, y: 470 }                          // montage bot centre
  const RING = {                                        // screen degrees, 0 = right, clockwise; R/r in px
    yellow: { R: 262, a0: 104, a1: 250, r: 40 },
    red:    { R: 256, a0: 276, a1: 334, r: 36 },
    blue:   { R: 252, a0: -6,  a1: 56,  r: 34 },
  }
  const D = 2 * 408.6 * .62, L = { x: 960, y: 480 }     // s04 flat icon: size and centre
  const u = D / 1600                                    // logo measured on a 1600 px canvas, centre (800, 800)
  const LOGO = {
    yellow: { cx: L.x, cy: L.y, R: 676 * u, w: 236 * u, a0: 90, a1: 270 },
    red:    { cx: L.x, cy: L.y, R: 658 * u, w: 236 * u, a0: -83, a1: -10 },   // its lower cut is horizontal: end a little earlier
    blue:   { cx: L.x + (775 - 800) * u, cy: L.y + (762 - 800) * u, R: 361 * u, w: 164 * u, a0: 0, a1: 180 },
  }
  // round caps would poke past the logo's flat ends: pull each end in by the cap radius
  for (const k in LOGO) { const A = LOGO[k], d = (A.w / 2) / A.R / D2R; A.a0 += d; A.a1 -= d; A.r = A.w / 2 }
  // v22 (owner): the logo ~10 percent darker than the brand file (matches assets/easify-logo*-dark10.svg)
  const PAINT = { yellow: 0xD19D20, red: 0xBC1E27, blue: 0x2F588A }
  const ORDER = ['yellow', 'red', 'blue']
  // tuck 0..1: while the flat icon fades in on top, the glass pulls just inside the logo's shape (no cap pokes past a flat cut)
  window.montArcs = function (T, { kIn = 1, kLogo = 0, rich = .12, tuck = 0, flat = 0 } = {}) {
    return ORDER.map((name, n) => {
      const P = RING[name], Lg = LOGO[name]
      const live = 1 - kLogo
      const drift = (3.5 * Math.sin(T * .55 + n * 2.1) + T * 2.2) * live     // a slow turn + an uneven float
      const bob = 6 * Math.sin(T * .9 + n * 1.7) * live
      const swirl = (1 - kIn) * -55                                          // fly-in: comes round from outside
      const R0 = P.R * lerp(1.85, 1, kIn) + bob
      const cx = lerp(C.x, Lg.cx, kLogo), cy = lerp(C.y, Lg.cy, kLogo)
      const R = lerp(R0, Lg.R, kLogo), r = lerp(P.r * lerp(.35, 1, kIn), Lg.r, kLogo)
      const tk = tuck * 1.0 * r / R / D2R
      // keep the turn short: unwrap the ring angles next to the logo's before blending
      const a0r = P.a0 + drift + swirl, a1r = P.a1 + drift + swirl
      const wrap = x => x - 360 * Math.round((x - Lg.a0) / 360)
      const a0 = lerp(wrap(a0r), Lg.a0, kLogo) + tk, a1 = lerp(wrap(a0r) + (a1r - a0r), Lg.a1, kLogo) - tk
      const pts = []
      for (let i = 0; i <= 48; i++) { const a = lerp(a0, a1, i / 48) * D2R; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]) }
      return { color: name, pts, r, rich, flat, paint: PAINT[name], z: 0 }
    })
  }
  window.MONT_LOGO = LOGO
})()
