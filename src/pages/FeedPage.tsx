import { Link } from "react-router-dom"
import { SECTORS } from "../config/vocab.ts"
import { catalogFor } from "../demo/catalog.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useFollow } from "../hooks/useFollow.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { Button } from "../components/ui/button.tsx"
import { Badge } from "../components/ui/badge.tsx"
import { Reveal } from "../components/motion/Reveal.tsx"
import { Tilt } from "../components/motion/Tilt.tsx"
import { formatDate } from "../lib/format.ts"

export function FeedPage() {
  usePageTitle("Startup feed")
  const follow = useFollow()
  const result = useStoreQuery("social-feed", (store) => store.searchStartups({ pageSize: 24 }))

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-primary uppercase">Startup feed</p>
        <h1 className="text-4xl sm:text-5xl">Published work, in one stream</h1>
        <p className="max-w-2xl text-muted-foreground">
          Each card is a published startup. Follows stay in this browser. They are not a public score, and a draft never appears here.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {SECTORS.map((sector) => (
          <Button
            key={sector}
            size="sm"
            variant={follow.followsSector(sector) ? "default" : "outline"}
            aria-pressed={follow.followsSector(sector)}
            onClick={() => follow.toggleSector(sector)}
          >
            {sector}
          </Button>
        ))}
      </div>
      <QueryGate {...result}>
        {(page) => {
          const items = page.items.filter((startup) => {
            if (follow.sectors.length === 0 && follow.startups.length === 0) return true
            return follow.followsSector(startup.sector) || follow.followsStartup(startup.id)
          })
          if (items.length === 0) {
            return (
              <EmptyMessage title="Nothing in this follow list">
                Follow an industry or open Discover and follow a startup. Drafts stay hidden.
              </EmptyMessage>
            )
          }
          return (
            <div className="mx-auto grid max-w-2xl gap-5">
              {items.map((startup) => {
                const catalog = catalogFor(startup.id)
                const following = follow.followsStartup(startup.id)
                return (
                  <Reveal key={startup.id}>
                    <Tilt className="overflow-hidden rounded-[28px]">
                      <article className="lift-card overflow-hidden rounded-[28px] border border-border bg-card">
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                          <div>
                            <Link to={`/startups/${startup.id}`} className="font-display text-lg font-semibold">
                              {startup.name}
                            </Link>
                            <p className="text-sm text-muted-foreground">
                              {startup.sector} · {startup.city}
                            </p>
                          </div>
                          <Button size="sm" variant={following ? "default" : "outline"} aria-pressed={following} onClick={() => follow.toggleStartup(startup.id)}>
                            {following ? "Following" : "Follow"}
                          </Button>
                        </div>
                        <Link to={`/startups/${startup.id}`}>
                          {catalog ? (
                            <img src={catalog.photo} alt={catalog.photoAlt} className="photo-zoom h-72 w-full object-cover" />
                          ) : (
                            <div className="flex h-56 items-center justify-center bg-accent font-display text-5xl text-primary">{startup.name.slice(0, 1)}</div>
                          )}
                        </Link>
                        <div className="space-y-3 p-4">
                          <div className="flex flex-wrap gap-2">
                            <Badge>{startup.stage}</Badge>
                            {startup.needs[0] ? <Badge>Looking for {startup.needs[0]}</Badge> : null}
                          </div>
                          <p>{startup.pitch}</p>
                          {startup.latestMilestone ? (
                            <p className="text-sm text-muted-foreground">
                              Update · <time dateTime={startup.latestMilestone.date}>{formatDate(startup.latestMilestone.date)}</time> · {startup.latestMilestone.title}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground">No progress update yet.</p>
                          )}
                          {startup.demoUrl ? (
                            <a className="text-sm text-primary" href={startup.demoUrl} rel="noreferrer" target="_blank">
                              Open the founder&apos;s demo link
                            </a>
                          ) : (
                            <p className="text-sm text-muted-foreground">No demo link on this pitch.</p>
                          )}
                          <Link to={`/startups/${startup.id}`} className="inline-block text-sm text-primary">
                            Open the pitch room
                          </Link>
                        </div>
                      </article>
                    </Tilt>
                  </Reveal>
                )
              })}
            </div>
          )
        }}
      </QueryGate>
    </div>
  )
}
