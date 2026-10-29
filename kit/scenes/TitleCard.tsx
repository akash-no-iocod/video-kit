import type { ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { useBrand } from '../brand'
import { Reveal } from '../components/Reveal'
import { sec } from '../time'

// Opening card: a logo settles in, then one line under it. Wrap words in <Em> to colour them.
export function TitleCard({ logo, logoWidth = 520, line }: { logo: string, logoWidth?: number, line: ReactNode }) {
  const { colors, font } = useBrand()
  const frame = useCurrentFrame()
  const p = interpolate(frame, [sec(0.1), sec(0.9)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
  return (
    <AbsoluteFill style={{ background: colors.bg, alignItems: 'center', justifyContent: 'center', fontFamily: font }}>
      <Img src={staticFile(logo)} style={{ width: logoWidth, opacity: p, transform: `translateY(${-20 * (1 - p)}px) scale(${0.94 + 0.06 * p})` }} />
      <Reveal at={0.8} style={{ marginTop: 56, fontSize: 52, fontWeight: 500, color: colors.foreground }}>{line}</Reveal>
    </AbsoluteFill>
  )
}

// Emphasis inside a title line, in a brand colour (accent by default).
export function Em({ children, color }: { children: ReactNode, color?: string }) {
  const { colors } = useBrand()
  return <span style={{ color: color ?? colors.accent }}>{children}</span>
}
