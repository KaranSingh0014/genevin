import { useRef } from "react"
import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { roleLabel } from "../config/vocab.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { QueryGate } from "./StateMessage.tsx"

export function DemoIdentityPicker({ onChosen }: { onChosen?: () => void }) {
  const { store } = useStore()
  const actor = useActor()
  const result = useStoreQuery("demo-identities", (current) => current.listDemoIdentities())

  return (
    <QueryGate {...result}>
      {(people) => (
        <ul className="space-y-2">
          {people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                aria-pressed={actor?.id === person.id}
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-left hover:bg-accent"
                onClick={() => {
                  void store.enterDemoSession(person.id)
                  onChosen?.()
                }}
              >
                <span className="block font-medium">{person.displayName}</span>
                <span className="block text-sm text-muted-foreground">
                  {person.roles.map((role) => roleLabel(role)).join(", ")} · {person.city}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </QueryGate>
  )
}

export function IdentityMenu() {
  const { store } = useStore()
  const actor = useActor()
  const detailsRef = useRef<HTMLDetailsElement>(null)

  if (store.backend === "hosted") {
    return (
      <details ref={detailsRef} className="relative">
        <summary className="h-11 cursor-pointer list-none rounded-[14px] border border-border bg-card px-3 py-2 text-sm">
          <span className="sm:hidden">{actor ? actor.displayName.split(" ")[0] : "Account"}</span>
          <span className="hidden sm:inline">{actor ? actor.displayName : "Sign in"}</span>
        </summary>
        <div className="absolute right-0 z-30 mt-2 w-72 rounded-lg border border-border bg-card p-3 shadow-lg">
          {actor ? (
            <>
              <p className="mb-2 text-sm text-muted-foreground">Signed in. Your email stays private.</p>
              <Link to="/profile" className="inline-block text-sm underline" onClick={closeMenu}>
                Edit profile
              </Link>
              <button type="button" className="mt-2 block text-sm underline" onClick={() => void store.leaveDemoSession()}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/start" className="text-sm underline" onClick={closeMenu}>
              Sign in or create an account
            </Link>
          )}
        </div>
      </details>
    )
  }

  function closeMenu() {
    if (detailsRef.current) detailsRef.current.open = false
  }

  return (
    <details ref={detailsRef} className="relative">
      <summary className="h-11 cursor-pointer list-none rounded-[14px] border border-border bg-card px-3 py-2 text-sm">
        <span className="sm:hidden">{actor ? actor.displayName.split(" ")[0] : "Demo"}</span>
        <span className="hidden sm:inline">{actor ? actor.displayName : "Demo identity"}</span>
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-72 rounded-lg border border-border bg-card p-3 shadow-lg">
        <p className="mb-2 text-sm text-muted-foreground">{brand.demoBanner}</p>
        <DemoIdentityPicker onChosen={closeMenu} />
        {actor ? (
          <Link to="/profile" className="mt-3 inline-block text-sm underline" onClick={closeMenu}>
            Edit profile
          </Link>
        ) : null}
        {actor ? (
          <button type="button" className="mt-2 block text-sm underline" onClick={() => void store.leaveDemoSession()}>
            Leave demo session
          </button>
        ) : null}
        <button
          type="button"
          className="mt-2 block text-sm underline"
          onClick={() => {
            if (window.confirm("Replace local demo data with the original fictional sample?")) {
              void store.resetDemoData().then(() => {
                window.location.assign("/")
              })
            }
          }}
        >
          Reset fictional demo data
        </button>
      </div>
    </details>
  )
}
