// npm run render -- <video-id>   ->  out/<video-id>.mp4
import { spawnSync } from 'node:child_process'

const id = process.argv[2]
if (!id) {
  console.error('Usage: npm run render -- <video-id>   (the folder name under videos/)')
  process.exit(1)
}
spawnSync('npx', ['tsx', 'scripts/audio-index.ts', id], { stdio: 'inherit' })
const r = spawnSync('npx', ['remotion', 'render', id, `out/${id}.mp4`], { stdio: 'inherit' })
process.exit(r.status ?? 1)
