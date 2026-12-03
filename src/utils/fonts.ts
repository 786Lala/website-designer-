import { getFontOption } from '../data/fonts'

const loadedFonts = new Set<string>(['IBM Plex Sans', 'JetBrains Mono'])

export function buildGoogleFontsUrl(families: string[]): string {
  const unique = Array.from(new Set(families.filter(Boolean)))
  const params = unique
    .map((family) => {
      const option = getFontOption(family)
      const encodedName = encodeURIComponent(option.family).replace(/%20/g, '+')
      if (option.weights.length === 1 && option.weights[0] === 400) {
        return `family=${encodedName}`
      }
      return `family=${encodedName}:wght@${option.weights.join(';')}`
    })
    .join('&')

  return `https://fonts.googleapis.com/css2?${params}&display=swap`
}

export function loadGoogleFont(family: string): void {
  if (!family || loadedFonts.has(family) || typeof document === 'undefined') {
    return
  }

  loadedFonts.add(family)
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = buildGoogleFontsUrl([family])
  link.dataset.dsFont = family
  document.head.appendChild(link)
}

export function getFontCssStack(family: string): string {
  const option = getFontOption(family)
  return `"${option.family}", ${option.fallback}`
}
