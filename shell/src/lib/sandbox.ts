const SANDBOX_TOKENS = new Set([
  'allow-scripts', 'allow-same-origin', 'allow-forms', 'allow-popups',
  'allow-popups-to-escape-sandbox', 'allow-downloads', 'allow-modals',
  'allow-top-navigation-by-user-activation', 'allow-pointer-lock',
])

export function sanitizeSandbox(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const kept = value.split(/\s+/).filter((t) => SANDBOX_TOKENS.has(t))
  return kept.length ? Array.from(new Set(kept)).join(' ') : undefined
}
