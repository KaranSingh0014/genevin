import { useState } from "react"
import { Button } from "./ui/button.tsx"

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

  function toggle() {
    const next = !document.documentElement.classList.contains("dark")
    document.documentElement.classList.toggle("dark", next)
    window.localStorage.setItem("genevin.theme", next ? "dark" : "light")
    setDark(next)
  }

  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
    >
      {dark ? "Light" : "Dark"}
    </Button>
  )
}
