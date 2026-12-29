import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { errorMessage, StoreError } from "../data/errors.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { Logo } from "../components/brand/Logo.tsx"
import { DemoIdentityPicker } from "../components/DemoIdentityPicker.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label } from "../components/ui/controls.tsx"
import { cn } from "../lib/utils.ts"

const reasons = [
  { id: "idea", label: "I have a startup idea.", next: "/my/startups/new", role: "founder" },
  { id: "building", label: "I am building a startup.", next: "/my/startups", role: "founder" },
  { id: "discover", label: "I want to discover startups.", next: "/discover", role: "" },
  { id: "investor", label: "I am an investor.", next: "/investors", role: "investor" },
  { id: "join", label: "I want to join a startup.", next: "/discover", role: "student" },
  { id: "business", label: "I represent a business.", next: "/opportunities", role: "business" },
  { id: "mentor", label: "I want to mentor founders.", next: "/discover", role: "" },
] as const

function HostedAuth({ next, role, startIn }: { next: string; role: string; startIn: boolean }) {
  const { store } = useStore()
  const actor = useActor()
  const navigate = useNavigate()
  const [mode, setMode] = useState<"up" | "in">(startIn ? "in" : "up")
  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function finish() {
    const current = store.currentActor()
    if (current && role && current.roles.length === 0) {
      await store.updateProfile({
        displayName: current.displayName,
        headline: current.headline,
        city: current.city,
        bio: current.bio,
        roles: [role],
      })
    }
    navigate(next)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setPending(true)
    try {
      if (mode === "in") {
        await store.signIn(email, password)
        if (!store.currentActor()) throw new StoreError("invalid", "You signed in, but the profile could not be loaded.")
        await finish()
        return
      }
      const result = await store.signUp({ email, password, displayName })
      if (result.needsEmailConfirm) {
        setNotice("Check your email and open the confirmation link. Then come back here and sign in.")
        setMode("in")
        return
      }
      if (!store.currentActor()) throw new StoreError("invalid", "The account was created, but the profile could not be loaded.")
      await finish()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  if (actor) {
    return (
      <section className="space-y-3">
        <h2 className="text-xl">You are signed in as {actor.displayName}</h2>
        <Button type="button" onClick={() => void finish()}>
          Continue
        </Button>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl">{mode === "up" ? "Create an account" : "Sign in"}</h2>
      <p className="text-sm text-muted-foreground">Email and password. Your email stays private. Genevin does not charge for an account.</p>
      {notice ? <p className="text-sm">{notice}</p> : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <form onSubmit={(event) => void onSubmit(event)} className="space-y-3">
        {mode === "up" ? (
          <div className="space-y-1">
            <Label htmlFor="auth-name">Name</Label>
            <Input id="auth-name" required maxLength={80} autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
          </div>
        ) : null}
        <div className="space-y-1">
          <Label htmlFor="auth-email">Email</Label>
          <Input id="auth-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="auth-password">Password</Label>
          <Input
            id="auth-password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Please wait…" : mode === "up" ? "Create account" : "Sign in"}
        </Button>
      </form>
      <button type="button" className="text-sm underline" onClick={() => setMode(mode === "up" ? "in" : "up")}>
        {mode === "up" ? "I already have an account" : "I need an account"}
      </button>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setError(null)
          void store.signInWithGoogle().catch((caught: unknown) => setError(errorMessage(caught)))
        }}
      >
        Continue with Google
      </Button>
      <p className="text-sm text-muted-foreground">Google works only after you turn that provider on in the Supabase project. Email sign-in works without it.</p>
    </section>
  )
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const { store } = useStore()
  const [reason, setReason] = useState<(typeof reasons)[number]["id"] | "">("")
  const chosen = reasons.find((item) => item.id === reason)
  const hosted = store.backend === "hosted"
  const location = useLocation()
  const [params] = useSearchParams()
  const startIn = location.pathname === "/sign-in" || params.get("mode") === "in"
  usePageTitle(startIn ? "Sign in" : "Get started")

  return (
    <div className="gv-site min-h-screen bg-background">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Link to="/">
          <Logo />
        </Link>
        <Link to="/discover" className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Skip to the feed
        </Link>
      </header>
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6">
        <div className="space-y-2">
          <h1 className="text-3xl">What brings you to {brand.name}?</h1>
          <p className="text-muted-foreground">
            {hosted
              ? "Choose a reason, then create an account or sign in. The account is stored in your Supabase project."
              : "Google sign-in is not connected in this demo. Choose a reason, then a fictional person. The choice stays in this browser tab. It does not create an account."}
          </p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {reasons.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={reason === item.id}
                className={cn(
                  "w-full border border-foreground bg-card px-4 py-3 text-left text-sm",
                  reason === item.id && "bg-foreground text-background",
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
        {hosted ? (
          <HostedAuth key={startIn ? "in" : "up"} next={chosen?.next ?? "/discover"} role={chosen?.role ?? ""} startIn={startIn} />
        ) : (
          <section className="space-y-3">
            <h2 className="text-xl">Choose a fictional person</h2>
            {import.meta.env.DEV ? (
              <p className="text-sm text-muted-foreground">
                Ananya is a founder with an unpublished draft. Rohan reads pitches. Meera posted a farm trial. Kabir can browse and must not see other people's private threads.
              </p>
            ) : null}
            <DemoIdentityPicker
              onChosen={() => {
                navigate(chosen?.next ?? "/discover")
              }}
            />
          </section>
        )}
      </main>
    </div>
  )
}
