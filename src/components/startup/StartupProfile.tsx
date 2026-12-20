import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { brand } from "../../config/brand.ts"
import { catalogFor } from "../../demo/catalog.ts"
import type { PublicStartup } from "../../data/types.ts"
import { formatDate } from "../../lib/format.ts"
import { cn } from "../../lib/utils.ts"
import { CopyLinkButton } from "../CopyLinkButton.tsx"
import { useSaved } from "../../hooks/useSaved.ts"
import { useFollow } from "../../hooks/useFollow.ts"
import { Badge } from "../ui/badge.tsx"
import { Button } from "../ui/button.tsx"
import { Tilt } from "../motion/Tilt.tsx"

const tabs = [
  ["overview", "Overview"],
  ["progress", "Proof of Progress"],
  ["passport", "Startup Passport"],
  ["team", "Team"],
  ["product", "Product"],
  ["deck", "Pitch Deck"],
  ["updates", "Updates"],
] as const

export function StartupProfile({
  startup,
  tab,
  onTab,
  aside,
  updates,
}: {
  startup: PublicStartup
  tab: string
  onTab: (tab: string) => void
  aside?: ReactNode
  updates?: ReactNode
}) {
  const catalog = catalogFor(startup.id)
  const saved = useSaved()
  const follow = useFollow()
  const active = tabs.some((item) => item[0] === tab) ? tab : "overview"
  const marked = saved.has(startup.id)
  const following = follow.followsStartup(startup.id)

  return (
    <article className="space-y-6">
      <div className="overflow-hidden rounded-[20px] border border-border bg-card">
        <Tilt className="overflow-hidden">
          {catalog ? (
            <img src={catalog.photo} alt={catalog.photoAlt} className="h-40 w-full object-cover sm:h-72 lg:h-80" />
          ) : (
            <div className="flex h-48 items-center justify-center bg-accent font-display text-4xl text-primary">{startup.name.slice(0, 1)}</div>
          )}
        </Tilt>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary font-display text-lg text-primary-foreground">
                  {startup.name.slice(0, 1)}
                </span>
                <div>
                  <h1 className="text-3xl">{startup.name}</h1>
                  <p className="text-sm text-muted-foreground">
                    {startup.sector} · {startup.city} · {startup.stage}
                  </p>
                </div>
              </div>
              <p className="max-w-2xl text-lg">{startup.pitch}</p>
            </div>
            <Badge>{brand.selfReported}</Badge>
          </div>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-background p-3">
              <dt className="text-xs text-muted-foreground">Stage</dt>
              <dd className="font-medium">{startup.stage}</dd>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3">
              <dt className="text-xs text-muted-foreground">Looking for</dt>
              <dd className="font-medium">{startup.needs[0] ?? "A next conversation"}</dd>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3">
              <dt className="text-xs text-muted-foreground">Progress notes</dt>
              <dd className="font-medium">{startup.updates.length}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={marked ? "default" : "outline"} aria-pressed={marked} onClick={() => saved.toggle(startup.id)}>
              {marked ? "Saved" : "Save"}
            </Button>
            <Button size="sm" variant={following ? "default" : "outline"} aria-pressed={following} onClick={() => follow.toggleStartup(startup.id)}>
              {following ? "Following" : "Follow"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onTab("overview")
                window.setTimeout(() => document.getElementById("intro")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0)
              }}
            >
              Request introduction
            </Button>
            <CopyLinkButton />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Startup sections">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active === id}
            className={cn(
              "shrink-0 rounded-full border border-border px-3 py-1.5 text-sm",
              active === id && "border-primary bg-accent text-accent-foreground",
            )}
            onClick={() => onTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {active === "overview" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
          <div className="space-y-4">
            <Block title="Problem" body={startup.problem} />
            <Block title="Proposed solution" body={startup.solution} />
            {catalog ? (
              <>
                <Block title="Business model" body={catalog.businessModel} />
                <Block title="Who it is for" body={catalog.audience} />
                <Block title="What is different" body={catalog.advantage} />
                <Block title="What the founder reports" body={catalog.traction} />
              </>
            ) : null}
            {catalog ? <img src={catalog.photo} alt="" className="h-52 w-full rounded-2xl object-cover" /> : null}
          </div>
          <aside id="intro" className="space-y-4 rounded-2xl border border-border bg-card p-4">
            <div>
              <p className="text-sm text-muted-foreground">Founder</p>
              <p className="font-medium">{startup.founder.displayName}</p>
              <p className="text-sm text-muted-foreground">{startup.founder.headline}</p>
              <p className="text-sm text-muted-foreground">{startup.founder.city}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current requirements</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {startup.needs.map((need) => (
                  <li key={need}>
                    <Badge>{need}</Badge>
                  </li>
                ))}
              </ul>
            </div>
            {aside}
          </aside>
        </div>
      ) : null}

      {active === "progress" ? (
        <ol className="space-y-4 border-l border-border pl-4">
          {(catalog?.milestones ?? []).map((item) => (
            <li key={item.title} className="space-y-1">
              <p className="text-sm text-muted-foreground">
                <time dateTime={item.date}>{formatDate(item.date)}</time>
              </p>
              <h2 className="text-xl">{item.title}</h2>
              <p>{item.body}</p>
              <Badge>{item.review}</Badge>
              {item.feedback ? <p className="text-sm text-muted-foreground">{item.feedback}</p> : null}
            </li>
          ))}
          {startup.updates
            .filter((update) => !catalog?.milestones.some((item) => item.title === update.title))
            .map((update) => (
              <li key={update.id} className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  <time dateTime={update.date}>{formatDate(update.date)}</time>
                </p>
                <h2 className="text-xl">{update.title}</h2>
                <p>{update.body}</p>
                <Badge>{brand.selfReported}</Badge>
              </li>
            ))}
          {!catalog && startup.updates.length === 0 ? <li className="text-muted-foreground">No progress notes yet.</li> : null}
        </ol>
      ) : null}

      {active === "passport" ? (
        <section className="mx-auto max-w-xl space-y-4 rounded-[20px] border border-border bg-card p-6 shadow-sm">
          <p className="text-xs font-medium tracking-wide text-primary">STARTUP PASSPORT · DEMONSTRATION</p>
          <h2 className="text-3xl">{startup.name}</h2>
          <p>{startup.pitch}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Industry</dt>
              <dd>{startup.sector}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Location</dt>
              <dd>{startup.city}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Stage</dt>
              <dd>{startup.stage}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Founder</dt>
              <dd>{startup.founder.displayName}</dd>
            </div>
          </dl>
          <p>
            <span className="font-medium">Problem. </span>
            {startup.problem}
          </p>
          <p>
            <span className="font-medium">Solution. </span>
            {startup.solution}
          </p>
          <p className="text-sm text-muted-foreground">Share this page. The founder's email is not included.</p>
        </section>
      ) : null}

      {active === "team" ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className="rounded-2xl border border-border bg-card p-4">
            <p className="font-medium">{startup.founder.displayName}</p>
            <p className="text-sm text-muted-foreground">{startup.founder.headline || "Founder"}</p>
          </li>
          {(catalog?.team ?? [])
            .filter((person) => person.name !== startup.founder.displayName)
            .map((person) => (
              <li key={person.name} className="rounded-2xl border border-border bg-card p-4">
                <p className="font-medium">{person.name}</p>
                <p className="text-sm text-muted-foreground">{person.role}</p>
              </li>
            ))}
        </ul>
      ) : null}

      {active === "product" ? (
        <div className="space-y-4">
          {catalog ? <img src={catalog.photo} alt={catalog.photoAlt} className="max-h-96 w-full rounded-2xl object-cover" /> : null}
          <p>{startup.solution}</p>
          {startup.demoUrl ? (
            <a className="text-primary underline" href={startup.demoUrl}>
              Public demo link
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">No public demo link has been added.</p>
          )}
        </div>
      ) : null}

      {active === "deck" ? (
        <div className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-xl">Pitch deck</h2>
          <p>No pitch deck is stored in this demo. Accepting an introduction does not open a confidential file.</p>
          <p className="text-sm text-muted-foreground">A later phase can keep a file private and let the founder grant or revoke access. That storage is not connected.</p>
          <Link to="/how-it-works" className="text-sm text-primary">
            How introductions work
          </Link>
        </div>
      ) : null}

      {active === "updates" ? (
        <div className="space-y-4">
          {startup.updates.length === 0 ? <p className="text-muted-foreground">No dated update yet.</p> : null}
          <ul className="space-y-3">
            {startup.updates.map((update) => (
              <li key={update.id} className="rounded-2xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground">
                  <time dateTime={update.date}>{formatDate(update.date)}</time> · {brand.selfReported}
                </p>
                <h2 className="text-xl">{update.title}</h2>
                <p>{update.body}</p>
              </li>
            ))}
          </ul>
          {updates}
        </div>
      ) : null}
    </article>
  )
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <section className="space-y-1">
      <h2 className="text-lg">{title}</h2>
      <p className="text-pretty">{body}</p>
    </section>
  )
}
