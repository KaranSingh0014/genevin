export type ReviewLabel = "Self-reported" | "Demonstration review"

export type CatalogMilestone = {
  date: string
  title: string
  body: string
  review: ReviewLabel
  feedback?: string
}

export type CatalogTeam = {
  name: string
  role: string
}

export type StartupCatalog = {
  photo: string
  photoAlt: string
  businessModel: string
  audience: string
  advantage: string
  traction: string
  team: CatalogTeam[]
  milestones: CatalogMilestone[]
}

const reviewNote = "Sample label for this demo. It is not an independent audit."

const DEMO_IDS = {
  agrosense: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
  kiln: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
  classrelay: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
  coldroute: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4",
  yard: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb5",
  bazaar: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb6",
  loom: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb7",
} as const

export const SPOTLIGHT_ID = DEMO_IDS.kiln
export const SKYPLOT_ID = DEMO_IDS.loom

const catalog: Record<string, StartupCatalog> = import.meta.env.DEV
  ? {
  [DEMO_IDS.agrosense]: {
    photo: "/media/agrosense-field.webp",
    photoAlt: "A white solar soil probe standing in a tray of soil.",
    businessModel: "A hardware probe plus a seasonal visit plan for a farm. Genevin does not collect the fee.",
    audience: "Small farms around Vadodara that irrigate on a schedule.",
    advantage: "The page says whether a plot needs water today, in one sentence.",
    traction: "Still a draft in this demo until Ananya publishes it.",
    team: [
      { name: "Ananya Shah", role: "Founder" },
      { name: "Campus workshop", role: "Two student builders" },
    ],
    milestones: [
      { date: "2026-09-01", title: "Idea submitted", body: "A soil probe for plots that are watered on a fixed day.", review: "Self-reported" },
      { date: "2026-10-12", title: "Market research completed", body: "Spoke with four farms near Vadodara about how they decide to irrigate.", review: "Self-reported" },
      { date: "2026-11-18", title: "Prototype developed", body: "A white solar probe and a phone note.", review: "Demonstration review", feedback: reviewNote },
    ],
  },
  [DEMO_IDS.kiln]: {
    photo: "/media/axion-arm.webp",
    photoAlt: "A white and blue robotic arm on a warm grey studio surface.",
    businessModel: "Sell the arm to a workshop and train one supervisor. No payment runs through Genevin.",
    audience: "Small manufacturing workshops in Bengaluru.",
    advantage: "The arm fits on a bench and is taught by moving it, not by writing code.",
    traction: "One workshop watched the arm move a housing. Self-reported.",
    team: [
      { name: "Arjun Deshmukh", role: "Founder" },
      { name: "Open role", role: "Controls engineer" },
    ],
    milestones: [
      { date: "2026-06-01", title: "Idea submitted", body: "A bench-top arm for shops that cannot house a full industrial cell.", review: "Self-reported" },
      { date: "2026-08-20", title: "Prototype developed", body: "White and blue arm with a teaching pendant.", review: "Self-reported" },
      { date: "2026-11-02", title: "Arm moved a part on a workshop bench", body: "One Bengaluru workshop watched a pick-and-place.", review: "Demonstration review", feedback: reviewNote },
    ],
  },
  [DEMO_IDS.classrelay]: {
    photo: "/media/looppack-packaging.webp",
    photoAlt: "A stack of pale sugarcane-fibre food trays on a warm grey surface.",
    businessModel: "Kitchens buy trays by the stack. Genevin does not take the order.",
    audience: "Cloud kitchens in Pune packing hot meals.",
    advantage: "The tray is pressed from sugarcane waste the mills already have.",
    traction: "One kitchen used the tray for five service days. Self-reported.",
    team: [{ name: "Meher Kulkarni", role: "Founder" }],
    milestones: [
      { date: "2026-05-10", title: "Idea submitted", body: "Replace the plastic clamshell on a lunch line.", review: "Self-reported" },
      { date: "2026-08-02", title: "Prototype developed", body: "First moulded fibre trays.", review: "Self-reported" },
      { date: "2026-10-18", title: "A kitchen tried the fibre tray for a week", body: "Five service days at one cloud kitchen.", review: "Self-reported" },
    ],
  },
  [DEMO_IDS.coldroute]: {
    photo: "/media/veyra-ring.webp",
    photoAlt: "A matte black smart ring on a warm grey studio surface.",
    businessModel: "People buy the ring. The morning note is not a medical diagnosis, and Genevin does not sell it.",
    audience: "Amateur runners in Mumbai who want a recovery note.",
    advantage: "A ring is easier to sleep in than a wrist band.",
    traction: "Twelve runners wore it for a fortnight. The founder's own count, not a clinical trial.",
    team: [
      { name: "Isha Kapoor", role: "Founder" },
      { name: "Open role", role: "Firmware" },
    ],
    milestones: [
      { date: "2026-04-01", title: "Idea submitted", body: "A recovery note from a ring, written in plain language.", review: "Self-reported" },
      { date: "2026-07-15", title: "Prototype developed", body: "Matte black ring with a sensor window.", review: "Self-reported" },
      { date: "2026-09-30", title: "Twelve runners wore the ring for a fortnight", body: "Sleep nights recorded. Not a clinical study.", review: "Demonstration review", feedback: reviewNote },
      { date: "2026-11-12", title: "First paying customer", body: "A running club paid the founder directly for four rings. Genevin did not handle the payment.", review: "Self-reported" },
    ],
  },
  [DEMO_IDS.yard]: {
    photo: "/media/voltway-scooter.webp",
    photoAlt: "A yellow electric scooter on a warm grey studio floor.",
    businessModel: "A campus or shop hosts the scooter and a battery counter. Genevin does not take fares.",
    audience: "Short campus and neighbourhood trips in Ahmedabad.",
    advantage: "The battery swaps at a counter, so the rider does not wait on a charger.",
    traction: "Two scooters ran campus trips for a week. Self-reported.",
    team: [{ name: "Rehan Patel", role: "Founder" }],
    milestones: [
      { date: "2026-07-01", title: "Idea submitted", body: "A small electric scooter for trips under five kilometres.", review: "Self-reported" },
      { date: "2026-09-18", title: "Prototype developed", body: "Yellow scooter with a swappable pack.", review: "Self-reported" },
      { date: "2026-11-20", title: "Campus riders used two scooters for a week", body: "Distance was logged by the founder.", review: "Self-reported" },
    ],
  },
  [DEMO_IDS.bazaar]: {
    photo: "/media/nila-chip.webp",
    photoAlt: "A small teaching circuit board on a warm grey studio surface.",
    businessModel: "Colleges buy a lab board and a written lab note. Genevin does not process the purchase.",
    audience: "Electronics students who need to see a real die.",
    advantage: "The die is meant to be looked at and explained, not hidden in a module.",
    traction: "One lab photographed the first die. No volume manufacturing claim.",
    team: [{ name: "Aditi Rao", role: "Founder" }],
    milestones: [
      { date: "2026-06-20", title: "Idea submitted", body: "A chip a student can inspect, with a plain-language lab note.", review: "Self-reported" },
      { date: "2026-09-01", title: "Prototype developed", body: "Teaching die mounted on a dark blue board.", review: "Self-reported" },
      { date: "2026-11-08", title: "A lab photographed the first teaching die", body: "Students viewed it under a microscope.", review: "Demonstration review", feedback: reviewNote },
    ],
  },
  [DEMO_IDS.loom]: {
    photo: "/media/skyplot-drone.webp",
    photoAlt: "A white mapping drone resting on a warm grey studio surface.",
    businessModel: "A grower pays for a flight and a canopy map. Genevin does not collect that fee.",
    audience: "Grape growers near Nashik.",
    advantage: "The map marks thin canopy so the walk starts at the right row.",
    traction: "One vineyard received a map of two blocks. Self-reported.",
    team: [{ name: "Tanvi Joshi", role: "Founder" }],
    milestones: [
      { date: "2026-05-01", title: "Idea submitted", body: "Show a grower which rows are thin without walking all of them.", review: "Self-reported" },
      { date: "2026-08-11", title: "Prototype developed", body: "Light mapping drone and a simple canopy picture.", review: "Self-reported" },
      { date: "2026-10-12", title: "One vineyard flight mapped two blocks", body: "The grower received the map.", review: "Self-reported" },
    ],
  },
    }
  : {}

export function catalogFor(startupId: string): StartupCatalog | null {
  return catalog[startupId] ?? null
}

export const HERO_PHOTO = {
  src: "/media/hero-founders.webp",
  alt: "Two young engineers examining a small electronics prototype on a workshop bench.",
}
