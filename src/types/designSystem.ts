export type ColorMode = 'dark' | 'light'

export interface ColorTokens {
  background: string
  surface: string
  primary: string
  secondary: string
  textPrimary: string
  textMuted: string
  border: string
  error: string
  success: string
}

export type LetterSpacingPreset = 'tight' | 'normal' | 'wide'
export type HeadingWeight = 500 | 600 | 700 | 800
export type ModularRatio = 1.2 | 1.25 | 1.333 | 1.618

export interface FluidScaleConfig {
  enabled: boolean
  ratio: ModularRatio
  minViewport: number // px, e.g. 375
  maxViewport: number // px, e.g. 1440
  minBasePx: number // px, e.g. 14
  maxBasePx: number // px, e.g. 16
}

export interface TypographyTokens {
  headingFont: string
  bodyFont: string
  headingWeight: HeadingWeight
  letterSpacing: LetterSpacingPreset
  baseScale: number // px: 14 to 18
  fluid: FluidScaleConfig
}

export type BorderWidthPreset = 'none' | 'subtle' | 'bold'
export type ShadowStylePreset = 'flat' | 'soft' | 'hard'

export interface FocusRingTokens {
  color: string
  width: 1 | 2 | 3
  offset: 0 | 2 | 4
}

export interface ShapeDepthTokens {
  borderRadius: number // px: 0 to 24
  borderWidth: BorderWidthPreset
  shadowStyle: ShadowStylePreset
  focusRing: FocusRingTokens
}

export type ComponentStylePreset = 'solid' | 'outline' | 'ghost' | 'hard-shadow'
export type PaddingDensityPreset = 'compact' | 'balanced' | 'spacious'

export interface ComponentStyleTokens {
  style: ComponentStylePreset
  density: PaddingDensityPreset
}

export type MotionMode = 'bezier' | 'spring'
export type DurationPreset = 'fast' | 'normal' | 'slow'
export type ReducedMotionStrategy = 'instant' | 'fade-only' | 'disable-transforms'

export interface SpringPhysicsConfig {
  stiffness: number // 50 to 500
  damping: number // 5 to 50
  mass: number // 0.5 to 3
}

export interface MotionTokens {
  mode: MotionMode
  bezier: [number, number, number, number] // x1, y1, x2, y2
  spring: SpringPhysicsConfig
  durationPreset: DurationPreset
  durations: {
    fast: number
    normal: number
    slow: number
  }
  reducedMotionStrategy: ReducedMotionStrategy
}

export type EmojiStyle = 'noto' | 'css'
export type CssEmojiMotion = 'wiggle' | 'float' | 'pop' | 'pulse'
export type EmojiTrigger = 'hover' | 'loop' | 'static'
export type EmojiSizeScale = 'inline' | 'accent'

export interface EmojiTokens {
  enabled: boolean
  style: EmojiStyle
  cssMotion: CssEmojiMotion
  trigger: EmojiTrigger
  sizeScale: EmojiSizeScale
  respectReducedMotion: boolean
  previewReducedMotion: boolean
  approvedIds: string[]
}

export interface DesignSystemState {
  presetId: string | 'custom'
  systemName: string
  mode: ColorMode
  colors: ColorTokens
  typography: TypographyTokens
  shape: ShapeDepthTokens
  components: ComponentStyleTokens
  motion: MotionTokens
  emojis: EmojiTokens
  guardrails: string[]
  customGuardrails: string[]
}

export interface DesignSnapshot {
  id: string
  name: string
  createdAt: string
  state: DesignSystemState
}

export interface PresetDefinition {
  id: string
  name: string
  tagline: string
  state: Omit<DesignSystemState, 'presetId' | 'customGuardrails'>
}

export type FontCategory = 'Sans' | 'Serif' | 'Display' | 'Mono'

export interface FontOption {
  family: string
  category: FontCategory
  fallback: string
  weights: number[]
  description: string
}

export interface GuardrailOption {
  id: string
  label: string
  category: 'color' | 'layout' | 'typography' | 'components'
  doRule: string
  dontRule: string
}

export type ViewMode = 'preview' | 'a11y' | 'split' | 'output'
export type OutputTab = 'markdown' | 'tailwind' | 'w3c' | 'css'
export type PreviewScene = 'landing' | 'dashboard' | 'states' | 'command'

export interface ContrastCheck {
  label: string
  ratio: number
  passesAA: boolean
  passesAAA: boolean
  passesLarge: boolean
}

export interface ContrastAudit {
  primaryRatio: number
  surfaceRatio: number
  mutedRatio: number
  hasWarning: boolean
  level: 'AAA' | 'AA' | 'LOW'
  checks: ContrastCheck[]
}

export interface OklchColor {
  l: number // 0 to 1
  c: number // 0 to ~0.37
  h: number // 0 to 360
}

export type WcagBadge = 'AAA' | 'AA' | 'AA Large' | 'Fail'

export interface ContrastMatrixCell {
  fgKey: keyof ColorTokens
  fgLabel: string
  fgHex: string
  bgKey: keyof ColorTokens
  bgLabel: string
  bgHex: string
  ratio: number
  badge: WcagBadge
  apcaLc: number
  isSameToken: boolean
  passesAA: boolean
}

export interface ContrastMatrixResult {
  rows: { key: keyof ColorTokens; label: string; hex: string }[]
  cols: { key: keyof ColorTokens; label: string; hex: string }[]
  cells: ContrastMatrixCell[][]
  failingCount: number
  totalChecked: number
}
