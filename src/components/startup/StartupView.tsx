import { brand } from "../../config/brand.ts"
import type { PublicStartup } from "../../data/types.ts"
import { formatDate } from "../../lib/format.ts"
import { Badge } from "../ui/badge.tsx"

export function StartupView({ startup }: { startup: PublicStartup }) {
  return (
    <article className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{brand.selfReported}</p>
          <h1 className="text-4xl text-balance">{startup.name}</h1>
          <p className="text-xl">{startup.pitch}</p>
        </div>
        <Badge>{startup.stage}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        {startup.founder.displayName}
        {startup.founder.headline ? ` · ${startup.founder.headline}` : ""} · {startup.city} · {startup.sector}
      </p>
      <section className="space-y-2">
        <h2 className="text-2xl">Problem</h2>
        <p className="text-pretty">{startup.problem}</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-2xl">Solution</h2>
        <p className="text-pretty">{startup.solution}</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-2xl">What they need</h2>
        <ul className="flex flex-wrap gap-2">
          {startup.needs.map((need) => (
            <li key={need}>
              <Badge>{need}</Badge>
            </li>
          ))}
        </ul>
      </section>
      {startup.demoUrl ? (
        <p>
          <a className="break-all text-primary underline" href={startup.demoUrl} rel="noreferrer" target="_blank">
            {startup.demoUrl}
          </a>
        </p>
      ) : null}
      <section className="space-y-3">
        <h2 className="text-2xl">Progress</h2>
        <p className="text-sm text-muted-foreground">{brand.selfReported}. A note here is not a review, a pilot, or funding.</p>
        {startup.updates.length === 0 ? (
          <p className="text-muted-foreground">No progress update yet.</p>
        ) : (
          <ol className="space-y-4 border-l border-border pl-4">
            {startup.updates.map((update) => (
              <li key={update.id}>
                <time dateTime={update.date} className="text-sm text-muted-foreground">
                  {formatDate(update.date)}
                </time>
                <h3 className="text-xl">{update.title}</h3>
                {update.body ? <p>{update.body}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  )
}
