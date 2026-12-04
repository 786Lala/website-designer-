import { DEFAULT_STATE } from '../data/presets'
import type { DesignSystemState } from '../types/designSystem'

const STORAGE_KEY = 'design-md-studio:v1'

export function loadDesignSystem(): DesignSystemState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<DesignSystemState>
    if (!parsed || !parsed.colors || !parsed.typography || !parsed.shape || !parsed.components) {
      return DEFAULT_STATE
    }
    return {
      ...DEFAULT_STATE,
      ...parsed,
      colors: { ...DEFAULT_STATE.colors, ...parsed.colors },
      typography: { ...DEFAULT_STATE.typography, ...parsed.typography },
      shape: { ...DEFAULT_STATE.shape, ...parsed.shape },
      components: { ...DEFAULT_STATE.components, ...parsed.components },
      emojis: {
        ...DEFAULT_STATE.emojis,
        ...(parsed.emojis ?? {}),
        approvedIds: Array.isArray(parsed.emojis?.approvedIds)
          ? parsed.emojis.approvedIds
          : DEFAULT_STATE.emojis.approvedIds,
      },
      guardrails: Array.isArray(parsed.guardrails) ? parsed.guardrails : DEFAULT_STATE.guardrails,
      customGuardrails: Array.isArray(parsed.customGuardrails) ? parsed.customGuardrails : [],
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function saveDesignSystem(state: DesignSystemState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors
  }
}
