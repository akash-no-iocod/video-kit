// node music.mjs <out-basename> "<prompt>"   (GEMINI_API_KEY from env; never printed)
import { writeFileSync } from 'node:fs'
const [out, prompt] = process.argv.slice(2)
const MODEL = process.env.MUSIC_MODEL || 'lyria-3.5'
const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
  body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
})
const data = await res.json()
if (!res.ok) { console.error('failed', res.status, data?.error?.message); process.exit(1) }
const parts = data?.candidates?.[0]?.content?.parts || []
let n = 0
for (const p of parts) {
  if (p.inlineData) { const ext = (p.inlineData.mimeType.split('/')[1] || 'bin').replace('mpeg', 'mp3').split(';')[0]; writeFileSync(`${out}-${n}.${ext}`, Buffer.from(p.inlineData.data, 'base64')); console.log('saved', `${out}-${n}.${ext}`, p.inlineData.mimeType); n++ }
  else if (p.text) console.log('text:', p.text.slice(0, 300))
}
if (!n) console.log('no audio in response', JSON.stringify(data).slice(0, 400))
