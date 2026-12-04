import { getApprovedEmojis } from '../data/emojis'
import { getFontOption } from '../data/fonts'
import { GUARDRAIL_OPTIONS } from '../data/guardrails'
import { PRESETS } from '../data/presets'
import type { CssEmojiMotion, DesignSystemState } from '../types/designSystem'
import {
  buildContrastMatrix,
  evaluateContrast,
  flipColorMode,
  formatOklch,
  getOptimalForeground,
  hexToRgba,
} from './color'
import { buildGoogleFontsUrl, getFontCssStack } from './fonts'
import {
  generateSpringLinearCss,
  getActiveDurationMs,
  getActiveEasingCss,
  getBezierString,
  getSpringMetrics,
} from './motion'
import {
  getBorderWidthPx,
  getComputedRadii,
  getDensityMetrics,
  getShadowCss,
  getTrackingEm,
  getTrackingTailwind,
} from './tokens'
import { computeFluidTypeScale } from './typography'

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
  const focusTw = `focus-visible:outline focus-visible:outline-[${state.shape.focusRing.width}px] focus-visible:outline-offset-[${state.shape.focusRing.offset}px] focus-visible:outline-[var(--color-focus-ring)]`

  switch (state.components.style) {
    case 'solid':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:brightness-110 active:scale-[0.97] ${focusTw} transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)] ${borderTw} border-[var(--color-border)] hover:opacity-90 active:scale-[0.97] ${focusTw} transition-colors`,
        cssRule: `background: var(--color-primary); color: var(--color-primary-foreground); padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'outline':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-primary)] border-[1.5px] border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)] active:scale-[0.97] ${focusTw} transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-text-primary)] border-[1.5px] border-[var(--color-border)] hover:border-[var(--color-text-primary)] active:scale-[0.97] ${focusTw} transition-colors`,
        cssRule: `background: transparent; color: var(--color-primary); border: 1.5px solid var(--color-primary); padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'ghost':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-[var(--color-primary-soft)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)] active:scale-[0.97] ${focusTw} transition-colors`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-medium bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-secondary)] active:scale-[0.97] ${focusTw} transition-colors`,
        cssRule: `background: var(--color-primary-soft); color: var(--color-primary); border: 1px solid transparent; padding: var(--space-btn-y) var(--space-btn-x); border-radius: var(--radius-button);`,
      }
    case 'hard-shadow':
      return {
        primaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-2 border-[var(--color-hard-border)] shadow-[4px_4px_0px_0px_var(--color-hard-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${focusTw} transition-transform`,
        secondaryTw: `inline-flex items-center justify-center gap-2 ${density.twBtn} ${radiusTw} font-semibold bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)] border-2 border-[var(--color-hard-border)] shadow-[4px_4px_0px_0px_var(--color-hard-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 ${focusTw} transition-transform`,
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
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-focus-ring)] focus:ring-2 focus:ring-[var(--color-primary-ring)]`
    case 'outline':
      return `w-full ${density.twInput} ${radiusTw} bg-transparent text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border-[1.5px] border-[var(--color-border)] focus:outline-none focus:border-[var(--color-focus-ring)]`
    case 'ghost':
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-secondary)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border border-transparent focus:bg-[var(--color-bg)] focus:border-[var(--color-focus-ring)] focus:outline-none`
    case 'hard-shadow':
      return `w-full ${density.twInput} ${radiusTw} bg-[var(--color-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border-2 border-[var(--color-hard-border)] shadow-[3px_3px_0px_0px_var(--color-hard-shadow)] focus:outline-none focus:border-[var(--color-focus-ring)] focus:shadow-[4px_4px_0px_0px_var(--color-focus-ring)]`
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

function buildReducedMotionCss(strategy: DesignSystemState['motion']['reducedMotionStrategy']): string {
  if (strategy === 'instant') {
    return `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`
  }
  if (strategy === 'fade-only') {
    return `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transform: none !important;
    transition-property: opacity, color, background-color, border-color !important;
    transition-duration: 150ms !important;
  }
}`
  }
  return `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transform: none !important;
    animation-name: none !important;
  }
}`
}

function buildEmojiSection(state: DesignSystemState): string {
  const { emojis } = state
  if (!emojis.enabled) {
    return `## 6. Animated Emojis & Micro-Delight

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
\`\`\`

\`\`\`html
<span class="animated-emoji" role="img" aria-label="${approved[0]?.name ?? 'Sparkles'}">${approved[0]?.char ?? '✨'}</span>
\`\`\``

  return `## 6. Animated Emojis & Micro-Delight

- **Engine**: ${emojis.style === 'noto' ? 'Google Noto Animated (Official WebP CDN with static fallback)' : `CSS Micro-Motion (\`${emojis.cssMotion}\` keyframe)`}
- **Animation Trigger**: ${triggerLabel}
- **Size Scale**: ${sizeLabel}
- **Reduced Motion**: ${emojis.respectReducedMotion ? 'Enforced (`prefers-reduced-motion: reduce` pauses all emoji motion)' : 'Optional (ensure static fallback remains legible)'}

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

// ============================================================================
// 1. DESIGN.md Compiler (with YAML Front Matter for Two-Way Round-Trip)
// ============================================================================

export function generateDesignMd(state: DesignSystemState): string {
  const preset = PRESETS.find((p) => p.id === state.presetId)
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const contrast = evaluateContrast(state.colors)
  const matrix = buildContrastMatrix(state.colors)
  const googleFontsUrl = buildGoogleFontsUrl([
    state.typography.headingFont,
    state.typography.bodyFont,
  ])
  const headingStack = getFontCssStack(state.typography.headingFont)
  const bodyStack = getFontCssStack(state.typography.bodyFont)
  const borderWidthPx = getBorderWidthPx(state.shape.borderWidth)
  const shadowCss = getShadowCss(state.shape.shadowStyle, state.mode, state.colors.border)
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const btnSpec = getButtonSpec(state)
  const inputTw = getInputSpec(state)
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)
  const springMetrics = getSpringMetrics(state.motion.spring)
  const bezierStr = getBezierString(state.motion.bezier)
  const springLinear = generateSpringLinearCss(state.motion.spring, 16)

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

  if (state.shape.borderRadius === 0) {
    dontLines.push(
      `- **DON'T**: Never apply rounded corners (\`rounded-md\`, \`rounded-lg\`, \`rounded-full\`) — this system requires strict \`0px\` sharp corners.`,
    )
  } else {
    doLines.push(
      `- **DO**: Keep corner radii locked to \`${radii.card}px\` for cards, \`${radii.btn === 9999 ? '9999px (full pill)' : `${radii.btn}px`}\` for buttons, and \`${radii.input}px\` for inputs.`,
    )
  }

  doLines.push(
    `- **DO**: Preserve visible keyboard focus rings (\`${state.shape.focusRing.width}px solid ${state.shape.focusRing.color}\`, offset \`${state.shape.focusRing.offset}px\`) on every interactive control.`,
  )

  if (!state.emojis.enabled) {
    dontLines.push(
      `- **DON'T**: Do not use emojis in UI copy or components — use SVG icons exclusively.`,
    )
  } else {
    doLines.push(
      `- **DO**: Limit animated emojis to max 1 per section, draw exclusively from the Approved Brand Emoji Set, and honor \`prefers-reduced-motion: reduce\`.`,
    )
  }

  const a11yRows = matrix.cells
    .flat()
    .filter((c) => !c.isSameToken && (c.bgKey === 'background' || c.bgKey === 'surface'))
    .map(
      (c) =>
        `| ${c.fgLabel} on ${c.bgLabel} | \`${c.fgHex}\` / \`${c.bgHex}\` | **${c.ratio.toFixed(2)}:1** | ${c.badge} | \`Lc ${c.apcaLc}\` |`,
    )
    .join('\n')

  return `---
name: "${state.systemName.replace(/"/g, '\\"')}"
mode: ${state.mode}
background: "${state.colors.background}"
surface: "${state.colors.surface}"
primary: "${state.colors.primary}"
secondary: "${state.colors.secondary}"
text_primary: "${state.colors.textPrimary}"
text_muted: "${state.colors.textMuted}"
border: "${state.colors.border}"
error: "${state.colors.error}"
success: "${state.colors.success}"
heading_font: "${state.typography.headingFont}"
body_font: "${state.typography.bodyFont}"
heading_weight: ${state.typography.headingWeight}
letter_spacing: ${state.typography.letterSpacing}
base_scale: ${state.typography.baseScale}
fluid_enabled: ${state.typography.fluid.enabled}
fluid_ratio: ${state.typography.fluid.ratio}
border_radius: ${state.shape.borderRadius}
border_width: ${state.shape.borderWidth}
shadow_style: ${state.shape.shadowStyle}
focus_ring_color: "${state.shape.focusRing.color}"
focus_ring_width: ${state.shape.focusRing.width}
focus_ring_offset: ${state.shape.focusRing.offset}
component_style: ${state.components.style}
density: ${state.components.density}
motion_mode: ${state.motion.mode}
easing: "${bezierStr}"
reduced_motion: ${state.motion.reducedMotionStrategy}
emojis_enabled: ${state.emojis.enabled}
---

# DESIGN.md — ${state.systemName}

> **SYSTEM DIRECTIVE FOR AI CODING AGENTS:**
> Strictly adhere to every color token, fluid type formula, focus ring, motion curve, and guardrail defined in this document for all UI generation and edits.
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

| Token Name | Hex Code | OKLCH | CSS Variable | Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| Background | \`${state.colors.background}\` | \`${formatOklch(state.colors.background)}\` | \`--color-bg\` | Root viewport canvas, page backdrop, recessed input backgrounds. |
| Surface / Card | \`${state.colors.surface}\` | \`${formatOklch(state.colors.surface)}\` | \`--color-surface\` | Elevated cards, navbars, panels, modals, and form containers. |
| Primary Accent | \`${state.colors.primary}\` | \`${formatOklch(state.colors.primary)}\` | \`--color-primary\` | Primary CTAs, active toggles, key highlights, brand mark. |
| Primary Foreground | \`${primaryFg}\` | \`${formatOklch(primaryFg)}\` | \`--color-primary-foreground\` | High-contrast text and icon color placed on \`--color-primary\`. |
| Secondary | \`${state.colors.secondary}\` | \`${formatOklch(state.colors.secondary)}\` | \`--color-secondary\` | Secondary buttons, badges, subtle chips, hover fills. |
| Secondary Foreground | \`${secondaryFg}\` | \`${formatOklch(secondaryFg)}\` | \`--color-secondary-foreground\` | Legible foreground on \`--color-secondary\` surfaces. |
| Text Primary | \`${state.colors.textPrimary}\` | \`${formatOklch(state.colors.textPrimary)}\` | \`--color-text-primary\` | Headings (H1–H3), primary copy, active links, input values. |
| Text Muted | \`${state.colors.textMuted}\` | \`${formatOklch(state.colors.textMuted)}\` | \`--color-text-muted\` | Subtitles, metadata, timestamps, placeholders, inactive links. |
| Border | \`${state.colors.border}\` | \`${formatOklch(state.colors.border)}\` | \`--color-border\` | Structural \`${borderWidthPx}\` card outlines, dividers, input strokes. |
| Error | \`${state.colors.error}\` | \`${formatOklch(state.colors.error)}\` | \`--color-error\` | Destructive actions, validation errors, failed status badges. |
| Success | \`${state.colors.success}\` | \`${formatOklch(state.colors.success)}\` | \`--color-success\` | Confirmation states, passing badges, positive deltas. |

---

## 3. Fluid Typography (\`clamp()\`) & Google Fonts

- **Heading Font**: \`${state.typography.headingFont}\` (\`${headingStack}\`)
- **Body Font**: \`${state.typography.bodyFont}\` (\`${bodyStack}\`)
- **Heading Weight**: \`${state.typography.headingWeight}\` · **Tracking**: \`${getTrackingTailwind(state.typography.letterSpacing)}\`
- **Fluid Scale**: ${
    state.typography.fluid.enabled
      ? `Enabled · Ratio \`${state.typography.fluid.ratio}\` · Viewport \`${state.typography.fluid.minViewport}px → ${state.typography.fluid.maxViewport}px\` · Base \`${state.typography.fluid.minBasePx}px → ${state.typography.fluid.maxBasePx}px\``
      : `Static · Base \`${state.typography.baseScale}px\` · Ratio \`${state.typography.fluid.ratio}\``
  }

| Level | CSS Variable | Computed Formula | Range |
| :--- | :--- | :--- | :--- |
${fluidSteps.map((s) => `| ${s.label} | \`${s.cssVar}\` | \`${s.clampVw}\` | ${s.minRem}rem – ${s.maxRem}rem |`).join('\n')}

### Google Fonts Import

\`\`\`html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${googleFontsUrl}" rel="stylesheet" />
\`\`\`

\`\`\`css
@import url('${googleFontsUrl}');
\`\`\`

---

## 4. Component, Focus Ring & Semantic State Specs

- **Radii**: Card \`${radii.card}px\`, Button \`${radii.btn === 9999 ? '9999px' : `${radii.btn}px`}\`, Input \`${radii.input}px\`
- **Border Width**: \`${borderWidthPx}\` (${state.shape.borderWidth}) · **Shadow**: \`${state.shape.shadowStyle}\` (\`${shadowCss}\`)
- **Keyboard Focus Ring**: \`outline: ${state.shape.focusRing.width}px solid ${state.shape.focusRing.color}; outline-offset: ${state.shape.focusRing.offset}px;\`
- **Padding Density**: ${density.label}

### Buttons (\`${state.components.style}\` style)
\`\`\`html
<button class="${btnSpec.primaryTw}">Primary Action</button>
<button class="${btnSpec.secondaryTw}">Secondary Action</button>
\`\`\`

### Cards & Elevated Surfaces
\`\`\`html
<div class="bg-[var(--color-surface)] ${cardBorderTw} ${cardRadiusTw} ${cardShadowTw} ${density.twCard}">
  ...
</div>
\`\`\`

### Form Inputs & Semantic States
\`\`\`html
<!-- Default / Focus -->
<input class="${inputTw}" placeholder="Enter value..." />

<!-- Error State -->
<input aria-invalid="true" class="${inputTw} border-[var(--color-error)]" />

<!-- Success State -->
<input class="${inputTw} border-[var(--color-success)]" />

<!-- Disabled State -->
<input disabled class="${inputTw} opacity-50 cursor-not-allowed" />
\`\`\`

---

## 5. Motion, Spring Physics & Reduced Motion

- **Active Mode**: **${state.motion.mode === 'spring' ? 'Spring Physics' : 'Cubic-Bezier Easing'}**
- **Cubic-Bezier Curve**: \`${bezierStr}\`
- **Spring Physics**: \`stiffness: ${state.motion.spring.stiffness}\`, \`damping: ${state.motion.spring.damping}\`, \`mass: ${state.motion.spring.mass}\` (${springMetrics.regime}, ζ=${springMetrics.dampingRatio}, settles ~${springMetrics.settlingMs}ms)
- **Durations**: Fast \`${state.motion.durations.fast}ms\` · Normal \`${state.motion.durations.normal}ms\` · Slow \`${state.motion.durations.slow}ms\` (Active preset: \`${state.motion.durationPreset}\` → \`${getActiveDurationMs(state.motion)}ms\`)
- **Reduced Motion Strategy**: \`${state.motion.reducedMotionStrategy}\`

\`\`\`css
:root {
  --ease-standard: ${bezierStr};
  --ease-spring: ${springLinear};
  --duration-fast: ${state.motion.durations.fast}ms;
  --duration-normal: ${state.motion.durations.normal}ms;
  --duration-slow: ${state.motion.durations.slow}ms;
}

${buildReducedMotionCss(state.motion.reducedMotionStrategy)}
\`\`\`

---

${buildEmojiSection(state)}

---

## 7. Accessibility Contrast Guarantees

> Matrix Audit: **${matrix.totalChecked - matrix.failingCount}/${matrix.totalChecked}** pairs pass WCAG 2.1 AA (\`≥ 4.5:1\`). ${matrix.failingCount > 0 ? `${matrix.failingCount} pair(s) currently below AA — use A11y Audit Auto-Fix before shipping.` : 'All checked foreground/surface pairs pass WCAG 2.1 AA.'}

| Pair | Hex Values | WCAG 2.1 | Grade | APCA |
| :--- | :--- | :--- | :--- | :--- |
${a11yRows}

---

## 8. Strict Do's & Don'ts

### DO
${doLines.join('\n')}

### DON'T
${dontLines.join('\n')}
`
}

// ============================================================================
// 2. Tailwind v4 (@theme) Compiler
// ============================================================================

export function generateTailwindTheme(state: DesignSystemState): string {
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const radii = getComputedRadii(state.shape.borderRadius)
  const shadowCss = getShadowCss(state.shape.shadowStyle, state.mode, state.colors.border)
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)

  return `/* ==========================================================================
   ${state.systemName} — Tailwind CSS v4 @theme Configuration
   Paste directly into src/index.css or app/globals.css
   ========================================================================== */

@import "tailwindcss";

@theme {
  /* Semantic Colors */
  --color-bg: ${state.colors.background};
  --color-surface: ${state.colors.surface};
  --color-primary: ${state.colors.primary};
  --color-primary-foreground: ${primaryFg};
  --color-secondary: ${state.colors.secondary};
  --color-secondary-foreground: ${secondaryFg};
  --color-text-primary: ${state.colors.textPrimary};
  --color-text-muted: ${state.colors.textMuted};
  --color-border: ${state.colors.border};
  --color-error: ${state.colors.error};
  --color-success: ${state.colors.success};
  --color-focus-ring: ${state.shape.focusRing.color};

  /* Typography */
  --font-heading: ${getFontCssStack(state.typography.headingFont)};
  --font-body: ${getFontCssStack(state.typography.bodyFont)};
${fluidSteps.map((s) => `  ${s.cssVar}: ${s.clampVw};`).join('\n')}

  /* Radii & Shadows */
  --radius-card: ${radii.card}px;
  --radius-button: ${radii.btn === 9999 ? '9999px' : `${radii.btn}px`};
  --radius-input: ${radii.input}px;
  --radius-badge: ${radii.badge === 9999 ? '9999px' : `${radii.badge}px`};
  --shadow-card: ${shadowCss};

  /* Motion */
  --ease-brand: ${getActiveEasingCss(state.motion)};
  --animate-duration-fast: ${state.motion.durations.fast}ms;
  --animate-duration-normal: ${state.motion.durations.normal}ms;
  --animate-duration-slow: ${state.motion.durations.slow}ms;
}
`
}

// ============================================================================
// 3. W3C Design Tokens Community Group JSON (tokens.json)
// ============================================================================

export function generateW3cTokensJson(state: DesignSystemState): string {
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const radii = getComputedRadii(state.shape.borderRadius)
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)
  const approved = getApprovedEmojis(state.emojis.approvedIds)

  const doc = {
    $schema: 'https://tr.designtokens.org/format/',
    $description: `${state.systemName} design system tokens generated by DESIGN.md Studio (${state.mode} mode)`,
    color: {
      background: { $value: state.colors.background, $type: 'color', $description: formatOklch(state.colors.background) },
      surface: { $value: state.colors.surface, $type: 'color', $description: formatOklch(state.colors.surface) },
      primary: { $value: state.colors.primary, $type: 'color', $description: formatOklch(state.colors.primary) },
      primaryForeground: { $value: primaryFg, $type: 'color' },
      secondary: { $value: state.colors.secondary, $type: 'color', $description: formatOklch(state.colors.secondary) },
      secondaryForeground: { $value: secondaryFg, $type: 'color' },
      textPrimary: { $value: state.colors.textPrimary, $type: 'color', $description: formatOklch(state.colors.textPrimary) },
      textMuted: { $value: state.colors.textMuted, $type: 'color', $description: formatOklch(state.colors.textMuted) },
      border: { $value: state.colors.border, $type: 'color' },
      error: { $value: state.colors.error, $type: 'color', $description: formatOklch(state.colors.error) },
      success: { $value: state.colors.success, $type: 'color', $description: formatOklch(state.colors.success) },
      focusRing: { $value: state.shape.focusRing.color, $type: 'color' },
    },
    typography: {
      fontFamily: {
        heading: { $value: [state.typography.headingFont, 'sans-serif'], $type: 'fontFamily' },
        body: { $value: [state.typography.bodyFont, 'sans-serif'], $type: 'fontFamily' },
      },
      fontWeight: {
        heading: { $value: state.typography.headingWeight, $type: 'fontWeight' },
      },
      letterSpacing: {
        heading: { $value: getTrackingEm(state.typography.letterSpacing), $type: 'dimension' },
      },
      scale: Object.fromEntries(
        fluidSteps.map((s) => [s.id, { $value: s.clampVw, $type: 'dimension' }]),
      ),
    },
    radius: {
      card: { $value: `${radii.card}px`, $type: 'dimension' },
      button: { $value: radii.btn === 9999 ? '9999px' : `${radii.btn}px`, $type: 'dimension' },
      input: { $value: `${radii.input}px`, $type: 'dimension' },
    },
    focusRing: {
      width: { $value: `${state.shape.focusRing.width}px`, $type: 'dimension' },
      offset: { $value: `${state.shape.focusRing.offset}px`, $type: 'dimension' },
    },
    motion: {
      mode: { $value: state.motion.mode, $type: 'string' },
      easing: { $value: state.motion.bezier, $type: 'cubicBezier' },
      spring: {
        stiffness: { $value: state.motion.spring.stiffness, $type: 'number' },
        damping: { $value: state.motion.spring.damping, $type: 'number' },
        mass: { $value: state.motion.spring.mass, $type: 'number' },
      },
      duration: {
        fast: { $value: `${state.motion.durations.fast}ms`, $type: 'duration' },
        normal: { $value: `${state.motion.durations.normal}ms`, $type: 'duration' },
        slow: { $value: `${state.motion.durations.slow}ms`, $type: 'duration' },
      },
      reducedMotionStrategy: { $value: state.motion.reducedMotionStrategy, $type: 'string' },
    },
    emoji: {
      enabled: { $value: state.emojis.enabled, $type: 'boolean' },
      engine: { $value: state.emojis.style, $type: 'string' },
      trigger: { $value: state.emojis.trigger, $type: 'string' },
      approved: {
        $value: approved.map((e) => ({ name: e.name, char: e.char, unicode: e.unicode })),
        $type: 'other',
      },
    },
  }

  return JSON.stringify(doc, null, 2) + '\n'
}

// ============================================================================
// 4. CSS Variables (globals.css — :root & .dark blocks)
// ============================================================================

export function generateCssVariables(state: DesignSystemState): string {
  const lightColors =
    state.mode === 'light' ? state.colors : flipColorMode(state.colors, 'light')
  const darkColors =
    state.mode === 'dark' ? state.colors : flipColorMode(state.colors, 'dark')

  const googleFontsUrl = buildGoogleFontsUrl([
    state.typography.headingFont,
    state.typography.bodyFont,
  ])
  const headingStack = getFontCssStack(state.typography.headingFont)
  const bodyStack = getFontCssStack(state.typography.bodyFont)
  const borderWidthPx = getBorderWidthPx(state.shape.borderWidth)
  const trackingEm = getTrackingEm(state.typography.letterSpacing)
  const lightShadow = getShadowCss(state.shape.shadowStyle, 'light', lightColors.border)
  const darkShadow = getShadowCss(state.shape.shadowStyle, 'dark', darkColors.border)
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)

  const formatColorBlock = (c: typeof state.colors, mode: 'light' | 'dark') => {
    const pFg = getOptimalForeground(c.primary)
    const sFg = getOptimalForeground(c.secondary)
    const focusHex = mode === state.mode ? state.shape.focusRing.color : c.primary
    return `  color-scheme: ${mode};
  --color-bg: ${c.background};
  --color-surface: ${c.surface};
  --color-primary: ${c.primary};
  --color-primary-foreground: ${pFg};
  --color-primary-soft: ${hexToRgba(c.primary, mode === 'dark' ? 0.16 : 0.1)};
  --color-primary-ring: ${hexToRgba(focusHex, mode === 'dark' ? 0.3 : 0.2)};
  --color-secondary: ${c.secondary};
  --color-secondary-foreground: ${sFg};
  --color-text-primary: ${c.textPrimary};
  --color-text-muted: ${c.textMuted};
  --color-border: ${c.border};
  --color-error: ${c.error};
  --color-success: ${c.success};
  --color-focus-ring: ${focusHex};
  --shadow-card: ${mode === 'dark' ? darkShadow : lightShadow};
  --color-hard-border: ${mode === 'dark' ? c.textPrimary : '#111111'};
  --color-hard-shadow: ${mode === 'dark' ? c.border : '#111111'};`
  }

  return `/* ==========================================================================
   ${state.systemName} — globals.css Design Tokens (:root & .dark)
   Generated by DESIGN.md Studio
   ========================================================================== */

@import url('${googleFontsUrl}');

:root {
${formatColorBlock(state.mode === 'light' ? lightColors : darkColors, state.mode)}

  /* Typography & Fluid Scale */
  --font-heading: ${headingStack};
  --font-body: ${bodyStack};
  --font-weight-heading: ${state.typography.headingWeight};
  --tracking-heading: ${trackingEm};
  --text-base: ${state.typography.baseScale}px;
${fluidSteps.map((s) => `  ${s.cssVar}: ${s.clampVw};`).join('\n')}

  /* Shape, Focus Rings & Density (${state.components.density}) */
  --radius-card: ${radii.card}px;
  --radius-button: ${radii.btn === 9999 ? '9999px' : `${radii.btn}px`};
  --radius-input: ${radii.input}px;
  --radius-badge: ${radii.badge === 9999 ? '9999px' : `${radii.badge}px`};
  --border-width: ${borderWidthPx};
  --focus-ring-width: ${state.shape.focusRing.width}px;
  --focus-ring-offset: ${state.shape.focusRing.offset}px;
  --space-btn-y: ${density.btnPy};
  --space-btn-x: ${density.btnPx};
  --space-input-y: ${density.inputPy};
  --space-input-x: ${density.inputPx};
  --space-card: ${density.cardPad};

  /* Motion & Animated Emojis */
  --ease-out: ${getBezierString(state.motion.bezier)};
  --ease-active: ${getActiveEasingCss(state.motion)};
  --duration-fast: ${state.motion.durations.fast}ms;
  --duration-normal: ${state.motion.durations.normal}ms;
  --duration-slow: ${state.motion.durations.slow}ms;
  --emoji-size-inline: 18px;
  --emoji-size-accent: 32px;
  --emoji-size-default: ${state.emojis.sizeScale === 'accent' ? '32px' : '18px'};
}

${state.mode === 'light' ? '.dark' : '.light'} {
${formatColorBlock(state.mode === 'light' ? darkColors : lightColors, state.mode === 'light' ? 'dark' : 'light')}
}

body {
  background-color: var(--color-bg);
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-size: var(--text-body);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  font-weight: var(--font-weight-heading);
  letter-spacing: var(--tracking-heading);
  color: var(--color-text-primary);
}

:focus-visible {
  outline: var(--focus-ring-width) solid var(--color-focus-ring);
  outline-offset: var(--focus-ring-offset);
}

${buildReducedMotionCss(state.motion.reducedMotionStrategy)}
`
}
