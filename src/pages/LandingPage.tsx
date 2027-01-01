import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { catalogFor } from "../demo/catalog.ts"
import { useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { useStoreQuery } from "../hooks/useStoreQuery.ts"
import { ThemeToggle } from "../components/ThemeToggle.tsx"

const nav = [
  { to: "/discover", label: "Discover" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/founders", label: "For Founders" },
  { to: "/investors", label: "For Investors" },
  { to: "/how-it-works", label: "How It Works" },
]

const looks = [
  {
    name: "Discover",
    meta: "Read a published pitch. Drafts stay hidden, including from a direct link.",
    photo: "/media/how-discover.webp",
    tag: "Open the feed",
  },
  {
    name: "Publish",
    meta: "A founder saves a draft, previews it, and publishes when the words are ready.",
    photo: "/media/how-publish.webp",
    tag: "An idea is enough",
  },
  {
    name: "Ask",
    meta: "Someone else sends a purpose and a short note. A second pending request is refused.",
    photo: "/media/how-ask.webp",
    tag: "Wait for accept",
  },
  {
    name: "Talk",
    meta: "A private thread opens only after the founder accepts. A third person cannot read it.",
    photo: "/media/how-talk.webp",
    tag: "Private thread",
  },
]

const scenes = [
  { step: "01", name: "Publish", title: "A short pitch", line: "The draft stays hidden until the founder publishes.", meter: "38%" },
  { step: "02", name: "Ask", title: "A request arrives", line: "A purpose and a short note. A second request is refused.", meter: "67%" },
  { step: "03", name: "Talk", title: "The thread opens", line: "Only after accept. A third person cannot read it.", meter: "100%" },
]

function HeroStage() {
  const reduce = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, [])
  const [scene, setScene] = useState(0)

  useEffect(() => {
    if (reduce) return
    const timer = window.setInterval(() => setScene((current) => (current + 1) % scenes.length), 2800)
    return () => window.clearInterval(timer)
  }, [reduce])

  const current = scenes[scene]

  return (
    <div className="gv-stage" aria-hidden="true">
      <div className="gv-ui">
        <div className="gv-ui-top">
          <span>Genevin</span>
          <i />
        </div>
        <div className="gv-ui-steps">
          {scenes.map((item, index) => (
            <b key={item.step} className={index === scene ? "on" : ""}>
              {item.step} {item.name}
            </b>
          ))}
        </div>
        <div className="gv-ui-card" key={current.step}>
          <p>{current.name}</p>
          <strong>{current.title}</strong>
          <span>{current.line}</span>
          <em>
            <i style={{ width: current.meter }} />
          </em>
        </div>
        <div className="gv-ui-list">
          <span />
          <span />
          <span />
        </div>
        <div className="gv-ui-scan" />
      </div>
    </div>
  )
}

function Star() {
  return (
    <svg className="gv-star" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
    </svg>
  )
}

export function LandingPage() {
  usePageTitle("Home")
  const { store } = useStore()
  const demo = store.backend === "demo"
  const feed = useStoreQuery("landing-feed", (current) => current.searchStartups({ pageSize: 6 }))
  const items = feed.data?.items ?? []
  const [look, setLook] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [intro, setIntro] = useState(true)
  const dropRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLElement>(null)
  const reduce = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, [])

  const questions = [
    { q: "Does Genevin take investment or a commission?", a: brand.noMoney },
    {
      q: "Are these startups real?",
      a: demo ? brand.demoBanner + " Nothing here is a live company filing." : "A published startup is what its founder wrote. Genevin does not verify the claim.",
    },
    { q: "When can two people message?", a: "Only after the recipient accepts an introduction or a proposal. Accepting does not share a pitch deck." },
  ]

  useEffect(() => {
    const done = () => setIntro(false)
    const timer = window.setTimeout(done, reduce ? 0 : 1400)
    return () => window.clearTimeout(timer)
  }, [reduce])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      const drop = dropRef.current
      const track = trackRef.current
      const fill = fillRef.current
      if (!drop || !track || !fill) return
      const stacked = window.innerWidth < 900
      if (stacked) {
        const max = track.scrollWidth - track.clientWidth
        const p = max > 0 ? track.scrollLeft / max : 0
        fill.style.transform = `scaleX(${0.375 + 0.625 * p})`
        return
      }
      const max = Math.max(0, track.scrollWidth - (window.innerWidth - 88))
      drop.style.height = `${window.innerHeight + max}px`
      const p = max ? Math.min(1, Math.max(0, (window.scrollY - drop.offsetTop) / max)) : 0
      track.style.transform = `translate3d(${-p * max}px,0,0)`
      fill.style.transform = `scaleX(${0.375 + 0.625 * p})`
      const hero = document.querySelector(".gv-hero h1") as HTMLElement | null
      const ln1 = document.querySelector(".gv-hero .ln1") as HTMLElement | null
      const ln2 = document.querySelector(".gv-hero .ln2") as HTMLElement | null
      const photo = document.querySelector(".gv-stage") as HTMLElement | null
      if (!reduce && !intro && hero && ln1 && ln2) {
        const pHero = Math.min(1, Math.max(0, window.scrollY / window.innerHeight))
        hero.style.transform = `translate3d(0, ${-0.4 * pHero * window.innerHeight}px, 0)`
        ln1.style.transform = `translate3d(${-pHero * 0.14 * window.innerWidth}px, 0, 0)`
        ln2.style.transform = `translate3d(${pHero * 0.14 * window.innerWidth}px, 0, 0)`
        if (photo && window.innerWidth >= 900) photo.style.transform = `translate3d(-42%, ${pHero * 36}px, 0)`
      }
      const campaign = document.getElementById("campaign")
      const c1 = document.querySelector(".gv-camp-copy .c1") as HTMLElement | null
      const c2 = document.querySelector(".gv-camp-copy .c2") as HTMLElement | null
      if (!reduce && campaign && c1 && c2) {
        const q = Math.min(1, Math.max(0, (window.innerHeight - campaign.getBoundingClientRect().top) / (window.innerHeight * 0.85)))
        const eased = 1 - (1 - q) ** 3
        const shift = (1 - eased) * 0.18 * window.innerWidth
        c1.style.transform = `translate3d(${-shift}px, 0, 0)`
        c2.style.transform = `translate3d(${shift}px, 0, 0)`
        c1.style.opacity = String(0.15 + 0.85 * eased)
        c2.style.opacity = String(0.15 + 0.85 * eased)
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    trackRef.current?.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [reduce, intro, items.length])

  const current = looks[look]
  const slots = looks.map((_, index) => {
    const rel = (index - look + looks.length) % looks.length
    if (rel === 0) return { x: 0, s: 1, o: 1, z: 3 }
    if (rel === 1) return { x: 220, s: 0.8, o: 0.6, z: 2 }
    if (rel === looks.length - 1) return { x: -220, s: 0.8, o: 0.6, z: 2 }
    return { x: 0, s: 0.6, o: 0, z: 1 }
  })

  return (
    <div className={`gv-home${intro ? " gv-intro" : ""}`}>
      {intro && !reduce ? (
        <div className="gv-intro-overlay" aria-hidden="true">
          <div className="gv-intro-half top">
            <Star />
          </div>
          <div className="gv-intro-half bot">
            <Star />
          </div>
        </div>
      ) : null}
      <header className={`gv-nav${scrolled ? " is-scrolled" : ""}`}>
        <a className="gv-logo" href="#hero">
          {brand.name}
        </a>
        <nav className="gv-links" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="gv-nav-right">
          <ThemeToggle />
          {demo ? null : (
            <Link to="/sign-in" className="gv-signin">
              Sign in
            </Link>
          )}
          <Link to="/start" className="gv-btn light">
            <span className="lbl">Get started</span>
          </Link>
        </div>
      </header>

      {demo ? (
        <p role="note" style={{ margin: "70px 0 0", padding: "8px 16px", textAlign: "center", background: "#4f7fae", color: "#eceae7" }}>
          {brand.demoBanner}
        </p>
      ) : null}

      <main>
        <section className="gv-hero" id="hero">
          <div className="gv-hero-ui">
            <div className="gv-label">
              <Star />
              <span>{brand.alternate}</span>
            </div>
            <Link to="/discover" className="gv-btn">
              <span className="lbl">Explore startups</span>
              <span className="arr">→</span>
            </Link>
            <Link to="/start" className="gv-btn outline">
              <span className="fill" />
              <span className="lbl">Publish your idea</span>
              <span className="arr">→</span>
            </Link>
          </div>
          <HeroStage />
          <h1>
            <span className="ln ln1"><span className="sc">Ideas become</span></span>
            <span className="ln ln2 it"><span className="sc">Ventures.</span></span>
          </h1>
        </section>

        <section className="gv-runway" id="runway">
          <h2 className="bk">How it works</h2>
          <div className="gv-ring">
            {looks.map((item, index) => (
              <figure
                key={item.name}
                className="gv-card-model"
                style={{
                  transform: `translate3d(${slots[index].x}px,0,0) scale(${slots[index].s})`,
                  opacity: slots[index].o,
                  zIndex: slots[index].z,
                }}
              >
                <span className="shot" style={{ backgroundImage: `url(${item.photo})`, animationDelay: `${index * 0.7}s` }} />
                <span className="sheen" style={{ animationDelay: `${index * 0.45}s` }} />
                <figcaption>
                  <strong>{item.name}</strong>
                  <span>{item.tag}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="gv-controls">
            <button className="gv-circ" type="button" aria-label="Previous step" onClick={() => setLook((look + looks.length - 1) % looks.length)}>
              ←
            </button>
            <div className="gv-pager">
              {looks.map((item, index) => (
                <button key={item.name} type="button" className={index === look ? "on" : ""} onClick={() => setLook(index)}>
                  {index + 1}
                </button>
              ))}
            </div>
            <button className="gv-circ" type="button" aria-label="Next step" onClick={() => setLook((look + 1) % looks.length)}>
              →
            </button>
          </div>
          <div className="gv-panel">
            <p className="gv-label">
              <span className="gv-sq" />
              Look {look + 1} / Genevin
            </p>
            <h3>{current.name}</h3>
            <p style={{ color: "#565957" }}>{current.meta}</p>
          </div>
        </section>

        <section className="gv-drop" id="drop" ref={dropRef}>
          <div className="gv-drop-pin">
            <div className="gv-drop-hd">
              <h2 className="bk">Featured</h2>
              <Link to="/discover">See the feed →</Link>
            </div>
            <div className="gv-track" ref={trackRef}>
              {items.map((startup, index) => {
                const photo = catalogFor(startup.id)?.photo
                return (
                  <Link key={startup.id} to={`/startups/${startup.id}`} className="gv-drop-card">
                    <div className="ph">
                      {photo ? (
                        <>
                          <span className="shot" style={{ backgroundImage: `url(${photo})`, animationDelay: `${index * 0.55}s` }} />
                          <span className="sheen" style={{ animationDelay: `${index * 0.4}s` }} />
                        </>
                      ) : (
                        <span className="mark">{startup.name.slice(0, 1)}</span>
                      )}
                    </div>
                    <div className="meta">
                      <div className="cl">
                        <span className="gv-sq" />
                        {index + 1} / {startup.sector}
                      </div>
                      <h3>{startup.name}</h3>
                      <p>{startup.pitch}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
            {items.length > 0 ? (
              <div className="gv-prog">
                <i ref={fillRef} style={{ transform: "scaleX(0.375)" }} />
              </div>
            ) : (
              <i ref={fillRef} hidden />
            )}
            {feed.status === "loading" ? <p style={{ padding: "24px 48px 0" }}>Loading published pitches…</p> : null}
            {feed.status === "ready" && items.length === 0 ? (
              <p style={{ padding: "24px 48px 0" }}>No startup is published yet. Published pitches will show here.</p>
            ) : null}
            {feed.status === "error" ? <p style={{ padding: "24px 48px 0" }}>Published pitches could not be loaded.</p> : null}
          </div>
        </section>

        <section className="gv-campaign" id="campaign">
          <div className="gv-poster">
            <img src="/media/skyplot-drone.webp" alt="A small white mapping drone on a warm grey surface." />
            <div className="wm bk">{brand.name}</div>
          </div>
          <div className="gv-camp-copy">
            <p className="gv-label">
              <span className="gv-sq" />
              {brand.tagline}
            </p>
            <h2>
              <span className="c1">A conversation</span>
              <span className="c2">After accept.</span>
            </h2>
            <p style={{ maxWidth: 420, color: "#c2bdb7" }}>A private thread opens only after the founder accepts. Genevin takes no payment.</p>
            <Link to="/start" className="gv-btn light" style={{ marginTop: 28 }}>
              <span className="lbl">Publish your idea</span>
              <span className="arr">→</span>
            </Link>
          </div>
        </section>

        <section className="gv-faq">
          <h2 className="bk">Questions</h2>
          {questions.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="gv-foot">{brand.noMoney}</footer>
    </div>
  )
}
