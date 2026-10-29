// Generate the voiceover with Gemini text-to-speech: one WAV per storyboard line.
//
//   npm run tts -- <video-id>                 new and changed lines only
//   npm run tts -- <video-id> --only a,b      just these lines (recorded takes still kept)
//   npm run tts -- <video-id> --force         regenerate everything, recorded takes included
//   npm run tts -- <video-id> --dry           list what would be generated
//
// Needs GEMINI_API_KEY in .env. Raw API output is kept in videos/<id>/audio-src/tts/; the
// cleaned clip (silence trimmed, loudness matched) goes to public/videos/<id>/audio/<line>.wav.
// A clip that is already there but was not made by this script (a hand-recorded take) is left
// alone unless --force, with or without --only. Requests are paced for the free tier (about 3 a
// minute); set GEMINI_TTS_GAP (seconds between requests, default 21) to 0 on a paid key.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { indexAudio } from './audio-index'
import { allLines, audioDir, flag, loadEnv, loadStoryboard, meanVolume, option, seconds, takesDir } from './lib'

const DEFAULT_MODEL = 'gemini-3.8-flash-tts'
// GEMINI_TTS_ENDPOINT only for testing against a stand-in server.
const ENDPOINT = process.env.GEMINI_TTS_ENDPOINT ?? 'https://generativelanguage.googleapis.com/v1beta/interactions'

const story = await loadStoryboard(process.argv[2])
const voice = story.voice ?? story.brand.voice
if (!voice) {
  console.error('No narrator: set `voice` on the brand or the storyboard.')
  process.exit(1)
}
const model = voice.model ?? DEFAULT_MODEL

const out = audioDir(story.id)
const raw = join(takesDir(story.id), 'tts')
mkdirSync(out, { recursive: true })
mkdirSync(raw, { recursive: true })

// What each clip was generated from, so only changed lines are redone.
const cacheFile = join(out, '.tts.json')
const cache: Record<string, string> = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {}
const hash = (text: string) => createHash('sha1').update(JSON.stringify([text, voice.name, voice.style, model])).digest('hex').slice(0, 12)

const only = option('only')?.split(',')
const force = flag('force')
const todo = allLines(story).filter((l) => {
  if (only && !only.includes(l.id))
    return false
  const file = join(out, `${l.id}.wav`)
  if (!existsSync(file))
    return true
  if (!cache[l.id]) {
    if (force)
      return true
    console.log(`  keep  ${l.id}  (recorded take; --force to replace)`)
    return false
  }
  return force || !!only || cache[l.id] !== hash(l.text)
})

if (!todo.length) {
  console.log('Every line is up to date.')
  process.exit(0)
}
console.log(`${todo.length} line(s) with ${voice.name} on ${model}:`)
todo.forEach(l => console.log(`  ${l.id}: ${l.text}`))
if (flag('dry'))
  process.exit(0)

loadEnv()
const key = process.env.GEMINI_API_KEY
if (!key) {
  console.error('\nGEMINI_API_KEY is not set. Add it to .env (get one at https://aistudio.google.com/apikey).')
  process.exit(1)
}

const GAP = Number(process.env.GEMINI_TTS_GAP ?? 21) * 1000
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let lastRequest = 0

async function speak(text: string, tries = 4): Promise<Buffer> {
  await sleep(Math.max(0, lastRequest + GAP - Date.now()))
  lastRequest = Date.now()
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'x-goog-api-key': key!, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: voice!.style }] }] }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: voice!.name }] },
    }),
  })
  // Rate limited: wait as long as the API asks (or a minute), then try again.
  if (res.status === 429 && tries > 1) {
    const wait = Number(res.headers.get('retry-after')) || 60
    console.log(`  wait  ${wait}s (rate limited)`)
    await sleep(wait * 1000)
    return speak(text, tries - 1)
  }
  if (!res.ok)
    throw new Error(`${res.status} ${res.statusText}: ${(await res.text()).slice(0, 400)}`)
  const body: any = await res.json()
  const audio = (body.steps ?? [])
    .filter((s: any) => s.type === 'model_output')
    .flatMap((s: any) => s.content ?? [])
    .filter((c: any) => c.type === 'audio')
    .at(-1)
  if (!audio?.data)
    throw new Error(`No audio in the response: ${JSON.stringify(body).slice(0, 400)}`)
  return Buffer.from(audio.data, 'base64')
}

let failed = 0
for (const line of todo) {
  try {
    const take = join(raw, `${line.id}.wav`)
    writeFileSync(take, await speak(line.text))
    // Trim silence at both ends, then match loudness across clips.
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', take, '-af', [
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05',
      'areverse',
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08',
      'areverse',
      'loudnorm=I=-19:TP=-1.5:LRA=11',
      'aresample=48000',
    ].join(','), join(out, `${line.id}.wav`)])
    cache[line.id] = hash(line.text)
    writeFileSync(cacheFile, `${JSON.stringify(cache, null, 2)}\n`)
    const file = join(out, `${line.id}.wav`)
    console.log(`  ok    ${line.id}  ${seconds(file).toFixed(2)}s  ${meanVolume(file).toFixed(1)} dB`)
  }
  catch (err) {
    failed++
    console.error(`  FAIL  ${line.id}: ${(err as Error).message}`)
  }
}
indexAudio(story.id)
process.exit(failed ? 1 : 0)
