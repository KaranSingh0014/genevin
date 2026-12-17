import { useEffect } from "react"
import { brand } from "../config/brand.ts"

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${brand.name}` : brand.name
  }, [title])
}
