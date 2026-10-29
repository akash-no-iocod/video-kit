// Print a video's voiceover for pasting into Google AI Studio (the no-API-key route).
//
//   npm run script -- <video-id>               every line
//   npm run script -- <video-id> --only a,b    just these
//
// Paste the block, generate one take, save it, then cut it with `npm run split`.
import { allLines, loadStoryboard, option } from './lib'

const story = await loadStoryboard(process.argv[2])
const only = option('only')?.split(',')
const lines = allLines(story).filter(l => !only || only.includes(l.id))
const voice = story.voice ?? story.brand.voice

if (voice)
  console.log(`Voice: ${voice.name}\nStyle instructions: ${voice.style}\n`)
// The long pause between lines lets `npm run split` find where one line ends and the next starts.
console.log('Text:\n')
console.log(lines.map(l => l.text).join('\n\n<long pause>\n\n'))
console.log(`\nThen: npm run split -- ${story.id} <take.wav>${only ? ` --only ${only.join(',')}` : ''}`)
