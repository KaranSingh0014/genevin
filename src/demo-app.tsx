import { BrowserRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "./components/layout/AppShell.tsx"
import { StoreProvider } from "./data/store-context.tsx"
import { DiscoverPage } from "./pages/DiscoverPage.tsx"
import { InboxPage } from "./pages/InboxPage.tsx"
import { MyStartupsPage } from "./pages/MyStartupsPage.tsx"
import { NotFoundPage } from "./pages/NotFoundPage.tsx"
import { OpportunitiesPage } from "./pages/OpportunitiesPage.tsx"
import { OpportunityEditorPage } from "./pages/OpportunityEditorPage.tsx"
import { OpportunityPage } from "./pages/OpportunityPage.tsx"
import { ProfilePage } from "./pages/ProfilePage.tsx"
import { StartupEditorPage } from "./pages/StartupEditorPage.tsx"
import { StartupPage } from "./pages/StartupPage.tsx"
import { StartupPreviewPage } from "./pages/StartupPreviewPage.tsx"
import { ThreadPage } from "./pages/ThreadPage.tsx"

export default function DemoApp() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DiscoverPage />} />
            <Route path="/startups/:startupId" element={<StartupPage />} />
            <Route path="/my/startups" element={<MyStartupsPage />} />
            <Route path="/my/startups/new" element={<StartupEditorPage />} />
            <Route path="/my/startups/:startupId/edit" element={<StartupEditorPage />} />
            <Route path="/my/startups/:startupId/preview" element={<StartupPreviewPage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/opportunities/new" element={<OpportunityEditorPage />} />
            <Route path="/opportunities/:opportunityId" element={<OpportunityPage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/inbox/:threadKind/:threadId" element={<ThreadPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </StoreProvider>
  )
}
