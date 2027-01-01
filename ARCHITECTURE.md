# Architecture

Genevin is one Vite + React + TypeScript app. Tailwind and a small set of controls provide the interface. React Router splits the marketing home from the signed-in shell.

`src/App.tsx` chooses the data source:

- Both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set: hosted app, in development and in production.
- Both are blank and the app is running with `npm run dev`: fictional demo.
- Both are blank in a production build: setup instructions.

The demo and the hosted app share the same screens. They do not share accounts. Demo people are not written into Supabase.

The screens talk to `LocalStore`. The demo adapter reads and writes one shared browser database and a per-tab session. The hosted adapter uses the Supabase publishable key only. It never uses the service-role key. Public responses omit email addresses. Photographs and the longer passport copy for the sample startups load only while developing.

Email and password sign-in is the free path. Google sign-in is a button that starts only after the Google provider is turned on in the Supabase project. No wallet and no chain are required.
