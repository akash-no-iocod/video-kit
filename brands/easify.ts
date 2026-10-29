import type { Brand } from '../kit/brand'
import { easifyLogoParts, easifyLogoPartsDark } from './easify-logo'

const font = 'Poppins, ui-sans-serif, system-ui, sans-serif'
// TODO: set to the AI Studio voice used for the first Easify videos, so new lines match them.
const voice = {
  name: 'Sulafat',
  style: 'Warm, clear and confident product walkthrough. Calm, even pace, friendly but not salesy.',
}

const fontFiles = [
  { src: 'brands/easify/fonts/Poppins-Regular.woff', weight: 400 },
  { src: 'brands/easify/fonts/Poppins-Medium.woff', weight: 500 },
  { src: 'brands/easify/fonts/Poppins-SemiBold.woff', weight: 600 },
]

// Easify app tokens, light theme: the app's beige page background and white cards.
export const easifyLight: Brand = {
  id: 'easify-light',
  name: 'Easify',
  mode: 'light',
  colors: {
    bg: '#F8F3F0',
    card: '#FFFFFF',
    border: '#E5DFD9',
    foreground: '#1F1E1C',
    muted: '#6B6966',
    accent: '#C27C0E', // the logo's amber, darkened to read on beige
    positive: '#16A34A',
    yellow: '#C27C0E',
    blue: '#194B89',
    green: '#16A34A',
    red: '#D11E28',
    hotspot: '#194B89', // Easify blue: hotspots, labels, step highlights and card buttons
    hotspotText: '#FFFFFF',
  },
  shadow: '0 0 0 1px rgba(31,30,28,0.08), 0 30px 60px rgba(31,30,28,0.16), 0 8px 20px rgba(31,30,28,0.10)',
  font,
  fontFiles,
  logos: {
    wordmark: 'brands/easify/logos/easify-logo.svg',
    connect: 'brands/easify/logos/easify-connect.svg',
    connectIcon: 'brands/easify/logos/easify-connect-icon.svg',
  },
  logoParts: easifyLogoParts,
  site: 'easify.app',
  voice,
}

// Easify app tokens, dark theme.
export const easifyDark: Brand = {
  id: 'easify-dark',
  name: 'Easify',
  mode: 'dark',
  colors: {
    bg: '#1B1C1B',
    card: '#262525',
    border: '#3A3939',
    foreground: '#F8F3F0',
    muted: '#A1A1AA',
    accent: '#E8AE24',
    positive: '#86EFAC',
    yellow: '#E8AE24',
    blue: '#194B89',
    green: '#86EFAC',
    red: '#F87171',
    hotspot: '#194B89',
    hotspotText: '#FFFFFF',
  },
  shadow: '0 0 0 1px #3A3939, 0 40px 80px rgba(0,0,0,0.5)',
  font,
  fontFiles,
  logos: {
    wordmark: 'brands/easify/logos/easify-logo-dark.svg',
    connect: 'brands/easify/logos/easify-connect-dark.svg',
    connectIcon: 'brands/easify/logos/easify-connect-icon.svg',
  },
  logoParts: easifyLogoPartsDark,
  site: 'easify.app',
  voice,
}

// The Easify Connect phone app is always dark, whatever the video's theme: phone screens use these.
export const phoneApp = easifyDark.colors
