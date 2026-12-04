import type {
  ColorMode,
  ColorTokens,
  ContrastAudit,
  DesignSystemState,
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

export function getOptimalForeground(bgHex: string): string {
  const whiteContrast = getContrastRatio('#FFFFFF', bgHex)
  const darkContrast = getContrastRatio('#09090B', bgHex)
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#09090B'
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
        ? hslToHex(primaryHsl.h, Math.max(primaryHsl.s, 10), 88)
        : primaryHsl.l < 42
          ? hslToHex(primaryHsl.h, primaryHsl.s, 58)
          : colors.primary

    return {
      background: hslToHex(tintHue, Math.min(subtleSat, 14), 5),
      surface: hslToHex(tintHue, Math.min(subtleSat, 14), 9),
      primary: adjustedPrimary,
      secondary: hslToHex(tintHue, Math.min(subtleSat, 16), 15),
      textPrimary: hslToHex(tintHue, Math.min(subtleSat, 10), 96),
      textMuted: hslToHex(tintHue, Math.min(subtleSat, 10), 60),
      border: hslToHex(tintHue, Math.min(subtleSat, 14), 18),
    }
  }

  const adjustedPrimary =
    primaryHsl.l > 82
      ? hslToHex(primaryHsl.h, Math.max(primaryHsl.s, 10), 14)
      : primaryHsl.l > 65
        ? hslToHex(primaryHsl.h, primaryHsl.s, 45)
        : colors.primary

  return {
    background: hslToHex(tintHue, Math.min(subtleSat, 20), 97),
    surface: '#FFFFFF',
    primary: adjustedPrimary,
    secondary: hslToHex(tintHue, Math.min(subtleSat, 22), 93),
    textPrimary: hslToHex(tintHue, Math.min(subtleSat, 18), 9),
    textMuted: hslToHex(tintHue, Math.min(subtleSat, 12), 42),
    border: hslToHex(tintHue, Math.min(subtleSat, 16), 86),
  }
}

interface RandomArchetype {
  label: string
  mode: ColorMode
  build: (hue: number) => Omit<DesignSystemState, 'presetId' | 'customGuardrails' | 'emojis'>
}

const ARCHETYPES: RandomArchetype[] = [
  {
    label: 'Obsidian Tech',
    mode: 'dark',
    build: (hue) => ({
      systemName: 'Obsidian Studio',
      mode: 'dark',
      colors: {
        background: hslToHex(hue, 14, 5),
        surface: hslToHex(hue, 14, 9),
        primary: hslToHex(hue, 78, 60),
        secondary: hslToHex(hue, 16, 15),
        textPrimary: hslToHex(hue, 12, 96),
        textMuted: hslToHex(hue, 10, 62),
        border: hslToHex(hue, 15, 19),
      },
      typography: {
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
      },
      components: {
        style: pick(['solid', 'outline']),
        density: pick(['compact', 'balanced']),
      },
      guardrails: [
        'no-generic-gradients',
        'high-contrast-minimalism',
        'strict-8px-grid',
        'no-default-tailwind-blue',
        'semantic-css-variables',
      ],
    }),
  },
  {
    label: 'Crisp Daylight',
    mode: 'light',
    build: (hue) => ({
      systemName: 'Nordic Daylight',
      mode: 'light',
      colors: {
        background: hslToHex(hue, 18, 98),
        surface: '#FFFFFF',
        primary: hslToHex(hue, 72, 44),
        secondary: hslToHex(hue, 24, 93),
        textPrimary: hslToHex(hue, 20, 10),
        textMuted: hslToHex(hue, 12, 42),
        border: hslToHex(hue, 16, 87),
      },
      typography: {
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
      },
      components: {
        style: pick(['solid', 'ghost']),
        density: 'balanced',
      },
      guardrails: [
        'no-generic-gradients',
        'strict-8px-grid',
        'no-default-tailwind-blue',
        'wcag-aa-contrast',
      ],
    }),
  },
  {
    label: 'Warm Editorial',
    mode: 'light',
    build: (hue) => {
      const warmHue = pick([24, 34, 15, 42, 148, 350])
      const accentHue = (hue + 140) % 360
      return {
        systemName: 'Atelier Paper',
        mode: 'light',
        colors: {
          background: hslToHex(warmHue, 28, 95),
          surface: hslToHex(warmHue, 32, 98),
          primary: hslToHex(accentHue, 48, 32),
          secondary: hslToHex(warmHue, 24, 88),
          textPrimary: hslToHex(warmHue, 20, 12),
          textMuted: hslToHex(warmHue, 12, 42),
          border: hslToHex(warmHue, 20, 82),
        },
        typography: {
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
        },
        components: {
          style: pick(['outline', 'solid']),
          density: 'spacious',
        },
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
    build: (hue) => {
      const secondaryHue = (hue + 52) % 360
      return {
        systemName: 'Brutalist Press',
        mode: 'light',
        colors: {
          background: hslToHex(46, 60, 97),
          surface: '#FFFFFF',
          primary: hslToHex(hue, 88, 50),
          secondary: hslToHex(secondaryHue, 92, 62),
          textPrimary: '#111111',
          textMuted: '#454545',
          border: '#111111',
        },
        typography: {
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
        },
        components: {
          style: 'hard-shadow',
          density: pick(['balanced', 'spacious']),
        },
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
    build: (hue) => ({
      systemName: 'Signal Console',
      mode: 'dark',
      colors: {
        background: hslToHex(hue, 22, 6),
        surface: hslToHex(hue, 20, 10),
        primary: hslToHex(hue, 76, 54),
        secondary: hslToHex(hue, 22, 16),
        textPrimary: hslToHex(hue, 20, 95),
        textMuted: hslToHex(hue, 12, 60),
        border: hslToHex(hue, 20, 20),
      },
      typography: {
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
      },
      components: {
        style: pick(['outline', 'solid']),
        density: 'compact',
      },
      guardrails: [
        'no-generic-gradients',
        'strict-8px-grid',
        'semantic-css-variables',
        'consistent-elevation',
      ],
    }),
  },
]

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export function generateHarmoniousDesignSystem(
  current: DesignSystemState,
): DesignSystemState {
  // Choose an interesting accent hue avoiding raw generic Tailwind blue (215-225)
  const curatedHues = [8, 22, 36, 146, 164, 186, 250, 272, 330, 348, 198, 44]
  const baseHue = (pick(curatedHues) + Math.floor(Math.random() * 14 - 7) + 360) % 360
  const archetype = pick(ARCHETYPES)
  const generated = archetype.build(baseHue)

  return {
    presetId: 'custom',
    ...generated,
    emojis: current.emojis,
    customGuardrails: current.customGuardrails,
  }
}
