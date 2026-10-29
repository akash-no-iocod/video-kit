import { AbsoluteFill, Img, staticFile } from 'remotion'
import { useBrand } from '../brand'
import { Reveal } from '../components/Reveal'

// Closing card: the call to action, the logo, the site.
export function EndCard({ line, logo, logoWidth = 340 }: { line: string, logo: string, logoWidth?: number }) {
  const { colors, font, site } = useBrand()
  return (
    <AbsoluteFill style={{ background: colors.bg, alignItems: 'center', justifyContent: 'center', fontFamily: font, gap: 40 }}>
      <Reveal at={0.1} style={{ fontSize: 52, fontWeight: 500, color: colors.foreground }}>{line}</Reveal>
      <Reveal at={0.6} rise={10}>
        <Img src={staticFile(logo)} style={{ width: logoWidth }} />
      </Reveal>
      {site && <Reveal at={1.0} rise={10} style={{ fontSize: 30, color: colors.muted }}>{site}</Reveal>}
    </AbsoluteFill>
  )
}
