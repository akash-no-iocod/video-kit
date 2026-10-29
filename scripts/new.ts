// Start a new video: folders, a storyboard and capture config to fill in, and the registry entry.
//
//   npm run new -- <video-id> --brand <brand export> [--title "..."] [--url http://localhost:5002]
//   npm run new -- booking-reminders --brand easifyLight --title "Booking reminders"
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { option, ROOT } from './lib'

const id = process.argv[2]
if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
  console.error('Usage: npm run new -- <video-id> --brand <export> [--title "..."] [--url ...]   (id: lowercase-with-dashes)')
  process.exit(1)
}
const dir = join(ROOT, 'videos', id)
if (existsSync(dir)) {
  console.error(`videos/${id} already exists.`)
  process.exit(1)
}

// Find which brands/*.ts exports the requested brand.
const brandName = option('brand') ?? 'easifyLight'
let brandFile = ''
let hasLogoParts = false
for (const f of readdirSync(join(ROOT, 'brands')).filter(f => f.endsWith('.ts'))) {
  const mod = await import(join(ROOT, 'brands', f))
  if (mod[brandName]?.colors) {
    brandFile = f.replace(/\.ts$/, '')
    hasLogoParts = !!mod[brandName].logoParts
  }
}
if (!brandFile) {
  console.error(`No brand export "${brandName}" in brands/. Add one (copy brands/acme.ts) or pick an existing export.`)
  process.exit(1)
}
const title = option('title') ?? id.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
const url = option('url') ?? 'http://localhost:5002'

mkdirSync(join(dir, 'scenes'), { recursive: true })
mkdirSync(join(dir, 'audio-src'), { recursive: true })
mkdirSync(join(ROOT, 'public', 'videos', id, 'screens'), { recursive: true })
mkdirSync(join(ROOT, 'public', 'videos', id, 'audio'), { recursive: true })
writeFileSync(join(ROOT, 'public', 'videos', id, 'audio', 'durations.json'), '{}\n')

writeFileSync(join(dir, 'capture.ts'), `import { defineCapture } from '../../kit/capture'

// What \`npm run capture -- ${id}\` opens, clicks and screenshots. Each { shot } writes
// public/videos/${id}/screens/<name>.png + .json (with the boxes of its targets).
export default defineCapture({
  baseUrl: '${url}',
  login: true, // first time: npm run capture -- ${id} --login
  replace: [
    { find: '\\\\+?1?[\\\\s-]?\\\\(?\\\\d{3}\\\\)?[\\\\s.-]?\\\\d{3}[\\\\s.-]?\\\\d{4}', with: '(555) 014-2368' }, // phone numbers
    { find: '[\\\\w.+-]+@[\\\\w-]+\\\\.[\\\\w.]+', with: 'alex@example.com' }, // emails
  ],
  blur: [], // selectors to blur, e.g. avatars
  hide: [], // selectors to hide, e.g. chat widgets
  steps: [
    { goto: '/' },
    // { wait: 'text=Some heading' },
    // { shot: 'start', targets: { button: '#some-button-id' } },
    // { click: '#some-button-id' },
  ],
})
`)

writeFileSync(join(dir, 'storyboard.tsx'), `import { ${brandName} as brand } from '../../brands/${brandFile}'
${hasLogoParts ? `import { LogoOutro } from '../../kit/scenes/LogoOutro'` : `import { EndCard } from '../../kit/scenes/EndCard'`}
import { TitleCard } from '../../kit/scenes/TitleCard'
import { defineVideo } from '../../kit/storyboard'
// Once the first screen is captured, swap the intro for a ChapterCard:
// import { ChapterCard } from '../../kit/scenes/ChapterCard'
// el: <ChapterCard title="..." subtitle="..." button="..." shot="videos/${id}/screens/start.png" />
// After \`npm run capture -- ${id}\`, import shots and add a <BrowserSteps> scene:
// import { asShot } from '../../kit/capture'
// import { BrowserSteps } from '../../kit/scenes/BrowserSteps'
// import { stepsSeconds } from '../../kit/scenes/steps'
// import start from '../../public/videos/${id}/screens/start.json'
// const steps = [{ shot: asShot(start), secs: 3, click: 'button', caption: { step: 'Step 1', title: '...' } }]

export default defineVideo({
  id: '${id}',
  title: '${title.replace(/'/g, '\\\'')}',
  brand,
  scenes: [
    {
      id: 'intro',
      minSecs: 2.8,
      el: <TitleCard logo={Object.values(brand.logos)[0]} line="${title.replace(/"/g, '&quot;')}" />,
      say: [{ id: 'intro', at: 0.4, text: 'TODO: one sentence on what this feature lets you do.' }],
    },
    // { id: 'how', minSecs: stepsSeconds(steps), chapter: 'How to', el: <BrowserSteps steps={steps} />, say: [...] },
    {
      id: 'outro',
      minSecs: 3.4,
      el: ${hasLogoParts ? `<LogoOutro line={brand.site} />` : `<EndCard line="TODO: call to action" logo={Object.values(brand.logos)[0]} />`},
      say: [{ id: 'outro', at: 0.5, text: 'TODO: call to action.' }],
    },
  ],
})
`)

// Register it.
const indexFile = join(ROOT, 'videos', 'index.ts')
const camel = id.replace(/-(\w)/g, (_, c) => c.toUpperCase())
let index = readFileSync(indexFile, 'utf8')
index = index.replace(/(import [^\n]+\n)(?![\s\S]*import )/, `$1import ${camel} from './${id}/storyboard'\n`)
index = index.replace(/\n\]\s*$/, `\n  ${camel},\n]\n`)
writeFileSync(indexFile, index)

console.log(`Created videos/${id} (brand ${brandName}).
Next:
  1. Fill videos/${id}/capture.ts, then: npm run capture -- ${id}   (--login first if the app needs it)
  2. Write the scenes and lines in videos/${id}/storyboard.tsx
  3. Voice: npm run tts -- ${id}   (or npm run script, AI Studio, npm run split)
  4. Preview: npm run studio   Render: npm run render -- ${id}`)
