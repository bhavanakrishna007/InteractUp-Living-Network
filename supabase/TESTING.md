# Integration acceptance checklist (requires a configured Supabase project)
Use a disposable project only, with fabricated demo content and separate browser profiles.
1. Run schema.sql in the SQL editor and verify all 12 public tables have RLS enabled. Optional seed.sql creates labelled demo records.
2. Create three accounts (admin, team, participant), confirm emails. Bootstrap only the admin using the README query, then use Admin > Members to grant the team role.
3. Signed out: published announcements/events and gallery are readable. Unpublished records, profiles, applications, task claims, drafts, results and certificates must not be accessible via the Data API.
4. Participant: submit an application, register for an open future event, save a pitch, log in again and restore it. Confirm a second participant cannot read or change these records (attempt direct REST requests with that second user's token). Attempt to insert a result, certificate, admin announcement, role change and task claim as a participant: all must fail.
5. Admin: create a draft announcement, publish it and confirm it appears in another browser; create and publish an event, review a submitted application and assign team access.
6. Team: claim a task and submit for review; cannot approve it or change its owner. Admin approves it and the team member sees approved status.
7. Admin: publish a past event, record a verified win. Another account sees the leaderboard update. The winner can claim one territory; claiming another without another win must fail. Losing a race to an already claimed block must fail.
8. Admin: issue a certificate. Member sees random verification code; signed-out verification returns title/date/validity only, not personal data. Revoke it and verify revoked status.
9. Admin: upload an approved public image (JPEG/PNG/WebP under 5 MB). Gallery shows it. A participant cannot upload to the gallery bucket. Do not upload people’s private or unapproved photos.
10. Log out and verify private records disappear. Check mobile, light/dark modes, keyboard controls and full scrolling.
These are intended live acceptance tests; they were not run against a remote database in this export. The Node tests use a mocked transport.
