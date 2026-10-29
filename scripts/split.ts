// Cut one long voiceover take (e.g. from Google AI Studio) into the storyboard's line clips.
//
//   npm run split -- <video-id> <take.wav>               the take reads every line, in order
//   npm run split -- <video-id> <take.wav> --only a,b    the take reads just these, in order
//   npm run split -- <video-id> <take.wav> --cuts 8.9,16.7   cut exactly here
//
// Cuts at the longest pauses (or at --cuts t1,t2,...) and prints a table to check, with where
// each line would end at an even reading pace. The take is copied into
// videos/<id>/audio-src/ first; nothing is deleted.
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { indexAudio } from './audio-index'
import { allLines, audioDir, loadStoryboard, meanVolume, option, seconds, takesDir } from './lib'

const story = await loadStoryboard(process.argv[2])
const takeArg = process.argv[3]
if (!takeArg || !existsSync(takeArg)) {
  console.error('Usage: npm run split -- <video-id> <take.wav> [--only a,b,c]')
  process.exit(1)
}
const only = option('only')?.split(',')
const lines = allLines(story).filter(l => !only || only.includes(l.id))
if (only && lines.length !== only.length) {
  console.error(`Unknown line id in --only: ${only.filter(id => !lines.some(l => l.id === id)).join(', ')}`)
  process.exit(1)
}

mkdirSync(takesDir(story.id), { recursive: true })
const take = join(takesDir(story.id), basename(takeArg).replace(/\s+/g, '-'))
copyFileSync(takeArg, take)
const total = seconds(take)

// Pauses of 0.25s or more: [start, end].
const detect = spawnSync('ffmpeg', ['-i', take, '-af', 'silencedetect=n=-40dB:d=0.25', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
const starts = [...detect.matchAll(/silence_start: ([\d.]+)/g)].map(m => Number(m[1]))
const ends = [...detect.matchAll(/silence_end: ([\d.]+)/g)].map(m => Number(m[1]))
const pauses = starts.map((s, i) => [s, ends[i] ?? total] as const).filter(([s, e]) => s > 0.05 && e < total - 0.05)

// Speech runs from the end of the leading silence to the start of the trailing one.
const speechFrom = starts[0] != null && starts[0] < 0.05 ? (ends[0] ?? 0) : 0
const lastStart = starts.at(-1)
const speechTo = lastStart != null && (ends.at(-1) ?? total) >= total - 0.05 ? lastStart : total

// Cut points: given with --cuts (seconds, one between each pair of lines), or the longest
// pauses in the take. `npm run script` asks for a long pause between lines, so those should
// stand out from the shorter pauses between sentences.
const given = option('cuts')?.split(',').map(Number)
let cuts: Array<readonly [number, number]>
let ambiguous = false
if (given) {
  if (given.length !== lines.length - 1) {
    console.error(`--cuts needs ${lines.length - 1} times for ${lines.length} lines.`)
    process.exit(1)
  }
  cuts = given.map(t => [t, t] as const)
}
else {
  if (pauses.length < lines.length - 1) {
    console.error(`Found only ${pauses.length} pauses for ${lines.length} lines. Use --cuts, or regenerate with long pauses between lines.`)
    process.exit(1)
  }
  const byLength = [...pauses].sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))
  cuts = byLength.slice(0, lines.length - 1).sort((a, b) => a[0] - b[0])
  // Unclear when the shortest chosen pause is barely longer than the longest one left out.
  const shortestChosen = Math.min(...cuts.map(([a, b]) => b - a))
  const longestLeft = byLength[lines.length - 1] ? byLength[lines.length - 1][1] - byLength[lines.length - 1][0] : 0
  ambiguous = longestLeft > 0 && shortestChosen < longestLeft * 1.4
}

// Where each line should end if the take reads at an even pace, to spot a wrong cut.
const chars = lines.map(l => l.text.length)
const sum = chars.reduce((a, b) => a + b, 0)
const expectedEnd = chars.map((_, i) => speechFrom + (speechTo - speechFrom) * chars.slice(0, i + 1).reduce((a, b) => a + b, 0) / sum)

const out = audioDir(story.id)
mkdirSync(out, { recursive: true })
console.log(`Take: ${take} (${total.toFixed(2)}s)\n`)
console.log('line                 from     to  expect  secs   dB   text')
lines.forEach((l, i) => {
  const from = Math.max(0, (i === 0 ? speechFrom : cuts[i - 1][1]) - 0.08)
  const to = Math.min(total, (i === lines.length - 1 ? speechTo : cuts[i][0]) + 0.12)
  const len = to - from
  const file = join(out, `${l.id}.wav`)
  // -ss before -i: the fade timestamps then start at 0 (after -i, the clip comes out silent).
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', from.toFixed(3), '-i', take, '-t', len.toFixed(3), '-af',
    `afade=t=in:d=0.03,afade=t=out:st=${(len - 0.08).toFixed(3)}:d=0.08,loudnorm=I=-19:TP=-1.5:LRA=11,aresample=48000`, file])
  const db = meanVolume(file)
  const warn = db < -40 ? '  <- silent? check this cut' : ''
  console.log(`${l.id.padEnd(20)} ${from.toFixed(2).padStart(5)}  ${to.toFixed(2).padStart(5)}  ${expectedEnd[i].toFixed(1).padStart(5)}  ${len.toFixed(2).padStart(5)}  ${db.toFixed(0).padStart(3)}  ${l.text.slice(0, 60)}${warn}`)
})
indexAudio(story.id)
if (ambiguous)
  console.log('\nWARNING: the pauses between lines are not clearly longer than those inside lines, so some cuts may be wrong.')
console.log(`\nPauses found (s): ${pauses.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}`).join('  ')}`)
console.log('Listen to each clip. If a cut is wrong, rerun with --cuts t1,t2,... (a time inside each pause between lines).')
