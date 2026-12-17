import { StoreError } from "./errors.ts"
import { DEMO_DB_KEY, createLocalStore, type LocalStore } from "./local-store.ts"
import type { Kv } from "./memory-kv.ts"

function webKv(storage: Storage): Kv {
  return {
    getItem(key) {
      return storage.getItem(key)
    },
    setItem(key, value) {
      storage.setItem(key, value)
    },
    removeItem(key) {
      storage.removeItem(key)
    },
  }
}

export function createBrowserDemoStore(): LocalStore {
  if (!import.meta.env.DEV) {
    throw new StoreError("unconfigured", "The local demo is disabled in a production build.")
  }
  return createLocalStore({
    db: webKv(window.localStorage),
    session: webKv(window.sessionStorage),
  })
}

export function bindBrowserDemoStore(store: LocalStore): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === DEMO_DB_KEY) store.notifyExternalChange()
  }
  window.addEventListener("storage", onStorage)
  return () => window.removeEventListener("storage", onStorage)
}
