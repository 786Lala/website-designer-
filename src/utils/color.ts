import type {
  ColorMode,
  ColorTokens,
  ContrastAudit,
  ContrastMatrixCell,
  ContrastMatrixResult,
  DesignSystemState,
  OklchColor,
  WcagBadge,
} from '../types/designSystem'

export function isValidHex(value: string): boolean {
  return /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value.trim())
}

export function normalizeHex(value: string): string {
  const cleaned = value.trim().replace(/^#/, '')
  if (/^[0-9A-Fa-f]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    )
  }
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase()
  }
  return '#000000'
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const full = normalizeHex(hex).slice(1)
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex)
  const r = r255 / 255
  const g = g255 / 255
  const b = b255 / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h *= 60
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360
  const sat = Math.max(0, Math.min(100, s)) / 100
  const light = Math.max(0, Math.min(100, l)) / 100

  const c = (1 - Math.abs(2 * light - 1)) * sat
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = light - c / 2

  let r = 0
  let g = 0
  let b = 0

  if (hue < 60) {
    r = c
    g = x
  } else if (hue < 120) {
    r = x
    g = c
  } else if (hue < 180) {
    g = c
    b = x
  } else if (hue < 240) {
    g = x
    b = c
  } else if (hue < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

// ============================================================================
// Pure TypeScript Hex <-> Linear sRGB <-> OKLab <-> OKLCH Converter
// ============================================================================

function srgbChannelToLinear(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function linearChannelToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c))
  const s =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055
  return Math.round(s * 255)
}

export function hexToOklch(hex: string): OklchColor {
  const { r, g, b } = hexToRgb(hex)
  const lr = srgbChannelToLinear(r)
  const lg = srgbChannelToLinear(g)
  const lb = srgbChannelToLinear(b)

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb

  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const C = Math.sqrt(A * A + B * B)
  let H = (Math.atan2(B, A) * 180) / Math.PI
  if (H < 0) H += 360

  return {
    l: Math.max(0, Math.min(1, L)),
    c: C < 0.0001 ? 0 : C,
    h: C < 0.0001 ? 0 : H,
  }
}

function oklchToLinearRgb(l: number, c: number, h: number): [number, number, number] {
  const hr = (h * Math.PI) / 180
  const A = c * Math.cos(hr)
  const B = c * Math.sin(hr)

  const l_ = l + 0.3963377774 * A + 0.2158037573 * B
  const m_ = l - 0.1055613458 * A - 0.0638541728 * B
  const s_ = l - 0.0894841775 * A - 1.291485548 * B

  const l3 = l_ * l_ * l_
  const m3 = m_ * m_ * m_
  const s3 = s_ * s_ * s_

  const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3
  const b = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3

  return [r, g, b]
}

function isInSrgbGamut(r: number, g: number, b: number): boolean {
  const eps = 0.0005
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps
}

export function oklchToHex(oklch: OklchColor): string {
  const L = Math.max(0, Math.min(1, oklch.l))
  const H = ((oklch.h % 360) + 360) % 360
  let C = Math.max(0, oklch.c)

  let [r, g, b] = oklchToLinearRgb(L, C, H)
  if (!isInSrgbGamut(r, g, b)) {
    // Gamut-map by binary searching chroma down while preserving L and H
    let lo = 0
    let hi = C
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2
      const [mr, mg, mb] = oklchToLinearRgb(L, mid, H)
      if (isInSrgbGamut(mr, mg, mb)) {
        lo = mid
      } else {
        hi = mid
      }
    }
    C = lo
    ;[r, g, b] = oklchToLinearRgb(L, C, H)
  }

  return rgbToHex(
    linearChannelToSrgb(r),
    linearChannelToSrgb(g),
    linearChannelToSrgb(b),
  )
}

export function formatOklch(hex: string): string {
  const { l, c, h } = hexToOklch(hex)
  return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${Math.round(h)})`
}

// ============================================================================
// WCAG 2.1 Contrast & APCA (Lc) Perceptual Contrast Scoring
// ============================================================================

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const srgb = c / 255
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1)
  const l2 = getRelativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Pure TypeScript APCA-W3 (0.0.98G-4g) lightness contrast score (Lc).
 * Positive = dark text on light background; negative = light text on dark background.
 */
export function getApcaContrast(textHex: string, bgHex: string): number {
  const txt = hexToRgb(textHex)
  const bg = hexToRgb(bgHex)

  const mainTRC = 2.4
  const Rco = 0.2126729
  const Gco = 0.7151522
  const Bco = 0.072175

  const txtY =
    Math.pow(txt.r / 255, mainTRC) * Rco +
    Math.pow(txt.g / 255, mainTRC) * Gco +
    Math.pow(txt.b / 255, mainTRC) * Bco
  const bgY =
    Math.pow(bg.r / 255, mainTRC) * Rco +
    Math.pow(bg.g / 255, mainTRC) * Gco +
    Math.pow(bg.b / 255, mainTRC) * Bco

  const blkThrs = 0.022
  const blkClmp = 1.414
  const Ytxt = txtY > blkThrs ? txtY : txtY + Math.pow(blkThrs - txtY, blkClmp)
  const Ybg = bgY > blkThrs ? bgY : bgY + Math.pow(blkThrs - bgY, blkClmp)

  if (Math.abs(Ybg - Ytxt) < 0.0005) return 0

  const normBG = 0.56
  const normTXT = 0.57
  const revTXT = 0.62
  const revBG = 0.65
  const scaleBoW = 1.14
  const scaleWoB = 1.14
  const loBoWoffset = 0.027
  const loWoBoffset = 0.027
  const loClip = 0.1

  let sapc = 0
  let output = 0

  if (Ybg > Ytxt) {
    sapc = (Math.pow(Ybg, normBG) - Math.pow(Ytxt, normTXT)) * scaleBoW
    output = sapc < loClip ? 0 : sapc - loBoWoffset
  } else {
    sapc = (Math.pow(Ybg, revBG) - Math.pow(Ytxt, revTXT)) * scaleWoB
    output = sapc > -loClip ? 0 : sapc + loWoBoffset
  }

  return Math.round(output * 100)
}

export function getWcagBadge(ratio: number): WcagBadge {
  if (ratio >= 7.0) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3.0) return 'AA Large'
  return 'Fail'
}

export function getOptimalForeground(bgHex: string): string {
  const whiteContrast = getContrastRatio('#FFFFFF', bgHex)
  const darkContrast = getContrastRatio('#09090B', bgHex)
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#09090B'
}

/**
 * Steps OKLCH Lightness (L) of fgHex while preserving Hue and Chroma
 * until WCAG 2.1 contrast against bgHex reaches at least targetRatio (default 4.5:1).
 */
export function autoFixContrastOklch(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.55,
): string {
  if (getContrastRatio(fgHex, bgHex) >= targetRatio) {
    return normalizeHex(fgHex)
  }

  const fgOklch = hexToOklch(fgHex)
  const bgLum = getRelativeLuminance(bgHex)
  const goLighter = bgLum < 0.35

  let bestHex = fgHex
  let bestRatio = getContrastRatio(fgHex, bgHex)

  // Step L cleanly in 0.01 increments preserving hue and chroma
  const step = goLighter ? 0.01 : -0.01
  let currentL = fgOklch.l

  for (let i = 0; i < 100; i++) {
    currentL = Math.max(0, Math.min(1, currentL + step))
    const candidate = oklchToHex({ l: currentL, c: fgOklch.c, h: fgOklch.h })
    const ratio = getContrastRatio(candidate, bgHex)
    if (ratio > bestRatio) {
      bestRatio = ratio
      bestHex = candidate
    }
    if (ratio >= targetRatio) {
      return candidate
    }
    if (currentL <= 0 || currentL >= 1) break
  }

  // Try opposite polarity if primary direction couldn't reach targetRatio
  const altStep = -step
  currentL = fgOklch.l
  for (let i = 0; i < 100; i++) {
    currentL = Math.max(0, Math.min(1, currentL + altStep))
    const candidate = oklchToHex({ l: currentL, c: fgOklch.c, h: fgOklch.h })
    const ratio = getContrastRatio(candidate, bgHex)
    if (ratio > bestRatio) {
      bestRatio = ratio
      bestHex = candidate
    }
    if (ratio >= targetRatio) {
      return candidate
    }
    if (currentL <= 0 || currentL >= 1) break
  }

  return bestHex
}

export function buildContrastMatrix(colors: ColorTokens): ContrastMatrixResult {
  const rows: { key: keyof ColorTokens; label: string; hex: string }[] = [
    { key: 'textPrimary', label: 'Text Primary', hex: colors.textPrimary },
    { key: 'textMuted', label: 'Text Muted', hex: colors.textMuted },
    { key: 'primary', label: 'Primary Accent', hex: colors.primary },
    { key: 'error', label: 'Error', hex: colors.error },
    { key: 'success', label: 'Success', hex: colors.success },
  ]

  const cols: { key: keyof ColorTokens; label: string; hex: string }[] = [
    { key: 'background', label: 'Background', hex: colors.background },
    { key: 'surface', label: 'Surface / Card', hex: colors.surface },
    { key: 'secondary', label: 'Secondary', hex: colors.secondary },
  ]

  let failingCount = 0
  let totalChecked = 0

  const cells: ContrastMatrixCell[][] = rows.map((row) =>
    cols.map((col) => {
      const isSameToken = row.key === col.key
      const ratio = getContrastRatio(row.hex, col.hex)
      const badge = getWcagBadge(ratio)
      const apcaLc = getApcaContrast(row.hex, col.hex)
      const passesAA = ratio >= 4.5

      if (!isSameToken) {
        totalChecked++
        if (!passesAA) failingCount++
      }

      return {
        fgKey: row.key,
        fgLabel: row.label,
        fgHex: row.hex,
        bgKey: col.key,
        bgLabel: col.label,
        bgHex: col.hex,
        ratio,
        badge,
        apcaLc,
        isSameToken,
        passesAA,
      }
    }),
  )

  return { rows, cols, cells, failingCount, totalChecked }
}

export function evaluateContrast(colors: ColorTokens): ContrastAudit {
  const textOnBg = getContrastRatio(colors.textPrimary, colors.background)
  const textOnSurface = getContrastRatio(colors.textPrimary, colors.surface)
  const mutedOnBg = getContrastRatio(colors.textMuted, colors.background)
  const mutedOnSurface = getContrastRatio(colors.textMuted, colors.surface)

  const checks = [
    {
      label: 'Text / Background',
      ratio: textOnBg,
      passesAA: textOnBg >= 4.5,
      passesAAA: textOnBg >= 7.0,
      passesLarge: textOnBg >= 3.0,
    },
    {
      label: 'Text / Surface',
      ratio: textOnSurface,
      passesAA: textOnSurface >= 4.5,
      passesAAA: textOnSurface >= 7.0,
      passesLarge: textOnSurface >= 3.0,
    },
    {
      label: 'Muted / Background',
      ratio: mutedOnBg,
      passesAA: mutedOnBg >= 4.5,
      passesAAA: mutedOnBg >= 7.0,
      passesLarge: mutedOnBg >= 3.0,
    },
    {
      label: 'Muted / Surface',
      ratio: mutedOnSurface,
      passesAA: mutedOnSurface >= 4.5,
      passesAAA: mutedOnSurface >= 7.0,
      passesLarge: mutedOnSurface >= 3.0,
    },
  ]

  const minPrimary = Math.min(textOnBg, textOnSurface)
  const minMuted = Math.min(mutedOnBg, mutedOnSurface)
  const hasWarning = minPrimary < 4.5 || minMuted < 3.0

  let level: 'AAA' | 'AA' | 'LOW' = 'AA'
  if (minPrimary < 4.5 || minMuted < 3.0) {
    level = 'LOW'
  } else if (minPrimary >= 7.0 && minMuted >= 4.5) {
    level = 'AAA'
  }

  return {
    primaryRatio: textOnBg,
    surfaceRatio: textOnSurface,
    mutedRatio: mutedOnBg,
    hasWarning,
    level,
    checks,
  }
}

export function flipColorMode(
  colors: ColorTokens,
  targetMode: ColorMode,
): ColorTokens {
  const bgHsl = hexToHsl(colors.background)
  const primaryHsl = hexToHsl(colors.primary)
  const tintHue = bgHsl.s > 4 ? bgHsl.h : primaryHsl.h
  const subtleSat = Math.min(bgHsl.s > 4 ? bgHsl.s : 12, 18)

  if (targetMode === 'dark') {
    const adjustedPrimary =
      primaryHsl.l < 22
        ? hslToHex(primaryHsl.h, Math.max(primaryHsl.s, 10), 86)
        : primaryHsl.l < 48
          ? hslToHex(primaryHsl.h, primaryHsl.s, 64)
          : colors.primary

    return {
      background: hslToHex(tintHue, Math.min(subtleSat, 14), 5),
      surface: hslToHex(tintHue, Math.min(subtleSat, 14), 9),
      primary: adjustedPrimary,
      secondary: hslToHex(tintHue, Math.min(subtleSat, 16), 15),
      textPrimary: hslToHex(tintHue, Math.min(subtleSat, 10), 96),
      textMuted: hslToHex(tintHue, Math.min(subtleSat, 10), 62),
      border: hslToHex(tintHue, Math.min(subtleSat, 14), 19),
      error: '#F87171',
      success: '#34D399',
    }
  }

  const adjustedPrimary =
    primaryHsl.l > 80
      ? hslToHex(primaryHsl.h, Math.max(primaryHsl.s, 10), 16)
      : primaryHsl.l > 52
        ? hslToHex(primaryHsl.h, primaryHsl.s, 40)
        : colors.primary

  return {
    background: hslToHex(tintHue, Math.min(subtleSat, 20), 97),
    surface: '#FFFFFF',
    primary: adjustedPrimary,
    secondary: hslToHex(tintHue, Math.min(subtleSat, 22), 93),
    textPrimary: hslToHex(tintHue, Math.min(subtleSat, 18), 9),
    textMuted: hslToHex(tintHue, Math.min(subtleSat, 12), 38),
    border: hslToHex(tintHue, Math.min(subtleSat, 16), 86),
    error: '#DC2626',
    success: '#15803D',
  }
}

interface RandomArchetype {
  label: string
  mode: ColorMode
  build: (
    hue: number,
    current: DesignSystemState,
  ) => Omit<DesignSystemState, 'presetId' | 'customGuardrails' | 'emojis'>
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

const ARCHETYPES: RandomArchetype[] = [
  {
    label: 'Obsidian Tech',
    mode: 'dark',
    build: (hue, current) => {
      const primary = hslToHex(hue, 74, 66)
      return {
        systemName: 'Obsidian Studio',
        mode: 'dark',
        colors: {
          background: hslToHex(hue, 14, 5),
          surface: hslToHex(hue, 14, 9),
          primary,
          secondary: hslToHex(hue, 16, 15),
          textPrimary: hslToHex(hue, 12, 96),
          textMuted: hslToHex(hue, 10, 64),
          border: hslToHex(hue, 15, 19),
          error: '#F87171',
          success: '#34D399',
        },
        typography: {
          ...current.typography,
          headingFont: pick(['Inter', 'Sora', 'Space Grotesk', 'Plus Jakarta Sans']),
          bodyFont: pick(['Inter', 'DM Sans', 'IBM Plex Sans']),
          headingWeight: pick([600, 700]),
          letterSpacing: 'tight',
          baseScale: pick([15, 16]),
        },
        shape: {
          borderRadius: pick([6, 8, 10, 12]),
          borderWidth: 'subtle',
          shadowStyle: pick(['soft', 'flat']),
          focusRing: { color: primary, width: 2, offset: 2 },
        },
        components: {
          style: pick(['solid', 'outline']),
          density: pick(['compact', 'balanced']),
        },
        motion: current.motion,
        guardrails: [
          'no-generic-gradients',
          'high-contrast-minimalism',
          'strict-8px-grid',
          'no-default-tailwind-blue',
          'semantic-css-variables',
        ],
      }
    },
  },
  {
    label: 'Crisp Daylight',
    mode: 'light',
    build: (hue, current) => {
      const primary = hslToHex(hue, 72, 38)
      return {
        systemName: 'Nordic Daylight',
        mode: 'light',
        colors: {
          background: hslToHex(hue, 18, 98),
          surface: '#FFFFFF',
          primary,
          secondary: hslToHex(hue, 24, 93),
          textPrimary: hslToHex(hue, 20, 10),
          textMuted: hslToHex(hue, 12, 38),
          border: hslToHex(hue, 16, 87),
          error: '#DC2626',
          success: '#15803D',
        },
        typography: {
          ...current.typography,
          headingFont: pick(['Plus Jakarta Sans', 'Outfit', 'Manrope', 'Inter']),
          bodyFont: pick(['Inter', 'DM Sans', 'Work Sans']),
          headingWeight: pick([600, 700]),
          letterSpacing: 'tight',
          baseScale: pick([15, 16]),
        },
        shape: {
          borderRadius: pick([8, 10, 12, 16]),
          borderWidth: 'subtle',
          shadowStyle: 'soft',
          focusRing: { color: primary, width: 2, offset: 2 },
        },
        components: {
          style: pick(['solid', 'ghost']),
          density: 'balanced',
        },
        motion: current.motion,
        guardrails: [
          'no-generic-gradients',
          'strict-8px-grid',
          'no-default-tailwind-blue',
          'wcag-aa-contrast',
        ],
      }
    },
  },
  {
    label: 'Warm Editorial',
    mode: 'light',
    build: (hue, current) => {
      const warmHue = pick([24, 34, 15, 42, 148, 350])
      const accentHue = (hue + 140) % 360
      const primary = hslToHex(accentHue, 48, 30)
      return {
        systemName: 'Atelier Paper',
        mode: 'light',
        colors: {
          background: hslToHex(warmHue, 28, 95),
          surface: hslToHex(warmHue, 32, 98),
          primary,
          secondary: hslToHex(warmHue, 24, 88),
          textPrimary: hslToHex(warmHue, 20, 12),
          textMuted: hslToHex(warmHue, 12, 36),
          border: hslToHex(warmHue, 20, 82),
          error: '#B91C1C',
          success: '#166534',
        },
        typography: {
          ...current.typography,
          headingFont: pick(['Playfair Display', 'Fraunces', 'Source Serif 4']),
          bodyFont: pick(['Newsreader', 'Lora', 'DM Sans']),
          headingWeight: pick([600, 700]),
          letterSpacing: 'normal',
          baseScale: pick([16, 17]),
        },
        shape: {
          borderRadius: pick([2, 4, 6, 12]),
          borderWidth: 'subtle',
          shadowStyle: 'flat',
          focusRing: { color: primary, width: 2, offset: 2 },
        },
        components: {
          style: pick(['outline', 'solid']),
          density: 'spacious',
        },
        motion: current.motion,
        guardrails: [
          'no-generic-gradients',
          'high-contrast-minimalism',
          'preserve-font-hierarchy',
          'wcag-aa-contrast',
        ],
      }
    },
  },
  {
    label: 'Neo-Brutalist Poster',
    mode: 'light',
    build: (hue, current) => {
      const secondaryHue = (hue + 52) % 360
      const primary = hslToHex(hue, 84, 40)
      return {
        systemName: 'Brutalist Press',
        mode: 'light',
        colors: {
          background: hslToHex(46, 60, 97),
          surface: '#FFFFFF',
          primary,
          secondary: hslToHex(secondaryHue, 90, 78),
          textPrimary: '#111111',
          textMuted: '#404040',
          border: '#111111',
          error: '#B91C1C',
          success: '#15803D',
        },
        typography: {
          ...current.typography,
          headingFont: pick(['Space Grotesk', 'Syne', 'Archivo', 'Bricolage Grotesque']),
          bodyFont: pick(['DM Sans', 'IBM Plex Mono', 'Space Grotesk']),
          headingWeight: pick([700, 800]),
          letterSpacing: 'tight',
          baseScale: 16,
        },
        shape: {
          borderRadius: pick([0, 2, 4]),
          borderWidth: 'bold',
          shadowStyle: 'hard',
          focusRing: { color: primary, width: 3, offset: 2 },
        },
        components: {
          style: 'hard-shadow',
          density: pick(['balanced', 'spacious']),
        },
        motion: current.motion,
        guardrails: [
          'no-generic-gradients',
          'no-default-tailwind-blue',
          'consistent-elevation',
          'preserve-font-hierarchy',
        ],
      }
    },
  },
  {
    label: 'Deep Signal Console',
    mode: 'dark',
    build: (hue, current) => {
      const primary = hslToHex(hue, 76, 60)
      return {
        systemName: 'Signal Console',
        mode: 'dark',
        colors: {
          background: hslToHex(hue, 22, 6),
          surface: hslToHex(hue, 20, 10),
          primary,
          secondary: hslToHex(hue, 22, 16),
          textPrimary: hslToHex(hue, 20, 95),
          textMuted: hslToHex(hue, 12, 64),
          border: hslToHex(hue, 20, 20),
          error: '#F87171',
          success: '#34D399',
        },
        typography: {
          ...current.typography,
          headingFont: pick(['Space Grotesk', 'Sora', 'Archivo']),
          bodyFont: pick(['JetBrains Mono', 'IBM Plex Mono', 'IBM Plex Sans']),
          headingWeight: 700,
          letterSpacing: pick(['normal', 'wide']),
          baseScale: pick([14, 15]),
        },
        shape: {
          borderRadius: pick([2, 4, 6]),
          borderWidth: 'subtle',
          shadowStyle: 'flat',
          focusRing: { color: primary, width: 2, offset: 2 },
        },
        components: {
          style: pick(['outline', 'solid']),
          density: 'compact',
        },
        motion: current.motion,
        guardrails: [
          'no-generic-gradients',
          'strict-8px-grid',
          'semantic-css-variables',
          'consistent-elevation',
        ],
      }
    },
  },
]

export function generateHarmoniousDesignSystem(
  current: DesignSystemState,
): DesignSystemState {
  const curatedHues = [8, 22, 36, 146, 164, 186, 250, 272, 330, 348, 198, 44]
  const baseHue = (pick(curatedHues) + Math.floor(Math.random() * 14 - 7) + 360) % 360
  const archetype = pick(ARCHETYPES)
  const generated = archetype.build(baseHue, current)

  return {
    presetId: 'custom',
    ...generated,
    emojis: current.emojis,
    customGuardrails: current.customGuardrails,
  }
}
