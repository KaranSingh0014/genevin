import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { useActor, useStore } from "../data/store-context.tsx"
import { DemoIdentityPicker } from "./DemoIdentityPicker.tsx"
import { buttonVariants } from "./ui/button.tsx"

export function RequireSession({ children }: { children: ReactNode }) {
  const actor = useActor()
  const { store } = useStore()
  if (!actor) {
    if (store.backend === "hosted") {
      return (
        <div className="space-y-4">
          <h1 className="text-4xl">Sign in to continue</h1>
          <p className="max-w-2xl text-muted-foreground">Use your email and password. A new account is free.</p>
          <Link to="/sign-in" className={buttonVariants()}>
            Sign in
          </Link>
        </div>
      )
    }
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
