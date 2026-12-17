# Genevin

Genevin helps student founders and small businesses in India publish a short pitch and reach a useful introduction. A useful introduction is recorded only when the other person accepts and the two of you can exchange a private message. A meeting, a pilot, or funding is never inferred from a click.

The product name lives in `src/config/brand.ts`.

This repository runs a local demo. It does not connect to Supabase, Google, or a public host. The production build hides the demo and shows setup instructions instead.

## What you need

- Windows 11
- Node.js 22 from [https://nodejs.org](https://nodejs.org)
- PowerShell

## Run the demo

Open PowerShell in this folder.

```powershell
npm.cmd install
npm.cmd run dev
```

If PowerShell says npm.ps1 cannot be loaded, the `npm.cmd` form above avoids that. You can also allow local scripts once for your Windows user:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

`npm install` prints a package tree and ends without an error.

`npm run dev` prints a line like:

```text
Local:   http://localhost:5173/
```

Open that address. You should see the Genevin home page and a banner that says the people and startups are fictional. Choose **Get started**, pick a fictional person, then open **Discover**. Leave this window open while you use the app.

Stop the server with Ctrl+C.

## Try the main paths

The demo has four fictional people. Open the **Demo identity** menu and choose one. The choice is stored for this browser tab only. Open a second tab on the same address to act as someone else at the same time. Both tabs share the fictional records. Refreshing keeps the messages and the request status.

| Name | Roles | Private email | Use |
| --- | --- | --- | --- |
| Ananya Shah | Founder, student | ananya.shah@example.com | Owns the AgroSense draft in Vadodara |
| Rohan Mehta | Investor | rohan.mehta@example.com | Can request an introduction |
| Meera Iyer | Business representative | meera.iyer@example.com | Posted an irrigation sensor trial |
| Kabir Das | Student | kabir.das@example.com | A third person, with no access to other people's threads |

1. Stay signed out and open Discover. AgroSense is not listed. Its public address does not open.
2. Choose Ananya. Open My startups, edit AgroSense, and publish it with the need **Pilot farm**. Its stage in the sample is Pilot.
3. In another tab, choose Rohan. Filter by Agriculture, Pilot, Vadodara, and Pilot farm. Open AgroSense and request an introduction.
4. As Ananya, open Inbox, accept, and send a message. Rohan's tab can reply after a refresh.
5. As Kabir, the conversation is not in the inbox, and editing AgroSense is refused.
6. As Meera, open Opportunities and the irrigation trial. As Ananya, respond with the published AgroSense. Meera can accept. Kabir cannot read that proposal.

**Reset fictional demo data** in the identity menu puts the original sample back. Emails are shown only on your own profile.

Founder text is labelled **Self-reported**. Genevin does not take payments or investment orders. A pilot budget is the poster's own figure for a trial.

## Checks

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

`npm test` runs the permission tests and should end with all tests passed.

`npm run lint` runs oxlint. Warnings about React Fast Refresh can appear. The command should still exit without an error.

`npm run typecheck` should print nothing and exit without an error.

`npm run build` writes a `dist` folder. That folder is the production build: it shows setup instructions and does not include the demo people.

`npm run preview` serves that production build, usually at http://localhost:4173/. It is not the demo.

To check a deep link while developing, publish a startup, copy the startup address, and refresh the tab. The Vite dev server should show the same startup again.

## Hosted database (not connected)

`supabase/migrations/001_init.sql` is the target schema: profiles, private emails, startups, progress notes, introduction requests, messages, opportunities, and proposals. Row level security is enabled. The migration was **not** applied here, and there is no integration test against a live database.

When you create a free Supabase project yourself:

1. Copy `.env.example` to `.env`.
2. Put only the project URL and the publishable key in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Do not put the service-role key, the database password, or the Google client secret in `.env` or in chat. `.env` is gitignored.

This build still will not call Supabase. The variables are reserved so a later connection does not leak into the demo.

In the Supabase dashboard, Authentication, URL configuration:

- Site URL: `http://localhost:5173` while you are on your computer.
- Redirect URLs: add `http://localhost:5173/**` and, later, your deployed origin.

For Google sign-in, create a Web OAuth client in Google Cloud. The authorized redirect URI is the Supabase callback, not the app address: `https://<project-ref>.supabase.co/auth/v1/callback`. Add `http://localhost:5173` as an authorized JavaScript origin. Paste the client id and secret into the Supabase Google provider, not into the React app. Confirm the current field names in [Supabase Google auth](https://supabase.com/docs/guides/auth/social-login/auth-google) before you rely on them.

Watch the free-tier meters rather than a fixed number from this file, because the limits change: Supabase database size, monthly active users, egress, and storage ([pricing](https://supabase.com/pricing)); Cloudflare Workers requests and CPU time ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)).

## Deployment files (not deployed)

`wrangler.jsonc` points Cloudflare Workers static assets at `dist` and uses a single-page fallback so a refresh of a startup address can work after a real deploy. `public/_redirects` is the same idea for Cloudflare Pages. Nothing in this project has been deployed, and no paid service was turned on.

Do not deploy the current production build if you expect the demo feed. `npm run build` removes the demo. Deploy only after a hosted backend exists.
