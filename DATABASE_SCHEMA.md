# Database

The fictional demo keeps records in the browser under `genevin.demo.db.v2`. The same rules are enforced again in PostgreSQL when a Supabase project is connected: drafts hidden, no self-introduction, no message before acceptance, proposals visible only to the two parties, no self-assigned admin, and emails kept off the public profile.

## Migrations

`supabase/migrations/001_init.sql` creates profiles, private contact emails, startups, progress updates, introduction requests, opportunities, proposals, and messages. Row level security is forced on. A new auth user gets a profile from a trigger. The display name comes from the sign-up name.

`supabase/migrations/002_thread_touch.sql` lets the two people in an accepted thread update `updated_at` after a message. It also stops an opportunity from being rewritten after it is posted. The owner can only close it.

Apply 001, then 002, in the Supabase SQL editor. Neither file has been applied to a hosted project from this repository, because the project and its keys belong to the person running the app.

`scripts/test-rls.sh` applies both files to a local PostgreSQL database and checks the rules as three separate accounts. It is not a substitute for trying two real Supabase accounts after you connect the app.

## Not migrated yet

These are planned for later and are not in the migrations: startup photos, milestone evidence files, verification reviews, document permissions, investor preference profiles, bookmarks on a server, followers, notifications, meetings, reports, and admin audit logs. Bookmarks and the investor note stay in the browser.
