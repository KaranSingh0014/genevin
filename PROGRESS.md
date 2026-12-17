# Genevin progress

## Done

- Local demo of discovery, startup drafts and publishing, introduction requests, private messages, opportunities, and proposals.
- Permission checks live in the local data adapter and are covered by automated tests.
- Production build shows setup instructions and does not contain the fictional demo.
- SQL migration, `.env.example`, and Cloudflare asset config are in the repo and were not applied or deployed.

## Evidence

Commands were run in this repository on 17 Dec 2026.

- `npx vitest run` — 5 tests passed.
- `npx tsc -b --pretty false` — exited 0, no type errors.
- `npx oxlint` — exited 0. Warnings only: React Fast Refresh exports in `src/components/ui/button.tsx` and `src/data/store-context.tsx`, and `react(set-state-in-effect)` / `react(refs)` on the demo query hook, discover search box, startup editor load, and store provider. These did not fail the command.
- `npm run build` — succeeded. `dist` does not contain “Ananya Shah” or “AgroSense”.
- Dev server: `npm run dev -- --host 127.0.0.1 --port 5173` printed `Local: http://127.0.0.1:5173/`.
- Headless Chrome walked the main paths: AgroSense hidden before publish, public draft link refused, Ananya published, Rohan filtered and requested an introduction, Ananya accepted, both people saw messages after refresh, Kabir could not open the thread or edit the startup, Rohan could not read Ananya’s irrigation proposal, and the feed did not overflow horizontally at 375px or 1440px.

## Not run

- Supabase migrations, Google sign-in, and row-level-security checks against a real project. No credentials were available.
- `npm run preview` was not used as the product check, because the production build intentionally omits the demo.
- Cloudflare or any other deploy. No paid service was enabled.

## Phase 0 visual prototype

- Home page, sign-in with a fictional person, discovery dashboard, startup profile with passport and progress tabs, multi-step publish form, investor reading desk, opportunities, inbox, and mobile layout.
- Royal blue and navy design system, original G mark, and generated WebP photographs in `public/media`.
- AgroSense remains an unpublished draft. The public spotlight is Axion Robotics.
- Bookmarks and the investor note stay in this browser. They are not a server account.
- Screenshots of the running UI are in `design-preview/`.

Waiting for design approval before Phase 1 (real accounts and a hosted database).

## Next step

Do not connect Supabase or deploy until the visual prototype is approved. After approval, create a free Supabase project, apply `supabase/migrations/001_init.sql`, and only then add the public URL and publishable key.
