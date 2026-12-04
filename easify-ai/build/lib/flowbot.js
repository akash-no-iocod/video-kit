// v21: the Flow bot shot blended into the scene through a soft round mask (as the intro does in s02i), instead of
// the bot.png cut-out. Its own background and floor shadow come with it, so there is no hard outline to crop.
// createFlowBot(canvas, video) → draw(x, y, s, opacity, srcTime): puts the visor centre at (x, y) px; s = bot.png
// scale (the cut-out's scale, so callers keep their numbers). Async: waits for the video frame.
;(function () {
  const VIS = { x: 975, y: 532.7 }          // visor centre in the Flow frame (s02i: BOT_SRC + FLOWB offset / VS)
  const K = .74 / .617                       // Flow-frame scale per bot.png scale (s02i: VS / FLOWB.s)
  const R0 = 245 / .74, R1 = 370 / .74       // s02i mask radii, in Flow-frame px
  window.createFlowBot = function (cv, v) {
    const g = cv.getContext('2d')
    const seek = t => new Promise(res => {
      const go = () => { const tt = Math.min(Math.max(t, 0), v.duration - .001)
        if (Math.abs(v.currentTime - tt) < 1e-4) return res()
        v.addEventListener('seeked', () => res(), { once: true }); v.currentTime = tt }
      v.readyState >= 2 ? go() : v.addEventListener('loadeddata', go, { once: true })
    })
    return async function draw(x, y, s, op, src) {
      g.clearRect(0, 0, cv.width, cv.height)
      if (op <= 0.001) { cv.style.opacity = 0; return }
      await seek(src)
      const f = s * K, x0 = x - VIS.x * f, y0 = y - VIS.y * f
      g.globalCompositeOperation = 'source-over'
      g.drawImage(v, x0, y0, 1920 * f, 1080 * f)
      const cx = x0 + VIS.x * f, cy = y0 + (VIS.y + 25 / .74) * f
      const m = g.createRadialGradient(cx, cy, R0 * f, cx, cy, R1 * f)
      m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)')
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, cv.width, cv.height)
      g.globalCompositeOperation = 'source-over'
      cv.style.opacity = op
    }
  }
})()
