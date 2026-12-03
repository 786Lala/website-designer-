import { useMemo, useState } from 'react'
import { Check, Code2, Copy, Download, FileText, WrapText } from 'lucide-react'
import type { OutputTab } from '../types/designSystem'

interface OutputPanelProps {
  markdown: string
  cssVariables: string
  activeTab: OutputTab
  onTabChange: (tab: OutputTab) => void
  onCopy: (content: string, label: string) => void
  onDownload: (content: string, filename: string, mime: string) => void
}

function renderMarkdownLine(line: string, inFence: boolean) {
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
  if (line.startsWith('---')) {
    return <span className="text-zinc-600">{line}</span>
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
  if (line.startsWith('- ')) {
    return <span className="text-zinc-300">{line}</span>
  }
  return <span className="text-zinc-300/90">{line}</span>
}

function renderCssLine(line: string) {
  const trimmed = line.trim()
  if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.endsWith('*/')) {
    return <span className="text-zinc-500">{line}</span>
  }
  if (trimmed.startsWith('@import')) {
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

export function OutputPanel({
  markdown,
  cssVariables,
  activeTab,
  onTabChange,
  onCopy,
  onDownload,
}: OutputPanelProps) {
  const [wrapLines, setWrapLines] = useState(true)
  const [localCopied, setLocalCopied] = useState(false)

  const content = activeTab === 'markdown' ? markdown : cssVariables
  const lines = useMemo(() => content.split('\n'), [content])
  const approxTokens = useMemo(() => Math.ceil(content.length / 4), [content])

  const handleCopyTab = () => {
    onCopy(
      content,
      activeTab === 'markdown' ? 'DESIGN.md copied to clipboard' : 'CSS Variables copied to clipboard',
    )
    setLocalCopied(true)
    window.setTimeout(() => setLocalCopied(false), 1800)
  }

  const handleDownloadTab = () => {
    if (activeTab === 'markdown') {
      onDownload(markdown, 'DESIGN.md', 'text/markdown;charset=utf-8')
    } else {
      onDownload(cssVariables, 'design-tokens.css', 'text/css;charset=utf-8')
    }
  }

  const renderedLines = useMemo(() => {
    if (activeTab === 'css') {
      return lines.map((line, i) => ({
        key: i,
        content: renderCssLine(line),
      }))
    }
    let inFence = false
    return lines.map((line, i) => {
      const isFenceMarker = line.trim().startsWith('```')
      const rendered = renderMarkdownLine(line, inFence)
      if (isFenceMarker) {
        inFence = !inFence
      }
      return {
        key: i,
        content: rendered,
      }
    })
  }, [activeTab, lines])

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#0b0b0e] border-l border-zinc-800/80 overflow-hidden @container">
      {/* Output Tabs & Actions Header */}
      <div className="h-10 shrink-0 px-3 border-b border-zinc-800/80 bg-[#0e0e11] flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Export format"
          className="flex items-center gap-1 min-w-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'markdown'}
            onClick={() => onTabChange('markdown')}
            className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'markdown'
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[11px]">DESIGN.md</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'css'}
            onClick={() => onTabChange('css')}
            className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'css'
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[11px] hidden @[500px]:inline">CSS Variables (:root)</span>
            <span className="font-mono text-[11px] @[500px]:hidden">CSS (:root)</span>
          </button>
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
            <span className="hidden @[480px]:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopyTab}
            className="h-7 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-[11px] font-medium text-zinc-200 flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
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
            title={activeTab === 'markdown' ? 'Download DESIGN.md' : 'Download design-tokens.css'}
            aria-label={activeTab === 'markdown' ? 'Download DESIGN.md' : 'Download design-tokens.css'}
            className="h-7 px-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 hover:text-zinc-100 flex items-center gap-1 transition-colors duration-150 cursor-pointer"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline font-mono">
              {activeTab === 'markdown' ? '.md' : '.css'}
            </span>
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
        <span>
          {activeTab === 'markdown'
            ? 'Formatted for Cursor, Antigravity, and Claude Code'
            : 'Paste directly into globals.css'}
        </span>
        <div className="flex items-center gap-3 shrink-0 tabular-nums">
          <span>{lines.length} lines</span>
          <span className="hidden sm:inline">~{approxTokens} tokens</span>
        </div>
      </div>
    </div>
  )
}
