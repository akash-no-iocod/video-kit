import { interpolate, useCurrentFrame } from 'remotion'
import { useBrand } from '../brand'

export interface Chapter {
  label: string
  from: number
  to: number
}

// Thin progress bar along the bottom, one segment per chapter. The current chapter's label is
// bright and its segment fills as it plays; finished ones stay filled, upcoming ones stay dim.
export function ChapterBar({ chapters, fadeIn = 0, fadeOut }: { chapters: Chapter[], fadeIn?: number, fadeOut?: number }) {
  const frame = useCurrentFrame()
  const { colors, font } = useBrand()
  const end = fadeOut ?? chapters[chapters.length - 1].to
  const opacity = interpolate(frame, [fadeIn, fadeIn + 15, end - 15, end], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    <div style={{ position: 'absolute', left: 96, right: 96, bottom: 44, display: 'flex', gap: 12, opacity, fontFamily: font }}>
      {chapters.map((c) => {
        const fill = interpolate(frame, [c.from, c.to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        const active = frame >= c.from && frame < c.to
        return (
          <div key={c.label} style={{ flex: c.to - c.from, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.3, marginBottom: 10, color: active ? colors.foreground : colors.muted, opacity: active ? 1 : 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {c.label}
            </div>
            <div style={{ height: 3, borderRadius: 2, background: colors.border, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${fill * 100}%`, background: active ? colors.accent : colors.muted }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
