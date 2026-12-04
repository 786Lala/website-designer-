import type { MotionTokens, SpringPhysicsConfig } from '../types/designSystem'

/**
 * Closed-form solution for a unit step damped harmonic oscillator starting at x(0)=0, v(0)=0, target=1.
 * m*x'' + c*x' + k*(x - 1) = 0
 */
export function solveSpringPosition(
  tSeconds: number,
  { stiffness: k, damping: c, mass: m }: SpringPhysicsConfig,
): number {
  if (tSeconds <= 0) return 0
  const omega0 = Math.sqrt(k / m)
  const zeta = c / (2 * Math.sqrt(k * m))

  if (zeta < 1) {
    // Underdamped (oscillatory)
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta)
    const env = Math.exp(-zeta * omega0 * tSeconds)
    return 1 - env * (Math.cos(omegaD * tSeconds) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * tSeconds))
  }

  if (Math.abs(zeta - 1) < 1e-4) {
    // Critically damped
    return 1 - (1 + omega0 * tSeconds) * Math.exp(-omega0 * tSeconds)
  }

  // Overdamped
  const root = Math.sqrt(zeta * zeta - 1)
  const r1 = -omega0 * (zeta - root)
  const r2 = -omega0 * (zeta + root)
  const c1 = r2 / (r2 - r1)
  const c2 = -r1 / (r2 - r1)
  return 1 - (c1 * Math.exp(r1 * tSeconds) + c2 * Math.exp(r2 * tSeconds))
}

export function getSpringMetrics(spring: SpringPhysicsConfig): {
  dampingRatio: number
  regime: 'Underdamped (Bouncy)' | 'Critically Damped' | 'Overdamped (Smooth)'
  settlingMs: number
  peakOvershootPct: number
} {
  const { stiffness: k, damping: c, mass: m } = spring
  const zeta = c / (2 * Math.sqrt(k * m))

  let peak = 1
  let settlingSec = 0.25
  const maxT = 2.0
  const step = 0.005

  for (let t = 0; t <= maxT; t += step) {
    const pos = solveSpringPosition(t, spring)
    if (pos > peak) peak = pos
    if (Math.abs(1 - pos) > 0.008) {
      settlingSec = t + step
    }
  }

  const regime =
    zeta < 0.96
      ? 'Underdamped (Bouncy)'
      : zeta <= 1.04
        ? 'Critically Damped'
        : 'Overdamped (Smooth)'

  return {
    dampingRatio: Math.round(zeta * 100) / 100,
    regime,
    settlingMs: Math.max(160, Math.min(1800, Math.round(settlingSec * 1000))),
    peakOvershootPct: Math.max(0, Math.round((peak - 1) * 100)),
  }
}

export function generateSpringSvgPoints(
  spring: SpringPhysicsConfig,
  width: number,
  height: number,
  padX = 12,
  padTop = 26,
  padBottom = 14,
  samples = 80,
): string {
  const { settlingMs } = getSpringMetrics(spring)
  const totalSec = Math.max(0.55, Math.min(1.6, (settlingMs * 1.15) / 1000))
  const innerW = width - padX * 2
  const innerH = height - padTop - padBottom

  const parts: string[] = []
  for (let i = 0; i <= samples; i++) {
    const frac = i / samples
    const t = frac * totalSec
    const val = solveSpringPosition(t, spring)
    // Map val=0 to bottom, val=1 to target line, allow up to 1.4 overshoot
    const x = padX + frac * innerW
    const y = height - padBottom - val * innerH
    const clampedY = Math.max(4, Math.min(height - 4, y))
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${clampedY.toFixed(1)}`)
  }
  return parts.join(' ')
}

export function generateSpringLinearCss(spring: SpringPhysicsConfig, points = 24): string {
  const { settlingMs } = getSpringMetrics(spring)
  const totalSec = settlingMs / 1000
  const vals: string[] = []
  for (let i = 0; i <= points; i++) {
    const t = (i / points) * totalSec
    const pos = i === points ? 1 : solveSpringPosition(t, spring)
    vals.push(pos.toFixed(3))
  }
  return `linear(${vals.join(', ')})`
}

export function getBezierString(bezier: [number, number, number, number]): string {
  return `cubic-bezier(${bezier.map((v) => Number(v.toFixed(2))).join(', ')})`
}

export function getActiveDurationMs(motion: MotionTokens): number {
  if (motion.mode === 'spring') {
    return getSpringMetrics(motion.spring).settlingMs
  }
  return motion.durations[motion.durationPreset]
}

export function getActiveEasingCss(motion: MotionTokens): string {
  if (motion.mode === 'spring') {
    return generateSpringLinearCss(motion.spring, 20)
  }
  return getBezierString(motion.bezier)
}
