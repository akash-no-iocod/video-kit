import { useTime } from '../anim'
import { useBrand } from '../brand'

// The app's green NEW badge, with the same light sweep as the in-app chip.
export function NewChip({ size = 22 }: { size?: number }) {
  const t = useTime()
  const { font, mode } = useBrand()
  const look = mode === 'light'
    ? { color: '#15803D', background: '#F0FDF4', border: '2px solid #BBF7D0', sweep: 'rgba(255,255,255,0.9)' }
    : { color: '#86EFAC', background: '#1D3325', border: '2px solid #4E7A5C', sweep: 'rgba(255,255,255,0.28)' }
  const sweep = ((t % 2.4) / 2.4) / 0.6 // moves for the first 60% of each 2.4s cycle
  return (
    <span style={{
      position: 'relative', overflow: 'hidden', display: 'inline-block', fontFamily: font, fontSize: size, fontWeight: 600,
      letterSpacing: 1.5, color: look.color, background: look.background, border: look.border, borderRadius: 4,
      padding: `${size * 0.12}px ${size * 0.45}px`, lineHeight: 1.2, verticalAlign: 'middle',
    }}>
      NEW
      {sweep <= 1 && (
        <span style={{
          position: 'absolute', inset: 0, transform: `translateX(${-100 + 200 * sweep}%)`,
          background: `linear-gradient(110deg, transparent 30%, ${look.sweep} 50%, transparent 70%)`,
        }} />
      )}
    </span>
  )
}
