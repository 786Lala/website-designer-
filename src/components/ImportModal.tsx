import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, FileCode2, Upload, X } from 'lucide-react'
import type { DesignSystemState } from '../types/designSystem'
import {
  parseDesignImport,
  SAMPLE_DESIGN_MD,
  SAMPLE_GLOBALS_CSS,
} from '../utils/parser'

interface ImportModalProps {
  open: boolean
  currentState: DesignSystemState
  onClose: () => void
  onApplyImport: (nextState: DesignSystemState, matchedCount: number) => void
}

export function ImportModal({
  open,
  currentState,
  onClose,
  onApplyImport,
}: ImportModalProps) {
  const [rawInput, setRawInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const parsed = useMemo(
    () => parseDesignImport(rawInput, currentState),
    [rawInput, currentState],
  )

  if (!open) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawInput(reader.result)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-modal-title"
        className="w-full max-w-2xl rounded-lg bg-[#111115] border border-zinc-800 shadow-lg shadow-black/50 flex flex-col max-h-[88vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-zinc-200" aria-hidden="true" />
            <h2 id="import-modal-title" className="text-sm font-semibold text-zinc-100">
              Import DESIGN.md or globals.css
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="h-7 w-7 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto studio-scroll">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-zinc-400">
              Paste YAML front matter, Markdown color tables, or <code className="font-mono text-zinc-300">:root</code> CSS variables.
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRawInput(SAMPLE_DESIGN_MD)}
                className="studio-press h-7 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
              >
                Sample DESIGN.md
              </button>
              <button
                type="button"
                onClick={() => setRawInput(SAMPLE_GLOBALS_CSS)}
                className="studio-press h-7 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
              >
                Sample globals.css
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="studio-press h-7 px-2.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-medium text-zinc-100 inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3 h-3" aria-hidden="true" />
                Upload file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.css,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <textarea
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Paste DESIGN.md or :root { --color-bg: #0A0A0D; ... } here..."
            aria-label="Paste DESIGN.md or globals.css content"
            className="w-full p-3 rounded-md bg-[#09090c] border border-zinc-800 focus:border-zinc-500 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 resize-y"
          />

          {/* Live Parsed Summary */}
          {rawInput.trim().length > 0 && (
            <div className="rounded-md bg-zinc-900/70 border border-zinc-800 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  {parsed.matchedCount > 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400" aria-hidden="true" />
                  )}
                  <span className="font-semibold text-zinc-100">
                    {parsed.matchedCount > 0
                      ? `Recognized ${parsed.matchedCount} token${parsed.matchedCount === 1 ? '' : 's'}`
                      : 'No tokens recognized yet'}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-400">
                  Format: {parsed.detectedFormat}
                </span>
              </div>

              {parsed.matchedCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {Object.entries(parsed.nextState.colors).map(([k, hex]) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-300"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] ring-1 ring-white/20"
                        style={{ backgroundColor: hex }}
                      />
                      {k}: {hex}
                    </span>
                  ))}
                </div>
              )}

              {parsed.summary.length > 0 && (
                <ul className="text-[11px] text-zinc-300 space-y-0.5 list-disc list-inside">
                  {parsed.summary.slice(0, 6).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}

              {parsed.warnings.length > 0 && (
                <div className="pt-2 border-t border-zinc-800 space-y-1">
                  {parsed.warnings.map((warn, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-1.5 text-[11px] text-amber-300"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 bg-[#0d0d10] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="studio-press h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsed.matchedCount === 0}
            onClick={() => {
              onApplyImport(parsed.nextState, parsed.matchedCount)
              setRawInput('')
              onClose()
            }}
            className="studio-press h-8 px-3.5 rounded-md bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            Apply Imported Tokens
          </button>
        </div>
      </div>
    </div>
  )
}
