import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { StoreError } from "./errors.ts"

export function supabaseConfig(): { url: string; key: string } | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ""
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ""
  if (!url || !key) return null
  return { url, key }
}

export function createSupabase(): SupabaseClient {
  const config = supabaseConfig()
  if (!config) {
    throw new StoreError("unconfigured", "Add the Supabase address and the publishable key, then restart the app.")
  }
  return createClient(config.url, config.key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}
