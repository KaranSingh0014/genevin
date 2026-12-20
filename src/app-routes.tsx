import { Route, Routes } from "react-router-dom"
import { AppShell } from "./components/layout/AppShell.tsx"
import { DiscoverPage } from "./pages/DiscoverPage.tsx"
import { FoundersPage, HowItWorksPage, PassportIndexPage, ProgressIndexPage, SavedPage } from "./pages/GuidePages.tsx"
import { AssistantPage } from "./pages/AssistantPage.tsx"
import { FeedPage } from "./pages/FeedPage.tsx"
import { InvestorDeskPage } from "./pages/InvestorDeskPage.tsx"
import { PartnersPage, TalentPage } from "./pages/NeedBoardPage.tsx"
import { SessionsPage } from "./pages/SessionsPage.tsx"
import { InboxPage } from "./pages/InboxPage.tsx"
import { LandingPage } from "./pages/LandingPage.tsx"
import { MyStartupsPage } from "./pages/MyStartupsPage.tsx"
import { NotFoundPage } from "./pages/NotFoundPage.tsx"
import { OnboardingPage } from "./pages/OnboardingPage.tsx"
import { OpportunitiesPage } from "./pages/OpportunitiesPage.tsx"
import { OpportunityEditorPage } from "./pages/OpportunityEditorPage.tsx"
import { OpportunityPage } from "./pages/OpportunityPage.tsx"
import { ProfilePage } from "./pages/ProfilePage.tsx"
import { StartupEditorPage } from "./pages/StartupEditorPage.tsx"
import { StartupPage } from "./pages/StartupPage.tsx"
import { StartupPreviewPage } from "./pages/StartupPreviewPage.tsx"
import { ThreadPage } from "./pages/ThreadPage.tsx"

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/start" element={<OnboardingPage />} />
      <Route element={<AppShell />}>
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/founders" element={<FoundersPage />} />
        <Route path="/investors" element={<InvestorDeskPage />} />
        <Route path="/talent" element={<TalentPage />} />
        <Route path="/partners" element={<PartnersPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/passport" element={<PassportIndexPage />} />
        <Route path="/progress" element={<ProgressIndexPage />} />
        <Route path="/saved" element={<SavedPage />} />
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
      </Route>
    </Routes>
  )
}
