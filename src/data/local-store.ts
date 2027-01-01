import { PAGE_SIZE } from "../config/vocab.ts"
import { StoreError } from "./errors.ts"
import type { Kv } from "./memory-kv.ts"
import { DEMO_MEMBER_IDS, createSeed } from "./seed.ts"
import type {
  ChatMessage,
  ChatRecord,
  Database,
  InboxItem,
  IntroRequest,
  Milestone,
  Opportunity,
  OpportunityInput,
  OpportunitySearch,
  OwnedStartup,
  Page,
  Profile,
  ProfileInput,
  ProgressInput,
  ProgressUpdate,
  Proposal,
  ProposalView,
  PublicOpportunity,
  PublicProfile,
  PublicStartup,
  PublicStartupCard,
  SaveIntent,
  Startup,
  StartupInput,
  StartupSearch,
  ThreadView,
} from "./types.ts"
import {
  assertIntro,
  assertMessageBody,
  assertOpportunity,
  assertProfile,
  assertProgress,
  assertProposalBody,
  assertStartupDraft,
  assertStartupPublish,
  normalizeNeeds,
  normalizeRoles,
} from "./validate.ts"

export const DEMO_DB_KEY = "genevin.demo.db.v2"
export const DEMO_SESSION_KEY = "genevin.demo.session.v1"

export type LocalStore = {
  readonly backend: "demo" | "hosted"
  whenReady(): Promise<void>
  signIn(email: string, password: string): Promise<void>
  signUp(input: { email: string; password: string; displayName: string }): Promise<{ needsEmailConfirm: boolean }>
  signInWithGoogle(): Promise<void>
  subscribe(listener: () => void): () => void
  notifyExternalChange(): void
  currentActor(): Profile | null
  enterDemoSession(profileId: string): Promise<Profile>
  leaveDemoSession(): Promise<void>
  resetDemoData(): Promise<void>
  listDemoIdentities(): Promise<PublicProfile[]>
  updateProfile(input: ProfileInput): Promise<Profile>
  searchStartups(query?: StartupSearch): Promise<Page<PublicStartupCard>>
  getPublicStartup(startupId: string): Promise<PublicStartup>
  getOwnedStartup(startupId: string): Promise<OwnedStartup>
  listMyStartups(): Promise<OwnedStartup[]>
  saveStartup(input: StartupInput, options?: { id?: string; intent?: SaveIntent }): Promise<OwnedStartup>
  unpublishStartup(startupId: string): Promise<OwnedStartup>
  addProgressUpdate(startupId: string, input: ProgressInput): Promise<ProgressUpdate>
  createIntroRequest(startupId: string, input: { purpose: string; note: string }): Promise<IntroRequest>
  respondIntroRequest(requestId: string, decision: "accepted" | "declined"): Promise<IntroRequest>
  getMyIntro(startupId: string): Promise<IntroRequest | null>
  searchOpportunities(query?: OpportunitySearch): Promise<Page<PublicOpportunity>>
  getOpportunity(opportunityId: string): Promise<PublicOpportunity>
  listMyOpportunities(): Promise<PublicOpportunity[]>
  createOpportunity(input: OpportunityInput): Promise<PublicOpportunity>
  closeOpportunity(opportunityId: string): Promise<PublicOpportunity>
  listVisibleProposals(opportunityId: string): Promise<ProposalView[]>
  createProposal(opportunityId: string, input: { startupId: string; body: string }): Promise<ProposalView>
  respondProposal(proposalId: string, decision: "accepted" | "declined"): Promise<ProposalView>
  listInbox(): Promise<InboxItem[]>
  getThread(kind: "intro" | "proposal", threadId: string): Promise<ThreadView>
  sendMessage(kind: "intro" | "proposal", threadId: string, body: string): Promise<ChatMessage>
}

function isDatabase(value: unknown): value is Database {
  if (!value || typeof value !== "object") return false
  const record = value as Partial<Database>
  return (
    Array.isArray(record.profiles) &&
    Array.isArray(record.startups) &&
    Array.isArray(record.updates) &&
    Array.isArray(record.requests) &&
    Array.isArray(record.opportunities) &&
    Array.isArray(record.proposals) &&
    Array.isArray(record.messages)
  )
}

function copyProfile(profile: Profile): Profile {
  return { ...profile, roles: [...profile.roles] }
}

function toPublicProfile(profile: Profile): PublicProfile {
  return {
    id: profile.id,
    displayName: profile.displayName,
    headline: profile.headline,
    city: profile.city,
    bio: profile.bio,
    roles: [...profile.roles],
  }
}

function paginate<T>(items: T[], page: number | undefined, pageSize: number | undefined): Page<T> {
  const safePage = page && Number.isFinite(page) && page > 0 ? Math.floor(page) : 1
  const safeSize = pageSize && Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : PAGE_SIZE
  const start = (safePage - 1) * safeSize
  return { items: items.slice(start, start + safeSize), page: safePage, pageSize: safeSize, total: items.length }
}

function notFound(message = "That record was not found."): StoreError {
  return new StoreError("not_found", message)
}

export function createLocalStore(options: { db: Kv; session: Kv; now?: () => string }): LocalStore {
  const now = options.now ?? (() => new Date().toISOString())
  const listeners = new Set<() => void>()

  function emit(): void {
    for (const listener of listeners) listener()
  }

  function readDb(): Database {
    const raw = options.db.getItem(DEMO_DB_KEY)
    if (!raw) {
      const seeded = createSeed()
      options.db.setItem(DEMO_DB_KEY, JSON.stringify(seeded))
      return seeded
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!isDatabase(parsed)) throw new Error("bad")
      return parsed
    } catch {
      const seeded = createSeed()
      options.db.setItem(DEMO_DB_KEY, JSON.stringify(seeded))
      return seeded
    }
  }

  function writeDb(db: Database): void {
    options.db.setItem(DEMO_DB_KEY, JSON.stringify(db))
    emit()
  }

  function sessionId(): string | null {
    const id = options.session.getItem(DEMO_SESSION_KEY)
    return id && id.length > 0 ? id : null
  }

  function currentProfile(db: Database): Profile | null {
    const id = sessionId()
    if (!id) return null
    return db.profiles.find((profile) => profile.id === id) ?? null
  }

  function requireProfile(db: Database): Profile {
    const profile = currentProfile(db)
    if (!profile) throw new StoreError("unauthenticated", "Choose a demo identity first.")
    return profile
  }

  function founderOf(db: Database, ownerId: string): Profile {
    const profile = db.profiles.find((item) => item.id === ownerId)
    if (!profile) throw notFound("That startup was not found.")
    return profile
  }

  function updatesFor(db: Database, startupId: string): ProgressUpdate[] {
    return db.updates
      .filter((update) => update.startupId === startupId)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .map((update) => ({ ...update }))
  }

  function milestoneFor(updates: ProgressUpdate[]): Milestone | null {
    const top = updates[0]
    if (!top) return null
    return { date: top.date, title: top.title }
  }

  function toCard(db: Database, startup: Startup): PublicStartupCard {
    const updates = updatesFor(db, startup.id)
    return {
      id: startup.id,
      name: startup.name,
      pitch: startup.pitch,
      problem: startup.problem,
      solution: startup.solution,
      sector: startup.sector,
      stage: startup.stage,
      city: startup.city,
      needs: [...startup.needs],
      demoUrl: startup.demoUrl,
      updatedAt: startup.updatedAt,
      founder: toPublicProfile(founderOf(db, startup.ownerId)),
      latestMilestone: milestoneFor(updates),
    }
  }

  function toPublic(db: Database, startup: Startup): PublicStartup {
    return { ...toCard(db, startup), updates: updatesFor(db, startup.id) }
  }

  function toOwned(db: Database, startup: Startup): OwnedStartup {
    return { ...toPublic(db, startup), status: startup.status }
  }

  function toOpportunity(db: Database, opportunity: Opportunity): PublicOpportunity {
    return {
      id: opportunity.id,
      kind: opportunity.kind,
      title: opportunity.title,
      description: opportunity.description,
      requirements: opportunity.requirements,
      location: opportunity.location,
      deadline: opportunity.deadline,
      pilotBudgetInr: opportunity.pilotBudgetInr,
      status: opportunity.status,
      createdAt: opportunity.createdAt,
      updatedAt: opportunity.updatedAt,
      owner: toPublicProfile(founderOf(db, opportunity.ownerId)),
    }
  }

  function toProposal(db: Database, proposal: Proposal): ProposalView {
    const author = db.profiles.find((profile) => profile.id === proposal.fromUserId)
    const startup = db.startups.find((item) => item.id === proposal.startupId)
    if (!author || !startup) throw notFound("That proposal was not found.")
    return {
      id: proposal.id,
      opportunityId: proposal.opportunityId,
      startupId: proposal.startupId,
      startupName: startup.name,
      body: proposal.body,
      status: proposal.status,
      createdAt: proposal.createdAt,
      updatedAt: proposal.updatedAt,
      author: toPublicProfile(author),
    }
  }

  function requireOwned(db: Database, actor: Profile, startupId: string): Startup {
    const startup = db.startups.find((item) => item.id === startupId)
    if (!startup || (startup.ownerId !== actor.id && startup.status !== "published")) {
      throw notFound("That startup was not found.")
    }
    if (startup.ownerId !== actor.id) {
      throw new StoreError("forbidden", "You cannot edit this startup.")
    }
    return startup
  }

  function cleanStartup(input: StartupInput, status: Startup["status"]): Omit<Startup, "id" | "ownerId" | "createdAt" | "updatedAt" | "status"> & { status: Startup["status"] } {
    if (status === "published") assertStartupPublish(input)
    else assertStartupDraft(input)
    return {
      name: input.name.trim(),
      pitch: input.pitch.trim(),
      problem: input.problem.trim(),
      solution: input.solution.trim(),
      sector: input.sector.trim(),
      stage: input.stage.trim(),
      city: input.city.trim(),
      needs: normalizeNeeds(input.needs, status === "published"),
      demoUrl: input.demoUrl.trim(),
      status,
    }
  }

  function messagesFor(db: Database, actor: Profile, kind: "intro" | "proposal", threadId: string): ChatMessage[] {
    return db.messages
      .filter((message) => message.threadKind === kind && message.threadId === threadId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((message) => ({
        id: message.id,
        body: message.body,
        createdAt: message.createdAt,
        mine: message.fromUserId === actor.id,
        authorName: db.profiles.find((profile) => profile.id === message.fromUserId)?.displayName ?? "Member",
      }))
  }

  function partyIntro(request: IntroRequest, actor: Profile): boolean {
    return request.fromUserId === actor.id || request.toUserId === actor.id
  }

  const hostedOnly = () => {
    throw new StoreError("invalid", "Email sign-in is for a hosted project. This tab is the local demo.")
  }

  return {
    backend: "demo",
    async whenReady() {},
    async signIn() {
      hostedOnly()
    },
    async signUp() {
      hostedOnly()
      return { needsEmailConfirm: false }
    },
    async signInWithGoogle() {
      hostedOnly()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    notifyExternalChange() {
      emit()
    },
    currentActor() {
      const profile = currentProfile(readDb())
      return profile ? copyProfile(profile) : null
    },
    async enterDemoSession(profileId) {
      const db = readDb()
      if (!DEMO_MEMBER_IDS.includes(profileId)) throw notFound("That demo identity does not exist.")
      const profile = db.profiles.find((item) => item.id === profileId)
      if (!profile) throw notFound("That demo identity does not exist.")
      options.session.setItem(DEMO_SESSION_KEY, profileId)
      emit()
      return copyProfile(profile)
    },
    async leaveDemoSession() {
      options.session.removeItem(DEMO_SESSION_KEY)
      emit()
    },
    async resetDemoData() {
      options.db.setItem(DEMO_DB_KEY, JSON.stringify(createSeed()))
      emit()
    },
    async listDemoIdentities() {
      const db = readDb()
      return DEMO_MEMBER_IDS.flatMap((id) => {
        const profile = db.profiles.find((item) => item.id === id)
        return profile ? [toPublicProfile(profile)] : []
      })
    },
    async updateProfile(input) {
      const db = readDb()
      const actor = requireProfile(db)
      assertProfile(input)
      const next: Profile = {
        ...actor,
        displayName: input.displayName.trim(),
        headline: input.headline.trim(),
        city: input.city.trim(),
        bio: input.bio.trim(),
        roles: normalizeRoles(input.roles),
      }
      db.profiles = db.profiles.map((profile) => (profile.id === actor.id ? next : profile))
      writeDb(db)
      return copyProfile(next)
    },
    async searchStartups(query = {}) {
      const db = readDb()
      const needle = query.q?.trim().toLowerCase() ?? ""
      const items = db.startups
        .filter((startup) => startup.status === "published")
        .filter((startup) => !query.sector?.trim() || startup.sector === query.sector.trim())
        .filter((startup) => !query.stage?.trim() || startup.stage === query.stage.trim())
        .filter((startup) => !query.city?.trim() || startup.city === query.city.trim())
        .filter((startup) => !query.need?.trim() || startup.needs.includes(query.need.trim()))
        .filter((startup) => {
          if (!needle) return true
          const founder = db.profiles.find((profile) => profile.id === startup.ownerId)
          const haystack = [startup.name, startup.pitch, startup.problem, startup.solution, startup.city, startup.sector, founder?.displayName ?? ""]
            .join("\n")
            .toLowerCase()
          return haystack.includes(needle)
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name))
        .map((startup) => toCard(db, startup))
      return paginate(items, query.page, query.pageSize)
    },
    async getPublicStartup(startupId) {
      const db = readDb()
      const startup = db.startups.find((item) => item.id === startupId)
      if (!startup || startup.status !== "published") throw notFound("That startup was not found.")
      return toPublic(db, startup)
    },
    async getOwnedStartup(startupId) {
      const db = readDb()
      const actor = requireProfile(db)
      return toOwned(db, requireOwned(db, actor, startupId))
    },
    async listMyStartups() {
      const db = readDb()
      const actor = requireProfile(db)
      return db.startups
        .filter((startup) => startup.ownerId === actor.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((startup) => toOwned(db, startup))
    },
    async saveStartup(input, saveOptions) {
      const db = readDb()
      const actor = requireProfile(db)
      const intent = saveOptions?.intent ?? "keep"
      const existing = saveOptions?.id ? db.startups.find((startup) => startup.id === saveOptions.id) : undefined
      if (saveOptions?.id && !existing) throw notFound("That startup was not found.")
      if (existing) requireOwned(db, actor, existing.id)
      let status: Startup["status"]
      if (intent === "publish") status = "published"
      else if (intent === "draft") {
        if (existing?.status === "published") {
          throw new StoreError("invalid", "Unpublish the startup before saving it as a draft.")
        }
        status = "draft"
      } else status = existing?.status ?? "draft"
      const fields = cleanStartup(input, status)
      const timestamp = now()
      const record: Startup = {
        ...fields,
        id: existing?.id ?? crypto.randomUUID(),
        ownerId: actor.id,
        createdAt: existing?.createdAt ?? timestamp,
        updatedAt: timestamp,
      }
      db.startups = existing
        ? db.startups.map((startup) => (startup.id === record.id ? record : startup))
        : [...db.startups, record]
      writeDb(db)
      return toOwned(db, record)
    },
    async unpublishStartup(startupId) {
      const db = readDb()
      const actor = requireProfile(db)
      const existing = requireOwned(db, actor, startupId)
      const record: Startup = { ...existing, status: "draft", updatedAt: now() }
      db.startups = db.startups.map((startup) => (startup.id === record.id ? record : startup))
      writeDb(db)
      return toOwned(db, record)
    },
    async addProgressUpdate(startupId, input) {
      const db = readDb()
      const actor = requireProfile(db)
      const startup = requireOwned(db, actor, startupId)
      assertProgress(input)
      const update: ProgressUpdate = {
        id: crypto.randomUUID(),
        startupId,
        date: input.date.trim(),
        title: input.title.trim(),
        body: input.body.trim(),
        createdAt: now(),
      }
      db.updates = [...db.updates, update]
      db.startups = db.startups.map((item) => (item.id === startup.id ? { ...item, updatedAt: update.createdAt } : item))
      writeDb(db)
      return { ...update }
    },
    async createIntroRequest(startupId, input) {
      const db = readDb()
      const actor = requireProfile(db)
      const startup = db.startups.find((item) => item.id === startupId)
      if (!startup) throw notFound("That startup was not found.")
      if (startup.ownerId === actor.id) {
        throw new StoreError("invalid", "You cannot request an introduction to your own startup.")
      }
      if (startup.status !== "published") throw notFound("That startup was not found.")
      assertIntro(input)
      const open = db.requests.some(
        (request) =>
          request.startupId === startupId &&
          request.fromUserId === actor.id &&
          (request.status === "pending" || request.status === "accepted"),
      )
      if (open) throw new StoreError("conflict", "You already have an open introduction request for this startup.")
      const timestamp = now()
      const request: IntroRequest = {
        id: crypto.randomUUID(),
        startupId,
        fromUserId: actor.id,
        toUserId: startup.ownerId,
        purpose: input.purpose.trim(),
        note: input.note.trim(),
        status: "pending",
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      db.requests = [...db.requests, request]
      writeDb(db)
      return { ...request }
    },
    async respondIntroRequest(requestId, decision) {
      const db = readDb()
      const actor = requireProfile(db)
      const request = db.requests.find((item) => item.id === requestId)
      if (!request || request.toUserId !== actor.id) throw notFound("That introduction request was not found.")
      if (request.status !== "pending") throw new StoreError("conflict", "This request has already been decided.")
      if (decision !== "accepted" && decision !== "declined") {
        throw new StoreError("invalid", "Accept or decline the request.")
      }
      const next: IntroRequest = { ...request, status: decision, updatedAt: now() }
      db.requests = db.requests.map((item) => (item.id === next.id ? next : item))
      writeDb(db)
      return { ...next }
    },
    async getMyIntro(startupId) {
      const db = readDb()
      const actor = currentProfile(db)
      if (!actor) return null
      const mine = db.requests
        .filter((request) => request.startupId === startupId && request.fromUserId === actor.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      return mine[0] ? { ...mine[0] } : null
    },
    async searchOpportunities(query = {}) {
      const db = readDb()
      const needle = query.q?.trim().toLowerCase() ?? ""
      const items = db.opportunities
        .filter((opportunity) => opportunity.status === "open")
        .filter((opportunity) => !query.kind?.trim() || opportunity.kind === query.kind.trim())
        .filter((opportunity) => !query.location?.trim() || opportunity.location === query.location.trim())
        .filter((opportunity) => {
          if (!needle) return true
          const owner = db.profiles.find((profile) => profile.id === opportunity.ownerId)
          const haystack = [opportunity.title, opportunity.description, opportunity.requirements, opportunity.location, owner?.displayName ?? ""]
            .join("\n")
            .toLowerCase()
          return haystack.includes(needle)
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title))
        .map((opportunity) => toOpportunity(db, opportunity))
      return paginate(items, query.page, query.pageSize)
    },
    async getOpportunity(opportunityId) {
      const db = readDb()
      const opportunity = db.opportunities.find((item) => item.id === opportunityId)
      if (!opportunity) throw notFound("That opportunity was not found.")
      const actor = currentProfile(db)
      if (opportunity.status !== "open" && actor?.id !== opportunity.ownerId) {
        throw notFound("That opportunity was not found.")
      }
      return toOpportunity(db, opportunity)
    },
    async listMyOpportunities() {
      const db = readDb()
      const actor = currentProfile(db)
      if (!actor) return []
      return db.opportunities
        .filter((opportunity) => opportunity.ownerId === actor.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((opportunity) => toOpportunity(db, opportunity))
    },
    async createOpportunity(input) {
      const db = readDb()
      const actor = requireProfile(db)
      const kind = assertOpportunity(input)
      const timestamp = now()
      const opportunity: Opportunity = {
        id: crypto.randomUUID(),
        ownerId: actor.id,
        kind,
        title: input.title.trim(),
        description: input.description.trim(),
        requirements: input.requirements.trim(),
        location: input.location.trim(),
        deadline: input.deadline.trim(),
        pilotBudgetInr: input.pilotBudgetInr,
        status: "open",
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      db.opportunities = [...db.opportunities, opportunity]
      writeDb(db)
      return toOpportunity(db, opportunity)
    },
    async closeOpportunity(opportunityId) {
      const db = readDb()
      const actor = requireProfile(db)
      const opportunity = db.opportunities.find((item) => item.id === opportunityId)
      if (!opportunity || opportunity.ownerId !== actor.id) throw notFound("That opportunity was not found.")
      const next: Opportunity = { ...opportunity, status: "closed", updatedAt: now() }
      db.opportunities = db.opportunities.map((item) => (item.id === next.id ? next : item))
      writeDb(db)
      return toOpportunity(db, next)
    },
    async listVisibleProposals(opportunityId) {
      const db = readDb()
      const opportunity = db.opportunities.find((item) => item.id === opportunityId)
      if (!opportunity) throw notFound("That opportunity was not found.")
      const actor = currentProfile(db)
      if (!actor) return []
      return db.proposals
        .filter(
          (proposal) =>
            proposal.opportunityId === opportunityId &&
            (proposal.fromUserId === actor.id || opportunity.ownerId === actor.id),
        )
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((proposal) => toProposal(db, proposal))
    },
    async createProposal(opportunityId, input) {
      const db = readDb()
      const actor = requireProfile(db)
      const opportunity = db.opportunities.find((item) => item.id === opportunityId)
      if (!opportunity) throw notFound("That opportunity was not found.")
      if (opportunity.status !== "open") throw new StoreError("invalid", "This opportunity is closed.")
      if (opportunity.ownerId === actor.id) {
        throw new StoreError("invalid", "You cannot respond to your own opportunity.")
      }
      const startup = db.startups.find((item) => item.id === input.startupId)
      if (!startup || startup.ownerId !== actor.id) throw notFound("Choose one of your startups.")
      if (startup.status !== "published") {
        throw new StoreError("invalid", "Publish the startup before you respond with it.")
      }
      const duplicate = db.proposals.some(
        (proposal) => proposal.opportunityId === opportunityId && proposal.startupId === startup.id,
      )
      if (duplicate) throw new StoreError("conflict", "This startup already has a proposal on that opportunity.")
      const body = assertProposalBody(input.body)
      const timestamp = now()
      const proposal: Proposal = {
        id: crypto.randomUUID(),
        opportunityId,
        startupId: startup.id,
        fromUserId: actor.id,
        body,
        status: "pending",
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      db.proposals = [...db.proposals, proposal]
      writeDb(db)
      return toProposal(db, proposal)
    },
    async respondProposal(proposalId, decision) {
      const db = readDb()
      const actor = requireProfile(db)
      const proposal = db.proposals.find((item) => item.id === proposalId)
      if (!proposal) throw notFound("That proposal was not found.")
      const opportunity = db.opportunities.find((item) => item.id === proposal.opportunityId)
      if (!opportunity || opportunity.ownerId !== actor.id) throw notFound("That proposal was not found.")
      if (proposal.status !== "pending") throw new StoreError("conflict", "This proposal has already been decided.")
      if (decision !== "accepted" && decision !== "declined") {
        throw new StoreError("invalid", "Accept or decline the proposal.")
      }
      const next: Proposal = { ...proposal, status: decision, updatedAt: now() }
      db.proposals = db.proposals.map((item) => (item.id === next.id ? next : item))
      writeDb(db)
      return toProposal(db, next)
    },
    async listInbox() {
      const db = readDb()
      const actor = requireProfile(db)
      const items: InboxItem[] = []
      for (const request of db.requests) {
        if (!partyIntro(request, actor)) continue
        const startup = db.startups.find((item) => item.id === request.startupId)
        const counterpartId = request.fromUserId === actor.id ? request.toUserId : request.fromUserId
        const counterpart = db.profiles.find((profile) => profile.id === counterpartId)
        if (!startup || !counterpart) continue
        const incoming = request.toUserId === actor.id
        items.push({
          kind: "intro",
          id: request.id,
          status: request.status,
          title: startup.name,
          subtitle: request.purpose,
          note: request.note,
          direction: incoming ? "incoming" : "outgoing",
          counterpart: toPublicProfile(counterpart),
          updatedAt: request.updatedAt,
          canMessage: request.status === "accepted",
          canDecide: incoming && request.status === "pending",
        })
      }
      for (const proposal of db.proposals) {
        const opportunity = db.opportunities.find((item) => item.id === proposal.opportunityId)
        const startup = db.startups.find((item) => item.id === proposal.startupId)
        if (!opportunity || !startup) continue
        const incoming = opportunity.ownerId === actor.id
        const outgoing = proposal.fromUserId === actor.id
        if (!incoming && !outgoing) continue
        const counterpartId = incoming ? proposal.fromUserId : opportunity.ownerId
        const counterpart = db.profiles.find((profile) => profile.id === counterpartId)
        if (!counterpart) continue
        items.push({
          kind: "proposal",
          id: proposal.id,
          status: proposal.status,
          title: opportunity.title,
          subtitle: startup.name,
          note: proposal.body,
          direction: incoming ? "incoming" : "outgoing",
          counterpart: toPublicProfile(counterpart),
          updatedAt: proposal.updatedAt,
          canMessage: proposal.status === "accepted",
          canDecide: incoming && proposal.status === "pending",
        })
      }
      return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    async getThread(kind, threadId) {
      const db = readDb()
      const actor = requireProfile(db)
      if (kind === "intro") {
        const request = db.requests.find((item) => item.id === threadId)
        if (!request || !partyIntro(request, actor)) throw notFound("That conversation was not found.")
        const startup = db.startups.find((item) => item.id === request.startupId)
        const counterpartId = request.fromUserId === actor.id ? request.toUserId : request.fromUserId
        const counterpart = db.profiles.find((profile) => profile.id === counterpartId)
        if (!startup || !counterpart) throw notFound("That conversation was not found.")
        const incoming = request.toUserId === actor.id
        return {
          kind,
          id: request.id,
          status: request.status,
          title: startup.name,
          subtitle: request.purpose,
          contextLabel: "Note",
          context: request.note,
          counterpart: toPublicProfile(counterpart),
          canMessage: request.status === "accepted",
          canDecide: incoming && request.status === "pending",
          messages: request.status === "accepted" ? messagesFor(db, actor, kind, request.id) : [],
        }
      }
      const proposal = db.proposals.find((item) => item.id === threadId)
      if (!proposal) throw notFound("That conversation was not found.")
      const opportunity = db.opportunities.find((item) => item.id === proposal.opportunityId)
      const startup = db.startups.find((item) => item.id === proposal.startupId)
      if (!opportunity || !startup) throw notFound("That conversation was not found.")
      const incoming = opportunity.ownerId === actor.id
      const outgoing = proposal.fromUserId === actor.id
      if (!incoming && !outgoing) throw notFound("That conversation was not found.")
      const counterpartId = incoming ? proposal.fromUserId : opportunity.ownerId
      const counterpart = db.profiles.find((profile) => profile.id === counterpartId)
      if (!counterpart) throw notFound("That conversation was not found.")
      return {
        kind,
        id: proposal.id,
        status: proposal.status,
        title: opportunity.title,
        subtitle: startup.name,
        contextLabel: "Proposal",
        context: proposal.body,
        counterpart: toPublicProfile(counterpart),
        canMessage: proposal.status === "accepted",
        canDecide: incoming && proposal.status === "pending",
        messages: proposal.status === "accepted" ? messagesFor(db, actor, kind, proposal.id) : [],
      }
    },
    async sendMessage(kind, threadId, body) {
      const db = readDb()
      const actor = requireProfile(db)
      const text = assertMessageBody(body)
      if (kind === "intro") {
        const request = db.requests.find((item) => item.id === threadId)
        if (!request || !partyIntro(request, actor)) throw notFound("That conversation was not found.")
        if (request.status !== "accepted") {
          throw new StoreError("invalid", "A private thread opens only after the request is accepted.")
        }
      } else {
        const proposal = db.proposals.find((item) => item.id === threadId)
        if (!proposal) throw notFound("That conversation was not found.")
        const opportunity = db.opportunities.find((item) => item.id === proposal.opportunityId)
        if (!opportunity) throw notFound("That conversation was not found.")
        const party = proposal.fromUserId === actor.id || opportunity.ownerId === actor.id
        if (!party) throw notFound("That conversation was not found.")
        if (proposal.status !== "accepted") {
          throw new StoreError("invalid", "A private thread opens only after the proposal is accepted.")
        }
      }
      const timestamp = now()
      const message: ChatRecord = {
        id: crypto.randomUUID(),
        threadKind: kind,
        threadId,
        fromUserId: actor.id,
        body: text,
        createdAt: timestamp,
      }
      db.messages = [...db.messages, message]
      if (kind === "intro") {
        db.requests = db.requests.map((request) => (request.id === threadId ? { ...request, updatedAt: timestamp } : request))
      } else {
        db.proposals = db.proposals.map((proposal) => (proposal.id === threadId ? { ...proposal, updatedAt: timestamp } : proposal))
      }
      writeDb(db)
      return {
        id: message.id,
        body: message.body,
        createdAt: message.createdAt,
        mine: true,
        authorName: actor.displayName,
      }
    },
  }
}
