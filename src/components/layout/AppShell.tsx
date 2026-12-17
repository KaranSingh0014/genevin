import type { ReactNode } from "react"
import { NavLink, Link } from "react-router-dom"
import { brand } from "../../config/brand.ts"
import { hostedKeysPresent } from "../../config/runtime.ts"
import { cn } from "../../lib/utils.ts"
import { IdentityMenu } from "../DemoIdentityPicker.tsx"
import { ThemeToggle } from "../ThemeToggle.tsx"
import { buttonVariants } from "../ui/button.tsx"

const links = [
  { to: "/", label: "Discover", end: true },
  { to: "/opportunities", label: "Opportunities", end: false },
  { to: "/inbox", label: "Inbox", end: false },
  { to: "/my/startups", label: "My startups", end: false },
]

function PrimaryNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Primary" className={className}>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            cn(
              "rounded-md px-2 py-2 text-center text-sm text-muted-foreground",
              isActive && "font-medium text-foreground",
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="font-serif text-3xl text-foreground">
              {brand.name}
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <IdentityMenu />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{brand.tagline}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PrimaryNav className="hidden items-center gap-1 md:flex" />
            <Link to="/my/startups/new" className={buttonVariants()}>
              Publish a startup
            </Link>
          </div>
        </div>
      </header>
      <p role="note" className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
        {brand.demoBanner}
        {hostedKeysPresent() ? ` ${brand.hostedUnused}` : ""}
      </p>
      <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6">
        {children}
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-6 text-sm text-muted-foreground">{brand.noMoney}</footer>
      <PrimaryNav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-border bg-card md:hidden" />
    </div>
  )
}
