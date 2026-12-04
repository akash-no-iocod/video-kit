// v20: the "easify" / "easify AI." brand unit, shared by the scenes.
// <span class="w wm" data-tail="AI."></span> becomes one inline SVG: the wordmark paths (assets/easify-wordmark.svg)
// plus the tail in Poppins ExtraBold Italic (the wordmark's own face), sized by x-height and tracked like it.
// With a tail the whole unit carries one gradient (same stops as .grad); the name alone is plain ink (currentColor).
// Sized in em (1.045 em tall, like the 92 px wordmark on the 88 px intro line), so it follows the line's font size.
;(function () {
  const st = document.createElement('style')
  st.textContent = "@font-face { font-family: PoppinsXBI; src: url(../fonts/poppins-extrabolditalic.woff); } .wm svg { overflow: visible; vertical-align: -.205em; }"
  document.head.appendChild(st)
  let PATHS = null, n = 0
  window.loadBrand = async function () {
    if (PATHS) return
    const src = await (await fetch('../assets/easify-wordmark.svg')).text()
    PATHS = [...src.matchAll(/<path[^>]*>/g)].map(m => m[0]).join('')
    await document.fonts.load('40px PoppinsXBI')
  }
  window.brandUnit = function (el) {
    const tail = el.dataset.tail || '', id = `brand${n++}`, NS = 'http://www.w3.org/2000/svg'
    el.innerHTML = `<svg xmlns="${NS}" viewBox="46.2 0 129.4 42"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="46.2" y1="0" x2="175.6" y2="0">
      <stop offset="0" stop-color="#E35A6A"/><stop offset=".45" stop-color="#B07A9B"/><stop offset=".8" stop-color="#6F98C2"/><stop offset="1" stop-color="#D9A93A"/></linearGradient></defs>
      <g class="paths">${PATHS}</g>${tail ? `<text class="tail" font-family="PoppinsXBI">${tail}</text>` : ''}</svg>`
    const svg = el.firstElementChild, g = svg.querySelector('.paths'), bb = g.getBBox()
    g.querySelectorAll('path').forEach(p => p.setAttribute('fill', tail ? `url(#${id})` : 'currentColor'))
    let x1 = bb.x + bb.width
    const tx = svg.querySelector('.tail'), lg = svg.querySelector('linearGradient')
    if (tx) {
      const xh = 33.7 - g.querySelector('path').getBBox().y
      const cv = document.createElement('canvas').getContext('2d'); cv.font = '100px PoppinsXBI'
      const fs = xh / (cv.measureText('x').actualBoundingBoxAscent / 100), x0 = x1 + fs * .2
      tx.setAttribute('font-size', fs); tx.setAttribute('y', 33.7); tx.setAttribute('x', 0); tx.setAttribute('letter-spacing', fs * .03)
      tx.setAttribute('transform', `translate(${x0} 0)`)
      x1 = x0 + tx.getComputedTextLength() + 2
      const lt = lg.cloneNode(true); lt.id = id + 't'; lt.setAttribute('x1', 46.2 - x0); lt.setAttribute('x2', x1 - x0)
      lg.after(lt); tx.setAttribute('fill', `url(#${id}t)`)
    }
    lg.setAttribute('x2', x1)
    const w = x1 - 46.2
    svg.setAttribute('viewBox', `46.2 0 ${w} 42`)
    svg.style.height = '1.045em'; svg.style.width = `${w / 42 * 1.045}em`
  }
})()
