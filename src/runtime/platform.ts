import type { Platform, ColorScheme, Breakpoint, RuntimeContext } from './types.js'

const PLATFORM_MODS = new Set(['ios', 'android', 'web'])
const SCHEME_MODS = new Set(['dark', 'light'])
const STATE_MODS = new Set(['active', 'disabled', 'focus', 'pressed', 'hover'])
const RESPONSIVE_MODS: Record<Breakpoint, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
}

// Sorted min-width thresholds, ascending. Used to bucket a viewport width into
// a stable responsive tier so the style cache key only changes when a
// breakpoint boundary is crossed (not on every pixel of resize).
const SORTED_BREAKPOINTS: readonly number[] = Object.values(RESPONSIVE_MODS).sort(
  (a, b) => a - b,
)

// Number of breakpoints the given width has reached (0 = below `sm`).
export function widthBucket(width: number): number {
  let bucket = 0
  for (const min of SORTED_BREAKPOINTS) {
    if (width >= min) bucket++
  }
  return bucket
}

// Serialize the resolution-affecting context dimensions into a cache-key
// fragment. `dark:`/`light:`, `ios:`/`android:`/`web:`, and `sm:`..`2xl:`
// modifiers are evaluated against these, so a resolved style is only valid for
// this exact (platform, colorScheme, width-tier) triple. Interaction `state`
// (active/focus/...) is always `{}` in the current runtime, so it's omitted.
export function contextCacheKey(ctx: RuntimeContext): string {
  return `${ctx.platform}:${ctx.colorScheme}:${widthBucket(ctx.width)}`
}

export interface ParsedClass {
  modifiers: string[]
  base: string
}

export function parseModifiers(className: string): ParsedClass {
  // Split on top-level `:` only. Colons inside an arbitrary value `[...]`
  // (e.g. `bg-[url(https://x)]`, `text-[color:red]`) must not be treated as
  // modifier separators.
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < className.length; i++) {
    const ch = className[i]
    if (ch === '[') depth++
    else if (ch === ']') {
      if (depth > 0) depth--
    } else if (ch === ':' && depth === 0) {
      parts.push(className.slice(start, i))
      start = i + 1
    }
  }
  parts.push(className.slice(start))
  const base = parts[parts.length - 1] ?? ''
  const modifiers = parts.slice(0, -1)
  return { modifiers, base }
}

export function modifiersMatch(modifiers: readonly string[], ctx: RuntimeContext): boolean {
  for (const m of modifiers) {
    if (PLATFORM_MODS.has(m)) {
      if ((m as Platform) !== ctx.platform) return false
      continue
    }
    if (SCHEME_MODS.has(m)) {
      if ((m as ColorScheme) !== ctx.colorScheme) return false
      continue
    }
    if (STATE_MODS.has(m)) {
      const stateKey = m as keyof RuntimeContext['state']
      if (!ctx.state[stateKey]) return false
      continue
    }
    if (m in RESPONSIVE_MODS) {
      const min = RESPONSIVE_MODS[m as Breakpoint]
      if (ctx.width < min) return false
      continue
    }
    // Container-query modifiers (`@sm:`, `@md:`, `@container/name:`, ...) are
    // CSS-only — silently fail on RN without a warning (Risk #16).
    if (m.startsWith('@')) return false
    // Unknown modifier: fail closed in dev, ignore in prod
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[LunarCSS] Unknown modifier "${m}"`)
    }
    return false
  }
  return true
}
