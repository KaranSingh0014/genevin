# Database

Phase 0 does not connect a database. The demo keeps records in the browser under `genevin.demo.db.v2`. The rules (drafts hidden, no self-introduction, no message before acceptance, proposals visible only to the two parties, no self-assigned admin) are enforced in `src/data/local-store.ts` and covered by `src/data/local-store.test.ts`.

## Already written for a future Supabase project

`supabase/migrations/001_init.sql` is ready and has not been applied. It creates profiles, private contact emails, startups, progress updates, introduction requests, opportunities, proposals, and messages, with foreign keys, checks, and row level security that match the local demo.

There is no admin flag. A pitch deck table is intentionally absent until private storage exists.

## Not migrated yet

These tables are planned for later phases and are not in the migration: startup photos, milestone evidence files, verification reviews, document permissions, investor preference profiles, bookmarks on a server, followers, notifications, meetings, reports, and admin audit logs. Bookmarks and the investor note in this prototype stay in the browser on purpose.
