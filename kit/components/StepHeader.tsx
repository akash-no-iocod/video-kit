import { useBrand } from '../brand'
import { Reveal } from './Reveal'

// Step label, title and one line across the top of the frame, for layouts that need the full width.
export function StepHeader({ step, title, body, at = 0.2 }: { step?: string, title: string, body?: string, at?: number }) {
  const { colors, font } = useBrand()
  return (
    <div style={{ position: 'absolute', left: 50, top: 48, right: 50, fontFamily: font }}>
      {step && <Reveal at={at} style={{ fontSize: 22, fontWeight: 600, letterSpacing: 4, color: colors.accent, textTransform: 'uppercase' }}>{step}</Reveal>}
      <Reveal at={at + 0.12} style={{ fontSize: 54, fontWeight: 500, color: colors.foreground, marginTop: 6, lineHeight: 1.15 }}>{title}</Reveal>
      {body && <Reveal at={at + 0.26} style={{ fontSize: 28, color: colors.muted, marginTop: 8 }}>{body}</Reveal>}
    </div>
  )
}
