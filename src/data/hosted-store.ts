import type { SupabaseClient } from "@supabase/supabase-js"
import { PAGE_SIZE } from "../config/vocab.ts"
import type { OpportunityKind, Role } from "../config/vocab.ts"
import { StoreError } from "./errors.ts"
import type { LocalStore } from "./local-store.ts"
import { createSupabase, supabaseConfig } from "./supabase-client.ts"
import type {
  ChatMessage,
  InboxItem,
  IntroRequest,
  OwnedStartup,
  Page,
  Profile,
  ProfileInput,
  ProgressInput,
  ProgressUpdate,
  ProposalView,
  PublicOpportunity,
  PublicProfile,
  PublicStartup,
  PublicStartupCard,
  SaveIntent,
  StartupInput,
  StartupSearch,
  ThreadView,
  OpportunitySearch,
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

type ProfileRow = {
  id: string
  display_name: string
  headline: string
  city: string
  bio: string
  roles: string[] | null
}

type StartupRow = {
  id: string
  owner_id: string
  name: string
  pitch: string
  problem: string
  solution: string
  sector: string
  stage: string
  city: string
  needs: string[] | null
  demo_url: string
  status: "draft" | "published"
  updated_at: string
}

type UpdateRow = {
  id: string
  startup_id: string
  happened_on: string
  title: string
  body: string
  created_at: string
}

type IntroRow = {
  id: string
  startup_id: string
  from_user_id: string
  to_user_id: string
  purpose: string
  note: string
  status: "pending" | "accepted" | "declined"
  created_at: string
  updated_at: string
}

type OpportunityRow = {
  id: string
  owner_id: string
  kind: OpportunityKind
  title: string
  description: string
  requirements: string
  location: string
  deadline: string
  pilot_budget_inr: number | null
  status: "open" | "closed"
  created_at: string
  updated_at: string
}

type ProposalRow = {
  id: string
  opportunity_id: string
  startup_id: string
  from_user_id: string
  body: string
  status: "pending" | "accepted" | "declined"
  created_at: string
  updated_at: string
}

type MessageRow = {
  id: string
  thread_kind: "intro" | "proposal"
  thread_id: string
  from_user_id: string
  body: string
  created_at: string
}

function fail(error: { code?: string; message?: string } | null, fallback = "That record was not found."): never {
  const message = error?.message ?? ""
  if (error?.code === "PGRST116" || /0 rows|not found/i.test(message)) {
    throw new StoreError("not_found", fallback)
  }
  if (error?.code === "23505") throw new StoreError("conflict", "That already exists.")
  if (error?.code === "23514") throw new StoreError("invalid", "Check the fields and try again.")
  if (/row-level security|permission denied/i.test(message)) {
    throw new StoreError("forbidden", "You cannot do that.")
  }
  if (/jwt|not authenticated/i.test(message)) {
    throw new StoreError("unauthenticated", "Sign in first.")
  }
  throw new StoreError("invalid", message || "Something went wrong. Try again.")
}

function pageOf<T>(items: T[], total: number, page: number | undefined, pageSize: number | undefined): Page<T> {
  const safePage = page && Number.isFinite(page) && page > 0 ? Math.floor(page) : 1
  const safeSize = pageSize && Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : PAGE_SIZE
  return { items, page: safePage, pageSize: safeSize, total }
}

function safeSearch(value: string): string {
  return value.replace(/[%_,.()"'\\]/g, " ").trim()
}

function publicProfile(row: ProfileRow): PublicProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    headline: row.headline ?? "",
    city: row.city ?? "",
    bio: row.bio ?? "",
    roles: (row.roles ?? []) as Role[],
  }
}

function startupFields(input: StartupInput, status: "draft" | "published") {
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
    demo_url: input.demoUrl.trim(),
    status,
  }
}

export function createHostedStore(client: SupabaseClient = createSupabase()): LocalStore {
  const listeners = new Set<() => void>()
  let actor: Profile | null = null
  let ready: Promise<void> = Promise.resolve()

  function emit() {
    for (const listener of listeners) listener()
  }

  async function loadActor(userId: string): Promise<void> {
    const profile = await client.from("profiles").select("id, display_name, headline, city, bio, roles").eq("id", userId).maybeSingle()
    if (profile.error) fail(profile.error, "Your profile was not found.")
    let row = profile.data as ProfileRow | null
    if (!row) {
      const user = await client.auth.getUser()
      const metaName = typeof user.data.user?.user_metadata?.full_name === "string" ? user.data.user.user_metadata.full_name.trim() : ""
      const displayName = metaName.length > 0 && metaName.length <= 80 ? metaName : "New member"
      const inserted = await client
        .from("profiles")
        .insert({ id: userId, display_name: displayName })
        .select("id, display_name, headline, city, bio, roles")
        .maybeSingle()
      if (inserted.error && inserted.error.code !== "23505") fail(inserted.error, "Your profile was not found.")
      const again = inserted.data
        ? inserted
        : await client.from("profiles").select("id, display_name, headline, city, bio, roles").eq("id", userId).maybeSingle()
      if (again.error) fail(again.error, "Your profile was not found.")
      row = (again.data as ProfileRow | null) ?? null
    }
    if (!row) {
      actor = null
      throw new StoreError("invalid", "You signed in, but the profile could not be loaded.")
    }
    const contact = await client.from("private_contacts").select("email").eq("user_id", userId).maybeSingle()
    actor = {
      ...publicProfile(row),
      email: contact.data?.email ?? "",
    }
  }

  async function refreshSession() {
    const session = await client.auth.getSession()
    const userId = session.data.session?.user.id
    if (!userId) {
      actor = null
      return
    }
    await loadActor(userId)
  }

  ready = refreshSession().then(() => emit())
  client.auth.onAuthStateChange(() => {
    void refreshSession().then(() => emit())
  })

  function requireActor(): Profile {
    if (!actor) throw new StoreError("unauthenticated", "Sign in first.")
    return actor
  }

  async function profilesById(ids: string[]): Promise<Map<string, ProfileRow>> {
    const unique = [...new Set(ids)]
    const map = new Map<string, ProfileRow>()
    if (unique.length === 0) return map
    const result = await client.from("profiles").select("id, display_name, headline, city, bio, roles").in("id", unique)
    if (result.error) fail(result.error)
    for (const row of (result.data ?? []) as ProfileRow[]) map.set(row.id, row)
    return map
  }

  async function updatesFor(startupIds: string[]): Promise<Map<string, UpdateRow[]>> {
    const map = new Map<string, UpdateRow[]>()
    if (startupIds.length === 0) return map
    const result = await client
      .from("progress_updates")
      .select("id, startup_id, happened_on, title, body, created_at")
      .in("startup_id", startupIds)
      .order("happened_on", { ascending: false })
    if (result.error) fail(result.error)
    for (const row of (result.data ?? []) as UpdateRow[]) {
      const list = map.get(row.startup_id) ?? []
      list.push(row)
      map.set(row.startup_id, list)
    }
    return map
  }

  function toUpdate(row: UpdateRow): ProgressUpdate {
    return { id: row.id, startupId: row.startup_id, date: row.happened_on, title: row.title, body: row.body, createdAt: row.created_at }
  }

  function toCard(row: StartupRow, founder: ProfileRow, updates: UpdateRow[]): PublicStartupCard {
    const latest = updates[0]
    return {
      id: row.id,
      name: row.name,
      pitch: row.pitch,
      problem: row.problem,
      solution: row.solution,
      sector: row.sector,
      stage: row.stage,
      city: row.city,
      needs: row.needs ?? [],
      demoUrl: row.demo_url,
      updatedAt: row.updated_at,
      founder: publicProfile(founder),
      latestMilestone: latest ? { date: latest.happened_on, title: latest.title } : null,
    }
  }

  async function hydrate(rows: StartupRow[], withUpdates: boolean): Promise<PublicStartup[]> {
    const founders = await profilesById(rows.map((row) => row.owner_id))
    const updates = withUpdates ? await updatesFor(rows.map((row) => row.id)) : new Map<string, UpdateRow[]>()
    return rows.flatMap((row) => {
      const founder = founders.get(row.owner_id)
      if (!founder) return []
      const list = updates.get(row.id) ?? []
      return [{ ...toCard(row, founder, list), updates: list.map(toUpdate) }]
    })
  }

  async function oneStartup(id: string): Promise<StartupRow | null> {
    const result = await client.from("startups").select("*").eq("id", id).maybeSingle()
    if (result.error) fail(result.error, "That startup was not found.")
    return (result.data as StartupRow | null) ?? null
  }

  function toIntro(row: IntroRow): IntroRequest {
    return {
      id: row.id,
      startupId: row.startup_id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      purpose: row.purpose,
      note: row.note,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  async function toOpportunity(row: OpportunityRow): Promise<PublicOpportunity> {
    const founders = await profilesById([row.owner_id])
    const owner = founders.get(row.owner_id)
    if (!owner) throw new StoreError("not_found", "That opportunity was not found.")
    return {
      id: row.id,
      kind: row.kind,
      title: row.title,
      description: row.description,
      requirements: row.requirements,
      location: row.location,
      deadline: row.deadline,
      pilotBudgetInr: row.pilot_budget_inr,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      owner: publicProfile(owner),
    }
  }

  async function toProposal(row: ProposalRow): Promise<ProposalView> {
    const startup = await oneStartup(row.startup_id)
    const founders = await profilesById([row.from_user_id])
    const author = founders.get(row.from_user_id)
    if (!startup || !author) throw new StoreError("not_found", "That proposal was not found.")
    return {
      id: row.id,
      opportunityId: row.opportunity_id,
      startupId: row.startup_id,
      startupName: startup.name,
      body: row.body,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: publicProfile(author),
    }
  }

  return {
    backend: "hosted",
    whenReady: () => ready,
    async signIn(email, password) {
      const result = await client.auth.signInWithPassword({ email: email.trim(), password })
      if (result.error) throw new StoreError("invalid", result.error.message)
      if (!result.data.user) throw new StoreError("invalid", "Sign-in did not return an account.")
      await loadActor(result.data.user.id)
      emit()
    },
    async signUp(input) {
      const name = input.displayName.trim()
      if (name.length < 1 || name.length > 80) throw new StoreError("invalid", "Enter your name.")
      if (input.password.length < 8) throw new StoreError("invalid", "Use a password of at least 8 characters.")
      const result = await client.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: { data: { full_name: name } },
      })
      if (result.error) throw new StoreError("invalid", result.error.message)
      if (!result.data.session || !result.data.user) return { needsEmailConfirm: true }
      await loadActor(result.data.user.id)
      emit()
      return { needsEmailConfirm: false }
    },
    async signInWithGoogle() {
      const config = supabaseConfig()
      if (!config) throw new StoreError("unconfigured", "Add the Supabase address and the publishable key, then restart the app.")
      let googleEnabled = false
      try {
        const response = await fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.key } })
        if (response.ok) {
          const settings = (await response.json()) as { external?: { google?: boolean } }
          googleEnabled = settings.external?.google === true
        }
      } catch {
        googleEnabled = false
      }
      if (!googleEnabled) {
        throw new StoreError("invalid", "Google sign-in is not enabled yet. Use email and password.")
      }
      const result = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/discover` },
      })
      if (result.error) throw new StoreError("invalid", result.error.message)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    notifyExternalChange() {
      void refreshSession().then(() => emit())
    },
    currentActor: () => (actor ? { ...actor, roles: [...actor.roles] } : null),
    async enterDemoSession() {
      throw new StoreError("invalid", "Hosted accounts do not use fictional demo people.")
    },
    async leaveDemoSession() {
      await client.auth.signOut()
      actor = null
      emit()
    },
    async resetDemoData() {
      throw new StoreError("invalid", "A hosted project does not reset to fictional sample data.")
    },
    async listDemoIdentities() {
      return []
    },
    async updateProfile(input: ProfileInput) {
      const me = requireActor()
      assertProfile(input)
      const roles = normalizeRoles(input.roles)
      const result = await client
        .from("profiles")
        .update({
          display_name: input.displayName.trim(),
          headline: input.headline.trim(),
          city: input.city.trim(),
          bio: input.bio.trim(),
          roles,
        })
        .eq("id", me.id)
        .select("id, display_name, headline, city, bio, roles")
        .single()
      if (result.error) fail(result.error, "Your profile was not found.")
      actor = { ...publicProfile(result.data as ProfileRow), email: me.email }
      emit()
      return { ...actor, roles: [...actor.roles] }
    },
    async searchStartups(query: StartupSearch = {}) {
      const paging = pageOf([], 0, query.page, query.pageSize)
      let request = client.from("startups").select("*", { count: "exact" }).eq("status", "published")
      if (query.sector?.trim()) request = request.eq("sector", query.sector.trim())
      if (query.stage?.trim()) request = request.eq("stage", query.stage.trim())
      if (query.city?.trim()) request = request.eq("city", query.city.trim())
      if (query.need?.trim()) request = request.contains("needs", [query.need.trim()])
      const needle = safeSearch(query.q ?? "")
      if (needle) {
        request = request.or(
          `name.ilike.%${needle}%,pitch.ilike.%${needle}%,problem.ilike.%${needle}%,solution.ilike.%${needle}%,city.ilike.%${needle}%,sector.ilike.%${needle}%`,
        )
      }
      const start = (paging.page - 1) * paging.pageSize
      const result = await request.order("updated_at", { ascending: false }).order("name").range(start, start + paging.pageSize - 1)
      if (result.error) fail(result.error)
      const items = await hydrate((result.data ?? []) as StartupRow[], true)
      return { ...paging, items, total: result.count ?? items.length }
    },
    async getPublicStartup(startupId) {
      const row = await oneStartup(startupId)
      if (!row || row.status !== "published") throw new StoreError("not_found", "That startup was not found.")
      const [item] = await hydrate([row], true)
      if (!item) throw new StoreError("not_found", "That startup was not found.")
      return item
    },
    async getOwnedStartup(startupId) {
      const me = requireActor()
      const row = await oneStartup(startupId)
      if (!row || row.owner_id !== me.id) throw new StoreError("not_found", "That startup was not found.")
      const [item] = await hydrate([row], true)
      if (!item) throw new StoreError("not_found", "That startup was not found.")
      return { ...item, status: row.status } satisfies OwnedStartup
    },
    async listMyStartups() {
      const me = requireActor()
      const result = await client.from("startups").select("*").eq("owner_id", me.id).order("updated_at", { ascending: false })
      if (result.error) fail(result.error)
      const rows = (result.data ?? []) as StartupRow[]
      const items = await hydrate(rows, true)
      return items.map((item) => ({ ...item, status: rows.find((row) => row.id === item.id)?.status ?? "draft" }))
    },
    async saveStartup(input: StartupInput, options?: { id?: string; intent?: SaveIntent }) {
      const me = requireActor()
      const intent = options?.intent ?? "keep"
      const existing = options?.id ? await oneStartup(options.id) : null
      if (options?.id && (!existing || existing.owner_id !== me.id)) {
        throw new StoreError("not_found", "That startup was not found.")
      }
      let status: "draft" | "published"
      if (intent === "publish") status = "published"
      else if (intent === "draft") {
        if (existing?.status === "published") {
          throw new StoreError("invalid", "Unpublish the startup before saving it as a draft.")
        }
        status = "draft"
      } else status = existing?.status ?? "draft"
      const fields = startupFields(input, status)
      if (!existing) {
        const inserted = await client.from("startups").insert({ ...fields, owner_id: me.id }).select("*").single()
        if (inserted.error) fail(inserted.error)
        const [item] = await hydrate([inserted.data as StartupRow], true)
        if (!item) throw new StoreError("invalid", "The startup was saved but could not be read back.")
        emit()
        return { ...item, status }
      }
      const updated = await client
        .from("startups")
        .update({ ...fields, updated_at: new Date().toISOString() })
        .eq("id", existing.id)
        .eq("owner_id", me.id)
        .select("*")
        .single()
      if (updated.error) fail(updated.error)
      const [item] = await hydrate([updated.data as StartupRow], true)
      if (!item) throw new StoreError("invalid", "The startup was saved but could not be read back.")
      emit()
      return { ...item, status: (updated.data as StartupRow).status }
    },
    async unpublishStartup(startupId) {
      const me = requireActor()
      const updated = await client
        .from("startups")
        .update({ status: "draft", updated_at: new Date().toISOString() })
        .eq("id", startupId)
        .eq("owner_id", me.id)
        .select("*")
        .single()
      if (updated.error) fail(updated.error, "That startup was not found.")
      const [item] = await hydrate([updated.data as StartupRow], true)
      if (!item) throw new StoreError("not_found", "That startup was not found.")
      emit()
      return { ...item, status: "draft" as const }
    },
    async addProgressUpdate(startupId, input: ProgressInput) {
      requireActor()
      assertProgress(input)
      const inserted = await client
        .from("progress_updates")
        .insert({ startup_id: startupId, happened_on: input.date, title: input.title.trim(), body: input.body.trim() })
        .select("id, startup_id, happened_on, title, body, created_at")
        .single()
      if (inserted.error) fail(inserted.error, "That startup was not found.")
      await client.from("startups").update({ updated_at: new Date().toISOString() }).eq("id", startupId)
      emit()
      return toUpdate(inserted.data as UpdateRow)
    },
    async createIntroRequest(startupId, input) {
      const me = requireActor()
      assertIntro(input)
      const startup = await oneStartup(startupId)
      if (!startup || startup.status !== "published") throw new StoreError("not_found", "That startup was not found.")
      if (startup.owner_id === me.id) throw new StoreError("invalid", "You cannot request an introduction to your own startup.")
      const inserted = await client
        .from("intro_requests")
        .insert({
          startup_id: startupId,
          from_user_id: me.id,
          to_user_id: startup.owner_id,
          purpose: input.purpose.trim(),
          note: input.note.trim(),
          status: "pending",
        })
        .select("*")
        .single()
      if (inserted.error) {
        if (inserted.error.code === "23505") throw new StoreError("conflict", "You already have an open request for this startup.")
        fail(inserted.error)
      }
      emit()
      return toIntro(inserted.data as IntroRow)
    },
    async respondIntroRequest(requestId, decision) {
      const me = requireActor()
      const updated = await client
        .from("intro_requests")
        .update({ status: decision, updated_at: new Date().toISOString() })
        .eq("id", requestId)
        .eq("to_user_id", me.id)
        .eq("status", "pending")
        .select("*")
        .maybeSingle()
      if (updated.error) fail(updated.error, "That request was not found.")
      if (!updated.data) throw new StoreError("not_found", "That request was not found.")
      emit()
      return toIntro(updated.data as IntroRow)
    },
    async getMyIntro(startupId) {
      if (!actor) return null
      const me = actor
      const result = await client
        .from("intro_requests")
        .select("*")
        .eq("startup_id", startupId)
        .eq("from_user_id", me.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle()
      if (result.error) fail(result.error)
      return result.data ? toIntro(result.data as IntroRow) : null
    },
    async searchOpportunities(query: OpportunitySearch = {}) {
      const paging = pageOf([], 0, query.page, query.pageSize)
      let request = client.from("opportunities").select("*", { count: "exact" }).eq("status", "open")
      if (query.kind?.trim()) request = request.eq("kind", query.kind.trim())
      if (query.location?.trim()) request = request.eq("location", query.location.trim())
      const needle = safeSearch(query.q ?? "")
      if (needle) {
        request = request.or(`title.ilike.%${needle}%,description.ilike.%${needle}%,requirements.ilike.%${needle}%,location.ilike.%${needle}%`)
      }
      const start = (paging.page - 1) * paging.pageSize
      const result = await request.order("updated_at", { ascending: false }).range(start, start + paging.pageSize - 1)
      if (result.error) fail(result.error)
      const items = await Promise.all(((result.data ?? []) as OpportunityRow[]).map((row) => toOpportunity(row)))
      return { ...paging, items, total: result.count ?? items.length }
    },
    async getOpportunity(opportunityId) {
      const result = await client.from("opportunities").select("*").eq("id", opportunityId).maybeSingle()
      if (result.error) fail(result.error, "That opportunity was not found.")
      if (!result.data) throw new StoreError("not_found", "That opportunity was not found.")
      const row = result.data as OpportunityRow
      if (row.status !== "open" && actor?.id !== row.owner_id) {
        throw new StoreError("not_found", "That opportunity was not found.")
      }
      return toOpportunity(row)
    },
    async listMyOpportunities() {
      const me = requireActor()
      const result = await client.from("opportunities").select("*").eq("owner_id", me.id).order("updated_at", { ascending: false })
      if (result.error) fail(result.error)
      return Promise.all(((result.data ?? []) as OpportunityRow[]).map((row) => toOpportunity(row)))
    },
    async createOpportunity(input) {
      const me = requireActor()
      const kind = assertOpportunity(input)
      const inserted = await client
        .from("opportunities")
        .insert({
          owner_id: me.id,
          kind,
          title: input.title.trim(),
          description: input.description.trim(),
          requirements: input.requirements.trim(),
          location: input.location.trim(),
          deadline: input.deadline.trim(),
          pilot_budget_inr: input.pilotBudgetInr,
          status: "open",
        })
        .select("*")
        .single()
      if (inserted.error) fail(inserted.error)
      emit()
      return toOpportunity(inserted.data as OpportunityRow)
    },
    async closeOpportunity(opportunityId) {
      const me = requireActor()
      const updated = await client
        .from("opportunities")
        .update({ status: "closed", updated_at: new Date().toISOString() })
        .eq("id", opportunityId)
        .eq("owner_id", me.id)
        .eq("status", "open")
        .select("*")
        .maybeSingle()
      if (updated.error) fail(updated.error, "That opportunity was not found.")
      if (!updated.data) throw new StoreError("not_found", "That opportunity was not found.")
      emit()
      return toOpportunity(updated.data as OpportunityRow)
    },
    async listVisibleProposals(opportunityId) {
      if (!actor) return []
      const me = actor
      const result = await client.from("proposals").select("*").eq("opportunity_id", opportunityId).order("updated_at", { ascending: false })
      if (result.error) fail(result.error)
      const rows = (result.data ?? []) as ProposalRow[]
      const visible = rows.filter((row) => row.from_user_id === me.id)
      const opportunity = await client.from("opportunities").select("owner_id").eq("id", opportunityId).maybeSingle()
      const mine = opportunity.data?.owner_id === me.id ? rows : visible
      return Promise.all(mine.map((row) => toProposal(row)))
    },
    async createProposal(opportunityId, input) {
      const me = requireActor()
      const body = assertProposalBody(input.body)
      const opportunity = await client.from("opportunities").select("owner_id, status").eq("id", opportunityId).maybeSingle()
      if (opportunity.error) fail(opportunity.error, "That opportunity was not found.")
      if (!opportunity.data || opportunity.data.status !== "open") throw new StoreError("invalid", "This opportunity is closed.")
      if (opportunity.data.owner_id === me.id) throw new StoreError("invalid", "You cannot respond to your own opportunity.")
      const startup = await oneStartup(input.startupId)
      if (!startup || startup.owner_id !== me.id) throw new StoreError("not_found", "Choose one of your startups.")
      if (startup.status !== "published") throw new StoreError("invalid", "Publish the startup before you respond with it.")
      const inserted = await client
        .from("proposals")
        .insert({
          opportunity_id: opportunityId,
          startup_id: startup.id,
          from_user_id: me.id,
          body,
          status: "pending",
        })
        .select("*")
        .single()
      if (inserted.error) {
        if (inserted.error.code === "23505") throw new StoreError("conflict", "This startup already has a proposal on that opportunity.")
        fail(inserted.error)
      }
      emit()
      return toProposal(inserted.data as ProposalRow)
    },
    async respondProposal(proposalId, decision) {
      requireActor()
      const updated = await client
        .from("proposals")
        .update({ status: decision, updated_at: new Date().toISOString() })
        .eq("id", proposalId)
        .eq("status", "pending")
        .select("*")
        .maybeSingle()
      if (updated.error) fail(updated.error, "That proposal was not found.")
      if (!updated.data) throw new StoreError("not_found", "That proposal was not found.")
      emit()
      return toProposal(updated.data as ProposalRow)
    },
    async listInbox() {
      const me = requireActor()
      const intros = await client.from("intro_requests").select("*").or(`from_user_id.eq.${me.id},to_user_id.eq.${me.id}`)
      if (intros.error) fail(intros.error)
      const proposals = await client.from("proposals").select("*")
      if (proposals.error) fail(proposals.error)
      const introRows = (intros.data ?? []) as IntroRow[]
      const proposalRows = (proposals.data ?? []) as ProposalRow[]
      const opportunityIds = [...new Set(proposalRows.map((row) => row.opportunity_id))]
      const opportunities = opportunityIds.length
        ? await client.from("opportunities").select("*").in("id", opportunityIds)
        : { data: [], error: null }
      if (opportunities.error) fail(opportunities.error)
      const opportunityMap = new Map(((opportunities.data ?? []) as OpportunityRow[]).map((row) => [row.id, row]))
      const startupIds = [...introRows.map((row) => row.startup_id), ...proposalRows.map((row) => row.startup_id)]
      const startups = startupIds.length ? await client.from("startups").select("id, name, owner_id").in("id", [...new Set(startupIds)]) : { data: [], error: null }
      if (startups.error) fail(startups.error)
      const startupMap = new Map((startups.data ?? []).map((row) => [row.id as string, row as { id: string; name: string; owner_id: string }]))
      const people = await profilesById([
        ...introRows.flatMap((row) => [row.from_user_id, row.to_user_id]),
        ...proposalRows.map((row) => row.from_user_id),
        ...[...opportunityMap.values()].map((row) => row.owner_id),
      ])
      const items: InboxItem[] = []
      for (const request of introRows) {
        const startup = startupMap.get(request.startup_id)
        const counterpartId = request.from_user_id === me.id ? request.to_user_id : request.from_user_id
        const counterpart = people.get(counterpartId)
        if (!startup || !counterpart) continue
        const incoming = request.to_user_id === me.id
        items.push({
          kind: "intro",
          id: request.id,
          status: request.status,
          title: startup.name,
          subtitle: request.purpose,
          note: request.note,
          direction: incoming ? "incoming" : "outgoing",
          counterpart: publicProfile(counterpart),
          updatedAt: request.updated_at,
          canMessage: request.status === "accepted",
          canDecide: incoming && request.status === "pending",
        })
      }
      for (const proposal of proposalRows) {
        const opportunity = opportunityMap.get(proposal.opportunity_id)
        const startup = startupMap.get(proposal.startup_id)
        if (!opportunity || !startup) continue
        const incoming = opportunity.owner_id === me.id
        const outgoing = proposal.from_user_id === me.id
        if (!incoming && !outgoing) continue
        const counterpart = people.get(incoming ? proposal.from_user_id : opportunity.owner_id)
        if (!counterpart) continue
        items.push({
          kind: "proposal",
          id: proposal.id,
          status: proposal.status,
          title: opportunity.title,
          subtitle: startup.name,
          note: proposal.body,
          direction: incoming ? "incoming" : "outgoing",
          counterpart: publicProfile(counterpart),
          updatedAt: proposal.updated_at,
          canMessage: proposal.status === "accepted",
          canDecide: incoming && proposal.status === "pending",
        })
      }
      return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    async getThread(kind, threadId): Promise<ThreadView> {
      const me = requireActor()
      const messages = async (accepted: boolean) => {
        if (!accepted) return []
        const result = await client
          .from("messages")
          .select("id, thread_kind, thread_id, from_user_id, body, created_at")
          .eq("thread_kind", kind)
          .eq("thread_id", threadId)
          .order("created_at")
        if (result.error) fail(result.error)
        const rows = (result.data ?? []) as MessageRow[]
        const people = await profilesById(rows.map((row) => row.from_user_id))
        return rows.map(
          (row): ChatMessage => ({
            id: row.id,
            body: row.body,
            createdAt: row.created_at,
            mine: row.from_user_id === me.id,
            authorName: people.get(row.from_user_id)?.display_name ?? "Member",
          }),
        )
      }
      if (kind === "intro") {
        const result = await client.from("intro_requests").select("*").eq("id", threadId).maybeSingle()
        if (result.error) fail(result.error, "That conversation was not found.")
        const request = result.data as IntroRow | null
        if (!request || (request.from_user_id !== me.id && request.to_user_id !== me.id)) {
          throw new StoreError("not_found", "That conversation was not found.")
        }
        const startup = await oneStartup(request.startup_id)
        const counterpart = (await profilesById([request.from_user_id === me.id ? request.to_user_id : request.from_user_id])).values().next().value as
          | ProfileRow
          | undefined
        if (!startup || !counterpart) throw new StoreError("not_found", "That conversation was not found.")
        const incoming = request.to_user_id === me.id
        return {
          kind,
          id: request.id,
          status: request.status,
          title: startup.name,
          subtitle: request.purpose,
          contextLabel: "Note",
          context: request.note,
          counterpart: publicProfile(counterpart),
          canMessage: request.status === "accepted",
          canDecide: incoming && request.status === "pending",
          messages: await messages(request.status === "accepted"),
        }
      }
      const result = await client.from("proposals").select("*").eq("id", threadId).maybeSingle()
      if (result.error) fail(result.error, "That conversation was not found.")
      const proposal = result.data as ProposalRow | null
      if (!proposal) throw new StoreError("not_found", "That conversation was not found.")
      const opportunityResult = await client.from("opportunities").select("*").eq("id", proposal.opportunity_id).maybeSingle()
      if (opportunityResult.error || !opportunityResult.data) throw new StoreError("not_found", "That conversation was not found.")
      const opportunity = opportunityResult.data as OpportunityRow
      const startup = await oneStartup(proposal.startup_id)
      const incoming = opportunity.owner_id === me.id
      const outgoing = proposal.from_user_id === me.id
      if (!startup || (!incoming && !outgoing)) throw new StoreError("not_found", "That conversation was not found.")
      const counterpart = (await profilesById([incoming ? proposal.from_user_id : opportunity.owner_id])).values().next().value as ProfileRow | undefined
      if (!counterpart) throw new StoreError("not_found", "That conversation was not found.")
      return {
        kind,
        id: proposal.id,
        status: proposal.status,
        title: opportunity.title,
        subtitle: startup.name,
        contextLabel: "Proposal",
        context: proposal.body,
        counterpart: publicProfile(counterpart),
        canMessage: proposal.status === "accepted",
        canDecide: incoming && proposal.status === "pending",
        messages: await messages(proposal.status === "accepted"),
      }
    },
    async sendMessage(kind, threadId, body) {
      const me = requireActor()
      const text = assertMessageBody(body)
      const inserted = await client
        .from("messages")
        .insert({ thread_kind: kind, thread_id: threadId, from_user_id: me.id, body: text })
        .select("id, body, created_at")
        .single()
      if (inserted.error) {
        if (/row-level security|permission denied/i.test(inserted.error.message)) {
          throw new StoreError("invalid", "A private thread opens only after the request is accepted.")
        }
        fail(inserted.error, "That conversation was not found.")
      }
      const stamp = new Date().toISOString()
      if (kind === "intro") {
        await client.from("intro_requests").update({ updated_at: stamp }).eq("id", threadId).eq("status", "accepted")
      } else {
        await client.from("proposals").update({ updated_at: stamp }).eq("id", threadId).eq("status", "accepted")
      }
      emit()
      return {
        id: inserted.data.id as string,
        body: inserted.data.body as string,
        createdAt: inserted.data.created_at as string,
        mine: true,
        authorName: me.displayName,
      }
    },
  }
}
