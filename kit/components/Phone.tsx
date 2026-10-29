import type { CSSProperties, ReactNode } from 'react'
import { Img, staticFile } from 'remotion'
import { useBrand } from '../brand'

// Default screen image: 900 x 1758 px (an app screenshot with the status and navigation bars
// cropped). Pass screenW/screenH for other sizes; only the aspect ratio shapes the phone.
export const SCREEN_W = 900
export const SCREEN_H = 1758

// An Android phone drawn in CSS: dark bezel, metal edge, side buttons, punch-hole camera and a
// faint glass glare. `width` is the screen width in px; children are positioned in screen
// pixels via <OnScreen>.
export function Phone({ width, screens, style, children, screenW = SCREEN_W, screenH = SCREEN_H }: {
  width: number
  // Stacked screen layers, bottom first; each can carry its own style (opacity, clip, transform).
  screens: Array<{ src: string, style?: CSSProperties }>
  style?: CSSProperties
  children?: ReactNode
  screenW?: number
  screenH?: number
}) {
  const { mode } = useBrand()
  const k = width / SCREEN_W
  const bezel = 14 * k * 2.2
  const radius = 70 * k
  return (
    <div style={{ position: 'absolute', width: width + bezel * 2, height: width * (screenH / screenW) + bezel * 2, ...style }}>
      {/* side buttons */}
      <div style={{ position: 'absolute', right: -5 * k * 2, top: '22%', width: 6 * k * 2, height: '9%', borderRadius: 4, background: '#2F333A' }} />
      <div style={{ position: 'absolute', right: -5 * k * 2, top: '34%', width: 6 * k * 2, height: '5%', borderRadius: 4, background: '#2F333A' }} />
      {/* body */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: radius + bezel, background: '#0B0B0C',
        boxShadow: `0 0 0 2px #454B55, 0 0 0 4px #1d2025, ${mode === 'light' ? '0 30px 60px rgba(31,30,28,0.25), 0 10px 20px rgba(31,30,28,0.15)' : '0 40px 80px rgba(0,0,0,0.55), 0 12px 24px rgba(0,0,0,0.35)'}`,
      }} />
      {/* screen */}
      <div style={{ position: 'absolute', left: bezel, top: bezel, width, height: width * (screenH / screenW), borderRadius: radius, overflow: 'hidden', background: '#000' }}>
        {screens.map(s => (
          <Img key={s.src} src={staticFile(s.src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...s.style }} />
        ))}
        <div style={{ position: 'absolute', inset: 0 }}>{children}</div>
        {/* glass glare */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 32%)', pointerEvents: 'none' }} />
      </div>
      {/* punch-hole camera */}
      <div style={{ position: 'absolute', left: '50%', top: bezel + 16 * k, width: 18 * k * 1.6, height: 18 * k * 1.6, marginLeft: -9 * k * 1.6, borderRadius: '50%', background: '#050505', boxShadow: 'inset 0 0 0 2px #15171a' }} />
    </div>
  )
}

// Position children inside the phone screen using screenshot pixel coordinates.
export function OnScreen({ phoneWidth, x, y, w, h, children, style, screenW = SCREEN_W }: {
  phoneWidth: number, x: number, y: number, w?: number, h?: number, children?: ReactNode, style?: CSSProperties, screenW?: number
}) {
  const k = phoneWidth / screenW
  return (
    <div style={{ position: 'absolute', left: x * k, top: y * k, width: w != null ? w * k : undefined, height: h != null ? h * k : undefined, ...style }}>
      {children}
    </div>
  )
}
