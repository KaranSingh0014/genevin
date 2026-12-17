import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { SPOTLIGHT_ID } from "../demo/catalog.ts"
import { DEMO_IDS } from "../data/seed.ts"
import { useActor } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useSaved } from "../hooks/useSaved.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { EmptyMessage, QueryGate } from "../components/StateMessage.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { buttonVariants } from "../components/ui/button.tsx"

export function HowItWorksPage() {
  usePageTitle("How it works")
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-3xl">How {brand.name} works</h1>
      <p>A founder publishes a short pitch. Another person asks for an introduction. The two of them can write to each other only after that request is accepted.</p>
      <p>A business can post a problem or a pilot. A founder answers with one published startup. Only those two can read the proposal.</p>
      <p>{brand.noMoney}</p>
      <p>The people in this copy are fictional. Switching person is a demo control, not Google sign-in.</p>
      <Link to="/discover" className={buttonVariants()}>
        Explore startups
      </Link>
    </article>
  )
}

export function FoundersPage() {
  usePageTitle("For founders")
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-3xl">For founders</h1>
      <p>Start with the problem and who it is for. A finished product and a registered company are not required.</p>
      <p>Save a draft, preview it, then publish. While it is a draft, other people cannot open it. After you publish, you can add a dated progress note. That note is labelled self-reported.</p>
      <p>Ananya Shah's AgroSense draft is the example. It stays off the public feed until she publishes it.</p>
      <Link to="/my/startups/new" className={buttonVariants()}>
        Publish your idea
      </Link>
    </article>
  )
}

export function PassportIndexPage() {
  usePageTitle("Startup passport")
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-3xl">Startup passport</h1>
      <p>The passport is the public page a founder can share: name, place, stage, problem, solution, and what they need. Email addresses are not on it.</p>
      <Link to={`/startups/${SPOTLIGHT_ID}?tab=passport`} className={buttonVariants()}>
        Open the Axion Robotics passport
      </Link>
      <Link to="/my/startups" className="block text-sm text-primary">
        Open one of your own startups
      </Link>
    </article>
  )
}

export function ProgressIndexPage() {
  usePageTitle("Proof of progress")
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-3xl">Proof of progress</h1>
      <p>Each startup has a timeline. Entries the founder wrote are marked self-reported. A “demonstration review” on a sample startup is a label in this demo, not an outside audit.</p>
      <p>A milestone does not prove that money moved or that a pilot succeeded.</p>
      <Link to={`/startups/${SPOTLIGHT_ID}?tab=progress`} className={buttonVariants()}>
        See a timeline
      </Link>
    </article>
  )
}

export function SavedPage() {
  usePageTitle("Saved startups")
  const saved = useSaved()
  const result = useStoreQuery("saved-feed", (store) => store.searchStartups({ pageSize: 24 }))
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Saved startups</h1>
      <p className="text-muted-foreground">Saved in this browser only, for the person you are acting as. A draft cannot be saved from the public feed because it is not listed.</p>
      <QueryGate {...result}>
        {(page) => {
          const items = page.items.filter((startup) => saved.has(startup.id))
          return items.length === 0 ? (
            <EmptyMessage title="Nothing saved yet">
              Use the bookmark on a startup card. It does not open the profile.
            </EmptyMessage>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((startup) => (
                <StartupCard key={startup.id} startup={startup} />
              ))}
            </div>
          )
        }}
      </QueryGate>
    </div>
  )
}

export function InvestorPage() {
  usePageTitle("Investors")
  const actor = useActor()
  const investor = actor?.roles.includes("investor") ?? false
  const feed = useStoreQuery("investor-feed", (store) =>
    store.searchStartups({ sector: "Agriculture", pageSize: 12 }),
  )
  const notesKey = `genevin.demo.notes.${actor?.id ?? "none"}`
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl">Investor reading desk</h1>
        <p className="max-w-2xl text-muted-foreground">
          This page compares published startups. It does not score them, verify them, or offer an investment. Saying you are an investor in the demo does not make the account verified.
        </p>
      </div>
      {!investor ? (
        <p className="rounded-2xl border border-border bg-card p-4 text-sm">
          Choose Rohan Mehta on the sign-in screen to use this desk. You can still read every published startup from Discover.
        </p>
      ) : (
        <p className="rounded-2xl border border-border bg-accent p-4 text-sm text-accent-foreground">
          Rohan's sample preference is farm and climate hardware. The list below is published agriculture startups. It is not a recommendation.
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <QueryGate {...feed}>
          {(page) =>
            page.items.length === 0 ? (
              <EmptyMessage title="No agriculture startups are published">
                AgroSense appears here only after Ananya publishes it. SkyPlot in Nashik is already public.
              </EmptyMessage>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {page.items.map((startup) => (
                  <StartupCard key={startup.id} startup={startup} />
                ))}
              </div>
            )
          }
        </QueryGate>
        <aside className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-lg">Private note</h2>
          <p className="text-sm text-muted-foreground">Stored in this browser for the current demo person. Other people cannot read it.</p>
          <textarea
            className="min-h-32 w-full rounded-[14px] border border-border bg-background p-3 text-sm"
            defaultValue={window.localStorage.getItem(notesKey) ?? ""}
            aria-label="Private note"
            onBlur={(event) => window.localStorage.setItem(notesKey, event.target.value)}
            placeholder="A note for yourself. Not a rating."
          />
          <Link to={`/startups/${DEMO_IDS.loom}`} className="text-sm text-primary">
            Open SkyPlot
          </Link>
        </aside>
      </div>
    </div>
  )
}
