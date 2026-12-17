import { brand } from "../config/brand.ts"
import { hostedKeysPresent } from "../config/runtime.ts"
import { ThemeToggle } from "../components/ThemeToggle.tsx"

export function SetupPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <p className="font-serif text-3xl">{brand.name}</p>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <h1 className="text-4xl">{brand.name}</h1>
        <p>{brand.description}</p>
        <p>
          This production build does not include the local demo, and it does not connect to a hosted database. Run the development server to use the fictional demo on your computer.
        </p>
        {hostedKeysPresent() ? <p>{brand.hostedUnused}</p> : null}
        <section className="space-y-2">
          <h2 className="text-2xl">On your computer</h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Install Node.js 22 from the Node.js website.</li>
            <li>Open PowerShell in the project folder.</li>
            <li>
              Run <code className="rounded bg-secondary px-1">npm install</code>
            </li>
            <li>
              Run <code className="rounded bg-secondary px-1">npm run dev</code>
            </li>
            <li>Open the local address the terminal prints, usually http://localhost:5173</li>
          </ol>
        </section>
        <p className="text-sm text-muted-foreground">
          Hosted sign-in would use VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Those names are the only public client settings. This build ignores them.
        </p>
      </main>
    </div>
  )
}
