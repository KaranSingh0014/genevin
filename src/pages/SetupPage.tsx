import { brand } from "../config/brand.ts"
import { ThemeToggle } from "../components/ThemeToggle.tsx"

export function SetupPage() {
  return (
    <div className="gv-site min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <p className="font-display text-3xl uppercase">{brand.name}</p>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <h1 className="text-4xl">{brand.name}</h1>
        <p>{brand.description}</p>
        <p>
          This production build has no Supabase address yet, so it cannot sign people in. The fictional demo runs only on the development server, and only when the two public settings are blank.
        </p>
        <section className="space-y-2">
          <h2 className="text-2xl">On your computer</h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Install Node.js 22 from the Node.js website.</li>
            <li>Open PowerShell in the project folder.</li>
            <li>
              Run <code className="rounded bg-secondary px-1">npm.cmd install</code>
            </li>
            <li>
              Run <code className="rounded bg-secondary px-1">npm.cmd run dev</code>
            </li>
            <li>Open the local address the terminal prints, usually http://localhost:5173</li>
          </ol>
        </section>
        <p className="text-sm text-muted-foreground">
          To use real accounts, put the project URL and the publishable key in a file named .env.local, then restart. Never put the service-role key in that file.
        </p>
      </main>
    </div>
  )
}
