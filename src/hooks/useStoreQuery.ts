import { useEffect, useRef, useState } from "react"
import type { LocalStore } from "../data/local-store.ts"
import { useStore } from "../data/store-context.tsx"

type QueryState<T> = {
  status: "loading" | "ready" | "error"
  data?: T
  error?: unknown
}

export function useStoreQuery<T>(key: string, load: (store: LocalStore) => Promise<T>) {
  const { store, revision } = useStore()
  const loadRef = useRef(load)
  loadRef.current = load
  const [attempt, setAttempt] = useState(0)
  const [seenKey, setSeenKey] = useState(key)
  const [state, setState] = useState<QueryState<T>>({ status: "loading" })

  if (seenKey !== key) {
    setSeenKey(key)
    setState({ status: "loading" })
  }

  useEffect(() => {
    let live = true
    setState((prev) => ({ status: "loading", data: prev.data }))
    loadRef.current(store).then(
      (data) => {
        if (live) setState({ status: "ready", data })
      },
      (error: unknown) => {
        if (live) setState((prev) => ({ status: "error", error, data: prev.data }))
      },
    )
    return () => {
      live = false
    }
  }, [store, revision, attempt, key])

  return {
    ...state,
    retry: () => setAttempt((value) => value + 1),
  }
}
