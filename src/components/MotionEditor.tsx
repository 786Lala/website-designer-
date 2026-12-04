import { useRef, useState } from 'react'
import { Play } from 'lucide-react'
import type {
  DurationPreset,
  MotionTokens,
  ReducedMotionStrategy,
} from '../types/designSystem'
import {
  generateSpringSvgPoints,
  getActiveDurationMs,
  getActiveEasingCss,
  getBezierString,
  getSpringMetrics,
} from '../utils/motion'

interface MotionEditorProps {
  motion: MotionTokens
  primaryColor: string
  onUpdateMotion: (partial: Partial<MotionTokens>) => void
}

const SVG_W = 244
const SVG_H = 136
const PAD_X = 16
const PAD_Y = 20
const INNER_W = SVG_W - PAD_X * 2
const INNER_H = SVG_H - PAD_Y * 2

function normToSvgX(x: number): number {
  return PAD_X + x * INNER_W
}

function normToSvgY(y: number): number {
  return SVG_H - PAD_Y - y * INNER_H
}

function svgToNorm(clientX: number, clientY: number, rect: DOMRect): [number, number] {
  const sx = ((clientX - rect.left) / rect.width) * SVG_W
  const sy = ((clientY - rect.top) / rect.height) * SVG_H
  const nx = Math.max(0, Math.min(1, (sx - PAD_X) / INNER_W))
  const ny = Math.max(-0.35, Math.min(1.35, (SVG_H - PAD_Y - sy) / INNER_H))
  return [Math.round(nx * 100) / 100, Math.round(ny * 100) / 100]
}

const BEZIER_PRESETS: { label: string; values: [number, number, number, number] }[] = [
  { label: 'Ease Out', values: [0.23, 1, 0.32, 1] },
  { label: 'Snappy', values: [0.16, 1, 0.3, 1] },
  { label: 'Overshoot', values: [0.34, 1.32, 0.64, 1] },
]

export function MotionEditor({
  motion,
  primaryColor,
  onUpdateMotion,
}: MotionEditorProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null)
  const [sandboxActive, setSandboxActive] = useState(false)
  const [triggerCount, setTriggerCount] = useState(0)

  const [x1, y1, x2, y2] = motion.bezier
  const p0x = normToSvgX(0)
  const p0y = normToSvgY(0)
  const p1x = normToSvgX(x1)
  const p1y = normToSvgY(y1)
  const p2x = normToSvgX(x2)
  const p2y = normToSvgY(y2)
  const p3x = normToSvgX(1)
  const p3y = normToSvgY(1)

  const springMetrics = getSpringMetrics(motion.spring)
  const springPath = generateSpringSvgPoints(motion.spring, SVG_W, SVG_H, 14, 24, 16)
  const activeEase = getActiveEasingCss(motion)
  const activeDuration = getActiveDurationMs(motion)

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const [nx, ny] = svgToNorm(e.clientX, e.clientY, rect)
    if (draggingHandle === 1) {
      onUpdateMotion({ bezier: [nx, ny, x2, y2] })
    } else {
      onUpdateMotion({ bezier: [x1, y1, nx, ny] })
    }
  }

  const handleTriggerAll = () => {
    setTriggerCount((c) => c + 1)
    setSandboxActive(false)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setSandboxActive(true)
        window.setTimeout(() => setSandboxActive(false), Math.max(700, activeDuration + 420))
      })
    })
  }

  return (
    <div className="space-y-3">
      {/* Mode Toggle: Bezier vs Spring */}
      <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
        <button
          type="button"
          aria-pressed={motion.mode === 'bezier'}
          onClick={() => onUpdateMotion({ mode: 'bezier' })}
          className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
            motion.mode === 'bezier'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Cubic-Bezier
        </button>
        <button
          type="button"
          aria-pressed={motion.mode === 'spring'}
          onClick={() => onUpdateMotion({ mode: 'spring' })}
          className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
            motion.mode === 'spring'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Spring Physics
        </button>
      </div>

      {motion.mode === 'bezier' ? (
        <div className="space-y-2">
          <div className="rounded-md bg-[#0a0a0d] border border-zinc-800 p-1.5">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-[136px] select-none touch-none"
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingHandle(null)}
              onPointerCancel={() => setDraggingHandle(null)}
              aria-label="Interactive cubic-bezier curve editor"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <g key={t}>
                  <line
                    x1={normToSvgX(t)}
                    y1={PAD_Y}
                    x2={normToSvgX(t)}
                    y2={SVG_H - PAD_Y}
                    stroke="#27272a"
                    strokeWidth="0.75"
                  />
                  <line
                    x1={PAD_X}
                    y1={normToSvgY(t)}
                    x2={SVG_W - PAD_X}
                    y2={normToSvgY(t)}
                    stroke="#27272a"
                    strokeWidth="0.75"
                  />
                </g>
              ))}

              {/* Linear reference diagonal */}
              <line
                x1={p0x}
                y1={p0y}
                x2={p3x}
                y2={p3y}
                stroke="#3f3f46"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Control arm lines */}
              <line x1={p0x} y1={p0y} x2={p1x} y2={p1y} stroke="#71717a" strokeWidth="1.25" />
              <line x1={p3x} y1={p3y} x2={p2x} y2={p2y} stroke="#71717a" strokeWidth="1.25" />

              {/* Active cubic-bezier curve */}
              <path
                d={`M ${p0x} ${p0y} C ${p1x} ${p1y}, ${p2x} ${p2y}, ${p3x} ${p3y}`}
                fill="none"
                stroke={primaryColor}
                strokeWidth="2.25"
                strokeLinecap="round"
              />

              {/* Endpoints */}
              <circle cx={p0x} cy={p0y} r="3" fill="#a1a1aa" />
              <circle cx={p3x} cy={p3y} r="3" fill="#a1a1aa" />

              {/* Draggable Handle P1 */}
              <circle
                cx={p1x}
                cy={p1y}
                r="6.5"
                fill="#fafafa"
                stroke={primaryColor}
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  setDraggingHandle(1)
                }}
              />

              {/* Draggable Handle P2 */}
              <circle
                cx={p2x}
                cy={p2y}
                r="6.5"
                fill="#fafafa"
                stroke="#e4e4e7"
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  setDraggingHandle(2)
                }}
              />
            </svg>
          </div>

          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800">
            <code className="text-[10px] font-mono text-zinc-200 truncate">
              {getBezierString(motion.bezier)}
            </code>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {BEZIER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onUpdateMotion({ bezier: preset.values })}
                className="studio-press h-6 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-medium text-zinc-300 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Spring Oscillation Curve SVG */}
          <div className="rounded-md bg-[#0a0a0d] border border-zinc-800 p-1.5">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-[126px]"
              aria-label="Spring harmonic oscillator curve"
            >
              {/* Target equilibrium line (y = 1.0) */}
              <line
                x1={14}
                y1={24}
                x2={SVG_W - 14}
                y2={24}
                stroke="#3f3f46"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {/* Baseline (y = 0) */}
              <line
                x1={14}
                y1={SVG_H - 16}
                x2={SVG_W - 14}
                y2={SVG_H - 16}
                stroke="#27272a"
                strokeWidth="1"
              />
              <path
                d={springPath}
                fill="none"
                stroke={primaryColor}
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <text x="16" y="16" fill="#71717a" fontSize="9" fontFamily="JetBrains Mono, monospace">
                target (1.0)
              </text>
              <text
                x={SVG_W - 16}
                y="16"
                textAnchor="end"
                fill="#a1a1aa"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                ~{springMetrics.settlingMs}ms
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-400 px-0.5 tabular-nums">
            <span>{springMetrics.regime}</span>
            <span>
              ζ={springMetrics.dampingRatio} · +{springMetrics.peakOvershootPct}% overshoot
            </span>
          </div>

          {/* Stiffness */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums">
              <label htmlFor="spring-stiffness" className="text-zinc-400">
                Stiffness
              </label>
              <span className="text-zinc-200">{motion.spring.stiffness}</span>
            </div>
            <input
              id="spring-stiffness"
              type="range"
              min={50}
              max={500}
              step={10}
              value={motion.spring.stiffness}
              onChange={(e) =>
                onUpdateMotion({
                  spring: { ...motion.spring, stiffness: Number(e.target.value) },
                })
              }
              className="studio-range"
            />
          </div>

          {/* Damping */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums">
              <label htmlFor="spring-damping" className="text-zinc-400">
                Damping
              </label>
              <span className="text-zinc-200">{motion.spring.damping}</span>
            </div>
            <input
              id="spring-damping"
              type="range"
              min={5}
              max={50}
              step={1}
              value={motion.spring.damping}
              onChange={(e) =>
                onUpdateMotion({
                  spring: { ...motion.spring, damping: Number(e.target.value) },
                })
              }
              className="studio-range"
            />
          </div>

          {/* Mass */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums">
              <label htmlFor="spring-mass" className="text-zinc-400">
                Mass
              </label>
              <span className="text-zinc-200">{motion.spring.mass.toFixed(1)}</span>
            </div>
            <input
              id="spring-mass"
              type="range"
              min={0.5}
              max={3}
              step={0.1}
              value={motion.spring.mass}
              onChange={(e) =>
                onUpdateMotion({
                  spring: { ...motion.spring, mass: Number(e.target.value) },
                })
              }
              className="studio-range"
            />
          </div>
        </div>
      )}

      {/* Duration Presets */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-zinc-400 block">Duration Preset</span>
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
          {(
            [
              { id: 'fast', label: `Fast ${motion.durations.fast}ms` },
              { id: 'normal', label: `Normal ${motion.durations.normal}ms` },
              { id: 'slow', label: `Slow ${motion.durations.slow}ms` },
            ] as { id: DurationPreset; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={motion.durationPreset === opt.id}
              onClick={() => onUpdateMotion({ durationPreset: opt.id })}
              className={`h-7 rounded text-[10px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                motion.durationPreset === opt.id
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reduced Motion Strategy */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-zinc-400 block">
          Reduced-Motion Strategy
        </span>
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
          {(
            [
              { id: 'instant', label: 'Instant' },
              { id: 'fade-only', label: 'Fade Only' },
              { id: 'disable-transforms', label: 'No Move' },
            ] as { id: ReducedMotionStrategy; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={motion.reducedMotionStrategy === opt.id}
              onClick={() => onUpdateMotion({ reducedMotionStrategy: opt.id })}
              className={`h-7 rounded text-[10px] font-medium transition-colors duration-150 cursor-pointer ${
                motion.reducedMotionStrategy === opt.id
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mini "Trigger All" Sandbox */}
      <div className="rounded-md bg-zinc-900/70 border border-zinc-800 p-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-zinc-300">Motion Sandbox</span>
          <button
            type="button"
            onClick={handleTriggerAll}
            className="studio-press h-6 px-2 rounded bg-zinc-100 hover:bg-white text-zinc-950 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
            Trigger All
          </button>
        </div>

        <div key={triggerCount} className="grid grid-cols-3 gap-1.5">
          {/* 1. Button Press */}
          <div className="h-12 rounded bg-zinc-950 border border-zinc-800/90 flex flex-col items-center justify-center gap-1 overflow-hidden">
            <div
              className="px-2 py-0.5 rounded text-[9px] font-semibold text-white"
              style={{
                backgroundColor: primaryColor,
                transform: sandboxActive ? 'scale(0.88)' : 'scale(1)',
                transition: `transform ${activeDuration}ms ${activeEase}`,
              }}
            >
              Press
            </div>
            <span className="text-[9px] text-zinc-500">Button</span>
          </div>

          {/* 2. Modal Pop-in */}
          <div className="h-12 rounded bg-zinc-950 border border-zinc-800/90 flex flex-col items-center justify-center gap-1 overflow-hidden">
            <div
              className="w-8 h-5 rounded-sm bg-zinc-800 border border-zinc-600"
              style={{
                opacity: sandboxActive ? 1 : 0.35,
                transform: sandboxActive ? 'scale(1)' : 'scale(0.82)',
                transition: `transform ${activeDuration}ms ${activeEase}, opacity ${activeDuration}ms ease`,
              }}
            />
            <span className="text-[9px] text-zinc-500">Modal</span>
          </div>

          {/* 3. Toast Slide */}
          <div className="h-12 rounded bg-zinc-950 border border-zinc-800/90 flex flex-col items-center justify-center gap-1 overflow-hidden">
            <div
              className="w-10 h-3.5 rounded-sm bg-zinc-200"
              style={{
                opacity: sandboxActive ? 1 : 0.35,
                transform: sandboxActive ? 'translateY(0px)' : 'translateY(10px)',
                transition: `transform ${activeDuration}ms ${activeEase}, opacity ${activeDuration}ms ease`,
              }}
            />
            <span className="text-[9px] text-zinc-500">Toast</span>
          </div>
        </div>
      </div>
    </div>
  )
}
