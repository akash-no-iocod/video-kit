// Shared, deterministic animation helpers for scene pages (classic script → window globals).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, k) => a + (b - a) * k
const p = (t, a, b) => clamp((t - a) / (b - a))
const eIO = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
const eO = k => 1 - (1 - k) ** 3
const eOB = k => { const c = 1.5; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2 }
const bump = (t, a, peak, b) => t < a || t > b ? 0 : t < peak ? eIO(p(t, a, peak)) : 1 - eIO(p(t, peak, b))
const $ = id => document.getElementById(id)
const h = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild }

const ICON = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  arrow: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  spark: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
}
// v21: the app's own icon when there is one (lib/appicons.js), else the line icon
const icon = name => (window.APPICON && window.APPICON[name]) || svg(name)
const svg = (name, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICON[name]}</svg>`

// Word-by-word reveal (blur + rise), optional exit.
function words(el, t, start, step = .1, out = null, dur = .7) {
  ;[...el.querySelectorAll('.w')].forEach((w, i) => {
    const k = eO(p(t, start + i * step, start + i * step + dur))
    const o = out != null ? 1 - eIO(p(t, out, out + .45)) : 1
    w.style.opacity = k * o
    w.style.filter = `blur(${(1 - k) * 12}px)`
    w.style.transform = `translateY(${(1 - k) * 36 - (1 - o) * 24}px)`
  })
}
const wrapWords = s => s.split(' ').map(x => `<span class="w">${x}</span>`).join(' ')
// Gradient words: the gradient goes on each word (background-clip text does not reach inline-block children).
const gradWords = s => s.split(' ').map(x => `<span class="w grad">${x}</span>`).join(' ')

// Fade/rise an element in at a, out at b.
function inout(el, t, a, b = 1e9, dy = 30, dur = .6) {
  const k = eO(p(t, a, a + dur)), o = 1 - eIO(p(t, b, b + .45))
  el.style.opacity = k * o
  el.style.transform = `translateY(${(1 - k) * dy}px)`
  return k * o
}

// Chat stack: items appear at their time, grow into place, and the stack scrolls so the newest is visible.
class Chat {
  constructor(stack, areaH) { this.stack = stack; this.areaH = areaH; this.items = []; this.gap = 22; this.top = 24 }   // v21: top inset (absolute items ignore the stack's padding)
  add(html, a, opts = {}) {
    const el = h(`<div class="item">${html}</div>`)
    this.stack.appendChild(el)
    const it = { el, a, out: opts.out ?? 1e9, update: opts.update, hgt: 0, collapse: !!opts.collapse }
    this.items.push(it)
    return it
  }
  measure() { for (const it of this.items) it.hgt = it.el.offsetHeight }
  update(t) {
    let y = this.top
    const vis = []
    for (const it of this.items) {
      const k = eO(p(t, it.a, it.a + .5))
      if (k <= 0) { it.el.style.opacity = 0; continue }
      it.update?.(t, it.el)           // update content first so the height below is this frame's
      vis.push([it, y, k])
      const hg = it.el.offsetHeight   // live, so items can grow or fold while shown
      y += (hg + this.gap) * eIO(p(t, it.a, it.a + .45)) * (it.collapse ? 1 - eIO(p(t, it.out, it.out + .45)) : 1)
    }
    const off = Math.max(0, y - this.gap - this.areaH)
    // v21: the top fade only appears once the stack has scrolled, so the first message is never under it
    const f = Math.min(60, off), wrap = this.stack.parentElement
    wrap.style.webkitMaskImage = wrap.style.maskImage = f > 0.5 ? `linear-gradient(180deg, transparent 0, #000 ${f}px)` : 'none'
    for (const [it, iy, k] of vis) {
      it.el.style.top = `${iy - off}px`
      it.el.style.opacity = k * (1 - eIO(p(t, it.out, it.out + .4)))
      it.el.style.transform = `translateY(${(1 - eOB(k)) * 24}px) scale(${.97 + .03 * k})`
      it.el.style.transformOrigin = '50% 100%'
    }
  }
}

// Typing into an input element: returns the visible text.
const typed = (text, t, a, b) => text.slice(0, Math.round(text.length * clamp((t - a) / (b - a))))

// Cursor path: keys = [[t, x, y, click?]]; moves with ease between keys, ripple on click.
function cursor(t, keys) {
  const c = $('cursor'), r = $('ripple')
  if (!keys.length || t < keys[0][0] - .4) { c.style.opacity = 0; r.style.opacity = 0; return }
  let x = keys[0][1], y = keys[0][2]
  for (let i = 1; i < keys.length; i++) {
    const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]
    const mv = Math.min(.7, (t1 - t0) * .8)
    if (t >= t1 - mv) { const k = eIO(p(t, t1 - mv, t1)); x = lerp(x0, x1, k); y = lerp(y0, y1, k) }
  }
  const last = keys[keys.length - 1][0]
  c.style.opacity = Math.min(eO(p(t, keys[0][0] - .4, keys[0][0])), 1 - eIO(p(t, last + .5, last + .9)))
  let press = 0, rp = -1
  for (const k of keys) if (k[3]) { press = Math.max(press, bump(t, k[0] - .05, k[0] + .05, k[0] + .2)); if (t >= k[0] && t < k[0] + .5) rp = p(t, k[0], k[0] + .5) }
  c.style.transform = `translate(${x}px, ${y}px) scale(${1 - press * .15})`
  if (rp >= 0) { r.style.opacity = (1 - rp) * .8; r.style.transform = `translate(${x - 30}px, ${y - 30}px) scale(${.4 + rp * 1.2})` } else r.style.opacity = 0
}
const CURSOR_SVG = '<svg viewBox="0 0 24 24"><path d="M5 3l14 7.5-6.2 1.7L10 18.5z" fill="#0B0B0C" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'

// One continuous gradient across each line of gradient words (instead of restarting per word).
function smoothGrad(el) {
  const ws = [...el.querySelectorAll('.w.grad')]
  const lines = {}
  for (const w of ws) (lines[w.offsetTop] ||= []).push(w)
  for (const line of Object.values(lines)) {
    const l0 = Math.min(...line.map(w => w.offsetLeft)), r = Math.max(...line.map(w => w.offsetLeft + w.offsetWidth))
    for (const w of line) { w.style.backgroundSize = `${r - l0}px 100%`; w.style.backgroundPosition = `${-(w.offsetLeft - l0)}px 0`; w.style.backgroundRepeat = 'no-repeat' }
  }
}
