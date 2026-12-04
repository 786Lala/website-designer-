import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Command,
  Compass,
  Focus,
  GripVertical,
  LayoutGrid,
  Monitor,
  Shield,
  Sliders,
  Smartphone,
  Table2,
  Tablet,
  Zap,
} from 'lucide-react'
import { getApprovedEmojis } from '../data/emojis'
import type { DesignSystemState, PreviewScene } from '../types/designSystem'
import { computePreviewCssVars } from '../utils/tokens'
import { AnimatedEmoji } from './AnimatedEmoji'
import { CommandScene } from './preview/CommandScene'
import { DashboardScene } from './preview/DashboardScene'
import { StatesScene } from './preview/StatesScene'

interface LivePreviewProps {
  state: DesignSystemState
}

const NAV_ITEMS = ['Product', 'Architecture', 'Changelog', 'Pricing']

const METRIC_CARDS = [
  {
    icon: Zap,
    badge: 'Latency',
    metric: '14ms',
    delta: '+99.98% uptime',
    title: 'Instant Token Sync',
    description:
      'Every CSS custom property propagates across preview surfaces with zero runtime flicker.',
  },
  {
    icon: Shield,
    badge: 'Guardrails',
    metric: '100%',
    delta: 'Zero drift',
    title: 'Agent-Safe Specs',
    description:
      'Explicit hex tables and Tailwind constraints stop AI assistants from inventing generic styles.',
  },
  {
    icon: Activity,
    badge: 'Velocity',
    metric: '4.2×',
    delta: 'Faster handoff',
    title: 'Production Ready',
    description:
      'Export both machine-readable DESIGN.md docs and copy-paste :root variables in one click.',
  },
]

const SCENES: { id: PreviewScene; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'landing', label: 'Landing & Cards', icon: LayoutGrid },
  { id: 'dashboard', label: 'Dashboard & Table', icon: Table2 },
  { id: 'states', label: 'States & Forms', icon: Sliders },
  { id: 'command', label: 'Command (⌘K)', icon: Command },
]

export function LivePreview({ state }: LivePreviewProps) {
  const [scene, setScene] = useState<PreviewScene>('landing')
  const [customWidthPx, setCustomWidthPx] = useState<number | null>(null)
  const [measuredWidth, setMeasuredWidth] = useState<number>(960)
  const [isDraggingResize, setIsDraggingResize] = useState(false)
  const [simulateFocus, setSimulateFocus] = useState(false)

  const [activeNav, setActiveNav] = useState('Product')
  const [workspaceName, setWorkspaceName] = useState('meridian-web')
  const [email, setEmail] = useState('design@meridian.studio')
  const [strictTokens, setStrictTokens] = useState(true)
  const [autoSync, setAutoSync] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [heroHovered, setHeroHovered] = useState(false)
  const [ctaHovered, setCtaHovered] = useState(false)
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null)

  const artboardRef = useRef<HTMLDivElement>(null)
  const canvasBackdropRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ startX: number; startW: number } | null>(null)

  useEffect(() => {
    const el = artboardRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setMeasuredWidth(Math.round(entry.contentRect.width))
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartRef.current = {
      startX: e.clientX,
      startW: artboardRef.current?.getBoundingClientRect().width ?? measuredWidth,
    }
    setIsDraggingResize(true)
  }

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const delta = (e.clientX - dragStartRef.current.startX) * 2
    const maxW = (canvasBackdropRef.current?.clientWidth ?? 1360) - 48
    const nextW = Math.max(340, Math.min(maxW, Math.round(dragStartRef.current.startW + delta)))
    setCustomWidthPx(nextW)
  }

  const handleResizePointerUp = () => {
    dragStartRef.current = null
    setIsDraggingResize(false)
  }

  const cssVars = computePreviewCssVars(state)
  const compStyle = state.components.style
  const approvedEmojis = getApprovedEmojis(state.emojis.approvedIds)
  const showEmojis = state.emojis.enabled && approvedEmojis.length > 0

  const heroEmoji = showEmojis
    ? approvedEmojis.find((e) => e.id === 'wave') ??
      approvedEmojis.find((e) => e.id === 'sparkles') ??
      approvedEmojis[0]
    : null
  const ctaEmoji = showEmojis
    ? approvedEmojis.find((e) => e.id === 'rocket') ??
      approvedEmojis.find((e) => e.id === 'fire') ??
      approvedEmojis.find((e) => e.id !== heroEmoji?.id) ??
      approvedEmojis[0]
    : null
  const cardPool = showEmojis
    ? approvedEmojis.filter((e) => e.id !== heroEmoji?.id && e.id !== ctaEmoji?.id)
    : []
  const effectiveCardPool = cardPool.length >= 3 ? cardPool : approvedEmojis
  const cardEmojis = showEmojis
    ? [0, 1, 2].map((idx) => effectiveCardPool[idx % effectiveCardPool.length])
    : []
  const inlineEmojiSize = 18
  const cardEmojiSize = state.emojis.sizeScale === 'accent' ? 32 : 18

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    window.setTimeout(() => setSubmitted(false), 3200)
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#08080a] overflow-hidden">
      {/* Studio Preview Toolbar: Viewport Snaps + Width Badge + Simulate Focus Rings */}
      <div className="min-h-10 shrink-0 px-3 sm:px-4 py-1.5 border-b border-zinc-800/70 bg-[#0c0c0f] flex flex-wrap items-center justify-between gap-2">
        {/* Scene Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Preview scene"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {SCENES.map((s) => {
            const Icon = s.icon
            const active = scene === s.id
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScene(s.id)}
                className={`h-7 px-2 rounded-md text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>

        {/* Right Controls: Simulate Focus + Viewport Snaps + Live Pixel Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={simulateFocus}
            onClick={() => setSimulateFocus((v) => !v)}
            title="Force visible keyboard focus rings across all interactive preview controls"
            className={`studio-press h-7 px-2 rounded-md border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              simulateFocus
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <Focus className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Simulate Focus</span>
          </button>

          {/* Viewport Quick-Snap Controls */}
          <div className="flex items-center bg-zinc-900 border border-zinc-800 p-0.5 rounded-md">
            {(
              [
                { width: 375, icon: Smartphone, label: 'Mobile 375px' },
                { width: 768, icon: Tablet, label: 'Tablet 768px' },
                { width: 1280, icon: Monitor, label: 'Desktop 1280px' },
                { width: null, icon: null, label: 'Full' },
              ] as const
            ).map((vp) => {
              const active = customWidthPx === vp.width
              const Icon = vp.icon
              return (
                <button
                  key={vp.label}
                  type="button"
                  title={vp.label}
                  aria-label={vp.label}
                  aria-pressed={active}
                  onClick={() => setCustomWidthPx(vp.width)}
                  className={`h-6 px-1.5 rounded text-[10px] font-medium flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                    active ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {Icon ? <Icon className="w-3.5 h-3.5" aria-hidden="true" /> : 'Full'}
                </button>
              )
            })}
          </div>

          <span className="h-7 px-2 rounded-md bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-300 flex items-center tabular-nums">
            {measuredWidth}px
          </span>
        </div>
      </div>

      {/* Scrollable Studio Canvas Backdrop */}
      <div
        ref={canvasBackdropRef}
        className="flex-1 overflow-y-auto studio-scroll p-4 sm:p-6 bg-[#08080a]"
      >
        <div
          className="mx-auto flex items-stretch justify-center relative"
          style={{
            width: customWidthPx ? `${customWidthPx}px` : '100%',
            maxWidth: customWidthPx ? '100%' : '1160px',
            transition: isDraggingResize ? 'none' : 'width 180ms var(--ease-out)',
          }}
        >
          {/* Scoped Live Preview Artboard */}
          <div
            ref={artboardRef}
            style={cssVars}
            data-simulate-focus={simulateFocus ? 'true' : 'false'}
            className="ds-preview-scope @container flex-1 min-w-0 rounded-lg overflow-hidden border border-zinc-800"
          >
            {/* Shared Preview Navbar */}
            <nav
              className="ds-transition px-4 @[520px]:px-7 py-3.5 @[520px]:py-4 flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--ds-surface)',
                borderBottomStyle: 'solid',
                borderBottomWidth: 'max(var(--ds-border-width), 1px)',
                borderBottomColor: 'var(--ds-border)',
              }}
            >
              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className="ds-transition w-8 h-8 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--ds-primary)',
                    color: 'var(--ds-primary-fg)',
                    borderRadius: 'var(--ds-radius-badge)',
                  }}
                >
                  <Compass className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                </div>
                <span
                  className="ds-heading text-base leading-none"
                  style={{ fontSize: 'calc(var(--ds-base-size) * 1.05)' }}
                >
                  Meridian
                </span>
              </div>

              <div className="hidden @[620px]:flex items-center gap-5 @[760px]:gap-6 min-w-0">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNav === item
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setActiveNav(item)}
                      className="ds-nav-link text-sm font-medium cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap"
                      style={{
                        fontSize: 'var(--ds-text-small)',
                        color: isActive ? 'var(--ds-text)' : 'var(--ds-text-muted)',
                      }}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                data-style={compStyle}
                className="ds-btn ds-btn-primary shrink-0 whitespace-nowrap"
                onClick={() => setScene('states')}
              >
                Get Access
              </button>
            </nav>

            {/* SCENE 1: LANDING & CARDS */}
            {scene === 'landing' && (
              <div className="px-4 @[520px]:px-7 @[760px]:px-10 py-8 @[520px]:py-10 @[760px]:py-12 space-y-8 @[520px]:space-y-10">
                {/* Hero Block */}
                <section className="max-w-2xl space-y-4">
                  <div
                    onMouseEnter={() => setHeroHovered(true)}
                    onMouseLeave={() => setHeroHovered(false)}
                    className="ds-transition inline-flex items-center gap-2 text-xs font-medium"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    {heroEmoji && (
                      <AnimatedEmoji
                        emoji={heroEmoji}
                        styleMode={state.emojis.style}
                        cssMotion={state.emojis.cssMotion}
                        trigger={state.emojis.trigger}
                        sizePx={inlineEmojiSize}
                        respectReducedMotion={state.emojis.respectReducedMotion}
                        simulateReducedMotion={state.emojis.previewReducedMotion}
                        forceActive={heroHovered}
                      />
                    )}
                    <span>Meridian Design Spec · v2.4</span>
                  </div>

                  <h1
                    className="ds-heading ds-transition leading-[1.08]"
                    style={{ fontSize: 'var(--ds-text-h1)' }}
                  >
                    Consistent interfaces, straight from your tokens.
                  </h1>

                  <p
                    className="ds-transition leading-relaxed max-w-xl"
                    style={{
                      color: 'var(--ds-text-muted)',
                      fontSize: 'var(--ds-text-body)',
                    }}
                  >
                    Configure surfaces, fluid typography, focus rings, and motion physics in one
                    place, then export a structured DESIGN.md file your coding agent can follow.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      data-style={compStyle}
                      className="ds-btn ds-btn-primary"
                      onMouseEnter={() => setCtaHovered(true)}
                      onMouseLeave={() => setCtaHovered(false)}
                      onClick={() => {
                        const el = document.getElementById('ds-preview-form')
                        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                      }}
                    >
                      {ctaEmoji && (
                        <AnimatedEmoji
                          emoji={ctaEmoji}
                          styleMode={state.emojis.style}
                          cssMotion={state.emojis.cssMotion}
                          trigger={state.emojis.trigger}
                          sizePx={inlineEmojiSize}
                          respectReducedMotion={state.emojis.respectReducedMotion}
                          simulateReducedMotion={state.emojis.previewReducedMotion}
                          forceActive={ctaHovered}
                        />
                      )}
                      <span>Launch Workspace</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-style={compStyle}
                      className="ds-btn ds-btn-secondary"
                      onClick={() => setScene('dashboard')}
                    >
                      View Telemetry
                    </button>
                  </div>
                </section>

                {/* 3-Card Feature / Metric Grid */}
                <section className="grid gap-4 @[680px]:gap-5 grid-cols-1 @[660px]:grid-cols-3">
                  {METRIC_CARDS.map((card, idx) => {
                    const Icon = card.icon
                    const cardEmoji = cardEmojis[idx]
                    const isCardHovered = hoveredCardIndex === idx
                    return (
                      <article
                        key={card.title}
                        onMouseEnter={() => setHoveredCardIndex(idx)}
                        onMouseLeave={() => setHoveredCardIndex(null)}
                        className="ds-surface ds-transition flex flex-col justify-between gap-4 min-w-0"
                        style={{ padding: 'var(--ds-card-pad)' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {cardEmoji && state.emojis.sizeScale === 'accent' ? (
                            <div className="flex items-center gap-2.5">
                              <AnimatedEmoji
                                emoji={cardEmoji}
                                styleMode={state.emojis.style}
                                cssMotion={state.emojis.cssMotion}
                                trigger={state.emojis.trigger}
                                sizePx={cardEmojiSize}
                                respectReducedMotion={state.emojis.respectReducedMotion}
                                simulateReducedMotion={state.emojis.previewReducedMotion}
                                forceActive={isCardHovered}
                              />
                              <span
                                className="text-[11px] font-medium"
                                style={{ color: 'var(--ds-text-muted)' }}
                              >
                                {card.badge}
                              </span>
                            </div>
                          ) : (
                            <span
                              className="ds-transition inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium shrink-0"
                              style={{
                                backgroundColor: 'var(--ds-secondary)',
                                color: 'var(--ds-secondary-fg)',
                                borderRadius: 'var(--ds-radius-badge)',
                              }}
                            >
                              {cardEmoji ? (
                                <AnimatedEmoji
                                  emoji={cardEmoji}
                                  styleMode={state.emojis.style}
                                  cssMotion={state.emojis.cssMotion}
                                  trigger={state.emojis.trigger}
                                  sizePx={cardEmojiSize}
                                  respectReducedMotion={state.emojis.respectReducedMotion}
                                  simulateReducedMotion={state.emojis.previewReducedMotion}
                                  forceActive={isCardHovered}
                                />
                              ) : (
                                <Icon
                                  className="w-3 h-3 shrink-0"
                                  style={{ color: 'var(--ds-primary)' }}
                                  aria-hidden="true"
                                />
                              )}
                              {card.badge}
                            </span>
                          )}
                          <span
                            className="text-[11px] font-medium whitespace-nowrap"
                            style={{ color: 'var(--ds-success)' }}
                          >
                            {card.delta}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div
                            className="ds-heading ds-transition leading-none"
                            style={{ fontSize: 'var(--ds-text-h2)' }}
                          >
                            {card.metric}
                          </div>
                          <h3
                            className="ds-heading ds-transition pt-1"
                            style={{ fontSize: 'var(--ds-text-h3)' }}
                          >
                            {card.title}
                          </h3>
                          <p
                            className="ds-transition leading-relaxed"
                            style={{
                              color: 'var(--ds-text-muted)',
                              fontSize: 'var(--ds-text-small)',
                            }}
                          >
                            {card.description}
                          </p>
                        </div>
                      </article>
                    )
                  })}
                </section>

                {/* Interactive Sample Form */}
                <section
                  id="ds-preview-form"
                  className="ds-surface ds-transition"
                  style={{ padding: 'var(--ds-card-pad)' }}
                >
                  <div
                    className="flex flex-col @[520px]:flex-row @[520px]:items-center justify-between gap-2 pb-5 mb-5"
                    style={{
                      borderBottomStyle: 'solid',
                      borderBottomWidth: 'max(var(--ds-border-width), 1px)',
                      borderBottomColor: 'var(--ds-border)',
                    }}
                  >
                    <div>
                      <h2
                        className="ds-heading ds-transition"
                        style={{ fontSize: 'var(--ds-text-h3)' }}
                      >
                        Interactive Component Sandbox
                      </h2>
                      <p
                        className="ds-transition mt-1"
                        style={{
                          color: 'var(--ds-text-muted)',
                          fontSize: 'var(--ds-text-small)',
                        }}
                      >
                        Click, focus, type, and toggle controls to verify live hover and focus states.
                      </p>
                    </div>
                    <span
                      className="ds-transition inline-flex self-start @[520px]:self-center items-center px-2.5 py-1 text-[11px] font-medium shrink-0"
                      style={{
                        backgroundColor: 'var(--ds-primary-soft)',
                        color: 'var(--ds-primary)',
                        borderRadius: 'var(--ds-radius-badge)',
                      }}
                    >
                      Live States
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 grid-cols-1 @[520px]:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="preview-workspace"
                          className="block font-medium"
                          style={{ fontSize: 'var(--ds-text-small)', color: 'var(--ds-text)' }}
                        >
                          Project Identifier
                        </label>
                        <input
                          id="preview-workspace"
                          type="text"
                          value={workspaceName}
                          onChange={(e) => setWorkspaceName(e.target.value)}
                          data-style={compStyle}
                          placeholder="e.g. meridian-web"
                          className="ds-input"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="preview-email"
                          className="block font-medium"
                          style={{ fontSize: 'var(--ds-text-small)', color: 'var(--ds-text)' }}
                        >
                          Team Contact Email
                        </label>
                        <input
                          id="preview-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          data-style={compStyle}
                          placeholder="name@company.com"
                          className="ds-input"
                        />
                      </div>
                    </div>

                    <div
                      className="ds-transition grid gap-3 grid-cols-1 @[560px]:grid-cols-2 p-3.5"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderStyle: 'solid',
                        borderWidth: 'max(var(--ds-border-width), 1px)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-input)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium leading-tight text-xs" style={{ color: 'var(--ds-text)' }}>
                            Strict token lock
                          </div>
                          <div className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                            Reject unapproved Tailwind colors
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={strictTokens}
                          aria-label="Toggle strict token lock"
                          onClick={() => setStrictTokens((v) => !v)}
                          className="ds-transition relative w-11 h-6 shrink-0 cursor-pointer border rounded-full"
                          style={{
                            backgroundColor: strictTokens ? 'var(--ds-primary)' : 'var(--ds-secondary)',
                            borderColor: strictTokens ? 'var(--ds-primary)' : 'var(--ds-border)',
                          }}
                        >
                          <span
                            className="ds-transition block w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: strictTokens ? 'var(--ds-primary-fg)' : 'var(--ds-text-muted)',
                              transform: strictTokens ? 'translateX(22px)' : 'translateX(3px)',
                            }}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium leading-tight text-xs" style={{ color: 'var(--ds-text)' }}>
                            Auto-sync spec
                          </div>
                          <div className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                            Publish tokens on every push
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={autoSync}
                          aria-label="Toggle auto-sync spec"
                          onClick={() => setAutoSync((v) => !v)}
                          className="ds-transition relative w-11 h-6 shrink-0 cursor-pointer border rounded-full"
                          style={{
                            backgroundColor: autoSync ? 'var(--ds-primary)' : 'var(--ds-secondary)',
                            borderColor: autoSync ? 'var(--ds-primary)' : 'var(--ds-border)',
                          }}
                        >
                          <span
                            className="ds-transition block w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: autoSync ? 'var(--ds-primary-fg)' : 'var(--ds-text-muted)',
                              transform: autoSync ? 'translateX(22px)' : 'translateX(3px)',
                            }}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="min-h-[24px] flex items-center">
                        {submitted ? (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-medium"
                            style={{ color: 'var(--ds-success)' }}
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            Preferences saved for {workspaceName || 'workspace'}.
                          </span>
                        ) : (
                          <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                            Drag the right edge handle to test fluid clamp() scaling.
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          data-style={compStyle}
                          className="ds-btn ds-btn-secondary"
                          onClick={() => {
                            setWorkspaceName('meridian-web')
                            setEmail('design@meridian.studio')
                            setStrictTokens(true)
                            setAutoSync(false)
                            setSubmitted(false)
                          }}
                        >
                          Reset
                        </button>
                        <button type="submit" data-style={compStyle} className="ds-btn ds-btn-primary">
                          Save Configuration
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              </div>
            )}

            {/* SCENE 2: DASHBOARD & DATA TABLE */}
            {scene === 'dashboard' && <DashboardScene compStyle={compStyle} />}

            {/* SCENE 3: INTERACTIVE STATES & FORMS */}
            {scene === 'states' && <StatesScene compStyle={compStyle} />}

            {/* SCENE 4: COMMAND PALETTE (⌘K) */}
            {scene === 'command' && <CommandScene compStyle={compStyle} />}
          </div>

          {/* Draggable Right-Edge Viewport Resize Handle */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Drag to resize preview viewport width"
            title="Drag to resize preview viewport (double-click for Full)"
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            onPointerCancel={handleResizePointerUp}
            onDoubleClick={() => setCustomWidthPx(null)}
            className="hidden sm:flex w-4 ml-1 shrink-0 items-center justify-center cursor-ew-resize group select-none touch-none"
          >
            <div
              className={`w-1.5 h-16 rounded-full flex items-center justify-center transition-colors ${
                isDraggingResize
                  ? 'bg-zinc-200'
                  : 'bg-zinc-800 group-hover:bg-zinc-500'
              }`}
            >
              <GripVertical className="w-3 h-3 text-zinc-950 opacity-0 group-hover:opacity-100" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
