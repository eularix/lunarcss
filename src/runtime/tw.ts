import type { ResolvedStyle } from './types.js'
import { getCached, setCached, configureCache } from './cache.js'
import { getRuntimeContext } from './context.js'
import { resolveClassList } from '../resolver/index.js'
import { replaceTokens } from './tokens.js'
import { initNativeBridge } from './native-bridge.js'
import { THEME_TOKENS, THEME_CONFIG } from '@lunar-kit/css/__theme__'

// Boot-time hydration. The Metro transformer rewrites `<View className="..."/>`
// into `<View style={__lcssTw(...)}/>` and injects `import { __lcssTw } from
// '@lunar-kit/css/runtime'`. User code never imports the `lunarcss` root entry, so
// hydration must happen here — otherwise the token registry stays empty and
// every token-based class (bg-primary, p-card, rounded-card, ...) resolves to
// `{}`, while arbitrary classes (bg-[#10b981]) still work because they bypass
// getToken.
//
// We use replaceTokens (not setTokens) so Metro hot-reload of lunar.config.ts
// fully reflects the new map — including deletions. Fast Refresh re-runs this
// module body when '@lunar-kit/css/__theme__' updates; replaceTokens wipes
// stale keys, sets new ones, bumps the theme hash to invalidate the LRU.
initNativeBridge()
replaceTokens(THEME_TOKENS as Record<string, string>)
// Apply user-configured LRU size from lunar.config.ts `runtime.cacheSize`.
const __cacheSize = THEME_CONFIG?.cacheSize
if (typeof __cacheSize === 'number') configureCache(__cacheSize)

export function __lcssTw(className: string): ResolvedStyle {
  if (!className) return {}

  const ctx = getRuntimeContext()
  const cached = getCached(className, ctx)
  if (cached !== undefined) return cached

  const { style, tokensUsed } = resolveClassList(className, ctx)
  setCached(className, style, tokensUsed, ctx)
  return style
}

export function tw(className: string): ResolvedStyle {
  return __lcssTw(className)
}
