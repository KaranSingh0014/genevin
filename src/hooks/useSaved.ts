import { useState } from "react"
import { useActor } from "../data/store-context.tsx"

const KEY = "genevin.demo.saved.v1"

function read(scope: string): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, string[]>
    return Array.isArray(parsed[scope]) ? parsed[scope] : []
  } catch {
    return []
  }
}

/** Bookmarks stay in this browser. They are not an account on a server. */
export function useSaved() {
  const actor = useActor()
  const scope = actor?.id ?? "visitor"
  const [state, setState] = useState(() => ({ scope, ids: typeof window === "undefined" ? [] : read(scope) }))
  if (state.scope !== scope) {
    setState({ scope, ids: read(scope) })
  }

  function toggle(id: string) {
    setState((current) => {
      const base = current.scope === scope ? current.ids : read(scope)
      const next = base.includes(id) ? base.filter((item) => item !== id) : [...base, id]
      const stored = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, string[]>
      stored[scope] = next
      window.localStorage.setItem(KEY, JSON.stringify(stored))
      return { scope, ids: next }
    })
  }

  return { ids: state.scope === scope ? state.ids : read(scope), has: (id: string) => (state.scope === scope ? state.ids : read(scope)).includes(id), toggle }
}
