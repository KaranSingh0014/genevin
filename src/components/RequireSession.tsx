import type { ReactNode } from "react"
import { useActor } from "../data/store-context.tsx"
import { DemoIdentityPicker } from "./DemoIdentityPicker.tsx"

export function RequireSession({ children }: { children: ReactNode }) {
  const actor = useActor()
  if (!actor) {
    return (
      <div className="space-y-4">
        <h1 className="text-4xl">Choose a demo identity</h1>
        <p className="max-w-2xl text-muted-foreground">
          This local demo has four fictional people. Choosing one stays in this browser tab and does not create an account.
        </p>
        <DemoIdentityPicker />
      </div>
    )
  }
  return children
}
