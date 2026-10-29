import { useBrand } from '../brand'
import { Reveal } from './Reveal'

// The text column used by every step: yellow STEP label, title, one sentence.
export function StepText({ step, title, body, x, width = 640, at = 0.2 }: { step: string, title: string, body: string, x: number, width?: number, at?: number }) {
  const { colors, font } = useBrand()
  return (
    <div style={{ position: 'absolute', left: x, top: 0, bottom: 110, width, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: font }}>
      <Reveal at={at} style={{ fontSize: 22, fontWeight: 600, letterSpacing: 4, color: colors.accent, textTransform: 'uppercase' }}>{step}</Reveal>
      <Reveal at={at + 0.12} style={{ fontSize: 60, fontWeight: 500, color: colors.foreground, marginTop: 14, lineHeight: 1.1 }}>{title}</Reveal>
      <Reveal at={at + 0.26} style={{ fontSize: 30, color: colors.muted, marginTop: 20, lineHeight: 1.5 }}>{body}</Reveal>
    </div>
  )
}
