// Shared timing for the step scenes: each step's start, and caption spans (a step without a
// caption keeps the previous one on screen).
export interface Caption { step?: string, title: string, body?: string }

export function stepStarts(secs: number[]) {
  const starts: number[] = []
  secs.reduce((at, s) => (starts.push(at), at + s), 0)
  return starts
}

export function captionSpans(steps: Array<{ secs: number, caption?: Caption }>) {
  const starts = stepStarts(steps.map(s => s.secs))
  const spans: Array<{ caption: Caption, from: number, to: number }> = []
  steps.forEach((s, i) => {
    const end = starts[i] + s.secs
    if (s.caption)
      spans.push({ caption: s.caption, from: starts[i], to: end })
    else if (spans.length)
      spans[spans.length - 1].to = end
  })
  return spans
}

// Seconds a step scene needs: the sum of its steps.
export const stepsSeconds = (steps: Array<{ secs: number }>) => steps.reduce((a, s) => a + s.secs, 0)

// Index of the step playing at time t.
export function stepAt(starts: number[], t: number) {
  let i = 0
  while (i + 1 < starts.length && t >= starts[i + 1]) i++
  return i
}
