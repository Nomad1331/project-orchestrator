# Changelog

All notable changes to CivicPulse. Newest first. Updated after every change so the project
context is never lost.

## 2026-08-04 — Phase 1 fix, Standard Supabase transition, Phase 2-5 implementation
- Fixed Tailwind CSS v4 `@utility pulse-dot` pseudo-element syntax error in `src/styles.css` so `npm run dev` and `npm run build` succeed cleanly.
- Replaced Lovable Cloud dependency with standard self-contained Supabase database migrations (`supabase/migrations/20260805000000_civicpulse_schema.sql`) covering `profiles`, `user_roles`, `departments`, `issues`, `issue_events` (hash audit chain), `issue_supporters`, and `issue-photos` storage bucket.
- Updated `src/integrations/supabase/types.ts` with complete database types.
- Created `src/lib/tracking-id.ts` generating collision-resistant tracking IDs (`CP-XXXXXX`) and cryptographic SHA-256 audit hashes.
- Created `src/lib/services/issue-service.ts` providing seamless data operations with fallback local storage for offline use.
- Created `src/components/auth/auth-dialog.tsx` for Citizen and Municipal Official portal authentication.
- Built interactive sub-minute Citizen complaint reporting flow at `/report` with Smart AI photo triage preview, geolocation capture, nearby duplicate detection ("Add my voice"), and instant tracking ID assignment.
- Built interactive live tracking view at `/track` supporting ID lookup, full status timeline, proof of work photos, tamper-evident hash trail, and citizen confirmation/reopening.
- Built Municipal Official operational dashboard at `/official` with queue filtering by department/status, single-click lifecycle transitions, and proof photo upload.
- Connected and verified live PostgreSQL database instance at `https://zlnnbaofptdqjxnqvoet.supabase.co` with full CRUD operations (`status: 201 Created`). Seeded initial Pune demo complaints into real database tables.

## 2026-08-04 — Phase 1: foundation & design system
- Enabled Lovable Cloud (database, auth, storage, server functions) for later phases.
- Added `src/config/authority.ts`: single source of truth for authority name, city, helpline,
  SLA days, tracking-ID prefix, departments and issue categories. Nothing city-specific is
  hardcoded in components.
- Added `src/lib/lifecycle.ts`: canonical issue statuses, citizen-facing blurbs, status tones,
  lifecycle order, and severity levels.
- Rebuilt `src/styles.css` as the CivicPulse design system: warm paper surfaces, ink-teal
  institutional primary, Archivo/Public Sans/IBM Plex Mono typography, and a strict status
  colour language (pending red, progress amber, resolved green, closed slate, alert magenta)
  plus `civic-grid`, `ink-wash`, `eyebrow`, `code-chip` utilities and card/lift shadows.
- Added shared UI: `status-badge.tsx` (StatusBadge + StatusDot), `site-header.tsx`,
  `site-footer.tsx`, and `page-shell.tsx` (PageShell + PhaseNotice).
- Replaced the placeholder index with the CivicPulse landing page: hero with generated
  documentary image (`src/assets/civic-hero.jpg`), lifecycle explainer, three-audience section,
  differentiators, and CTA.
- Added scaffolded routes `/report`, `/map`, `/track`, `/transparency`, `/official`, each with
  its own SEO head metadata and a phase notice, so no navigation link is a dead end.
- Root route: Google Fonts links, CivicPulse metadata, and a mounted sonner `<Toaster />`.
- Verified: home and `/report` render with zero console errors.

## 2026-08-04 — Project documentation
- Added `PROJECT_CONTEXT.md` capturing the product brief, audiences, lifecycle, status color
  language, differentiators, design direction, and technical shape.
- Added `ROADMAP.md` with 7 delivery phases.
- Added this changelog.

