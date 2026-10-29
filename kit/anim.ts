import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { FPS } from './time'

// Seconds since the start of the current scene.
export function useTime() {
  return useCurrentFrame() / FPS
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

// 0 -> 1 between `start` and `start + dur` seconds.
export const easeOut = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
export const easeInOut = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
export const linear = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + dur], [0, 1], clamp)

// A soft physical settle (slight overshoot) starting at `start` seconds.
export function useSpring(start: number, config = { damping: 16, mass: 0.9, stiffness: 120 }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - Math.round(start * FPS), fps, config })
}

export const mix = (a: number, b: number, p: number) => a + (b - a) * p

// Piecewise path through keyframes [time, value] with ease-in-out between each pair.
export function path(t: number, keys: Array<[number, number]>) {
  if (t <= keys[0][0])
    return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i]
    const [t0, v0] = keys[i - 1]
    if (t <= t1)
      return mix(v0, v1, easeInOut(t, t0, t1 - t0))
  }
  return keys[keys.length - 1][1]
}
