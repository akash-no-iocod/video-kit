import { useTime } from '../anim'

// Dots travelling between two points: the call moving between phone and browser.
export function Flow({ x1, y1, x2, y2, opacity = 1, color = '#4F8FE0' }: { x1: number, y1: number, x2: number, y2: number, opacity?: number, color?: string }) {
  const t = useTime()
  const len = Math.hypot(x2 - x1, y2 - y1)
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const dots = 6
  return (
    <div style={{ position: 'absolute', left: x1, top: y1, width: len, height: 0, transform: `rotate(${angle}rad)`, transformOrigin: '0 0', opacity }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -1, height: 2, background: 'repeating-linear-gradient(90deg, rgba(79,143,224,0.35) 0 8px, transparent 8px 16px)' }} />
      {Array.from({ length: dots }, (_, i) => {
        const p = ((t * 0.55 + i / dots) % 1)
        // forward on even dots, back on odd: the call runs both ways
        const pos = i % 2 ? 1 - p : p
        const fade = Math.sin(Math.PI * p)
        return <div key={i} style={{ position: 'absolute', left: pos * len - 5, top: -5, width: 10, height: 10, borderRadius: 5, background: color, opacity: fade, boxShadow: `0 0 12px ${color}` }} />
      })}
    </div>
  )
}
