import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { Logo } from "../components/brand/Logo.tsx"
import { DemoIdentityPicker } from "../components/DemoIdentityPicker.tsx"
import { cn } from "../lib/utils.ts"

const reasons = [
  { id: "idea", label: "I have a startup idea.", next: "/my/startups/new" },
  { id: "building", label: "I am building a startup.", next: "/my/startups" },
  { id: "discover", label: "I want to discover startups.", next: "/discover" },
  { id: "investor", label: "I am an investor.", next: "/investors" },
  { id: "join", label: "I want to join a startup.", next: "/discover" },
  { id: "business", label: "I represent a business.", next: "/opportunities" },
  { id: "mentor", label: "I want to mentor founders.", next: "/discover" },
] as const

export function OnboardingPage() {
  usePageTitle("Get started")
  const navigate = useNavigate()
  const [reason, setReason] = useState<(typeof reasons)[number]["id"] | "">("")
  const chosen = reasons.find((item) => item.id === reason)

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Link to="/">
          <Logo />
        </Link>
        <Link to="/discover" className="text-sm text-muted-foreground">
          Skip to the feed
        </Link>
      </header>
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6">
        <div className="space-y-2">
          <h1 className="text-3xl">What brings you to {brand.name}?</h1>
          <p className="text-muted-foreground">
            Google sign-in is not connected in this demo. Choose a reason, then a fictional person. The choice stays in this browser tab. It does not create an account.
          </p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {reasons.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={reason === item.id}
                className={cn(
                  "w-full rounded-2xl border border-border bg-card px-4 py-3 text-left text-sm",
                  reason === item.id && "border-primary bg-accent",
                )}
                onClick={() => {
                  setReason(item.id)
                  window.sessionStorage.setItem("genevin.demo.intent", item.id)
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
        <section className="space-y-3">
          <h2 className="text-xl">Choose a fictional person</h2>
          <p className="text-sm text-muted-foreground">
            Ananya is a founder with an unpublished draft. Rohan reads pitches. Meera posted a farm trial. Kabir can browse and must not see other people's private threads.
          </p>
          <DemoIdentityPicker
            onChosen={() => {
              navigate(chosen?.next ?? "/discover")
            }}
          />
        </section>
      </main>
    </div>
  )
}
