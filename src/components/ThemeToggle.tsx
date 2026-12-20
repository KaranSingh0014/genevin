import { useState } from "react"
import { Button } from "./ui/button.tsx"

export function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.classList.contains("light"))

  function toggle() {
    const next = !document.documentElement.classList.contains("light")
    document.documentElement.classList.toggle("light", next)
    document.documentElement.classList.toggle("dark", !next)
    window.localStorage.setItem("genevin.theme", next ? "light" : "dark")
    setLight(next)
  }

  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={!light}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={toggle}
    >
      {light ? "Dark" : "Light"}
    </Button>
  )
}
