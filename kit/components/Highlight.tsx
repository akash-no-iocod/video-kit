import type { CSSProperties } from 'react'
import { useBrand } from '../brand'

// #RRGGBB with an alpha.
const alpha = (hex: string, a: number) => `rgba(${[1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`

// Ring in the brand's hotspot colour (accent if unset) around a target: settles in from slightly larger as `p` goes 0 -> 1.
export function Highlight({ p, radius = 10, pad = 8, style }: { p: number, radius?: number, pad?: number, style?: CSSProperties }) {
  const { colors } = useBrand()
  const c = colors.hotspot ?? colors.accent
  if (p <= 0)
    return null
  return (
    <div style={{
      position: 'absolute', inset: -pad, borderRadius: radius, opacity: p,
      transform: `scale(${1.08 - 0.08 * p})`,
      border: `3px solid ${c}`,
      boxShadow: `0 0 0 6px ${alpha(c, 0.18 * p)}, 0 0 24px ${alpha(c, 0.35 * p)}`,
      ...style,
    }} />
  )
}

// Finger-touch indicator: arrives, presses (shrinks), lifts with a ripple. `t` is seconds
// relative to the tap moment (negative before it).
export function Touch({ t, size = 64 }: { t: number, size?: number }) {
  if (t < -0.35 || t > 0.9)
    return null
  const arrive = Math.min(1, (t + 0.35) / 0.3)
  const press = t >= 0 && t < 0.18 ? 0.82 : 1
  const fade = t > 0.5 ? Math.max(0, 1 - (t - 0.5) / 0.4) : 1
  const ripple = t > 0 ? Math.min(1, t / 0.6) : 0
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }}>
      {ripple > 0 && (
        <div style={{
          position: 'absolute', width: size, height: size, left: -size / 2, top: -size / 2, borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.8)', opacity: 1 - ripple, transform: `scale(${1 + ripple * 1.3})`,
        }} />
      )}
      <div style={{
        position: 'absolute', width: size, height: size, left: -size / 2, top: -size / 2, borderRadius: '50%',
        background: 'rgba(255,255,255,0.35)', boxShadow: '0 0 0 2px rgba(255,255,255,0.65), 0 6px 18px rgba(0,0,0,0.35)',
        opacity: arrive * fade, transform: `scale(${(0.6 + 0.4 * arrive) * press})`,
      }} />
    </div>
  )
}

// macOS-style arrow cursor; `click` 0..1 pulses it on a click.
export function Cursor({ click = 0 }: { click?: number }) {
  const s = 1 - 0.15 * Math.sin(Math.PI * Math.min(1, click))
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" style={{ position: 'absolute', left: -4, top: -2, transform: `scale(${s})`, transformOrigin: '4px 2px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.45))' }}>
      <path d="M5 2 L5 22 L10 17 L13.5 25 L17 23.5 L13.6 15.6 L20.5 15.6 Z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}
