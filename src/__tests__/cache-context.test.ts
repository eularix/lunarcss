// Regression test for H1: the style cache must key on resolution context
// (colorScheme / width tier), not just className + themeHash. Before the fix,
// a class resolved once under one context was served stale forever after a
// scheme/dimension change, breaking `dark:` and responsive (`md:`) classes.

import { describe, it, expect, beforeEach } from 'vitest'
import { tw } from '../runtime/tw.js'
import { setRuntimeContextProvider } from '../runtime/context.js'
import { clearCache } from '../runtime/cache.js'
import { replaceTokens } from '../runtime/tokens.js'
import type { ColorScheme } from '../runtime/types.js'

describe('context-aware style cache (H1)', () => {
  beforeEach(() => {
    clearCache()
    replaceTokens({})
  })

  it('re-resolves dark: when colorScheme flips (not stale)', () => {
    let scheme: ColorScheme = 'light'
    setRuntimeContextProvider(() => ({
      platform: 'ios',
      colorScheme: scheme,
      width: 400,
      state: {},
    }))

    const light = tw('text-white dark:bg-black')
    expect(light.backgroundColor).toBeUndefined() // dark: filtered in light mode

    scheme = 'dark'
    const dark = tw('text-white dark:bg-black')
    expect(dark.backgroundColor).toBe('#000000') // now applied — cache not stale
  })

  it('re-resolves responsive classes when the width tier changes', () => {
    let width = 400
    setRuntimeContextProvider(() => ({
      platform: 'ios',
      colorScheme: 'light',
      width,
      state: {},
    }))

    const narrow = tw('flex-col md:flex-row')
    expect(narrow.flexDirection).toBe('column') // below md (768)

    width = 800 // crosses the md breakpoint
    const wide = tw('flex-col md:flex-row')
    expect(wide.flexDirection).toBe('row')
  })

  it('keeps separate cache entries per context instead of overwriting', () => {
    let scheme: ColorScheme = 'dark'
    setRuntimeContextProvider(() => ({
      platform: 'android',
      colorScheme: scheme,
      width: 1000,
      state: {},
    }))

    const dark = tw('dark:bg-black')
    expect(dark.backgroundColor).toBe('#000000')

    scheme = 'light'
    const lightAgain = tw('dark:bg-black')
    expect(lightAgain.backgroundColor).toBeUndefined()

    // Flip back to dark — the original dark entry is still correct.
    scheme = 'dark'
    expect(tw('dark:bg-black').backgroundColor).toBe('#000000')
  })
})
