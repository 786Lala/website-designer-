import { getApprovedEmojis } from '../data/emojis'
import { getFontOption } from '../data/fonts'
import { GUARDRAIL_OPTIONS } from '../data/guardrails'
import { PRESETS } from '../data/presets'
import type { CssEmojiMotion, DesignSystemState } from '../types/designSystem'
import { evaluateContrast, getOptimalForeground, hexToRgba } from './color'
import { buildGoogleFontsUrl, getFontCssStack } from './fonts'
import {
  getBorderWidthPx,
  getComputedRadii,
  getDensityMetrics,
  getShadowCss,
  getTrackingEm,
  getTrackingTailwind,
} from './tokens'

function describeRadius(px: number): string {
  if (px === 0) return 'razor-sharp 0px geometry with unapologetic rectilinear edges'
  if (px <= 6) return `crisp, technical corners (${px}px radius) emphasizing structural order`
  if (px <= 12) return `modern balanced curvature (${px}px radius) that feels refined and approachable`
  if (px <= 18) return `generous soft corners (${px}px radius) creating warm, tactile surfaces`
  return `expressive pill-forward geometry (${px}px card radius, full-pill interactive controls)`
}

function describeShadow(style: DesignSystemState['shape']['shadowStyle']): string {
  switch (style) {
    case 'flat':
      return 'strictly flat depth relying on surface contrast and hairline separation rather than drop shadows'
    case 'soft':
      return 'subtle, softly diffused elevation that lifts interactive surfaces without visual clutter'
    case 'hard':
      return 'graphic, zero-blur hard offset shadows that give every component tactile print-like weight'
  }
}

function describeTypography(state: DesignSystemState): string {
  const heading = getFontOption(state.typography.headingFont)
  const body = getFontOption(state.typography.bodyFont)

  if (heading.family === body.family) {
    return `a unified ${heading.category.toLowerCase()} voice anchored by **${heading.family}** (weight ${state.typography.headingWeight} headings, ${state.typography.letterSpacing} tracking)`
  }
  return `a two-font hierarchy pairing **${heading.family}** (${heading.category}) for display headings with **${body.family}** (${body.category}) for body copy and controls`
}

function getButtonSpec(state: DesignSystemState): {
  primaryTw: string
  secondaryTw: string
  cssRule: string
} {
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const radiusTw =
    radii.btn === 9999
      ? 'rounded-full'
      : radii.btn === 0
        ? 'rounded-none'
        : `rounded-[${radii.btn}px]`
  const borderTw =
    state.shape.borderWidth === 'bold'
      ? 'border-2'
      : state.shape.borderWidth === 'subtle'
        ? 'border'
        : 'border-0'

  switch (state.components.style) {
    case 'solid':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:brightness-110 transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)] ${borderTw} border-[var(--color-border)] hover:opacity-90 transition-colors`,
        cssRule: `background: var(--color-primary); color: var(--color-primary-foreground); padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'outline':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-primary)] border-[1.5px] border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)] transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-text-primary)] border-[1.5px] border-[var(--color-border)] hover:border-[var(--color-text-primary)] transition-colors`,
        cssRule: `background: transparent; color: var(--color-primary); border: 1.5px solid var(--color-primary); padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'ghost':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-primary-soft)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)] transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-secondary)] transition-colors`,
        cssRule: `background: var(--color-primary-soft); color: var(--color-primary); border: 1px solid transparent; padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'hard-shadow':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-2 border-[var(--color-hard-border)] shadow-[4px_4px_0px_0px_var(--color-hard-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-transform`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-semibold bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)] border-2 border-[var(--color-hard-border)] shadow-[4px_4px_0px_0px_var(--color-hard-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform`,
        cssRule: `background: var(--color-primary); color: var(--color-primary-foreground); border: 2px solid var(--color-hard-border); box-shadow: 4px 4px 0px 0px var(--color-hard-shadow); border-radius: var(--radius-button);`,
      }
  }
}

function getInputSpec(state: DesignSystemState): string {
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const radiusTw = radii.input === 0 ? 'rounded-none' : `rounded-[${radii.input}px]`

  switch (state.components.style) {
    case 'solid':
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-ring)]`
    case 'outline':
      return `w-full ${density.twInput} ${radiusTw} bg-transparent text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border-[1.5px] border-[var(--color-border)] focus:outline-none focus:border-[var(--color-primary)]`
    case 'ghost':
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-secondary)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border border-transparent focus:bg-[var(--color-bg)] focus:border-[var(--color-primary)] focus:outline-none`
    case 'hard-shadow':
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border-2 border-[var(--color-hard-border)] shadow-[3px_3px_0px_0px_var(--color-hard-shadow)] focus:outline-none focus:border-[var(--color-primary)] focus:shadow-[4px_4px_0px_0px_var(--color-primary)]`
  }
}

function getCssEmojiKeyframeBlock(motion: CssEmojiMotion): string {
  switch (motion) {
    case 'wiggle':
      return `@keyframes emoji-wiggle {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-11deg); }
  45% { transform: rotate(12deg); }
  70% { transform: rotate(-6deg); }
}`
    case 'float':
      return `@keyframes emoji-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}`
    case 'pop':
      return `@keyframes emoji-pop {
  0%, 100% { transform: scale(1); }
  40% { transform: scale(1.2); }
  70% { transform: scale(0.95); }
}`
    case 'pulse':
      return `@keyframes emoji-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}`
  }
}

function buildEmojiSection(state: DesignSystemState): string {
  const { emojis } = state
  if (!emojis.enabled) {
    return `## 5. Animated Emojis & Motion

> **EMOJI POLICY: DISABLED.**
> Do not use emojis in UI copy or components. Use crisp SVG icons (Lucide / Heroicons) exclusively across headings, buttons, badges, cards, and empty states.`
  }

  const approved = getApprovedEmojis(emojis.approvedIds)
  const triggerLabel =
    emojis.trigger === 'hover'
      ? 'On Hover (recommended — static at rest, animates on pointer hover)'
      : emojis.trigger === 'loop'
        ? 'Subtle Loop (continuous gentle motion on accent surfaces only)'
        : 'Static (no animation — crisp still frame only)'
  const sizeLabel =
    emojis.sizeScale === 'inline'
      ? 'Inline (`16px–20px` / `1.25em` next to headings, badges, and buttons)'
      : 'Accent (`28px–36px` in feature cards and empty states; `18px` inline)'
  const defaultPx = emojis.sizeScale === 'accent' ? 32 : 18

  const approvedTable =
    approved.length > 0
      ? `| Emoji | Name | Unicode Hex | Noto CDN Path | Recommended Placement |
| :--- | :--- | :--- | :--- | :--- |
${approved
  .map(
    (e) =>
      `| ${e.char} | ${e.name} | \`${e.codepoint}\` | \`${e.unicode}\` | ${e.usageHint} |`,
  )
  .join('\n')}`
      : '_No brand emojis selected yet — select approved emojis in DESIGN.md Studio before using emojis in UI._'

  const snippet =
    emojis.style === 'noto'
      ? `### Implementation Snippet (\`<AnimatedEmoji />\` — Google Noto Animated CDN)

\`\`\`tsx
import { useState } from 'react';

interface AnimatedEmojiProps {
  unicode: string; // e.g. "${approved[0]?.unicode ?? '2728'}"
  fallback: string; // e.g. "${approved[0]?.char ?? '✨'}"
  label: string;
  size?: number; // ${defaultPx}px (${emojis.sizeScale})
  active?: boolean;
}

export function AnimatedEmoji({
  unicode,
  fallback,
  label,
  size = ${defaultPx},
  active = false,
}: AnimatedEmojiProps) {
  const [hovered, setHovered] = useState(false);
  const [failed, setFailed] = useState(false);
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animate =
    ${emojis.respectReducedMotion ? '!prefersReduced && ' : ''}${
      emojis.trigger === 'static'
        ? 'false'
        : emojis.trigger === 'loop'
          ? 'true'
          : '(hovered || active)'
    };

  return (
    <span
      role="img"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.84) }}
      className="inline-flex items-center justify-center shrink-0 align-middle leading-none"
    >
      {animate && !failed ? (
        <img
          src={\`https://fonts.gstatic.com/s/e/notoemoji/latest/\${unicode}/512.webp\`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain pointer-events-none"
        />
      ) : (
        <span aria-hidden="true">{fallback}</span>
      )}
    </span>
  );
}
\`\`\``
      : `### Implementation Snippet (\`<AnimatedEmoji />\` — CSS Micro-Motion: \`${emojis.cssMotion}\`)

\`\`\`css
${getCssEmojiKeyframeBlock(emojis.cssMotion)}

.animated-emoji {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${defaultPx}px;
  height: ${defaultPx}px;
  font-size: ${Math.round(defaultPx * 0.84)}px;
  line-height: 1;
  transform-origin: center;
  ${
    emojis.trigger === 'loop'
      ? `animation: emoji-${emojis.cssMotion} 1200ms var(--ease-out) infinite;`
      : '/* Static at rest */'
  }
}
${
  emojis.trigger === 'hover'
    ? `
@media (hover: hover) and (pointer: fine) {
  .animated-emoji:hover,
  .group:hover .animated-emoji {
    animation: emoji-${emojis.cssMotion} 900ms var(--ease-out) infinite;
  }
}`
    : ''
}
${
  emojis.respectReducedMotion
    ? `
@media (prefers-reduced-motion: reduce) {
  .animated-emoji {
    animation: none !important;
    transform: none !important;
  }
}`
    : ''
}
\`\`\`

\`\`\`html
<span class="animated-emoji" role="img" aria-label="${approved[0]?.name ?? 'Sparkles'}">${approved[0]?.char ?? '✨'}</span>
\`\`\``

  return `## 5. Animated Emojis & Motion

- **Engine**: ${emojis.style === 'noto' ? 'Google Noto Animated (Official WebP CDN with static fallback)' : `CSS Micro-Motion (\`${emojis.cssMotion}\` keyframe)`}
- **Animation Trigger**: ${triggerLabel}
- **Size Scale**: ${sizeLabel}
- **Reduced Motion**: ${emojis.respectReducedMotion ? 'Enforced (`@media (prefers-reduced-motion: reduce)` pauses all emoji motion)' : 'Optional (ensure static fallback remains legible)'}

### Approved Brand Emoji Set

${approvedTable}

${snippet}

### Placement Guardrails
- **Max 1 animated emoji per section or card** — never stack multiple animated emojis side by side.
- Use inline at \`1.25em\` (\`16px–20px\`) next to hero badges, greetings, or primary CTAs; reserve \`28px–36px\` accent scale for feature cards and empty states only.
- Only use emojis from the **Approved Brand Emoji Set** table above — never introduce random unapproved emojis.
- Never place animated emojis inside body paragraphs, data tables, navigation links, or destructive error alerts.
- Always respect \`prefers-reduced-motion: reduce\` by falling back to a crisp static frame.`
}

export function generateDesignMd(state: DesignSystemState): string {
  const preset = PRESETS.find((p) => p.id === state.presetId)
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const contrast = evaluateContrast(state.colors)
  const googleFontsUrl = buildGoogleFontsUrl([
    state.typography.headingFont,
    state.typography.bodyFont,
  ])
  const headingStack = getFontCssStack(state.typography.headingFont)
  const bodyStack = getFontCssStack(state.typography.bodyFont)
  const borderWidthPx = getBorderWidthPx(state.shape.borderWidth)
  const trackingEm = getTrackingEm(state.typography.letterSpacing)
  const shadowCss = getShadowCss(state.shape.shadowStyle, state.mode, state.colors.border)
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const btnSpec = getButtonSpec(state)
  const inputTw = getInputSpec(state)

  const activeGuardrails = GUARDRAIL_OPTIONS.filter((g) => state.guardrails.includes(g.id))
  const vibeTagList = [
    ...activeGuardrails.map((g) => g.label),
    ...state.customGuardrails,
  ]

  const modeSummary =
    state.mode === 'dark'
      ? 'a dark-first interface system calibrated for low-glare clarity and focused contrast'
      : 'a light-first interface system grounded in crisp tonal separation and clean legibility'

  const philosophyOrigin = preset
    ? `Derived from the **${preset.name}** aesthetic (${preset.tagline.toLowerCase()})`
    : `Built as a bespoke **${state.systemName}** system`

  const cardRadiusTw = radii.card === 0 ? 'rounded-none' : `rounded-[${radii.card}px]`
  const cardBorderTw =
    state.shape.borderWidth === 'none'
      ? 'border-0'
      : state.shape.borderWidth === 'bold'
        ? 'border-2 border-[var(--color-border)]'
        : 'border border-[var(--color-border)]'

  const cardShadowTw =
    state.shape.shadowStyle === 'flat'
      ? 'shadow-none'
      : state.shape.shadowStyle === 'soft'
        ? 'shadow-[var(--shadow-card)]'
        : 'shadow-[4px_4px_0px_0px_var(--color-hard-shadow)]'

  const doLines: string[] = []
  const dontLines: string[] = []

  for (const g of activeGuardrails) {
    doLines.push(`- **DO**: ${g.doRule}`)
    dontLines.push(`- **DON'T**: ${g.dontRule}`)
  }

  for (const custom of state.customGuardrails) {
    doLines.push(`- **DO (Custom Rule)**: Strictly enforce — ${custom}`)
  }

  // Structural invariants derived from shape & elevation choices
  if (state.shape.borderRadius === 0) {
    dontLines.push(
      `- **DON'T**: Never apply rounded corners (\`rounded-md\`, \`rounded-lg\`, \`rounded-full\`) — this system requires strict \`0px\` sharp corners.`,
    )
  } else {
    doLines.push(
      `- **DO**: Keep corner radii locked to \`${radii.card}px\` for cards, \`${radii.btn === 9999 ? '9999px (full pill)' : `${radii.btn}px`}\` for buttons, and \`${radii.input}px\` for inputs.`,
    )
  }

  if (state.shape.shadowStyle === 'flat') {
    dontLines.push(
      `- **DON'T**: Never add blurred drop shadows (\`shadow-md\`, \`shadow-lg\`) to cards or panels — use surface contrast and \`${borderWidthPx}\` borders only.`,
    )
  } else if (state.shape.shadowStyle === 'hard') {
    dontLines.push(
      `- **DON'T**: Never use blurred soft shadows — every elevated element must use zero-blur hard offset shadows (\`4px 4px 0px 0px\`).`,
    )
  }

  if (!state.emojis.enabled) {
    dontLines.push(
      `- **DON'T**: Do not use emojis in UI copy or components — use SVG icons exclusively.`,
    )
  } else {
    doLines.push(
      `- **DO**: Limit animated emojis to max 1 per section, draw exclusively from the Approved Brand Emoji Set, and honor \`prefers-reduced-motion: reduce\`.`,
    )
  }

  if (doLines.length === 0) {
    doLines.push(
      '- **DO**: Consume every color, radius, font, and spacing value exclusively through the tokens defined in this file.',
    )
  }
  if (dontLines.length === 0) {
    dontLines.push(
      '- **DON\'T**: Never substitute default browser or Tailwind placeholder colors, fonts, or radii.',
    )
  }

  return `# DESIGN.md — ${state.systemName}

> **SYSTEM DIRECTIVE FOR AI CODING AGENTS:**
> Strictly adhere to every color token, font family, radius, shadow, and spacing specification defined in this document for all UI generation and edits.
> NEVER fall back to generic Tailwind defaults (e.g., \`blue-500\`, \`gray-100\`, \`rounded-lg\`, unapproved gradients, or system fallback fonts) when building components for this codebase.

---

## 1. Design Philosophy

${philosophyOrigin}, this design system establishes ${modeSummary}. Visually, it pairs ${describeTypography(state)} with ${describeRadius(state.shape.borderRadius)} and ${describeShadow(state.shape.shadowStyle)}. Interactive controls follow a **${state.components.style}** style language with **${state.components.density}** padding density.${
    vibeTagList.length > 0
      ? `\n\n**Core Aesthetic Guardrails:** ${vibeTagList.map((t) => `\`${t}\``).join(' · ')}`
      : ''
  }

---

## 2. Color Palette

> Measured primary contrast: **${contrast.primaryRatio.toFixed(2)}:1** (${contrast.level === 'LOW' ? 'WARNING: Below WCAG AA — adjust contrast before production' : `WCAG ${contrast.level} Compliant`}) · Surface mode: **${state.mode === 'dark' ? 'Dark' : 'Light'}**

| Token Name | Hex Code | CSS Variable | Usage Rules |
| :--- | :--- | :--- | :--- |
| Background | \`${state.colors.background}\` | \`--color-bg\` | Root viewport canvas, page backdrop, recessed input backgrounds. |
| Surface / Card | \`${state.colors.surface}\` | \`--color-surface\` | Elevated cards, navbars, panels, modals, and form containers. |
| Primary Accent | \`${state.colors.primary}\` | \`--color-primary\` | Primary CTAs, active toggles, focus rings, key highlights, brand mark. |
| Primary Foreground | \`${primaryFg}\` | \`--color-primary-foreground\` | High-contrast label and icon color placed on top of \`--color-primary\`. |
| Secondary | \`${state.colors.secondary}\` | \`--color-secondary\` | Secondary buttons, pill badges, subtle tags, hover fills, muted chips. |
| Secondary Foreground | \`${secondaryFg}\` | \`--color-secondary-foreground\` | Text and icon color placed inside \`--color-secondary\` surfaces. |
| Text Primary | \`${state.colors.textPrimary}\` | \`--color-text-primary\` | Primary headings (H1–H3), primary copy, active nav links, form values. |
| Text Muted | \`${state.colors.textMuted}\` | \`--color-text-muted\` | Subtitles, metadata, timestamps, placeholders, inactive nav links. |
| Border | \`${state.colors.border}\` | \`--color-border\` | Structural \`${borderWidthPx}\` card outlines, dividers, and input borders. |

---

## 3. Typography

- **Heading Font**: \`${state.typography.headingFont}\` (\`${headingStack}\`)
- **Body Font**: \`${state.typography.bodyFont}\` (\`${bodyStack}\`)
- **Heading Weight**: \`${state.typography.headingWeight}\`
- **Heading Letter-Spacing**: \`${getTrackingTailwind(state.typography.letterSpacing)}\`
- **Base Scale**: \`${state.typography.baseScale}px\` (\`${(state.typography.baseScale / 16).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}rem\`)

### Google Fonts Import

\`\`\`html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${googleFontsUrl}" rel="stylesheet" />
\`\`\`

\`\`\`css
@import url('${googleFontsUrl}');
\`\`\`

### Hierarchy Rules
- **H1 (Hero / Page Title)**: \`font-family: var(--font-heading)\`, \`font-weight: ${state.typography.headingWeight}\`, \`letter-spacing: ${trackingEm}\`, size \`clamp(2rem, 4vw, 3.25rem)\`, \`line-height: 1.08\`.
- **H2 (Section Heading)**: \`font-family: var(--font-heading)\`, \`font-weight: ${state.typography.headingWeight}\`, \`letter-spacing: ${trackingEm}\`, size \`1.5rem\`–\`1.875rem\`, \`line-height: 1.2\`.
- **H3 (Card / Widget Title)**: \`font-family: var(--font-heading)\`, \`font-weight: ${Math.max(500, state.typography.headingWeight - 100)}\`, size \`1.0625rem\`–\`1.125rem\`, \`line-height: 1.3\`.
- **Body Copy**: \`font-family: var(--font-body)\`, \`font-size: ${state.typography.baseScale}px\`, \`line-height: 1.6\`, color \`var(--color-text-primary)\` (or \`var(--color-text-muted)\` for supporting descriptions).
- **Micro Labels / Eyebrows**: \`0.75rem\`, weight \`500\`–\`600\`, color \`var(--color-text-muted)\`.

---

## 4. Component & Layout Specs

### Shape, Border & Elevation Tokens
- **Card Border Radius**: \`${radii.card}px\` (\`${cardRadiusTw}\`)
- **Button Border Radius**: \`${radii.btn === 9999 ? '9999px (full pill)' : `${radii.btn}px`}\`
- **Input Border Radius**: \`${radii.input}px\`
- **Border Width**: \`${borderWidthPx}\` (${state.shape.borderWidth})
- **Shadow Style**: \`${state.shape.shadowStyle}\` → \`box-shadow: ${shadowCss};\`
- **Padding Density**: ${density.label}

### Buttons (\`${state.components.style}\` style)
- **Primary Button (Tailwind)**:
  \`\`\`html
  <button class="${btnSpec.primaryTw}">Primary Action</button>
  \`\`\`
- **Secondary Button (Tailwind)**:
  \`\`\`html
  <button class="${btnSpec.secondaryTw}">Secondary Action</button>
  \`\`\`
- **Core CSS Spec**:
  \`\`\`css
  .btn-primary {
    ${btnSpec.cssRule}
  }
  \`\`\`

### Cards & Elevated Surfaces
- **Card Container (Tailwind)**:
  \`\`\`html
  <div class="bg-[var(--color-surface)] ${cardBorderTw} ${cardRadiusTw} ${cardShadowTw} ${density.twCard}">
    ...
  </div>
  \`\`\`
- **Card CSS Spec**:
  \`\`\`css
  .card {
    background-color: var(--color-surface);
    border: ${borderWidthPx} solid var(--color-border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
    padding: var(--space-card);
  }
  \`\`\`

### Form Inputs & Focus States
- **Text Input (Tailwind)**:
  \`\`\`html
  <input class="${inputTw}" placeholder="Enter value..." />
  \`\`\`
- **Focus Ring**: Always use \`--color-primary\` border with \`--color-primary-ring\` (\`${hexToRgba(state.colors.primary, state.mode === 'dark' ? 0.28 : 0.2)}\`) outer ring. Never leave default browser blue focus outlines.

---

${buildEmojiSection(state)}

---

## 6. Strict Do's & Don'ts

### DO
${doLines.join('\n')}

### DON'T
${dontLines.join('\n')}
`
}

export function generateCssVariables(state: DesignSystemState): string {
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const googleFontsUrl = buildGoogleFontsUrl([
    state.typography.headingFont,
    state.typography.bodyFont,
  ])
  const headingStack = getFontCssStack(state.typography.headingFont)
  const bodyStack = getFontCssStack(state.typography.bodyFont)
  const borderWidthPx = getBorderWidthPx(state.shape.borderWidth)
  const trackingEm = getTrackingEm(state.typography.letterSpacing)
  const shadowCss = getShadowCss(state.shape.shadowStyle, state.mode, state.colors.border)
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const hardBorder = state.mode === 'dark' ? state.colors.textPrimary : '#111111'
  const hardShadow = state.mode === 'dark' ? state.colors.border : '#111111'

  return `/* ==========================================================================
   ${state.systemName} — Design System Tokens
   Generated by DESIGN.md Studio · Paste directly into globals.css
   ========================================================================== */

@import url('${googleFontsUrl}');

:root {
  color-scheme: ${state.mode};

  /* Color Palette */
  --color-bg: ${state.colors.background};
  --color-surface: ${state.colors.surface};
  --color-primary: ${state.colors.primary};
  --color-primary-foreground: ${primaryFg};
  --color-primary-soft: ${hexToRgba(state.colors.primary, state.mode === 'dark' ? 0.16 : 0.1)};
  --color-primary-ring: ${hexToRgba(state.colors.primary, state.mode === 'dark' ? 0.28 : 0.2)};
  --color-secondary: ${state.colors.secondary};
  --color-secondary-foreground: ${secondaryFg};
  --color-text-primary: ${state.colors.textPrimary};
  --color-text-muted: ${state.colors.textMuted};
  --color-border: ${state.colors.border};

  /* Typography */
  --font-heading: ${headingStack};
  --font-body: ${bodyStack};
  --font-weight-heading: ${state.typography.headingWeight};
  --tracking-heading: ${trackingEm};
  --text-base: ${state.typography.baseScale}px;

  /* Shape & Depth */
  --radius-card: ${radii.card}px;
  --radius-button: ${radii.btn === 9999 ? '9999px' : `${radii.btn}px`};
  --radius-input: ${radii.input}px;
  --radius-badge: ${radii.badge === 9999 ? '9999px' : `${radii.badge}px`};
  --border-width: ${borderWidthPx};
  --shadow-card: ${shadowCss};
  --color-hard-border: ${hardBorder};
  --color-hard-shadow: ${hardShadow};

  /* Motion & Easing */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);

  /* Animated Emoji Scale */
  --emoji-size-inline: 18px;
  --emoji-size-accent: 32px;
  --emoji-size-default: ${state.emojis.sizeScale === 'accent' ? '32px' : '18px'};

  /* Component Density (${state.components.density}) */
  --space-btn-y: ${density.btnPy};
  --space-btn-x: ${density.btnPx};
  --space-input-y: ${density.inputPy};
  --space-input-x: ${density.inputPx};
  --space-card: ${density.cardPad};
}

/* Base defaults */
body {
  background-color: var(--color-bg);
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-size: var(--text-base);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  font-weight: var(--font-weight-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--color-text-primary);
}
`
}
