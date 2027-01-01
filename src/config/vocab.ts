export const ROLES = [
  { id: "founder", label: "Founder" },
  { id: "investor", label: "Investor" },
  { id: "student", label: "Student" },
  { id: "business", label: "Business representative" },
] as const

export const ROLE_IDS = ROLES.map((role) => role.id)

export type Role = (typeof ROLES)[number]["id"]

export const SECTORS = [
  "Agriculture",
  "Clean technology",
  "Climate",
  "Education",
  "Electric mobility",
  "Health",
  "Local commerce",
  "Logistics",
  "Manufacturing",
  "Robotics",
  "Semiconductors",
  "Software",
] as const

export const STAGES = ["Idea", "Prototype", "Pilot", "Early revenue"] as const

export const NEEDS = [
  "Pilot farm",
  "Pilot site",
  "Pilot customer",
  "Design partner",
  "Student collaborator",
  "Co-founder",
  "Mentor",
  "Manufacturing partner",
  "Distribution partner",
  "Technical partner",
  "Investor introduction",
] as const

export const CITIES = [
  "Ahmedabad",
  "Bengaluru",
  "Hyderabad",
  "Indore",
  "Jaipur",
  "Kochi",
  "Mumbai",
  "Pune",
  "Surat",
  "Vadodara",
  "Nashik",
  "Varanasi",
] as const

export const INTRO_PURPOSES = [
  "Pilot conversation",
  "Collaboration",
  "Customer discovery",
  "Learn about the work",
] as const

export const OPPORTUNITY_KINDS = [
  { id: "problem", label: "Problem" },
  { id: "pilot", label: "Pilot request" },
  { id: "collaboration", label: "Collaboration" },
  { id: "interest", label: "Area of interest" },
] as const

export type OpportunityKind = (typeof OPPORTUNITY_KINDS)[number]["id"]

export const OPPORTUNITY_PLACES = ["Ahmedabad", "Bengaluru", "Gujarat", "Jaipur", "Mumbai", "Nashik", "Pune", "Vadodara", "Remote"] as const

export const PAGE_SIZE = 4

export function roleLabel(role: string): string {
  return ROLES.find((item) => item.id === role)?.label ?? role
}

export function kindLabel(kind: string): string {
  return OPPORTUNITY_KINDS.find((item) => item.id === kind)?.label ?? kind
}
