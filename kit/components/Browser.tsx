import type { CSSProperties, ReactNode } from 'react'
import { Img, staticFile } from 'remotion'
import { useBrand } from '../brand'

// Default page image size: a 1264 x 629 viewport at 2x (the Easify screen recording, and what
// `npm run capture` produces by default). Pass srcW/srcH for other sizes.
export const SRC_W = 2528
export const SRC_H = 1258
const BAR = 44

export interface Framing { x: number, y: number, w: number }

// A browser window around the recording. `frame` picks the visible part of the page (source
// px), so the "camera" can pan and zoom; `layers` are stacked page images (for crossfades).
// `children` are laid out in source px and zoom with the page; `overlay` is drawn in screen px
// (fixed size, e.g. hotspot labels) and gets `toScreen` to map a source point onto the window.
export function Browser({ width, framing, layers, style, children, overlay, title = '', srcW = SRC_W, srcH = SRC_H }: {
  width: number
  framing: Framing
  layers: Array<{ src: string, opacity?: number }>
  style?: CSSProperties
  children?: ReactNode
  overlay?: (toScreen: (x: number, y: number) => [number, number], scale: number) => ReactNode
  title?: string
  srcW?: number
  srcH?: number
}) {
  const { colors, font, shadow } = useBrand()
  const height = Math.round(width * srcH / srcW)
  const k = width / framing.w
  return (
    <div style={{ position: 'absolute', width, height: height + BAR, borderRadius: 12, overflow: 'hidden', background: colors.card, boxShadow: shadow, ...style }}>
      <div style={{ height: BAR, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', position: 'relative' }}>
        {['#E5484D', '#E8AE24', '#30A46C'].map(c => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
        <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: font, fontSize: 15, color: colors.muted }}>{title}</div>
      </div>
      <div style={{ position: 'relative', width, height, overflow: 'hidden', background: '#f4f2ef' }}>
        <div style={{ position: 'absolute', left: -framing.x * k, top: -framing.y * k, width: srcW * k, height: srcH * k }}>
          {layers.map(l => (
            <Img key={l.src} src={staticFile(l.src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: l.opacity ?? 1 }} />
          ))}
          {/* children are laid out in source pixels, scaled with the page */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
        </div>
        {overlay?.((x, y) => [(x - framing.x) * k, (y - framing.y) * k], k)}
      </div>
    </div>
  )
}

// Frame n of a recording exported as numbered JPEGs (f0001.jpg...) at 30fps in `dir` under
// public/. `count` is how many frames there are: past the end, the last one holds (a scene
// stretched by its voice lines would otherwise ask for frames that do not exist).
export const recFrame = (dir: string, n: number, count = Number.POSITIVE_INFINITY) =>
  `${dir}/f${String(Math.min(count, Math.max(1, Math.round(n)))).padStart(4, '0')}.jpg`
