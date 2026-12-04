export interface CuratedEmoji {
  id: string
  char: string
  name: string
  unicode: string // Noto CDN path segment (e.g. '2728', '2764_fe0f')
  codepoint: string // Human-readable Unicode hex (e.g. 'U+2728')
  usageHint: string
}

export const CURATED_EMOJIS: CuratedEmoji[] = [
  { id: 'sparkles', char: '✨', name: 'Sparkles', unicode: '2728', codepoint: 'U+2728', usageHint: 'New feature or AI accent' },
  { id: 'wave', char: '👋', name: 'Waving Hand', unicode: '1f44b', codepoint: 'U+1F44B', usageHint: 'Hero greeting & onboarding' },
  { id: 'rocket', char: '🚀', name: 'Rocket', unicode: '1f680', codepoint: 'U+1F680', usageHint: 'Launch CTA & deployment' },
  { id: 'fire', char: '🔥', name: 'Fire', unicode: '1f525', codepoint: 'U+1F525', usageHint: 'Trending or streak metric' },
  { id: 'party', char: '🎉', name: 'Party Popper', unicode: '1f389', codepoint: 'U+1F389', usageHint: 'Success state & milestones' },
  { id: 'bulb', char: '💡', name: 'Light Bulb', unicode: '1f4a1', codepoint: 'U+1F4A1', usageHint: 'Tips & callout hints' },
  { id: 'zap', char: '⚡', name: 'High Voltage', unicode: '26a1', codepoint: 'U+26A1', usageHint: 'Speed & instant latency' },
  { id: 'heart', char: '❤️', name: 'Red Heart', unicode: '2764_fe0f', codepoint: 'U+2764', usageHint: 'Favorites & appreciation' },
  { id: 'eyes', char: '👀', name: 'Eyes', unicode: '1f440', codepoint: 'U+1F440', usageHint: 'Preview & inspection cues' },
  { id: 'target', char: '🎯', name: 'Direct Hit', unicode: '1f3af', codepoint: 'U+1F3AF', usageHint: 'Accuracy & guardrails' },
  { id: 'check', char: '✅', name: 'Check Mark', unicode: '2705', codepoint: 'U+2705', usageHint: 'Verified & compliant state' },
  { id: 'tools', char: '🛠️', name: 'Hammer & Wrench', unicode: '1f6e0_fe0f', codepoint: 'U+1F6E0', usageHint: 'Developer tooling & setup' },
  { id: 'gem', char: '💎', name: 'Gem Stone', unicode: '1f48e', codepoint: 'U+1F48E', usageHint: 'Craft & polish highlight' },
  { id: 'star', char: '🌟', name: 'Glowing Star', unicode: '1f31f', codepoint: 'U+1F31F', usageHint: 'Featured items' },
  { id: 'brain', char: '🧠', name: 'Brain', unicode: '1f9e0', codepoint: 'U+1F9E0', usageHint: 'Smart defaults & AI logic' },
  { id: 'lock', char: '🔒', name: 'Locked', unicode: '1f512', codepoint: 'U+1F512', usageHint: 'Security & token lock' },
  { id: 'chart', char: '📈', name: 'Chart Increasing', unicode: '1f4c8', codepoint: 'U+1F4C8', usageHint: 'Velocity & growth metrics' },
  { id: 'handshake', char: '🤝', name: 'Handshake', unicode: '1f91d', codepoint: 'U+1F91D', usageHint: 'Team handoff & collaboration' },
  { id: 'trophy', char: '🏆', name: 'Trophy', unicode: '1f3c6', codepoint: 'U+1F3C6', usageHint: 'Benchmarks & top tier' },
  { id: 'seedling', char: '🌱', name: 'Seedling', unicode: '1f331', codepoint: 'U+1F331', usageHint: 'Fresh start & empty states' },
]

export function getNotoEmojiUrl(unicode: string): string {
  return `https://fonts.gstatic.com/s/e/notoemoji/latest/${unicode}/512.webp`
}

export function getEmojiById(id: string): CuratedEmoji | undefined {
  return CURATED_EMOJIS.find((e) => e.id === id)
}

export function getApprovedEmojis(ids: string[]): CuratedEmoji[] {
  return ids
    .map((id) => CURATED_EMOJIS.find((e) => e.id === id))
    .filter((e): e is CuratedEmoji => Boolean(e))
}
