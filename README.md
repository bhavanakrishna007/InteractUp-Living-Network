# InteractUp — Living Network | Full-stack source

Independent hackathon redesign. The approved 20-page frontend, Cornflower light theme, Midnight dark theme, photography, animations and Admin design remain. The new connected sections use Supabase Auth, PostgreSQL, Row Level Security, REST/RPC and Storage; there is no custom server to deploy.

## 1. Set up your database (required once)
1. Create a **new** Supabase project that you control. Do not connect to InteractUp's production project.
2. Open SQL Editor, create a new query, paste the complete `supabase/schema.sql`, and run it once. This creates all tables, RLS rules, triggers, role checks, RPCs and the public image bucket in one transaction. It is intentionally not a migration for an existing production database.
3. Optional: run `supabase/seed.sql` for clearly marked fictional test announcements, event and task.
4. In Authentication settings enable email/password sign-in. Keep email confirmation enabled, set Site URL to your own deployed frontend URL, and configure permitted redirect URLs for localhost and deployment. Configure your own SMTP and rate limiting for real service.
5. Open the project Connect dialog, copy the Project URL and **publishable key** (`sb_publishable_...`). Edit `backend-config.js`:

```js
window.IU_CONFIG = Object.freeze({
  url: 'https://YOUR-PROJECT.supabase.co',
  publishableKey: 'sb_publishable_YOUR_KEY'
});
```

This public key is designed for frontend use under RLS. NEVER use a secret/service_role key, database password or private token in GitHub or browser JavaScript.

## 2. Create the first admin
Start locally (`python -m http.server 8000`; visit http://localhost:8000/#team). Create an account for this project, not your official organization password. Confirm the email and sign in. In SQL Editor, replace the example address with your own verified test admin address (or use the confirmed user UUID):

```sql
update public.profiles set role='admin'
where id=(select id from auth.users
          where email='YOUR-VERIFIED-ADMIN-EMAIL' and email_confirmed_at is not null);
```

Ensure exactly one row changed. Visit #admin and sign in. The Admin > Members section grants team access to existing participant accounts. A participant cannot elevate their own role. Admins cannot promote other admins through the browser; do that deliberately via SQL Editor only.

## 3. Run and deploy
No npm install or bundler is required. Use VS Code Live Server or `python -m http.server 8000`. Upload the CONTENTS of the extracted folder to your GitHub repository root, with index.html at root and all directories intact. In Settings > Pages select Deploy from a branch > main > /(root). Set your Supabase Auth Site URL to the resulting Pages URL. GitHub Pages serves static code; Supabase hosts actual database and auth. Do not publish private records. Use a dedicated disposable demo backend and confirm permissions before opening the site to judges.

## What is stored and where?
| Data | Storage |
|---|---|
| Account email and password hash | Supabase Auth (never stored in app tables) |
| Roles and generated member aliases | profiles |
| Announcements and events | announcements, events |
| Registrations and programme applications | registrations, applications |
| Team assignments and submitted/approved work state | tasks, task_claims |
| Verified win/loss results and earned territories | results, territory_claims |
| Certificate metadata, random verification code and revocation | certificates |
| Signed-in founder and lesson drafts | drafts |
| New public gallery images and metadata | Supabase Storage, gallery_assets |
| Original photo assets and editorial content | project files |
| Theme, layout, local previews and optional local draft copies | browser localStorage |
| Active login credentials (session tokens, never password) | browser sessionStorage |

## Connected page workflows
- Team Login: create/sign in to a project account, see own applications, registrations, certificates; authorized team members claim and submit tasks.
- Admin: publish/unpublish announcements and events, control registration, review applications, grant team roles, create/review tasks, record results, issue/revoke certificates, and upload public photos.
- Announcements: published database notices appear below existing archive.
- Applications & Contact: authenticated submission and event registration; original official links retained.
- Streak Arena: verified pseudonymous leaderboard; participants can claim blocks using administrator-recorded wins. Existing visual sample arena stays a clearly marked demo.
- Certificate Streak System: verified streaks and random-code certificate verification, including revocation.
- Startup Launchpad/Mind Nutrients: save and restore account drafts, alongside original local tools.
- Gallery: published events and uploaded public images, alongside original media archive.
- All 20 routes retained, including original informational pages and interactions. Hash routes require no server rewrite.

## Limitations and safety
This is a configurable independent backend, not InteractUp's official database. All new API code and schema are included, but Supabase credentials and live deployment are not included. Public official content, contact links, archive media, speaking tools, campus guides and demo exercises remain frontend features. Live opponent challenges, peer ratings/feedback delivery, official account integration and official credential files remain demonstrations or external links rather than fabricated production data. The territory claim uses one verified win per block; corrected results do not automatically revoke existing claims. Application messages, drafts and gallery images must not contain sensitive private data; local draft copies can remain visible on shared devices. Public gallery images are immediately public, even if their metadata is not created; remove abandoned uploads manually via Storage. Results and certificates are only as trustworthy as the authorized administrator recording them. Before real use, configure rate limits, backups, consent/privacy and retention policies, review auth security/CSP, and perform the live multi-account RLS tests.

## Tests
Run `node --test tests/api.test.cjs` and `node --check backend-ui.js`. API tests mock network calls. All JavaScript files were syntax checked. See `supabase/TESTING.md` for real database acceptance tests after setup. No live Supabase project was configured in this export; SQL/RLS and real email flows have not been executed or certification-tested.

## Tech and AI disclosure
HTML5, CSS3, vanilla JavaScript, Fetch API, Supabase Auth, PostgreSQL, PostgREST, RPC, Supabase Storage, Git and static hosting. ChatGPT/Codex assisted with original site exploration, visual prototypes, implementation, debugging, backend design and mocked API tests. Participant selected approved page layouts, palette and interactions. Original InteractUp assets are referenced for the hackathon; obtain permission before production publishing.

## Round 1 submission
After deployment, include your Pages URL and source repository, walkthrough video, supporting Google Drive materials, project explanation and tools/AI disclosure in the required Word document. This README helps document the project but is not the required Word submission itself.

## Performance & visual polish update
See UPDATE.md for applying this snapshot to your existing Git repository. The 26 PNG assets were converted to WebP with their original image dimensions retained: local image bytes decreased from 19,336,449 to 3,187,014 (83.5% reduction). Plus Jakarta Sans via Google Fonts is used with a system fallback, the maximum layout width is 1180px, and the searchable Menu supports Ctrl/Cmd+K. Run `node --test tests/*.test.cjs` (15 tests passed). Browser visual QA and live database testing still need to be completed.
