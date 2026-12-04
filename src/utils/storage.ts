import { DEFAULT_STATE } from '../data/presets'
import type { DesignSnapshot, DesignSystemState } from '../types/designSystem'

const STORAGE_KEY = 'design-md-studio:v2'
const LEGACY_STORAGE_KEY = 'design-md-studio:v1'
const SNAPSHOTS_KEY = 'design-md-studio:snapshots:v1'

export function hydrateDesignSystem(
  partial: Partial<DesignSystemState> | null | undefined,
): DesignSystemState {
  if (!partial) return DEFAULT_STATE
  return {
    ...DEFAULT_STATE,
    ...partial,
    colors: { ...DEFAULT_STATE.colors, ...(partial.colors ?? {}) },
    typography: {
      ...DEFAULT_STATE.typography,
      ...(partial.typography ?? {}),
      fluid: {
        ...DEFAULT_STATE.typography.fluid,
        ...(partial.typography?.fluid ?? {}),
      },
    },
    shape: {
      ...DEFAULT_STATE.shape,
      ...(partial.shape ?? {}),
      focusRing: {
        ...DEFAULT_STATE.shape.focusRing,
        ...(partial.shape?.focusRing ?? {}),
      },
    },
    components: { ...DEFAULT_STATE.components, ...(partial.components ?? {}) },
    motion: {
      ...DEFAULT_STATE.motion,
      ...(partial.motion ?? {}),
      bezier:
        Array.isArray(partial.motion?.bezier) && partial.motion.bezier.length === 4
          ? partial.motion.bezier
          : DEFAULT_STATE.motion.bezier,
      spring: {
        ...DEFAULT_STATE.motion.spring,
        ...(partial.motion?.spring ?? {}),
      },
      durations: {
        ...DEFAULT_STATE.motion.durations,
        ...(partial.motion?.durations ?? {}),
      },
    },
    emojis: {
      ...DEFAULT_STATE.emojis,
      ...(partial.emojis ?? {}),
      approvedIds: Array.isArray(partial.emojis?.approvedIds)
        ? partial.emojis.approvedIds
        : DEFAULT_STATE.emojis.approvedIds,
    },
    guardrails: Array.isArray(partial.guardrails)
      ? partial.guardrails
      : DEFAULT_STATE.guardrails,
    customGuardrails: Array.isArray(partial.customGuardrails)
      ? partial.customGuardrails
      : [],
  }
}

export function loadDesignSystem(): DesignSystemState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<DesignSystemState>
    if (!parsed || !parsed.colors || !parsed.typography) return DEFAULT_STATE
    return hydrateDesignSystem(parsed)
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

export function loadSnapshots(): DesignSnapshot[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as DesignSnapshot[]
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((s) => s && typeof s.id === 'string' && s.state)
      .map((s) => ({
        ...s,
        state: hydrateDesignSystem(s.state),
      }))
  } catch {
    return []
  }
}

export function saveSnapshots(snapshots: DesignSnapshot[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots))
  } catch {
    // Ignore storage quota errors
  }
}
