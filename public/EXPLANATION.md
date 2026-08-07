# CivicPulse — How It Works

A civic issue reporting and accountability platform for municipal authorities.
Deployed here for the **Brihanmumbai Municipal Corporation (BMC), Mumbai**.

---

## 1. The problem

Municipal complaint systems fail in three places at once:

1. **Reporting is slow.** Long forms, logins, categories a resident doesn't understand.
2. **Nothing is visible.** A complaint disappears; the resident has no idea who owns it or when it will be fixed.
3. **Nothing is accountable.** A complaint can be quietly marked "resolved" without evidence, and the record can be edited later.

CivicPulse attacks all three: a sub-minute report, a lifecycle everyone can watch, and an
append-only, cryptographically chained audit trail nobody can rewrite.

---

## 2. The three audiences

| Audience | Screens | Powers |
| --- | --- | --- |
| **Citizen** | `/report`, `/track` | File a complaint, add their voice to a nearby duplicate, confirm a fix or reopen it |
| **Municipal official** | `/official` | See only their department's queue; assign → start work → resolve with a proof photo |
| **Public / press** | `/map`, `/transparency` | Aggregate, anonymous city performance; every complaint on a live map |

The separation is deliberate: **officials do municipal work, citizens judge it.** An official can
never close a resident's complaint, and a resident can never change a work status.

---

## 3. The issue lifecycle

```text
   ┌──────────┐   official     ┌──────────┐   official   ┌─────────────┐
   │ REPORTED │ ─────────────► │ ASSIGNED │ ───────────► │ IN_PROGRESS │
   └──────────┘  assigns to    └──────────┘  starts work └─────────────┘
                 department                                     │
                                                                │ official uploads
                                                                │ proof photo + notes
                                                                ▼
                      ┌───────────┐   reporter reopens     ┌──────────┐
                      │ REOPENED  │ ◄───────────────────── │ RESOLVED │
                      └───────────┘   (fix inadequate)     └──────────┘
                            │                                    │ reporter confirms
                            │ official re-inspects               ▼
                            └──────────► back to RESOLVED   ┌───────────┐
                                                            │ CONFIRMED │  (closed for good)
                                                            └───────────┘
```

Colour language, used consistently everywhere: **red** = pending, **amber** = in progress,
**green** = resolved, **slate** = confirmed/closed, **magenta** = reopened alert.

---

## 4. Architecture

```text
Browser (React 19 + TanStack Start, SSR)
  ├── src/routes/*            file-based routes; each has its own SEO head()
  ├── src/components/*        shell, status badges, Leaflet maps (client-only, lazy)
  ├── src/lib/services/*      issue-service (CRUD + audit chain), photo-upload
  ├── src/lib/auth/*          session context: citizen phone / official code+PIN
  └── src/config/*            authority.ts (city, departments, SLA), officials.ts (register)
        │
        │  supabase-js  (anon key + Row Level Security)
        ▼
Supabase
  ├── Postgres     profiles, user_roles, departments, issues, issue_events, issue_supporters
  ├── Storage      issue-photos bucket (public URLs for citizen photos + official proof)
  └── RLS          public reads, scoped writes, no deletes anywhere
        ▲
        │  HTTPS, no key
OpenStreetMap Nominatim (address search + reverse geocoding)
CARTO OSM raster tiles (basemap)
```

### Data model, briefly

- **`issues`** — one row per complaint: tracking ID (`CP-XXXXXX`), category, severity, status,
  title, description, photo URL, latitude/longitude, address, department, reporter phone,
  support count, timestamps, resolution notes and proof photo.
- **`issue_events`** — the append-only audit log. One row per status transition, carrying
  `previous_status`, `new_status`, actor, comment, `prev_hash` and `event_hash`.
- **`issue_supporters`** — "this is happening to me too" votes, deduplicated per user/device.
- **`departments`**, **`profiles`**, **`user_roles`** — the organisational side. Roles live in a
  **separate table**, never on the profile, so a user can't escalate themselves to admin.

### The tamper-evident chain

Every transition hashes its own contents **plus the previous event's hash**:

```text
event_hash = SHA256( issue_id | previous_status | new_status | actor | comment | timestamp | prev_hash )
```

Because each link embeds the one before it, editing or deleting a past event breaks every hash
downstream, and the break is visible on `/track`. `issue_events` also has **no UPDATE and no
DELETE policy** — the database itself refuses to rewrite history. This is the blockchain *idea*
(hash-linked append-only log) without a blockchain's cost or latency.

---

## 5. Key design decisions

**Sub-minute reporting.** Photo → category → location → send. Location can be captured three
ways: GPS (`navigator.geolocation` + reverse geocoding), typing an address with autocomplete, or
**dropping a pin on the map**. Whatever the method, the stored address is the real resolved place
name — never a hardcoded city string.

**Duplicate detection.** Before submitting, the app looks for open complaints of the same category
within a small radius and offers "add my voice" instead, which increments `support_count`. One
pothole, one work order, many voices — that's the prioritisation signal.

**Durable photos.** Photos are uploaded to Supabase Storage and stored as public URLs, so they
survive reloads and appear on every device. (An earlier build stored `blob:` URLs, which are
per-tab and per-session — those legacy rows are now hidden by `isDisplayablePhoto()`.)

**Ownership.** Reporting requires citizen sign-in because the phone number *is* the ownership key.
Only that number sees "Confirm & Close" or "Reopen". This closes the loophole where any stranger
could close someone else's complaint.

**Authority-issued identity.** Officials sign in with an employee code (`BMC-EMP-XXXX`) plus a
department PIN, checked against the register in `src/config/officials.ts`. No self-declared roles,
and `canWorkOn(department)` keeps an engineer out of another department's queue.

**Configurable city.** `src/config/authority.ts` is the only place city, authority name, SLA,
tracking prefix, map centre, departments and categories are defined.

**Dark by default.** The design system is CSS-variable-based (Tailwind v4 `@theme inline`), so a
single `dark` class on `<html>` reskins the entire app; the toggle persists to `localStorage`.

---

## 6. Transparency metrics

`/transparency` computes everything client-side from aggregate rows — no personal data leaves the
database:

- total complaints, open backlog, resolution rate
- **median** resolution time (median, not mean, so one stalled case doesn't hide good performance)
- **SLA compliance**: share of complaints resolved within `authority.slaDays` (14)
- lifecycle distribution, category breakdown, geographic hotspots
- per-department performance table

---

## 7. Viva-voce question bank

**Product & scope**

1. Who are the three users of this system, and why did you give them separate screens?
2. Why can't a municipal official close a citizen's complaint?
3. What stops a resident from spamming duplicate complaints about the same pothole?
4. How would you deploy this for a different city tomorrow?
5. Why is median resolution time a better metric than average?

**Architecture**

6. Why TanStack Start instead of a plain SPA? (SSR + file routing + typed server functions, so
   public pages are crawlable and SEO metadata is per-route.)
7. Why is the Leaflet map lazy-loaded and client-only? (Leaflet touches `window` at import time,
   which breaks server-side rendering — so it is dynamically imported after hydration.)
8. Where does business logic live, and why not in the browser?
9. What happens if Nominatim is unreachable? (Reverse geocoding falls back to raw coordinates;
   reporting still succeeds.)

**Database & security**

10. Explain Row Level Security. Why is shipping the anon key to the browser safe?
11. Why are roles in a separate `user_roles` table instead of a column on `profiles`?
    (A user who can update their own profile row could otherwise make themselves an admin.)
12. What is a `SECURITY DEFINER` function and why does `has_role()` need one? (It bypasses RLS to
    avoid infinite recursion when a policy on `user_roles` needs to read `user_roles`.)
13. Walk through the hash chain. What exactly breaks if someone edits an old event?
14. Why does `issue_events` have no UPDATE or DELETE policy?
15. Why must every new public table have explicit `GRANT`s? (PostgREST roles get no default
    privileges on `public`; RLS alone still yields a permission error.)
16. How are photos stored, and why not as base64 in the database?

**Frontend**

17. How does dark mode work without a flash of the wrong theme on first paint?
18. How is the design system kept consistent? (Semantic CSS tokens only — no hardcoded colours in
    components, so theming and dark mode can never drift.)
19. How does the tracking search work across ID, title, location and category?

**Extending it**

20. How would you add SMS/WhatsApp notification when a complaint is resolved?
    (A server function triggered on the `resolved` transition, calling a provider like Twilio —
    which needs a paid sender account, and in India DLT sender-ID/template registration.)
21. How would you auto-escalate a complaint that breaches its 14-day SLA?
22. How would you add AI severity triage from the photo?
23. What would change if this had to serve 10 million residents?

---

## 8. Version control & database workflow

Git is the single source of truth for **both** code and schema.

```sh
git clone <url>                  # get the project
git checkout -b feature/x        # branch per change
git add -A && git commit -m "feat: add map pin location picker"
git pull --rebase origin main    # integrate others' work, keep history linear
git push origin feature/x        # then open a Pull Request for review
```

**Schema changes are migrations, not dashboard clicks.** Every change is a new timestamped SQL
file under `supabase/migrations/`, committed alongside the code that needs it:

```text
supabase/migrations/20260805000000_civicpulse_schema.sql
```

A collaborator gets an identical database by running that file in the SQL Editor of their own
Supabase project — schema, grants, RLS policies, storage bucket and seed rows in one shot. Because
migrations are ordered and immutable, the database has a reviewable history exactly like the code.

`CHANGELOG.md` records every change in reverse-chronological order, and `ROADMAP.md` tracks the
phased delivery plan, so project context survives across sessions and contributors.

**Secrets never enter Git.** `.env` holds only the Supabase URL and the anon (publishable) key,
which are meant to reach the browser. The service-role key exists only in the hosting platform's
secret store; `.env.example` documents the shape without any real values.
