// Real 3D glass for the video: the three Easify logo arcs as refractive glass, plus small glass beads,
// over a soft light-theme backdrop. Deterministic: draw(t, pose) renders one frame for time t.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const ROSE = 0xE35A6A, BLUE = 0x6F98C2, YELLOW = 0xF2C94C

function backdrop() {
  // Paper with soft brand glows, drawn once into a texture the glass refracts.
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080
  const g = c.getContext('2d')
  g.fillStyle = '#F7F5F3'; g.fillRect(0, 0, 1920, 1080)
  const glow = (x, y, r, col, a) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r)
    rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(1, `rgba(${col},0)`)
    g.fillStyle = rg; g.fillRect(0, 0, 1920, 1080)
  }
  glow(260, 180, 760, '227,90,106', .30)
  glow(1700, 240, 820, '111,152,194', .34)
  glow(1050, 1080, 760, '242,201,76', .30)
  glow(960, 420, 520, '255,255,255', .65)
  // Fine dot grid: gives the glass something to bend, so it reads as clear glass.
  g.fillStyle = 'rgba(60,50,70,.16)'
  for (let y = 12; y < 1080; y += 36) for (let x = 12; x < 1920; x += 36) { g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

// v21: the linear colour that ACES Filmic (three.js, exposure 1.05) maps to a given sRGB hex: solved once per colour
// (fixed-point on the tone curve), so an emissive 'paint' shows the exact brand colour with tone mapping left on.
const _acesCache = {}
function acesInv(hex) {
  if (_acesCache[hex]) return _acesCache[hex]
  const IN = [[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]
  const OUT = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]]
  const mul = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2])
  const fit = v => v.map(x => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081))
  const aces = c => mul(OUT, fit(mul(IN, c.map(x => x * 1.05 / 0.6)))).map(x => Math.min(1, Math.max(0, x)))
  const tgt = new THREE.Color(hex), T = [tgt.r, tgt.g, tgt.b]          // linear
  let x = T.slice()
  // Newton on the unclamped curve (numeric Jacobian, x kept ≥ 0): stable for saturated colours too
  const acesU = c => mul(OUT, fit(mul(IN, c.map(x => x * 1.05 / 0.6))))
  for (let i = 0; i < 60; i++) {
    const y = acesU(x), e = y.map((v, k) => T[k] - v)
    if (Math.hypot(...e) < 1e-7) break
    const J = [0, 1, 2].map(j => { const h = 1e-5, xh = x.slice(); xh[j] += h; const yh = acesU(xh); return yh.map((v, k) => (v - y[k]) / h) })   // J[j][k] = dy_k/dx_j
    const A = [0, 1, 2].map(k => [J[0][k], J[1][k], J[2][k]])
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    const D = det(A), dx = [0, 1, 2].map(j => det(A.map((row, k) => row.map((v, c) => c === j ? e[k] : v))) / D)
    x = x.map((v, j) => Math.max(0, v + .8 * dx[j]))
  }
  return (_acesCache[hex] = new THREE.Color(x[0], x[1], x[2]))
}
function glassMat(tint, att) {
  return new THREE.MeshPhysicalMaterial({
    color: tint, transmission: 1, thickness: 1.4, roughness: .02, ior: 1.5, dispersion: 4,
    attenuationColor: att, attenuationDistance: 3.2, clearcoat: 1, clearcoatRoughness: .05,
    iridescence: .5, iridescenceIOR: 1.3, specularIntensity: 1, envMapIntensity: 1.15,
  })
}

// One logo arc: a flattened torus segment with round caps. a0 = start angle, arc = sweep (radians).
function arcPiece(R, tube, a0, arc, mat) {
  const grp = new THREE.Group()
  const torus = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 64, 220, arc), mat)
  torus.rotation.z = a0
  grp.add(torus)
  for (const a of [a0, a0 + arc]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(tube, 48, 32), mat)
    cap.position.set(Math.cos(a) * R, Math.sin(a) * R, 0)
    grp.add(cap)
  }
  grp.scale.z = .55
  return grp
}

export function createGlass(canvas, opt = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture

  const camera = new THREE.PerspectiveCamera(35, 1920 / 1080, .1, 100)
  camera.position.set(0, 0, 14)

  // Backdrop plane far behind, sized to fill the view exactly.
  const z0 = -10, h = 2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * (14 - z0)
  // v15: opt.backdrop = a live 1920x1080 canvas (e.g. the Flow shot); the glass refracts it. Call refresh() after drawing it.
  let liveTex = null
  if (opt.backdrop) { liveTex = new THREE.CanvasTexture(opt.backdrop); liveTex.colorSpace = THREE.SRGBColorSpace }
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(h * 16 / 9, h), new THREE.MeshBasicMaterial({ map: liveTex || backdrop(), toneMapped: false }))
  bg.position.z = z0
  scene.add(bg)

  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 6, 8); scene.add(key)

  // Logo arcs in logo units (the svg is 16 wide): yellow outer-left half, red top-right quarter, blue inner-bottom half.
  const k = .42
  const logo = new THREE.Group()
  const yellow = arcPiece(6.85 * k, 1.1 * k, Math.PI / 2, Math.PI, glassMat(0xFFF6DA, YELLOW))
  const red = arcPiece(6.6 * k, 1.05 * k, 0.06, Math.PI / 2 - .12, glassMat(0xFFE3E6, ROSE))
  const blue = arcPiece(2.75 * k, .95 * k, Math.PI, Math.PI, glassMat(0xE2ECF7, BLUE))
  blue.position.y = -.1
  logo.add(yellow, red, blue)
  // pose.rich (0..1): arcs deepen from pastel glass to the real logo colours (for the glass -> flat logo hand-off)
  const RICH = [[yellow, 0xFFF6DA, 0xE8AE24], [red, 0xFFE3E6, 0xD1212B], [blue, 0xE2ECF7, 0x346299]].map(([g, a, b]) =>
    ({ mat: g.children[0].material, a: new THREE.Color(a), b: new THREE.Color(b) }))
  scene.add(logo)

  // Small glass beads drifting at different depths.
  const beads = []
  const beadSpec = [
    [-6.2, 2.6, -3, .42, ROSE], [6.4, -2.4, -2, .5, BLUE], [-5.4, -3.0, -1, .3, YELLOW],
    [5.6, 3.1, -4, .36, YELLOW], [-2.8, 3.6, -6, .26, BLUE], [3.2, -3.6, -5, .3, ROSE],
  ]
  for (const [x, y, z, r, c] of (opt.beads || beadSpec)) {   // v16: a scene can place its own beads
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), glassMat(0xffffff, c))
    m.userData.home = new THREE.Vector3(x, y, z); scene.add(m); beads.push(m)
  }

  // pose: { x, y (world units), scale, spin, tilt, spread (0..1 pulls arcs apart), beadsIn (0..1) }
  function draw(t, pose) {
    logo.position.set(pose.x, pose.y, pose.z ?? 0)
    logo.scale.setScalar(pose.scale)
    logo.rotation.set(pose.tilt ?? 0, Math.sin(t * .35) * .35 * (pose.wobble ?? 1) + (pose.yaw ?? 0), pose.spin)
    logo.visible = !pose.tubes || !!pose.logoToo        // v20: a scene may show both (the intro arcs leaving, the logo arcs growing)
    if (pose.tubes) setTubes(pose.tubes)
    const s = pose.spread ?? 0
    const rk = pose.rich ?? 0
    for (const r of RICH) {
      r.mat.color.copy(r.a).lerp(r.b, rk)
      r.mat.transmission = 1 - rk * .8; r.mat.attenuationDistance = 3.2 - rk * 2.6; r.mat.iridescence = .5 * (1 - rk)
    }
    yellow.position.set(-s * 2.4, 0, -s * 1.5)
    red.position.set(s * 2.2, s * 1.2, -s * 2.5)
    blue.position.set(s * 1.6, -.1 - s * 1.6, s * .8)
    blue.position.y -= pose.blueOut ?? 0             // v21 (opt-in): slide the blue arc outward, clear of a bot in the centre
    const bk = Math.max(.001, pose.blue ?? s)
    blue.scale.set(bk, bk, .55 * bk)
    yellow.rotation.y = s * .5; red.rotation.x = -s * .6; blue.rotation.y = -s * .7
    beads.forEach((b, i) => {
      const hm = b.userData.home, bi = pose.beadsIn ?? 1
      b.position.set(hm.x + Math.sin(t * .4 + i) * .25, hm.y + Math.cos(t * .5 + i * 2) * .25, hm.z - (1 - bi) * 12)
    })
    renderer.render(scene, camera)
  }
  // Screen px → world units at z = 0.
  const unit = h * (14 / (14 - z0)) / 1080
  const px = (x, y) => ({ x: (x - 960) * unit, y: (540 - y) * unit })

  // v15: free glass tubes along screen-space paths (the visor rim morphing into the ring).
  // tubes: [{ pts: [[x, y], ...] screen px, r: tube radius px, color: 'yellow'|'red'|'blue', rich: 0..1 }]
  const TUBE = { yellow: [0xFFF6DA, 0xE8AE24, YELLOW], red: [0xFFE3E6, 0xD1212B, ROSE], blue: [0xE2ECF7, 0x346299, BLUE] }
  const tubeMat = {}, capGeo = new THREE.SphereGeometry(1, 40, 28), tubes = new THREE.Group()
  scene.add(tubes)
  function setTubes(list) {
    for (const m of tubes.children) if (m.geometry !== capGeo) m.geometry.dispose()
    tubes.clear()
    for (const T of list) {
      const [a, b, att] = TUBE[T.color]
      const mat = tubeMat[T.color] || (tubeMat[T.color] = glassMat(a, att)), rk = T.rich ?? 0
      const paint = T.paint ?? b                       // v22 (opt-in): a different rich/paint colour
      mat.color.set(a).lerp(new THREE.Color(paint), rk)
      mat.transmission = 1 - rk * .8; mat.attenuationDistance = 3.2 - rk * 2.6; mat.iridescence = .5 * (1 - rk)
      // v21 (opt-in) T.flat 0..1: gloss off, solid brand colour (emissive), so a flat logo can take over without a jump
      const fl = T.flat ?? 0
      mat.transmission *= 1 - fl; mat.clearcoat = 1 - fl; mat.specularIntensity = 1 - fl; mat.iridescence *= 1 - fl
      mat.envMapIntensity = 1.15 * (1 - fl); mat.roughness = .02 + .9 * fl
      mat.color.lerp(new THREE.Color(0x000000), fl); mat.emissive.copy(acesInv(paint)).multiplyScalar(fl)   // lands on the exact brand hex after tone mapping
      const v = T.pts.map(([x, y]) => { const w = px(x, y); return new THREE.Vector3(w.x, w.y, 0) })
      const r = T.r * unit
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), Math.max(24, v.length * 2), r, 28, false), mat)
      tube.scale.z = .55; tube.position.z = T.z ?? 0; tubes.add(tube)
      for (const e of [v[0], v[v.length - 1]]) {
        const cap = new THREE.Mesh(capGeo, mat); cap.scale.set(r, r, r * .55); cap.position.copy(e); cap.position.z = T.z ?? 0; tubes.add(cap)
      }
    }
  }
  return { draw, px, refresh: () => { if (liveTex) liveTex.needsUpdate = true } }
}
