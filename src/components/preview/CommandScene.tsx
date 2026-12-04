import { useEffect, useMemo, useRef, useState } from 'react'
import { Command, CornerDownLeft, FileCode2, Palette, Search, ShieldCheck, Sparkles, X } from 'lucide-react'
import type { ComponentStylePreset } from '../../types/designSystem'

interface CommandAction {
  id: string
  group: string
  label: string
  shortcut: string
  icon: typeof Palette
}

const ACTIONS: CommandAction[] = [
  { id: 'copy-md', group: 'Export', label: 'Copy DESIGN.md to clipboard', shortcut: '⌘⇧C', icon: FileCode2 },
  { id: 'audit-a11y', group: 'Accessibility', label: 'Run WCAG 2.1 + APCA contrast audit', shortcut: '⌘⇧A', icon: ShieldCheck },
  { id: 'toggle-mode', group: 'Tokens', label: 'Flip Light / Dark surface polarity', shortcut: '⌘⇧L', icon: Palette },
  { id: 'trigger-motion', group: 'Motion', label: 'Preview spring physics sandbox', shortcut: '⌘⇧M', icon: Sparkles },
  { id: 'open-import', group: 'Compiler', label: 'Import existing DESIGN.md or globals.css', shortcut: '⌘I', icon: Command },
]

export function CommandScene({ compStyle }: { compStyle: ComponentStylePreset }) {
  const [open, setOpen] = useState(true)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lastExecuted, setLastExecuted] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ACTIONS
    return ACTIONS.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q),
    )
  }, [query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Scoped Cmd+K / Ctrl+K shortcut when Command scene is mounted
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) =>
        filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0,
      )
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault()
      setLastExecuted(filtered[selectedIndex].label)
      setOpen(false)
    }
  }

  return (
    <div className="px-4 @[520px]:px-7 @[760px]:px-10 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="ds-heading leading-tight" style={{ fontSize: 'var(--ds-text-h2)' }}>
            Command Palette (⌘K)
          </h2>
          <p className="mt-1" style={{ color: 'var(--ds-text-muted)', fontSize: 'var(--ds-text-small)' }}>
            Press <kbd className="font-mono px-1.5 py-0.5 border rounded" style={{ borderColor: 'var(--ds-border)' }}>Ctrl+K</kbd> or{' '}
            <kbd className="font-mono px-1.5 py-0.5 border rounded" style={{ borderColor: 'var(--ds-border)' }}>⌘K</kbd> to toggle, use arrow keys to navigate, and Enter to run.
          </p>
        </div>

        <button
          type="button"
          data-style={compStyle}
          onClick={() => setOpen(true)}
          className="ds-btn ds-btn-primary"
        >
          <Command className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Open Command Palette</span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 opacity-80"
            style={{
              backgroundColor: 'rgba(0,0,0,0.18)',
              borderRadius: 'var(--ds-radius-badge)',
            }}
          >
            ⌘K
          </span>
        </button>
      </div>

      {lastExecuted && (
        <div
          className="px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 border"
          style={{
            backgroundColor: 'var(--ds-success-soft)',
            borderColor: 'var(--ds-success)',
            color: 'var(--ds-success)',
            borderRadius: 'var(--ds-radius-input)',
          }}
        >
          <span>Executed command: <strong>{lastExecuted}</strong></span>
          <button
            type="button"
            onClick={() => setLastExecuted(null)}
            className="bg-transparent border-0 cursor-pointer"
            style={{ color: 'var(--ds-success)' }}
            aria-label="Dismiss execution banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scoped Command Palette Modal Surface */}
      <div
        className="relative min-h-[340px] flex items-start justify-center pt-6 pb-8 px-3 border"
        style={{
          backgroundColor: 'var(--ds-bg)',
          borderColor: 'var(--ds-border)',
          borderRadius: 'var(--ds-radius-card)',
        }}
      >
        {open ? (
          <div
            role="dialog"
            aria-label="Command palette preview"
            className="ds-surface ds-transition w-full max-w-lg overflow-hidden"
            style={{
              transition: `transform var(--ds-duration) var(--ds-ease), opacity var(--ds-duration) ease`,
            }}
          >
            <div
              className="px-3.5 py-2.5 flex items-center gap-2.5"
              style={{
                borderBottomStyle: 'solid',
                borderBottomWidth: 'max(var(--ds-border-width), 1px)',
                borderBottomColor: 'var(--ds-border)',
              }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--ds-text-muted)' }} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Type a command or search actions..."
                aria-label="Search commands"
                className="flex-1 bg-transparent border-0 focus:outline-none text-sm"
                style={{ color: 'var(--ds-text)' }}
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ds-focusable px-1.5 py-0.5 text-[10px] font-mono border cursor-pointer"
                style={{
                  color: 'var(--ds-text-muted)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-badge)',
                  backgroundColor: 'var(--ds-bg)',
                }}
              >
                ESC
              </button>
            </div>

            <div role="listbox" aria-label="Command results" className="p-1.5 space-y-0.5">
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                  No matching commands for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((action, idx) => {
                  const Icon = action.icon
                  const selected = idx === selectedIndex
                  return (
                    <button
                      key={action.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        setLastExecuted(action.label)
                        setOpen(false)
                      }}
                      className="ds-focusable w-full px-3 py-2 flex items-center justify-between gap-3 text-left cursor-pointer border-0 transition-colors"
                      style={{
                        backgroundColor: selected ? 'var(--ds-primary-soft)' : 'transparent',
                        color: selected ? 'var(--ds-text)' : 'var(--ds-text-muted)',
                        borderRadius: 'var(--ds-radius-input)',
                      }}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: selected ? 'var(--ds-primary)' : 'var(--ds-text-muted)' }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium truncate">{action.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] opacity-70">{action.group}</span>
                        <kbd
                          className="text-[10px] font-mono px-1.5 py-0.5 border"
                          style={{
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-badge)',
                          }}
                        >
                          {action.shortcut}
                        </kbd>
                      </span>
                    </button>
                  )
                })
              )}
            </div>

            <div
              className="px-3.5 py-2 flex items-center justify-between text-[11px]"
              style={{
                backgroundColor: 'var(--ds-bg)',
                color: 'var(--ds-text-muted)',
                borderTopStyle: 'solid',
                borderTopWidth: '1px',
                borderTopColor: 'var(--ds-border)',
              }}
            >
              <span>↑↓ Navigate · ↵ Run</span>
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft className="w-3 h-3" aria-hidden="true" />
                Select
              </span>
            </div>
          </div>
        ) : (
          <div className="self-center text-center space-y-2 py-8">
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              Command Palette closed. Press ⌘K / Ctrl+K or click Open above to launch.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
