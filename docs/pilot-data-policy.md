# Pilot data policy — draft requiring host agreement

Public copy: `/privacy`. The pilot must not launch until the owner and host agree to retention and any personal-data sharing. This document is an operational proposal, not evidence of partner acceptance or expert legal approval.

Proposed schedule: remove closed-request contact copies/notes within 30 days of closure; remove or anonymize identifiable cohort requests/outcomes within 90 days of completion; review public interest forms after 12 months and remove stale entries without renewed interest. Keep aggregate counts. An active safety investigation needs a documented, limited exception with restricted access and a new review date. No automated deletion job exists yet: assign an operator and a monthly review date before launch.

Do not copy full member contacts or raw notes to a host spreadsheet. The two parties consent separately before introduction contacts are released. A partner agreement must identify the parties, purpose, exact fields, access roles, onward-sharing restrictions, retention, deletion/backups, breach contact and responsibility for member requests. Sponsor exports stay aggregate-only. Pause enrollment if a partner cannot accept these duties.

## Manual deletion procedure

1. Review private `/admin` entries titled “Data deletion request.” Account requests use the existing authenticated submissions table; people without accounts can use `/join/partner`. Do not route personal requests to public GitHub issues.
2. Verify control through the existing account/contact channel. Do not request an ID scan. Keep the request's status at reviewing until ownership and scope are clear.
3. Inventory both stores: Supabase Auth/profile/contact/request/introduction/booking/note/report rows, legacy account submissions and private Vercel Blob intake records. Check active bookings and safety holds before deletion. Restrict access while investigating if necessary.
4. Record only request date, verified scope, accountable operator, any narrow hold and completion date. Do not put identifying evidence in repository files or logs. Aim for a response in 30 days and explain any delay.
5. An administrator carries out the approved deletion or anonymization transaction. Inspect foreign keys first: booking/introduction restrictions mean blindly deleting an Auth user can fail. Resolve dependent records in a reviewed order, preserve only irreversibly aggregated metrics, and verify the result. Never disable RLS or delete a whole store to fulfill one request.
6. Delete matching private Blob entries by their precise keys, including obsolete submission lock records when appropriate. Inventory private portfolio files under the exact owner UUID before deleting metadata. Revoke pending invitations addressed to the verified email, clear team memberships and scoped notification jobs, and check the owner’s teams with the user before removal. Confirm with the member after verification. Follow up with any authorized recipient separately; explain public-history and backup limitations accurately. Mark the private request closed only when completed.

Required before cohort launch: host agreement, named operator, confirmed backup/provider retention, a tested deletion dry run with synthetic accounts and a recorded cleanup schedule. These remain acceptance gates for #20.
