import {
  CITIES,
  INTRO_PURPOSES,
  NEEDS,
  OPPORTUNITY_KINDS,
  ROLE_IDS,
  SECTORS,
  STAGES,
  type OpportunityKind,
  type Role,
} from "../config/vocab.ts"
import type { OpportunityInput, ProfileInput, ProgressInput, StartupInput } from "./types.ts"
import { StoreError } from "./errors.ts"

function isOneOf(value: string, options: readonly string[]): boolean {
  return options.includes(value)
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  if (!year || !month || !day) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function requireText(value: string, max: number, message: string): string {
  const trimmed = value.trim()
  if (trimmed.length < 1 || trimmed.length > max) throw new StoreError("invalid", message)
  return trimmed
}

function optionalText(value: string, max: number, label: string): string {
  const trimmed = value.trim()
  if (trimmed.length > max) {
    throw new StoreError("invalid", `${label} must be ${max} characters or fewer.`)
  }
  return trimmed
}

export function normalizeNeeds(needs: string[], required: boolean): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const need of needs) {
    const value = need.trim()
    if (!value || seen.has(value)) continue
    if (!isOneOf(value, NEEDS)) throw new StoreError("invalid", "Choose a need from the list.")
    seen.add(value)
    result.push(value)
  }
  if (result.length > 6) throw new StoreError("invalid", "Choose up to six needs.")
  if (required && result.length < 1) throw new StoreError("invalid", "Choose at least one current need.")
  return result
}

function assertDemoUrl(value: string): string {
  const url = value.trim()
  if (!url) return ""
  if (url.length > 300 || !/^https?:\/\/\S+$/.test(url)) {
    throw new StoreError("invalid", "Demo link must start with http:// or https://.")
  }
  return url
}

function assertChoice(value: string, options: readonly string[], emptyMessage: string, badMessage: string, required: boolean): string {
  const trimmed = value.trim()
  if (!trimmed) {
    if (required) throw new StoreError("invalid", emptyMessage)
    return ""
  }
  if (!isOneOf(trimmed, options)) throw new StoreError("invalid", badMessage)
  return trimmed
}

export function assertStartupDraft(input: StartupInput): void {
  requireText(input.name, 80, "Add a startup name of 80 characters or fewer.")
  optionalText(input.pitch, 140, "Pitch")
  optionalText(input.problem, 2000, "Problem")
  optionalText(input.solution, 2000, "Solution")
  assertChoice(input.sector, SECTORS, "", "Choose a sector from the list.", false)
  assertChoice(input.stage, STAGES, "", "Choose a stage from the list.", false)
  assertChoice(input.city, CITIES, "", "Choose a city from the list.", false)
  normalizeNeeds(input.needs, false)
  assertDemoUrl(input.demoUrl)
}

export function assertStartupPublish(input: StartupInput): void {
  assertStartupDraft(input)
  requireText(input.pitch, 140, "Add a one-line pitch of 140 characters or fewer.")
  requireText(input.problem, 2000, "Describe the problem.")
  requireText(input.solution, 2000, "Describe the solution.")
  assertChoice(input.sector, SECTORS, "Choose a sector.", "Choose a sector from the list.", true)
  assertChoice(input.stage, STAGES, "Choose a stage.", "Choose a stage from the list.", true)
  assertChoice(input.city, CITIES, "Choose a city.", "Choose a city from the list.", true)
  normalizeNeeds(input.needs, true)
}

export function normalizeRoles(roles: string[]): Role[] {
  const seen = new Set<string>()
  const result: Role[] = []
  for (const role of roles) {
    if (!isOneOf(role, ROLE_IDS)) throw new StoreError("invalid", "Choose a role from the list. Roles do not grant special access.")
    if (seen.has(role)) continue
    seen.add(role)
    result.push(role as Role)
  }
  if (result.length < 1) throw new StoreError("invalid", "Choose at least one role.")
  return result
}

export function assertProfile(input: ProfileInput): void {
  requireText(input.displayName, 80, "Add a name of 80 characters or fewer.")
  optionalText(input.headline, 140, "Headline")
  optionalText(input.city, 80, "City")
  optionalText(input.bio, 1000, "Bio")
  normalizeRoles(input.roles)
}

export function assertProgress(input: ProgressInput): void {
  if (!isIsoDate(input.date.trim())) throw new StoreError("invalid", "Use a real date for the progress update.")
  requireText(input.title, 120, "Add a milestone title of 120 characters or fewer.")
  optionalText(input.body, 2000, "Update")
}

export function assertIntro(input: { purpose: string; note: string }): void {
  assertChoice(input.purpose, INTRO_PURPOSES, "Choose a purpose.", "Choose a purpose from the list.", true)
  requireText(input.note, 1000, "Add a note of 1000 characters or fewer.")
}

export function assertOpportunity(input: OpportunityInput): OpportunityKind {
  const kind = assertChoice(
    input.kind,
    OPPORTUNITY_KINDS.map((item) => item.id),
    "Choose what kind of post this is.",
    "Choose a kind from the list.",
    true,
  ) as OpportunityKind
  requireText(input.title, 120, "Add a title of 120 characters or fewer.")
  requireText(input.description, 2000, "Describe the opportunity.")
  requireText(input.requirements, 2000, "Add the requirements.")
  requireText(input.location, 80, "Add a place, or Remote, in 80 characters or fewer.")
  if (!isIsoDate(input.deadline.trim())) throw new StoreError("invalid", "Use a real deadline.")
  if (input.pilotBudgetInr !== null) {
    if (!Number.isInteger(input.pilotBudgetInr) || input.pilotBudgetInr < 1 || input.pilotBudgetInr > 100_000_000) {
      throw new StoreError("invalid", "Pilot budget must be a whole number of rupees, or left blank.")
    }
  }
  return kind
}

export function assertProposalBody(body: string): string {
  return requireText(body, 2000, "Add a proposal of 2000 characters or fewer.")
}

export function assertMessageBody(body: string): string {
  return requireText(body, 2000, "Write a message of 2000 characters or fewer.")
}
