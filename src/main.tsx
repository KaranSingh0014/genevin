import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import { brand } from "./config/brand.ts"
import "./index.css"
import "./pages/landing-kerbside.css"
import "./site-kerbside.css"

document.title = brand.name
const description = document.querySelector('meta[name="description"]')
if (description) description.setAttribute("content", brand.description)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
