// Types for videos/<id>/capture.ts: what `npm run capture` opens, clicks and screenshots.

export type Step =
  | { goto: string } // path (joined to baseUrl) or full URL
  | { wait: string } // selector, or text=... / role=... (Playwright locators)
  | { click: string }
  | { fill: [selector: string, value: string] }
  | { press: string } // keyboard key, e.g. 'Escape'
  | { pause: number } // ms, for animations to settle
  | { resize: [width: number, height: number] } // CSS px; e.g. [390, 760] for a phone-sized view
  | { shot: string, targets?: Record<string, string> } // screenshot name; target name -> selector

export interface Capture {
  baseUrl: string
  viewport?: { width: number, height: number } // CSS px; default 1264 x 629
  scale?: number // device pixel ratio; default 2 (sharp when zoomed in the video)
  login?: boolean // use the saved login for this host (npm run capture -- <id> --login once)
  // Privacy: replace text matches on screen, and blur whole elements, before every shot.
  replace?: Array<{ find: string, flags?: string, with: string }> // regex source
  blur?: string[] // selectors
  hide?: string[] // selectors removed from view (chat widgets, cookie banners...)
  colorScheme?: 'light' | 'dark'
  steps: Step[]
}

export const defineCapture = (c: Capture) => c

// What a shot's .json holds (next to its .png under public/videos/<id>/screens/).
export interface Shot {
  image: string // path under public/
  width: number // image px
  height: number
  targets: Record<string, [x: number, y: number, w: number, h: number]> // image px
}

// JSON imports widen tuples to number[]; this restores the Shot type.
export const asShot = (json: unknown) => json as Shot
