import type { ReactNode } from 'react'
import { AbsoluteFill, Sequence } from 'remotion'
import { easeInOut, easeOut, path, useTime } from '../anim'
import { useBrand } from '../brand'
import type { Shot } from '../capture'
import { Browser } from '../components/Browser'
import { Cursor, Highlight } from '../components/Highlight'
import type { Side } from '../components/Hotspot'
import { HotspotDot, HotspotLabel, Spotlight } from '../components/Hotspot'
import { StepHeader } from '../components/StepHeader'
import { StepText } from '../components/StepText'
import { FPS } from '../time'
import type { Caption } from './steps'
import { captionSpans, stepAt, stepStarts } from './steps'

export interface BrowserStep {
  shot: Shot // a capture .json (import it in the storyboard)
  secs: number // time on this screen, including the click at its end
  click?: string // target clicked at the end; the next step's screen follows
  highlight?: string[] // targets boxed while this screen is up (one box around them all in 'center')
  zoom?: string // target the camera moves in on
  label?: string // 'center': a label pill, **bold** allowed; only where it adds something (see below)
  side?: Side // 'center': which side of the box / target the label sits on (default: away from the edge)
  caption?: Caption
}

const MOVE = 1.0 // cursor travel to a click target
const CLICK_BEFORE_END = 0.35
const CHAPTER_BAR = 100 // room kept free at the bottom for the chapter bar

// Screens from `npm run capture` in a browser window: the cursor glides to each click target,
// clicks, and the next screen crossfades in.
//   'center' (default): a large window with Arcade-style guides, one cue per step at most:
//            - click steps: the cursor is the cue. No dot; a `label` (if set) points at the
//              target and fades out before the cursor sets off, so they never overlap.
//            - `highlight` steps (typing, reading): a spotlight box, with `label` beside it.
//            - anything else: no guide unless the step sets a `label`.
//            With `cursor={false}`, click targets get a pulsing dot instead of the cursor.
//   'right' / 'top':    a smaller window with captions to the right, or across the top; rings
//                       only on `highlight` targets (the cursor shows clicks).
export function BrowserSteps({ steps, title = '', layout = 'center', cursor = true }: {
  steps: BrowserStep[]
  title?: string
  layout?: 'center' | 'right' | 'top'
  cursor?: boolean
}) {
  const { colors, font } = useBrand()
  const t = useTime()
  const starts = stepStarts(steps.map(s => s.secs))
  const i = stepAt(starts, t)
  const step = steps[i]
  const W = steps[0].shot.width
  const H = steps[0].shot.height
  const box = (s: BrowserStep, name: string) => {
    const r = s.shot.targets[name]
    if (!r)
      throw new Error(`BrowserSteps: no target "${name}" in ${s.shot.image}`)
    return r
  }
  const centre = (s: BrowserStep, name: string) => {
    const r = box(s, name)
    return [r[0] + r[2] / 2, r[1] + r[3] / 2]
  }

  // Camera: the whole page, or eased in on the zoom target (and the click target, so the
  // cursor stays in view), with some room around them.
  const frameFor = (s: BrowserStep) => {
    if (!s.zoom)
      return [0, 0, W]
    const boxes = [s.zoom, s.click].filter(Boolean).map(n => s.shot.targets[n!]).filter(Boolean)
    const x0 = Math.min(...boxes.map(r => r[0]))
    const y0 = Math.min(...boxes.map(r => r[1]))
    const x1 = Math.max(...boxes.map(r => r[0] + r[2]))
    const y1 = Math.max(...boxes.map(r => r[1] + r[3]))
    const w = Math.min(W, Math.max((x1 - x0) * 1.3, (y1 - y0) * 1.3 * W / H, W * 0.45))
    const h = w * H / W
    const cx = (x0 + x1) / 2
    const cy = (y0 + y1) / 2
    return [Math.min(Math.max(0, cx - w / 2), W - w), Math.min(Math.max(0, cy - h / 2), H - h), w]
  }
  const camKeys: Array<[number, number[]]> = []
  steps.forEach((s, k) => {
    camKeys.push([starts[k] + 0.2, k ? frameFor(steps[k - 1]) : frameFor(s)], [starts[k] + 1.0, frameFor(s)])
  })
  const cam = (n: 0 | 1 | 2) => path(t, camKeys.map(([at, f]) => [at, f[n]] as [number, number]))
  const framing = { x: cam(0), y: cam(1), w: cam(2) }

  // Cursor: rests mid-page, then travels to each click target just before its click.
  const cursorKeys: Array<[number, number, number]> = [[0, W * 0.62, H * 0.6]]
  steps.forEach((s, k) => {
    if (!s.click)
      return
    const [x, y] = centre(s, s.click)
    const end = starts[k] + s.secs
    const last = cursorKeys[cursorKeys.length - 1]
    cursorKeys.push([end - CLICK_BEFORE_END - MOVE, last[1], last[2]], [end - CLICK_BEFORE_END - 0.1, x, y])
  })
  const cx = path(t, cursorKeys.map(([a, x]) => [a, x]))
  const cy = path(t, cursorKeys.map(([a, , y]) => [a, y]))
  const clickAt = step.click ? starts[i] + step.secs - CLICK_BEFORE_END : -1
  const click = clickAt > 0 ? Math.max(0, Math.min(1, (t - clickAt) / 0.25)) : 0
  const anyClick = steps.some(s => s.click)
  // 'center' keeps the cursor out of the way until it heads for the first click.
  const firstClick = steps.findIndex(s => s.click)
  const cursorFrom = layout === 'center' && firstClick >= 0 ? starts[firstClick] + steps[firstClick].secs - CLICK_BEFORE_END - MOVE - 0.3 : 0.6
  // ...and lets it go once the last click is done.
  const lastClick = steps.map(s => !!s.click).lastIndexOf(true)
  const cursorTo = layout === 'center' && lastClick >= 0 ? starts[lastClick] + steps[lastClick].secs + 0.4 : Infinity
  const cursorOn = cursor && anyClick ? easeOut(t, cursorFrom, 0.3) * (Number.isFinite(cursorTo) ? 1 - easeOut(t, cursorTo, 0.3) : 1) : 0

  const local = t - starts[i]
  const ring = (start: number, end: number) => easeOut(local, start, 0.35) * (1 - easeOut(local, end, 0.3))
  const win = easeOut(t, 0, 0.8)
  const center = layout === 'center'
  const right = layout === 'right'

  const width = center ? 1600 : right ? 1240 : 1500
  const winH = width * H / W + 44
  const left = center ? (1920 - width) / 2 : right ? 70 : 210
  const top = center ? (1080 - CHAPTER_BAR - winH) / 2 : right ? 1080 / 2 - 60 - winH / 2 : 250

  // 'center' guides, in screen px over the window.
  const guides = (toScreen: (x: number, y: number) => [number, number]) => {
    const fade = 1 - easeOut(local, step.secs - 0.15, 0.2)
    const label = step.label ?? ''
    let spot: [number, number, number, number] | null = null
    if (step.highlight?.length) {
      const rs = step.highlight.map(n => box(step, n))
      const [x0, y0] = toScreen(Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])))
      const [x1, y1] = toScreen(Math.max(...rs.map(r => r[0] + r[2])), Math.max(...rs.map(r => r[1] + r[3])))
      spot = [x0, y0, x1 - x0, y1 - y0]
    }
    // Click target: the cursor shows it, so a dot only when there is no cursor.
    const target = step.click ? toScreen(...(centre(step, step.click) as [number, number])) : null
    const dot = target && !cursor ? target : null
    // A label on a click step leaves before the cursor sets off for the target.
    const labelOut = step.click && cursor ? 1 - easeOut(local, step.secs - CLICK_BEFORE_END - MOVE - 0.35, 0.25) : fade
    // The label hangs off the dot, else off the spotlight box or click target, else floats at the top.
    const pad = 10
    let anchor: [number, number] | null = null
    let side: Side = step.side ?? 'right'
    if (dot) {
      side = step.side ?? (dot[0] > width * 0.6 ? 'left' : 'right')
      anchor = dot
    }
    else if (spot || (target && step.click)) {
      const r = spot ?? (() => {
        const b = box(step, step.click!)
        const [x0, y0] = toScreen(b[0], b[1])
        const [x1, y1] = toScreen(b[0] + b[2], b[1] + b[3])
        return [x0, y0, x1 - x0, y1 - y0] as [number, number, number, number]
      })()
      const [x, y, w, h] = r
      side = step.side ?? (x + w / 2 > width * 0.6 ? 'left' : 'right')
      anchor = side === 'right' ? [x + w + pad, y + h / 2] : side === 'left' ? [x - pad, y + h / 2] : side === 'top' ? [x + w / 2, y - pad] : [x + w / 2, y + h + pad]
    }
    return (
      <>
        {spot && <Spotlight box={spot} p={ring(0.35, step.secs - 0.1)} pad={pad} />}
        {dot && <HotspotDot x={dot[0]} y={dot[1]} t={local} p={easeOut(local, 0.3, 0.4) * fade} />}
        {anchor
          ? <HotspotLabel x={anchor[0]} y={anchor[1]} side={side} text={label} font={font} gap={dot ? 26 : 12} p={easeOut(local, 0.5, 0.4) * labelOut} />
          : label && <HotspotLabel x={width / 2} y={24} side="bottom" text={label} font={font} gap={0} p={easeOut(local, 0.5, 0.4) * fade} />}
      </>
    )
  }

  return (
    <AbsoluteFill style={{ background: colors.bg }}>
      <Browser
        width={width}
        title={title}
        framing={framing}
        srcW={W}
        srcH={H}
        layers={steps.map((s, k) => ({ src: s.shot.image, opacity: k === 0 ? 1 : easeInOut(t, starts[k], 0.3) }))}
        style={{
          left,
          top,
          opacity: win,
          transform: `perspective(2000px) translateY(${40 * (1 - win)}px) rotateX(${6 * (1 - win)}deg)`,
        }}
        overlay={center
          ? toScreen => (
              <>
                {guides(toScreen)}
                {cursorOn > 0 && (
                  <div style={{ position: 'absolute', left: toScreen(cx, cy)[0], top: toScreen(cx, cy)[1], opacity: cursorOn, transform: 'scale(1.1)', transformOrigin: '0 0' }}>
                    <Cursor click={click} />
                  </div>
                )}
              </>
            )
          : undefined}
      >
        {!center && (step.highlight ?? []).map(name => (
          <Box key={name} r={step.shot.targets[name]}><Highlight p={ring(0.5, step.secs - 0.1)} radius={8} pad={8} /></Box>
        ))}
        {/* the click target is shown by the cursor alone; a ring only when there is no cursor */}
        {!center && !cursor && step.click && (
          <Box r={step.shot.targets[step.click]}><Highlight p={ring(step.secs - MOVE - 0.4, step.secs + 0.2)} radius={8} pad={8} /></Box>
        )}
        {!center && cursorOn > 0 && (
          <div style={{ position: 'absolute', left: cx, top: cy, opacity: cursorOn, transform: `scale(${W / 1400})`, transformOrigin: '0 0' }}>
            <Cursor click={click} />
          </div>
        )}
      </Browser>

      {!center && captionSpans(steps).map(({ caption, from, to }) => (
        <Sequence key={from} from={Math.round(from * FPS)} durationInFrames={Math.max(1, Math.round((to - from) * FPS))}>
          {right
            ? <StepText x={1380} width={480} step={caption.step ?? ''} title={caption.title} body={caption.body ?? ''} at={from ? 0.1 : 0.2} />
            : <StepHeader step={caption.step} title={caption.title} body={caption.body} at={from ? 0.1 : 0.2} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  )
}

function Box({ r, children }: { r?: [number, number, number, number], children: ReactNode }) {
  if (!r)
    return null
  return <div style={{ position: 'absolute', left: r[0], top: r[1], width: r[2], height: r[3] }}>{children}</div>
}
