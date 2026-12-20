import { Link } from "react-router-dom"
import { brand } from "../config/brand.ts"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { buttonVariants } from "../components/ui/button.tsx"

const steps = [
  { title: "Publish", body: "A founder puts a short pitch on Genevin. A draft cannot be presented from a public link." },
  { title: "Read", body: "Anyone can read the published pitch room: problem, solution, stage, and progress notes." },
  { title: "Ask", body: "A reader requests an introduction with a purpose and a short note." },
  { title: "Talk", body: "A private thread opens only after the founder accepts. Genevin does not host a live video room." },
]

export function SessionsPage() {
  usePageTitle("Pitch sessions")
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-primary uppercase">Pitch sessions</p>
        <h1 className="text-4xl sm:text-5xl">A live weekly pitch room is not running</h1>
        <p className="max-w-2xl text-muted-foreground">
          Genevin does not host video sessions, pick winners, or start a funding discussion. {brand.noMoney}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {steps.map((step, index) => (
          <article key={step.title} className="lift-card rounded-[24px] border border-border bg-card p-5">
            <p className="text-sm text-primary">0{index + 1}</p>
            <h2 className="text-2xl">{step.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/feed" className={buttonVariants()}>
          Open the startup feed
        </Link>
        <Link to="/discover" className={buttonVariants({ variant: "outline" })}>
          Browse pitches
        </Link>
      </div>
    </div>
  )
}
