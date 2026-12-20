import { ArrowRight } from "../components/icons.tsx"
import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { HERO_PHOTO, SPOTLIGHT_ID, catalogFor } from "../demo/catalog.ts"
import { useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { Logo } from "../components/brand/Logo.tsx"
import { StartupCard } from "../components/startup/StartupCard.tsx"
import { buttonVariants } from "../components/ui/button.tsx"
import { ThemeToggle } from "../components/ThemeToggle.tsx"
import { Marquee } from "../components/motion/Marquee.tsx"
import { PointerGlow } from "../components/motion/PointerGlow.tsx"
import { Reveal } from "../components/motion/Reveal.tsx"
import { ScrollProgress } from "../components/motion/ScrollProgress.tsx"
import { Tilt } from "../components/motion/Tilt.tsx"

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
    <div className="scene min-h-screen">
      <ScrollProgress />
      <header className="sticky top-0 z-30 px-3 pt-3">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-border px-4 py-2.5">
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
            <Link to="/start" className="hidden text-sm font-medium sm:inline">
              Sign in
            </Link>
            <Link to="/start" className={buttonVariants({ size: "sm" })}>
              Get started
            </Link>
          </div>
        </div>
      </header>
      {demo ? (
        <p role="note" className="mx-auto mt-3 max-w-6xl rounded-full border border-border bg-card px-4 py-2 text-center text-sm">
          {brand.demoBanner}
        </p>
      ) : null}
      <main>
        <PointerGlow className="relative overflow-hidden">
          <div className="floor-grid" />
          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
            <div className="page-enter space-y-6">
              <p className="inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs font-medium tracking-[0.18em] text-primary uppercase">
                {brand.alternate}
              </p>
              <h1 className="display-xl text-5xl text-balance sm:text-7xl">
                Great ideas deserve a chance to <span className="gradient-word">grow.</span>
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                Discover emerging startups, prove your progress, find collaborators and connect with people who can help your business grow.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/discover" className={`${buttonVariants()} btn-glow`}>
                  Explore startups
                </Link>
                <Link to="/start" className={buttonVariants({ variant: "outline" })}>
                  Publish your idea
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">{brand.tagline}</p>
            </div>
            <div className="deck hero-float">
              <div className="deck-back" aria-hidden="true" />
              <div className="deck-mid" aria-hidden="true" />
              <Tilt className="relative z-10 overflow-hidden rounded-[28px]">
                <img
                  src={HERO_PHOTO.src}
                  alt={HERO_PHOTO.alt}
                  width={1600}
                  height={900}
                  className="h-80 w-full rounded-[28px] object-cover sm:h-[30rem]"
                />
                <p className="deck-panel absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium">Published pitches only</p>
              </Tilt>
              <p className="deck-panel orbit-chip absolute -left-2 bottom-16 hidden rounded-2xl px-4 py-3 text-sm sm:block">
                Drafts stay private
              </p>
              <p className="deck-panel orbit-chip orbit-chip-delay absolute -right-1 bottom-8 hidden rounded-2xl px-4 py-3 text-sm sm:block">
                Talk after accept
              </p>
            </div>
          </div>
        </PointerGlow>

        <Marquee />

        <section className="mx-auto max-w-6xl scroll-mt-28 space-y-5 px-4 py-14">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-primary uppercase">Live feed</p>
              <h2 className="text-3xl sm:text-4xl">Featured startups</h2>
            </div>
            <Link to="/discover" className="inline-flex items-center gap-1 text-sm text-primary">
              See the feed <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {featured ? (
            <Reveal>
              <article className="lift-card bento overflow-hidden rounded-[28px] border border-border bg-card">
                {spotlight ? (
                  <img src={spotlight.photo} alt={spotlight.photoAlt} className="h-72 w-full object-cover lg:h-full" />
                ) : (
                  <div className="flex h-72 items-center justify-center bg-accent font-display text-6xl text-primary">{featured.name.slice(0, 1)}</div>
                )}
                <div className="flex flex-col justify-center space-y-4 p-6 sm:p-8">
                  <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Startup spotlight</p>
                  <h3 className="text-4xl">{featured.name}</h3>
                  <p className="text-lg text-muted-foreground">{featured.pitch}</p>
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
          ) : (
            <p className="rounded-[28px] border border-border bg-card p-6 text-muted-foreground">No published startup is on the feed yet.</p>
          )}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {feed.data?.items.slice(0, 3).map((startup) => (
              <Reveal key={startup.id}>
                <StartupCard startup={startup} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-6">
          <div className="mb-6">
            <p className="text-xs tracking-[0.18em] text-primary uppercase">The path</p>
            <h2 className="text-3xl sm:text-4xl">How a conversation starts</h2>
          </div>
          <div className="step-rail grid gap-4 md:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title}>
                <article className="lift-card relative space-y-3 rounded-[24px] border border-border bg-card p-5">
                  <p className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground">
                    0{index + 1}
                  </p>
                  <h3 className="text-2xl">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 lg:grid-cols-2">
          <Reveal>
            <article className="lift-card min-h-56 space-y-3 rounded-[28px] border border-border bg-[linear-gradient(160deg,#13203a,#10182a)] p-7">
              <p className="text-xs tracking-[0.18em] text-primary uppercase">Timeline</p>
              <h2 className="text-3xl">Proof of progress</h2>
              <p className="text-muted-foreground">A timeline of what the founder says happened. A sample review label is never treated as proof that a customer paid or a pilot succeeded.</p>
              <Link to="/progress" className="text-sm text-primary">
                Open a timeline
              </Link>
            </article>
          </Reveal>
          <Reveal>
            <article className="lift-card min-h-56 space-y-3 rounded-[28px] border border-border bg-[linear-gradient(160deg,#102433,#10182a)] p-7">
              <p className="text-xs tracking-[0.18em] text-primary uppercase">Shareable page</p>
              <h2 className="text-3xl">Startup passport</h2>
              <p className="text-muted-foreground">A shareable page with the problem, the solution, the stage, and what the startup needs now. Contact emails stay off the public page.</p>
              <Link to="/passport" className="text-sm text-primary">
                Open a passport
              </Link>
            </article>
          </Reveal>
        </section>

        <section className="mx-auto max-w-6xl space-y-3 px-4 pb-14">
          <h2 className="text-3xl">Questions</h2>
          {questions.map((item) => (
            <details key={item.q} className="lift-card rounded-[22px] border border-border bg-card px-5 py-4">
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
