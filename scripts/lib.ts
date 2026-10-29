import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Line, Storyboard } from '../kit/storyboard'

export const ROOT = resolve(import.meta.dirname, '..')

export async function loadStoryboard(id: string | undefined): Promise<Storyboard> {
  if (!id) {
    console.error('Give a video id (a folder name under videos/).')
    process.exit(1)
  }
  const file = join(ROOT, 'videos', id, 'storyboard.tsx')
  if (!existsSync(file)) {
    console.error(`No storyboard at videos/${id}/storyboard.tsx`)
    process.exit(1)
  }
  return (await import(file)).default as Storyboard
}

export const allLines = (s: Storyboard): Line[] => s.scenes.flatMap(sc => sc.say ?? [])
export const audioDir = (id: string) => join(ROOT, 'public', 'videos', id, 'audio')
export const takesDir = (id: string) => join(ROOT, 'videos', id, 'audio-src')

// KEY=value lines from .env, without overriding the real environment.
export function loadEnv() {
  const file = join(ROOT, '.env')
  if (!existsSync(file))
    return
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m && process.env[m[1]] == null)
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

export function seconds(wav: string) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString())
}

// Mean loudness in dB; a silent or broken cut shows up as -91 dB or so.
export function meanVolume(wav: string) {
  const r = spawnSync('ffmpeg', ['-i', wav, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' })
  return Number(r.stderr.match(/mean_volume: (-?[\d.]+) dB/)?.[1] ?? Number.NaN)
}

export function flag(name: string) {
  return process.argv.includes(`--${name}`)
}

export function option(name: string) {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}
