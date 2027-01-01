import { useEffect, useState, type ReactNode } from "react"
import { errorMessage } from "./errors.ts"
import { createHostedStore } from "./hosted-store.ts"
import type { LocalStore } from "./local-store.ts"
import { StoreScope } from "./store-context.tsx"

export function HostedStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<LocalStore | null>(null)
  const [revision, setRevision] = useState(0)
  const [bootError, setBootError] = useState<string | null>(null)

  useEffect(() => {
    let unsubscribe = () => {}
    try {
      const next = createHostedStore()
      unsubscribe = next.subscribe(() => setRevision((value) => value + 1))
      void next.whenReady().then(
        () => setStore(next),
        (error: unknown) => setBootError(errorMessage(error)),
      )
    } catch (error) {
      setBootError(errorMessage(error))
    }
    return () => unsubscribe()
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
