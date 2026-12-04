// Gemini text-to-speech: node tts.mjs <voice> <out.wav> "<text>" ["<style direction>"]
// Reads GEMINI_API_KEY from the environment (export it or source your env file first). Never prints the key.
import { writeFileSync } from 'node:fs'

const [voice, out, text, style] = process.argv.slice(2)
const key = process.env.GEMINI_API_KEY
if (!key) { console.error('GEMINI_API_KEY is not set'); process.exit(1) }
const MODEL = process.env.TTS_MODEL || 'gemini-3.8-flash-tts'
const direction = style || 'Warm, confident narrator for a calm premium product launch film. Unhurried pace, a light smile in the voice, clear and friendly. Short natural pauses between sentences.'

async function call() { return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
  body: JSON.stringify({
    contents: [{ parts: [{ text: `### DIRECTOR'S NOTES (do not read aloud)\n${direction}\n\n### TRANSCRIPT (read only this)\n${text}` }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
  }),
}) }
let res, data
for (let attempt = 0; attempt < 6; attempt++) {
  res = await call(); data = await res.json()
  if (res.status !== 429) break
  const wait = Number((String(data?.error?.message).match(/retry in ([\d.]+)s/) || [])[1] || 20) + 2
  console.error(`rate limited, waiting ${wait.toFixed(0)}s`); await new Promise(r => setTimeout(r, wait * 1000))
}
const part = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)
if (!part) { console.error('TTS failed:', res.status, data?.error?.message || JSON.stringify(data).slice(0, 300)); process.exit(1) }
const pcm = Buffer.from(part.inlineData.data, 'base64')
const rate = Number((part.inlineData.mimeType.match(/rate=(\d+)/) || [])[1] || 24000)
// Wrap raw 16-bit mono PCM in a WAV header.
const h = Buffer.alloc(44)
h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24)
h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
writeFileSync(out, Buffer.concat([h, pcm]))
console.log(`${out}: ${(pcm.length / 2 / rate).toFixed(2)}s (${MODEL}, ${voice})`)
