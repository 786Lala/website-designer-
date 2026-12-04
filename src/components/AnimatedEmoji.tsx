import { useEffect, useState } from 'react'
import type { CuratedEmoji } from '../data/emojis'
import { getNotoEmojiUrl } from '../data/emojis'
import type {
  CssEmojiMotion,
  EmojiStyle,
  EmojiTrigger,
} from '../types/designSystem'

interface AnimatedEmojiProps {
  emoji: CuratedEmoji
  styleMode: EmojiStyle
  cssMotion: CssEmojiMotion
  trigger: EmojiTrigger
  sizePx: number
  respectReducedMotion: boolean
  simulateReducedMotion?: boolean
  forceActive?: boolean
  className?: string
}

function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setPrefersReduced(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return prefersReduced
}

export function AnimatedEmoji({
  emoji,
  styleMode,
  cssMotion,
  trigger,
  sizePx,
  respectReducedMotion,
  simulateReducedMotion = false,
  forceActive = false,
  className = '',
}: AnimatedEmojiProps) {
  const [selfHovered, setSelfHovered] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const systemReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    setImgFailed(false)
  }, [emoji.unicode])

  const motionBlocked =
    simulateReducedMotion || (respectReducedMotion && systemReducedMotion)
  const isAnimating =
    !motionBlocked &&
    (trigger === 'loop' || (trigger === 'hover' && (selfHovered || forceActive)))

  const showNotoWebp = styleMode === 'noto' && !imgFailed && isAnimating

  return (
    <span
      role="img"
      aria-label={emoji.name}
      onMouseEnter={() => setSelfHovered(true)}
      onMouseLeave={() => setSelfHovered(false)}
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none leading-none ${className}`}
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        fontSize: `${Math.round(sizePx * 0.84)}px`,
      }}
    >
      {showNotoWebp ? (
        <img
          src={getNotoEmojiUrl(emoji.unicode)}
          alt=""
          width={sizePx}
          height={sizePx}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain pointer-events-none"
        />
      ) : (
        <span
          aria-hidden="true"
          data-emoji-motion={styleMode === 'css' && isAnimating ? cssMotion : 'none'}
          data-reduced-motion={respectReducedMotion ? 'true' : 'false'}
          className="ds-emoji-glyph inline-block leading-none"
        >
          {emoji.char}
        </span>
      )}
    </span>
  )
}
