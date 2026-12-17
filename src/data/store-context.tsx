import { createContext, useContext, type ReactNode } from "react"
import type { LocalStore } from "./local-store.ts"
import type { Profile } from "./types.ts"

export type StoreValue = {
  store: LocalStore
  revision: number
}

export const StoreContext = createContext<StoreValue | null>(null)

export function StoreScope({ value, children }: { value: StoreValue; children: ReactNode }) {
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error("Genevin data is only available inside the app.")
  return value
}

export function useActor(): Profile | null {
  const { store, revision } = useStore()
  void revision
  return store.currentActor()
}
