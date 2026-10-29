import { AbsoluteFill, Img, staticFile } from 'remotion'
import { easeOut, mix, useSpring, useTime } from '../anim'
import { useBrand } from '../brand'
import { alpha, richText, useHotspotColors } from '../components/Hotspot'

// Arcade-style chapter card, for the intro and the outro: the app's screen blurred behind a
// light wash; a bold title, a short line and a button on the left; the screen itself as a card
// sliding in on the right, running off the edge. Title lines are split on '\n'; **bold** works
// in the subtitle. `pressAt` (seconds) presses the button, e.g. just before the scene ends.
export function ChapterCard({ title, subtitle, button, shot, background, logo, footer, pressAt }: {
  title: string
  subtitle?: string
  button?: string
  shot: string // image under public/, shown as the card on the right
  background?: string // image under public/ for the blurred backdrop; defaults to `shot`
  logo?: string // small logo above the title
  footer?: string // small line under the button, e.g. the site
  pressAt?: number
}) {
  const { colors, font, shadow } = useBrand()
  const hot = useHotspotColors()
  const t = useTime()
  const lines = title.split('\n')

  const bgIn = easeOut(t, 0, 0.7)
  const card = useSpring(0.25, { damping: 18, mass: 1, stiffness: 90 })
  const rise = (at: number) => {
    const p = easeOut(t, at, 0.55)
    return { opacity: p, transform: `translateY(${28 * (1 - p)}px)` }
  }
  const textAt = 0.45
  const subAt = textAt + lines.length * 0.1 + 0.1
  const btnAt = subAt + 0.25
  const btn = useSpring(btnAt, { damping: 13, mass: 0.8, stiffness: 140 })
  const press = pressAt == null ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - pressAt) / 0.3)))
  const ripple = pressAt == null ? 0 : Math.min(1, Math.max(0, (t - pressAt) / 0.6))
  const glow = 0.5 + 0.5 * Math.sin(Math.max(0, t - btnAt - 0.6) * 3.2)

  return (
    <AbsoluteFill style={{ background: colors.bg, fontFamily: font, overflow: 'hidden' }}>
      {/* backdrop */}
      <Img src={staticFile(background ?? shot)} style={{
        position: 'absolute', inset: -40, width: 2000, height: 1160, objectFit: 'cover',
        filter: 'blur(16px) saturate(0.9)', opacity: bgIn, transform: `scale(${mix(1.12, 1.06, bgIn)})`,
      }} />
      <AbsoluteFill style={{
        opacity: bgIn,
        background: `linear-gradient(90deg, ${alpha(colors.card, 0.96)} 0%, ${alpha(colors.card, 0.9)} 42%, ${alpha(colors.card, 0.62)} 100%)`,
      }} />

      {/* the screen, as a card on the right */}
      <div style={{
        position: 'absolute', left: 1010, top: 210, width: 1180, borderRadius: 14, overflow: 'hidden',
        border: `1px solid ${colors.border}`, boxShadow: shadow, background: colors.card,
        opacity: Math.min(1, card * 1.4), transform: `translateX(${140 * (1 - card)}px) scale(${mix(0.96, 1, card)})`, transformOrigin: 'left center',
      }}>
        <Img src={staticFile(shot)} style={{ display: 'block', width: '100%' }} />
      </div>

      {/* title, subtitle, button */}
      <div style={{ position: 'absolute', left: 160, top: 0, bottom: 60, width: 780, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {logo && <Img src={staticFile(logo)} style={{ width: 190, marginBottom: 40, ...rise(0.3) }} />}
        <div style={{ fontSize: 82, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1.6, color: colors.foreground }}>
          {lines.map((l, i) => <div key={i} style={rise(textAt + i * 0.1)}>{l}</div>)}
        </div>
        {subtitle && (
          <div style={{ marginTop: 30, fontSize: 31, lineHeight: 1.5, color: colors.muted, maxWidth: 700, ...rise(subAt) }}>{richText(subtitle)}</div>
        )}
        {button && (
          <div style={{ marginTop: 52, alignSelf: 'flex-start', position: 'relative', opacity: Math.min(1, btn * 1.5), transform: `scale(${mix(0.85, 1, btn) * (1 - 0.06 * press)})`, transformOrigin: 'left center' }}>
            {ripple > 0 && ripple < 1 && (
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, border: `3px solid ${hot.bg}`, opacity: 1 - ripple, transform: `scale(${1 + 0.35 * ripple})` }} />
            )}
            <div style={{
              background: hot.bg, color: hot.text, fontSize: 30, fontWeight: 500, padding: '22px 44px', borderRadius: 12,
              boxShadow: `0 14px 34px ${alpha(hot.bg, 0.28 + 0.12 * glow)}, 0 3px 8px ${alpha(hot.bg, 0.25)}`,
            }}>{button}</div>
          </div>
        )}
        {footer && <div style={{ marginTop: 30, fontSize: 26, color: colors.muted, ...rise(btnAt + 0.2) }}>{footer}</div>}
      </div>
    </AbsoluteFill>
  )
}
