import type { FC } from 'react'
import { Composition, Folder } from 'remotion'
import type { VideoProps } from '../kit/Video'
import { calculateVideoMetadata, measure, SceneOnly, Video } from '../kit/Video'
import { FPS, HEIGHT, WIDTH } from '../kit/time'
import { videos } from '../videos'

// Every video in videos/index.ts gets a full composition (id = the video id) and a folder with
// one composition per scene (id = <video>--<scene>) for previewing and stills. Components are
// built once here so they keep their identity across Studio re-renders.
const entries = videos.map(story => ({
  story,
  Full: ((p: VideoProps) => <Video story={story} sceneSecs={p.sceneSecs} lineSecs={p.lineSecs} />) as FC<VideoProps>,
  scenes: story.scenes.map((scene, i) => ({
    id: scene.id,
    index: i,
    Component: ((p: VideoProps) => <SceneOnly story={story} sceneId={scene.id} lineSecs={p.lineSecs} />) as FC<VideoProps>,
  })),
}))

const common = { durationInFrames: 1, fps: FPS, width: WIDTH, height: HEIGHT }

export function Root() {
  return (
    <>
      {entries.map(({ story, Full, scenes }) => (
        <Folder key={story.id} name={story.id}>
          <Composition
            {...common}
            id={story.id}
            component={Full}
            defaultProps={{ videoId: story.id, sceneSecs: [], lineSecs: {} }}
            calculateMetadata={calculateVideoMetadata(story)}
          />
          {scenes.map(s => (
            <Composition
              {...common}
              key={s.id}
              id={`${story.id}--${s.id}`}
              component={s.Component}
              defaultProps={{ videoId: story.id, sceneSecs: [], lineSecs: {} }}
              calculateMetadata={async ({ props }) => {
                const { sceneSecs, lineSecs } = await measure(story)
                return { durationInFrames: Math.round(sceneSecs[s.index] * FPS), props: { ...props, sceneSecs, lineSecs } }
              }}
            />
          ))}
        </Folder>
      ))}
    </>
  )
}
