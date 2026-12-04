import { useMemo, useState } from 'react'
import { ArrowLeft, BookmarkPlus, Compass, GitCompareArrows, Trash2 } from 'lucide-react'
import { PRESETS } from '../data/presets'
import type { ColorTokens, DesignSnapshot, DesignSystemState } from '../types/designSystem'
import { getBezierString } from '../utils/motion'
import { computePreviewCssVars } from '../utils/tokens'

interface CompareViewProps {
  current: DesignSystemState
  snapshots: DesignSnapshot[]
  onSaveSnapshot: () => void
  onDeleteSnapshot: (id: string) => void
  onPullToken: (updater: (prev: DesignSystemState) => DesignSystemState, label: string) => void
}

interface DiffEntry {
  id: string
  category: string
  label: string
  currentVal: string
  targetVal: string
  isColor?: boolean
  apply: (prev: DesignSystemState) => DesignSystemState
}

function MiniComparisonCard({
  state,
  badgeLabel,
}: {
  state: DesignSystemState
  badgeLabel: string
}) {
  const vars = computePreviewCssVars(state)
  const compStyle = state.components.style

  return (
    <div className="flex flex-col rounded-lg border border-zinc-800 overflow-hidden bg-[#0c0c0f]">
      <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between gap-2 bg-[#111115]">
        <span className="text-[11px] font-semibold text-zinc-200 truncate">
          {badgeLabel}: {state.systemName}
        </span>
        <span className="text-[10px] text-zinc-500 capitalize">
          {state.mode} · {state.typography.headingFont}
        </span>
      </div>

      {/* Strictly Scoped Isolated Artboard */}
      <div style={vars} className="ds-preview-scope @container p-5 space-y-5 flex-1">
        <div
          className="px-4 py-2.5 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderStyle: 'solid',
            borderWidth: 'max(var(--ds-border-width), 1px)',
            borderColor: 'var(--ds-border)',
            borderRadius: 'var(--ds-radius-card)',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 flex items-center justify-center"
              style={{
                backgroundColor: 'var(--ds-primary)',
                color: 'var(--ds-primary-fg)',
                borderRadius: 'var(--ds-radius-badge)',
              }}
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="ds-heading text-sm">Meridian</span>
          </div>
          <button
            type="button"
            data-style={compStyle}
            className="ds-btn ds-btn-primary"
            style={{ padding: '0.35rem 0.7rem', fontSize: '12px' }}
          >
            Action
          </button>
        </div>

        <div className="space-y-2.5">
          <h3 className="ds-heading leading-tight" style={{ fontSize: 'var(--ds-text-h2)' }}>
            Visual system comparison
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
            Surface elevation, semantic colors, radii, and button hierarchy rendered in strict isolation.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" data-style={compStyle} className="ds-btn ds-btn-primary">
              Primary CTA
            </button>
            <button type="button" data-style={compStyle} className="ds-btn ds-btn-secondary">
              Secondary
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="ds-surface p-3.5 space-y-1">
            <span
              className="inline-block px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'var(--ds-success-soft)',
                color: 'var(--ds-success)',
                borderRadius: 'var(--ds-radius-badge)',
              }}
            >
              Success
            </span>
            <div className="ds-heading text-lg">99.9%</div>
            <div className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
              Contrast verified
            </div>
          </div>
          <div className="ds-surface p-3.5 space-y-1">
            <span
              className="inline-block px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'var(--ds-error-soft)',
                color: 'var(--ds-error)',
                borderRadius: 'var(--ds-radius-badge)',
              }}
            >
              Error
            </span>
            <div className="ds-heading text-lg">0 drifts</div>
            <div className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
              Token parity
            </div>
          </div>
        </div>

        <input
          type="text"
          readOnly
          value="meridian-design-system"
          data-style={compStyle}
          aria-label={`${badgeLabel} sample input`}
          className="ds-input"
        />
      </div>
    </div>
  )
}

export function CompareView({
  current,
  snapshots,
  onSaveSnapshot,
  onDeleteSnapshot,
  onPullToken,
}: CompareViewProps) {
  const defaultTargetId =
    PRESETS.find((p) => p.id !== current.presetId)?.id ?? PRESETS[1].id
  const [targetId, setTargetId] = useState<string>(`preset:${defaultTargetId}`)

  const targetState: DesignSystemState = useMemo(() => {
    if (targetId.startsWith('snap:')) {
      const id = targetId.slice(5)
      const found = snapshots.find((s) => s.id === id)
      if (found) return found.state
    }
    const presetId = targetId.replace(/^preset:/, '')
    const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1]
    return {
      presetId: preset.id,
      ...preset.state,
      customGuardrails: [],
    }
  }, [targetId, snapshots])

  const diffs: DiffEntry[] = useMemo(() => {
    const entries: DiffEntry[] = []

    const colorLabels: [keyof ColorTokens, string][] = [
      ['background', 'Background'],
      ['surface', 'Surface / Card'],
      ['primary', 'Primary Accent'],
      ['secondary', 'Secondary'],
      ['textPrimary', 'Text Primary'],
      ['textMuted', 'Text Muted'],
      ['border', 'Border'],
      ['error', 'Error'],
      ['success', 'Success'],
    ]

    for (const [key, label] of colorLabels) {
      if (current.colors[key].toUpperCase() !== targetState.colors[key].toUpperCase()) {
        entries.push({
          id: `color-${key}`,
          category: 'Color',
          label,
          currentVal: current.colors[key],
          targetVal: targetState.colors[key],
          isColor: true,
          apply: (prev) => ({
            ...prev,
            presetId: 'custom',
            colors: { ...prev.colors, [key]: targetState.colors[key] },
          }),
        })
      }
    }

    if (current.typography.headingFont !== targetState.typography.headingFont) {
      entries.push({
        id: 'heading-font',
        category: 'Typography',
        label: 'Heading Font',
        currentVal: current.typography.headingFont,
        targetVal: targetState.typography.headingFont,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          typography: { ...prev.typography, headingFont: targetState.typography.headingFont },
        }),
      })
    }

    if (current.typography.bodyFont !== targetState.typography.bodyFont) {
      entries.push({
        id: 'body-font',
        category: 'Typography',
        label: 'Body Font',
        currentVal: current.typography.bodyFont,
        targetVal: targetState.typography.bodyFont,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          typography: { ...prev.typography, bodyFont: targetState.typography.bodyFont },
        }),
      })
    }

    if (current.typography.fluid.ratio !== targetState.typography.fluid.ratio) {
      entries.push({
        id: 'fluid-ratio',
        category: 'Typography',
        label: 'Modular Scale Ratio',
        currentVal: String(current.typography.fluid.ratio),
        targetVal: String(targetState.typography.fluid.ratio),
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          typography: {
            ...prev.typography,
            fluid: { ...prev.typography.fluid, ratio: targetState.typography.fluid.ratio },
          },
        }),
      })
    }

    if (current.shape.borderRadius !== targetState.shape.borderRadius) {
      entries.push({
        id: 'border-radius',
        category: 'Shape',
        label: 'Border Radius',
        currentVal: `${current.shape.borderRadius}px`,
        targetVal: `${targetState.shape.borderRadius}px`,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          shape: { ...prev.shape, borderRadius: targetState.shape.borderRadius },
        }),
      })
    }

    if (current.shape.borderWidth !== targetState.shape.borderWidth) {
      entries.push({
        id: 'border-width',
        category: 'Shape',
        label: 'Border Width',
        currentVal: current.shape.borderWidth,
        targetVal: targetState.shape.borderWidth,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          shape: { ...prev.shape, borderWidth: targetState.shape.borderWidth },
        }),
      })
    }

    if (current.shape.shadowStyle !== targetState.shape.shadowStyle) {
      entries.push({
        id: 'shadow-style',
        category: 'Shape',
        label: 'Shadow Style',
        currentVal: current.shape.shadowStyle,
        targetVal: targetState.shape.shadowStyle,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          shape: { ...prev.shape, shadowStyle: targetState.shape.shadowStyle },
        }),
      })
    }

    if (current.shape.focusRing.color !== targetState.shape.focusRing.color) {
      entries.push({
        id: 'focus-ring-color',
        category: 'Focus',
        label: 'Focus Ring Color',
        currentVal: current.shape.focusRing.color,
        targetVal: targetState.shape.focusRing.color,
        isColor: true,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          shape: {
            ...prev.shape,
            focusRing: { ...prev.shape.focusRing, color: targetState.shape.focusRing.color },
          },
        }),
      })
    }

    if (current.components.style !== targetState.components.style) {
      entries.push({
        id: 'comp-style',
        category: 'Components',
        label: 'Control Style',
        currentVal: current.components.style,
        targetVal: targetState.components.style,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          components: { ...prev.components, style: targetState.components.style },
        }),
      })
    }

    if (current.components.density !== targetState.components.density) {
      entries.push({
        id: 'comp-density',
        category: 'Components',
        label: 'Padding Density',
        currentVal: current.components.density,
        targetVal: targetState.components.density,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          components: { ...prev.components, density: targetState.components.density },
        }),
      })
    }

    if (
      current.motion.mode !== targetState.motion.mode ||
      getBezierString(current.motion.bezier) !== getBezierString(targetState.motion.bezier)
    ) {
      entries.push({
        id: 'motion-curve',
        category: 'Motion',
        label: 'Motion Engine',
        currentVal: `${current.motion.mode} (${getBezierString(current.motion.bezier)})`,
        targetVal: `${targetState.motion.mode} (${getBezierString(targetState.motion.bezier)})`,
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          motion: { ...targetState.motion },
        }),
      })
    }

    if (current.emojis.enabled !== targetState.emojis.enabled) {
      entries.push({
        id: 'emojis-enabled',
        category: 'Emojis',
        label: 'Animated Emojis',
        currentVal: current.emojis.enabled ? 'Enabled' : 'Disabled',
        targetVal: targetState.emojis.enabled ? 'Enabled' : 'Disabled',
        apply: (prev) => ({
          ...prev,
          presetId: 'custom',
          emojis: { ...targetState.emojis },
        }),
      })
    }

    return entries
  }, [current, targetState])

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#08080a] overflow-hidden">
      {/* Comparator Toolbar */}
      <div className="px-5 py-3.5 border-b border-zinc-800/80 bg-[#0c0c0f] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="w-4 h-4 text-zinc-200" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Visual Diff &amp; Remix Comparator
          </h2>
          <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 tabular-nums">
            {diffs.length} difference{diffs.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveSnapshot}
            className="studio-press h-8 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Save Snapshot
          </button>

          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <span>Compare against:</span>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              aria-label="Comparison target"
              className="h-8 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 cursor-pointer"
            >
              <optgroup label="Built-in Presets" className="bg-zinc-950">
                {PRESETS.map((p) => (
                  <option key={p.id} value={`preset:${p.id}`} className="bg-zinc-950">
                    {p.name}
                  </option>
                ))}
              </optgroup>
              {snapshots.length > 0 && (
                <optgroup label="Saved Snapshots" className="bg-zinc-950">
                  {snapshots.map((snap) => (
                    <option key={snap.id} value={`snap:${snap.id}`} className="bg-zinc-950">
                      {snap.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto studio-scroll p-5 space-y-6">
        {/* Saved Snapshots Strip */}
        {snapshots.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-zinc-500">Snapshots:</span>
            {snapshots.map((snap) => (
              <div
                key={snap.id}
                className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md border text-[11px] ${
                  targetId === `snap:${snap.id}`
                    ? 'bg-zinc-800 border-zinc-600 text-zinc-100'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setTargetId(`snap:${snap.id}`)}
                  className="bg-transparent border-0 p-0 text-inherit cursor-pointer"
                >
                  {snap.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSnapshot(snap.id)}
                  aria-label={`Delete snapshot ${snap.name}`}
                  className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Side-by-Side Isolated Artboards */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <MiniComparisonCard state={current} badgeLabel="Current" />
          <MiniComparisonCard state={targetState} badgeLabel="Target" />
        </div>

        {/* Token Diff Table */}
        <div className="rounded-lg border border-zinc-800 bg-[#0e0e11] overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800 bg-[#121216] flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-200">
              Token Diff Table — Cherry-Pick from Target
            </h3>
            <span className="text-[11px] text-zinc-500">
              Click Pull Token ← to merge any single value into Current
            </span>
          </div>

          {diffs.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-500">
              Current design matches the comparison target — zero token differences.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-zinc-400">
                    <th className="px-4 py-2.5 font-medium">Token</th>
                    <th className="px-4 py-2.5 font-medium">Current</th>
                    <th className="px-4 py-2.5 font-medium">Target</th>
                    <th className="px-4 py-2.5 font-medium text-right">Remix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {diffs.map((row) => (
                    <tr key={row.id} className="hover:bg-zinc-900/40">
                      <td className="px-4 py-2.5">
                        <span className="text-[10px] text-zinc-500 mr-2">{row.category}</span>
                        <span className="font-medium text-zinc-200">{row.label}</span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          {row.isColor && (
                            <span
                              className="w-3 h-3 rounded-[2px] ring-1 ring-white/20 shrink-0"
                              style={{ backgroundColor: row.currentVal }}
                            />
                          )}
                          {row.currentVal}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-100">
                        <span className="inline-flex items-center gap-1.5">
                          {row.isColor && (
                            <span
                              className="w-3 h-3 rounded-[2px] ring-1 ring-white/20 shrink-0"
                              style={{ backgroundColor: row.targetVal }}
                            />
                          )}
                          {row.targetVal}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onPullToken(row.apply, `Pulled ${row.label} (${row.targetVal})`)}
                          className="studio-press h-7 px-2.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-medium text-zinc-100 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                          Pull Token
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
