import { useEffect, useState, type ReactNode } from "react"
import { bindBrowserDemoStore, createBrowserDemoStore } from "./browser-store.ts"
import { errorMessage } from "./errors.ts"
import type { LocalStore } from "./local-store.ts"
import { StoreScope } from "./store-context.tsx"

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<LocalStore | null>(null)
  const [revision, setRevision] = useState(0)
  const [bootError, setBootError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const next = createBrowserDemoStore()
      setStore(next)
      const unbind = bindBrowserDemoStore(next)
      const unsubscribe = next.subscribe(() => setRevision((value) => value + 1))
      return () => {
        unbind()
        unsubscribe()
      }
    } catch (error) {
      setBootError(errorMessage(error))
    }
  }, [])

  if (bootError) {
    return (
      <p role="alert" className="mx-auto max-w-xl px-4 py-10">
        {bootError}
      </p>
    )
  }
  if (!store) return <p className="px-4 py-10">Loading…</p>
  return <StoreScope value={{ store, revision }}>{children}</StoreScope>
}
