# Marketplace software design

**Short proposal · 14 December 2026 · [Product requirements](PRD.md)**

## Architecture

Keep the existing Next.js App Router on Vercel. Use Supabase Auth for identity, Postgres for authorization and transactions, and private Vercel Blob for approved files. Keep the public interest forms independent. No new service or production migration is part of this document.

```mermaid
flowchart LR
  A[Member] --> B[Next.js server actions]
  B --> C[Supabase session and role checks]
  C --> D[(Postgres with RLS)]
  D --> E[Eligible summaries]
  E --> F[Match rules in src]
  F --> B
  B --> G[Authorized file access]
  D --> H[Outbox worker]
  H --> I[Generic notification]
```

## Records and boundaries

| Proposed records | Responsibility |
| --- | --- |
| Organizations, memberships, mandates | Scope roles to a person and organization. An investor mandate includes preferences, currency, discussion range and meeting capacity. Reuse profiles and invitation consent. |
| Projects, needs, audiences, offers | Group requests by milestone. Store a shareable summary separately from private details. Each need has a kind, owner, deadline and audience. Use quantities with units for work and a currency plus discussion range for capital. |
| Proposals, versions, decisions | Snapshot terms per revision. Require a unique decision per party and version. Pin consent to the two named people. A revised proposal starts without decisions. |
| Conversations, file grants, tasks | Scope messages and evidence to a pair. Authorize each file read against the current grant. Keep investor notes author-only. |
| Reservations, deliveries, meetings | Link bookable work to existing slots and bookings. Record accepted quantities once per delivery. A capital meeting never creates a slot booking or payment. |

Keep current pilot records private. Use an explicit owner-approved action to create a marketplace summary from an existing need. A coordinator may facilitate without acquiring a participant’s identity or access to their private conversation.

## Server contracts

These are proposed operations. Derive caller identity from a verified session. Check membership, audience, blocks and ownership in Postgres with row-level security (RLS). Use a separate server-side enablement check for investor access.

| Operation | Result and invariant |
| --- | --- |
| `publishNeed(project, draft, audience)` | Return a versioned summary. Reject fields outside the selected kind. Publish no private notes or contact fields. |
| `findMatches(need, cursor)` | Filter visibility and constraints in SQL first. Extend [match.js](../src/match.js) for per-need explanations. Compare like units or currencies only and sort before pagination. |
| `propose(need, offer, terms)` / `decide(version, answer)` | Enforce one open proposal per pair and need. Lock the current revision. Reject stale decisions. Two yes votes unlock the thread. |
| `shareContact(version, choice)` | Each participant controls their own email. Reveal only to the other named party while both decisions and the share permission remain current. |
| `reserve(version, quantity)` / `confirmDelivery(delivery, units)` | Lock need and capacity in one transaction. Recheck both decisions. Reject over-allocation. Count only mutually confirmed units. A partial delivery consumes its units from the reservation. Release unused units on cancellation. |
| `recordMeeting(version, outcome)` / `withdraw(version)` | Count a meeting once after both confirmations. Withdrawal revokes grants, suppresses queued messages and ends contact access. Retain completed outcomes under the retention policy. |

Use an actor-scoped idempotency key on writes. Replays return the original result. Different inputs with the same key fail. Commit state and outbox records together. Before each send, check consent and current state again. Send a generic authenticated link without contact information. On an unavailable database, preserve unsent form input and show a retry action.

## Delivery and verification

1. Add schema and RLS in new timestamped migrations. Exercise fresh and upgraded databases, including legacy introductions with missing decisions. Keep existing pilot reads intact.
2. Release organization roles and in-kind workflows to one cohort first. Test cross-hub access, simultaneous reservations, partial delivery, disputes and repeated callbacks. Enforce `confirmed + reserved <= requested` per need and the equivalent limit per offer.
3. Enable investor discovery independently for approved cohorts. Test hidden fields, revoked file grants, revised terms, blocked pairs and delayed notifications. Exclude private text and contacts from telemetry.
4. Disable new proposals by cohort or category if checks fail. Preserve access to existing obligations, reporting and withdrawal. Reconcile pending jobs and reservations before reopening. Run the [pilot acceptance checks](pilot-plan.md) on a hosted test project before rollout.
