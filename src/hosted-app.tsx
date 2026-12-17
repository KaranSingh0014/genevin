import { BrowserRouter } from "react-router-dom"
import { AppRoutes } from "./app-routes.tsx"
import { HostedStoreProvider } from "./data/hosted-store-provider.tsx"

export default function HostedApp() {
  return (
    <HostedStoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </HostedStoreProvider>
  )
}
