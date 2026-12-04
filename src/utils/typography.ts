import type { FluidScaleConfig, ModularRatio } from '../types/designSystem'

export interface FluidTypeStep {
  id: 'h1' | 'h2' | 'h3' | 'body' | 'small'
  label: string
  cssVar: string
  minRem: number
  maxRem: number
  clampVw: string
  clampCqi: string
}

export const MODULAR_RATIOS: { value: ModularRatio; label: string }[] = [
  { value: 1.2, label: 'Minor Third (1.2)' },
  { value: 1.25, label: 'Major Third (1.25)' },
  { value: 1.333, label: 'Perfect Fourth (1.333)' },
  { value: 1.618, label: 'Golden Ratio (1.618)' },
]

function roundTo(n: number, decimals = 3): number {
  const factor = Math.pow(10, decimals)
  return Math.round(n * factor) / factor
}

function buildClamp(
  minPx: number,
  maxPx: number,
  minVw: number,
  maxVw: number,
  unit: 'vw' | 'cqi',
): { minRem: number; maxRem: number; formula: string } {
  const safeMinVw = Math.max(280, minVw)
  const safeMaxVw = Math.max(safeMinVw + 100, maxVw)

  const minRem = roundTo(minPx / 16, 3)
  const maxRem = roundTo(maxPx / 16, 3)

  if (Math.abs(maxPx - minPx) < 0.25) {
    return { minRem, maxRem: minRem, formula: `${minRem}rem` }
  }

  const slope = (maxPx - minPx) / (safeMaxVw - safeMinVw)
  const slopeUnit = roundTo(slope * 100, 3)
  const interceptRem = roundTo((minPx - slope * safeMinVw) / 16, 3)

  const sign = interceptRem >= 0 ? '+' : '-'
  const absIntercept = Math.abs(interceptRem)
  const preferred =
    absIntercept < 0.001
      ? `${slopeUnit}${unit}`
      : `${interceptRem}rem ${sign === '+' ? '+' : '+'} ${slopeUnit}${unit}`

  const cleanPreferred =
    absIntercept < 0.001
      ? `${slopeUnit}${unit}`
      : `${roundTo(interceptRem, 3)}rem + ${slopeUnit}${unit}`

  const lower = Math.min(minRem, maxRem)
  const upper = Math.max(minRem, maxRem)

  void preferred
  return {
    minRem: lower,
    maxRem: upper,
    formula: `clamp(${lower}rem, ${cleanPreferred}, ${upper}rem)`,
  }
}

export function computeFluidTypeScale(
  fluid: FluidScaleConfig,
  staticBasePx: number,
): FluidTypeStep[] {
  const ratio = fluid.ratio
  // Milder ratio at mobile so H1 stays clean on 375px viewports
  const minRatio = 1 + (ratio - 1) * 0.72

  const steps: {
    id: FluidTypeStep['id']
    label: string
    cssVar: string
    power: number
  }[] = [
    { id: 'h1', label: 'H1', cssVar: '--text-h1', power: 3 },
    { id: 'h2', label: 'H2', cssVar: '--text-h2', power: 2 },
    { id: 'h3', label: 'H3', cssVar: '--text-h3', power: 1 },
    { id: 'body', label: 'Body', cssVar: '--text-body', power: 0 },
    { id: 'small', label: 'Small', cssVar: '--text-small', power: -0.75 },
  ]

  return steps.map((s) => {
    if (!fluid.enabled) {
      const px =
        s.power === 0
          ? staticBasePx
          : s.power > 0
            ? staticBasePx * Math.pow(ratio, s.power)
            : staticBasePx * 0.84
      const rem = roundTo(Math.min(px, 68) / 16, 3)
      return {
        id: s.id,
        label: s.label,
        cssVar: s.cssVar,
        minRem: rem,
        maxRem: rem,
        clampVw: `${rem}rem`,
        clampCqi: `${rem}rem`,
      }
    }

    const minPxRaw =
      s.power === 0
        ? fluid.minBasePx
        : s.power > 0
          ? fluid.minBasePx * Math.pow(minRatio, s.power)
          : fluid.minBasePx * 0.85
    const maxPxRaw =
      s.power === 0
        ? fluid.maxBasePx
        : s.power > 0
          ? fluid.maxBasePx * Math.pow(ratio, s.power)
          : fluid.maxBasePx * 0.86

    // Cap extreme golden-ratio H1 slightly for sane web layouts
    const minPx = Math.max(11, Math.min(minPxRaw, 44))
    const maxPx = Math.max(minPx, Math.min(maxPxRaw, 72))

    const vw = buildClamp(minPx, maxPx, fluid.minViewport, fluid.maxViewport, 'vw')
    const cqi = buildClamp(minPx, maxPx, fluid.minViewport, fluid.maxViewport, 'cqi')

    return {
      id: s.id,
      label: s.label,
      cssVar: s.cssVar,
      minRem: vw.minRem,
      maxRem: vw.maxRem,
      clampVw: vw.formula,
      clampCqi: cqi.formula,
    }
  })
}
