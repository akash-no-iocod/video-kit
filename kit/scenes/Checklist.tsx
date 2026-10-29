import { AbsoluteFill } from 'remotion'
import { easeOut, useSpring, useTime } from '../anim'
import { useBrand } from '../brand'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'

export interface ChecklistItem {
  icon: string // Lucide name in components/icon-data.ts
  text: string
  note?: string // small accent note after the text
  key?: boolean // accent the icon: the item people most often miss
}

function Row({ item, at }: { item: ChecklistItem, at: number }) {
  const { colors, mode } = useBrand()
  const t = useTime()
  const check = useSpring(at + 0.45, { damping: 12, mass: 0.6, stiffness: 160 })
  const p = easeOut(t, at, 0.5)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '22px 28px', opacity: p, transform: `translateX(${-24 * (1 - p)}px)`, borderTop: `1px solid ${colors.border}` }}>
      <div style={{ width: 60, height: 60, borderRadius: 6, background: mode === 'light' ? 'rgba(31,30,28,0.05)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.key ? colors.accent : colors.foreground }}>
        <Icon name={item.icon} size={30} />
      </div>
      <div style={{ flex: 1, fontSize: 34, color: colors.foreground }}>
        {item.text}
        {item.note && <span style={{ marginLeft: 14, fontSize: 24, color: colors.accent }}>{item.note}</span>}
      </div>
      <div style={{ transform: `scale(${check})`, color: colors.positive }}><Icon name="circle-check" size={40} /></div>
    </div>
  )
}

// "Before you start": a titled card of requirements, each ticking off in turn.
export function Checklist({ eyebrow = 'Before you start', title, items }: { eyebrow?: string, title: string, items: ChecklistItem[] }) {
  const { colors, font } = useBrand()
  return (
    <AbsoluteFill style={{ background: colors.bg, fontFamily: font, alignItems: 'center', justifyContent: 'center', paddingBottom: 110 }}>
      <div style={{ width: 1100 }}>
        <Reveal at={0.1} style={{ fontSize: 22, fontWeight: 600, letterSpacing: 4, color: colors.accent, textTransform: 'uppercase' }}>{eyebrow}</Reveal>
        <Reveal at={0.2} style={{ fontSize: 60, fontWeight: 500, color: colors.foreground, margin: '12px 0 32px' }}>{title}</Reveal>
        <div style={{ background: colors.card, borderRadius: 6, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
          {items.map((item, i) => <Row key={item.text} item={item} at={0.6 + i * 0.45} />)}
        </div>
      </div>
    </AbsoluteFill>
  )
}
