import { supabaseConfig } from "../data/supabase-client.ts"

/** The fictional demo is available only while developing, and only when no hosted project is configured. */
export function isDemoBuild(): boolean {
  return import.meta.env.DEV && supabaseConfig() === null
}

export function hostedKeysPresent(): boolean {
  return supabaseConfig() !== null
}
