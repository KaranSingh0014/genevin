import { describe, expect, it } from "vitest"
import { createLocalStore, type LocalStore } from "./local-store.ts"
import { memoryKv, type Kv } from "./memory-kv.ts"
import { DEMO_IDS } from "./seed.ts"
import type { StartupInput } from "./types.ts"

function harness() {
  const db = memoryKv()
  const now = () => "2026-12-17T10:00:00.000Z"
  const sessions = {
    ananya: memoryKv(),
    rohan: memoryKv(),
    meera: memoryKv(),
    kabir: memoryKv(),
  }
  const storeFor = (session: Kv) => createLocalStore({ db, session, now })
  return {
    db,
    sessions,
    now,
    ananya: storeFor(sessions.ananya),
    rohan: storeFor(sessions.rohan),
    meera: storeFor(sessions.meera),
    kabir: storeFor(sessions.kabir),
    anon: storeFor(memoryKv()),
    refresh(name: keyof typeof sessions): LocalStore {
      return storeFor(sessions[name])
    },
  }
}

async function signIn(box: ReturnType<typeof harness>) {
  await box.ananya.enterDemoSession(DEMO_IDS.ananya)
  await box.rohan.enterDemoSession(DEMO_IDS.rohan)
  await box.meera.enterDemoSession(DEMO_IDS.meera)
  await box.kabir.enterDemoSession(DEMO_IDS.kabir)
}

function inputFrom(startup: {
  name: string
  pitch: string
  problem: string
  solution: string
  sector: string
  stage: string
  city: string
  needs: string[]
  demoUrl: string
}): StartupInput {
  return {
    name: startup.name,
    pitch: startup.pitch,
    problem: startup.problem,
    solution: startup.solution,
    sector: startup.sector,
    stage: startup.stage,
    city: startup.city,
    needs: [...startup.needs],
    demoUrl: startup.demoUrl,
  }
}

describe("Genevin local demo", () => {
  it("runs the AgroSense introduction and hides it from a third person", async () => {
    const box = harness()
    await signIn(box)

    await expect(box.rohan.getPublicStartup(DEMO_IDS.agrosense)).rejects.toMatchObject({ code: "not_found" })
    const before = await box.rohan.searchStartups({ need: "Pilot farm", city: "Vadodara", sector: "Agriculture" })
    expect(before.total).toBe(0)
    expect(JSON.stringify(await box.anon.searchStartups())).not.toContain("example.com")
    expect((await box.anon.searchStartups()).total).toBe(6)

    const draft = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    expect(draft.status).toBe("draft")
    await expect(box.kabir.getOwnedStartup(DEMO_IDS.agrosense)).rejects.toMatchObject({ code: "not_found" })

    await box.ananya.saveStartup(inputFrom(draft), { id: draft.id, intent: "publish" })
    const found = await box.rohan.searchStartups({ need: "Pilot farm", city: "Vadodara", sector: "Agriculture", q: "AgroSense" })
    expect(found.items.map((item) => item.name)).toEqual(["AgroSense"])
    expect(found.items[0]?.latestMilestone).toBeNull()
    expect(JSON.stringify(found)).not.toContain("example.com")
    expect((await box.anon.searchStartups()).total).toBe(7)
    const pageTwo = await box.anon.searchStartups({ page: 2 })
    expect(pageTwo.total).toBe(7)
    expect(pageTwo.items).toHaveLength(3)

    await expect(
      box.ananya.createIntroRequest(DEMO_IDS.agrosense, { purpose: "Pilot conversation", note: "I want to visit." }),
    ).rejects.toMatchObject({ code: "invalid" })

    const request = await box.rohan.createIntroRequest(DEMO_IDS.agrosense, {
      purpose: "Pilot conversation",
      note: "I can introduce a farm visit if the prototype is ready to show.",
    })
    await expect(
      box.rohan.createIntroRequest(DEMO_IDS.agrosense, { purpose: "Pilot conversation", note: "Again." }),
    ).rejects.toMatchObject({ code: "conflict" })
    await expect(box.kabir.getThread("intro", request.id)).rejects.toMatchObject({ code: "not_found" })
    await expect(box.rohan.sendMessage("intro", request.id, "Hello before acceptance.")).rejects.toMatchObject({ code: "invalid" })

    await box.ananya.respondIntroRequest(request.id, "accepted")
    await box.rohan.sendMessage("intro", request.id, "Can we visit a plot in January?")
    await box.ananya.sendMessage("intro", request.id, "Yes. I can bring the probe.")

    const rohanAgain = box.refresh("rohan")
    const ananyaAgain = box.refresh("ananya")
    expect(rohanAgain.currentActor()?.displayName).toBe("Rohan Mehta")
    const rohanThread = await rohanAgain.getThread("intro", request.id)
    const ananyaThread = await ananyaAgain.getThread("intro", request.id)
    expect(rohanThread.status).toBe("accepted")
    expect(ananyaThread.messages.map((message) => message.body)).toEqual([
      "Can we visit a plot in January?",
      "Yes. I can bring the probe.",
    ])
    expect(rohanThread.messages.map((message) => message.body)).toEqual(ananyaThread.messages.map((message) => message.body))
    expect(JSON.stringify(rohanThread)).not.toContain("example.com")

    await expect(box.kabir.getThread("intro", request.id)).rejects.toMatchObject({ code: "not_found" })
    await expect(box.kabir.saveStartup(inputFrom(draft), { id: draft.id, intent: "keep" })).rejects.toMatchObject({
      code: "forbidden",
    })
    await expect(box.anon.createIntroRequest(DEMO_IDS.agrosense, { purpose: "Pilot conversation", note: "Hi" })).rejects.toMatchObject({
      code: "unauthenticated",
    })
  })

  it("blocks messages after a decline and allows a later request", async () => {
    const box = harness()
    await signIn(box)
    const draft = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    await box.ananya.saveStartup(inputFrom(draft), { id: draft.id, intent: "publish" })
    const request = await box.rohan.createIntroRequest(DEMO_IDS.agrosense, {
      purpose: "Learn about the work",
      note: "I want to understand the probe.",
    })
    await box.ananya.respondIntroRequest(request.id, "declined")
    await expect(box.rohan.sendMessage("intro", request.id, "Still there?")).rejects.toMatchObject({ code: "invalid" })
    const again = await box.rohan.createIntroRequest(DEMO_IDS.agrosense, {
      purpose: "Pilot conversation",
      note: "A different farm might work.",
    })
    expect(again.status).toBe("pending")
  })

  it("removes an unpublished startup from search and public links", async () => {
    const box = harness()
    await signIn(box)
    const draft = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    await box.ananya.saveStartup(inputFrom(draft), { id: draft.id, intent: "publish" })
    expect((await box.anon.searchStartups({ q: "AgroSense" })).total).toBe(1)
    await box.ananya.unpublishStartup(DEMO_IDS.agrosense)
    expect((await box.anon.searchStartups({ q: "AgroSense" })).total).toBe(0)
    await expect(box.rohan.getPublicStartup(DEMO_IDS.agrosense)).rejects.toMatchObject({ code: "not_found" })
    const owned = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    expect(owned.status).toBe("draft")
  })

  it("keeps email private and rejects a self-assigned admin role", async () => {
    const box = harness()
    await signIn(box)
    const updated = await box.ananya.updateProfile({
      displayName: "Ananya S.",
      headline: "Student founder",
      city: "Vadodara",
      bio: "Still building AgroSense.",
      roles: ["founder", "student"],
    })
    expect(updated.email).toBe("ananya.shah@example.com")
    const draft = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    await box.ananya.saveStartup(inputFrom(draft), { id: draft.id, intent: "publish" })
    const pub = await box.anon.getPublicStartup(DEMO_IDS.agrosense)
    expect(pub.founder.displayName).toBe("Ananya S.")
    expect(JSON.stringify(pub.founder)).not.toContain("email")
    expect(JSON.stringify(pub)).not.toContain("example.com")
    await expect(
      box.ananya.updateProfile({
        displayName: "Ananya S.",
        headline: "Student founder",
        city: "Vadodara",
        bio: "Still building AgroSense.",
        roles: ["admin"],
      }),
    ).rejects.toMatchObject({ code: "invalid" })
    expect(box.ananya.currentActor()?.roles).toEqual(["founder", "student"])
  })

  it("keeps an irrigation proposal private, then opens a thread only for the two parties", async () => {
    const box = harness()
    await signIn(box)
    const draft = await box.ananya.getOwnedStartup(DEMO_IDS.agrosense)
    await box.ananya.saveStartup(inputFrom(draft), { id: draft.id, intent: "publish" })
    const opportunity = await box.anon.getOpportunity(DEMO_IDS.irrigation)
    expect(opportunity.pilotBudgetInr).toBe(40000)
    expect(opportunity.kind).toBe("pilot")
    expect(JSON.stringify(opportunity)).not.toContain("example.com")

    const proposal = await box.ananya.createProposal(DEMO_IDS.irrigation, {
      startupId: DEMO_IDS.agrosense,
      body: "AgroSense can visit twice a month with a soil probe and a weekly moisture note.",
    })
    await expect(
      box.ananya.createProposal(DEMO_IDS.irrigation, {
        startupId: DEMO_IDS.agrosense,
        body: "Sending this twice.",
      }),
    ).rejects.toMatchObject({ code: "conflict" })

    const canal: StartupInput = {
      name: "CanalNote",
      pitch: "A water-level note for canal gates",
      problem: "Gate operators pass level readings by phone and the number gets lost.",
      solution: "A shared note of the reading, the time, and the gate.",
      sector: "Agriculture",
      stage: "Idea",
      city: "Vadodara",
      needs: ["Design partner"],
      demoUrl: "",
    }
    const rohanStartup = await box.rohan.saveStartup(canal, { intent: "publish" })
    const rohanProposal = await box.rohan.createProposal(DEMO_IDS.irrigation, {
      startupId: rohanStartup.id,
      body: "CanalNote is a different sensor. This proposal is only for Rohan and Meera.",
    })

    const meeraView = await box.meera.listVisibleProposals(DEMO_IDS.irrigation)
    expect(meeraView).toHaveLength(2)
    const rohanView = await box.rohan.listVisibleProposals(DEMO_IDS.irrigation)
    expect(rohanView.map((item) => item.id)).toEqual([rohanProposal.id])
    expect(JSON.stringify(rohanView)).not.toContain("soil probe")
    expect(await box.kabir.listVisibleProposals(DEMO_IDS.irrigation)).toEqual([])
    await expect(box.kabir.getThread("proposal", proposal.id)).rejects.toMatchObject({ code: "not_found" })

    await box.meera.respondProposal(proposal.id, "accepted")
    await box.ananya.sendMessage("proposal", proposal.id, "I can visit on the 10th.")
    await box.meera.sendMessage("proposal", proposal.id, "The 10th works.")
    await expect(box.rohan.getThread("proposal", proposal.id)).rejects.toMatchObject({ code: "not_found" })
    await expect(box.kabir.getThread("proposal", proposal.id)).rejects.toMatchObject({ code: "not_found" })

    const thread = await box.refresh("ananya").getThread("proposal", proposal.id)
    expect(thread.messages.map((message) => message.body)).toEqual(["I can visit on the 10th.", "The 10th works."])

    await box.meera.closeOpportunity(DEMO_IDS.irrigation)
    await expect(box.anon.getOpportunity(DEMO_IDS.irrigation)).rejects.toMatchObject({ code: "not_found" })
    expect((await box.meera.getOpportunity(DEMO_IDS.irrigation)).status).toBe("closed")
    const second = await box.rohan.saveStartup({ ...canal, name: "CanalNote Two" }, { intent: "publish" })
    await expect(
      box.rohan.createProposal(DEMO_IDS.irrigation, { startupId: second.id, body: "Another try after closure." }),
    ).rejects.toMatchObject({ code: "invalid" })
    const stillOpen = await box.ananya.sendMessage("proposal", proposal.id, "I will still bring the probe.")
    expect(stillOpen.body).toContain("probe")
  })
})
