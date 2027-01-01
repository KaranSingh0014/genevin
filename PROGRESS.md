# Genevin progress

## Done

- Phase 0 visual prototype, approved.
- Phase 1 connection: email and password accounts, profiles, startup drafts and publishing, progress notes, introduction requests, opportunities, proposals, and messages go to Supabase when the two public settings are present.
- The fictional demo still runs in development when those settings are blank. It is not included in a production build.
- Row level security migrations `001_init.sql` and `002_thread_touch.sql`.
- Local PostgreSQL permission checks with three separate accounts.

## Evidence

Commands were run in this repository on 18 Dec 2026.

- `bash scripts/test-rls.sh` — printed `rls checks passed`. A draft stayed hidden, a published startup was visible, a reader could not read the founder's email, a self-introduction was refused, a duplicate request was refused, a message before acceptance was refused, an outsider could not read the thread or the proposal, and a proposal after close was refused.
- `npm test` — 5 tests passed.
- `npm run typecheck` — exited 0.
- `npm run lint` — exited 0, with the existing React warnings.
- Production build with blank settings — setup page only. The bundle did not contain `Ananya Shah` or `example.com`.
- Production build with placeholder public settings — hosted bundle did not contain the demo people or demo emails.

## Not run

- A live Supabase project. The project URL and publishable key have to be created by the person using the app. They were not available here, and they should not be pasted into chat.
- Google sign-in. The button is present. It starts Google only after the Supabase Google provider is enabled. Until then, the page stays on Genevin and asks for email and password.
- Deploy. No paid service was enabled.

## Next step

Create the free Supabase project, run the two SQL files, put the two public settings in `.env.local`, and restart the development server. The steps are in `README.md`.
