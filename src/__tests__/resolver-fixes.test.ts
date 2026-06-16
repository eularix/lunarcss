// Regression tests for the L2-L5 correctness fixes.

import { describe, it, expect } from 'vitest'
import { parseModifiers } from '../runtime/platform.js'
import { resolveColor } from '../resolver/v4/utilities/colors.js'
import { resolveSpacing } from '../resolver/v4/utilities/spacing.js'
import { transformClassNames } from '../metro/transform-classnames.js'

describe('parseModifiers — bracket-aware colon split (L2)', () => {
  it('does not split on colons inside an arbitrary value', () => {
    const { modifiers, base } = parseModifiers('bg-[url(https://x.com/a)]')
    expect(modifiers).toEqual([])
    expect(base).toBe('bg-[url(https://x.com/a)]')
  })
  it('still splits top-level modifiers around a bracketed value', () => {
    const { modifiers, base } = parseModifiers('dark:bg-[#fff]')
    expect(modifiers).toEqual(['dark'])
    expect(base).toBe('bg-[#fff]')
  })
})

describe('opacity suffix (L3)', () => {
  it('treats bare /1 as 1% (0.01), not fully opaque', () => {
    const r = resolveColor('bg-white/1')
    expect(r!.style.backgroundColor).toBe('rgba(255,255,255,0.01)')
  })
  it('treats /[0.3] arbitrary alpha as 0.3', () => {
    const r = resolveColor('bg-white/[0.3]')
    expect(r!.style.backgroundColor).toBe('rgba(255,255,255,0.3)')
  })
  it('keeps /100 fully opaque', () => {
    const r = resolveColor('bg-white/100')
    expect(r!.style.backgroundColor).toBe('#ffffff')
  })
})

describe('negative percent spacing (L4)', () => {
  it('negates an arbitrary percent value', () => {
    const r = resolveSpacing('-mt-[10%]')
    expect(r!.style).toEqual({ marginTop: '-10%' })
  })
})

describe('transformer alias support (L5)', () => {
  it('rewrites className on an aliased RN import', () => {
    const out = transformClassNames({
      src: [
        "import { View as V } from 'react-native'",
        'export const A = () => <V className="p-4" />',
      ].join('\n'),
      filename: 'a.tsx',
    })
    expect(out.code).toMatch(/style=\{\s*__lcssTw\(/)
    expect(out.code).not.toMatch(/className=/)
  })
})
