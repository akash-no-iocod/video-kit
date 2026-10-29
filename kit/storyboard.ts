import type { ReactNode } from 'react'
import type { Brand, Voice } from './brand'

// One voiceover line. The audio lives at public/videos/<video id>/audio/<id>.wav; `text` is what
// it says (the TTS script and the source of truth for regenerating it).
export interface Line {
  id: string
  at: number // seconds into the scene
  text: string
}

export interface Scene {
  id: string
  // The scene's own animation length. The scene grows past it when its voiceover runs longer.
  minSecs: number
  el: ReactNode
  chapter?: string // label in the progress bar; scenes without one hide it
  say?: Line[]
}

export interface Storyboard {
  id: string // folder name under videos/ and public/videos/
  title: string
  brand: Brand
  scenes: Scene[]
  transitionFrames?: number // crossfade between scenes
  tailSecs?: number // breathing room after a scene's last line
  voice?: Voice // overrides the brand's narrator
}

export const defineVideo = (s: Storyboard) => s

// Path helpers for a video's and a brand's files under public/.
export const videoAsset = (videoId: string) => (p: string) => `videos/${videoId}/${p}`
export const audioPath = (videoId: string, lineId: string) => `videos/${videoId}/audio/${lineId}.wav`
