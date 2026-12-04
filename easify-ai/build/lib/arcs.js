// v20: the intro's glass arcs (s02i-hero.html tubes(), copied verbatim) so a later scene can pick them up where
// s02i leaves them. Needs assets/rim.js (window.RIM). arcTubes(t, more): t on s02i's clock; more = extra outward scatter.
;(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k
  const p = (t, a, b) => clamp((t - a) / (b - a)), eIO = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
  const eO = k => 1 - (1 - k) ** 3, D2R = Math.PI / 180, C = { x: 960, y: 440 }
  const PARTS = [
    { color: 'yellow', r: [-4, 85], a: [105, 250], c: [-6, 0], R: 305, tube: 50 },
    { color: 'blue', r: [85, 167], a: [-6, 52], c: [10, 6], R: 292, tube: 44, dive: true },
    { color: 'red', r: [167, 211], a: [274, 330], c: [8, -6], R: 296, tube: 46 },
  ]
  const SC = [5.1, 6.1]
  window.arcTubes = function (t, more = 0) {
    const R = window.RIM, rimAt = d => { const i = clamp(d - R.pts[0][0], 0, R.pts.length - 1), i0 = Math.floor(i), i1 = Math.min(R.pts.length - 1, i0 + 1), f = i - i0
      return [lerp(R.pts[i0][1], R.pts[i1][1], f), lerp(R.pts[i0][2], R.pts[i1][2], f)] }
    const eOut = x => 1 - (1 - x) ** 2.2
    const k = eOut(p(t, .12, .8)), kr = eOut(p(t, .08, .6))
    const gap = 6 * eO(p(t, .08, .28))
    const live = p(t, .7, 1.4), sc = eIO(p(t, SC[0], SC[1])) + 1.15 * eIO(p(t, 5.7, 6.9)) + more
    return PARTS.map((P, n) => {
      const r0 = P.r[0] + (P.r[0] > -4 ? gap : 0), r1 = P.r[1] - (P.r[1] < 211 ? gap : 0), pts = []
      const mid = (P.a[0] + P.a[1]) / 2 * D2R
      const drift = live * 4 * Math.sin(t * .8 + n * 2.1) + sc * 18
      const bob = live * 6 * Math.sin(t * 1.1 + n * 1.7)
      const ox = P.c[0] + Math.cos(mid) * sc * 230, oy = P.c[1] + Math.sin(mid) * sc * 230
      for (let i = 0; i <= 48; i++) {
        const u = i / 48, d = lerp(r0, r1, u), [rx, ry] = rimAt(d)
        const rr = Math.hypot(rx - R.cx, ry - R.cy)
        const ang = lerp(d, lerp(P.a[0], P.a[1], u) + drift, k) * D2R
        const dv = P.dive ? Math.sin(Math.PI * k) : 0
        const cx = lerp(R.cx, C.x + ox, kr), cy = lerp(R.cy, C.y + oy + bob, kr), rad = lerp(rr, P.R * (1 + sc * .22), kr) * (1 - .42 * dv)
        pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)])
      }
      return { color: P.color, pts, r: lerp(R.w / 2, P.tube, kr), rich: lerp(.85, .12, k), z: P.dive ? -1.4 * Math.sin(Math.PI * k) : 0 }
    })
  }
})()
