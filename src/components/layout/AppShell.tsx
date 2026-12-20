import {
  Bookmark,
  Compass,
  GitBranch,
  HelpCircle,
  IdCard,
  Inbox,
  LayoutGrid,
  Plus,
  Rocket,
  Search,
  Settings,
  Sparkles,
} from "../icons.tsx"
import type { FormEvent, ReactNode } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { brand } from "../../config/brand.ts"
import { useActor, useStore } from "../../data/store-context.tsx"
import { useStoreQuery } from "../../hooks/useStoreQuery.ts"
import { cn } from "../../lib/utils.ts"
import { Logo } from "../brand/Logo.tsx"
import { IdentityMenu } from "../DemoIdentityPicker.tsx"
import { ThemeToggle } from "../ThemeToggle.tsx"
import { ScrollProgress } from "../motion/ScrollProgress.tsx"

const explore = [
  { to: "/discover", label: "Discover", icon: Compass, end: true },
  { to: "/feed", label: "Startup feed", icon: LayoutGrid, end: false },
  { to: "/investors", label: "Investors", icon: Sparkles, end: false },
  { to: "/talent", label: "Talent", icon: IdCard, end: false },
  { to: "/partners", label: "Partners", icon: Rocket, end: false },
  { to: "/opportunities", label: "Opportunities", icon: Rocket, end: false },
  { to: "/saved", label: "Saved startups", icon: Bookmark, end: false },
]

const workspace = [
  { to: "/my/startups", label: "My startups", icon: Rocket, end: false },
  { to: "/passport", label: "Startup passport", icon: IdCard, end: false },
  { to: "/progress", label: "Proof of progress", icon: GitBranch, end: false },
  { to: "/assistant", label: "Pitch guide", icon: Sparkles, end: false },
  { to: "/sessions", label: "Pitch sessions", icon: HelpCircle, end: false },
  { to: "/inbox", label: "Messages", icon: Inbox, end: false },
]

function SideLink({ to, label, icon: Icon, end }: { to: string; label: string; icon: typeof Compass; end: boolean }) {
  const location = useLocation()
  const feed = location.pathname === "/feed" || (location.pathname === "/discover" && location.search.includes("view=list"))
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => {
        const active = label === "Startup feed" ? feed : label === "Discover" ? isActive && !feed : isActive
        return cn(
          "flex items-center gap-2 rounded-[14px] px-3 py-2 text-sm text-muted-foreground transition",
          active && "bg-primary font-medium text-primary-foreground shadow-[0_8px_24px_color-mix(in_srgb,var(--primary)_35%,transparent)]",
        )
      }}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </NavLink>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="px-3 text-xs font-medium tracking-wide text-muted-foreground">{title}</p>
      {children}
    </div>
  )
}

export function AppShell() {
  const actor = useActor()
  const { store } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const feed = location.pathname === "/feed" || (location.pathname === "/discover" && location.search.includes("view=list"))
  const inbox = useStoreQuery(`shell-inbox:${actor?.id ?? "none"}`, (store) => store.listInbox())
  const waiting = inbox.data?.filter((item) => item.canDecide).length ?? 0

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const q = String(data.get("q") ?? "").trim()
    navigate(q ? `/discover?q=${encodeURIComponent(q)}` : "/discover")
  }

  return (
    <div className="scene min-h-screen md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[14px] focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <aside className="glass hidden border-r border-border md:flex md:min-h-screen md:flex-col md:justify-between md:px-3 md:py-5">
        <div className="space-y-6">
          <Link to="/discover" className="px-2">
            <Logo />
          </Link>
          <Group title="Explore">
            {explore.map((item) => (
              <SideLink key={item.label} {...item} />
            ))}
          </Group>
          <Group title="Workspace">
            {workspace.map((item) => (
              <SideLink key={item.label} {...item} />
            ))}
          </Group>
        </div>
        <div className="space-y-2 border-t border-border pt-4">
          <SideLink to="/profile" label="Profile" icon={Settings} end={false} />
          <SideLink to="/how-it-works" label="Help" icon={HelpCircle} end={false} />
          <div className="px-1">
            <ThemeToggle />
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col pb-24 md:pb-0">
        <header className="glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border px-4 md:h-20 md:px-8">
          <Link to="/discover" className="md:hidden">
            <Logo word={false} />
          </Link>
          <form onSubmit={onSearch} className="relative min-w-0 flex-1" role="search">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              name="q"
              type="search"
              placeholder="Search"
              aria-label="Search startups"
              className="h-11 w-full rounded-[14px] border border-border bg-background pl-9 pr-3 text-sm"
            />
          </form>
          <Link
            to={actor ? "/my/startups/new" : "/start"}
            className="btn-glow inline-flex h-11 items-center gap-1 rounded-[14px] bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Publish startup</span>
          </Link>
          <Link to="/inbox" aria-label={waiting ? `Messages, ${waiting} waiting` : "Messages"} className="relative inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-border">
            <Inbox className="h-4 w-4" />
            {waiting > 0 ? (
              <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                {waiting}
              </span>
            ) : null}
          </Link>
          <IdentityMenu />
        </header>
        {store.backend === "demo" ? (
          <p role="note" className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
            {brand.demoBanner}
          </p>
        ) : null}
        <main id="main" className="page-enter mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
        <footer className="px-4 pb-6 text-sm text-muted-foreground md:px-8">{brand.noMoney}</footer>
      </div>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card md:hidden">
        {[
          { to: "/discover", label: "Home", icon: Compass, active: location.pathname === "/discover" && !feed },
          { to: "/feed", label: "Explore", icon: LayoutGrid, active: feed },
          { to: actor ? "/my/startups/new" : "/start", label: "Publish", icon: Plus, active: location.pathname.startsWith("/my/startups/new") || location.pathname === "/start" },
          { to: "/inbox", label: "Messages", icon: Inbox, active: location.pathname.startsWith("/inbox") },
          { to: "/profile", label: "Profile", icon: Settings, active: location.pathname === "/profile" },
        ].map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={() => cn("flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground", item.active && "text-primary")}
          >
            <item.icon className="h-5 w-5" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
