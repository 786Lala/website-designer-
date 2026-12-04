import { useMemo, useState } from 'react'
import { Braces, Check, Code2, Copy, Download, FileText, Wind, WrapText } from 'lucide-react'
import type { OutputTab } from '../types/designSystem'

export interface ExportArtifacts {
  markdown: string
  tailwind: string
  w3c: string
  css: string
}

export const EXPORT_META: Record<
  OutputTab,
  { label: string; shortLabel: string; filename: string; mime: string; ext: string; footer: string }
> = {
  markdown: {
    label: 'DESIGN.md',
    shortLabel: 'DESIGN.md',
    filename: 'DESIGN.md',
    mime: 'text/markdown;charset=utf-8',
    ext: '.md',
    footer: 'YAML front matter + agent directives for Cursor, Antigravity & Claude Code',
  },
  tailwind: {
    label: 'Tailwind v4 (@theme)',
    shortLabel: '@theme',
    filename: 'theme.css',
    mime: 'text/css;charset=utf-8',
    ext: '.css',
    footer: 'Paste directly into src/index.css (Tailwind CSS v4)',
  },
  w3c: {
    label: 'W3C (tokens.json)',
    shortLabel: 'tokens.json',
    filename: 'tokens.json',
    mime: 'application/json;charset=utf-8',
    ext: '.json',
    footer: 'W3C Design Tokens Community Group ($value / $type)',
  },
  css: {
    label: 'CSS (globals.css)',
    shortLabel: 'globals.css',
    filename: 'globals.css',
    mime: 'text/css;charset=utf-8',
    ext: '.css',
    footer: ':root & .dark blocks ready for globals.css',
  },
}

interface OutputPanelProps {
  artifacts: ExportArtifacts
  activeTab: OutputTab
  onTabChange: (tab: OutputTab) => void
  onCopy: (content: string, label: string) => void
  onDownload: (content: string, filename: string, mime: string) => void
}

function renderMarkdownLine(line: string, inFence: boolean, inYaml: boolean) {
  if (line.trim() === '---') {
    return <span className="text-zinc-500">{line}</span>
  }
  if (inYaml) {
    const colon = line.indexOf(':')
    if (colon > -1) {
      return (
        <>
          <span className="text-sky-300/90">{line.slice(0, colon)}</span>
          <span className="text-zinc-300">{line.slice(colon)}</span>
        </>
      )
    }
    return <span className="text-zinc-400">{line}</span>
  }
  if (line.startsWith('```')) {
    return <span className="text-zinc-500">{line}</span>
  }
  if (inFence) {
    return <span className="text-emerald-300/90">{line}</span>
  }
  if (line.startsWith('# ')) {
    return <span className="text-zinc-50 font-semibold">{line}</span>
  }
  if (line.startsWith('## ')) {
    return <span className="text-zinc-100 font-semibold">{line}</span>
  }
  if (line.startsWith('### ')) {
    return <span className="text-zinc-200 font-medium">{line}</span>
  }
  if (line.startsWith('> ')) {
    return <span className="text-zinc-200">{line}</span>
  }
  if (line.startsWith('|')) {
    return <span className="text-sky-200/85">{line}</span>
  }
  if (line.startsWith('- **DO')) {
    return <span className="text-emerald-300/90">{line}</span>
  }
  if (line.startsWith("- **DON'T")) {
    return <span className="text-rose-300/90">{line}</span>
  }
  return <span className="text-zinc-300/90">{line}</span>
}

function renderCssLine(line: string) {
  const trimmed = line.trim()
  if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.endsWith('*/')) {
    return <span className="text-zinc-500">{line}</span>
  }
  if (trimmed.startsWith('@')) {
    return <span className="text-sky-300/90">{line}</span>
  }
  if (trimmed.endsWith('{') || trimmed === '}') {
    return <span className="text-zinc-100 font-medium">{line}</span>
  }
  const colonIndex = line.indexOf(':')
  if (colonIndex > -1) {
    const prop = line.slice(0, colonIndex)
    const rest = line.slice(colonIndex)
    const hexMatch = rest.match(/#[0-9A-Fa-f]{6}\b/)
    return (
      <>
        <span className="text-sky-300/90">{prop}</span>
        <span className="text-zinc-300">{rest}</span>
        {hexMatch && (
          <span
            className="inline-block w-2.5 h-2.5 rounded-[2px] ml-2 align-middle ring-1 ring-white/25"
            style={{ backgroundColor: hexMatch[0] }}
          />
        )}
      </>
    )
  }
  return <span className="text-zinc-300">{line}</span>
}

function renderJsonLine(line: string) {
  const keyMatch = /^(\s*"[^"]+")(\s*:\s*)(.*)$/.exec(line)
  if (keyMatch) {
    const [, key, sep, val] = keyMatch
    const hexMatch = val.match(/#[0-9A-Fa-f]{6}\b/)
    return (
      <>
        <span className="text-sky-300/90">{key}</span>
        <span className="text-zinc-500">{sep}</span>
        <span className={val.startsWith('"') ? 'text-emerald-300/90' : 'text-zinc-200'}>
          {val}
        </span>
        {hexMatch && (
          <span
            className="inline-block w-2.5 h-2.5 rounded-[2px] ml-2 align-middle ring-1 ring-white/25"
            style={{ backgroundColor: hexMatch[0] }}
          />
        )}
      </>
    )
  }
  return <span className="text-zinc-400">{line}</span>
}

const TAB_ITEMS: { id: OutputTab; icon: typeof FileText }[] = [
  { id: 'markdown', icon: FileText },
  { id: 'tailwind', icon: Wind },
  { id: 'w3c', icon: Braces },
  { id: 'css', icon: Code2 },
]

export function OutputPanel({
  artifacts,
  activeTab,
  onTabChange,
  onCopy,
  onDownload,
}: OutputPanelProps) {
  const [wrapLines, setWrapLines] = useState(true)
  const [localCopied, setLocalCopied] = useState(false)

  const meta = EXPORT_META[activeTab]
  const content = artifacts[activeTab]
  const lines = useMemo(() => content.split('\n'), [content])
  const approxTokens = useMemo(() => Math.ceil(content.length / 4), [content])

  const handleCopyTab = () => {
    onCopy(content, `${meta.filename} copied to clipboard`)
    setLocalCopied(true)
    window.setTimeout(() => setLocalCopied(false), 1800)
  }

  const handleDownloadTab = () => {
    onDownload(content, meta.filename, meta.mime)
  }

  const renderedLines = useMemo(() => {
    if (activeTab === 'css' || activeTab === 'tailwind') {
      return lines.map((line, i) => ({ key: i, content: renderCssLine(line) }))
    }
    if (activeTab === 'w3c') {
      return lines.map((line, i) => ({ key: i, content: renderJsonLine(line) }))
    }

    let inFence = false
    let yamlDelimiters = 0
    return lines.map((line, i) => {
      const trimmed = line.trim()
      if (trimmed === '---' && i < 45 && yamlDelimiters < 2) {
        yamlDelimiters++
        return { key: i, content: renderMarkdownLine(line, false, false) }
      }
      const inYaml = yamlDelimiters === 1
      const isFenceMarker = trimmed.startsWith('```')
      const rendered = renderMarkdownLine(line, inFence, inYaml)
      if (isFenceMarker) inFence = !inFence
      return { key: i, content: rendered }
    })
  }, [activeTab, lines])

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#0b0b0e] border-l border-zinc-800/80 overflow-hidden @container">
      {/* Output Tabs & Actions Header */}
      <div className="min-h-10 shrink-0 px-3 py-1.5 border-b border-zinc-800/80 bg-[#0e0e11] flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Export format"
          className="flex items-center gap-1 min-w-0 overflow-x-auto"
        >
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon
            const itemMeta = EXPORT_META[item.id]
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(item.id)}
                className={`h-7 px-2 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono text-[11px] hidden @[640px]:inline">
                  {itemMeta.label}
                </span>
                <span className="font-mono text-[11px] @[640px]:hidden">
                  {itemMeta.shortLabel}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWrapLines((w) => !w)}
            aria-pressed={wrapLines}
            title={wrapLines ? 'Disable line wrap' : 'Enable line wrap'}
            className={`h-7 px-2 rounded-md border text-[11px] flex items-center gap-1 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
              wrapLines
                ? 'bg-zinc-800/80 border-zinc-700 text-zinc-200'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <WrapText className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden @[520px]:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopyTab}
            className="studio-press h-7 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-[11px] font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer"
          >
            {localCopied ? (
              <>
                <Check className="w-3 h-3 text-zinc-100" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTab}
            title={`Download ${meta.filename}`}
            aria-label={`Download ${meta.filename}`}
            className="studio-press h-7 px-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 hover:text-zinc-100 flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline font-mono">{meta.ext}</span>
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className="flex-1 overflow-auto studio-scroll p-4 font-mono text-[12px] leading-[1.65]">
        <div className={wrapLines ? 'w-full' : 'min-w-max'}>
          {renderedLines.map((row, index) => (
            <div
              key={row.key}
              className="flex items-start hover:bg-zinc-800/35 rounded px-1.5 -mx-1.5"
            >
              <span className="select-none w-9 pr-3 text-right text-zinc-600 text-[11px] tabular-nums shrink-0 pt-[1px]">
                {index + 1}
              </span>
              <span
                className={
                  wrapLines
                    ? 'flex-1 whitespace-pre-wrap break-words min-w-0'
                    : 'flex-1 whitespace-pre'
                }
              >
                {row.content}
                {lines[index] === '' ? '\u00A0' : null}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Status Bar */}
      <div className="h-8 shrink-0 px-4 border-t border-zinc-800/80 bg-[#0e0e11] flex items-center justify-between text-[11px] text-zinc-500">
        <span className="truncate">{meta.footer}</span>
        <div className="flex items-center gap-3 shrink-0 tabular-nums">
          <span>{lines.length} lines</span>
          <span className="hidden sm:inline">~{approxTokens} tokens</span>
        </div>
      </div>
    </div>
  )
}
