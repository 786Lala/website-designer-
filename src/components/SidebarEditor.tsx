import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Box,
  Check,
  ChevronDown,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sun,
  Type,
  X,
} from 'lucide-react'
import { CURATED_EMOJIS } from '../data/emojis'
import { FONT_OPTIONS, getFontOption } from '../data/fonts'
import { GUARDRAIL_OPTIONS } from '../data/guardrails'
import type {
  BorderWidthPreset,
  ColorMode,
  ColorTokens,
  ComponentStylePreset,
  CssEmojiMotion,
  DesignSystemState,
  EmojiSizeScale,
  EmojiStyle,
  EmojiTokens,
  EmojiTrigger,
  HeadingWeight,
  LetterSpacingPreset,
  ModularRatio,
  MotionTokens,
  PaddingDensityPreset,
  ShadowStylePreset,
} from '../types/designSystem'
import { evaluateContrast, isValidHex, normalizeHex } from '../utils/color'
import { computeFluidTypeScale, MODULAR_RATIOS } from '../utils/typography'
import { AnimatedEmoji } from './AnimatedEmoji'
import { MotionEditor } from './MotionEditor'

interface SidebarEditorProps {
  state: DesignSystemState
  onUpdateColors: (partial: Partial<ColorTokens>) => void
  onSwitchMode: (mode: ColorMode) => void
  onUpdateTypography: (partial: Partial<DesignSystemState['typography']>) => void
  onUpdateShape: (partial: Partial<DesignSystemState['shape']>) => void
  onUpdateComponents: (partial: Partial<DesignSystemState['components']>) => void
  onUpdateMotion: (partial: Partial<MotionTokens>) => void
  onUpdateEmojis: (partial: Partial<EmojiTokens>) => void
  onToggleApprovedEmoji: (id: string) => void
  onToggleGuardrail: (id: string) => void
  onAddCustomGuardrail: (rule: string) => void
  onRemoveCustomGuardrail: (index: number) => void
  onUpdateSystemName: (name: string) => void
  onReset: () => void
}

const COLOR_FIELDS: { key: keyof ColorTokens; label: string; varName: string }[] = [
  { key: 'background', label: 'Background', varName: '--color-bg' },
  { key: 'surface', label: 'Surface / Card', varName: '--color-surface' },
  { key: 'primary', label: 'Primary Accent', varName: '--color-primary' },
  { key: 'secondary', label: 'Secondary', varName: '--color-secondary' },
  { key: 'textPrimary', label: 'Text Primary', varName: '--color-text-primary' },
  { key: 'textMuted', label: 'Text Muted', varName: '--color-text-muted' },
  { key: 'border', label: 'Border', varName: '--color-border' },
  { key: 'error', label: 'Error', varName: '--color-error' },
  { key: 'success', label: 'Success', varName: '--color-success' },
]

function ColorTokenRow({
  label,
  varName,
  value,
  onChange,
}: {
  label: string
  varName: string
  value: string
  onChange: (hex: string) => void
}) {
  const [draft, setDraft] = useState(value)

  useEffect(() => {
    setDraft(value)
  }, [value])

  const handleTextChange = (raw: string) => {
    const formatted = raw.startsWith('#') ? raw : `#${raw}`
    setDraft(formatted.toUpperCase())
    if (isValidHex(formatted)) {
      onChange(normalizeHex(formatted))
    }
  }

  const handleBlur = () => {
    if (isValidHex(draft)) {
      const clean = normalizeHex(draft)
      setDraft(clean)
      onChange(clean)
    } else {
      setDraft(value)
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <div className="min-w-0">
        <div className="text-xs font-medium text-zinc-200 leading-tight">{label}</div>
        <div className="text-[10px] font-mono text-zinc-500 leading-tight mt-0.5 truncate">
          {varName}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <label className="relative w-7 h-7 rounded-md border border-zinc-700/90 overflow-hidden cursor-pointer shadow-inner shrink-0 hover:border-zinc-500 transition-colors">
          <span className="block w-full h-full" style={{ backgroundColor: value }} />
          <input
            type="color"
            value={normalizeHex(value)}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`Pick ${label} color`}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} hex value`}
          className="w-[78px] h-7 px-2 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-500 text-[11px] font-mono text-zinc-200 uppercase tracking-wide"
        />
      </div>
    </div>
  )
}

function CollapsibleSection({
  title,
  icon: Icon,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string
  icon: typeof Palette
  badge?: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className="border-b border-zinc-800/80">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 hover:bg-zinc-900/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-zinc-200 truncate">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
          <ChevronDown
            aria-hidden="true"
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>
      {open && <div className="px-4 pb-4 pt-0.5 space-y-3">{children}</div>}
    </section>
  )
}

function radiusDescriptor(px: number): string {
  if (px === 0) return 'Sharp'
  if (px <= 6) return 'Crisp'
  if (px <= 12) return 'Balanced'
  if (px <= 18) return 'Soft'
  return 'Pill'
}

function EmojiPickerTile({
  emoji,
  selected,
  styleMode,
  cssMotion,
  trigger,
  respectReducedMotion,
  simulateReducedMotion,
  onToggle,
}: {
  emoji: (typeof CURATED_EMOJIS)[number]
  selected: boolean
  styleMode: EmojiStyle
  cssMotion: CssEmojiMotion
  trigger: EmojiTrigger
  respectReducedMotion: boolean
  simulateReducedMotion: boolean
  onToggle: () => void
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      type="button"
      aria-pressed={selected}
      title={`${emoji.name} (${emoji.codepoint}) — ${emoji.usageHint}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
      className={`studio-press relative h-10 rounded-md border flex items-center justify-center cursor-pointer ${
        selected
          ? 'bg-zinc-800/90 border-zinc-400/80'
          : 'bg-zinc-900/50 border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-900'
      }`}
    >
      <AnimatedEmoji
        emoji={emoji}
        styleMode={styleMode}
        cssMotion={cssMotion}
        trigger={trigger}
        sizePx={22}
        respectReducedMotion={respectReducedMotion}
        simulateReducedMotion={simulateReducedMotion}
        forceActive={hovered}
      />
      {selected && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-zinc-100"
        />
      )}
    </button>
  )
}

export function SidebarEditor({
  state,
  onUpdateColors,
  onSwitchMode,
  onUpdateTypography,
  onUpdateShape,
  onUpdateComponents,
  onUpdateMotion,
  onUpdateEmojis,
  onToggleApprovedEmoji,
  onToggleGuardrail,
  onAddCustomGuardrail,
  onRemoveCustomGuardrail,
  onUpdateSystemName,
  onReset,
}: SidebarEditorProps) {
  const [showContrastDetails, setShowContrastDetails] = useState(false)
  const [customRuleDraft, setCustomRuleDraft] = useState('')

  const contrast = evaluateContrast(state.colors)
  const headingFontInfo = getFontOption(state.typography.headingFont)
  const fluidSteps = computeFluidTypeScale(state.typography.fluid, state.typography.baseScale)
  const categories = ['Sans', 'Display', 'Serif', 'Mono'] as const

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customRuleDraft.trim()
    if (!trimmed) return
    onAddCustomGuardrail(trimmed)
    setCustomRuleDraft('')
  }

  return (
    <aside className="w-full md:w-[320px] xl:w-[344px] shrink-0 bg-[#0e0e11] border-r border-zinc-800/80 flex flex-col h-full overflow-hidden">
      {/* Studio System Name Bar */}
      <div className="px-4 py-2.5 border-b border-zinc-800/80 flex items-center justify-between gap-2 bg-[#111114]">
        <div className="flex-1 min-w-0">
          <label
            htmlFor="system-name-input"
            className="block text-[11px] font-medium text-zinc-400"
          >
            Design system name
          </label>
          <input
            id="system-name-input"
            type="text"
            value={state.systemName}
            onChange={(e) => onUpdateSystemName(e.target.value)}
            placeholder="Untitled Design System"
            className="w-full bg-transparent text-xs font-medium text-zinc-100 placeholder:text-zinc-600 focus:outline-none mt-0.5 truncate"
          />
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Reset to default Linear Dark preset"
          aria-label="Reset to default Linear Dark preset"
          className="studio-press h-7 w-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Token Controls */}
      <div className="flex-1 overflow-y-auto studio-scroll">
        {/* 1. COLORS */}
        <CollapsibleSection
          title="Colors"
          icon={Palette}
          badge={
            contrast.hasWarning ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-rose-500/45 text-[10px] font-medium text-rose-300 tabular-nums">
                <AlertTriangle className="w-2.5 h-2.5 text-rose-400" aria-hidden="true" />
                Low Contrast
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-medium text-zinc-300 tabular-nums">
                {contrast.level} {contrast.primaryRatio.toFixed(1)}:1
              </span>
            )
          }
        >
          {/* Light / Dark Surface Polarity Toggle */}
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              aria-pressed={state.mode === 'light'}
              onClick={() => onSwitchMode('light')}
              className={`h-7 rounded text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                state.mode === 'light'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light Surface
            </button>
            <button
              type="button"
              aria-pressed={state.mode === 'dark'}
              onClick={() => onSwitchMode('dark')}
              className={`h-7 rounded text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                state.mode === 'dark'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark Surface
            </button>
          </div>

          {/* Contrast Warning / Audit Banner */}
          <div
            className={`rounded-md border px-2.5 py-2 text-[11px] transition-colors duration-150 ${
              contrast.hasWarning
                ? 'bg-zinc-900 border-rose-500/45 text-zinc-200'
                : 'bg-zinc-900/70 border-zinc-800/90 text-zinc-400'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowContrastDetails((v) => !v)}
              aria-expanded={showContrastDetails || contrast.hasWarning}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-medium tabular-nums">
                {contrast.hasWarning ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
                    <span className="text-rose-200">
                      Contrast warning ({contrast.primaryRatio.toFixed(1)}:1)
                    </span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 text-zinc-300 shrink-0" aria-hidden="true" />
                    <span className="text-zinc-300">
                      WCAG {contrast.level} ({contrast.primaryRatio.toFixed(1)}:1)
                    </span>
                  </>
                )}
              </span>
              <span className="text-[10px] underline decoration-dotted opacity-75">
                {showContrastDetails ? 'Hide' : 'Audit'}
              </span>
            </button>

            {(showContrastDetails || contrast.hasWarning) && (
              <div className="mt-2 pt-2 border-t border-zinc-800 space-y-1">
                {contrast.checks.map((chk) => {
                  const ok = chk.label.startsWith('Muted') ? chk.passesLarge : chk.passesAA
                  return (
                    <div
                      key={chk.label}
                      className="flex items-center justify-between text-[11px] tabular-nums"
                    >
                      <span className="text-zinc-400">{chk.label}</span>
                      <span className={ok ? 'text-zinc-200' : 'text-rose-300 font-semibold'}>
                        {chk.ratio.toFixed(2)}:1 {chk.passesAAA ? 'AAA' : ok ? 'AA' : 'LOW'}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* 9 Color Token Rows */}
          <div className="divide-y divide-zinc-800/60">
            {COLOR_FIELDS.map((field) => (
              <ColorTokenRow
                key={field.key}
                label={field.label}
                varName={field.varName}
                value={state.colors[field.key]}
                onChange={(hex) => onUpdateColors({ [field.key]: hex })}
              />
            ))}
          </div>
        </CollapsibleSection>

        {/* 2. TYPOGRAPHY & FLUID CLAMP() SCALE */}
        <CollapsibleSection
          title="Typography & Fluid Scale"
          icon={Type}
          badge={
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {state.typography.fluid.enabled
                ? `clamp · ${state.typography.fluid.ratio}`
                : `${state.typography.baseScale}px`}
            </span>
          }
        >
          {/* Heading Font */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="heading-font-select"
                className="text-[11px] font-medium text-zinc-400"
              >
                Heading Font
              </label>
              <span className="text-[10px] text-zinc-500">{headingFontInfo.category}</span>
            </div>
            <select
              id="heading-font-select"
              value={state.typography.headingFont}
              onChange={(e) => onUpdateTypography({ headingFont: e.target.value })}
              className="w-full h-8 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 text-xs text-zinc-100 cursor-pointer"
            >
              {categories.map((cat) => (
                <optgroup key={cat} label={cat} className="bg-zinc-950 text-zinc-300">
                  {FONT_OPTIONS.filter((f) => f.category === cat).map((f) => (
                    <option key={f.family} value={f.family} className="bg-zinc-950 text-zinc-100">
                      {f.family}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Body Font */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="body-font-select" className="text-[11px] font-medium text-zinc-400">
                Body Font
              </label>
              <span className="text-[10px] text-zinc-500">
                {getFontOption(state.typography.bodyFont).category}
              </span>
            </div>
            <select
              id="body-font-select"
              value={state.typography.bodyFont}
              onChange={(e) => onUpdateTypography({ bodyFont: e.target.value })}
              className="w-full h-8 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 text-xs text-zinc-100 cursor-pointer"
            >
              {categories.map((cat) => (
                <optgroup key={cat} label={cat} className="bg-zinc-950 text-zinc-300">
                  {FONT_OPTIONS.filter((f) => f.category === cat).map((f) => (
                    <option key={f.family} value={f.family} className="bg-zinc-950 text-zinc-100">
                      {f.family}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Heading Weight */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">Heading Weight</span>
              <span className="text-[11px] text-zinc-500 tabular-nums">
                {state.typography.headingWeight}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              {([500, 600, 700, 800] as HeadingWeight[]).map((weight) => (
                <button
                  key={weight}
                  type="button"
                  aria-pressed={state.typography.headingWeight === weight}
                  onClick={() => onUpdateTypography({ headingWeight: weight })}
                  className={`h-7 rounded text-[11px] tabular-nums transition-colors duration-150 cursor-pointer ${
                    state.typography.headingWeight === weight
                      ? 'bg-zinc-800 text-zinc-100 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {weight}
                </button>
              ))}
            </div>
          </div>

          {/* Letter Spacing */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400 block">
              Heading Letter-Spacing
            </span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              {(
                [
                  { id: 'tight', label: 'Tight' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'wide', label: 'Wide' },
                ] as { id: LetterSpacingPreset; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={state.typography.letterSpacing === opt.id}
                  onClick={() => onUpdateTypography({ letterSpacing: opt.id })}
                  className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                    state.typography.letterSpacing === opt.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Base Scale */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="base-scale-slider" className="text-[11px] font-medium text-zinc-400">
                Base Scale
              </label>
              <span className="text-[11px] text-zinc-300 tabular-nums">
                {state.typography.baseScale}px{' '}
                <span className="text-zinc-500">
                  ({(state.typography.baseScale / 16).toFixed(2)}rem)
                </span>
              </span>
            </div>
            <input
              id="base-scale-slider"
              type="range"
              min={14}
              max={18}
              step={1}
              value={state.typography.baseScale}
              onChange={(e) => onUpdateTypography({ baseScale: Number(e.target.value) })}
              className="studio-range"
            />
          </div>

          {/* Fluid clamp() Scale Toggle & Controls */}
          <div className="rounded-md bg-zinc-900/60 border border-zinc-800 p-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-medium text-zinc-200">Fluid clamp() scale</div>
                <div className="text-[10px] text-zinc-500">Auto-computed viewport scaling</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.typography.fluid.enabled}
                aria-label="Enable fluid clamp typography scale"
                onClick={() =>
                  onUpdateTypography({
                    fluid: {
                      ...state.typography.fluid,
                      enabled: !state.typography.fluid.enabled,
                    },
                  })
                }
                className={`relative w-9 h-5 rounded-full border transition-colors duration-150 shrink-0 cursor-pointer ${
                  state.typography.fluid.enabled
                    ? 'bg-zinc-100 border-zinc-100'
                    : 'bg-zinc-800 border-zinc-700'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block w-3.5 h-3.5 rounded-full transition-transform duration-150 ${
                    state.typography.fluid.enabled
                      ? 'bg-zinc-950 translate-x-[17px]'
                      : 'bg-zinc-400 translate-x-[2px]'
                  }`}
                />
              </button>
            </div>

            {state.typography.fluid.enabled && (
              <div className="space-y-2.5 pt-1 border-t border-zinc-800/80">
                <div className="space-y-1">
                  <label htmlFor="modular-ratio-select" className="text-[10px] text-zinc-400 block">
                    Modular Ratio
                  </label>
                  <select
                    id="modular-ratio-select"
                    value={state.typography.fluid.ratio}
                    onChange={(e) =>
                      onUpdateTypography({
                        fluid: {
                          ...state.typography.fluid,
                          ratio: Number(e.target.value) as ModularRatio,
                        },
                      })
                    }
                    className="w-full h-7 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-100 cursor-pointer"
                  >
                    {MODULAR_RATIOS.map((r) => (
                      <option key={r.value} value={r.value} className="bg-zinc-950">
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="fluid-min-vw" className="text-[10px] text-zinc-400 block">
                      Min Viewport (px)
                    </label>
                    <input
                      id="fluid-min-vw"
                      type="number"
                      min={320}
                      max={768}
                      value={state.typography.fluid.minViewport}
                      onChange={(e) =>
                        onUpdateTypography({
                          fluid: {
                            ...state.typography.fluid,
                            minViewport: Math.max(320, Number(e.target.value) || 375),
                          },
                        })
                      }
                      className="w-full h-7 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-200 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="fluid-max-vw" className="text-[10px] text-zinc-400 block">
                      Max Viewport (px)
                    </label>
                    <input
                      id="fluid-max-vw"
                      type="number"
                      min={900}
                      max={1920}
                      value={state.typography.fluid.maxViewport}
                      onChange={(e) =>
                        onUpdateTypography({
                          fluid: {
                            ...state.typography.fluid,
                            maxViewport: Math.max(900, Number(e.target.value) || 1440),
                          },
                        })
                      }
                      className="w-full h-7 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-200 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="fluid-min-base" className="text-[10px] text-zinc-400 block">
                      Min Base (px)
                    </label>
                    <input
                      id="fluid-min-base"
                      type="number"
                      min={12}
                      max={18}
                      value={state.typography.fluid.minBasePx}
                      onChange={(e) =>
                        onUpdateTypography({
                          fluid: {
                            ...state.typography.fluid,
                            minBasePx: Math.max(12, Math.min(20, Number(e.target.value) || 14)),
                          },
                        })
                      }
                      className="w-full h-7 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-200 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="fluid-max-base" className="text-[10px] text-zinc-400 block">
                      Max Base (px)
                    </label>
                    <input
                      id="fluid-max-base"
                      type="number"
                      min={14}
                      max={22}
                      value={state.typography.fluid.maxBasePx}
                      onChange={(e) =>
                        onUpdateTypography({
                          fluid: {
                            ...state.typography.fluid,
                            maxBasePx: Math.max(14, Math.min(24, Number(e.target.value) || 16)),
                          },
                        })
                      }
                      className="w-full h-7 px-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-200 tabular-nums"
                    />
                  </div>
                </div>

                {/* Compact Formula Table */}
                <div className="rounded bg-[#0a0a0d] border border-zinc-800/90 divide-y divide-zinc-800/70">
                  {fluidSteps.map((step) => (
                    <div
                      key={step.id}
                      className="px-2 py-1 flex items-center justify-between gap-2 text-[10px]"
                    >
                      <span className="font-semibold text-zinc-300 w-9 shrink-0">
                        {step.label}
                      </span>
                      <code className="font-mono text-zinc-400 truncate" title={step.clampVw}>
                        {step.clampVw}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CollapsibleSection>

        {/* 3. SHAPE, DEPTH & FOCUS RINGS */}
        <CollapsibleSection
          title="Shape, Depth & Focus Rings"
          icon={Box}
          badge={
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {state.shape.borderRadius}px
            </span>
          }
        >
          {/* Border Radius */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="radius-slider" className="text-[11px] font-medium text-zinc-400">
                Border Radius
              </label>
              <span className="text-[11px] text-zinc-200 tabular-nums">
                {state.shape.borderRadius}px{' '}
                <span className="text-zinc-500">
                  · {radiusDescriptor(state.shape.borderRadius)}
                </span>
              </span>
            </div>
            <input
              id="radius-slider"
              type="range"
              min={0}
              max={24}
              step={2}
              value={state.shape.borderRadius}
              onChange={(e) => onUpdateShape({ borderRadius: Number(e.target.value) })}
              className="studio-range"
            />
          </div>

          {/* Border Width */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400 block">Border Width</span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              {(
                [
                  { id: 'none', label: 'None' },
                  { id: 'subtle', label: '1px Subtle' },
                  { id: 'bold', label: '2px Bold' },
                ] as { id: BorderWidthPreset; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={state.shape.borderWidth === opt.id}
                  onClick={() => onUpdateShape({ borderWidth: opt.id })}
                  className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                    state.shape.borderWidth === opt.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shadow Style */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400 block">Shadow Style</span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              {(
                [
                  { id: 'flat', label: 'Flat' },
                  { id: 'soft', label: 'Soft' },
                  { id: 'hard', label: 'Hard Offset' },
                ] as { id: ShadowStylePreset; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={state.shape.shadowStyle === opt.id}
                  onClick={() => onUpdateShape({ shadowStyle: opt.id })}
                  className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                    state.shape.shadowStyle === opt.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Keyboard Focus Ring */}
          <div className="pt-2 border-t border-zinc-800/80 space-y-2">
            <span className="text-[11px] font-medium text-zinc-300 block">
              Keyboard Focus Ring
            </span>
            <ColorTokenRow
              label="Ring Color"
              varName="--color-focus-ring"
              value={state.shape.focusRing.color}
              onChange={(hex) =>
                onUpdateShape({
                  focusRing: { ...state.shape.focusRing, color: hex },
                })
              }
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 block">Width</span>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                  {([1, 2, 3] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={state.shape.focusRing.width === w}
                      onClick={() =>
                        onUpdateShape({
                          focusRing: { ...state.shape.focusRing, width: w },
                        })
                      }
                      className={`h-6 rounded text-[10px] tabular-nums cursor-pointer ${
                        state.shape.focusRing.width === w
                          ? 'bg-zinc-800 text-zinc-100 font-semibold'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 block">Offset</span>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                  {([0, 2, 4] as const).map((o) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={state.shape.focusRing.offset === o}
                      onClick={() =>
                        onUpdateShape({
                          focusRing: { ...state.shape.focusRing, offset: o },
                        })
                      }
                      className={`h-6 rounded text-[10px] tabular-nums cursor-pointer ${
                        state.shape.focusRing.offset === o
                          ? 'bg-zinc-800 text-zinc-100 font-semibold'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {o}px
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* 4. BUTTON & INPUT STYLE */}
        <CollapsibleSection
          title="Button & Input Style"
          icon={SlidersHorizontal}
          badge={
            <span className="text-[11px] capitalize text-zinc-500">{state.components.style}</span>
          }
        >
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400 block">Control Style</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'solid', label: 'Solid', desc: 'Filled CTA' },
                  { id: 'outline', label: 'Outline', desc: 'Bordered' },
                  { id: 'ghost', label: 'Ghost', desc: 'Tinted fill' },
                  { id: 'hard-shadow', label: 'Hard Shadow', desc: 'Offset ink' },
                ] as { id: ComponentStylePreset; label: string; desc: string }[]
              ).map((opt) => {
                const active = state.components.style === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateComponents({ style: opt.id })}
                    className={`studio-press px-2.5 py-2 rounded-md border text-left cursor-pointer ${
                      active
                        ? 'bg-zinc-800/90 border-zinc-500 text-zinc-100'
                        : 'bg-zinc-900/60 border-zinc-800/90 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">{opt.desc}</div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400 block">Padding Density</span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              {(
                [
                  { id: 'compact', label: 'Compact' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'spacious', label: 'Spacious' },
                ] as { id: PaddingDensityPreset; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={state.components.density === opt.id}
                  onClick={() => onUpdateComponents({ density: opt.id })}
                  className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                    state.components.density === opt.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </CollapsibleSection>

        {/* 5. MOTION & SPRING PHYSICS */}
        <CollapsibleSection
          title="Motion & Spring Physics"
          icon={Activity}
          badge={
            <span className="text-[11px] capitalize text-zinc-500">{state.motion.mode}</span>
          }
        >
          <MotionEditor
            motion={state.motion}
            primaryColor={state.colors.primary}
            onUpdateMotion={onUpdateMotion}
          />
        </CollapsibleSection>

        {/* 6. ANIMATED EMOJIS & MICRO-DELIGHT */}
        <CollapsibleSection
          title="Animated Emojis"
          icon={Smile}
          badge={
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {state.emojis.enabled ? `${state.emojis.approvedIds.length} approved` : 'Off'}
            </span>
          }
        >
          <div className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-md bg-zinc-900/70 border border-zinc-800">
            <div className="min-w-0">
              <div className="text-xs font-medium text-zinc-200 leading-tight">
                Enable animated emojis
              </div>
              <div className="text-[10px] text-zinc-500 mt-0.5">
                {state.emojis.enabled
                  ? 'Tasteful micro-delight tokens active'
                  : 'AI instructed to ban all UI emojis'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.emojis.enabled}
              aria-label="Enable animated emojis"
              onClick={() => onUpdateEmojis({ enabled: !state.emojis.enabled })}
              className={`relative w-10 h-5.5 rounded-full border transition-colors duration-150 shrink-0 cursor-pointer ${
                state.emojis.enabled
                  ? 'bg-zinc-100 border-zinc-100'
                  : 'bg-zinc-800 border-zinc-700'
              }`}
            >
              <span
                aria-hidden="true"
                className={`block w-4 h-4 rounded-full transition-transform duration-150 ${
                  state.emojis.enabled
                    ? 'bg-zinc-950 translate-x-[19px]'
                    : 'bg-zinc-400 translate-x-[2px]'
                }`}
              />
            </button>
          </div>

          {!state.emojis.enabled ? (
            <p className="text-[11px] text-zinc-500 leading-relaxed px-0.5">
              When off, <span className="font-mono text-zinc-300">DESIGN.md</span> explicitly
              instructs AI coding agents:{' '}
              <em>&ldquo;Do not use emojis in UI copy or components.&rdquo;</em>
            </p>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400 block">Emoji Engine</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'noto', label: 'Google Noto CDN', desc: 'Animated WebP' },
                      { id: 'css', label: 'CSS Micro-Motion', desc: 'System + keyframes' },
                    ] as { id: EmojiStyle; label: string; desc: string }[]
                  ).map((opt) => {
                    const active = state.emojis.style === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onUpdateEmojis({ style: opt.id })}
                        className={`studio-press px-2.5 py-2 rounded-md border text-left cursor-pointer ${
                          active
                            ? 'bg-zinc-800/90 border-zinc-500 text-zinc-100'
                            : 'bg-zinc-900/60 border-zinc-800/90 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">{opt.desc}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {state.emojis.style === 'css' && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400 block">
                    CSS Keyframe Motion
                  </span>
                  <div className="grid grid-cols-4 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                    {(
                      [
                        { id: 'wiggle', label: 'Wiggle' },
                        { id: 'float', label: 'Float' },
                        { id: 'pop', label: 'Pop' },
                        { id: 'pulse', label: 'Pulse' },
                      ] as { id: CssEmojiMotion; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={state.emojis.cssMotion === opt.id}
                        onClick={() => onUpdateEmojis({ cssMotion: opt.id })}
                        className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                          state.emojis.cssMotion === opt.id
                            ? 'bg-zinc-800 text-zinc-100'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-400">Animation Trigger</span>
                  {state.emojis.trigger === 'hover' && (
                    <span className="text-[10px] text-zinc-500">Recommended</span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                  {(
                    [
                      { id: 'hover', label: 'On Hover' },
                      { id: 'loop', label: 'Subtle Loop' },
                      { id: 'static', label: 'Static' },
                    ] as { id: EmojiTrigger; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={state.emojis.trigger === opt.id}
                      onClick={() => onUpdateEmojis({ trigger: opt.id })}
                      className={`h-7 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                        state.emojis.trigger === opt.id
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400 block">Size Scale</span>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                  {(
                    [
                      { id: 'inline', label: 'Inline · 16–20px' },
                      { id: 'accent', label: 'Accent · 28–36px' },
                    ] as { id: EmojiSizeScale; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={state.emojis.sizeScale === opt.id}
                      onClick={() => onUpdateEmojis({ sizeScale: opt.id })}
                      className={`h-7 rounded text-[11px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                        state.emojis.sizeScale === opt.id
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview prefers-reduced-motion Toggle */}
              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-zinc-900/50 border border-zinc-800/80">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-zinc-300 leading-tight">
                    Preview reduced motion
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 mt-0.5 truncate">
                    Simulate prefers-reduced-motion
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.emojis.previewReducedMotion}
                  aria-label="Preview prefers-reduced-motion"
                  onClick={() =>
                    onUpdateEmojis({
                      previewReducedMotion: !state.emojis.previewReducedMotion,
                    })
                  }
                  className={`relative w-9 h-5 rounded-full border transition-colors duration-150 shrink-0 cursor-pointer ${
                    state.emojis.previewReducedMotion
                      ? 'bg-zinc-200 border-zinc-200'
                      : 'bg-zinc-800 border-zinc-700'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`block w-3.5 h-3.5 rounded-full transition-transform duration-150 ${
                      state.emojis.previewReducedMotion
                        ? 'bg-zinc-950 translate-x-[17px]'
                        : 'bg-zinc-400 translate-x-[2px]'
                    }`}
                  />
                </button>
              </div>

              {/* Curated Brand Emoji Picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-400">Approved Brand Set</span>
                  <span className="text-[10px] text-zinc-500 tabular-nums">
                    {state.emojis.approvedIds.length} / {CURATED_EMOJIS.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {CURATED_EMOJIS.map((emoji) => (
                    <EmojiPickerTile
                      key={emoji.id}
                      emoji={emoji}
                      selected={state.emojis.approvedIds.includes(emoji.id)}
                      styleMode={state.emojis.style}
                      cssMotion={state.emojis.cssMotion}
                      trigger={state.emojis.trigger}
                      respectReducedMotion={state.emojis.respectReducedMotion}
                      simulateReducedMotion={state.emojis.previewReducedMotion}
                      onToggle={() => onToggleApprovedEmoji(emoji.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </CollapsibleSection>

        {/* 7. AI GUARDRAILS */}
        <CollapsibleSection
          title="AI Guardrails"
          icon={ShieldCheck}
          badge={
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {state.guardrails.length + state.customGuardrails.length} active
            </span>
          }
        >
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Strict constraints injected into your{' '}
            <span className="font-mono text-zinc-300">DESIGN.md</span> so AI agents never drift.
          </p>

          <div className="space-y-1.5">
            {GUARDRAIL_OPTIONS.map((rule) => {
              const checked = state.guardrails.includes(rule.id)
              return (
                <button
                  key={rule.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => onToggleGuardrail(rule.id)}
                  className={`w-full px-2.5 py-2 rounded-md border text-left flex items-center gap-2.5 transition-colors duration-150 cursor-pointer ${
                    checked
                      ? 'bg-zinc-800/80 border-zinc-600/80 text-zinc-100'
                      : 'bg-zinc-900/40 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors duration-150 ${
                      checked
                        ? 'bg-zinc-100 border-zinc-100 text-zinc-950'
                        : 'border-zinc-700 bg-zinc-950'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[2.75]" />}
                  </span>
                  <span className="text-xs font-medium leading-tight">{rule.label}</span>
                </button>
              )
            })}
          </div>

          {state.customGuardrails.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-medium text-zinc-400">Custom rules</div>
              {state.customGuardrails.map((rule, idx) => (
                <div
                  key={`${rule}-${idx}`}
                  className="px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700/80 flex items-center justify-between gap-2 text-xs text-zinc-200"
                >
                  <span className="truncate">{rule}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomGuardrail(idx)}
                    aria-label={`Remove custom rule: ${rule}`}
                    className="text-zinc-500 hover:text-zinc-200 shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddRule} className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={customRuleDraft}
              onChange={(e) => setCustomRuleDraft(e.target.value)}
              placeholder="Add custom AI rule..."
              aria-label="Add custom AI guardrail rule"
              className="flex-1 h-8 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-500"
            />
            <button
              type="submit"
              disabled={!customRuleDraft.trim()}
              aria-label="Add custom rule"
              className="studio-press h-8 w-8 rounded-md bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 border border-zinc-700 text-zinc-100 flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </CollapsibleSection>
      </div>
    </aside>
  )
}
