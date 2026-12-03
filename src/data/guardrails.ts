import type { GuardrailOption } from '../types/designSystem'

export const GUARDRAIL_OPTIONS: GuardrailOption[] = [
  {
    id: 'no-generic-gradients',
    label: 'No generic gradients',
    category: 'color',
    doRule: 'Use flat, intentional solid fills from the palette tokens for backgrounds, cards, and buttons.',
    dontRule: 'NEVER introduce decorative purple/blue mesh gradients, rainbow accents, or unrequested linear-gradient buttons.',
  },
  {
    id: 'high-contrast-minimalism',
    label: 'High-contrast minimalism',
    category: 'color',
    doRule: 'Prioritize generous negative space, crisp typographic hierarchy, and strong foreground-to-background contrast.',
    dontRule: 'NEVER clutter cards with unnecessary dividers, heavy ornamental icons, or noisy decorative backgrounds.',
  },
  {
    id: 'strict-8px-grid',
    label: 'Strict 8px spacing grid',
    category: 'layout',
    doRule: 'Snap all margins, paddings, and layout gaps to multiples of 8px (8, 16, 24, 32, 48, 64px; 4px only for micro-controls).',
    dontRule: 'NEVER use arbitrary off-grid spacing values like 13px, 18px, or 22px in layouts.',
  },
  {
    id: 'no-default-tailwind-blue',
    label: 'No default Tailwind blue',
    category: 'color',
    doRule: 'Bind every interactive highlight, link, focus ring, and CTA exclusively to `--color-primary` and `--color-secondary`.',
    dontRule: 'NEVER fall back to default `blue-500`, `indigo-600`, or browser default link blue (`#0000EE`).',
  },
  {
    id: 'semantic-css-variables',
    label: 'Semantic CSS variables only',
    category: 'color',
    doRule: 'Reference semantic CSS custom properties (`var(--color-surface)`, `var(--color-border)`) across all components.',
    dontRule: 'NEVER hardcode raw hex codes or ad-hoc Tailwind gray shades (`gray-200`, `slate-800`) directly in JSX.',
  },
  {
    id: 'preserve-font-hierarchy',
    label: 'Strict font pairing roles',
    category: 'typography',
    doRule: 'Apply the Heading font strictly to display headings (H1–H3) and the Body font to paragraphs, UI controls, and metadata.',
    dontRule: 'NEVER mix system default fonts or introduce a third unapproved font family.',
  },
  {
    id: 'wcag-aa-contrast',
    label: 'Enforce WCAG AA contrast',
    category: 'color',
    doRule: 'Maintain at least 4.5:1 contrast for body copy and 3:1 for large headings, badges, and interactive borders.',
    dontRule: 'NEVER place muted text on low-contrast tinted surfaces or use opacity below 0.7 for readable labels.',
  },
  {
    id: 'consistent-elevation',
    label: 'Single elevation language',
    category: 'components',
    doRule: 'Use the single defined shadow and border system consistently across cards, modals, dropdowns, and buttons.',
    dontRule: 'NEVER mix soft blurred drop shadows with hard offset shadows or invent arbitrary `shadow-2xl` glows.',
  },
]
