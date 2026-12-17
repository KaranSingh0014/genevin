import type { OpportunityKind, Role } from "../config/vocab.ts"

export type Profile = {
  id: string
  displayName: string
  headline: string
  city: string
  bio: string
  roles: Role[]
  email: string
}

export type PublicProfile = {
  id: string
  displayName: string
  headline: string
  city: string
  bio: string
  roles: Role[]
}

export type StartupStatus = "draft" | "published"

export type Startup = {
  id: string
  ownerId: string
  name: string
  pitch: string
  problem: string
  solution: string
  sector: string
  stage: string
  city: string
  needs: string[]
  demoUrl: string
  status: StartupStatus
  createdAt: string
  updatedAt: string
}

export type ProgressUpdate = {
  id: string
  startupId: string
  date: string
  title: string
  body: string
  createdAt: string
}

export type IntroStatus = "pending" | "accepted" | "declined"

export type IntroRequest = {
  id: string
  startupId: string
  fromUserId: string
  toUserId: string
  purpose: string
  note: string
  status: IntroStatus
  createdAt: string
  updatedAt: string
}

export type OpportunityStatus = "open" | "closed"

export type Opportunity = {
  id: string
  ownerId: string
  kind: OpportunityKind
  title: string
  description: string
  requirements: string
  location: string
  deadline: string
  pilotBudgetInr: number | null
  status: OpportunityStatus
  createdAt: string
  updatedAt: string
}

export type ProposalStatus = "pending" | "accepted" | "declined"

export type Proposal = {
  id: string
  opportunityId: string
  startupId: string
  fromUserId: string
  body: string
  status: ProposalStatus
  createdAt: string
  updatedAt: string
}

export type ChatRecord = {
  id: string
  threadKind: "intro" | "proposal"
  threadId: string
  fromUserId: string
  body: string
  createdAt: string
}

export type Database = {
  profiles: Profile[]
  startups: Startup[]
  updates: ProgressUpdate[]
  requests: IntroRequest[]
  opportunities: Opportunity[]
  proposals: Proposal[]
  messages: ChatRecord[]
}

export type Milestone = {
  date: string
  title: string
}

export type PublicStartupCard = {
  id: string
  name: string
  pitch: string
  problem: string
  solution: string
  sector: string
  stage: string
  city: string
  needs: string[]
  demoUrl: string
  updatedAt: string
  founder: PublicProfile
  latestMilestone: Milestone | null
}

export type PublicStartup = PublicStartupCard & {
  updates: ProgressUpdate[]
}

export type OwnedStartup = PublicStartup & {
  status: StartupStatus
}

export type Page<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export type StartupSearch = {
  q?: string
  sector?: string
  stage?: string
  city?: string
  need?: string
  page?: number
  pageSize?: number
}

export type StartupInput = {
  name: string
  pitch: string
  problem: string
  solution: string
  sector: string
  stage: string
  city: string
  needs: string[]
  demoUrl: string
}

export type SaveIntent = "draft" | "publish" | "keep"

export type ProgressInput = {
  date: string
  title: string
  body: string
}

export type ProfileInput = {
  displayName: string
  headline: string
  city: string
  bio: string
  roles: string[]
}

export type PublicOpportunity = {
  id: string
  kind: OpportunityKind
  title: string
  description: string
  requirements: string
  location: string
  deadline: string
  pilotBudgetInr: number | null
  status: OpportunityStatus
  createdAt: string
  updatedAt: string
  owner: PublicProfile
}

export type OpportunitySearch = {
  q?: string
  kind?: string
  location?: string
  page?: number
  pageSize?: number
}

export type OpportunityInput = {
  kind: string
  title: string
  description: string
  requirements: string
  location: string
  deadline: string
  pilotBudgetInr: number | null
}

export type ProposalView = {
  id: string
  opportunityId: string
  startupId: string
  startupName: string
  body: string
  status: ProposalStatus
  createdAt: string
  updatedAt: string
  author: PublicProfile
}

export type InboxItem = {
  kind: "intro" | "proposal"
  id: string
  status: IntroStatus | ProposalStatus
  title: string
  subtitle: string
  note: string
  direction: "incoming" | "outgoing"
  counterpart: PublicProfile
  updatedAt: string
  canMessage: boolean
  canDecide: boolean
}

export type ChatMessage = {
  id: string
  body: string
  createdAt: string
  mine: boolean
  authorName: string
}

export type ThreadView = {
  kind: "intro" | "proposal"
  id: string
  status: IntroStatus | ProposalStatus
  title: string
  subtitle: string
  contextLabel: string
  context: string
  counterpart: PublicProfile
  canMessage: boolean
  canDecide: boolean
  messages: ChatMessage[]
}
