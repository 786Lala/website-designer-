import type { FontOption } from '../types/designSystem'

export const FONT_OPTIONS: FontOption[] = [
  {
    family: 'Inter',
    category: 'Sans',
    fallback: 'system-ui, -apple-system, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Clean, razor-sharp UI neo-grotesque',
  },
  {
    family: 'Plus Jakarta Sans',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Contemporary geometric SaaS sans',
  },
  {
    family: 'DM Sans',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Low-contrast geometric body & UI face',
  },
  {
    family: 'Space Grotesk',
    category: 'Display',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700],
    description: 'Technical proportional grotesque with character',
  },
  {
    family: 'Bricolage Grotesque',
    category: 'Display',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Expressive craft grotesque with warmth',
  },
  {
    family: 'Syne',
    category: 'Display',
    fallback: 'system-ui, sans-serif',
    weights: [500, 600, 700, 800],
    description: 'Wide avant-garde art-direction display',
  },
  {
    family: 'Outfit',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Modern crisp geometric sans-serif',
  },
  {
    family: 'Manrope',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Open-source modern semi-geometric sans',
  },
  {
    family: 'Sora',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Precision fintech & developer UI sans',
  },
  {
    family: 'Archivo',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'High-impact grotesque built for posters & grids',
  },
  {
    family: 'IBM Plex Sans',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700],
    description: 'Engineered corporate clarity and legibility',
  },
  {
    family: 'Work Sans',
    category: 'Sans',
    fallback: 'system-ui, sans-serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Balanced grotesque optimized for screens',
  },
  {
    family: 'Playfair Display',
    category: 'Serif',
    fallback: 'Georgia, Cambria, serif',
    weights: [400, 500, 600, 700, 800],
    description: 'High-contrast luxury editorial serif',
  },
  {
    family: 'Fraunces',
    category: 'Serif',
    fallback: 'Georgia, serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Warm soft-serif with expressive optical curves',
  },
  {
    family: 'Newsreader',
    category: 'Serif',
    fallback: 'Georgia, serif',
    weights: [400, 500, 600, 700],
    description: 'Editorial reading serif built for long-form',
  },
  {
    family: 'Source Serif 4',
    category: 'Serif',
    fallback: 'Georgia, serif',
    weights: [400, 500, 600, 700, 800],
    description: 'Authoritative publication & essay serif',
  },
  {
    family: 'Lora',
    category: 'Serif',
    fallback: 'Georgia, serif',
    weights: [400, 500, 600, 700],
    description: 'Contemporary calligraphic editorial serif',
  },
  {
    family: 'Instrument Serif',
    category: 'Serif',
    fallback: 'Georgia, serif',
    weights: [400],
    description: 'Condensed sculptural display serif (Regular 400)',
  },
  {
    family: 'JetBrains Mono',
    category: 'Mono',
    fallback: 'ui-monospace, SFMono-Regular, monospace',
    weights: [400, 500, 600, 700, 800],
    description: 'Crisp developer monospace with tall x-height',
  },
  {
    family: 'IBM Plex Mono',
    category: 'Mono',
    fallback: 'ui-monospace, SFMono-Regular, monospace',
    weights: [400, 500, 600, 700],
    description: 'Swiss technical monospace for data & specs',
  },
]

export function getFontOption(family: string): FontOption {
  return (
    FONT_OPTIONS.find((f) => f.family === family) ?? {
      family,
      category: 'Sans',
      fallback: 'system-ui, sans-serif',
      weights: [400, 500, 600, 700],
      description: 'Custom Google Font',
    }
  )
}
