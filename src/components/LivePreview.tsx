import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Compass,
  Monitor,
  Shield,
  Smartphone,
  Tablet,
  Zap,
} from 'lucide-react'
import { getApprovedEmojis } from '../data/emojis'
import type { DesignSystemState } from '../types/designSystem'
import { computePreviewCssVars } from '../utils/tokens'
import { AnimatedEmoji } from './AnimatedEmoji'

interface LivePreviewProps {
  state: DesignSystemState
}

type ViewportSize = 'full' | 'tablet' | 'mobile'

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

export function LivePreview({ state }: LivePreviewProps) {
  const [viewport, setViewport] = useState<ViewportSize>('full')
  const [activeNav, setActiveNav] = useState('Product')
  const [workspaceName, setWorkspaceName] = useState('meridian-web')
  const [email, setEmail] = useState('design@meridian.studio')
  const [strictTokens, setStrictTokens] = useState(true)
  const [autoSync, setAutoSync] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [heroHovered, setHeroHovered] = useState(false)
  const [ctaHovered, setCtaHovered] = useState(false)
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null)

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

  const containerMaxWidth =
    viewport === 'mobile'
      ? 'max-w-[410px]'
      : viewport === 'tablet'
        ? 'max-w-[740px]'
        : 'max-w-[1040px]'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    window.setTimeout(() => setSubmitted(false), 3200)
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-[#08080a] overflow-hidden">
      {/* Subtle Studio Canvas Frame Header */}
      <div className="h-10 shrink-0 px-4 border-b border-zinc-800/70 bg-[#0c0c0f] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-2 text-[11px] font-medium text-zinc-400">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-[2px] ring-1 ring-white/15 shrink-0"
              style={{ backgroundColor: state.colors.primary }}
            />
            <span className="truncate text-zinc-200">{state.systemName}</span>
          </span>
          <span className="text-zinc-700 hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-[11px] text-zinc-500 hidden sm:inline truncate">
            {state.typography.headingFont} / {state.typography.bodyFont}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Palette Swatch Strip */}
          <div className="hidden md:flex items-center gap-1 px-1.5 py-1 rounded-md bg-zinc-900 border border-zinc-800">
            {[
              { name: 'Bg', hex: state.colors.background },
              { name: 'Surface', hex: state.colors.surface },
              { name: 'Primary', hex: state.colors.primary },
              { name: 'Secondary', hex: state.colors.secondary },
              { name: 'Text', hex: state.colors.textPrimary },
            ].map((swatch) => (
              <span
                key={swatch.name}
                title={`${swatch.name}: ${swatch.hex}`}
                className="w-3 h-3 rounded-[2px] ring-1 ring-white/15"
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>

          {/* Viewport Switcher */}
          <div className="flex items-center bg-zinc-900 border border-zinc-800 p-0.5 rounded-md">
            {(
              [
                { id: 'full', icon: Monitor, label: 'Desktop width' },
                { id: 'tablet', icon: Tablet, label: 'Tablet width' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile width' },
              ] as { id: ViewportSize; icon: typeof Monitor; label: string }[]
            ).map((vp) => {
              const Icon = vp.icon
              return (
                <button
                  key={vp.id}
                  type="button"
                  title={vp.label}
                  aria-label={vp.label}
                  aria-pressed={viewport === vp.id}
                  onClick={() => setViewport(vp.id)}
                  className={`p-1 rounded transition-colors duration-150 cursor-pointer ${
                    viewport === vp.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Scrollable Studio Canvas Backdrop */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4 sm:p-6 lg:p-8 bg-[#08080a]">
        <div
          className={`mx-auto w-full ${containerMaxWidth} transition-[max-width] duration-200`}
        >
          {/* Scoped Live Preview Artboard */}
          <div
            style={cssVars}
            className="ds-preview-scope @container rounded-lg overflow-hidden border border-zinc-800"
          >
            {/* 1. CLEAN NAVBAR */}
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

              {viewport !== 'mobile' && (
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
                          fontSize: 'calc(var(--ds-base-size) * 0.9)',
                          color: isActive ? 'var(--ds-text)' : 'var(--ds-text-muted)',
                        }}
                      >
                        {item}
                      </button>
                    )
                  })}
                </div>
              )}

              <button
                type="button"
                data-style={compStyle}
                className="ds-btn ds-btn-primary shrink-0 whitespace-nowrap"
                onClick={() => {
                  const el = document.getElementById('ds-preview-form')
                  el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                }}
              >
                Get Access
              </button>
            </nav>

            {/* MAIN CONTENT CONTAINER */}
            <div className="px-4 @[520px]:px-7 @[760px]:px-10 py-8 @[520px]:py-10 @[760px]:py-12 space-y-8 @[520px]:space-y-10">
              {/* 2. HERO BLOCK */}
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
                      forceActive={heroHovered}
                    />
                  )}
                  <span>Meridian Design Spec · v2.4</span>
                </div>

                <h1
                  className="ds-heading ds-transition leading-[1.08]"
                  style={{
                    fontSize:
                      viewport === 'mobile'
                        ? 'calc(var(--ds-base-size) * 1.95)'
                        : 'clamp(calc(var(--ds-base-size) * 1.85), 5.2cqi, calc(var(--ds-base-size) * 2.7))',
                  }}
                >
                  Consistent interfaces, straight from your tokens.
                </h1>

                <p
                  className="ds-transition leading-relaxed max-w-xl"
                  style={{
                    color: 'var(--ds-text-muted)',
                    fontSize: 'calc(var(--ds-base-size) * 1.02)',
                  }}
                >
                  Configure surfaces, typography, corner geometry, and interactive states in one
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
                    onClick={() => setActiveNav('Architecture')}
                  >
                    Explore Architecture
                  </button>
                </div>
              </section>

              {/* 3. 3-CARD FEATURE / METRIC GRID */}
              <section
                className={`grid gap-4 @[680px]:gap-5 ${
                  viewport === 'mobile'
                    ? 'grid-cols-1'
                    : viewport === 'tablet'
                      ? 'grid-cols-1 @[520px]:grid-cols-2'
                      : 'grid-cols-1 @[660px]:grid-cols-3'
                }`}
              >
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
                          style={{ color: 'var(--ds-primary)' }}
                        >
                          {card.delta}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div
                          className="ds-heading ds-transition leading-none"
                          style={{ fontSize: 'calc(var(--ds-base-size) * 1.85)' }}
                        >
                          {card.metric}
                        </div>
                        <h3
                          className="ds-heading ds-transition pt-1"
                          style={{ fontSize: 'calc(var(--ds-base-size) * 1.02)' }}
                        >
                          {card.title}
                        </h3>
                        <p
                          className="ds-transition leading-relaxed"
                          style={{
                            color: 'var(--ds-text-muted)',
                            fontSize: 'calc(var(--ds-base-size) * 0.875)',
                          }}
                        >
                          {card.description}
                        </p>
                      </div>
                    </article>
                  )
                })}
              </section>

              {/* 4. INTERACTIVE SAMPLE FORM */}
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
                      style={{ fontSize: 'calc(var(--ds-base-size) * 1.2)' }}
                    >
                      Interactive Component Sandbox
                    </h2>
                    <p
                      className="ds-transition mt-1"
                      style={{
                        color: 'var(--ds-text-muted)',
                        fontSize: 'calc(var(--ds-base-size) * 0.875)',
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
                  <div
                    className={`grid gap-4 ${
                      viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 @[520px]:grid-cols-2'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="preview-workspace"
                        className="block font-medium"
                        style={{
                          fontSize: 'calc(var(--ds-base-size) * 0.85)',
                          color: 'var(--ds-text)',
                        }}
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
                        style={{
                          fontSize: 'calc(var(--ds-base-size) * 0.85)',
                          color: 'var(--ds-text)',
                        }}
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

                  {/* Interactive Toggles */}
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
                        <div
                          className="font-medium leading-tight"
                          style={{
                            fontSize: 'calc(var(--ds-base-size) * 0.88)',
                            color: 'var(--ds-text)',
                          }}
                        >
                          Strict token lock
                        </div>
                        <div
                          className="mt-0.5 truncate"
                          style={{
                            fontSize: 'calc(var(--ds-base-size) * 0.78)',
                            color: 'var(--ds-text-muted)',
                          }}
                        >
                          Reject unapproved Tailwind colors
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={strictTokens}
                        aria-label="Toggle strict token lock"
                        onClick={() => setStrictTokens((v) => !v)}
                        className="ds-transition relative w-11 h-6 shrink-0 cursor-pointer border"
                        style={{
                          backgroundColor: strictTokens
                            ? 'var(--ds-primary)'
                            : 'var(--ds-secondary)',
                          borderColor: strictTokens
                            ? 'var(--ds-primary)'
                            : 'var(--ds-border)',
                          borderRadius: '9999px',
                        }}
                      >
                        <span
                          className="ds-transition block w-4 h-4 rounded-full shadow-xs"
                          style={{
                            backgroundColor: strictTokens
                              ? 'var(--ds-primary-fg)'
                              : 'var(--ds-text-muted)',
                            transform: strictTokens ? 'translateX(22px)' : 'translateX(3px)',
                          }}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div
                          className="font-medium leading-tight"
                          style={{
                            fontSize: 'calc(var(--ds-base-size) * 0.88)',
                            color: 'var(--ds-text)',
                          }}
                        >
                          Auto-sync spec
                        </div>
                        <div
                          className="mt-0.5 truncate"
                          style={{
                            fontSize: 'calc(var(--ds-base-size) * 0.78)',
                            color: 'var(--ds-text-muted)',
                          }}
                        >
                          Publish tokens on every push
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoSync}
                        aria-label="Toggle auto-sync spec"
                        onClick={() => setAutoSync((v) => !v)}
                        className="ds-transition relative w-11 h-6 shrink-0 cursor-pointer border"
                        style={{
                          backgroundColor: autoSync
                            ? 'var(--ds-primary)'
                            : 'var(--ds-secondary)',
                          borderColor: autoSync
                            ? 'var(--ds-primary)'
                            : 'var(--ds-border)',
                          borderRadius: '9999px',
                        }}
                      >
                        <span
                          className="ds-transition block w-4 h-4 rounded-full shadow-xs"
                          style={{
                            backgroundColor: autoSync
                              ? 'var(--ds-primary-fg)'
                              : 'var(--ds-text-muted)',
                            transform: autoSync ? 'translateX(22px)' : 'translateX(3px)',
                          }}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Form Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="min-h-[24px] flex items-center">
                      {submitted ? (
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-medium"
                          style={{ color: 'var(--ds-primary)' }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Preferences saved for {workspaceName || 'workspace'}.
                        </span>
                      ) : (
                        <span
                          className="text-xs"
                          style={{ color: 'var(--ds-text-muted)' }}
                        >
                          Changes reflect live in your exported DESIGN.md file.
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
                      <button
                        type="submit"
                        data-style={compStyle}
                        className="ds-btn ds-btn-primary"
                      >
                        Save Configuration
                      </button>
                    </div>
                  </div>
                </form>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
