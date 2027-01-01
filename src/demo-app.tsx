import { BrowserRouter } from "react-router-dom"
import { AppRoutes } from "./app-routes.tsx"
import { StoreProvider } from "./data/demo-store-provider.tsx"

export default function DemoApp() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </StoreProvider>
  )
}
