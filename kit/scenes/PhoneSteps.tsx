import { AbsoluteFill, Sequence } from 'remotion'
import { easeInOut, easeOut, mix, path, useSpring, useTime } from '../anim'
import { useBrand } from '../brand'
import { Highlight, Touch } from '../components/Highlight'
import { OnScreen, Phone } from '../components/Phone'
import { StepText } from '../components/StepText'
import { FPS } from '../time'
import type { Caption } from './steps'
import { captionSpans, stepAt, stepStarts } from './steps'

export interface PhoneStep {
  image: string // screenshot path under public/
  secs: number
  tap?: [x: number, y: number, w: number, h: number] // screenshot px; tapped at the end of the step
  zoom?: boolean // move in on the tap while it happens
  caption?: Caption
}

const W = 400 // phone screen width on the frame

// Phone screenshots in a phone: rings and taps the target at the end of each step, then the
// next screen crossfades in. Captions to the right. All screenshots share one size.
export function PhoneSteps({ steps, screenW, screenH }: { steps: PhoneStep[], screenW: number, screenH: number }) {
  const { colors } = useBrand()
  const t = useTime()
  const starts = stepStarts(steps.map(s => s.secs))
  const i = stepAt(starts, t)
  const step = steps[i]
  const local = t - starts[i]
  const enter = useSpring(0)
  const sway = Math.sin(t * 0.9) * 1.2

  const k = W / screenW
  const bezel = 14 * (W / 900) * 2.2
  const phoneH = W * screenH / screenW + bezel * 2
  const left = 600 - (W + bezel * 2) / 2
  const top = Math.max(40, (1080 - 110 - phoneH) / 2)

  // Zoom toward the tap from 1.6s before it until just after.
  const zoomKeys: Array<[number, number]> = [[0, 1]]
  steps.forEach((s, n) => {
    if (!s.tap || !s.zoom)
      return
    const end = starts[n] + s.secs
    zoomKeys.push([end - 2.2, 1], [end - 1.4, 1.3], [end + 0.1, 1.3], [end + 0.9, 1])
  })
  const zoom = path(t, zoomKeys)
  const target = step.tap ?? [screenW / 2, screenH / 2, 0, 0]
  const origin = `${bezel + (target[0] + target[2] / 2) * k}px ${bezel + (target[1] + target[3] / 2) * k}px`
  const ring = step.tap ? easeOut(local, step.secs - 1.6, 0.4) * (1 - easeOut(local, step.secs + 0.1, 0.3)) : 0

  return (
    <AbsoluteFill style={{ background: colors.bg }}>
      <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, enter * 1.5), transform: `perspective(1800px) translateY(${mix(160, 0, enter)}px) rotateY(${mix(-18, -4, enter) + sway}deg)` }}>
        <div style={{ position: 'absolute', left, top, transform: `scale(${zoom})`, transformOrigin: origin }}>
          <Phone
            width={W}
            screenW={screenW}
            screenH={screenH}
            style={{ position: 'relative' }}
            screens={steps.map((s, n) => ({ src: s.image, style: { opacity: n === 0 ? 1 : easeInOut(t, starts[n], 0.3) } }))}
          >
            {step.tap && (
              <>
                <OnScreen phoneWidth={W} screenW={screenW} x={step.tap[0]} y={step.tap[1]} w={step.tap[2]} h={step.tap[3]}>
                  <Highlight p={ring} radius={12} />
                </OnScreen>
                <OnScreen phoneWidth={W} screenW={screenW} x={step.tap[0] + step.tap[2] / 2} y={step.tap[1] + step.tap[3] / 2}>
                  <Touch t={local - (step.secs - 0.45)} size={34} />
                </OnScreen>
              </>
            )}
          </Phone>
        </div>
      </div>

      {captionSpans(steps).map(({ caption, from, to }) => (
        <Sequence key={from} from={Math.round(from * FPS)} durationInFrames={Math.max(1, Math.round((to - from) * FPS))}>
          <StepText x={1060} step={caption.step ?? ''} title={caption.title} body={caption.body ?? ''} at={from ? 0.1 : 0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  )
}
