import type { ReactNode } from 'react'
import { Fragment } from 'react'
import { useBrand } from '../brand'

// Arcade-style guides, drawn in screen px (not scaled with the page): a pulsing dot on what to
// click, a label pill next to it, and a spotlight box that dims the rest of the screen.
// Colours come from the brand's `hotspot` / `hotspotText` (falling back to accent / white).

export type Side = 'left' | 'right' | 'top' | 'bottom'

export function useHotspotColors() {
  const { colors } = useBrand()
  return { bg: colors.hotspot ?? colors.accent, text: colors.hotspotText ?? '#FFFFFF' }
}

// #RRGGBB with an alpha.
export const alpha = (hex: string, a: number) => `rgba(${[1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`

// "Click **Sign In**" -> Click <b>Sign In</b>
export function richText(text: string): ReactNode {
  return text.split('**').map((part, i) => i % 2 ? <b key={i} style={{ fontWeight: 600 }}>{part}</b> : <Fragment key={i}>{part}</Fragment>)
}

const DOT = 30
const PULSE = 1.4 // seconds per pulse

// Pulsing dot centred on (x, y). `p` 0 -> 1 pops it in; `t` (seconds) drives the pulse.
export function HotspotDot({ x, y, p, t }: { x: number, y: number, p: number, t: number }) {
  const { bg } = useHotspotColors()
  if (p <= 0)
    return null
  const rings = [0, 0.5].map(off => ((t / PULSE + off) % 1))
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: Math.min(1, p * 1.5) }}>
      {rings.map((r, i) => (
        <div key={i} style={{
          position: 'absolute', width: DOT, height: DOT, left: -DOT / 2, top: -DOT / 2, borderRadius: '50%',
          background: alpha(bg, 0.35), opacity: (1 - r) * p, transform: `scale(${1 + r * 1.6})`,
        }} />
      ))}
      <div style={{
        position: 'absolute', width: DOT, height: DOT, left: -DOT / 2, top: -DOT / 2, borderRadius: '50%',
        background: 'rgba(255,255,255,0.92)', border: `2.5px solid ${bg}`, boxSizing: 'border-box',
        boxShadow: `0 2px 8px ${alpha(bg, 0.35)}`, transform: `scale(${0.4 + 0.6 * p})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: bg }} />
      </div>
    </div>
  )
}

const GAP = 18 // from the anchor to the pill's pointer
const ARROW = 9

// Label pill pointing at (x, y) from `side`. `p` 0 -> 1 slides and fades it in.
export function HotspotLabel({ x, y, side, text, p, font, gap = GAP }: {
  x: number
  y: number
  side: Side
  text: string
  p: number
  font: string
  gap?: number
}) {
  const { bg, text: fg } = useHotspotColors()
  if (p <= 0 || !text)
    return null
  const slide = 14 * (1 - p)
  // The pill sits on `side` of the anchor; translate moves it so its pointer touches the anchor.
  const place: Record<Side, { tf: string, arrow: object }> = {
    right: { tf: `translate(${gap + slide}px, -50%)`, arrow: { left: -ARROW + 1, top: '50%', marginTop: -ARROW, borderWidth: `${ARROW}px ${ARROW}px ${ARROW}px 0`, borderColor: `transparent ${bg} transparent transparent` } },
    left: { tf: `translate(calc(-100% - ${gap + slide}px), -50%)`, arrow: { right: -ARROW + 1, top: '50%', marginTop: -ARROW, borderWidth: `${ARROW}px 0 ${ARROW}px ${ARROW}px`, borderColor: `transparent transparent transparent ${bg}` } },
    top: { tf: `translate(-50%, calc(-100% - ${gap + slide}px))`, arrow: { bottom: -ARROW + 1, left: '50%', marginLeft: -ARROW, borderWidth: `${ARROW}px ${ARROW}px 0 ${ARROW}px`, borderColor: `${bg} transparent transparent transparent` } },
    bottom: { tf: `translate(-50%, ${gap + slide}px)`, arrow: { top: -ARROW + 1, left: '50%', marginLeft: -ARROW, borderWidth: `0 ${ARROW}px ${ARROW}px ${ARROW}px`, borderColor: `transparent transparent ${bg} transparent` } },
  }
  const { tf, arrow } = place[side]
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: p }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, transform: tf, whiteSpace: 'nowrap',
        background: bg, color: fg, fontFamily: font, fontSize: 24, fontWeight: 400, lineHeight: 1.3,
        padding: '13px 20px', borderRadius: 8, boxShadow: '0 10px 28px rgba(17,24,39,0.28), 0 2px 6px rgba(17,24,39,0.18)',
      }}>
        <div style={{ position: 'absolute', width: 0, height: 0, borderStyle: 'solid', ...arrow }} />
        {richText(text)}
      </div>
    </div>
  )
}

// Rounded box around [x, y, w, h] with the rest of the screen dimmed. `p` 0 -> 1 fades it in.
export function Spotlight({ box, p, radius = 10, pad = 10 }: { box: [number, number, number, number], p: number, radius?: number, pad?: number }) {
  const { bg } = useHotspotColors()
  if (p <= 0)
    return null
  const [x, y, w, h] = box
  return (
    <div style={{
      position: 'absolute', left: x - pad, top: y - pad, width: w + pad * 2, height: h + pad * 2, borderRadius: radius,
      border: `3px solid ${alpha(bg, p)}`, boxShadow: `0 0 0 4000px rgba(17,24,39,${0.25 * p})`,
      transform: `scale(${1.03 - 0.03 * p})`,
    }} />
  )
}
