// v14: the three Easify logo arcs as flat strokes, in screen px, matching the glass logo of s02
// (lib/glass.js) at its opening pose: centre (960, 360), scale .8, no spin/tilt/wobble.
// Angles are screen angles in degrees (0 = right, 90 = down, clockwise positive).
// s01b morphs the visor rim into these; s02 draws them over the glass and fades them out.
(function () {
  const PX = 122.4 * .8                       // screen px per glass world unit at z = 0, × logo scale .8
  const K = .42                               // logo units → world units (glass.js)
  window.LOGO_ARCS = {
    yellow: { cx: 960, cy: 360, R: 6.85 * K * PX, w: 2 * 1.1 * K * PX, a0: 90, a1: 270, col: [228, 206, 140] },
    red: { cx: 960, cy: 360, R: 6.6 * K * PX, w: 2 * 1.05 * K * PX, a0: 273.4, a1: 356.6, col: [230, 160, 172] },
    blue: { cx: 960, cy: 360 + .1 * PX, R: 2.75 * K * PX, w: 2 * .95 * K * PX, a0: 0, a1: 180, col: [150, 180, 214] },
  }
  // Draw one arc as a single stroke (used by s02; s01b draws its morph segment by segment).
  window.drawLogoArc = function (g, A) {
    g.lineCap = 'round'; g.lineWidth = A.w; g.strokeStyle = `rgb(${A.col.join(',')})`
    g.beginPath(); g.arc(A.cx, A.cy, A.R, A.a0 * Math.PI / 180, A.a1 * Math.PI / 180); g.stroke()
  }
})()
