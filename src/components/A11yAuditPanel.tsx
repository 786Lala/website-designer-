import { AlertTriangle, CheckCircle2, ShieldCheck, Wand2 } from 'lucide-react'
import type { ColorTokens, ContrastMatrixResult } from '../types/designSystem'
import { autoFixContrastOklch, formatOklch, getContrastRatio } from '../utils/color'

interface A11yAuditPanelProps {
  colors: ColorTokens
  matrix: ContrastMatrixResult
  onAutoFixToken: (tokenKey: keyof ColorTokens, newHex: string, message: string) => void
  onAutoFixAll: (updates: Partial<ColorTokens>, count: number) => void
}

export function A11yAuditPanel({
  colors,
  matrix,
  onAutoFixToken,
  onAutoFixAll,
}: A11yAuditPanelProps) {
  const passingCount = matrix.totalChecked - matrix.failingCount

  const handleAutoFixSingle = (
    fgKey: keyof ColorTokens,
    fgLabel: string,
    fgHex: string,
    bgHex: string,
  ) => {
    const fixedHex = autoFixContrastOklch(fgHex, bgHex, 4.6)
    const nextRatio = getContrastRatio(fixedHex, bgHex)
    onAutoFixToken(
      fgKey,
      fixedHex,
      `Auto-fixed ${fgLabel}: ${fgHex} → ${fixedHex} (${nextRatio.toFixed(2)}:1)`,
    )
  }

  const handleAutoFixAll = () => {
    const updates: Partial<ColorTokens> = {}
    let fixedCount = 0

    for (const row of matrix.rows) {
      const fgKey = row.key
      let candidate = colors[fgKey]
      const worstBg =
        getContrastRatio(candidate, colors.background) <=
        getContrastRatio(candidate, colors.surface)
          ? colors.background
          : colors.surface

      if (getContrastRatio(candidate, worstBg) < 4.5) {
        candidate = autoFixContrastOklch(candidate, worstBg, 4.65)
        // Re-check against secondary surface if still low
        if (getContrastRatio(candidate, colors.secondary) < 4.5) {
          const alt = autoFixContrastOklch(candidate, colors.secondary, 4.6)
          if (getContrastRatio(alt, worstBg) >= 4.5) {
            candidate = alt
          }
        }
        if (candidate !== colors[fgKey]) {
          updates[fgKey] = candidate
          fixedCount++
        }
      }
    }

    if (fixedCount > 0) {
      onAutoFixAll(updates, fixedCount)
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#08080a] overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-zinc-800/80 bg-[#0c0c0f] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-zinc-200" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Live Accessibility Linter &amp; Contrast Matrix
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            Real-time WCAG 2.1 contrast ratios, APCA (<code className="font-mono text-zinc-300">Lc</code>) perceptual scores, and OKLCH lightness-preserving Auto-Fix.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs tabular-nums flex items-center gap-2">
            {matrix.failingCount === 0 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-zinc-200 font-medium">
                  All {matrix.totalChecked} pairs pass AA
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
                <span className="text-rose-200 font-medium">
                  {matrix.failingCount} failing · {passingCount}/{matrix.totalChecked} pass
                </span>
              </>
            )}
          </div>

          {matrix.failingCount > 0 && (
            <button
              type="button"
              onClick={handleAutoFixAll}
              className="studio-press h-8 px-3 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
              Auto-Fix All Failing
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Matrix */}
      <div className="flex-1 overflow-auto studio-scroll p-5 space-y-6">
        <div className="rounded-lg border border-zinc-800 bg-[#0e0e11] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-zinc-800 bg-[#121216]">
                <th className="px-4 py-3 text-xs font-semibold text-zinc-300 w-52">
                  Foreground Token
                </th>
                {matrix.cols.map((col) => (
                  <th key={col.key} className="px-4 py-3 text-xs font-semibold text-zinc-300">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-[3px] ring-1 ring-white/20 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>on {col.label}</span>
                      <code className="text-[10px] font-mono text-zinc-500">{col.hex}</code>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {matrix.rows.map((row, rIdx) => (
                <tr key={row.key} className="hover:bg-zinc-900/35">
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="w-4 h-4 rounded-[3px] ring-1 ring-white/20 shrink-0 mt-0.5"
                        style={{ backgroundColor: row.hex }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-100">{row.label}</div>
                        <div className="text-[10px] font-mono text-zinc-400 mt-0.5">{row.hex}</div>
                        <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                          {formatOklch(row.hex)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {matrix.cells[rIdx].map((cell) => {
                    const badgeClass =
                      cell.badge === 'AAA' || cell.badge === 'AA'
                        ? 'bg-zinc-900 border-zinc-700 text-zinc-200'
                        : cell.badge === 'AA Large'
                          ? 'bg-zinc-900 border-amber-500/45 text-amber-300'
                          : 'bg-zinc-900 border-rose-500/55 text-rose-300'

                    return (
                      <td key={`${cell.fgKey}-${cell.bgKey}`} className="px-4 py-3 align-top">
                        <div className="rounded-md border border-zinc-800/90 bg-zinc-950/70 p-2.5 space-y-2">
                          {/* Live Mini Text Sample */}
                          <div
                            className="px-2.5 py-2 rounded border border-white/10 flex items-center justify-between gap-2"
                            style={{ backgroundColor: cell.bgHex, color: cell.fgHex }}
                          >
                            <span className="text-sm font-semibold leading-none">Aa</span>
                            <span className="text-[11px] font-medium truncate">
                              Quick contrast sample
                            </span>
                          </div>

                          {/* Scores & Badge */}
                          <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-semibold text-zinc-100">
                                {cell.ratio.toFixed(2)}:1
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${badgeClass}`}
                              >
                                {cell.badge}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-zinc-400">
                              Lc {cell.apcaLc}
                            </span>
                          </div>

                          {/* One-Click OKLCH Auto-Fix for Failing Pairs */}
                          {!cell.passesAA && !cell.isSameToken && (
                            <button
                              type="button"
                              onClick={() =>
                                handleAutoFixSingle(
                                  cell.fgKey,
                                  cell.fgLabel,
                                  cell.fgHex,
                                  cell.bgHex,
                                )
                              }
                              className="studio-press w-full h-7 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-medium text-zinc-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Wand2 className="w-3 h-3" aria-hidden="true" />
                              Auto-Fix (OKLCH → 4.5:1)
                            </button>
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Reference Legend */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-zinc-400">
          <div className="p-3.5 rounded-lg bg-[#0e0e11] border border-zinc-800/80 space-y-1">
            <div className="font-semibold text-zinc-200">WCAG 2.1 Thresholds</div>
            <p className="leading-relaxed">
              <strong className="text-zinc-300">AAA</strong> ≥ 7.0:1 ·{' '}
              <strong className="text-zinc-300">AA</strong> ≥ 4.5:1 (body text) ·{' '}
              <strong className="text-zinc-300">AA Large</strong> ≥ 3.0:1 (headings/UI).
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0e0e11] border border-zinc-800/80 space-y-1">
            <div className="font-semibold text-zinc-200">APCA Perceptual Score (Lc)</div>
            <p className="leading-relaxed">
              Polarity-aware lightness contrast. Aim for <code className="font-mono text-zinc-300">|Lc| ≥ 75</code> for body copy and <code className="font-mono text-zinc-300">|Lc| ≥ 45</code> for large headlines.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0e0e11] border border-zinc-800/80 space-y-1">
            <div className="font-semibold text-zinc-200">OKLCH Auto-Fix Engine</div>
            <p className="leading-relaxed">
              Adjusts perceptual Lightness (<code className="font-mono text-zinc-300">L</code>) while locking Hue (<code className="font-mono text-zinc-300">H</code>) and Chroma (<code className="font-mono text-zinc-300">C</code>) to preserve brand identity.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
