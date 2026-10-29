import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useState } from 'react'
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion'

// A product's look: colours, font and logos. Kit components read it through useBrand(), so the
// same scenes render in any project's style.
export interface Brand {
  id: string
  name: string
  colors: {
    bg: string
    card: string
    border: string
    foreground: string
    muted: string
    accent: string // highlights, step labels, progress
    positive: string // checks, "done" states
    // Optional: hotspot (hotspots, labels, highlights, card buttons; defaults to accent), hotspotText
    [extra: string]: string
  }
  font: string // CSS font-family, fallbacks included
  fontFiles: Array<{ src: string, weight: number }> // the first family's files, paths under public/
  mode: 'light' | 'dark'
  shadow: string // box-shadow for floating windows and devices
  logos: Record<string, string> // name -> path under public/
  logoParts?: LogoParts // the logo split up, for <LogoOutro>'s build-up animation
  site?: string
  voice?: Voice
}

// A logo in pieces (SVG paths in one viewBox) so <LogoOutro> can build it up: the mark's arcs
// spin in around `markCenter`, the word wipes in behind a bar, the bar drops into `dot`, then
// `tm` fades in. List `mark` outermost first.
export interface LogoParts {
  viewBox: [number, number]
  markCenter: [number, number]
  mark: Array<{ d: string, fill: string }>
  word: Array<{ d: string, fill: string }>
  dot: { x: number, y: number, w: number, h: number, fill: string }
  tm?: Array<{ d: string, fill: string }>
}

// The narrator, for scripts/tts.ts. `style` is a short delivery note (tone, pace), never read aloud.
export interface Voice {
  name: string // Gemini prebuilt voice, e.g. Kore, Charon, Sulafat
  style: string
  model?: string
}

const BrandContext = createContext<Brand | null>(null)

export function useBrand(): Brand {
  const brand = useContext(BrandContext)
  if (!brand)
    throw new Error('useBrand() needs a <BrandProvider> above it')
  return brand
}

// Provides the brand and holds rendering until its font files have loaded.
export function BrandProvider({ brand, children }: { brand: Brand, children: ReactNode }) {
  const [handle] = useState(() => delayRender(`Loading ${brand.name} fonts`))
  useEffect(() => {
    const family = brand.font.split(',')[0].trim()
    Promise.all(brand.fontFiles.map(f => new FontFace(family, `url(${staticFile(f.src)})`, { weight: String(f.weight) })
      .load()
      .then(face => document.fonts.add(face))))
      .then(() => continueRender(handle))
      .catch(err => cancelRender(err))
  }, [brand, handle])
  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>
}
