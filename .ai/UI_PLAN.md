# Servygo Provider Web Portal — UI/UX Upgrade Plan

> Living checklist for the `servygo-provider-web` Next.js app.
> Scope: **authenticated provider web portal** for three personas
> (Provider-Individual, Provider-Organization, Worker-under-Org),
> mock-data only, no backend.
> Stack: Next.js 16 (App Router), React 19, Tailwind v4, TypeScript, Mapbox.
> Auth: demo OTP (`123456`) for email and SMS. Demo password: `mock-password`.
>
> **Source of truth:** [`SRS_servygo-service-provider-app_v1.0.docx`](../../servygo-knowledge/docs/00-source-docs/srs/SRS_servygo-service-provider-app_v1.0.docx)
> (web-adapted from the Flutter SRS — same FRs, web-shaped UI).
> **Reference benchmark:** [`servygo-customer-web/.ai/UI_PLAN.md`](../../servygo-customer-web/.ai/UI_PLAN.md).
> **Brand:** [`./brandguide.md`](./brandguide.md).

---

## Legend

- `[ ]` Not started
- `[~]` Scaffolded / placeholder in place — final UI still to come
- `[x]` Done
- `[!]` Blocked / needs decision

When a page is finished, change its checkbox to `[x]` and add the route +
the mock-data file it pulls from in the **Notes** column.

---

## Phase A — Foundation — DELIVERED ✅

> Shipped in one pass. `npm run build` is clean (41 routes), `npm run lint`
> is clean. All three personas can sign in with demo OTP `123456`, land on
> a branded dashboard, and walk the nav graph.

### What's live

- **Design system** — full Tailwind v4 `@theme` tokens (colors, fonts,
  radii, shadows, easing, keyframes) plus legacy `:root` aliases so no
  existing code broke. `next/font` wired via `src/app/fonts.ts`.
- **Auth layer (`src/lib/auth/`)** — types, constants, capability matrix,
  3-persona AuthProvider with demo OTP + invite redemption + persona
  switcher + shift toggle. Sessions persist in `localStorage`, OTP
  challenges in `sessionStorage`.
- **Mock data layer (`src/lib/mock/`)** — typed seeds for jobs, bids,
  availability, documents, earnings, reviews, messages, notifications,
  team, territories, invites, plus `mockDelay`/`maybeFail` helpers and
  `dashboardSnapshotFor(persona, userId)`.
- **Consent store (`src/lib/consent/`)** — essential / functional /
  analytics / marketing with `localStorage` persistence, cross-tab sync
  via `useSyncExternalStore`, and a gated `track()` hook.
- **UI primitives (`src/components/ui/`)** — Button, Input, Textarea,
  Select, Label, Field, Card (+ CardServygo), Checkbox, Radio, Switch,
  OtpInput, Badge, StatusDot, Skeleton, EmptyState, Avatar, Breadcrumbs,
  PriceTag, StarRating, PhotoUploader, DateTimePicker, Segmented, Tabs,
  Stepper, Countdown, DocumentStatusChip, Modal, Toast (viewport + bus).
- **Brand atoms (`src/components/brand/`)** — Logo, Eyebrow,
  SerifHeading.
- **System components (`src/components/system/`)** — PageTransition,
  OfflineBanner, ConsentBanner, BrandedError.
- **Auth components (`src/components/auth/`)** — AuthGate (guest-only /
  needs-onboarding / needs-app), AuthCard, SignOutButton.
- **App chrome (`src/components/app/`)** — role-aware Sidebar (+
  capability-filtered nav catalogue), TopBar (persona chip, search,
  shift toggle, notifications, profile menu), MobileBottomNav,
  ProfileMenu, PersonaSwitcher (dev-only), SafetyAlertButton (FAB +
  Modal), AppFooter.
- **Route groups** — `(auth)`, `(onboarding)`, `(app)`, `(legal)` each
  with its own layout + gating.
- **Root plumbing** — new `layout.tsx`, `page.tsx` (persona-aware
  splash + redirect), `not-found.tsx`, `error.tsx`, `global-error.tsx`,
  `loading.tsx`.

### Deviations from the original plan

| # | Change | Why |
|---|---|---|
| URLs | `/forgot` and `/reset` (not `/forgot-password` / `/reset-password`), `/verify` (not `/verify-otp`), `/market` as a dedicated peer of `/jobs` | Shorter canonical routes; keeps the URL bar calm. |
| Onboarding | `/onboarding` dispatches to the Individual branch (§2.B ✅) or Organization branch (§2.C ✅) by persona; workers keep a lightweight placeholder until §2.D ships | Branches + pending-verification waiting room are now the real flow; activation gate is a separate concern from onboarding completion. |
| Social auth | Google button wires through `signInWithProvider` inline; no separate `/auth-callback` yet | No real OAuth flow to land on. |
| Deprecation | Existing `/[role]/*` and `/auth/*` routes are **left in place, untouched**, alongside the new canonical paths | Additive Phase A — migration happens in Phase B/C once their replacements ship. |
| 2FA / biometric | Deferred | Not required for the demo; needs WebAuthn spike. |
| Mapbox | Deferred (`LocationPicker`, live-tracking map) | Token + domain setup required. |

---

## Three personas at a glance

| Persona | Who | How they enter | Scope |
|---|---|---|---|
| **Provider — Individual** | Solo operator (cleaner, detailer, driver, specialist) | `/register` → "Individual" path | Own jobs, own earnings, own documents, own payouts |
| **Provider — Organization** | Company admin / owner | `/register` → "Organization" path | All of individual + **team management**, worker scheduling, company earnings, bulk document oversight |
| **Worker (under Org)** | Field staff employed by an organization | **Invite-only** via `/invite/[token]` | Assigned jobs only, own availability, own photos, own ratings — **no** team, earnings, or payout access |

The three personas share the same app shell but the sidebar, dashboard,
and route list adapt via a `PortalRole` + `CapabilitySet` lookup (same
pattern the app already uses, cleaned up and extended).

### Capability matrix

| Capability | Individual | Organization | Worker |
|---|:---:|:---:|:---:|
| Accept / reject jobs | ✅ | ✅ | ✅ (assigned only) |
| Submit bids | ✅ | ✅ | ❌ (org bids on its behalf) |
| Update job status, upload evidence | ✅ | ✅ | ✅ |
| Messaging with customer | ✅ | ✅ | ✅ |
| View own earnings | ✅ | ✅ | ❌ (company pays directly) |
| Request payout | ✅ | ✅ | ❌ |
| Manage workers | ❌ | ✅ | ❌ |
| Assign jobs to workers | ❌ | ✅ | ❌ |
| Override worker availability | ❌ | ✅ | ❌ |
| Upload & manage documents | ✅ (own) | ✅ (company + worker roll-up) | ✅ (own) |
| Raise emergency / safety alert | ✅ | ✅ | ✅ |
| View performance & reviews | ✅ | ✅ (company + workers) | ✅ (own) |

---

## Route architecture (new)

Adopts the customer-web convention: route groups for layout isolation.
Paths prefixed ✅ are live today. Paths prefixed ⏳ are Phase B+.

```
app/
├─ (auth)/                        ← split-screen cream form + forest cover
│   ├─ login/                     ✅  (email/SMS OTP + Google + demo persona helper)
│   ├─ register/                  ✅  (persona picker → unified account form)
│   ├─ verify/                    ✅  (flow-aware: login | register | invite | reset)
│   ├─ forgot/                    ✅  (emits reset OTP)
│   ├─ reset/                     ✅  (new-password form post-OTP)
│   ├─ invite/                    ✅  (token lookup helper)
│   ├─ invite/[token]/            ✅  (worker invite landing + redeem)
│   └─ auth-callback/             ⏳  (not built — Google is inline)
│
├─ (onboarding)/                  ← slim wizard shell (logo + save-exit + content)
│   ├─ onboarding/                ✅  (Phase A placeholder with persona-aware Stepper)
│   └─ (individual | organization | worker | pending | rejected)/  ⏳  Phase B
│
├─ (app)/                         ← sidebar + topbar + mobile dock + safety FAB
│   ├─ dashboard/                 ✅  (KPI strip + Up next + inbox/docs roll-up)
│   ├─ jobs/                      ✅  (tabs + detail + bid composer + org
│   │                                   assign + reassignment log +
│   │                                   territory guardrail)
│   ├─ market/                    ~   (placeholder scaffold; richer map-forward
│   │                                   view → Phase C; `/jobs?tab=available`
│   │                                   is the canonical market today)
│   ├─ schedule/                  ✅  (weekly editor + blackouts + month
│   │                                   calendar + team heatmap [org] +
│   │                                   per-worker assign [org] + history)
│   ├─ messages/                  ~   (placeholder; chat → Phase C)
│   ├─ notifications/             ~
│   ├─ earnings/                  ✅  (wallet, transactions, job breakdown, payout, bank, company, worker read-only)
│   ├─ documents/                 ✅  (shelf, detail, new, replace, workers matrix)
│   ├─ compliance/                ✅  (expiry alerts)
│   ├─ team/                      ✅  (roster, invites, worker detail, schedule override, roles)
│   ├─ organization/              ~   (company profile — new)
│   ├─ performance/               ✅  (overview, reviews, metrics, flags, team board)
│   ├─ profile/                   ✅  (overview, edit, coverage + `ProfileSubnav`)
│   ├─ settings/                  ✅  (general, security, privacy, location,
│   │                                   notifications, delete-account + `SettingsSubnav`)
│   ├─ help/                      ✅  (FAQ + contact; `HelpShell`)
│   ├─ about/                     ✅  (mission/values — shares `HelpShell`)
│   └─ suspended/                 ✅  (compliance / platform suspension hub)
│
├─ (pending)/                     ← slim chrome; `AuthGate` needs-pending-verification
│   └─ pending-verification/      ✅  (shared `PendingVerificationScreen`; §2.21)
│
├─ (legal)/                       ← plain cream frame, no auth
│   └─ legal/
│       ├─ terms/                 ✅  (draft structured ToS)
│       ├─ privacy/               ✅  (draft PIPEDA-oriented sections)
│       ├─ cookies/               ✅  (ties to consent categories)
│       └─ worker-agreement/      ✅  (invited-worker relationship draft)
│
├─ maintenance/                   ✅  (`UtilityPageShell`)
├─ forbidden/                     ✅  (403 — `UtilityPageShell`)
├─ offline/                       ✅  (fallback + `offline/layout` metadata)
├─ not-found.tsx                  ✅
├─ error.tsx                      ✅  (wraps BrandedError)
├─ global-error.tsx               ✅
├─ loading.tsx                    ✅
└─ layout.tsx                     ✅  (fonts, AuthProvider, ToastViewport,
                                       OfflineBanner, ConsentBanner, skip-link)
```

Phase A is **additive**: the existing `/[role]/*` and `/auth/*` routes
still render untouched, alongside the new canonical paths. Deprecation
(redirect → canonical) happens in Phase B once the replacement
dashboards / jobs board / onboarding wizards have shipped real UI.

---

## 0. Foundation & Design System

Everything below depends on this section shipping first.

### 0.A Tokens, fonts, shells

| # | Task | Status | Notes |
|---|------|:------:|-------|
| 0.1 | Install fonts (Cormorant Garamond, Outfit) via `next/font` | `[x]` | `src/app/fonts.ts`; `--font-outfit` + `--font-cormorant` wired in root layout |
| 0.2 | Map full brand palette to Tailwind v4 `@theme` in `globals.css` | `[x]` | `globals.css` — full `@theme` (colors, radii, easing, animations) plus legacy `:root` aliases (`--forest`, `--cream`, …) so pre-existing components keep rendering |
| 0.3 | Global keyframes (levitate, breathe, fadeInUp, pulseDot, heroTextIn) | `[x]` | |
| 0.4 | Reduced-motion guards | `[x]` | `motion-safe:` gates on every keyframe use; explicit `prefers-color-scheme` handling deferred (cream theme only for now) |
| 0.5 | Serif heading base styles (H1–H6 use Cormorant, forest color) | `[x]` | via `SerifHeading` component + `font-serif` body default |
| 0.6 | Focus-visible audit (`--color-gold` ring, `[data-on-dark]` halo) | `[~]` | every primitive uses `focus-visible:outline-gold`; `[data-on-dark]` halo pending a dedicated audit pass in Phase G |
| 0.7 | Skip-link + `.sr-only` utility | `[x]` | skip-link in root `layout.tsx`, `sr-only` is Tailwind default |
| 0.8 | Root layout: fonts, providers, toast region, consent banner mount | `[x]` | `AuthProvider`, `ToastViewport`, `OfflineBanner`, `ConsentBanner`, skip-link |
| 0.9 | Auth shell layout (cream form column + forest cover column) | `[x]` | `(auth)/layout.tsx` — split-screen with ambient gold + leaf blurs |
| 0.10 | Onboarding wizard shell (sticky header + save-exit + content column) | `[x]` | `(onboarding)/layout.tsx`; full sidebar rail with readiness score lands with the wizards in Phase B |
| 0.11 | App shell layout (sidebar + topbar + mobile bottom nav + safety FAB) | `[x]` | `(app)/layout.tsx`; capability-filtered nav + persona-aware topbar |
| 0.12 | Page transition primitive (fade + subtle slide on route change) | `[x]` | `PageTransition` — `motion-safe:animate-[fadeInUp_...]`, respects reduced-motion |
| 0.13 | `loading.tsx` + `error.tsx` + `not-found.tsx` + `global-error.tsx` | `[x]` | branded at root; per-route-group variants land as routes need them |

### 0.B Mock data & auth layer

| # | Task | Status | Notes |
|---|------|:------:|-------|
| 0.14 | Mock auth context + role context (persisted in localStorage) | `[x]` | `src/lib/auth/{types,constants,capabilities,auth-provider}.tsx`; 3 personas (individual / company / worker), session in `localStorage`, pending OTP in `sessionStorage`, dev `PersonaSwitcher`, capability matrix with `can()`/`canAll()`/`canAny()`. `DEMO_OTP=123456`. |
| 0.15 | Mock API delay + error simulator helper | `[x]` | `src/lib/mock/delay.ts` — `mockDelay`, `maybeFail`, `uid` |
| 0.16 | Mock data files — see §**Mock data contracts** below | `[x]` | consolidated into `src/lib/mock/{types,seeds,index}.ts` with `dashboardSnapshotFor`, `unreadNotificationCount`, `unreadMessageCount`, `findJob` helpers |
| 0.17 | sessionStorage stores for draft state (wizards, filters, composer drafts) | `[~]` | session key / pending-challenge / persona-override / onboarding-draft constants defined in `src/lib/auth/constants.ts`; per-domain draft stores land as each wizard / filter panel ships |
| 0.18 | Mapbox wrapper (lazy client component, token from env) | `[ ]` | deferred to Phase C when live tracking + coverage polygons land |

### 0.C UI primitives (`components/ui/`)

Builds the same vocabulary as customer-web so any engineer moving
between apps has muscle memory.

| # | Component | Status | Notes |
|---|-----------|:------:|-------|
| 0.19 | `Button` (primary gold pill, ghost, outline, danger, sizes) | `[x]` | `cva` variants + Radix `Slot` for `asChild` |
| 0.20 | `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Field`, `Label` | `[x]` | all with `invalid` / error-message support via `Field` |
| 0.21 | `OtpInput` (6-digit, paste-aware) | `[x]` | keyboard nav + paste + `onComplete` auto-submit |
| 0.22 | `Card` + `CardServygo` (gold hover bar) | `[x]` | with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` |
| 0.23 | `Badge`, `StatusDot` (with `pulse-dot`) | `[x]` | Badge has 10 tones; `Pill` is the `rounded-pill` utility class used by Button/Badge |
| 0.24 | `Avatar`, `AvatarGroup` | `[x]` | uses `next/image` when `src` is provided; initials fallback otherwise |
| 0.25 | `Modal` (with built-in mobile bottom-sheet variant) | `[x]` | `useSyncExternalStore` mount gate, portal, Esc + scroll lock; dedicated `Drawer` lands with side panels in Phase C |
| 0.26 | `Toast` / viewport + bus | `[x]` | `toast({ tone, title, description })` + `<ToastViewport>` |
| 0.27 | `Tabs`, `Segmented`, `Stepper` | `[x]` | Pagination deferred (no paginated lists yet) |
| 0.28 | `Skeleton`, `EmptyState`, `BrandedError` | `[x]` | BrandedError doubles as the Phase-A `ErrorState` primitive |
| 0.29 | `Eyebrow`, `SerifHeading`, `Logo` wordmark | `[x]` | `SerifHeading` auto-styles `<em>` into gold italic |
| 0.30 | `StarRating` (read + write) | `[x]` | |
| 0.31 | `PhotoUploader` (drag-drop, multi, preview) | `[x]` | EXIF timestamp / GPS preservation still pending (FR-7.7) — queued for Phase C execution pages |
| 0.32 | `DateTimePicker` | `[x]` | native-input wrapper with brand styling |
| 0.33 | `LocationPicker` (Mapbox autocomplete + pin) | `[ ]` | deferred with 0.18 |
| 0.34 | `PriceTag`, `MoneyInput` | `[~]` | `PriceTag` done; `MoneyInput` ships with bid composer in Phase C |
| 0.35 | `Countdown` (accept-window + job timer) | `[x]` | `target` ISO + `onExpire`; compact mode for in-line cells |
| 0.36 | `DocumentStatusChip` (Pending / Verified / Expired / Expiring-soon) | `[x]` | |
| 0.37 | `CommandPalette` (global search: jobs, workers, customers) | `[ ]` | polish — Phase G |

### 0.D Shared chrome (`components/app/`)

| # | Component | Status | Notes |
|---|-----------|:------:|-------|
| 0.38 | `Sidebar` — icon + label left-align, role-aware sections | `[x]` | nav catalogue in `sidebar-nav.tsx`; filters per-persona via capability matrix; groups: Work / Finance / Compliance / Organization / Account; unread counts surface on Messages + Notifications. Collapsible (icon-only) variant deferred. |
| 0.39 | `TopBar` — persona chip, search, notifications bell, avatar menu, shift toggle | `[x]` | `ShiftToggle` flips `user.shiftActive` (FR-2.6); coverage-area selector moved to Profile in Phase B |
| 0.40 | `MobileBottomNav` — persona-aware top 5 | `[x]` | uses `mobileNavForPersona()` — Home / Jobs / Schedule / Earnings (or Team) / Profile |
| 0.41 | `Breadcrumbs` | `[x]` | primitive lives in `components/ui/breadcrumbs.tsx` |
| 0.42 | `Footer` (legal links, dark ink) | `[x]` | `AppFooter` — © + Terms / Privacy / Cookies / Help |
| 0.43 | `ConsentBanner` (PIPEDA-friendly, first visit) | `[x]` | `useSyncExternalStore`-driven; accept-all / essential-only / customize; wires into `consent-store.ts` |
| 0.44 | `RoleBadge` + demo-only `PersonaSwitcher` | `[x]` | persona chip in `TopBar`; `PersonaSwitcher` floats dev-only via `NEXT_PUBLIC_ENABLE_DEV_TOOLS` gate |
| 0.45 | `SafetyAlertButton` (global FAB on app shell) | `[x]` | FR-9.9 — floating red FAB with hold-to-confirm modal; always accessible inside `(app)` shell |

---

## 1. Authentication (FR-1.1 – FR-1.17)

Entry point for returning users. Demo OTP code is always `123456`.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 1.1 | Welcome / entry splash | `/` | `[x]` | client-side splash: shows logo while session hydrates → redirects to `/dashboard` (if authed) / `/onboarding` (if incomplete) / `/login` (guest) |
| 1.2 | Login (email or phone + password) | `/login` | `[~]` | Phase-A ships the OTP-first login (Email / Phone segmented) + Google stub; password sign-in tab ships with 2FA in Phase F |
| 1.3 | Login with OTP (passwordless default) | `/login` | `[x]` | default mode; sends user to `/verify?via=…` with a `demo OTP 123456` helper banner |
| 1.4 | OTP verification | `/verify` | `[x]` | flow-aware via `pendingChallenge.purpose`: `login` → `/dashboard`, `register` → `/onboarding`, `invite` → `/onboarding`, `reset` → `/reset`; 45 s resend cooldown |
| 1.5 | Forgot password | `/forgot` | `[x]` | identifier (email/SMS) form → emits `reset` OTP → `/verify` |
| 1.6 | Reset password | `/reset` | `[x]` | new-password form post-OTP (strength checklist deferred to Phase F security polish) |
| 1.7 | Worker invite landing | `/invite/[token]` | `[x]` | green-dominated welcome: company name + role + inviter pre-filled from `SEED_INVITES` → OTP-verified account creation; also `/invite` as a token-paste helper |
| 1.8 | Social login callback (Google / Apple) | `/auth-callback` | `[ ]` | not built — Google button on `/login` wires inline via `signInWithProvider("google")`. Build this when real OAuth lands. |
| 1.9 | Logout flow | inline (TopBar `ProfileMenu`) | `[x]` | `SignOutButton` clears session + redirects to `/login` |
| 1.10 | Biometric unlock prompt (optional, FR-1.17) | inline (WebAuthn stub modal) | `[ ]` | Phase F |

---

## 2. Registration & Onboarding (FR-1.1 – FR-1.4)

This is the "smooth process" the upgrade centres on. Three branches,
one shared base, one pending-review terminus. Full state machine in
§**Registration state machine** below.

### 2.A Shared account entry

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.1 | Account-type picker ("I'm joining as…") | `/register` | `[x]` | Segmented toggle: Individual / Organization. Secondary link: "I was invited by a company" → `/invite` lookup. |
| 2.2 | Base account (name, email, phone, password) | `/register` | `[x]` | merged into `/register` (single page vs. original two-step) — Field + PIPEDA consent checkbox + company block (conditional on Organization persona); FR-1.1 |
| 2.3 | Phone OTP verify | `/verify` | `[x]` | shared with 1.4 — `pendingChallenge.purpose === "register"` routes to `/onboarding` |

### 2.B Individual provider onboarding — DELIVERED ✅

Six-step wizard + review. Every step is persisted in `sessionStorage`
(`servygo.provider.onboarding.individual`) so a refresh mid-flow keeps
everything the user typed. The wizard chrome is shared with 2.C — one
`WizardShell` component renders the stepper, readiness rail, and
footer nav; each step page only contains its own body.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.4 | Step 1 — Profile | `/onboarding/individual/profile` | `[x]` | Photo upload, first/last, pronouns, primary language, 80-char headline, optional bio. Required fields: first + last + headline — FR-1.2 |
| 2.5 | Step 2 — Services offered | `/onboarding/individual/services` | `[x]` | Multi-select `ServiceChipGroup` (6 categories with icons + descriptions) + years-of-experience input |
| 2.6 | Step 3 — Coverage area | `/onboarding/individual/coverage` | `[x]` | `CoveragePicker` with address / city / region / postal + radius slider (2–75 km). Map-based `LocationPicker` deferred to Phase C |
| 2.7 | Step 4 — Documents | `/onboarding/individual/documents` | `[x]` | `DocUploadList` driven by `INDIVIDUAL_DOC_CATALOG` — each row shows label, required/optional chip, "why we need this" copy, upload control, expiry date input, remove. Per-file blob preview for the session — FR-1.3 |
| 2.8 | Step 5 — Payout setup | `/onboarding/individual/payout` | `[x]` | `BankForm` (holder + institution + transit + account last-4) with explicit Skip-for-now path. Stripe Connect swap-in is a 1-line change |
| 2.9 | Step 6 — Review & submit | `/onboarding/individual/review` | `[x]` | Card-per-section summary with inline Edit links. Submit flips `activationStatus` to `pending-verification` and routes to `/pending-verification` |

### 2.C Organization provider onboarding — DELIVERED ✅

Same wizard chrome as 2.B, with two meaningful additions: a dedicated
**Business identity** step and a **Workers step with per-worker
documents**. The org — not the worker — uploads each worker's ID and
background check, which is the legal reality for staffed companies and
aligns with the vetting contract in FR-1.3.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.10 | Step 1 — Business identity | `/onboarding/organization/business` | `[x]` | Logo upload, legal name, DBA, business number, HST/GST, business-type radio (sole-prop / partnership / corp / non-profit), public description, primary contact sub-form |
| 2.11 | Step 2 — Service categories & coverage | `/onboarding/organization/services` | `[x]` | Combined step — `ServiceChipGroup` + `CoveragePicker` on one page. Workers inherit categories from the org |
| 2.12 | Step 3 — Organisation documents | `/onboarding/organization/documents` | `[x]` | `ORG_DOC_CATALOG` — business registration, commercial liability insurance, HST/GST, WSIB letter (optional), primary-contact ID. "Admin reviews org + workers separately" info callout |
| 2.13 | Step 4 — Workers (seed roster) | `/onboarding/organization/workers` | `[x]` | Inline multi-row form. **Each `WorkerRow` carries its own `DocUploadList` for the baseline worker docs (ID + criminal check, driver's licence optional).** Empty-state CTA + per-row N/M docs badge. Workers land as Invited · Inactive until admin verifies each set |
| 2.14 | Step 5 — Payout setup | `/onboarding/organization/payout` | `[x]` | Company bank via `BankForm` + default worker/org commission split slider (50/50 – 90/10). Skip-for-now path intact |
| 2.15 | Step 6 — Review & submit | `/onboarding/organization/review` | `[x]` | Card-per-section summary including per-worker doc counts. Submit flips `activationStatus: pending-verification` and the org's `verificationStatus` to `pending`; redirects to `/pending-verification` |

### Foundations added for Sections 2.B / 2.C

- **`src/lib/auth/types.ts`** — added `ActivationStatus = "onboarding" | "pending-verification" | "active" | "rejected" | "suspended"` on `AuthUser`, plus `activationNote` for admin rejection/suspension copy and `onboardingSubmittedAt` for the timeline in the waiting room.
- **`src/lib/auth/auth-provider.tsx`** — `register()` / `acceptInvite()` seed fresh users as `activationStatus: "onboarding"`; `completeOnboarding()` now flips to `pending-verification` (unless the session was already `active`, so demo/persona-switch accounts stay walkable); new `setActivationStatus(status, note?)` helper powers the dev-only "simulate admin verdict" in the pending page.
- **`src/lib/onboarding/types.ts`** — typed draft shapes (`IndividualDraft`, `OrganizationDraft` + sub-shapes `OrgBusinessDraft`, `OrgWorkerDraft`, `DocumentDraft`, `CoverageDraft`, `ServicesDraft`, `BankDraft`).
- **`src/lib/onboarding/draft-store.ts`** — thin `sessionStorage` wrapper (`loadDraft` / `saveDraft` / `patchDraft` / `clearDraft`), one key per branch.
- **`src/lib/onboarding/steps.ts`** — `INDIVIDUAL_STEPS` and `ORGANIZATION_STEPS`, each with `complete(draft)` predicates that double as the source of truth for the stepper, the readiness score, and the Review page's submit gate. Helpers: `stepsFor`, `currentStepIndex`, `readinessScore` (required steps weight double), `canSubmit`.
- **`src/lib/onboarding/documents.ts`** — three doc catalogues (`INDIVIDUAL_DOC_CATALOG`, `ORG_DOC_CATALOG`, `WORKER_DOC_CATALOG`) each with label, rationale, required flag, optional expiry hint; plus `REQUIRED_*_DOCS` sets consumed by the step validators.
- **`src/lib/onboarding/registration-provider.tsx`** — `<RegistrationProvider branch>` + `useRegistration()` / `useIndividualRegistration()` / `useOrganizationRegistration()` hooks. `submit()` persists `submitted: true`, projects useful fields (name, org summary) onto the `AuthUser`, and calls `completeOnboarding()` in one shot.
- **Shared components** (`src/components/onboarding/*`):
  - `WizardShell` — header + readiness rail + per-step link list
  - `StepNav` — footer Back / Continue with auto-gate from `step.complete(draft)`
  - `ServiceChipGroup` — 6-category picker with icons + descriptions, plus `categoryLabel()` used by review screens
  - `CoveragePicker` — address + city + postal + radius slider
  - `DocUploadRow` + `DocUploadList` — the "why we need this" + upload + expiry + remove row reused by the individual docs step, the org docs step, *and* each worker row in 2.13
  - `SinglePhotoUploader` — circle (profile photo) / square (org logo) variants
  - `BankForm` — Canadian-format institution + transit + account last-4
  - `WorkerRow` — expandable row for 2.13 that bundles identity fields, invite note, and the per-worker `DocUploadList`; surfaces a live `N/M docs` badge so admins see at a glance which workers are ready

### 2.E Outcomes — pending-verification waiting room delivered

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.21 | Pending verification waiting room | `/pending-verification` (alias `/onboarding/pending`) | `[x]` | `PendingVerificationScreen` — same UI as before. Canonical route: `(pending)/pending-verification` + `AuthGate` mode `needs-pending-verification`; legacy `/onboarding/pending` kept. Dev simulate card unchanged |
| 2.22 | Rejection / resubmit screen | (inline on 2.21) | `[~]` | Rejection state renders on the same page with admin note + link back to the relevant step. Dedicated screen stays open for Phase C if richer copy is needed |
| 2.23 | Approved celebration | toast + dashboard banner | `[x]` | Toast fires from the review page on submit; `ActivationBanner` shows permanent "Inactive — verification in progress" / "Verification rejected" on every `(app)` page until admin approves |

### Activation-status banner (app shell)

- **`src/components/app/activation-banner.tsx`** — sticky strip below the top bar in `(app)/layout.tsx`. Three tones:
  - **pending-verification** — warning yellow, clock icon, "Inactive — verification in progress", link to `/pending-verification`
  - **rejected** — danger red, alert icon, shows `activationNote`, link to `/pending-verification`
  - **suspended** — danger red, alert icon, fallback copy + admin note
- Hidden entirely when `activationStatus === "active"` or `"onboarding"`.

### AuthGate upgrade

- New `needs-pending` mode for the waiting-room route.
- `needs-onboarding` now routes post-submit users to `/pending-verification` (and whitelists `/onboarding/pending` + `/pending-verification`) so review submit lands in the waiting room.
- `/onboarding` dispatcher auto-redirects to `individual/profile` or `organization/business` based on `user.persona`; workers still see a lightweight placeholder (2.D will replace in Phase B follow-up).

### Key decisions / deviations from the original plan

- **Single composed step 2.11 (services + coverage)** for the organisation branch — SRS kept them separate, but coverage here is a 3-field form, and bundling them halves the org flow's perceived length without cutting fields.
- **`DocumentKind` reused** — avoided inventing a parallel enum by mapping onboarding doc requirements onto the existing `DocumentKind` union. Mapping `business-licence` covers "business registration", `vehicle-registration` is used as the WSIB slot until a `wsib` kind is added.
- **Activation ≠ onboarding completion.** `onboardingComplete: true` simply means the wizard was submitted; `activationStatus: active` is a separate admin-controlled gate. This lets users explore the app in read-only Inactive mode (matching the user requirement "once onboard user will show inactive, only after admin does document verification provider or worker will show active") without second-guessing their place in the funnel.
- **Per-worker docs uploaded by the org admin**, not the worker. Codified in `WorkerRow` + an info callout on the Workers step. The worker's own 2.D flow (Phase B next) will surface these docs read-only with expiry reminders.
- **Existing `/onboarding/provider-*` legacy pages left intact** under `src/app/onboarding/*` (un-grouped). They remain addressable for anyone still bookmarking them; the canonical flow is now the `(onboarding)/onboarding/*` routes in the route group.

### 2.D Worker onboarding (invite-only)

Workers never see `/register`. They arrive on `/invite/[token]` and are
walked through a short personalised flow.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.16 | Invite acceptance + password creation | `/invite/[token]` → `/verify` | `[x]` | **Phase A**: the landing + OTP-verified claim flow is live — banner shows "You're joining **{Org}** as a **{Title}**" from `SEED_INVITES`. The password-creation step merges with this screen. Phase B adds the profile/availability/consents sub-steps. |
| 2.17 | Profile (photo, pronouns, language) | `/onboarding/worker/profile` | `[ ]` | Phase B |
| 2.18 | Availability seed (weekly grid) | `/onboarding/worker/availability` | `[ ]` | Phase B — FR-2.1 / FR-2.2 |
| 2.19 | Consents (location tracking, background GPS, emergency alerts) | `/onboarding/worker/consents` | `[ ]` | Phase B — FR-1.14, FR-7.12 |
| 2.20 | Welcome / "You're in" | `/onboarding/worker/done` | `[ ]` | Phase B |

> **Documents for workers** are uploaded on the company branch by the
> org admin; a worker sees read-only status in their own `/documents`
> page and a banner if anything is expiring.

### 2.E Shared onboarding outcomes

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 2.21 | Pending verification waiting room | `/pending-verification` | `[x]` | See **§2.D Outcomes** table — canonical route + `PendingVerificationScreen` |
| 2.22 | Rejection / resubmit screen | `/onboarding/rejected` | `[ ]` | Phase B — FR-1.4 |
| 2.23 | Approved celebration (inline) | toast + dashboard banner | `[ ]` | Phase B |

---

## 3. Dashboard / Overview (FR-10 performance-at-a-glance)

Role-aware home. Same route, three layouts.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 3.1 | Dashboard — Worker view | `/dashboard` | `[~]` | Phase-A skeleton live: persona chip + KPI strip (today jobs, week net, rating, pending docs) + Up-next job cards + Inbox & docs roll-up. Sourced from `dashboardSnapshotFor("worker", …)`. Full hero/map/timer lands in Phase C. |
| 3.2 | Dashboard — Individual provider view | `/dashboard` | `[~]` | Phase-A skeleton live: same shell with `buildKpis("individual", …)` (bids-in-flight + week gross). Charts + pipeline funnel land in Phase C. |
| 3.3 | Dashboard — Organization view | `/dashboard` | `[~]` | Phase-A skeleton live: `buildKpis("company", …)` (active jobs, week revenue, team size, open invites). Roster heatmap + live-map mini preview land in Phase E. |
| 3.4 | Persona preview (mock-mode only) | dev `PersonaSwitcher` FAB | `[x]` | swaps the authed persona via `switchPersona()` without re-login; hidden behind `NEXT_PUBLIC_ENABLE_DEV_TOOLS` |

---

## 4. Availability & Schedule (FR-2) — DELIVERED ✅

> Shipped in one pass. All six routes are live, lint is clean, build is
> clean, every persona can walk the tab-bar (Weekly · Calendar · Blackouts
> · Team [org] · History) and the org-only pages redirect individuals /
> workers back to `/schedule`.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 4.1 | Weekly availability editor | `/schedule` | `[x]` | 30-min × 7-day grid with click + drag paint, 4 starter templates, auto-accept switch, travel-radius slider, live readout per weekday, readiness sidebar, unsaved-changes banner, toast on save; FR-2.3 |
| 4.2 | Blackout dates | `/schedule/blackouts` | `[x]` | List with Upcoming / Active / Past badges + inline remove; right-rail form (start / end / optional reason) + roll-up stats; FR-2.4 |
| 4.3 | Calendar view | `/schedule/calendar` | `[x]` | Self-navigating month grid (prev / next / Today). Overlays: leaf dot for weekday availability, sand tint for blackouts, forest chips for scheduled jobs (+ overflow counter); legend + upcoming blackouts sidebar |
| 4.4 | Org: Worker schedule board | `/schedule/workers` | `[x]` | Org-only (capability-gated with redirect). Workforce × weekdays heatmap, intensity = hours available that day, per-row "Edit" opens 4.5; top-of-page stats (workers / active / hours-per-week / avg) + status roll-up; FR-2.2 |
| 4.5 | Org: Assign schedule template | `/schedule/workers/[workerId]/assign` | `[x]` | Template picker + fine-tune WeekGrid + auto-accept + travel radius. Writes audit entries with both `actorId` (admin) and `subjectId` (worker) so the event shows up as "Priya updated Marcus" in 4.6 |
| 4.6 | Availability change log | `/schedule/history` | `[x]` | Iconified audit list with relative timestamps. Me / Team segmented toggle for org admins; auto-scoped to self for individuals + workers; FR-2.8 |

### Foundations added for Section 4

- **`src/lib/mock/availability.ts`** — a standalone module with typed
  `AvailabilityTemplate`, `AvailabilityChangeEvent`, four starter templates
  (`Weekdays 8-5`, `Extended weekdays`, `Weekend focus`, `Evenings &
  weekends`), per-user seeds for every demo account + all three workers,
  a 6-event seed history, plus readers (`getAvailabilityFor`,
  `getTeamAvailability`, `getAvailabilityHistory`, `listTemplates`,
  `minutesPerWeekday`, `totalWeeklyHours`) and writers
  (`saveAvailability`, `addBlackout`, `removeBlackout`, `applyTemplate`,
  `logAvailabilityChange`) that persist to `sessionStorage`. Also exports
  shared formatters (`formatTime`, `formatDateRange`, `WEEKDAY_SHORT`,
  `WEEKDAY_LONG`). Wired into `@/lib/mock` barrel.
- **`src/components/schedule/`** — reusable schedule primitives:
  - `ScheduleTabs` — capability-aware sticky tab bar rendered in the
    layout, drops the Team tab for non-org personas.
  - `WeekGrid` — pointer-based drag-to-select 7×n editor. Collapses
    contiguous slots to `AvailabilityWindow`s on pointer-up. Supports
    read-only mode + optional booked-job overlays.
  - `TemplatePicker` — card grid of starter templates with h/week hint
    and active state.
  - `ScheduleSummary` — right-rail readiness panel (hours/week, mini-bars
    per day, travel radius, auto-accept, blackout count).
  - `BlackoutList` — rendered in both the editor sidebar and the
    dedicated page; inline remove handler + empty state.
  - `TeamHeatmap` — workforce × weekdays matrix with intensity cells.
  - `MonthCalendar` — self-navigating month grid with availability +
    blackout + job overlays.
- **`(app)/schedule/layout.tsx`** — shared heading, mock-data badge, and
  the tab bar; each sub-page inherits the chrome.

### Key decisions

- 30-minute slot granularity (not 60) so users can publish "8 am - 1:30 pm"
  without squeezing. Grid height is tuned at 6rem/half-hour (24 px) —
  paintable on desktop, still usable on mobile (horizontal scroll).
- Writes flow through a single `saveAvailability` that auto-merges
  overlapping / adjacent windows on the same weekday, so the store stays
  clean no matter how the user paints.
- Every mutation also calls `logAvailabilityChange(...)` so the audit
  trail is always in sync — no separate "remember to log this" burden on
  callers.
- Blackout dates are stored as full ISO timestamps so the calendar view
  can do precise intersection tests across multi-day ranges.
- Org gating (`availability.manageTeam`) is enforced in two places: the
  `ScheduleTabs` filter hides the Team tab from non-orgs, and the
  page-level `useEffect` calls `router.replace("/schedule")` if a worker
  or individual navigates directly to `/schedule/workers[/*]`.

### Deviations from the original plan

- Capability `availability.manageTeam` was already in the matrix from
  Phase A — no capability additions needed.
- The "Org: Assign schedule template" page doubles as the full weekly
  override surface (one page, not two) since the template picker + grid
  coexist happily; this also means `/team/[workerId]` can link straight
  here in Phase E.
- The weekly editor's optional "booked-job overlays" prop is in place on
  `WeekGrid` but not yet wired up — job time-of-week math lands in
  Phase C alongside `/jobs`.

---

## 5. Jobs — Queue, Bidding, Assignment (FR-3, FR-4, FR-6) — DELIVERED ✅

### Shared domain components (delivered)

- `JobStatusBadge`, `BidStatusChip` — canonical tone/label mapping via
  `mock/jobs.ts` (`statusTone`, `statusLabel`, `bidStatusTone`).
- `JobListCard` — scannable card with category, schedule, address,
  duration, price/quote chip, and optional accessory slot. Used on the
  index, the "My bids" list, and dashboard rails.
- `JobDetailHero` — top-of-detail layout with three stat tiles (when /
  where / budget), masked-customer strip, and description body.
- `JobActionRail` — sticky right-rail rendering per-status CTAs, gated
  by persona (e.g. org-only "Assign to worker" / "Reassign").
- `BidComposer` — inline submit + edit mode, competing-bid rail, 10 %
  deposit notice (FR-6.9), withdraw path.
- `AcceptRejectBar` — live 5-minute `Countdown`, confirmation modal,
  typed reject reasons (schedule conflict / out-of-area / price / skills
  / other) matching FR-3.5 + FR-3.6.
- `TerritoryGuardBanner` — soft 403 banner used on `/jobs/out-of-territory`
  and reusable inline above any detail view.
- `JobsTabs` — persona-aware tab bar with capability filtering (workers
  never see "Available" / "My bids").

### Mock data extensions (`src/lib/mock/jobs.ts`)

- Expanded the seed set by six jobs (`job_007` – `job_012`) so every
  tab has non-empty states: fresh bidding, open-market, scheduled-for
  a worker, en-route, cancelled, completed.
- Added three extra bids covering pending / accepted / multi-bidder
  scenarios so the detail page's bid list is interesting out of the box.
- `sessionStorage` overlays for jobs + bids + reassignments keep state
  consistent across reloads within a demo session; the underlying seed
  arrays are never mutated in-place.
- Public writers: `placeBid`, `modifyBid`, `withdrawBid`, `acceptOffer`,
  `rejectOffer`, `markEnroute`, `markInProgress`, `markCompleted`,
  `cancelJob`, `assignJobToWorker`.
- `rankWorkersForJob` — synthetic matcher (rating × category × distance
  + conflict heuristic) that gives the Assign page something realistic
  to render until the server-side match engine lands (FR-4.1).
- `jobsForPersona` + `JOB_TABS` + `filterJobsByTab` are the single source
  of truth for what each persona sees on each tab; `dashboardSnapshotFor`
  and all `/jobs/*` pages route through these helpers.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 5.1 | Jobs index (tabs: Available / Offered / Upcoming / In Progress / Completed / Cancelled / Bids) | `/jobs` | ✅ | Tab state in `?tab=`, category quick-filter + search, per-tab empty copy, persona-aware default tab (workers open on "Upcoming", everyone else on "Available"). |
| 5.2 | Job detail | `/jobs/[id]` | ✅ | `JobDetailHero` + `LocationCard` (map placeholder + open-in-Maps) + bid panel (FR-6.5) + photos grid + action rail. |
| 5.3 | Accept confirm | inline modal from `/jobs/[id]` | ✅ | Delivered via `AcceptRejectBar` for `offered` jobs. Accept modal spells out the cancellation-penalty notice. |
| 5.4 | Reject with reason | inline modal | ✅ | Custom radio group (FR-3.6) with "Other" → optional textarea. |
| 5.5 | Bid composer (OpenBit mode) | `/jobs/[id]/bid` | ✅ | `$` prefix input, note textarea, competing-bid rail showing lowest-bid hint, 10 % deposit notice. Redirects back to detail on submit. |
| 5.6 | Bid status detail | `/jobs/[id]/bid/[bidId]` | ✅ | Renders `BidComposer` in edit mode for `pending` bids; terminal-state summary otherwise. |
| 5.7 | My bids list | `/jobs/bids` | ✅ | Active / Past sub-tabs, per-row status chip, jump-to-job + manage buttons. Hard-gated so workers see a friendly "bidding isn't your role" message. |
| 5.8 | Org: Assign to worker | `/jobs/[id]/assign` | ✅ | Ranked `WorkerMatch` list with reason/conflict chips, optional internal note, full reassignment log side-rail, re-direct on non-admin personas. |
| 5.9 | Reassignment log (internal) | `/jobs/[id]/reassignments` | ✅ | Numbered timeline of `ReassignmentEntry`s, masked behind `jobs.assignToWorker`. |
| 5.10 | Territory guardrail page | `/jobs/out-of-territory` | ✅ | `TerritoryGuardBanner` + explanation card; accepts `?job`/`?distance`/`?radius` query params so callers can deep-link with context. |

### Notes & follow-ups

- The detail-page photo grid currently uses plain `<img>` with an
  explicit lint override — we'll swap to `next/image` once real URLs and
  dimensions come back from the API.
- "Open offer" accept currently redirects to `#respond` on the detail
  page rather than a standalone modal route, which keeps everything on
  one URL and lets deep-links like `/jobs/<id>#respond` re-surface the
  banner naturally.
- `/market` still renders the Phase-A placeholder — Section 5 treats
  the "Available" tab as the canonical market view, and `/market` will
  graduate to a map-forward variant in Phase C.

---

## 6. Job Execution & Tracking (FR-5, FR-7)

State machine: **Scheduled → En Route → Arrived → In Progress →
Awaiting Customer Confirm → Completed** (FR-5.1). Location tracking
active only during `En Route` and `In Progress` (FR-7.1, FR-7.11).

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 6.1 | Live job cockpit | `/jobs/[id]/track` | `[x]` | sticky `JobStateMachineBar`, route preview card, live work timer (FR-7.4), masked-call customer card, in-cockpit chat rail, evidence shortcuts, tracking notice |
| 6.2 | Before photos | `/jobs/[id]/photos/before` | `[x]` | `PhotoEvidenceWorkspace`, min 2 photos, per-photo timestamp + mock GPS (FR-7.5, FR-7.7) |
| 6.3 | After photos | `/jobs/[id]/photos/after` | `[x]` | shared workspace; FR-7.6 |
| 6.4 | Mark completed | `/jobs/[id]/complete` | `[x]` | completion notes (FR-7.8), evidence gate (≥ 2 before + 2 after), ack checkbox, flips job → `awaitingConfirm` |
| 6.5 | Awaiting customer confirmation | `/jobs/[id]/awaiting-confirm` | `[x]` | 24h countdown to auto-confirm, timeline explainer, nudge + demo-confirm controls (FR-5.2) |
| 6.6 | Cancel accepted job | `/jobs/[id]/cancel` | `[x]` | reason picker, time-bucketed policy preview + $ penalty, type-to-confirm (FR-3.11) |
| 6.7 | Multi-job route optimization | `/jobs/route-plan` | `[x]` | today's scheduled/in-flight jobs, nearest-neighbour suggestion, distance deltas, "apply suggested order" switch, SVG route preview (FR-13) |
| 6.8 | Offline-mode badge + sync queue | inline TopBar | `[x]` | `OfflineSyncBadge` reads `navigator.onLine` + `useSyncQueue`, drawer with queued actions + drain control (FR-7.9 web parity) |

**Data layer extensions (`src/lib/mock/`):**

- `JobStatus` gained `arrived` + `awaitingConfirm`; `Job` gained
  `arrivedAt`, `workStartedAt`, `awaitingConfirmAt`, `autoConfirmAt`,
  `pausedAt`/`pausedMs`, `completionNotes`, `cancellation*`, and typed
  `beforePhotos` / `afterPhotos` (`JobPhoto[]`).
- New writers: `markArrived`, `markInProgress` (stamps `workStartedAt`),
  `pauseJob`, `resumeJob`, `markAwaitingConfirm`, `customerConfirm`,
  `cancelJobWithReason`, `saveJobPhotos`, `saveCompletionNotes`.
- New helpers: `EXECUTION_STEPS`, `executionStepIndex`, `isTrackingActive`,
  `workElapsedMs`, `cancellationPolicyTier`, `cancellationPenaltyAmount`,
  `jobsForDay`, `routePlanForUser`, `applyRouteOrder`, `getDayRouteOrder`.
- `src/lib/mock/offline-queue.ts` hosts the FR-7.9 mock queue + the
  `useSyncQueue` React subscription used by the TopBar badge.
- Seeds: added `job_013` (in-progress today), `job_014`
  (awaiting-confirm today with completion notes), `job_015` (scheduled
  later today) — all assigned to `usr_prov_wrk_001` so the cockpit +
  route plan light up immediately in demo mode.

---

## 7. Messages & Communication (FR-9.6 – FR-9.8)

**Booking rule:** Customer threads are tied to `jobId`. They appear in the
inbox only while the job is **not** `completed`, `cancelled`, or `disputed`.
After completion (or cancel / dispute), the thread drops from `/messages`
and `/messages/[bookingId]` shows a **Messaging closed** card (no chat
history in the mock). Internal **team** threads use `/messages/thread/[threadId]`
and are unchanged by booking lifecycle.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 7.1 | Conversations list | `/messages` | `[x]` | Segments All / Unread / Active bookings; search; `MessagesInboxPanel` |
| 7.2 | Thread view | `/messages/[bookingId]` | `[x]` | `MessagingWorkspace` — 3-column desktop (inbox strip / chat / job rail); mobile back to inbox; FR-9.7 text + image attachments; `systemLabel` pills |
| 7.2b | Team thread | `/messages/thread/[threadId]` | `[x]` | Same chat shell without job rail; org + worker (`messages.team`) |
| 7.3 | Masked call modal | shared | `[x]` | `MaskedCallModal` — FR-7.10; used by cockpit + full workspace |
| 7.4 | Quick replies | sheet | `[x]` | `QuickRepliesDrawer` — On my way / Arrived / Complete prompt (FR-9.8) |

**Mock layer:** `src/lib/mock/messages.ts` — `isBookingMessageable`,
`customerThreadsForInbox`, `inboxForPersona`, `sendChatMessage`,
`markThreadRead`, `canOpenBookingMessenger`, `bookingMessagingClosedReason`,
`inboxThreadHref`, `canOpenTeamMessenger`. `unreadMessageCount(persona,
userId)` in `index.ts` now sums unread rows for the sidebar badge.

---

## 8. Earnings & Payouts (FR-8)

Workers see read-only own earnings (company pays them directly — per
user-types doc). Individual and Organization providers see full wallet
+ payout flow.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 8.1 | Earnings overview | `/earnings` | `[x]` | `walletSnapshot`, period chips via `ledgerInPeriod`, `last7DayBars`, pending/cleared; worker: `workerTipsTotal` / `workerPaidOutTotal`; mock `src/lib/mock/earnings.ts` + `seeds.ts` |
| 8.2 | Transactions (grouped by month) | `/earnings/transactions` | `[x]` | Segments + job filter; `ledgerForUser`; month groups |
| 8.3 | Per-job earnings breakdown | `/earnings/jobs/[id]` | `[x]` | `jobEarningsBreakdown` — gross/fees/tips/net + entry list |
| 8.4 | Request payout | `/earnings/payout` | `[x]` | `payoutFeePreview`, `MIN_PAYOUT_CAD`, bank confirm; `requestPayout` → sessionStorage |
| 8.5 | Payout history | `/earnings/payouts` | `[x]` | `payoutsForUser`; statuses inc. processing/failed |
| 8.6 | Bank account management | `/earnings/bank` | `[x]` | `getBankAccount` / `saveBankAccount` (localStorage stub); verified toggle |
| 8.7 | Org: Company financial dashboard | `/earnings/company` | `[x]` | `companyWorkerRollup`; CSV export stub; gated `earnings.viewCompany` |
| 8.8 | Worker read-only earnings | `/earnings/read-only` | `[x]` | Paid-by-company copy + tips / paid-out helpers; worker-only route |

---

## 9. Documents & Compliance (FR-12)

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 9.1 | Documents shelf | `/documents` | `[x]` | Sections via `groupDocumentsForShelf`; `DocumentStatusChip`; mock `src/lib/mock/documents.ts` + `seeds.ts` |
| 9.2 | Document detail | `/documents/[id]` | `[x]` | Preview, expiry, renewal CTA (owner), `decisionLog`; ACL `documentByIdForUser` |
| 9.3 | Upload new document | `/documents/new` | `[x]` | Kind picker, `PhotoUploader`, metadata, PRV-01 checkbox; `saveNewDocument` → localStorage |
| 9.4 | Replace / re-upload | `/documents/[id]/replace` | `[x]` | Guided copy + `replaceDocument` (pending-review) |
| 9.5 | Expiry alerts | `/compliance/alerts` | `[x]` | `complianceAlertsForUser` (60/30/7/expired); ack + snooze in localStorage |
| 9.6 | Org: Workers' document roll-up | `/documents/workers` | `[x]` | `workerDocumentMatrix`; `documents.manageOrg`; filters missing / expiring |
| 9.7 | Suspension banner | global | `[x]` | `ComplianceSuspensionBanner` in `(app)/layout` when `firstExpiredDocument` (FR-12.3 mock) |

---

## 10. Ratings & Performance (FR-10, FR-11 visibility)

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 10.1 | Performance overview | `/performance` | `[x]` | `performanceSnapshotForUser`, `tierProgramLabel`, KPI strip, 6-mo bar trend, recent reviews; `src/lib/mock/performance.ts` |
| 10.2 | Reviews list | `/performance/reviews` | `[x]` | `ratingsForProvider`, star filter, job title via `jobTitleForRating`; `submitReviewResponse` → localStorage |
| 10.3 | Metrics deep-dive | `/performance/metrics` | `[x]` | `monthlyPerformanceTrend` table (MoM) |
| 10.4 | Risk flags & disputes visible to me | `/performance/flags` | `[x]` | `riskFlagsForUser`, `SEED_RISK_FLAGS`; stages + appeal copy (FR-11.4) |
| 10.5 | Org: Team performance board | `/performance/team` | `[x]` | `teamPerformanceBoard`, sort controls; company-only (`notFound` otherwise) |

---

## 11. Notifications & Safety (FR-9, FR-9.9)

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 11.1 | Notification center | `/notifications` | `[~]` | Phase-A placeholder live; Phase F — Segmented (All / Unread / Jobs / Payouts / Compliance / System); bucketed Today / Yesterday / Older; mark-all-read |
| 11.2 | Notification preferences | `/settings/notifications` | `[x]` | Channel × topic matrix (mock); link to `/notifications`; quiet hours → Phase G |
| 11.3 | Emergency safety alert page | `/safety` | `[ ]` | Phase F — dedicated page (log + explainer). Phase A ships the **global FAB** + confirm modal (below). |
| 11.4 | Safety alert confirm modal | global FAB | `[x]` | `SafetyAlertButton` + Modal live inside `(app)` shell; accessible, Esc to cancel, fires mock "alert sent" toast — FR-9.9 |

---

## 12. Team & Workforce — Organization only (FR-1 invites, FR-2.2)

The "individual workers under the organization" piece of your brief.

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 12.1 | Team roster | `/team` | `[x]` | `teamRoster` + `filterRoster`; company-only `TeamShell` (`notFound` otherwise); mock `src/lib/mock/team.ts` |
| 12.2 | Invite new worker | `/team/invite` | `[x]` | `createInvite`, `invitePreviewBody`; optional SMS channel; link to bulk |
| 12.3 | Invite (bulk CSV) | `/team/invite/bulk` | `[x]` | `parseBulkInviteText`, `submitBulkInvites` |
| 12.4 | Pending invites | `/team/invites` | `[x]` | `pendingInvitesTable`, `resendInvite`, `revokeInvite`; merge seed + localStorage |
| 12.5 | Worker detail | `/team/[workerId]` | `[x]` | `WorkerActionRail`; today jobs, docs, availability summary, `workerPerformanceBundle` |
| 12.6 | Worker schedule (override) | `/team/[workerId]/schedule` | `[x]` | `applyTemplate`, `saveAvailability`, `logAvailabilityChange` (FR-2.2) |
| 12.7 | Worker performance | `/team/[workerId]/performance` | `[x]` | Snapshot + mini trend + latest reviews |
| 12.8 | Worker documents | `/team/[workerId]/documents` | `[x]` | `workerDocumentsSummary`; `recordDocReplacementRequest` |
| 12.9 | Suspend / reactivate | `/team/[workerId]/suspend` | `[x]` | `setWorkerSuspended`, `getSuspendMeta`, `reactivateWorker` |
| 12.10 | Remove worker (with exit checklist) | `/team/[workerId]/remove` | `[x]` | `workerExitChecklist`, `markWorkerRemoved` |
| 12.11 | Roles & permissions editor | `/team/roles` | `[x]` | `teamRolesEffective`, `saveTeamRoleScopes`; `DEFAULT_TEAM_ROLES` |

---

## 13. Profile & Settings

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 13.1 | Profile overview | `/profile` | `[x]` | Identity card, stats, documents roll-up, coverage snippet; `documentsForScope` + `performanceSnapshotForUser` |
| 13.2 | Edit profile | `/profile/edit` | `[x]` | `patchUser` + `SinglePhotoUploader`; pronouns/headline/language in `profile-settings` mock; email read-only |
| 13.3 | Coverage & services | `/profile/coverage` | `[x]` | Service categories + seed territory labels (no polygon editor); `saveCoveragePreferences` |
| 13.4 | Settings — general | `/settings` | `[x]` | Language, theme, timezone, reduced motion → `generalSettings` localStorage |
| 13.5 | Settings — security | `/settings/security` | `[x]` | 2FA/biometric toggles, mock sessions, recovery codes, password reset toast |
| 13.6 | Settings — privacy | `/settings/privacy` | `[x]` | `setConsent` categories, background-tracking flag, export request; delete → link to 13.9 |
| 13.7 | Settings — location tracking | `/settings/location-tracking` | `[x]` | Acknowledgement + job tracking toggle; FR-7.12 split from analytics |
| 13.8 | Settings — notifications | `/settings/notifications` | `[x]` | Matrix + inbox link (see 11.2) |
| 13.9 | Settings — delete account | `/settings/delete-account` | `[x]` | `countBlockingJobsForDeletion`, reason, `DELETE` phrase, 14-day grace mock |
| 13.10 | Help / FAQ | `/help` | `[x]` | Category cards + `<details>` FAQ + contact CTA |
| 13.11 | Contact support | `/help/contact` | `[x]` | Topic, optional job id, `PhotoUploader`, `createSupportTicket` id |
| 13.12 | About | `/about` | `[x]` | Mission, values, milestones; `HelpShell` + sidebar `/about` match |

---

## 14. Legal

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 14.1 | Privacy policy | `/legal/privacy` | `[x]` | Draft sections (collection, use, sharing, retention, rights); `LegalEffectiveDate`; `metadata` — counsel review before launch |
| 14.2 | Terms of service | `/legal/terms` | `[x]` | Draft ToS sections + links to privacy / worker agreement |
| 14.3 | Cookie policy | `/legal/cookies` | `[x]` | Category alignment with `ConsentBanner` / `consent-store` |
| 14.4 | Worker agreement | `/legal/worker-agreement` | `[x]` | Draft worker–org relationship; linked from ToS + legal nav |

---

## 15. System / Utility Pages

| # | Page | Route | Status | Notes |
|---|------|-------|:------:|-------|
| 15.1 | 404 not found | `not-found.tsx` | `[x]` | branded, Back-to-dashboard + Back-to-login CTAs |
| 15.2 | 500 / error boundary | `error.tsx` + `global-error.tsx` | `[x]` | both wrap `BrandedError` with copyable `error.digest` |
| 15.3 | Maintenance page | `/maintenance` | `[x]` | `UtilityPageShell`; `metadata`; support mailto |
| 15.4 | Forbidden (403) | `/forbidden` | `[x]` | Branded 403; dashboard + switch-account CTAs — link from future capability guards |
| 15.5 | Offline fallback + global banner | `/offline` + chrome | `[x]` | **banner live** (`OfflineBanner`); **`/offline`** retry + home; layout `metadata`; PWA SW → Phase G |
| 15.6 | Pending verification | `/pending-verification` | `[x]` | `(pending)` layout + `needs-pending-verification`; `PendingVerificationScreen` shared with `/onboarding/pending`; review submit routes here |
| 15.7 | Suspended (doc-expired) | `/suspended` | `[x]` | `(app)` hub: platform `suspended` + `firstExpiredDocument`; `ActivationBanner` Details link |

---

## 16. Cross-cutting Polish

| # | Task | Status | Notes |
|---|------|:------:|-------|
| 16.1 | Page transitions (fade + subtle slide) | `[x]` | `PageTransition` wraps route contents; motion-safe gated |
| 16.2 | Scroll-reveal `fadeInUp` on marketing-style pages | `[x]` | `ScrollReveal` (IntersectionObserver + reduced-motion) applied across `/legal/*` + `/about` |
| 16.3 | Keyboard navigation pass | `[x]` | `Modal` full focus trap + autofocus + restore; Esc dismiss + skip-link; further drawer pass tracked in 16.5 |
| 16.4 | Focus-visible audit | `[x]` | gold ring wired globally; `[data-on-dark]` halo applied on auth cover + offline/consent banners; `SafetyAlertButton` gets a focus ring |
| 16.5 | Lighthouse pass (perf / a11y / SEO / best practices) | `[~]` | metadata + alt tags + landmarks in place; final score audit runs once real copy lands |
| 16.6 | Mobile QA (iOS Safari + Android Chrome) | `[x]` | safe-area insets on `MobileBottomNav`, `(app)` main padding, `SafetyAlertButton`, offline + consent banners |
| 16.7 | Dark-mode review of forest sections | `[x]` | forest surfaces marked with `data-on-dark`; gilt focus halo + cream/80 copy tested on auth cover + offline banner |
| 16.8 | i18n scaffolding (EN only, FR-ready keys) | `[x]` | `src/lib/i18n/` — `dictionary.ts` (EN-CA source, FR-CA stub) + `useT()` hook reading general-settings language |
| 16.9 | SEO metadata per route group | `[x]` | `metadata` exports on `(auth)`, `(onboarding)`, `(app)`, `(legal)`, `(pending)` + per-page titles; noindex on authed groups |
| 16.10 | Analytics consent gate (no events until accepted) | `[x]` | `track()` in `consent-store.ts` is a no-op until `analytics === true` |

---

## Mock data contracts (`lib/mock/`)

**Phase A delivered shape** (consolidated):

```
src/lib/mock/
├─ types.ts          ← union types (JobStatus, DocumentKind, …) + domain shapes
├─ delay.ts          ← mockDelay, maybeFail, uid
├─ seeds.ts          ← hand-curated seed arrays (jobs, bids, availability,
│                      documents, earnings, ratings, threads, notifications,
│                      team, territories, invites)
├─ availability.ts   ← Section 4: templates, audit log, sessionStorage-backed
│                      writers, formatters (delivered)
├─ jobs.ts           ← Section 5: extra seeds, bid/job/reassignment writers,
│                      tab taxonomy, rank helper, tone+label formatters (delivered)
└─ index.ts          ← barrel + helpers: dashboardSnapshotFor(persona, userId),
                       unreadNotificationCount, unreadMessageCount, findJob
                       (now overlay-aware via allJobs())
```

Remaining domain readers (`payouts.ts`, `performance.ts`, `audit.ts`)
will be peeled off `seeds.ts` into dedicated modules as the pages that
consume them ship in Phases C/D.

Common shape:

```ts
export type JobStatus =
  | "available" | "offered" | "accepted"
  | "en-route" | "arrived" | "in-progress"
  | "awaiting-confirm" | "completed" | "cancelled" | "reassigned";

export type PricingMode = "fixed" | "bid";

export type DocumentStatus =
  | "pending" | "verified" | "expiring-soon" | "expired" | "rejected";
```

A thin `mockDelay(min, max)` + `maybeFail(rate)` wrap every reader so
skeleton and error states show up in review.

---

## Registration state machine

Mermaid diagram (render in any preview):

```mermaid
stateDiagram-v2
  [*] --> Welcome
  Welcome --> Register: "Create account"
  Register --> PickRole: intent?
  PickRole --> IndAccount: Individual
  PickRole --> OrgAccount: Organization
  Welcome --> InviteLand: /invite/[token]
  InviteLand --> WorkerPwd: valid token

  IndAccount --> VerifyPhone
  OrgAccount --> VerifyPhone
  WorkerPwd --> VerifyPhone

  VerifyPhone --> IndProfile: Individual
  VerifyPhone --> OrgBusiness: Org
  VerifyPhone --> WorkerProfile: Worker

  IndProfile --> IndServices --> IndCoverage --> IndDocs --> IndPayout --> IndReview --> Pending
  OrgBusiness --> OrgServices --> OrgDocs --> OrgWorkers --> OrgPayout --> OrgReview --> Pending
  WorkerProfile --> WorkerAvail --> WorkerConsents --> WorkerDone --> Dashboard

  Pending --> Approved: admin approves
  Pending --> Rejected: admin rejects
  Approved --> Dashboard
  Rejected --> Resubmit
  Resubmit --> Pending
  Dashboard --> [*]
```

Implementation notes:

- **Single `RegistrationProvider`** (React context + sessionStorage,
  namespaced per branch) keeps wizard state alive across refreshes;
  entering a later step without earlier data → redirect to the first
  missing step.
- **Each step is a server component that reads state from a cookie
  proxy**, rendering a client form that commits via `registerStore`
  actions; keeps the plan future-proof when the real backend lands.
- **Role-aware top-right rail** renders a live "readiness score"
  (documents uploaded / required, payout connected, review ticked) so
  users always know why the submit button is disabled.
- **Worker invites** are stored in `lib/mock/invites.ts` with
  `{ token, orgId, role, email, phone, expiresAt, status }`. The org
  admin can resend (regenerates token TTL) or revoke.

---

## Upgrade sequencing (proposed phases)

Designed so every phase ships a demoable increment.

### Phase A — Foundation ✅ DELIVERED

1. ✅ Upgraded `globals.css` to Tailwind v4 `@theme` + keyframes + legacy aliases.
2. ✅ Wired `next/font` (Cormorant + Outfit) via CSS variables.
3. ✅ Added `clsx`, `tailwind-merge`, `class-variance-authority`,
   `lucide-react`, `@radix-ui/react-slot`.  _(Additional Radix packages +
   `sonner` deferred — the in-house `Modal` / `Toast` / `Tabs` / `Segmented`
   primitives cover Phase A needs.)_
4. ✅ Shipped UI primitives 0.19 – 0.36 (0.37 CommandPalette = Phase G;
   0.33 LocationPicker = Phase C with Mapbox).
5. ✅ Shipped app chrome 0.38 – 0.45 and the `(auth)` / `(onboarding)` /
   `(app)` / `(legal)` route groups. Legacy `/[role]/*` routes left in
   place; redirect-only deprecation flips once Phase B lands.
6. ✅ Mock auth provider + 3 personas + capability matrix + OTP flow.
7. ✅ Mock data layer (`src/lib/mock/`) + consent store + 3-persona demo
   accounts + worker invite seeds.
8. ✅ `npm run lint` clean, `npm run build` clean (41 routes).

### Phase B — Auth & Registration (the "smooth process")

9. Flesh out `/login` password tab + "remember me" (1.2).
10. ✅ Build onboarding wizards under `(onboarding)/individual/*` (2.4 – 2.9)
    and `(onboarding)/organization/*` (2.10 – 2.15) with shared
    `RegistrationProvider` + `sessionStorage` drafts. **Delivered** —
    see "Foundations added for Sections 2.B / 2.C" above. Worker mini-flow
    (`(onboarding)/worker/*`, 2.16 – 2.20) still pending.
11. Worker invite acceptance polish — split out profile / availability /
    consents sub-steps (currently merged into `/invite/[token]`).
12. ✅ Pending / Rejected / Approved states (2.21 – 2.23). Pending
    waiting room at `/onboarding/pending` is live; `ActivationBanner`
    surfaces Inactive state on every `(app)` page. Dedicated
    `/suspended` route deferred to Phase G §15.
13. Wire legacy `/[role]/*` → canonical redirects; retire
    `app/[role]/*` (plus the legacy un-grouped `app/onboarding/provider-*`
    pages) once demo walkthroughs pass.
14. Publish `/legal/worker-agreement` (14.4).

### Phase C — Operational core

15. Flesh out Dashboard (3.x) hero + charts + live map. Jobs queue +
    bidding + assignment (Section 5) **delivered** — remaining Phase C
    work on jobs is the execution cockpit (Section 6) + the richer
    `/market` view + Messages (7.x) threads + masked calls. Schedule 4.x
    already delivered — wire the `WeekGrid` booked-job overlays now
    that `/jobs` state is real (Section 5 exposes `allJobs()` /
    `jobsForPersona` for exactly this).
16. Bring in Mapbox (0.18 + 0.33) and live tracking (FR-7.1 / FR-7.11).

### Phase D — Financial & compliance

17. Earnings (8.x) wallet + transactions + payout request + bank mgmt.
18. Documents (9.x) shelf + upload + expiry alerts + worker roll-up.
19. Performance (10.x) rating + reviews + flags.
20. Peel `payouts.ts` / `performance.ts` / `audit.ts` off `seeds.ts`.

### Phase E — Organization advantages

21. Team & Workforce (12.x), Org dashboard (3.3 full fidelity), Company
    financials (8.7). (Worker schedule board 4.4 – 4.6 already delivered
    in Section 4 — link from `/team/[workerId]` into
    `/schedule/workers/[workerId]/assign` when Team lands.)

### Phase F — Notifications, Safety, Profile & Settings

22. Sections 11 (beyond the Phase-A FAB + banner) and 13 (profile,
    settings — including 2FA / biometric 1.10).

### Phase G — Legal, System pages, Polish

23. Replace placeholder legal copy (14.1 – 14.4).
24. Dedicated Maintenance / Forbidden / Offline / Suspended routes
    (15.3 – 15.7).
25. Full a11y + Lighthouse + mobile + dark-mode + i18n pass (16.*).

Each phase ends with a **persona walk-through checklist** (log in as
Individual → complete onboarding → accept a job → see it through; then
as Org admin → invite a worker → assign; then as Worker → accept the
invite → run a job).

---

## What's deprecated / removed

Phase A was **additive only** — nothing was deleted. The table below is
the deprecation backlog for Phase B.

| Current | Action | Scheduled |
|---|---|---|
| `/[role]/*` routes (still mounted under `app/[role]/…`) | keep as redirects → canonical paths; delete after 1 demo cycle | Phase B |
| Legacy `/auth/*` (login/register in the old tree) | redirect → `/login` / `/register` | Phase B |
| Centered-pill sidebar in the old `app-shell.tsx` | **already replaced** by the new `Sidebar` inside `(app)/layout.tsx`; old shell component to be deleted once legacy routes are gone | Phase B |
| "Mock state banner", "Phase 11 expands…" copy in old onboarding pages | strip — no engineering-facing copy in the UI | Phase B |
| Old `feature-placeholder.tsx` sections | replaced by `(app)/_placeholder.tsx` wherever new routes mount; delete old file with legacy routes | Phase B |
| Single `onboarding/provider-company` + `provider-individual` pages | **done in §2.B / 2.C** — legacy routes still mount but redirect-only deprecation pending | Phase B cleanup |

---

## Page Count Summary

| Section | Page count |
|---|:---:|
| 0. Foundation & primitives | n/a (infra) |
| 1. Authentication | 10 |
| 2. Registration & Onboarding | 23 |
| 3. Dashboard | 4 |
| 4. Availability & Schedule | 6 |
| 5. Jobs (queue + bid) | 10 |
| 6. Job Execution & Tracking | 8 |
| 7. Messages | 4 |
| 8. Earnings & Payouts | 8 |
| 9. Documents & Compliance | 7 |
| 10. Ratings & Performance | 5 |
| 11. Notifications & Safety | 4 |
| 12. Team & Workforce (Org-only) | 11 |
| 13. Profile & Settings | 12 |
| 14. Legal | 4 |
| 15. System | 7 |
| **Total user-facing pages** | **123** |

Heavier than the customer app (75 pages) because we carry three
personas plus team-management plus compliance. Many pages are
role-gated variants of the same component tree.

---

## How to update this file

1. When you start a section, switch its rows to `[~]`.
2. When a page is merged, switch it to `[x]` and add the implemented
   route + mock-data source in **Notes**.
3. If a page is cut from MVP, switch to `[!]` with a one-line reason.
4. Bump **Page Count Summary** if rows are added or removed.

---

## Open questions parked for later

- **Stripe Connect deeplink** — Phase D; `Earnings` mock stubs are in
  place (`SEED_EARNINGS`, `SEED_PAYOUTS` to be split from `seeds.ts`).
- **Live tracking transport** — SRS says WebSocket for location;
  mocked via interval+sessionStorage when Phase C lands Jobs execution.
- **Mapbox token** — required for `LocationPicker` + live tracking
  map; env var `NEXT_PUBLIC_MAPBOX_TOKEN`. Deferred to Phase C.
- **Photo EXIF preservation** — FR-7.7 requires timestamp + location
  metadata; `PhotoUploader` primitive is in place but EXIF-keep logic
  still to land. May need `piexifjs` — confirm at Phase C execution pages.
- **WebAuthn biometric** — FR-1.17 "optional"; stub modal deferred to
  Phase F security settings.
- **Demo dev-tools gate** — `PersonaSwitcher` is gated by
  `NEXT_PUBLIC_ENABLE_DEV_TOOLS`. Before the first external preview,
  confirm the gate is flipped off for the reviewer build (or accept
  that reviewers get the switcher on purpose — current default).
