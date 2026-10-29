// Video clock. Every composition in the kit runs at this rate and size.
export const FPS = 30
export const WIDTH = 1920
export const HEIGHT = 1080

export const sec = (s: number) => Math.round(s * FPS)
