import { lazy, Suspense } from "react"
import { brand } from "./config/brand.ts"
import { SetupPage } from "./pages/SetupPage.tsx"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ""
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ""
const hosted = supabaseUrl.length > 0 && supabaseKey.length > 0

const HostedApp = hosted ? lazy(() => import("./hosted-app.tsx")) : null
const DemoApp = !hosted && import.meta.env.DEV ? lazy(() => import("./demo-app.tsx")) : null

export default function App() {
  const Screen = HostedApp ?? DemoApp
  if (!Screen) return <SetupPage />
  return (
    <Suspense fallback={<p className="px-4 py-10">Loading {brand.name}…</p>}>
      <Screen />
    </Suspense>
  )
}
