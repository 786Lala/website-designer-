import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { A11yAuditPanel } from './components/A11yAuditPanel'
import { CompareView } from './components/CompareView'
import { ImportModal } from './components/ImportModal'
import { LivePreview } from './components/LivePreview'
import { EXPORT_META, OutputPanel } from './components/OutputPanel'
import { SidebarEditor } from './components/SidebarEditor'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import { DEFAULT_STATE, PRESETS } from './data/presets'
import type {
  ColorMode,
  ColorTokens,
  DesignSnapshot,
  DesignSystemState,
  EmojiTokens,
  MotionTokens,
  OutputTab,
  ViewMode,
} from './types/designSystem'
import {
  buildContrastMatrix,
  flipColorMode,
  generateHarmoniousDesignSystem,
} from './utils/color'
import { loadGoogleFont } from './utils/fonts'
import {
  generateCssVariables,
  generateDesignMd,
  generateTailwindTheme,
  generateW3cTokensJson,
} from './utils/generators'
import {
  loadDesignSystem,
  loadSnapshots,
  saveDesignSystem,
  saveSnapshots,
} from './utils/storage'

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
  const [snapshots, setSnapshots] = useState<DesignSnapshot[]>(() => loadSnapshots())
  const [viewMode, setViewMode] = useState<ViewMode>('preview')
  const [compareMode, setCompareMode] = useState(false)
  const [outputTab, setOutputTab] = useState<OutputTab>('markdown')
  const [importOpen, setImportOpen] = useState(false)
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
    }, 2600)
  }, [])

  // Persist active state & snapshots in localStorage
  useEffect(() => {
    saveDesignSystem(state)
  }, [state])

  useEffect(() => {
    saveSnapshots(snapshots)
  }, [snapshots])

  // Dynamically load selected Google Fonts
  useEffect(() => {
    loadGoogleFont(state.typography.headingFont)
    loadGoogleFont(state.typography.bodyFont)
  }, [state.typography.headingFont, state.typography.bodyFont])

  // Preload preset fonts when Compare mode opens
  useEffect(() => {
    if (!compareMode) return
    for (const p of PRESETS) {
      loadGoogleFont(p.state.typography.headingFont)
      loadGoogleFont(p.state.typography.bodyFont)
    }
  }, [compareMode])

  // Live Contrast Matrix for A11y Audit & TopBar badge
  const contrastMatrix = useMemo(() => buildContrastMatrix(state.colors), [state.colors])

  // Multi-Format Compiler Artifacts
  const exportArtifacts = useMemo(
    () => ({
      markdown: generateDesignMd(state),
      tailwind: generateTailwindTheme(state),
      w3c: generateW3cTokensJson(state),
      css: generateCssVariables(state),
    }),
    [state],
  )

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
      const flipped = flipColorMode(prev.colors, mode)
      return {
        ...prev,
        presetId: 'custom',
        mode,
        colors: flipped,
        shape: {
          ...prev.shape,
          focusRing: { ...prev.shape.focusRing, color: flipped.primary },
        },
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

  const handleUpdateMotion = useCallback((partial: Partial<MotionTokens>) => {
    setState((prev) => ({
      ...prev,
      presetId: 'custom',
      motion: { ...prev.motion, ...partial },
    }))
  }, [])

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
    setState((prev) => ({ ...prev, systemName: name }))
  }, [])

  const handleReset = useCallback(() => {
    setState(DEFAULT_STATE)
    showToast('Reset to default Linear Dark preset')
  }, [showToast])

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setCompareMode(false)
    setViewMode(mode)
  }, [])

  const handleAutoFixToken = useCallback(
    (tokenKey: keyof ColorTokens, newHex: string, message: string) => {
      setState((prev) => ({
        ...prev,
        presetId: 'custom',
        colors: { ...prev.colors, [tokenKey]: newHex },
      }))
      showToast(message)
    },
    [showToast],
  )

  const handleAutoFixAll = useCallback(
    (updates: Partial<ColorTokens>, count: number) => {
      setState((prev) => ({
        ...prev,
        presetId: 'custom',
        colors: { ...prev.colors, ...updates },
      }))
      showToast(`OKLCH Auto-Fixed ${count} failing foreground token${count === 1 ? '' : 's'}`)
    },
    [showToast],
  )

  const handleSaveSnapshot = useCallback(() => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const snap: DesignSnapshot = {
      id: `snap-${Date.now()}`,
      name: `${state.systemName || 'Custom'} (${time})`,
      createdAt: new Date().toISOString(),
      state: JSON.parse(JSON.stringify(state)) as DesignSystemState,
    }
    setSnapshots((prev) => [snap, ...prev].slice(0, 12))
    showToast(`Saved snapshot "${snap.name}"`)
  }, [state, showToast])

  const handleDeleteSnapshot = useCallback(
    (id: string) => {
      setSnapshots((prev) => prev.filter((s) => s.id !== id))
      showToast('Deleted snapshot')
    },
    [showToast],
  )

  const handlePullCompareToken = useCallback(
    (updater: (prev: DesignSystemState) => DesignSystemState, label: string) => {
      setState(updater)
      showToast(label)
    },
    [showToast],
  )

  const handleApplyImport = useCallback(
    (nextState: DesignSystemState, matchedCount: number) => {
      setState(nextState)
      showToast(`Imported ${matchedCount} tokens into studio`)
    },
    [showToast],
  )

  const handleCopyContent = useCallback(
    async (content: string, toastText: string) => {
      const ok = await copyTextToClipboard(content)
      showToast(ok ? toastText : 'Unable to access clipboard')
    },
    [showToast],
  )

  const handleCopyActiveTopBar = useCallback(async () => {
    const meta = EXPORT_META[outputTab]
    const ok = await copyTextToClipboard(exportArtifacts[outputTab])
    if (ok) {
      setCopiedTopBar(true)
      showToast(`${meta.filename} copied to clipboard`)
      window.setTimeout(() => setCopiedTopBar(false), 1800)
    } else {
      showToast('Unable to access clipboard')
    }
  }, [exportArtifacts, outputTab, showToast])

  const handleDownloadActiveTopBar = useCallback(() => {
    const meta = EXPORT_META[outputTab]
    triggerFileDownload(exportArtifacts[outputTab], meta.filename, meta.mime)
    showToast(`Downloaded ${meta.filename}`)
  }, [exportArtifacts, outputTab, showToast])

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
        compareMode={compareMode}
        activeOutputTab={outputTab}
        failingA11yCount={contrastMatrix.failingCount}
        copied={copiedTopBar}
        onSelectPreset={handleSelectPreset}
        onRandomize={handleRandomize}
        onOpenImport={() => setImportOpen(true)}
        onToggleCompare={() => setCompareMode((v) => !v)}
        onViewModeChange={handleViewModeChange}
        onCopyActiveExport={handleCopyActiveTopBar}
        onDownloadActiveExport={handleDownloadActiveTopBar}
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
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              <span>Close Tokens</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              <span>Edit Tokens</span>
            </>
          )}
        </button>

        {/* Left Sidebar: 7-Section Visual Token Editor */}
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
            onUpdateMotion={handleUpdateMotion}
            onUpdateEmojis={handleUpdateEmojis}
            onToggleApprovedEmoji={handleToggleApprovedEmoji}
            onToggleGuardrail={handleToggleGuardrail}
            onAddCustomGuardrail={handleAddCustomGuardrail}
            onRemoveCustomGuardrail={handleRemoveCustomGuardrail}
            onUpdateSystemName={handleUpdateSystemName}
            onReset={handleReset}
          />
        </div>

        {/* Main Workspace */}
        <main className="flex-1 flex min-w-0 h-full overflow-hidden">
          {compareMode ? (
            <CompareView
              current={state}
              snapshots={snapshots}
              onSaveSnapshot={handleSaveSnapshot}
              onDeleteSnapshot={handleDeleteSnapshot}
              onPullToken={handlePullCompareToken}
            />
          ) : viewMode === 'a11y' ? (
            <A11yAuditPanel
              colors={state.colors}
              matrix={contrastMatrix}
              onAutoFixToken={handleAutoFixToken}
              onAutoFixAll={handleAutoFixAll}
            />
          ) : (
            <>
              {(viewMode === 'preview' || viewMode === 'split') && (
                <div className="flex-1 min-w-0 h-full flex">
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
                    artifacts={exportArtifacts}
                    activeTab={outputTab}
                    onTabChange={setOutputTab}
                    onCopy={handleCopyContent}
                    onDownload={handleDownloadCustom}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ImportModal
        open={importOpen}
        currentState={state}
        onClose={() => setImportOpen(false)}
        onApplyImport={handleApplyImport}
      />

      <Toast message={toastMessage} />
    </div>
  )
}
