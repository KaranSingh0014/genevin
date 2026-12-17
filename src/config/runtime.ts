/** Production builds do not offer the local demo. Hosted Supabase is not connected in this build. */
export function isDemoBuild(): boolean {
  return import.meta.env.DEV
}

export function hostedKeysPresent(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
}
