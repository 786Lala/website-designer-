import { CURATED_EMOJIS } from '../data/emojis'
import { FONT_OPTIONS } from '../data/fonts'
import type {
  BorderWidthPreset,
  ColorTokens,
  ComponentStylePreset,
  DesignSystemState,
  LetterSpacingPreset,
  ModularRatio,
  PaddingDensityPreset,
  ReducedMotionStrategy,
  ShadowStylePreset,
} from '../types/designSystem'
import { getRelativeLuminance, isValidHex, normalizeHex } from './color'

export interface ParseImportResult {
  nextState: DesignSystemState
  detectedFormat: 'design-md' | 'globals-css' | 'unknown'
  matchedCount: number
  summary: string[]
  warnings: string[]
}

const COLOR_VAR_ALIASES: Record<keyof ColorTokens, string[]> = {
  background: ['--color-bg', '--color-background', '--bg', '--background'],
  surface: ['--color-surface', '--color-card', '--surface', '--card'],
  primary: ['--color-primary', '--color-accent', '--primary', '--accent'],
  secondary: ['--color-secondary', '--secondary', '--muted-surface'],
  textPrimary: ['--color-text-primary', '--color-foreground', '--color-text', '--text-primary', '--foreground'],
  textMuted: ['--color-text-muted', '--color-muted-foreground', '--text-muted', '--muted-foreground'],
  border: ['--color-border', '--border'],
  error: ['--color-error', '--color-destructive', '--color-danger', '--error', '--destructive'],
  success: ['--color-success', '--color-positive', '--success'],
}

const TABLE_ROW_ALIASES: Record<keyof ColorTokens, RegExp> = {
  background: /\|\s*(?:background|page\s*bg|canvas)\s*\|/i,
  surface: /\|\s*(?:surface|surface\s*\/\s*card|card)\s*\|/i,
  primary: /\|\s*(?:primary|primary\s*accent|accent|brand)\s*\|/i,
  secondary: /\|\s*(?:secondary|secondary\s*surface)\s*\|/i,
  textPrimary: /\|\s*(?:text\s*primary|foreground|primary\s*text)\s*\|/i,
  textMuted: /\|\s*(?:text\s*muted|muted\s*text|secondary\s*text)\s*\|/i,
  border: /\|\s*(?:border|divider|outline)\s*\|/i,
  error: /\|\s*(?:error|destructive|danger)\s*\|/i,
  success: /\|\s*(?:success|positive)\s*\|/i,
}

function matchFontFamily(raw: string): string | null {
  const cleaned = raw
    .replace(/['"`]/g, '')
    .split(',')[0]
    .trim()
  if (!cleaned) return null
  const exact = FONT_OPTIONS.find(
    (f) => f.family.toLowerCase() === cleaned.toLowerCase(),
  )
  return exact ? exact.family : cleaned
}

export function parseDesignImport(
  rawInput: string,
  current: DesignSystemState,
): ParseImportResult {
  const text = rawInput.trim()
  const summary: string[] = []
  const warnings: string[] = []

  if (!text) {
    return {
      nextState: current,
      detectedFormat: 'unknown',
      matchedCount: 0,
      summary: [],
      warnings: ['Paste a DESIGN.md file or globals.css (:root) snippet to parse tokens.'],
    }
  }

  const next: DesignSystemState = {
    ...current,
    presetId: 'custom',
    colors: { ...current.colors },
    typography: {
      ...current.typography,
      fluid: { ...current.typography.fluid },
    },
    shape: {
      ...current.shape,
      focusRing: { ...current.shape.focusRing },
    },
    components: { ...current.components },
    motion: {
      ...current.motion,
      bezier: [...current.motion.bezier] as [number, number, number, number],
      spring: { ...current.motion.spring },
      durations: { ...current.motion.durations },
    },
    emojis: {
      ...current.emojis,
      approvedIds: [...current.emojis.approvedIds],
    },
    guardrails: [...current.guardrails],
    customGuardrails: [...current.customGuardrails],
  }

  const hasYaml = /^---\s*\n([\s\S]*?)\n---/.exec(text)
  const hasMarkdownHeadings = /^#\s+/m.test(text) || /^\|.*\|/m.test(text)
  const hasCssRoot = /:root\s*\{|\.dark\s*\{|--[\w-]+\s*:/.test(text)

  const detectedFormat: ParseImportResult['detectedFormat'] =
    hasYaml || hasMarkdownHeadings
      ? 'design-md'
      : hasCssRoot
        ? 'globals-css'
        : 'unknown'

  let matchedCount = 0
  let explicitModeFound = false

  // 1. Parse YAML Front Matter if present
  if (hasYaml) {
    const yaml = hasYaml[1]
    const readYamlStr = (key: string): string | null => {
      const m = new RegExp(`^\\s*${key}\\s*:\\s*["']?([^"'\\n#]+)["']?`, 'm').exec(yaml)
      return m ? m[1].trim() : null
    }

    const name = readYamlStr('name')
    if (name) {
      next.systemName = name
      summary.push(`System name → ${name}`)
      matchedCount++
    }

    const mode = readYamlStr('mode')
    if (mode === 'dark' || mode === 'light') {
      next.mode = mode
      explicitModeFound = true
      summary.push(`Surface mode → ${mode}`)
      matchedCount++
    }

    const yamlColorKeys: [string, keyof ColorTokens][] = [
      ['background', 'background'],
      ['surface', 'surface'],
      ['primary', 'primary'],
      ['secondary', 'secondary'],
      ['text_primary', 'textPrimary'],
      ['text_muted', 'textMuted'],
      ['border', 'border'],
      ['error', 'error'],
      ['success', 'success'],
    ]

    for (const [yKey, tokenKey] of yamlColorKeys) {
      const val = readYamlStr(yKey)
      if (val && isValidHex(val)) {
        next.colors[tokenKey] = normalizeHex(val)
        matchedCount++
      }
    }

    const hFont = readYamlStr('heading_font')
    if (hFont) {
      const matched = matchFontFamily(hFont)
      if (matched) {
        next.typography.headingFont = matched
        summary.push(`Heading font → ${matched}`)
        matchedCount++
      }
    }

    const bFont = readYamlStr('body_font')
    if (bFont) {
      const matched = matchFontFamily(bFont)
      if (matched) {
        next.typography.bodyFont = matched
        summary.push(`Body font → ${matched}`)
        matchedCount++
      }
    }

    const hWeight = Number(readYamlStr('heading_weight'))
    if (hWeight === 500 || hWeight === 600 || hWeight === 700 || hWeight === 800) {
      next.typography.headingWeight = hWeight
      matchedCount++
    }

    const tracking = readYamlStr('letter_spacing') as LetterSpacingPreset | null
    if (tracking === 'tight' || tracking === 'normal' || tracking === 'wide') {
      next.typography.letterSpacing = tracking
      matchedCount++
    }

    const baseScale = Number(readYamlStr('base_scale'))
    if (!Number.isNaN(baseScale) && baseScale >= 14 && baseScale <= 18) {
      next.typography.baseScale = Math.round(baseScale)
      matchedCount++
    }

    const fluidRatio = Number(readYamlStr('fluid_ratio'))
    if (fluidRatio === 1.2 || fluidRatio === 1.25 || fluidRatio === 1.333 || fluidRatio === 1.618) {
      next.typography.fluid.ratio = fluidRatio as ModularRatio
      next.typography.fluid.enabled = true
      matchedCount++
    }

    const radius = Number(readYamlStr('border_radius'))
    if (!Number.isNaN(radius) && radius >= 0 && radius <= 24) {
      next.shape.borderRadius = Math.round(radius / 2) * 2
      matchedCount++
    }

    const bw = readYamlStr('border_width') as BorderWidthPreset | null
    if (bw === 'none' || bw === 'subtle' || bw === 'bold') {
      next.shape.borderWidth = bw
      matchedCount++
    }

    const shadow = readYamlStr('shadow_style') as ShadowStylePreset | null
    if (shadow === 'flat' || shadow === 'soft' || shadow === 'hard') {
      next.shape.shadowStyle = shadow
      matchedCount++
    }

    const focusColor = readYamlStr('focus_ring_color')
    if (focusColor && isValidHex(focusColor)) {
      next.shape.focusRing.color = normalizeHex(focusColor)
      matchedCount++
    }

    const compStyle = readYamlStr('component_style') as ComponentStylePreset | null
    if (compStyle === 'solid' || compStyle === 'outline' || compStyle === 'ghost' || compStyle === 'hard-shadow') {
      next.components.style = compStyle
      matchedCount++
    }

    const density = readYamlStr('density') as PaddingDensityPreset | null
    if (density === 'compact' || density === 'balanced' || density === 'spacious') {
      next.components.density = density
      matchedCount++
    }

    const motionMode = readYamlStr('motion_mode')
    if (motionMode === 'bezier' || motionMode === 'spring') {
      next.motion.mode = motionMode
      matchedCount++
    }

    const rmStrategy = readYamlStr('reduced_motion') as ReducedMotionStrategy | null
    if (rmStrategy === 'instant' || rmStrategy === 'fade-only' || rmStrategy === 'disable-transforms') {
      next.motion.reducedMotionStrategy = rmStrategy
      matchedCount++
    }

    const emojiEnabled = readYamlStr('emojis_enabled')
    if (emojiEnabled === 'true' || emojiEnabled === 'false') {
      next.emojis.enabled = emojiEnabled === 'true'
      matchedCount++
    }
  }

  // 2. Parse Markdown H1 title & Color Table rows
  const h1Match = /^#\s+(?:DESIGN\.md\s*[—–-]\s*)?(.+)$/m.exec(text)
  if (h1Match && !hasYaml) {
    next.systemName = h1Match[1].trim()
    summary.push(`System name → ${next.systemName}`)
    matchedCount++
  }

  const colorMatches: string[] = []
  const lines = text.split('\n')
  for (const line of lines) {
    if (line.trim().startsWith('|')) {
      for (const [tokenKey, regex] of Object.entries(TABLE_ROW_ALIASES) as [
        keyof ColorTokens,
        RegExp,
      ][]) {
        if (regex.test(line)) {
          const hexMatch = line.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b/)
          if (hexMatch && isValidHex(hexMatch[0])) {
            next.colors[tokenKey] = normalizeHex(hexMatch[0])
            colorMatches.push(tokenKey)
            matchedCount++
          }
        }
      }
    }
  }

  // 3. Parse CSS Custom Properties (`--var: value;`) from globals.css OR embedded CSS blocks
  // Focus on :root block first if .dark is also present so we don't overwrite light tokens unintentionally
  const rootBlockMatch = /:root\s*\{([\s\S]*?)\}/.exec(text)
  const cssSource = rootBlockMatch ? rootBlockMatch[1] : text

  const cssVars = new Map<string, string>()
  const varRegex = /(--[\w-]+)\s*:\s*([^;}\n]+)/g
  let varMatch: RegExpExecArray | null
  while ((varMatch = varRegex.exec(cssSource)) !== null) {
    cssVars.set(varMatch[1].toLowerCase(), varMatch[2].trim())
  }

  for (const [tokenKey, aliases] of Object.entries(COLOR_VAR_ALIASES) as [
    keyof ColorTokens,
    string[],
  ][]) {
    for (const alias of aliases) {
      const val = cssVars.get(alias)
      if (val) {
        const hexMatch = val.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b/)
        if (hexMatch && isValidHex(hexMatch[0])) {
          next.colors[tokenKey] = normalizeHex(hexMatch[0])
          colorMatches.push(tokenKey)
          matchedCount++
          break
        }
      }
    }
  }

  const focusCss = cssVars.get('--color-focus-ring') ?? cssVars.get('--focus-ring-color')
  if (focusCss && isValidHex(focusCss)) {
    next.shape.focusRing.color = normalizeHex(focusCss)
    matchedCount++
  }

  const headingCss = cssVars.get('--font-heading') ?? cssVars.get('--font-display')
  if (headingCss) {
    const matched = matchFontFamily(headingCss)
    if (matched) {
      next.typography.headingFont = matched
      summary.push(`Heading font → ${matched}`)
      matchedCount++
    }
  }

  const bodyCss = cssVars.get('--font-body') ?? cssVars.get('--font-sans')
  if (bodyCss) {
    const matched = matchFontFamily(bodyCss)
    if (matched) {
      next.typography.bodyFont = matched
      summary.push(`Body font → ${matched}`)
      matchedCount++
    }
  }

  const radiusCss = cssVars.get('--radius-card') ?? cssVars.get('--radius')
  if (radiusCss) {
    const px = parseFloat(radiusCss)
    if (!Number.isNaN(px) && px >= 0 && px <= 24) {
      next.shape.borderRadius = Math.round(px / 2) * 2
      summary.push(`Border radius → ${next.shape.borderRadius}px`)
      matchedCount++
    }
  }

  const bezierMatch = /cubic-bezier\(\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*\)/i.exec(text)
  if (bezierMatch) {
    const nums = bezierMatch.slice(1, 5).map(Number)
    if (nums.every((n) => !Number.isNaN(n))) {
      next.motion.bezier = [
        Math.max(0, Math.min(1, nums[0])),
        Math.max(-0.5, Math.min(1.5, nums[1])),
        Math.max(0, Math.min(1, nums[2])),
        Math.max(-0.5, Math.min(1.5, nums[3])),
      ]
      summary.push(`Motion curve → cubic-bezier(${next.motion.bezier.join(', ')})`)
      matchedCount++
    }
  }

  const springMatch = /stiffness[^0-9]*(\d+)[\s\S]{0,60}?damping[^0-9]*(\d+)[\s\S]{0,60}?mass[^0-9]*([\d.]+)/i.exec(text)
  if (springMatch) {
    const k = Math.max(50, Math.min(500, Number(springMatch[1])))
    const d = Math.max(5, Math.min(50, Number(springMatch[2])))
    const m = Math.max(0.5, Math.min(3, Number(springMatch[3])))
    next.motion.spring = { stiffness: k, damping: d, mass: m }
    summary.push(`Spring physics → k=${k}, d=${d}, m=${m}`)
    matchedCount++
  }

  // Markdown bold typography bullets fallback
  const mdHeadingFont = /\*\*Heading Font\*\*:\s*`([^`]+)`/i.exec(text)
  if (mdHeadingFont) {
    const matched = matchFontFamily(mdHeadingFont[1])
    if (matched) {
      next.typography.headingFont = matched
      matchedCount++
    }
  }
  const mdBodyFont = /\*\*Body Font\*\*:\s*`([^`]+)`/i.exec(text)
  if (mdBodyFont) {
    const matched = matchFontFamily(mdBodyFont[1])
    if (matched) {
      next.typography.bodyFont = matched
      matchedCount++
    }
  }

  // Detect Emoji disable directive or approved Unicode list
  if (/EMOJI POLICY:\s*DISABLED|Do not use emojis in UI/i.test(text)) {
    next.emojis.enabled = false
    summary.push('Emoji policy → Disabled')
    matchedCount++
  } else {
    const foundEmojiIds: string[] = []
    for (const emoji of CURATED_EMOJIS) {
      if (text.includes(emoji.codepoint) || text.includes(`\`${emoji.unicode}\``)) {
        foundEmojiIds.push(emoji.id)
      }
    }
    if (foundEmojiIds.length > 0) {
      next.emojis.enabled = true
      next.emojis.approvedIds = foundEmojiIds
      summary.push(`Approved emojis → ${foundEmojiIds.length} matched`)
      matchedCount++
    }
  }

  // Infer light/dark surface mode from background luminance if not explicit
  if (!explicitModeFound && colorMatches.includes('background')) {
    const bgLum = getRelativeLuminance(next.colors.background)
    next.mode = bgLum < 0.25 ? 'dark' : 'light'
    summary.push(`Inferred surface mode → ${next.mode}`)
  }

  const uniqueColors = Array.from(new Set(colorMatches))
  if (uniqueColors.length > 0) {
    summary.unshift(`Parsed ${uniqueColors.length} color token${uniqueColors.length === 1 ? '' : 's'}`)
  }

  // Helpful syntax/completeness warnings
  if (matchedCount === 0) {
    warnings.push(
      'No recognizable tokens found. Ensure your input contains YAML front matter, Markdown color tables (| Token | #HEX |), or CSS custom properties (--color-bg: #HEX;).',
    )
  } else {
    const invalidHexes = text.match(/#[0-9A-Za-z]{1,8}\b/g)?.filter((h) => !isValidHex(h) && h.length > 3) ?? []
    if (invalidHexes.length > 0) {
      warnings.push(`Ignored malformed hex token(s): ${invalidHexes.slice(0, 3).join(', ')}`)
    }
    if (!FONT_OPTIONS.some((f) => f.family === next.typography.headingFont)) {
      warnings.push(`Heading font "${next.typography.headingFont}" is outside the built-in catalog; Google Fonts will still attempt to load it.`)
    }
  }

  return {
    nextState: next,
    detectedFormat,
    matchedCount,
    summary: Array.from(new Set(summary)),
    warnings,
  }
}

export const SAMPLE_DESIGN_MD = `---
name: "Midnight Amber"
mode: dark
background: "#0B0A09"
surface: "#161412"
primary: "#F59E0B"
secondary: "#24201C"
text_primary: "#FAFAF9"
text_muted: "#A8A29E"
border: "#2E2924"
error: "#F87171"
success: "#4ADE80"
heading_font: "Space Grotesk"
body_font: "DM Sans"
heading_weight: 700
letter_spacing: tight
base_scale: 16
fluid_ratio: 1.333
border_radius: 8
border_width: subtle
shadow_style: soft
focus_ring_color: "#F59E0B"
component_style: solid
density: balanced
motion_mode: bezier
reduced_motion: fade-only
emojis_enabled: true
---

# DESIGN.md — Midnight Amber

| Token Name | Hex Code | CSS Variable |
| :--- | :--- | :--- |
| Background | \`#0B0A09\` | \`--color-bg\` |
| Surface / Card | \`#161412\` | \`--color-surface\` |
| Primary Accent | \`#F59E0B\` | \`--color-primary\` |
`

export const SAMPLE_GLOBALS_CSS = `:root {
  --color-bg: #F4F6F8;
  --color-surface: #FFFFFF;
  --color-primary: #0F766E;
  --color-secondary: #E2ECEB;
  --color-text-primary: #0F172A;
  --color-text-muted: #475569;
  --color-border: #CBD5E1;
  --color-error: #DC2626;
  --color-success: #15803D;
  --color-focus-ring: #0F766E;
  --font-heading: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-body: "IBM Plex Sans", system-ui, sans-serif;
  --radius-card: 12px;
  --ease-out: cubic-bezier(0.2, 0.9, 0.3, 1);
}`
