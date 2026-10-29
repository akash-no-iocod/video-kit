import type { CSSProperties, ReactNode } from 'react'
import { Easing, interpolate, useCurrentFrame } from 'remotion'
import { sec } from '../time'

// The one entrance used everywhere: fade in while rising a few pixels, ease-out cubic.
export function Reveal({ at = 0, duration = 0.6, rise = 14, children, style }: {
  at?: number
  duration?: number
  rise?: number
  children: ReactNode
  style?: CSSProperties
}) {
  const frame = useCurrentFrame()
  const p = interpolate(frame, [sec(at), sec(at + duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  })
  return (
    <div style={{ opacity: p, transform: `translateY(${rise * (1 - p)}px)`, ...style }}>
      {children}
    </div>
  )
}
