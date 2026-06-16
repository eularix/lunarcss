// NOT IMPLEMENTED. The canonical transform path is the Metro transformer
// (src/metro/transformer.ts), which is what `withLunarCSS` wires. This module
// is a stub reserved for a future Babel-only transform (bundlers without Metro,
// e.g. RN-Web with Webpack). It is intentionally NOT listed in package.json
// `exports`, so it cannot be imported by consumers yet. Until implemented it
// performs NO className rewriting — it must not be presented as a working path.

import type { PluginObj } from '@babel/core'

export interface LunarBabelOptions {
  intrinsics?: readonly string[]
  helpers?: readonly string[]
  components?: readonly string[]
}

let warned = false

export default function lunarBabelPlugin(_options: LunarBabelOptions = {}): PluginObj {
  if (!warned && process.env.NODE_ENV !== 'production') {
    warned = true
    // eslint-disable-next-line no-console
    console.warn(
      '[LunarCSS] the Babel plugin is a no-op stub and does NOT rewrite className. ' +
        'Use the Metro transformer via `withLunarCSS(config)` from "@lunar-kit/css/metro".',
    )
  }
  return {
    name: 'lunarcss',
    visitor: {},
  }
}
