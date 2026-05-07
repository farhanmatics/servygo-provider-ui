# servygo-provider-web

Implementation-ready mock web app for the Servygo provider portal. The UI, routes, and state model are shaped like a real production app, while service behavior is mocked so future developers can replace adapters with real APIs instead of rebuilding screens.

## What This Mock App Includes

- login page with:
  - email
  - password
  - Google sign-in option
  - forgot password
  - create account
- OTP continuation page
- role-aware authenticated shell for:
  - `Provider (Company)`
  - `Provider (Individual)`
  - `Worker`
- role-aware registration and onboarding flows
- privacy/account-rights surfaces in settings
- job-linked communication workspace
- in-app notifications center
- ratings/performance workspace
- scenario-driven mock data for overview, jobs, communication, workforce, earnings, documents, issues, and settings
- developer-friendly mock seams designed for later backend replacement

## Current Mock Auth Behavior

The auth UX is intentionally shaped like a real product flow, but the service behavior is mocked for demo purposes.

Current behavior:

- `/` is the real login page
- any email/password input continues to OTP in the happy path
- Google sign-in also continues to OTP in the happy path
- `/auth/otp` accepts mock continuation behavior and routes into the app
- once signed in, the authenticated shell includes a mock role switcher
- the role switcher changes the visible app experience without making role choice part of login itself
- registration and onboarding remain role-aware and can be inspected in mock mode

Planned real replacement later:

- Clerk for sign-in, sign-up, Google auth, password reset, session, logout, and optional MFA
- real OTP or provider-backed verification flow
- real backend claims for role, onboarding state, and approval state
- shell role switcher can then be hidden or removed

## What Is Mocked vs Realistic

Realistic product structure:

- routes
- layouts
- navigation
- onboarding paths
- role-aware shell
- settings/account area
- async service seams

Mocked behavior:

- auth success
- OTP success
- role switching
- domain data responses
- scenario toggles and forced errors

## Main Routes

### Public / Auth

- `/`
- `/auth`
- `/auth/sign-in`
- `/auth/otp`
- `/auth/mfa`
- `/auth/forgot-password`
- `/auth/register`
- `/auth/verify`
- `/auth/session-role` (legacy compatibility redirect)
- `/demo`

### Authenticated Role Shell

- `/provider-company/overview`
- `/provider-company/jobs`
- `/provider-company/messages`
- `/provider-company/schedule`
- `/provider-company/notifications`
- `/provider-company/team`
- `/provider-company/earnings`
- `/provider-company/documents`
- `/provider-company/performance`
- `/provider-company/issues`
- `/provider-company/settings`

- `/provider-individual/overview`
- `/provider-individual/jobs`
- `/provider-individual/messages`
- `/provider-individual/schedule`
- `/provider-individual/notifications`
- `/provider-individual/earnings`
- `/provider-individual/documents`
- `/provider-individual/performance`
- `/provider-individual/issues`
- `/provider-individual/settings`

- `/worker/overview`
- `/worker/jobs`
- `/worker/messages`
- `/worker/schedule`
- `/worker/notifications`
- `/worker/earnings`
- `/worker/documents`
- `/worker/performance`
- `/worker/issues`
- `/worker/settings`

### Onboarding

- `/onboarding/provider-company`
- `/onboarding/provider-individual`
- `/onboarding/worker`
- `/onboarding/status`

## Key Mock UX Decisions

- the login screen is intentionally minimal so it can map cleanly to Clerk later
- the OTP screen exists as a real continuation step instead of a hidden implementation detail
- role switching is available only after login, inside the shell
- registration and onboarding stay role-aware because that reflects the real product model
- demo-only behavior is layered on top of realistic UX, not baked into the login form itself

## SRS Coverage

This repo now treats the SRS as a traceability source, not just background context. The relevant source document is [SRS_servygo-service-provider-app_v1.0.docx](/D:/CodeRepository/servygo-provider-web/knowledge/docs/00-source-docs/srs/SRS_servygo-service-provider-app_v1.0.docx).

Coverage status by SRS area:

- `FR-1 Authentication and Profile`: partially implemented
  - covered: sign-in, logout, forgot password, OTP continuation, registration, onboarding, approval/pending states, account/privacy surfaces
  - partial: profile editing, photo upload, active-account enforcement, refresh tokens, and biometric auth remain mock or deferred
- `FR-2 Availability Management`: partially implemented
  - covered: schedule and availability views, editable weekly availability, blackout-date management, provider override framing, and policy/coverage guidance
  - partial: real persistence and assignment-enforcement logic remain backend-dependent
- `FR-3 Job Management`: partially implemented
  - covered: overview, jobs list, job detail, assignment-oriented role flows, offer and bidding workspace framing
  - partial: richer filtering and final backend-driven action handling still need expansion
- `FR-4 Automatic Job Reassignment`: deferred
  - rationale: this is primarily dispatch logic and operational automation; the provider web mock does not currently expose a dedicated reassignment console
- `FR-5 / FR-7 Job Execution and Tracking`: partially implemented
  - covered: job lifecycle framing, status/timeline, execution actions, timer surface, evidence and settlement placeholders, route guidance, travel-state framing, tracking consent, and completion-state tracking pause messaging
  - not yet covered: real live tracking, real timers, call-customer integration, upload/capture workflows, offline sync
- `FR-6 Bidding System`: partially implemented
  - covered: bidding queue, bid states, bid notes, draft/pending/accepted/rejected visibility inside the jobs workspace
  - partial: richer bid editing and any financial deposit mechanics remain deferred
- `FR-8 Earnings and Wallet`: partially implemented
  - covered: earnings dashboards, payout state, transaction summaries, payout request surface, bank account state, fee/minimum threshold visibility, and earnings breakdown
  - partial: real payout submission and settlement orchestration remain backend-dependent
- `FR-9 Notifications and Communication`: partially implemented
  - covered: notification preferences, in-app notifications center, job-linked messages workspace, mock attachment/chat states, safety alert visibility, and escalation history
  - not yet covered: real delivery transport or guaranteed emergency escalation infrastructure
- `FR-10 Ratings and Performance`: partially implemented
  - covered: review summary, disputes, performance workspace with rating/completion/response metrics, coaching notes, customer quotes, and trust signals
  - partial: full review history, tier progression logic, and deeper worker coaching analytics remain mock-level
- `FR-11 Worker Fraud Prevention`: partially implemented
  - covered: trust-signal visibility, cancellation/dispute anomaly review framing, risk flags, and fraud-monitoring guidance in settings
  - partial: actual fraud detection, scoring, thresholding, and enforcement remain backend-dependent
- `FR-12 Worker Compliance & Document Monitoring`: partially implemented
  - covered: documents center, statuses, expiry visibility, renewal queue, guided re-upload flow, and suspension impact messaging
  - partial: real upload processing, timed alert delivery, and review completion remain backend-dependent
- `FR-13 Job Route Optimization`: partially implemented
  - covered: route suggestion and travel guidance representation inside the job workspace
  - partial: live map routing, optimization engines, and navigation integrations remain out of scope for the mock web app

Not applicable or backend/native dependent for this web app:

- Flutter/mobile-native implementation details
- secure device storage, APNs/FCM client wiring, biometrics, camera/gallery native APIs
- background GPS tracking, WebSocket transport, SQLite offline mode
- backend token mechanics, payout processing, third-party delivery guarantees

Deferred web-app items:

- `FR-4 Automatic Job Reassignment` remains deferred because the meaningful behavior belongs in dispatch policy and backend automation, not a standalone provider-web surface
- real-time transport, live GPS, offline sync, payout execution, and emergency-delivery guarantees remain intentionally deferred behind backend/native integrations

## Implemented Scope

The current mock delivery is complete for the agreed provider-web scope. The app now includes:

- login, OTP, MFA continuation, forgot password, registration, onboarding, approval-state, and logout UX shaped like a real product flow
- role-aware authenticated shell for `provider-company`, `provider-individual`, and `worker`
- overview, jobs, messages, schedule, notifications, earnings, documents, performance, issues, settings, and company team workspaces
- execution-oriented job detail surfaces including timeline, evidence, customer actions, bidding, route guidance, tracking consent, and safety actions
- schedule depth including editable availability, blackout dates, coverage warnings, and role-aware policy framing
- finance and compliance surfaces including payout state, bank-account state, renewal queue, re-upload guidance, and suspension impact
- communication, notification, escalation, trust, and fraud-visibility surfaces
- requirement-traceable mock adapters and verification coverage for the documented route and data-contract shape

## Deferred And Out Of Scope

Deferred within web scope:

- `FR-4 Automatic Job Reassignment` remains deferred because it primarily belongs to dispatch logic and backend automation rather than a standalone provider-web workflow
- several SRS areas remain intentionally `partial` because the mock app models product structure and UX, not real backend execution

Out of scope for this web repo:

- Flutter/mobile-native implementation details
- secure device storage, APNs/FCM client wiring, biometrics, camera/gallery native APIs
- background GPS tracking, WebSocket transport, SQLite offline mode
- backend token mechanics, payout processing, third-party delivery guarantees

Still mocked by design:

- auth success and OTP continuation
- role switching inside the authenticated shell
- domain responses from mock adapters
- scenario toggles, latency simulation, and forced service errors

## Real Integration Next

When moving from mock delivery to production integration, the recommended order is:

1. Replace auth/session behavior with Clerk and real backend session claims.
2. Remove or hide demo-only role switching in the authenticated shell.
3. Replace domain adapters one area at a time:
   - overview
   - jobs
   - workforce
   - earnings/compliance
   - settings/privacy actions

Keep these stable where possible:

- route structure
- shell layout
- role-aware page composition
- service contracts in `src/lib/api/contracts/`

## Important Files

### Auth and Login

- [src/app/page.tsx](/D:/CodeRepository/servygo-provider-web/src/app/page.tsx)
- [src/app/auth/otp/page.tsx](/D:/CodeRepository/servygo-provider-web/src/app/auth/otp/page.tsx)
- [src/app/auth/register/page.tsx](/D:/CodeRepository/servygo-provider-web/src/app/auth/register/page.tsx)
- [src/app/auth/forgot-password/page.tsx](/D:/CodeRepository/servygo-provider-web/src/app/auth/forgot-password/page.tsx)
- [src/app/auth/verify/page.tsx](/D:/CodeRepository/servygo-provider-web/src/app/auth/verify/page.tsx)
- [src/components/auth/sign-in-panel.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/sign-in-panel.tsx)
- [src/components/auth/login-landing.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/login-landing.tsx)
- [src/components/auth/google-sign-in-button.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/google-sign-in-button.tsx)
- [src/components/auth/mfa-challenge-panel.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/mfa-challenge-panel.tsx)
- [src/components/auth/otp-code-input.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/otp-code-input.tsx)

### Authenticated Shell

- [src/components/layout/app-shell.tsx](/D:/CodeRepository/servygo-provider-web/src/components/layout/app-shell.tsx)
- [src/components/auth/role-switcher.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/role-switcher.tsx)

### Registration / Onboarding

- [src/components/auth/register-entry.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/register-entry.tsx)
- [src/components/auth/onboarding-role-selector.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/onboarding-role-selector.tsx)
- [src/components/auth/provider-onboarding-workspace.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/provider-onboarding-workspace.tsx)
- [src/components/auth/worker-onboarding-workspace.tsx](/D:/CodeRepository/servygo-provider-web/src/components/auth/worker-onboarding-workspace.tsx)

### Contracts / Mock Services

- [src/config/auth-foundation.ts](/D:/CodeRepository/servygo-provider-web/src/config/auth-foundation.ts)
- [src/config/route-inventory.ts](/D:/CodeRepository/servygo-provider-web/src/config/route-inventory.ts)
- [src/lib/api/contracts/auth.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/auth.ts)
- [src/lib/api/mock/auth-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/auth-service.ts)
- [src/lib/api/contracts/overview.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/overview.ts)
- [src/lib/api/mock/overview-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/overview-service.ts)
- [src/lib/api/contracts/jobs.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/jobs.ts)
- [src/lib/api/mock/jobs-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/jobs-service.ts)
- [src/lib/api/contracts/workforce.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/workforce.ts)
- [src/lib/api/mock/workforce-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/workforce-service.ts)
- [src/lib/api/contracts/compliance.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/compliance.ts)
- [src/lib/api/mock/compliance-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/compliance-service.ts)
- [src/lib/api/contracts/engagement.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/engagement.ts)
- [src/lib/api/mock/engagement-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/engagement-service.ts)
- [src/lib/api/contracts/communication.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/contracts/communication.ts)
- [src/lib/api/mock/communication-service.ts](/D:/CodeRepository/servygo-provider-web/src/lib/api/mock/communication-service.ts)

### Verification

- [src/config/portal-foundation.test.tsx](/D:/CodeRepository/servygo-provider-web/src/config/portal-foundation.test.tsx)

## Scenario Controls

Mock state can be driven with URL params:

- `scenario=default|risk|blocked`
- `latency=<milliseconds>`
- `error=overview|jobs|communication|workforce|compliance|engagement`

These controls are for local development and QA. They do not need to survive in production behavior.

## Local Development

Install:

```bash
pnpm install
```

Run locally:

```bash
pnpm dev
```

Test:

```bash
pnpm test
```

Lint:

```bash
pnpm lint
```

Build:

```bash
pnpm build
```

## Resume Notes

If resuming later:

1. Read this README first.
2. Read [knowledge/.ai/MEMORY.md](/D:/CodeRepository/servygo-provider-web/knowledge/.ai/MEMORY.md).
3. Treat the current app as a complete mock implementation.
4. The next major track is real auth/session integration with Clerk and backend claim-based routing.
