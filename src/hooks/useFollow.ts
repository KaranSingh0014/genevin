import { useState } from "react"
import { useActor } from "../data/store-context.tsx"

const KEY = "genevin.follows.v1"

type FollowState = {
  startups: string[]
  sectors: string[]
}

function empty(): FollowState {
  return { startups: [], sectors: [] }
}

function read(scope: string): FollowState {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, FollowState>
    const current = parsed[scope]
    if (!current) return empty()
    return {
      startups: Array.isArray(current.startups) ? current.startups : [],
      sectors: Array.isArray(current.sectors) ? current.sectors : [],
    }
  } catch {
    return empty()
  }
}

function write(scope: string, next: FollowState) {
  const stored = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, FollowState>
  stored[scope] = next
  window.localStorage.setItem(KEY, JSON.stringify(stored))
}

/** Follows stay in this browser. They are not a public follower count. */
export function useFollow() {
  const actor = useActor()
  const scope = actor?.id ?? "visitor"
  const [state, setState] = useState(() => ({ scope, data: typeof window === "undefined" ? empty() : read(scope) }))
  if (state.scope !== scope) setState({ scope, data: read(scope) })
  const data = state.scope === scope ? state.data : read(scope)

  function toggle(kind: keyof FollowState, id: string) {
    setState((current) => {
      const base = current.scope === scope ? current.data : read(scope)
      const list = base[kind]
      const nextList = list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
      const next = { ...base, [kind]: nextList }
      write(scope, next)
      return { scope, data: next }
    })
  }

  return {
    startups: data.startups,
    sectors: data.sectors,
    followsStartup: (id: string) => data.startups.includes(id),
    followsSector: (id: string) => data.sectors.includes(id),
    toggleStartup: (id: string) => toggle("startups", id),
    toggleSector: (id: string) => toggle("sectors", id),
  }
}
