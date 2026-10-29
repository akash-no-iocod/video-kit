import type { Brand } from '../kit/brand'

// Neutral demo brand: shows the kit is not tied to Easify. System font, nothing to load.
export const acme: Brand = {
  id: 'acme',
  name: 'Acme',
  mode: 'light',
  colors: {
    bg: '#F5F5F7',
    card: '#FFFFFF',
    border: '#E4E4E7',
    foreground: '#111827',
    muted: '#6B7280',
    accent: '#4F46E5',
    positive: '#16A34A',
  },
  shadow: '0 0 0 1px rgba(17,24,39,0.08), 0 30px 60px rgba(17,24,39,0.14), 0 8px 20px rgba(17,24,39,0.08)',
  font: 'system-ui, -apple-system, Segoe UI, sans-serif',
  fontFiles: [],
  logos: { wordmark: 'brands/acme/logo.svg' },
  site: 'acme.example',
  voice: { name: 'Achird', style: 'Friendly, clear product walkthrough at an easy pace.' },
}
