// Render a scene page frame by frame: node capture.mjs <scene.html> <out.mp4|stills-dir> [--stills 0.2,1,3] [--fps 30]
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join, relative, extname } from 'node:path'
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const [scene, out, ...rest] = process.argv.slice(2)
const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null }
const fps = Number(opt('--fps') || 30)
const stills = opt('--stills')

// Serve build/ over http so ES modules (three.js) load.
const ROOT = resolve('.')
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.wav': 'audio/wav', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' }
const server = createServer((req, res) => {
  const f = join(ROOT, decodeURIComponent(req.url.split('?')[0]))
  if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); return res.end() }
  const body = readFileSync(f), type = TYPES[extname(f)] || 'application/octet-stream'
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '')
  if (m) {
    const a = m[1] ? Number(m[1]) : 0, b = m[2] ? Number(m[2]) : body.length - 1
    res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${body.length}`, 'content-length': b - a + 1 })
    return res.end(body.subarray(a, b + 1))
  }
  res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': body.length }); res.end(body)
}).listen(0)
const PORT = server.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',   // real Chrome: GPU three.js + H.264 video
  args: ['--force-color-profile=srgb', '--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
page.on('console', m => m.type() === 'error' && console.error('page:', m.text()))
page.on('pageerror', e => console.error('page error:', e.message))
const [scenePath, qs] = scene.split("?")
await page.goto(`http://127.0.0.1:${PORT}/${relative(ROOT, resolve(scenePath))}${qs ? "?" + qs : ""}`)
await page.waitForFunction(() => window.READY !== false, null, { timeout: 60000 })
await page.evaluate(async () => {
  await document.fonts.ready
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})))
})
const duration = await page.evaluate(() => window.DURATION)

async function frame(t) {
  await page.evaluate(t => window.render(t), t)
  return page.screenshot({ type: 'png' })
}

const probe = opt('--eval')
if (probe) {
  for (const t of (stills || '0').split(',').map(Number)) { await page.evaluate(t => window.render(t), t); console.log(t, JSON.stringify(await page.evaluate(probe))) }
} else if (stills) {
  mkdirSync(out, { recursive: true })
  for (const t of stills.split(',').map(Number)) writeFileSync(join(out, `t${t.toFixed(2)}.png`), await frame(t))
} else {
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] })
  const n = Math.round(duration * fps)
  for (let i = 0; i < n; i++) {
    const buf = await frame(i / fps)
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r))
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${n}\n`)
  }
  ff.stdin.end()
  await new Promise(r => ff.on('close', r))
}
await browser.close()
server.close()
