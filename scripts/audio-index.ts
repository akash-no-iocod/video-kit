// Write public/videos/<id>/audio/durations.json (line id -> seconds) for one video or all.
// The kit reads it to time scenes, so it never requests clips that do not exist. tts, split,
// studio and render run this for you; run it yourself after copying clips in by hand.
//
//   npm run audio:index [-- <video-id>]
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, seconds } from './lib'

export function indexAudio(id: string) {
  const dir = join(ROOT, 'public', 'videos', id, 'audio')
  mkdirSync(dir, { recursive: true }) // an empty index still tells the kit "no clips yet"
  const durations: Record<string, number> = {}
  for (const f of readdirSync(dir).filter(f => f.endsWith('.wav')).sort())
    durations[f.replace(/\.wav$/, '')] = Number(seconds(join(dir, f)).toFixed(3))
  writeFileSync(join(dir, 'durations.json'), `${JSON.stringify(durations, null, 2)}\n`)
  return Object.keys(durations).length
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ids = process.argv[2] ? [process.argv[2]] : readdirSync(join(ROOT, 'videos'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
  for (const id of ids)
    console.log(`  ${id}: ${indexAudio(id)} clip(s)`)
}
