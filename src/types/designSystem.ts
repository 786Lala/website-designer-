export type ColorMode = 'dark' | 'light'

export interface ColorTokens {
  background: string
  surface: string
  primary: string
  secondary: string
  textPrimary: string
  textMuted: string
  border: string
}

export type LetterSpacingPreset = 'tight' | 'normal' | 'wide'
export type HeadingWeight = 500 | 600 | 700 | 800

export interface TypographyTokens {
  headingFont: string
  bodyFont: string
  headingWeight: HeadingWeight
  letterSpacing: LetterSpacingPreset
  baseScale: number // px: 14 to 18
}

export type BorderWidthPreset = 'none' | 'subtle' | 'bold'
export type ShadowStylePreset = 'flat' | 'soft' | 'hard'

export interface ShapeDepthTokens {
  borderRadius: number // px: 0 to 24
  borderWidth: BorderWidthPreset
  shadowStyle: ShadowStylePreset
}

export type ComponentStylePreset = 'solid' | 'outline' | 'ghost' | 'hard-shadow'
export type PaddingDensityPreset = 'compact' | 'balanced' | 'spacious'

export interface ComponentStyleTokens {
  style: ComponentStylePreset
  density: PaddingDensityPreset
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
  emojis: EmojiTokens
  guardrails: string[] // ids of built-in guardrails
  customGuardrails: string[] // user-added custom rules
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

export type ViewMode = 'preview' | 'split' | 'output'
export type OutputTab = 'markdown' | 'css'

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
