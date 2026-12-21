import { ArrowRight } from "../components/icons.tsx"
import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { SPOTLIGHT_ID, catalogFor } from "../demo/catalog.ts"
import { useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { Logo } from "../components/brand/Logo.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { buttonVariants } from "../components/ui/button.tsx"
import { ThemeToggle } from "../components/ThemeToggle.tsx"
import { Reveal } from "../components/motion/Reveal.tsx"
import { ScrollProgress } from "../components/motion/ScrollProgress.tsx"
import { Tilt } from "../components/motion/Tilt.tsx"

const heroQuote = "A conversation opens only after the founder accepts."

const nav = [
  { to: "/discover", label: "Discover" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/founders", label: "For Founders" },
  { to: "/investors", label: "For Investors" },
  { to: "/how-it-works", label: "How It Works" },
]

const steps = [
  { title: "Discover", body: "Read a published pitch. Drafts stay hidden, including from a direct link." },
  { title: "Publish", body: "A founder saves a draft, previews it, and publishes when the words are ready. An idea is enough." },
  { title: "Ask", body: "Someone else sends a purpose and a short note. A second pending request to the same startup is refused." },
  { title: "Talk", body: "A private thread opens only after the founder accepts. A third person cannot read it." },
]

export function LandingPage() {
  usePageTitle("Home")
  const { store } = useStore()
  const demo = store.backend === "demo"
  const feed = useStoreQuery("landing-feed", (current) => current.searchStartups({ pageSize: 6 }))
  const featured = (demo ? feed.data?.items.find((item) => item.id === SPOTLIGHT_ID) : undefined) ?? feed.data?.items[0]
  const spotlight = featured ? catalogFor(featured.id) : null
  const questions = [
    { q: "Does Genevin take investment or a commission?", a: brand.noMoney },
    {
      q: "Are these startups real?",
      a: demo
        ? brand.demoBanner + " Nothing here is a live company filing."
        : "A published startup is what its founder wrote. Genevin does not verify the claim.",
    },
    { q: "When can two people message?", a: "Only after the recipient accepts an introduction or a proposal. Accepting does not share a pitch deck." },
    {
      q: "What does a reviewed milestone mean?",
      a: demo
        ? "In this demo, “Demonstration review” is a sample label. It is not an audit, and it does not prove a business claim."
        : "A milestone is self-reported by the founder. It is not an audit, and it does not prove a business claim.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />
      <header className="border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/" aria-label={brand.name}>
            <Logo />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex">
            {nav.map((item) => (
              <Link key={item.to} to={item.to} className="hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/start" className="text-sm font-medium">
              Sign in
            </Link>
            <Link to="/start" className={buttonVariants({ size: "sm" })}>
              Get started
            </Link>
          </div>
        </div>
      </header>
      {demo ? (
        <p role="note" className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
          {brand.demoBanner}
        </p>
      ) : null}
      <main>
        <section className="relative overflow-x-clip">
          <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-accent blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-start gap-8 px-4 py-10 lg:grid-cols-2 lg:gap-12 lg:py-12">
            <div className="page-enter space-y-5">
              <p className="text-sm font-medium text-primary">{brand.alternate}</p>
              <h1 className="text-4xl text-balance sm:text-5xl">Great ideas deserve a chance to grow.</h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                Discover emerging startups, prove your progress, find collaborators and connect with people who can help your business grow.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/discover" className={buttonVariants()}>
                  Explore startups
                </Link>
                <Link to="/start" className={buttonVariants({ variant: "outline" })}>
                  Publish your idea
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">{brand.tagline}</p>
            </div>
            <div className="space-y-4 lg:pt-6">
              <div className="quote-stage hero-float">
                <div className="quote-plate" aria-hidden="true" />
                <Tilt className="quote-tilt" strength={1.8}>
                  <figure className="quote-card">
                    <blockquote>
                      <p className="quote-line">
                        {heroQuote.split(" ").map((word, index, words) => (
                          <span key={`${word}-${index}`}>
                            <span className="quote-word" style={{ animationDelay: `${index * 90}ms` }}>
                              {word}
                            </span>
                            {index < words.length - 1 ? " " : null}
                          </span>
                        ))}
                      </p>
                    </blockquote>
                  </figure>
                </Tilt>
              </div>
              <ul className="grid gap-2 sm:grid-cols-3">
                <li className="flex items-center rounded-2xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground">Drafts stay hidden.</li>
                <li className="flex items-center rounded-2xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground">The thread stays private.</li>
                <li className="flex items-center rounded-2xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground">Genevin takes no payment.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-4 px-4 pb-24">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl">Featured startups</h2>
            <Link to="/discover" className="inline-flex items-center gap-1 text-sm text-primary">
              See the feed <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {featured ? (
            <Reveal>
            <article className="grid overflow-hidden rounded-[20px] border border-border bg-card shadow-sm lg:grid-cols-[1.4fr_1fr]">
              {spotlight ? (
                <img src={spotlight.photo} alt={spotlight.photoAlt} className="h-64 w-full object-cover lg:h-full" />
              ) : (
                <div className="flex h-64 items-center justify-center bg-accent font-display text-5xl text-primary lg:h-full">{featured.name.slice(0, 1)}</div>
              )}
              <div className="space-y-3 p-6">
                <p className="text-xs font-medium tracking-wide text-primary">STARTUP SPOTLIGHT</p>
                <h3 className="text-3xl">{featured.name}</h3>
                <p className="text-muted-foreground">{featured.pitch}</p>
                <p className="text-sm">
                  {featured.sector} · {featured.city} · {featured.stage}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to={`/startups/${featured.id}`} className={buttonVariants()}>
                    View startup
                  </Link>
                  <Link to="/saved" className={buttonVariants({ variant: "outline" })}>
                    Saved startups
                  </Link>
                </div>
              </div>
            </article>
            </Reveal>
          ) : null}
          {feed.status === "loading" ? <div className="min-h-40" aria-hidden="true" /> : null}
          {feed.status === "ready" && (feed.data?.items.length ?? 0) === 0 ? (
            <Reveal>
              <div className="flex flex-col gap-4 rounded-[20px] border border-border bg-card px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg">No startup is published yet.</p>
                  <p className="mt-1 text-sm text-muted-foreground">Published pitches will show here.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/start" className={buttonVariants()}>
                    Publish your idea
                  </Link>
                  <Link to="/discover" className={buttonVariants({ variant: "outline" })}>
                    Open the feed
                  </Link>
                </div>
              </div>
            </Reveal>
          ) : null}
          {(feed.data?.items.length ?? 0) > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {feed.data?.items.slice(0, 3).map((startup) => (
                <Reveal key={startup.id}>
                  <StartupCard startup={startup} />
                </Reveal>
              ))}
            </div>
          ) : null}
        </section>

        <section className="bg-card py-12">
          <div className="mx-auto max-w-6xl space-y-6 px-4">
            <h2 className="text-2xl">From a pitch to a conversation</h2>
            <div className="grid gap-6 md:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 70} className="h-full">
                <article className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-background p-5 shadow-sm">
                  <p className="font-display text-2xl text-primary">0{index + 1}</p>
                  <h3 className="text-xl">{step.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{step.body}</p>
                </article>
              </Reveal>
            ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-2">
          <Reveal>
          <article className="space-y-3 rounded-[20px] border border-border bg-card p-6">
            <h2 className="text-2xl">Proof of progress</h2>
            <p className="text-muted-foreground">A timeline of what the founder says happened. A sample review label is never treated as proof that a customer paid or a pilot succeeded.</p>
            <Link to="/progress" className="text-sm text-primary">
              Open a timeline
            </Link>
          </article>
          </Reveal>
          <Reveal>
          <article className="space-y-3 rounded-[20px] border border-border bg-card p-6">
            <h2 className="text-2xl">Startup passport</h2>
            <p className="text-muted-foreground">A shareable page with the problem, the solution, the stage, and what the startup needs now. Contact emails stay off the public page.</p>
            <Link to="/passport" className="text-sm text-primary">
              Open a passport
            </Link>
          </article>
          </Reveal>
        </section>

        <section className="mx-auto max-w-6xl space-y-3 px-4 pb-12">
          <h2 className="text-2xl">Questions</h2>
          {questions.map((item) => (
            <details key={item.q} className="rounded-2xl border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer font-medium">{item.q}</summary>
              <p className="pt-2 text-sm text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="border-t border-border px-4 py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <Logo />
          <p>{brand.noMoney}</p>
        </div>
      </footer>
    </div>
  )
}
