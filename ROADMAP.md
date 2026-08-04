# CivicPulse — Roadmap

Phases ship in order. Each phase is intentionally complete and demoable on its own rather than
leaving many half-built features.

## Phase 1 — Foundation & design system ✅
- Civic design system in `src/styles.css` (tokens, status colors, typography, shadows).
- Configurable authority/city module (`src/config/authority.ts`).
- App shell: header, role-aware navigation, footer.
- Public landing page at `/` explaining the lifecycle promise.
- Docs: `PROJECT_CONTEXT.md`, `ROADMAP.md`, `CHANGELOG.md`.

## Phase 2 — Backend & auth
- Enable Lovable Cloud.
- Schema: `profiles`, `user_roles` (citizen/official/admin), `departments`, `issues`,
  `issue_events` (hash-chained audit trail), `issue_supporters`, storage bucket for photos.
- RLS: citizens see own + public non-PII fields; officials see department queue; public sees
  aggregates only.
- Tracking ID generation (`CP-XXXXXX`), auth screens, role bootstrap.

## Phase 3 — Citizen experience
- Sub-minute report flow: category, geolocation, photo, short description.
- Nearby-duplicate detection with "add my voice".
- "My reports" with live status timeline.
- Public issue tracking by ID.
- Confirm-resolution / reopen-with-reason flow.

## Phase 4 — Official dashboard
- Queue with sort/filter by urgency, category, age, location.
- Minimal-click lifecycle transitions.
- Proof-of-resolution photo upload.
- Workload + overdue overview, clear reasons for flags/escalations.

## Phase 5 — Live map & public transparency
- Hero map with status color coding and clustering.
- Public analytics: totals, resolution-time trends, category breakdown, hotspots, department
  performance — no PII.
- Real-time sync across all views.

## Phase 6 — Accountability intelligence
- AI photo triage (category + severity suggestion) via Lovable AI Gateway.
- Verifiable audit-trail viewer for the hash chain.
- Auto-escalation on SLA breach + RTI-style follow-up draft generation.
- Notifications on every status change.

## Phase 7 — Lightweight intake
- WhatsApp/SMS-style intake endpoint under `/api/public/*` with signature verification.
- Reporting without an account, claimable later by phone number.
