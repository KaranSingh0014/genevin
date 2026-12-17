import { Link } from "react-router-dom"
import { brand } from "../../config/brand.ts"
import { formatDate } from "../../lib/format.ts"
import type { PublicStartupCard } from "../../data/types.ts"
import { Badge } from "../ui/badge.tsx"

export function StartupCard({ startup }: { startup: PublicStartupCard }) {
  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-2xl">
          <Link to={`/startups/${startup.id}`} className="underline decoration-border underline-offset-4">
            {startup.name}
          </Link>
        </h2>
        <Badge>{startup.stage}</Badge>
      </div>
      <p className="text-lg">{startup.pitch}</p>
      <p>
        <span className="font-medium">Problem. </span>
        <span className="text-pretty">{startup.problem}</span>
      </p>
      <p>
        <span className="font-medium">Solution. </span>
        <span className="text-pretty">{startup.solution}</span>
      </p>
      {startup.latestMilestone ? (
        <p>
          <span className="text-muted-foreground">Latest milestone. </span>
          <time dateTime={startup.latestMilestone.date}>{formatDate(startup.latestMilestone.date)}</time>
          {" — "}
          {startup.latestMilestone.title} <span className="text-muted-foreground">({brand.selfReported})</span>
        </p>
      ) : (
        <p className="text-muted-foreground">No progress update yet.</p>
      )}
      <p className="text-sm text-muted-foreground">
        {startup.city} · {startup.sector} · {startup.founder.displayName}
      </p>
      <ul className="flex flex-wrap gap-2">
        {startup.needs.map((need) => (
          <li key={need}>
            <Badge>{need}</Badge>
          </li>
        ))}
      </ul>
    </article>
  )
}
