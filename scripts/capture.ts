// Screenshot an app for a video, with the position of every element the video points at.
//
//   npm run capture -- <video-id>            run videos/<id>/capture.ts
//   npm run capture -- <video-id> --login    open a browser window to sign in, then close it; saved for next runs
//   npm run capture -- <video-id> --headed   watch it run
//
// Each { shot } step writes public/videos/<id>/screens/<name>.png and <name>.json (image size and
// target boxes in image pixels), ready for <BrowserSteps>. A failed step leaves a scrubbed
// screenshot in out/capture-<id>/ (git-ignored), never in public/.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import type { Capture, Shot } from '../kit/capture'
import { flag, ROOT } from './lib'

// Not loading the storyboard: it may import the very shots this run creates.
const id = process.argv[2]
const configFile = join(ROOT, 'videos', id, 'capture.ts')
if (!id || !existsSync(configFile)) {
  console.error(`No videos/${id}/capture.ts. Copy one from another video or run npm run new.`)
  process.exit(1)
}
const config: Capture = (await import(configFile)).default
let viewport = config.viewport ?? { width: 1264, height: 629 }
const scale = config.scale ?? 2

// Logins are saved per host in .auth/ (git-ignored), never in the video folder.
const authDir = join(ROOT, '.auth')
const authFile = join(authDir, `${new URL(config.baseUrl).host.replace(/[^\w.-]/g, '_')}.json`)

if (flag('login')) {
  mkdirSync(authDir, { recursive: true })
  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  await page.goto(config.baseUrl)
  // No keypress needed (stdin may not be a terminal): the session is saved every second while
  // the window is open, and once more when the person closes it.
  console.log('Sign in in the browser window, then close the window to save the session.')
  let open = true
  page.on('close', () => open = false)
  browser.on('disconnected', () => open = false)
  while (open) {
    await context.storageState({ path: authFile }).catch(() => {})
    await new Promise(r => setTimeout(r, 1000))
  }
  await context.storageState({ path: authFile }).catch(() => {})
  await browser.close().catch(() => {})
  console.log(`Saved login to ${authFile}`)
  process.exit(0)
}

if (config.login && !existsSync(authFile)) {
  console.error(`This capture needs a login. Run: npm run capture -- ${id} --login`)
  process.exit(1)
}

const outDir = join(ROOT, 'public', 'videos', id, 'screens')
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ headless: !flag('headed') })
const context = await browser.newContext({
  viewport,
  deviceScaleFactor: scale,
  colorScheme: config.colorScheme,
  storageState: config.login ? authFile : undefined,
})
const page = await context.newPage()
const url = (p: string) => /^https?:/.test(p) ? p : new URL(p, config.baseUrl).toString()

// Privacy pass before each shot: swap matching text, blur and hide elements.
async function scrub() {
  await page.evaluate(({ replace, blur, hide }) => {
    const rules = (replace ?? []).map(r => [new RegExp(r.find, r.flags ?? 'g'), r.with] as const)
    if (rules.length) {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        let text = n.nodeValue ?? ''
        for (const [re, w] of rules) text = text.replace(re, w)
        if (text !== n.nodeValue)
          n.nodeValue = text
      }
      document.querySelectorAll('input, textarea').forEach((el) => {
        const input = el as HTMLInputElement
        let v = input.value
        for (const [re, w] of rules) v = v.replace(re, w)
        input.value = v
      })
    }
    for (const sel of blur ?? []) document.querySelectorAll<HTMLElement>(sel).forEach(el => el.style.filter = 'blur(6px)')
    for (const sel of hide ?? []) document.querySelectorAll<HTMLElement>(sel).forEach(el => el.style.visibility = 'hidden')
  }, { replace: config.replace, blur: config.blur, hide: config.hide })
}

let n = 0
for (const step of config.steps) {
  n++
  const label = JSON.stringify(step)
  try {
    if ('goto' in step)
      await page.goto(url(step.goto), { waitUntil: 'networkidle' })
    else if ('wait' in step)
      await page.locator(step.wait).first().waitFor({ state: 'visible', timeout: 15000 })
    else if ('click' in step)
      await page.locator(step.click).first().click()
    else if ('fill' in step)
      await page.locator(step.fill[0]).first().fill(step.fill[1])
    else if ('press' in step)
      await page.keyboard.press(step.press)
    else if ('pause' in step)
      await page.waitForTimeout(step.pause)
    else if ('resize' in step) {
      viewport = { width: step.resize[0], height: step.resize[1] }
      await page.setViewportSize(viewport)
    }
    else if ('shot' in step) {
      await scrub()
      await page.waitForTimeout(150)
      const targets: Shot['targets'] = {}
      for (const [name, sel] of Object.entries(step.targets ?? {})) {
        const box = await page.locator(sel).first().boundingBox()
        if (!box)
          throw new Error(`target "${name}" (${sel}) is not visible`)
        targets[name] = [box.x, box.y, box.width, box.height].map(v => Math.round(v * scale)) as Shot['targets'][string]
      }
      await page.screenshot({ path: join(outDir, `${step.shot}.png`) })
      const shot: Shot = {
        image: `videos/${id}/screens/${step.shot}.png`,
        width: viewport.width * scale,
        height: viewport.height * scale,
        targets,
      }
      writeFileSync(join(outDir, `${step.shot}.json`), `${JSON.stringify(shot, null, 2)}\n`)
      console.log(`  shot  ${step.shot}  ${Object.keys(targets).join(', ')}`)
    }
  }
  catch (err) {
    console.error(`Step ${n} failed: ${label}\n  ${(err as Error).message.split('\n')[0]}`)
    const failDir = join(ROOT, 'out', `capture-${id}`)
    mkdirSync(failDir, { recursive: true })
    await scrub().catch(() => {})
    await page.screenshot({ path: join(failDir, `failed-step-${n}.png`) }).then(() => console.error(`  screenshot: out/capture-${id}/failed-step-${n}.png`)).catch(() => {})
    await browser.close()
    process.exit(1)
  }
}
await browser.close()
console.log(`Done: ${outDir}`)
