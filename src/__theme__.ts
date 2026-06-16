// Default empty theme. Metro's resolver swaps this module for a generated
// file containing the user's `lunar.config.ts` tokens when `withLunarCSS()`
// is active. In test environments and bare Node usage, the import resolves
// here and tokens stay empty — the runtime falls back to built-in defaults.

export const THEME_TOKENS: Readonly<Record<string, string>> = Object.freeze({})

// Runtime config (e.g. `runtime.cacheSize`) carried from lunar.config.ts. The
// Metro-generated replacement overrides this; the default is empty.
export const THEME_CONFIG: Readonly<{ cacheSize?: number }> = Object.freeze({})
