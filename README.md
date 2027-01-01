# Genevin

Genevin helps student founders and small businesses in India publish a short pitch and reach a useful introduction. A useful introduction is recorded only when the other person accepts and the two of you can exchange a private message. A meeting, a pilot, or funding is never inferred from a click.

The product name lives in `src/config/brand.ts`.

While developing, the app runs a fictional demo when the two public Supabase settings are blank. When those settings are filled in, the same screens use real accounts and the database. The production build hides the demo. Nothing here has been deployed.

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

`npm run build` writes a `dist` folder. With the two settings blank, that folder shows setup instructions and does not include the demo people. With both settings filled in before the build, the folder uses the hosted app. Build again after you change `.env.local`.

`npm run preview` serves that production build, usually at http://localhost:4173/. It is not the demo.

To check a deep link while developing, publish a startup, copy the startup address, and refresh the tab. The Vite dev server should show the same startup again.

## Connect real accounts (free Supabase project)

Do this yourself in the browser. Do not paste the keys into chat, email, or a GitHub issue. The free plan is enough. Do not turn on a paid plan, and do not add a card unless Supabase itself requires one for the free project. If a screen asks you to pay, stop.

Email and password work without Google. Google is optional and comes later.

### 1. Create the project

1. Open [https://supabase.com](https://supabase.com) and sign in, or create a free account.
2. Click **New project**.
3. Choose the free plan if it asks.
4. Give the project a name, for example `genevin`.
5. Create a database password and save it somewhere private on your computer. The Genevin app does not use this password. Do not put it in the project folder.
6. Pick a region close to you if the page asks.
7. Wait until the project says it is ready. This can take a few minutes.

### 2. Create the tables

1. In the left menu, open **SQL Editor**.
2. Click **New query**.
3. On your computer, open the file `supabase/migrations/001_init.sql` in Notepad.
4. Select all of the text (Ctrl+A), copy it (Ctrl+C), and paste it into the SQL editor.
5. Click **Run**. You should see a success message. If you see an error, copy the error text only. Do not copy any key.
6. Open a new query. Paste the whole file `supabase/migrations/002_thread_touch.sql` the same way and click **Run**.

Run 001 first, then 002. Do not run them twice.

### 3. Allow sign-in from your computer

1. In the left menu, open **Authentication**.
2. Open **URL Configuration** (sometimes under **Sign In / Providers**, then URL settings).
3. Set **Site URL** to `http://localhost:5173`.
4. Under **Redirect URLs**, add `http://localhost:5173/**`.
5. Save.

Email confirmation is usually on. After someone creates an account, Supabase sends a confirmation email. They must open that link before they can sign in. Check the spam folder. You can leave confirmation on.

### 4. Copy the two public settings

1. In the left menu, open **Project Settings** (the gear).
2. Open **API** or **API Keys**, whichever your dashboard shows.
3. Copy the **Project URL**. It looks like `https://something.supabase.co`.
4. Copy the **anon** key, or the **publishable** key if that is the name shown. This key is meant to be used by the website.
5. Do **not** copy the **service_role** key or the **secret** key. Those keys can bypass the safety rules.

### 5. Put the settings in a local file

1. Open the `genevin` folder in File Explorer.
2. Find `.env.example`. If you do not see files whose names start with a dot, open **View**, then **Show**, then **Hidden items**.
3. Copy `.env.example` and paste it in the same folder.
4. Rename the copy to `.env.local`. The name must be exactly `.env.local`. If Windows adds `.txt`, remove that ending.
5. Open `.env.local` in Notepad.
6. After `VITE_SUPABASE_URL=` paste the Project URL. No spaces and no quotes.
7. After `VITE_SUPABASE_PUBLISHABLE_KEY=` paste the anon or publishable key. No spaces and no quotes.
8. Save the file and close Notepad.

Example shape only. These are not real values:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

### 6. Restart the app

In PowerShell, in the project folder:

```powershell
npm.cmd run dev
```

If the old server is still running, press Ctrl+C first, then start it again. Vite reads `.env.local` only when it starts.

Open http://localhost:5173. The fictional banner should be gone. Click **Get started**, create an account, and confirm the email if asked. Then sign in.

To try the safety rules, create two accounts with two different email addresses. Use a second browser, or a private window, for the second account. A draft must stay hidden from the other account. A message must wait until the request is accepted. The second account must not see the first account's email on a public page.

### 7. Go back to the fictional demo

1. Open `.env.local` and delete the two values, or delete the file.
2. Stop the server with Ctrl+C.
3. Run `npm.cmd run dev` again.

The demo banner returns. Demo people are not copied into the Supabase project.

### Optional: Google sign-in

The sign-in form shows Continue with Google. The button starts Google only after that provider is on. Until then, Genevin keeps the person on the sign-in page. Turning Google on needs a free Google Cloud project. Do not enable billing.

1. Open [https://console.cloud.google.com](https://console.cloud.google.com) and create a project.
2. Configure the OAuth consent screen as an external app in testing, and add your own Google account as a test user.
3. Create an OAuth client of type **Web application**.
4. Authorized JavaScript origins: `http://localhost:5173` and `https://genevin-ks.vercel.app`.
5. Authorized redirect URI: `https://bbqqwiedoxnrpcvwealp.supabase.co/auth/v1/callback`. This redirect is the Supabase address, not the Genevin address.
6. In Supabase, open **Authentication**, then **Providers**, then **Google**. Turn it on. Paste the Google client id and client secret there. Do not put the Google secret in `.env.local` or in the React app. Also add `https://genevin-ks.vercel.app/discover` to the Auth redirect URLs.
7. Restart `npm.cmd run dev`.

Confirm the current field names in [Supabase Google auth](https://supabase.com/docs/guides/auth/social-login/auth-google) if the dashboard labels differ.

### What stays on your computer

Bookmarks and the investor note stay in the browser. They are not saved in Supabase yet.

The permission rules were checked on a local PostgreSQL database with three separate accounts. That check is `scripts/test-rls.sh`. It is for a machine that already has PostgreSQL. You do not need to run it on Windows.

Watch the free-tier meters rather than a fixed number from this file, because the limits change: Supabase database size, monthly active users, egress, and storage ([pricing](https://supabase.com/pricing)).

## Vercel (not deployed yet)

`vercel.json` sends every address back to the Genevin app, so a refresh of a startup page can work after deploy. Nothing has been deployed.

Deploy only after two accounts can publish, request an introduction, and message on your computer.

On [https://vercel.com](https://vercel.com), use the free Hobby plan. Do not add a paid plan.

1. Sign in with the GitHub account that owns this repository.
2. Import the `genevin` repository.
3. Set the branch to `cursor/genevin-motion-ui-f441`, unless that work has already been merged.
4. Framework Preset: Vite. Build command: `npm run build`. Output folder: `dist`.
5. Add these two Environment Variables before the first deploy. Use the same public values as `.env.local`. Do not add the service-role key.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
6. Deploy.
7. Copy the Vercel address, for example `https://genevin.vercel.app`.
8. In Supabase, open Authentication, then URL Configuration. Set Site URL to that Vercel address. Add a redirect URL such as `https://genevin.vercel.app/**`. Keep the localhost addresses if you still test on your computer.
9. Open the Vercel address, create an account, and repeat the two-account check.

If you add the two settings after the first deploy, open the Vercel project, redeploy, and wait for the new build. Vite reads those settings only when the site is built.

A production build with blank settings shows setup instructions. The fictional demo is only for `npm.cmd run dev` with those settings blank.

`wrangler.jsonc` and `public/_redirects` are unused Cloudflare files. They are not the Vercel deploy.
