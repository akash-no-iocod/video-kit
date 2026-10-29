import { AbsoluteFill, Easing, interpolate } from 'remotion'
import { easeInOut, easeOut, mix, useTime } from '../anim'
import { useBrand } from '../brand'

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const backOut = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) })

const SPIN = [-260, 220, -320] // starting turn of each mark arc, outermost first
const WIPE_AT = 1.0
const WIPE = 0.5
const DROP_AT = 2.05 // the bar falls into the dot

// Closing logo build-up (the Arcade outro): on a plain card the mark's arcs spin in and settle
// at the centre; the word wipes in behind a bar in the dot's colour while the logo slides over
// to stay centred; the bar drops into the dot and the TM fades in. Needs `brand.logoParts`.
// `line` shows under the logo once it has landed (e.g. the site).
export function LogoOutro({ width = 640, line }: { width?: number, line?: string }) {
  const { colors, font, logoParts: L } = useBrand()
  const t = useTime()
  if (!L)
    throw new Error('LogoOutro needs brand.logoParts')
  const [VW, VH] = L.viewBox
  const [mx, my] = L.markCenter
  const k = width / VW

  // 1. mark: each arc turns into place and grows; the mark grows a little as a whole.
  const markGrow = easeOut(t, 0.15, 0.9)
  // 2. wipe: the reveal edge runs from just past the mark to just past the last letter.
  const w = easeInOut(t, WIPE_AT, WIPE)
  const x0 = mx * 2 + 2
  const x1 = L.dot.x + L.dot.w / 2 + 0.5
  const edge = mix(x0, x1, w)
  const speed = Math.sin(Math.PI * w) // 0 at rest, 1 mid-wipe
  const shift = (VW / 2 - mx) * (1 - w) // centred on the mark before the wipe, on the logo after
  // 3. the bar holds, then drops into the dot.
  const drop = backOut(t, DROP_AT, 0.32)
  const bar = {
    x: mix(edge - 1.6, L.dot.x, drop),
    y: mix(0.5, L.dot.y, drop),
    w: mix(3.2, L.dot.w, drop),
    h: mix(VH - 0.5, L.dot.h, drop),
  }
  const barOn = easeOut(t, WIPE_AT - 0.05, 0.1)
  // 4. TM, then the line.
  const tm = easeOut(t, DROP_AT + 0.25, 0.3)
  const lineIn = easeOut(t, DROP_AT + 0.45, 0.5)

  return (
    <AbsoluteFill style={{ background: colors.card, alignItems: 'center', justifyContent: 'center', fontFamily: font }}>
      <svg width={width} height={VH * k} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: 'visible' }}>
        <defs>
          <clipPath id="logo-outro-wipe"><rect x={-10} y={-10} width={edge + 10} height={VH + 20} /></clipPath>
          <linearGradient id="logo-outro-trail" x1="0" x2="1">
            <stop offset="0" stopColor={L.dot.fill} stopOpacity={0} />
            <stop offset="1" stopColor={L.dot.fill} stopOpacity={0.55} />
          </linearGradient>
        </defs>
        <g transform={`translate(${shift} 0)`}>
          <g transform={`translate(${mx} ${my}) scale(${mix(0.55, 1, markGrow)}) translate(${-mx} ${-my})`} style={{ filter: speed > 0.05 ? `blur(${speed * 0.9}px)` : undefined }}>
            {L.mark.map((p, i) => {
              const q = easeOut(t, 0.15 + i * 0.07, 0.85)
              return (
                <path key={i} d={p.d} fill={p.fill} opacity={Math.min(1, q * 3)}
                  transform={`translate(${mx} ${my}) rotate(${SPIN[i % SPIN.length] * (1 - q)}) scale(${mix(0.25, 1, q)}) translate(${-mx} ${-my})`} />
              )
            })}
          </g>
          <g clipPath="url(#logo-outro-wipe)">
            {L.word.map((p, i) => <path key={i} d={p.d} fill={p.fill} />)}
          </g>
          {barOn > 0 && (
            <>
              {speed > 0.05 && drop === 0 && <rect x={edge - 22 * speed} y={0.5} width={22 * speed} height={VH - 0.5} fill="url(#logo-outro-trail)" />}
              <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={mix(0, L.dot.w / 2, drop)} fill={L.dot.fill} opacity={barOn} />
            </>
          )}
          {(L.tm ?? []).map((p, i) => <path key={i} d={p.d} fill={p.fill} opacity={tm} transform={`translate(0 ${-2 * (1 - tm)})`} />)}
        </g>
      </svg>
      {line && (
        <div style={{ position: 'absolute', top: 540 + VH * k / 2 + 48, fontSize: 30, color: colors.muted, opacity: lineIn, transform: `translateY(${14 * (1 - lineIn)}px)` }}>{line}</div>
      )}
    </AbsoluteFill>
  )
}
