# Changelog

All notable changes to CivicPulse. Newest first. Updated after every change so the project
context is never lost.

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

