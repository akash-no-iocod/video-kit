import { getAudioDurationInSeconds } from '@remotion/media-utils'
import { linearTiming, TransitionSeries } from '@remotion/transitions'
import { fade } from '@remotion/transitions/fade'
import type { CalculateMetadataFunction } from 'remotion'
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion'
import { BrandProvider } from './brand'
import type { Chapter } from './components/ChapterBar'
import { ChapterBar } from './components/ChapterBar'
import type { Storyboard } from './storyboard'
import { audioPath } from './storyboard'
import { sec } from './time'

// Serializable props: the storyboard itself holds React elements, so compositions pass its id
// and the timing worked out from the audio files.
export interface VideoProps extends Record<string, unknown> {
  videoId: string
  sceneSecs: number[] // final length of each scene
  lineSecs: Record<string, number> // length of each voiceover clip
}

// Audio drives the timing: each scene lasts its minSecs, or until its last line ends plus a tail.
export async function measure(story: Storyboard) {
  // durations.json is written by the scripts (npm run audio:index); without it, probe each clip.
  let lineSecs: Record<string, number> = {}
  try {
    const res = await fetch(staticFile(`videos/${story.id}/audio/durations.json`))
    if (!res.ok)
      throw new Error(String(res.status))
    lineSecs = await res.json()
  }
  catch {
    for (const line of story.scenes.flatMap(s => s.say ?? [])) {
      try {
        lineSecs[line.id] = await getAudioDurationInSeconds(staticFile(audioPath(story.id, line.id)))
      }
      catch {}
    }
  }
  const tail = story.tailSecs ?? 0.5
  const sceneSecs = story.scenes.map(s => Math.max(
    s.minSecs,
    ...(s.say ?? []).filter(l => lineSecs[l.id] != null).map(l => l.at + lineSecs[l.id] + tail),
  ))
  return { sceneSecs, lineSecs }
}

export function layout(story: Storyboard, sceneSecs: number[]) {
  const T = story.transitionFrames ?? 10
  const starts: number[] = []
  let at = 0
  sceneSecs.forEach((s) => {
    starts.push(at)
    at += sec(s) - T
  })
  const total = starts[starts.length - 1] + sec(sceneSecs[sceneSecs.length - 1])

  // Chapter spans, merged across neighbouring scenes with the same label.
  const chapters: Chapter[] = []
  story.scenes.forEach((s, i) => {
    if (!s.chapter)
      return
    const last = chapters[chapters.length - 1]
    const to = starts[i] + sec(sceneSecs[i])
    if (last?.label === s.chapter)
      last.to = to
    else
      chapters.push({ label: s.chapter, from: starts[i], to })
  })
  return { T, starts, total, chapters }
}

export const calculateVideoMetadata = (story: Storyboard): CalculateMetadataFunction<VideoProps> => async ({ props }) => {
  const { sceneSecs, lineSecs } = await measure(story)
  return { durationInFrames: layout(story, sceneSecs).total, props: { ...props, sceneSecs, lineSecs } }
}

// The whole video: scenes with crossfades, the chapter bar, and each voiceover line on its scene.
// Lines are separate files on purpose: in the Studio a trimmed <Audio> briefly plays from the
// start of its file before seeking, which doubles the voice.
export function Video({ story, sceneSecs, lineSecs }: { story: Storyboard, sceneSecs: number[], lineSecs: Record<string, number> }) {
  const { T, starts, chapters } = layout(story, sceneSecs)
  return (
    <BrandProvider brand={story.brand}>
      <AbsoluteFill style={{ background: story.brand.colors.bg }}>
        <TransitionSeries>
          {story.scenes.flatMap((s, i) => [
            <TransitionSeries.Sequence key={s.id} durationInFrames={sec(sceneSecs[i])} name={s.id}>{s.el}</TransitionSeries.Sequence>,
            ...(i < story.scenes.length - 1 ? [<TransitionSeries.Transition key={`${s.id}-t`} presentation={fade()} timing={linearTiming({ durationInFrames: T })} />] : []),
          ])}
        </TransitionSeries>

        {chapters.length > 0 && <ChapterBar chapters={chapters} fadeIn={chapters[0].from} />}

        {story.scenes.flatMap((s, i) => (s.say ?? []).filter(l => lineSecs[l.id] != null).map(l => (
          <Sequence key={l.id} from={starts[i] + sec(l.at)} durationInFrames={sec(lineSecs[l.id]) + 3} name={`VO ${l.id}`}>
            <Audio src={staticFile(audioPath(story.id, l.id))} />
          </Sequence>
        )))}
      </AbsoluteFill>
    </BrandProvider>
  )
}

// One scene on its own (with its voiceover), for previewing and stills.
export function SceneOnly({ story, sceneId, lineSecs }: { story: Storyboard, sceneId: string, lineSecs: Record<string, number> }) {
  const scene = story.scenes.find(s => s.id === sceneId)!
  return (
    <BrandProvider brand={story.brand}>
      <AbsoluteFill style={{ background: story.brand.colors.bg }}>
        {scene.el}
        {(scene.say ?? []).filter(l => lineSecs[l.id] != null).map(l => (
          <Sequence key={l.id} from={sec(l.at)} durationInFrames={sec(lineSecs[l.id]) + 3} name={`VO ${l.id}`}>
            <Audio src={staticFile(audioPath(story.id, l.id))} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </BrandProvider>
  )
}
