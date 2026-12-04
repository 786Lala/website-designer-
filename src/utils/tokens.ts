import type { CSSProperties } from 'react'
import type {
  BorderWidthPreset,
  DesignSystemState,
  LetterSpacingPreset,
  PaddingDensityPreset,
  ShadowStylePreset,
} from '../types/designSystem'
import { getOptimalForeground, hexToRgba } from './color'
import { getFontCssStack } from './fonts'
import { getActiveDurationMs, getActiveEasingCss } from './motion'
import { computeFluidTypeScale } from './typography'

export function getBorderWidthPx(preset: BorderWidthPreset): string {
  switch (preset) {
    case 'none':
      return '0px'
    case 'subtle':
      return '1px'
    case 'bold':
      return '2px'
  }
}

export function getTrackingEm(preset: LetterSpacingPreset): string {
  switch (preset) {
    case 'tight':
      return '-0.03em'
    case 'normal':
      return '0em'
    case 'wide':
      return '0.04em'
  }
}

export function getTrackingTailwind(preset: LetterSpacingPreset): string {
  switch (preset) {
    case 'tight':
      return 'tracking-tight (-0.03em)'
    case 'normal':
      return 'tracking-normal (0em)'
    case 'wide':
      return 'tracking-wide (0.04em)'
  }
}

export function getShadowCss(
  style: ShadowStylePreset,
  mode: 'dark' | 'light',
  borderHex: string,
): string {
  if (style === 'flat') return 'none'
  if (style === 'soft') {
    return mode === 'dark'
      ? '0 10px 30px -10px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.35)'
      : '0 10px 28px -8px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)'
  }
  const hardColor = mode === 'dark' ? borderHex : '#111111'
  return `4px 4px 0px 0px ${hardColor}`
}

export function getDensityMetrics(density: PaddingDensityPreset) {
  switch (density) {
    case 'compact':
      return {
        btnPy: '0.45rem',
        btnPx: '0.875rem',
        inputPy: '0.45rem',
        inputPx: '0.75rem',
        cardPad: '1rem',
        twBtn: 'px-3.5 py-2 text-xs',
        twInput: 'px-3 py-2 text-sm',
        twCard: 'p-4',
        label: 'Compact (tight utility density)',
      }
    case 'balanced':
      return {
        btnPy: '0.625rem',
        btnPx: '1.125rem',
        inputPy: '0.625rem',
        inputPx: '0.875rem',
        cardPad: '1.35rem',
        twBtn: 'px-4 py-2.5 text-sm',
        twInput: 'px-3.5 py-2.5 text-sm',
        twCard: 'p-6',
        label: 'Balanced (standard product density)',
      }
    case 'spacious':
      return {
        btnPy: '0.8rem',
        btnPx: '1.5rem',
        inputPy: '0.75rem',
        inputPx: '1rem',
        cardPad: '1.75rem',
        twBtn: 'px-6 py-3 text-sm',
        twInput: 'px-4 py-3 text-base',
        twCard: 'p-7',
        label: 'Spacious (editorial breathing room)',
      }
  }
}

export function getComputedRadii(baseRadius: number) {
  const card = baseRadius
  const btn = baseRadius >= 20 ? 9999 : Math.max(0, Math.min(baseRadius, 18))
  const input = Math.max(0, Math.min(baseRadius, 14))
  const badge = baseRadius >= 16 ? 9999 : Math.max(0, Math.min(Math.round(baseRadius * 0.75), 12))
  return { card, btn, input, badge }
}

export function computePreviewCssVars(state: DesignSystemState): CSSProperties {
  const primaryFg = getOptimalForeground(state.colors.primary)
  const secondaryFg = getOptimalForeground(state.colors.secondary)
  const errorFg = getOptimalForeground(state.colors.error)
  const successFg = getOptimalForeground(state.colors.success)
  const borderWidth = getBorderWidthPx(state.shape.borderWidth)
  const tracking = getTrackingEm(state.typography.letterSpacing)
  const shadow = getShadowCss(state.shape.shadowStyle, state.mode, state.colors.border)
  const density = getDensityMetrics(state.components.density)
  const radii = getComputedRadii(state.shape.borderRadius)
  const hardBorder = state.mode === 'dark' ? state.colors.textPrimary : '#111111'
  const hardShadowColor = state.mode === 'dark' ? state.colors.border : '#111111'
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)
  const stepMap = Object.fromEntries(fluidSteps.map((s) => [s.id, s.clampCqi]))

  const btnShadow =
    state.shape.shadowStyle === 'soft' && state.components.style === 'solid'
      ? state.mode === 'dark'
        ? `0 4px 14px -2px ${hexToRgba(state.colors.primary, 0.35)}`
        : `0 4px 12px -2px ${hexToRgba(state.colors.primary, 0.24)}`
      : 'none'

  return {
    '--ds-bg': state.colors.background,
    '--ds-surface': state.colors.surface,
    '--ds-primary': state.colors.primary,
    '--ds-primary-fg': primaryFg,
    '--ds-primary-soft': hexToRgba(state.colors.primary, state.mode === 'dark' ? 0.16 : 0.1),
    '--ds-primary-ring': hexToRgba(state.shape.focusRing.color, state.mode === 'dark' ? 0.32 : 0.22),
    '--ds-secondary': state.colors.secondary,
    '--ds-secondary-fg': secondaryFg,
    '--ds-text': state.colors.textPrimary,
    '--ds-text-muted': state.colors.textMuted,
    '--ds-border': state.colors.border,
    '--ds-error': state.colors.error,
    '--ds-error-fg': errorFg,
    '--ds-error-soft': hexToRgba(state.colors.error, state.mode === 'dark' ? 0.16 : 0.1),
    '--ds-success': state.colors.success,
    '--ds-success-fg': successFg,
    '--ds-success-soft': hexToRgba(state.colors.success, state.mode === 'dark' ? 0.16 : 0.1),
    '--ds-focus-ring-color': state.shape.focusRing.color,
    '--ds-focus-ring-width': `${state.shape.focusRing.width}px`,
    '--ds-focus-ring-offset': `${state.shape.focusRing.offset}px`,
    '--ds-font-heading': getFontCssStack(state.typography.headingFont),
    '--ds-font-body': getFontCssStack(state.typography.bodyFont),
    '--ds-heading-weight': String(state.typography.headingWeight),
    '--ds-heading-tracking': tracking,
    '--ds-base-size': `${state.typography.baseScale}px`,
    '--ds-text-h1': stepMap.h1,
    '--ds-text-h2': stepMap.h2,
    '--ds-text-h3': stepMap.h3,
    '--ds-text-body': stepMap.body,
    '--ds-text-small': stepMap.small,
    '--ds-radius-card': `${radii.card}px`,
    '--ds-radius-btn': radii.btn === 9999 ? '9999px' : `${radii.btn}px`,
    '--ds-radius-input': `${radii.input}px`,
    '--ds-radius-badge': radii.badge === 9999 ? '9999px' : `${radii.badge}px`,
    '--ds-border-width': borderWidth,
    '--ds-btn-border-width': state.shape.borderWidth === 'none' ? '1px' : borderWidth,
    '--ds-shadow': shadow,
    '--ds-btn-shadow': btnShadow,
    '--ds-btn-py': density.btnPy,
    '--ds-btn-px': density.btnPx,
    '--ds-input-py': density.inputPy,
    '--ds-input-px': density.inputPx,
    '--ds-card-pad': density.cardPad,
    '--ds-hard-border': hardBorder,
    '--ds-hard-shadow-color': hardShadowColor,
    '--ds-ease': getActiveEasingCss(state.motion),
    '--ds-duration': `${getActiveDurationMs(state.motion)}ms`,
  } as CSSProperties
}
