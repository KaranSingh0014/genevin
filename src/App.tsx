import { lazy, Suspense } from "react"
import { brand } from "./config/brand.ts"
import { SetupPage } from "./pages/SetupPage.tsx"

const DemoApp = import.meta.env.DEV ? lazy(() => import("./demo-app.tsx")) : null

export default function App() {
  if (!DemoApp) return <SetupPage />
  return (
    <Suspense fallback={<p className="px-4 py-10">Loading {brand.name}…</p>}>
      <DemoApp />
    </Suspense>
  )
}
