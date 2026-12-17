# Architecture

Genevin is one Vite + React + TypeScript app. Tailwind and a small set of controls provide the interface. React Router splits the marketing home from the signed-in shell.

`src/App.tsx` loads the demo only while developing. A production build shows setup instructions and does not include the fictional people.

The screens talk to `LocalStore`. That adapter reads and writes one shared browser database and a per-tab session, so two tabs can be two people. Public responses omit email addresses. Photographs and the longer passport copy for the sample startups live in `src/demo/catalog.ts`. A startup a person creates in the form uses the fields the store actually saves. It does not inherit a sample photograph.

Google sign-in, Supabase, and Cloudflare hosting are prepared as notes and a SQL file. They are not connected. No wallet and no chain are required. A future fingerprint of a document could prove the file did not change. It could not prove the business claim is true. That layer is not built.

## Routes in the prototype

| Path | Screen |
| --- | --- |
| `/` | Home |
| `/start` | What brings you here, then a fictional person |
| `/discover` | Startup dashboard |
| `/startups/:id` | Profile, passport, progress, team, product, deck, updates |
| `/my/startups/new` | Multi-step publish form |
| `/investors` | Investor reading desk |
| `/opportunities` | Reverse pitches and pilots |
| `/inbox` | Requests and messages |
| `/saved` | Bookmarks in this browser |
