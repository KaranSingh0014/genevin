import { Bookmark } from "../icons.tsx"
import { Link } from "react-router-dom"
import { brand } from "../../config/brand.ts"
import { catalogFor } from "../../demo/catalog.ts"
import { formatDate } from "../../lib/format.ts"
import type { PublicStartupCard } from "../../data/types.ts"
import { useSaved } from "../../hooks/useSaved.ts"
import { cn } from "../../lib/utils.ts"
import { Badge } from "../ui/badge.tsx"
import { Tilt } from "../motion/Tilt.tsx"

export function StartupCard({ startup, blind = false, layout = "grid" }: { startup: PublicStartupCard; blind?: boolean; layout?: "grid" | "list" }) {
  const saved = useSaved()
  const catalog = catalogFor(startup.id)
  const marked = saved.has(startup.id)
  const title = blind ? "Untitled pitch" : startup.name

  const card = (
    <article
      className={cn(
        "group relative flex overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md",
        layout === "list" ? "flex-col sm:flex-row" : "flex-col",
      )}
    >
      <Link
        to={`/startups/${startup.id}`}
        className={cn("relative block bg-secondary", layout === "list" ? "sm:w-60 sm:shrink-0" : "")}
      >
        {catalog ? (
          <img
            src={catalog.photo}
            alt={catalog.photoAlt}
            loading="lazy"
            decoding="async"
            className={cn("photo-zoom w-full object-cover", layout === "list" ? "h-44 sm:h-full" : "h-44")}
          />
        ) : (
          <div className="flex h-44 items-center justify-center font-display text-3xl text-primary">{startup.name.slice(0, 1)}</div>
        )}
        <span className="sr-only">Open {title}</span>
      </Link>
      <button
        type="button"
        aria-pressed={marked}
        aria-label={marked ? `Remove ${title} from saved` : `Save ${title}`}
        className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-card/95 text-foreground shadow-sm"
        onClick={() => saved.toggle(startup.id)}
      >
        <Bookmark className="h-4 w-4" fill={marked ? "currentColor" : "none"} />
      </button>
      <Link to={`/startups/${startup.id}`} className="flex flex-1 flex-col gap-2 p-4">
        <span className="sr-only">Open {title}</span>
        <div className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent font-display text-sm text-accent-foreground">
              {(blind ? "P" : startup.name).slice(0, 1)}
            </span>
            <span className="font-display text-lg font-semibold">{title}</span>
          </span>
          <Badge>{startup.stage}</Badge>
        </div>
        {blind ? (
          <p className="text-sm text-muted-foreground">Names and cities are hidden in this reading.</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {startup.sector} · {startup.city}
          </p>
        )}
        <p className="text-pretty text-sm">{blind ? startup.problem : startup.pitch}</p>
        <p className="text-sm text-muted-foreground">Looking for {startup.needs[0] ?? "a next conversation"}.</p>
        {startup.latestMilestone ? (
          <p className="text-sm">
            <time dateTime={startup.latestMilestone.date}>{formatDate(startup.latestMilestone.date)}</time>
            {" · "}
            {startup.latestMilestone.title} <span className="text-muted-foreground">({brand.selfReported})</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">No progress update yet.</p>
        )}
      </Link>
    </article>
  )

  if (layout === "list") return card
  return <Tilt>{card}</Tilt>
}
