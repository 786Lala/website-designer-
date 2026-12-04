import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { LivePreview } from './components/LivePreview'
import { OutputPanel } from './components/OutputPanel'
import { SidebarEditor } from './components/SidebarEditor'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import { DEFAULT_STATE, PRESETS } from './data/presets'
import type {
  ColorMode,
  ColorTokens,
  DesignSystemState,
  EmojiTokens,
  OutputTab,
  ViewMode,
} from './types/designSystem'
import { flipColorMode, generateHarmoniousDesignSystem } from './utils/color'
import { loadGoogleFont } from './utils/fonts'
import { generateCssVariables, generateDesignMd } from './utils/generators'
import { loadDesignSystem, saveDesignSystem } from './utils/storage'

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

function triggerFileDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function App() {
  const [state, setState] = useState<DesignSystemState>(() => loadDesignSystem())
  const [viewMode, setViewMode] = useState<ViewMode>('preview')
  const [outputTab, setOutputTab] = useState<OutputTab>('markdown')
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false)
  const [copiedTopBar, setCopiedTopBar] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 2400)
  }, [])

  // Persist to localStorage
  useEffect(() => {
    saveDesignSystem(state)
  }, [state])

  // Dynamically load selected Google Fonts
  useEffect(() => {
    loadGoogleFont(state.typography.headingFont)
    loadGoogleFont(state.typography.bodyFont)
  }, [state.typography.headingFont, state.typography.bodyFont])

  // Generate outputs reactively
  const markdownOutput = useMemo(() => generateDesignMd(state), [state])
  const cssOutput = useMemo(() => generateCssVariables(state), [state])

  const handleSelectPreset = useCallback(
    (presetId: string) => {
      const preset = PRESETS.find((p) => p.id === presetId)
      if (!preset) return
      setState((prev) => ({
        presetId: preset.id,
        ...preset.state,
        customGuardrails: prev.customGuardrails,
      }))
      showToast(`Applied "${preset.name}" preset`)
    },
    [showToast],
  )

  const handleRandomize = useCallback(() => {
    setState((prev) => {
      const next = generateHarmoniousDesignSystem(prev)
      showToast(`Generated harmonious "${next.systemName}" palette`)
      return next
    })
  }, [showToast])

  const handleUpdateColors = useCallback((partial: Partial<ColorTokens>) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      colors: { ...prev.colors, ...partial },
    }))
  }, [])

  const handleSwitchMode = useCallback((mode: ColorMode) => {
    setState((prev) => {
      if (prev.mode === mode) return prev
      return {
        ...prev,
        presetId: 'custom',
        mode,
        colors: flipColorMode(prev.colors, mode),
      }
    })
  }, [])

  const handleUpdateTypography = useCallback(
    (partial: Partial<DesignSystemState['typography']>) => {
      setState((prev) => ({
        ...prev,
        presetId: 'custom',
        typography: { ...prev.typography, ...partial },
      }))
    },
    [],
  )

  const handleUpdateShape = useCallback((partial: Partial<DesignSystemState['shape']>) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      shape: { ...prev.shape, ...partial },
    }))
  }, [])

  const handleUpdateComponents = useCallback(
    (partial: Partial<DesignSystemState['components']>) => {
      setState((prev) => ({
        ...prev,
        presetId: 'custom',
        components: { ...prev.components, ...partial },
      }))
    },
    [],
  )

  const handleUpdateEmojis = useCallback((partial: Partial<EmojiTokens>) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      emojis: { ...prev.emojis, ...partial },
    }))
  }, [])

  const handleToggleApprovedEmoji = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.emojis.approvedIds.includes(id)
      return {
        ...prev,
        presetId: 'custom',
        emojis: {
          ...prev.emojis,
          approvedIds: exists
            ? prev.emojis.approvedIds.filter((item) => item !== id)
            : [...prev.emojis.approvedIds, id],
        },
      }
    })
  }, [])

  const handleToggleGuardrail = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.guardrails.includes(id)
      return {
        ...prev,
        presetId: 'custom',
        guardrails: exists
          ? prev.guardrails.filter((g) => g !== id)
          : [...prev.guardrails, id],
      }
    })
  }, [])

  const handleAddCustomGuardrail = useCallback((rule: string) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      customGuardrails: [...prev.customGuardrails, rule],
    }))
  }, [])

  const handleRemoveCustomGuardrail = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      customGuardrails: prev.customGuardrails.filter((_, i) => i !== index),
    }))
  }, [])

  const handleUpdateSystemName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      systemName: name,
    }))
  }, [])

  const handleReset = useCallback(() => {
    setState(DEFAULT_STATE)
    showToast('Reset to default Linear Dark preset')
  }, [showToast])

  const handleCopyContent = useCallback(
    async (content: string, toastText: string) => {
      const ok = await copyTextToClipboard(content)
      showToast(ok ? toastText : 'Unable to access clipboard')
    },
    [showToast],
  )

  const handleCopyMarkdownTopBar = useCallback(async () => {
    const ok = await copyTextToClipboard(markdownOutput)
    if (ok) {
      setCopiedTopBar(true)
      showToast('DESIGN.md copied to clipboard')
      window.setTimeout(() => setCopiedTopBar(false), 1800)
    } else {
      showToast('Unable to access clipboard')
    }
  }, [markdownOutput, showToast])

  const handleDownloadMarkdown = useCallback(() => {
    triggerFileDownload(markdownOutput, 'DESIGN.md', 'text/markdown;charset=utf-8')
    showToast('Downloaded DESIGN.md')
  }, [markdownOutput, showToast])

  const handleDownloadCustom = useCallback(
    (content: string, filename: string, mime: string) => {
      triggerFileDownload(content, filename, mime)
      showToast(`Downloaded ${filename}`)
    },
    [showToast],
  )

  return (
    <div className="h-screen w-screen flex flex-col bg-[#09090b] text-zinc-100 overflow-hidden">
      <TopBar
        state={state}
        viewMode={viewMode}
        copied={copiedTopBar}
        onSelectPreset={handleSelectPreset}
        onRandomize={handleRandomize}
        onViewModeChange={setViewMode}
        onCopyMarkdown={handleCopyMarkdownTopBar}
        onDownloadMarkdown={handleDownloadMarkdown}
      />

      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Mobile Sidebar Toggle FAB */}
        <button
          type="button"
          onClick={() => setSidebarOpenMobile((v) => !v)}
          aria-expanded={sidebarOpenMobile}
          className="md:hidden fixed bottom-4 left-4 z-40 h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-100 shadow-lg shadow-black/40 flex items-center gap-2 cursor-pointer"
        >
          {sidebarOpenMobile ? (
            <>
              <PanelLeftClose className="w-4 h-4" />
              <span>Close Tokens</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-4 h-4" />
              <span>Edit Tokens</span>
            </>
          )}
        </button>

        {/* Left Sidebar: Visual Token Editor */}
        <div
          className={`${
            sidebarOpenMobile
              ? 'fixed inset-y-14 left-0 z-30 w-[320px] shadow-2xl shadow-black/80'
              : 'hidden'
          } md:static md:block md:z-auto h-full`}
        >
          <SidebarEditor
            state={state}
            onUpdateColors={handleUpdateColors}
            onSwitchMode={handleSwitchMode}
            onUpdateTypography={handleUpdateTypography}
            onUpdateShape={handleUpdateShape}
            onUpdateComponents={handleUpdateComponents}
            onUpdateEmojis={handleUpdateEmojis}
            onToggleApprovedEmoji={handleToggleApprovedEmoji}
            onToggleGuardrail={handleToggleGuardrail}
            onAddCustomGuardrail={handleAddCustomGuardrail}
            onRemoveCustomGuardrail={handleRemoveCustomGuardrail}
            onUpdateSystemName={handleUpdateSystemName}
            onReset={handleReset}
          />
        </div>

        {/* Main Workspace: Live Preview &/or Output */}
        <main className="flex-1 flex min-w-0 h-full overflow-hidden">
          {(viewMode === 'preview' || viewMode === 'split') && (
            <div
              className={
                viewMode === 'split'
                  ? 'flex-1 min-w-0 h-full flex'
                  : 'flex-1 min-w-0 h-full flex'
              }
            >
              <LivePreview state={state} />
            </div>
          )}

          {(viewMode === 'output' || viewMode === 'split') && (
            <div
              className={
                viewMode === 'split'
                  ? 'w-[42%] xl:w-[44%] min-w-[360px] max-w-[620px] h-full hidden lg:flex'
                  : 'flex-1 min-w-0 h-full flex'
              }
            >
              <OutputPanel
                markdown={markdownOutput}
                cssVariables={cssOutput}
                activeTab={outputTab}
                onTabChange={setOutputTab}
                onCopy={handleCopyContent}
                onDownload={handleDownloadCustom}
              />
            </div>
          )}
        </main>
      </div>

      <Toast message={toastMessage} />
    </div>
  )
}
