import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Columns2,
  Copy,
  Dices,
  Download,
  Eye,
  FileCode2,
  Layers,
} from 'lucide-react'
import { PRESETS } from '../data/presets'
import type { DesignSystemState, ViewMode } from '../types/designSystem'

interface TopBarProps {
  state: DesignSystemState
  viewMode: ViewMode
  copied: boolean
  onSelectPreset: (presetId: string) => void
  onRandomize: () => void
  onViewModeChange: (mode: ViewMode) => void
  onCopyMarkdown: () => void
  onDownloadMarkdown: () => void
}

export function TopBar({
  state,
  viewMode,
  copied,
  onSelectPreset,
  onRandomize,
  onViewModeChange,
  onCopyMarkdown,
  onDownloadMarkdown,
}: TopBarProps) {
  const [presetOpen, setPresetOpen] = useState(false)
  const [spinningDice, setSpinningDice] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const activePreset = PRESETS.find((p) => p.id === state.presetId)

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPresetOpen(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setPresetOpen(false)
      }
    }
    if (presetOpen) {
      document.addEventListener('mousedown', handleOutsideClick)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [presetOpen])

  const handleDiceClick = () => {
    setSpinningDice(true)
    onRandomize()
    window.setTimeout(() => setSpinningDice(false), 320)
  }

  return (
    <header className="h-14 shrink-0 bg-[#0c0c0f] border-b border-zinc-800/80 px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
      {/* Left: Brand + Quick-Start Presets + Randomize */}
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0 select-none">
          <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-950 flex items-center justify-center">
            <Layers className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5 leading-none">
            <span className="font-mono text-[13px] font-semibold tracking-tight text-zinc-100">
              DESIGN.md
            </span>
            <span className="text-[12px] font-medium text-zinc-400 hidden sm:inline">
              Studio
            </span>
          </div>
        </div>

        <div className="h-5 w-px bg-zinc-800 hidden sm:block mx-0.5" aria-hidden="true" />

        {/* Quick-Start Presets Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setPresetOpen((v) => !v)}
            aria-expanded={presetOpen}
            aria-haspopup="listbox"
            className="studio-press h-8 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 flex items-center gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
              <span
                className="w-2.5 h-2.5 rounded-[2px] ring-1 ring-white/15"
                style={{ backgroundColor: state.colors.background }}
              />
              <span
                className="w-2.5 h-2.5 rounded-[2px] ring-1 ring-white/15"
                style={{ backgroundColor: state.colors.primary }}
              />
              <span
                className="w-2.5 h-2.5 rounded-[2px] ring-1 ring-white/15"
                style={{ backgroundColor: state.colors.secondary }}
              />
            </span>
            <span className="max-w-[115px] sm:max-w-[140px] truncate">
              {activePreset ? activePreset.name : state.systemName || 'Custom'}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-150 ${
                presetOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {presetOpen && (
            <div
              role="listbox"
              aria-label="Quick-start presets"
              className="studio-popover absolute left-0 mt-1.5 w-80 rounded-lg bg-[#121216] border border-zinc-800 shadow-lg shadow-black/40 p-1.5 z-50"
            >
              <div className="px-2.5 py-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">
                  Quick-Start Presets
                </span>
                <span className="text-[11px] text-zinc-500 tabular-nums">
                  {PRESETS.length} systems
                </span>
              </div>
              <div className="space-y-0.5">
                {PRESETS.map((preset) => {
                  const isActive = state.presetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        onSelectPreset(preset.id)
                        setPresetOpen(false)
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-md flex items-start justify-between gap-2.5 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'bg-zinc-800/90 text-zinc-100'
                          : 'hover:bg-zinc-800/50 text-zinc-300'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-zinc-100">
                            {preset.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 capitalize">
                            {preset.state.mode}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                          {preset.tagline}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        <div
                          className="flex items-center gap-0.5 p-0.5 rounded bg-zinc-950/80 border border-zinc-800"
                          aria-hidden="true"
                        >
                          {[
                            preset.state.colors.background,
                            preset.state.colors.surface,
                            preset.state.colors.primary,
                            preset.state.colors.textPrimary,
                          ].map((hex, i) => (
                            <span
                              key={i}
                              className="w-2.5 h-2.5 rounded-[2px]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        {isActive && (
                          <Check className="w-3.5 h-3.5 text-zinc-100" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Randomize Button */}
        <button
          type="button"
          onClick={handleDiceClick}
          title="Generate a cohesive, harmonious design system"
          aria-label="Randomize design system"
          className="studio-press h-8 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-300 hover:text-zinc-100 flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Dices
            aria-hidden="true"
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              spinningDice ? 'rotate-180' : ''
            }`}
          />
          <span className="hidden xl:inline">Randomize</span>
        </button>
      </div>

      {/* Center: View Mode Toggle */}
      <div
        role="tablist"
        aria-label="Workspace view mode"
        className="flex items-center bg-zinc-900 border border-zinc-800 p-0.5 rounded-md shrink-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'preview'}
          onClick={() => onViewModeChange('preview')}
          className={`h-7 px-2.5 rounded text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            viewMode === 'preview'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline">Live Preview</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'split'}
          onClick={() => onViewModeChange('split')}
          className={`h-7 px-2.5 rounded text-xs font-medium hidden lg:flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            viewMode === 'split'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Split</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'output'}
          onClick={() => onViewModeChange('output')}
          className={`h-7 px-2.5 rounded text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            viewMode === 'output'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline xl:hidden">Output</span>
          <span className="hidden xl:inline">DESIGN.md Output</span>
        </button>
      </div>

      {/* Right: Primary Export Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onCopyMarkdown}
          className="studio-press h-8 px-3 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5] text-zinc-900" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Copy DESIGN.md</span>
              <span className="lg:hidden">Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onDownloadMarkdown}
          title="Download DESIGN.md"
          aria-label="Download DESIGN.md"
          className="studio-press h-8 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-xs font-medium text-zinc-200 hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Download .md</span>
        </button>
      </div>
    </header>
  )
}
