import { brand } from "../config/brand.ts"
import { NotFoundMessage } from "../components/StateMessage.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"

export function NotFoundPage() {
  usePageTitle("Not found")
  return <NotFoundMessage title={`That page is not part of ${brand.name}.`} />
}
