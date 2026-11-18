# BUILDZYNC — PLATFORM ADMIN ANGULAR WEB

## Complete Technical Architecture & Developer Implementation Handover

**Document:** `BZ-ARCH-ADMIN-ANGULAR-2026-V1.0-FINAL-DESIGN`  
**Version/date:** 1.0 Final Design Reference · 17 November 2026  
**Application:** `buildzync-admin-web` — independent Angular web application  
**Technical stack:** Angular 22.1 standalone · TypeScript ~6.0.2 · Signals + RxJS · Feature-first Clean Architecture + MVVM  
**Backend contract:** ASP.NET Core / C# Shared Backend Architecture v1.0 · REST API Contract v2.4 (271 registered operations)  
**Database design:** PostgreSQL / EF Core Database & ER v3.2 (98 proposed tables); never accessed by Angular  
**Product authority:** Master BRD v2.2; Platform Admin URS v2.2; Final Corrected Admin UI/UX Handover v2.1  
**Traceability:** `ADM-SCR-001..009` (9 designed screen IDs) and `ADM-UC-001..035` (35 use cases)  
**Engineering status:** Final cross-referenced **architecture design**; not compiled code, full OpenAPI coverage, a deployed system, or security certification.

> **Implementation instruction.** Build the existing approved Admin UI as a **separate Angular project**. Preserve designed layouts and all 35 in-scope interactions, replacing mock stores, fixed demo factors and local-only changes with server-authorised business operations. Do not recreate forbidden supplier, support-ticket, billing, Super Admin or standalone Site Engineer features. Where the 271-route API register lacks an Admin action, mark a **contract gap** for formal API revision; never invent a deployed endpoint.

### Status legend

| Label | Meaning for implementation |
|---|---|
| `SOURCE` | Confirmed in current approved BRD/URS/handovers. |
| `OBSERVED` | Static inspection of supplied combined Angular ZIP; not runtime verified. |
| `DESIGN` | Explicit proposed architecture pattern, folder, class or protocol. |
| `CONTRACT` | Method/path appears in API v2.4 route register; DTO may remain provisional. |
| `GAP` | Required UI operation has no dedicated confirmed contract or data policy. |
| `OPEN` | Sign-off required before irreversible implementation. |
| `EXCLUDED` | Removed/superseded feature; no active route or component. |

## 01 — Executive architecture decision

BuildZync has exactly **three user-facing applications** and **one shared backend solution**: Owner Flutter, Contractor Angular (including restricted Supervisor), **Admin Angular (this project)**, and ASP.NET Core backend. The Admin client is responsible for governance only: privileged sign-in and MFA, platform KPIs, user restrictions, company BRN/CIDA verification and appeals, metadata-only project oversight, announcements, audit and settings. Its data must never be joined in-browser with Contractor-private costs, wages, chat, bank proofs, Company AI Vault contents or unreleased project evidence.

**Approved architecture direction (DESIGN):** Standalone Angular app → feature-oriented MVVM components/Signals → pure application use cases and domain ports → typed HTTP repository adapters → shared C# API. Backend owns session, authorization, workflow state, project/company verification and audit. There is **no Admin database connection**, no browser-controlled approval, and no cross-client business store.

**Angular code baseline (OBSERVED):** supplied `buildzync-web.zip` package.json declares Angular `^22.1.0`, TypeScript `~6.0.2`, RxJS `~7.8.0`, Vitest `^4.0.8`, and npm 11.17.0. Its `app.routes.ts` currently hosts `/contractor/*`, `/supervisor/*` and `/admin/*` together. `AdminShellComponent`, `AdminAuthComponent` and the seven Admin page components exist as prototype design sources, but `BuildZyncStoreService` and `MockAuthService` do not demonstrate production persistence, backend checks or deployability. The **target** project must be independent, with separately scoped runtime config, deployment, auth cookies, CI and cache.

**Primary source decision:** Admin is **not** entitled to Google social Sign-in. Owner + Contractor Google OIDC is mandatory elsewhere; this Admin interface uses privileged credentials plus server-verified MFA. Use of Google Authenticator as a TOTP generator does not grant Google OAuth login. Invited/authorised Admin provisioning remains a controlled backend procedure, not a public registration UI.

## 02 — System context, deployment and trust boundaries

1. Browser only makes HTTPS calls to `/v1` backend. Real project and account data is never persisted as authoritative localStorage/IndexedDB objects.
2. API validates PlatformAdmin account, active session, MFA step-up, target record, allowed action, record revision and output field projection **on every request**. Angular guards only improve navigation UX.
3. PostgreSQL v3.2 and private evidence object storage are reached only by C# backend. No secrets, DB credentials, signing keys, Google OAuth private credentials, or AI provider keys are shipped in Angular.
4. Notifications, audit events, restriction history and announcements are backend-owned. User action → backend transaction → durable audit/outbox → clients refresh the authorised projection.
5. Admin must be a distinct origin and deployment from Contractor UI, even if reuse of approved design tokens or generated public API DTO definitions is practical. Cross-origin session policy and CSRF must be signed off.
6. No Admin access to Company AI Vault documents or raw AI prompts. API's one Admin AI route is aggregate-only; no current approved Admin navigation is added for it.

**Relevant source:** Final Admin UI Handover §§1–19, Admin URS v2.2 §§1–12, Shared Backend Architecture v1.0 and API Contract v2.4. The architecture diagrams are also provided as editable Graphviz DOT source files in this package.

## 03 — Technology stack, coding standards and Architecture Decision Records

| Layer | Final implementation direction | Evidence and caveat |
|---|---|---|
| Frontend runtime | Angular 22.1 standalone, TypeScript 6, Angular Router | Version observed in prototype archive; pin a tested lockfile, do not depend on floating caret in CI. |
| UI composition | Existing Admin pages and shell; semantic HTML + keyboard accessible forms | Preserve `ADM-SCR` design; new components only for shared behaviors, not duplicate screens. |
| Presentation state | Angular `signal`, `computed`, `effect` only for appropriate UI synchronisation | Signal state is a UI projection; backend remains authority. |
| Async transport | Angular `HttpClient`, RxJS (`takeUntilDestroyed`, switchMap for stale reads) | Avoid manual unbounded subscriptions or global mutable store. |
| Forms | Typed reactive forms with server-field error mapping | Auth, suspension, verification, announcement and settings forms. |
| Domain/use cases | Framework-independent types, named intents, repository interfaces | No Angular HTTP in domain. |
| Auth | Backend-issued signed/rotating session + server-verified MFA | Cookie vs token-in-memory/browser policy OPEN. No demo `123456`. |
| Observability | Correlation IDs, privacy-safe error telemetry, lifecycle events | No raw tokens, user passwords, private evidence or PII in browser telemetry. |
| Testing | Vitest for units, Angular Testing utilities, browser E2E as selected | Evidence of test runner version only; executable test suite is not yet supplied. |
| Backend/data | C# ASP.NET Core + EF Core + PostgreSQL v3.2 + transactional outbox | Shared dependencies, not frontend packages. |

**ADR-ADM-01 — Separate frontend deployment.** The combined prototype is a migration source only. `buildzync-admin-web` owns Admin shell, configuration, and exclusive `/admin/*` navigation; Contractor/Supervisor routes are absent.  
**ADR-ADM-02 — Feature-first Clean Architecture with MVVM.** Business feature has Presentation, Application, Domain, Data; source dependency inward; Angular ViewModel coordinates, never makes a privileged decision.  
**ADR-ADM-03 — Backend authentication is authoritative.** Server-valid MFA/session, revocation, and role scoping. UI route guards must not be security truth.  
**ADR-ADM-04 — Privacy-first Admin projections.** Use backend DTO allowlist, not CSS redaction. Exclude contract values, financial gauges, precise plot address and Owner contact unless explicitly approved.  
**ADR-ADM-05 — Server-owned immutable history.** Verification, user restriction and exports append auditable events; display preserves chronological history.  
**ADR-ADM-06 — Contract-first integration.** Consume API v2.4 exact registered routes; track incomplete DTOs and required Admin endpoint additions as proposed/gap, not current APIs.  
**ADR-ADM-07 — No client-only governance.** CSV files, review decisions, delivery retries, template saves and category changes require server provenance.  
**ADR-ADM-08 — Conservative feature boundary.** No Google social Admin login, supplier onboarding, support queue, Super Admin, contractor settlement approvals or private AI Vault viewing.

## 04 — Target Angular solution and module layout

```text
buildzync-admin-web/
  angular.json
  package.json / package-lock.json
  tsconfig.json / eslint.config.* / vitest.config.*
  public/                   # approved assets; NO confidential files
  src/
    main.ts
    styles.scss
    environments/           # public runtime URLs only, not secrets
    app/
      app.config.ts         # provideRouter, provideHttpClient, interceptors
      app.routes.ts         # only admin routes
      core/
        auth/               # session, authenticated principal, MFA gate
        http/               # API base config, auth interceptor, RFC9457 errors
        authorization/      # UI capability hints, route guards; not real grant
        api-contracts/      # generated/frozen transport DTOs and validators
        telemetry/          # safe error and correlation logging
        config/             # public runtime manifest
      shells/
        admin-auth-shell/
        admin-shell/        # migrated ADM-SCR-002 layout, nav, logout
      shared/
        ui/ badges/ dialogs/ forms/ tables/ charts/ a11y/ tokens/
      features/
        admin-auth/
        dashboard/
        user-directory/
        project-oversight/
        verification/
        communications/
        audit/
        settings/
          notification-templates/
          policies/
          service-categories/
          own-profile/
      app.providers.ts
  tests/
    architecture/
    fixtures/
    contract/
    integration/
    e2e/
```

**Folder ownership:** `shared/` is for generic visual primitives, not user accounts or verification state. `core/` is infrastructure only. Feature boundaries forbid private cross-imports of ViewModels or repositories. Each `features/<domain>/` contains:

```text
presentation/        pages/, viewmodels/, components/, form-models/
application/         use-cases/, ports if project standard chooses here
domain/              models/, enums/, repository-ports/, pure-rules/
data/                dto/, mappers/, remote/, repositories/
<feature>.routes.ts
<feature>.providers.ts
```

**Worked feature slice — company verification:** `VerificationPage` → `VerificationViewModel` → `ReviewVerificationCaseUseCase` / `RecordVerificationDecisionUseCase` → `VerificationRepository` port ← `VerificationHttpRepository` (HttpClient + DTO validator). Business status and permitted role come **from backend**. The ViewModel stores selected case, tabs, form drafts, pending operations, error/collision states; it never sets `Verified` optimistically.

**Dependency direction:** UI view → feature ViewModel → named use case → domain repository port. Data adapter implements the domain port and calls API. DTO and transport parsing stay in `data/`. Tests provide fake ports; runtime DI binds HTTP adapters. No frontend may mutate EF Core entities or set session claim values.

## 05 — App startup, session state, navigation and redirects

**Route catalogue (source-aligned, no extra pages):**

| Screen | Route | Feature/component owner | Guard |
|---|---|---|---|
| ADM-SCR-001 | `/admin/auth` | admin-auth / `AdminAuthComponent` | Public auth shell; server decides MFA eligibility |
| ADM-SCR-002 | `/admin/*` | `AdminShellComponent` | PlatformAdmin + current MFA-verified session |
| ADM-SCR-003 | `/admin/dashboard` | dashboard | Admin guard + safe aggregate projection |
| ADM-SCR-004 | `/admin/users` | user-directory | Admin guard + user-governance read permission |
| ADM-SCR-005 | `/admin/projects` | project-oversight | Admin guard + metadata-only projection |
| ADM-SCR-006 | `/admin/verification` | verification | Admin guard + compliance evidence permission |
| ADM-SCR-007 | `/admin/notifications` | communications | Admin guard + announcement-delivery permission |
| ADM-SCR-008 | `/admin/audit` | audit | Admin guard + scoped audit viewer |
| ADM-SCR-009 | `/admin/settings` | settings | Admin guard + per-setting write/read capabilities |

**Startup sequence:** read public environment → initialise session coordinator with unknown/auth-check state → call approved `GET /v1/me` where a valid session is present → verify account active + PlatformAdmin + MFA-satisfied claim in backend session projection → load Admin shell and permitted initial dashboard → lazily query each feature. On 401 clear sensitive in-memory caches and redirect to `/admin/auth`; on 403 purge affected feature projection; on 409/412 refresh exact record before next action. Do not keep authenticated shell visible during unknown-session initialization. Suspended Admin sees safe locked-state messaging without a data render.

**Important route separation:** source combined Angular prototype also routes `/contractor`, `/supervisor`, legacy `/engineer`. The standalone Admin build **must not** ship them. `adminMfaGuard` in old code reads local `adminMfaVerified()`; replace with trusted server session status and a role-aware guard. Deep links recheck authorization even after back navigation or tab restore. Redirect targets use known internal path allowlist to prevent external redirects.

## 06 — Identity, authentication, mandatory MFA and recovery

- **Source UX:** `ADM-SCR-001` 5 step views — credentials, MFA, forgot, reset-password, reset-success — and `ADM-SCR-002` sign-out modal. Admin accounts are pre-provisioned/invited through governed backend process, never public self-registration.
- **Real flow:** credential submit `POST /v1/auth/sign-in` → server returns restricted *MFA pending* challenge instead of fully privileged session → admin enters TOTP (or approved MFA factor) → `POST /v1/auth/mfa/verify` completes challenge → backend issues/activates privileged session → `GET /v1/me` confirms `PlatformAdmin`, active, MFA satisfied. The exact DTO shape is provisional until OpenAPI completion.
- **Must remove demo:** UI `1-Click Demo Fill (123456)` and any unconditional acceptance of static MFA codes. Never reveal whether non-admin email exists. Test wrong code, expired, replay, throttling, and stolen pending token.
- **Password recovery:** `POST /v1/auth/recovery/start` then `POST /v1/auth/recovery/complete`; one-time short-lived tokens and rate limits, no recovery token in analytics, renewed MFA required for privileged access. Recovery itself does not bypass session restriction.
- **Session controls:** `GET /v1/me`, `GET /v1/me/sessions`, `DELETE /v1/me/sessions` (revoke other sessions), `POST /v1/auth/sign-out`, `POST /v1/auth/session/refresh`, `PATCH /v1/me`. Re-authentication/step-up for sensitive profile/MFA changes under signed-off policy.
- **Security engineering proposal:** favour HttpOnly Secure SameSite cookie for browser session when configured cross-origin with CSRF protection and explicit CORS; otherwise use backend-approved short-lived in-memory token with secure refresh strategy. **Do not declare either option adopted** until backend security decision `OPEN-10` is resolved. Never store refresh credentials in localStorage.
- **Google distinction:** mandatory Google OIDC for Owner/Contractor is not a feature of Admin login. `Google Authenticator` as TOTP generator may be supported without a Google login button.

## 07 — Authentication, permission and privacy matrix

| Operation/record | Platform Admin | Owner | Contractor PM | Supervisor | Enforcement |
|---|---|---|---|---|---|
| Admin dashboard / platform counts | Read | No | No | No | API role + MFA + scoped aggregate |
| User search / suspend / reactivate | Allowed with reason/policy | No | No | No | API role, anti-self-action, session revocation |
| Verify firm BRN/CIDA, decide appeal | Allowed per case authority | No | Submit own evidence | No | Versioned case/checklist/decision |
| Project registry | Metadata only | Own project | Own project | Assigned summary | Separate backend role DTOs |
| Site photos, owner chat, margins, wages, bank slips | Denied by default | Own published subset | Own role permissions | Restricted field | Server-side projection; no browser fetch |
| AI private knowledge vault | Denied | Denied | Own company only | Denied | Tenant-scoped database retrieval |
| Platform announcements/templates/policies | Allowed specified actions | Consume | Consume | Consume | Scope, version and audit |
| Audit activity/export | Scoped platform audit | Own permitted audit | Own permitted audit | Own permitted audit | Field minimisation + audit of export |
| Milestone acceptance, external payment verification, GRN | Denied | Owner role only | PM role only when authorised | Supervisor receiving only | Backend workflow policy |

**Canonical Admin project allowlist (SOURCE + design correction):** project ID, policy-safe title, district, lifecycle status, allowed organisation references, high-level compliance/audit status. Exclude by default individual contract values, financial/physical progress gauges, exact site plot address, Owner contact, bank records, private evidence, comments, workers and firm-private cost data. The historical prototype shows some forbidden fields in `ADM-SCR-005`; those are **not approved production entitlements**. Backend must omit them from payload and indexes, not simply hide template elements. Any exceptional compliance access is `OPEN-05` and must be purpose-bound, time-limited, auditable and separately approved.

**Exports are new disclosures:** selection of columns, who initiated, filter scope, reason/policy where necessary, UTC time, row count, and correlation ID must be audited. Protect CSV from formula injection and spreadsheet auto-evaluation. Never include refresh tokens, password hashes, raw audit credentials, IP when policy forbids, or privileged personal data by default.

## 08 — Core feature architecture, UI states and user journeys

### 08.1 Dashboard — ADM-SCR-003 (ADM-UC-005..006)

- Existing design: KPI horizon (users, projects, verification), periods `30d / 90d / all`, registration multi-series SVG and role-distribution donut. Preserve layout, badges, actionable drill-down.
- Use cases: `GetAdminDashboard`, `GetRegistrationSeries`, `GetRoleDistribution`; data adapter uses registered `GET /v1/admin/dashboard` plus DTO work for time-window filters. Source endpoint currently documents `month` only; period mapping needs contract agreement (`GAP-ADM-01`).
- VM signals: period, loading, data, error, role-breakdown, selected KPI. Count/percent calculations may be client-presentational only; backend computes authoritative filtered counts. Charts must have accessible data alternatives and no fictional figures.
- Acceptance: response scoped; period change cancels stale request; chart and table totals consistent; drill-down respects same visibility policy.

### 08.2 User & organisation directory — ADM-SCR-004 (ADM-UC-007..011)

- Source UI: search by name/email/organisation/user ID, role/state filters, details drawer, suspend/reactivate modal, CSV export. Display account state separate from Contractor business verification state.
- Contracts: `GET /v1/admin/users`; `GET /v1/admin/users/{userId}`; `POST /v1/admin/users/{userId}/restrict`; `POST /v1/admin/users/{userId}/reactivate`. Session revocation and audit are backend duties; no self-suspension. Client cannot call Admin endpoints merely by forging role label.
- ViewModel state: filters, cursor/page, selected user, modal mode, `policyRef`, reason, expectedVersion, submit pending, last mutation result. Use typed reactive form for restrictions; backend requires rationale and validates target. Confirmation never optimistically marks account suspended.
- **Gap:** dedicated server-controlled CSV export/audit endpoint not registered (`GAP-ADM-02`); the prototype client CSV cannot be accepted as auditable production by itself. Use approved backend export operation after API revision or demonstrate equivalent server-audited workflow explicitly.
- Negative tests: account restriction stale version, self-suspend, unrelated token, no reason, leaked private record, stale session still active after restriction.

### 08.3 Projects oversight — ADM-SCR-005 (ADM-UC-012..014)

- Source UI: lifecycle/district filter, project card, metadata panel (Overview/Participants/History), privacy notice. Retain approved page layout but remove masked/unapproved prototype fields from backend response and render.
- Contracts: `GET /v1/admin/projects`; `GET /v1/admin/projects/{projectId}`; any compliance document view is permitted only for specific authorised governance purpose, not full project file access.
- Presentation store: safe filters, paged records, selected safe project detail, compliance timeline. **No Contractor-created project path activation inferred** from legacy origin badge; feature gate remains off unless separately approved.
- **Gap:** current route description supports `status,page` only while source design also filters district/search; approve query projection contract (`GAP-ADM-03`). Do not implement full-address search if the field is forbidden by privacy.
- Negative tests: compare JSON for forbidden keys, inspect cached snapshots, exports, analytics events, and search suggestions for accidental data leakage.

### 08.4 Contractor BRN/CIDA verification — ADM-SCR-006 (ADM-UC-015..020, ADM-UC-035)

- Seven design filter states: Pending Review, Needs Information, Verified, Rejected, Expired, Revoked, Appealed. Four tabs: Overview, Evidence History, Checklist, Audit History. Evidence previews must use backend-granted short-lived URLs and version stamps.
- Contracts: `GET /v1/admin/verification-submissions`; `GET /v1/admin/verification-submissions/{submissionId}`; `POST /v1/admin/verification-submissions/{submissionId}/decision`. Other historical `GET /v1/admin/verification-queue` is registered but naming semantics should be consolidated during DTO completion, not duplicated blindly.
- Source checklist: `CHK-BRN`, `CHK-CIDA`, `CHK-TAX`, `CHK-ID`. Admin can approve only if mandatory items verified **by backend under current case revision**; dates/required note must be validated, not accepted by Angular checkbox alone. Verification state is distinct from account `Active/Suspended`.
- Versioned flow: Contractor submits evidence vN → case awaiting review → Admin checks documents → needs-info / rejected / verified → notifications. An appeal is a new attributable review cycle, **not automatic account reactivation**. Expired/Revoked statuses do not rewrite previous decision evidence.
- **Gaps:** no dedicated checklist edit endpoint (`GAP-ADM-04`); no dedicated appeal submission/adjudication operation (`GAP-ADM-05`); evidence grant permissions and full decision DTO need completion (`GAP-ADM-06`). Do not invent these as existing routes. If a decision resource can support all transitions, formalize allowed values and version semantics in OpenAPI first.
- Security tests: wrong-company evidence URL, expired grant, incomplete checklist bypass, decision without reason, stale case revision, appeal auto-unblocks suspended account, two admins race to decide.

### 08.5 Notifications and announcements — ADM-SCR-007 (ADM-UC-021..023)

- Source tabs: Platform Inbox with filters/deep links; Announcements composer/audience/scheduling/history; Delivery Diagnostics with retry.
- Contracts: authenticated `GET /v1/notifications`, `POST /v1/notifications/{notificationId}/read` (role-safe); `GET /v1/admin/announcements`, `POST /v1/admin/announcements`, `PATCH /v1/admin/announcements/{announcementId}`, `POST /v1/admin/announcements/{announcementId}/publish`, `GET /v1/admin/announcements/{announcementId}/delivery`.
- Announcements have immutable approved publication version, explicit audience (`All Users`, Owners, Contractors), scheduled time, and outbox. `Create/Save Draft` is not identical to `Publish`; publish requires server confirmation and a stable idempotency key. Delivery aggregate must not expose forbidden recipient content to all admins.
- **Gap:** delivery retry action exists in UI but v2.4 has no dedicated retry route (`GAP-ADM-07`); coordinate with backend outbox worker and contract owner. A notification `read` flag is NOT formal account, agreement, or verification acceptance.
- Test schedule/time zone (Asia/Colombo presentation versus UTC storage), repeated publish click, audience change after publish, duplicate retry, revoked notification deep link.

### 08.6 Audit and security forensics — ADM-SCR-008 (ADM-UC-024..026)

- UI tabs: Activity / Sign-In & MFA / Access Denied; filters by entity, outcome, date and search. Event detail modal includes actor, operation, correlation ID, permitted IP/user agent metadata and redacted before/after snapshots.
- Contracts: `GET /v1/admin/audit-logs`; `GET /v1/admin/audit-logs/{auditEventId}`. Backend `audit_log_events` is append-only; UI/CSV never rewrites evidence.
- **Gap:** `Export Audit Log` needs controlled audited export with field-level redaction; no export route is registered (`GAP-ADM-08`). Implement only after approved secure export contract or equivalent backend audit evidence.
- Robustness: server-side bounded filters, cursor pagination, immutable ordering, audit of denied actions, anomaly display, timezone, avoid embedding raw secrets/cookies in log details.

### 08.7 Settings, templates, policies and profile — ADM-SCR-009 (ADM-UC-027..034)

- Design subviews: Settings Hub; Templates; Policy & Help Records; My Profile/Sessions; Service Categories & Privacy Rules. These are **subviews of one source screen** — not five extra `ADM-SCR` IDs.
- Contracts: `GET /v1/admin/notification-templates`, `PATCH /v1/admin/notification-templates/{templateId}`, `POST /v1/admin/notification-templates/{templateId}/publish`; `GET /v1/admin/policies`, `POST /v1/admin/policies`; `GET /v1/admin/settings`, `PATCH /v1/admin/settings/{settingKey}`; `GET /v1/me`, `PATCH /v1/me`, `GET /v1/me/sessions`, `DELETE /v1/me/sessions`.
- Validation: versioned template locale/channel/placeholder allowlist; sanitize policy markdown/html; separate Save Draft and Publish; immutable published versions; admin own profile can never edit role or access policy; revoke-other-sessions via server, not tokenVersion increment in client.
- **Gaps:** UI has `Create Template` but route register has list/update/publish only (`GAP-ADM-09`); service-category list/edit/toggle endpoints not registered (`GAP-ADM-10`); policy draft/version routes need precise DTO/status contract (`GAP-ADM-11`). Privacy rules display is informational and cannot become an unrestricted global toggle.

## 09 — Authoritative state transitions and concurrency

| Aggregate | Canonical states / transition boundary | Source of authority |
|---|---|---|
| Admin auth | Unknown → CredentialsValid → MFA Pending → MFA Verified → Active; Restricted/Expired | Backend sign-in + MFA and session records; not local boolean |
| User account | Pending / Active / Suspended / Deactivated | Reasoned Admin command, version check, audit and session invalidation |
| Company verification | Not Submitted → Pending Review → Needs Info / Verified / Rejected; Verified → Expired / Revoked; Appealed review | Contractor evidence submit, Admin exact-revision decision, appeal independent of account state |
| Announcement | Draft → Published/Scheduled → Delivery Queued → Delivered / Partial Failure | Admin publish + backend outbox; retries idempotent |
| Template/policy | Draft revision → Validated → Published → Superseded | Exact document version, reviewer and audit trail |
| Audit event | Recorded → Retained / Archived | Server append-only history, no client mutation |
| Project record | Draft / Active / OnHold / Completed etc. | Admin reads safe metadata only; cannot transition project status |

**Concurrency protocol:** GET renders `rowVersion`/ETag where supported; high-impact POST/PATCH transmits expectedVersion and `Idempotency-Key` according to final backend contract; 409/412 must show conflict and current server truth; unknown network outcome queries durable command status before repeat. For restricted account/verification/announcement outcomes, do **not** optimistically change `Verified`, `Suspended` or `Published` badges before backend confirms.

## 10 — API integration, DTO and error discipline

**API v2.4 factual baseline:** 271 registered method/path combinations; **31 PLATFORM_ADMIN-scoped operations** across module families (including a read-only aggregate AI-governance route). The route register has **10 fully typed key DTO schemas across the *entire* platform**; Admin-specific DTO completeness is not demonstrated. Do not assert 31 production-ready typed Admin clients from this design.

Use feature-specific repository ports and adapters. Path and method strings from the CSV register are canonical for this version; candidates in the gap register are **NOT** active API v2.4 routes. Define per-operation request/response JSON schema, required validation, pagination, error codes, protected fields and capability; generate a TypeScript client only after the complete OpenAPI DTO contract is validated. Runtime DTO validation at boundary helps detect server/client mismatch, including illegal verification state values.

**Problem response:** Use approved RFC 9457 `application/problem+json` shape with stable `errorCode` and `traceId`. Map 400/422 to inline field errors; 401 to reauthentication, 403 to role/access denied, 404 to not-visible/not-found, 409/412 to stale case, 429 to retry-later, and 5xx to recoverable error. Never display raw internal stack traces or private exception payloads.

**Queries:** Server-side pagination, deterministic sorting and allowlisted filters for large Users, Projects, Verification, Audits and Delivery lists. Attach current user/session/permission to cache keys and invalidate on role, suspension, MFA downgrade, logout or case decision. Use `AbortSignal`/RxJS cancellation for rapidly changed filters. All export endpoints must mirror exactly the same scope, not bypass it.

**Admin API contract operations:** full list is reproduced in Appendix B and `Registers/Admin_API_v2.4_Exact_Operations.csv` from the original 271-operation register. Missing actions are documented in `Registers/Admin_API_Gap_Register.csv`, with proposed candidates shown only as **future contract discussion**, not current `/v1` commitments.

## 11 — Persistence integration and database entities (backend-owned)

**Relevant existing v3.2 table references:** `users`, `auth_sessions`, `auth_challenges`, `organisations`, `organisation_memberships`, `verification_requests`, `verification_decision_history`, `account_restriction_records`, `projects`, `project_status_history`, `notifications`, `platform_announcements`, `notification_templates`, `notification_delivery_attempts`, `policy_help_docs`, `service_categories`, `audit_log_events`, and `file_assets`. The Admin client **never** reads tables directly and never imports SQL schema into TypeScript.

**Projection rules:** UserDirectorySummary omits password hashes, raw credential challenges, unapproved contact fields. VerificationCaseSummary includes evidence references only and, on explicit authorised action, short-lived private file grants. AdminProjectSummary is metadata only. AuditEventSummary omits secrets even when logging a failed auth. Template/Announcement/Policy use revisioned data and server-only publisher identity; read/write capabilities may differ. The optional `GET /v1/admin/ai-governance/vaults` is aggregate-only, with absolutely no source chunks, private documents, prompts or company margins exposed.

**Backend dependency:** EF Core migration ownership belongs to shared C# backend team, not the Admin Angular developer. Correct UI flows do not prove data tables, indices, unique constraints, grant policies or migrations have been executed. The existing 98-table database design is proposed pending migration tests and remaining product sign-offs.

## 12 — File preview, CSV exports and data minimisation

- Verification BRN/CIDA/TIN/evidence history must preserve submitted versions and object identity; only scope-authorised view grants, short expiry, type and size checks, safe previews, and audit events. Signed URLs are not generic permanent public properties.
- For CSV export, backend scope authorizes columns and rows, records an event and delivers sanitised data. CSV helpers must protect against spreadsheet formula injection (`=`, `+`, `-`, `@` and other locale-specific variants); never include raw JSON secrets or private project records.
- Audit export can be sensitive; user directory export may contain personal information. Respect retention/privacy approval and limit `ADM-SCR-004`, `ADM-SCR-006`, `ADM-SCR-008` to explicit fields. Exports may use short-lived server file grants or chunked authorized responses after contract sign-off.
- Category/policy/template Markdown should be escaped/sanitized before rendering. Dynamic placeholder names must be allowlisted: `{{ name }}`, `{{ projectTitle }}`, `{{ verificationState }}` are UI source examples, not unlimited server-side template evaluation.
- Upload/deletion/backup policies for BRN, tax, sanctions, appeal and audit artifacts are `OPEN` until privacy/legal agreement. Frontend cannot override server retention or object deletion policy.

## 13 — Design-system, responsiveness, accessibility and internationalisation

**Retain exact UI reference:** navy/charcoal governance shell with orange (`#EA580C`) primary actions, slate backgrounds, white glassy cards, Inter/System UI typography, status-driven semantic badges; no unrequested visual redesign. `ADM-SCR-001` desktop split at ~1440px with dark branding column and right card (max-width ~440px), stacked under `<=960px`. Shell sidebar ~248px desktop; tablet/mobile drawer and overlay. Retain input/text contrast, hover/focus states, policy banners, charts, and loading/empty/error/success displays.

**Accessibility requirements:** keyboard-only navigation and focus traps/return focus on dialogs; label each MFA box and group; meaningful table headings, aria labels for tabs, submit progress and errors; accessible chart alternative tables; scalable text with overflow/long Tamil/Sinhala names; no color-only status. `prefers-reduced-motion` respect. Language readiness English/Tamil/Sinhala where designed, using source-backed locale keys instead of arbitrary DOM string hacks. All server timestamps UTC; UI shows appropriately labelled local format (`DD MMM YYYY`), schedules must round-trip in explicitly selected timezone.

**Design tokens:** preserve approved source CSS and shared components. Avoid ad-hoc design invention from legacy body; if extracted source class conflicts with current privacy projection, adjust the rendered data and copy, not the whole layout.

## 14 — Performance, reliability, security and operational NFRs

| Domain | Implementation acceptance target | Status |
|---|---|---|
| Data isolation | Forbidden Admin fields absent from JSON, frontend caches, export, notifications and search indexes | Mandatory |
| Privileged sessions | No protected data on MFA pending, expired, revoked or suspended sessions | Mandatory |
| Consistency | Last confirmed backend state on high-impact commands; stale state conflict handled | Mandatory |
| Large lists | Server-side paging/filtering; index and endpoint performance budgets agreed | Numeric SLO OPEN |
| Async operations | Announcement delivery and export may be async; reliable feedback and retry status | Backend contract design |
| Resilience | Reject duplicate publish/restrict/decision commands; unknown outcome reconciled | Mandatory |
| Observability | `traceId`, safe error telemetry, redacted audit, denied-route signals | Mandatory |
| A11y | Keyboard, screen reader, zoom, mobile/tablet layouts work | Mandatory |
| Deployment | Independent admin origin, CI, secrets, preproduction smoke checks | Provider/region OPEN |
| Privacy/retention | Versioned policies for verification files, audit exports, users, IP metadata | Legal SLA OPEN |

Do not claim a fixed 99.9% availability, 500 ms API SLA, 30-day retention or zero-day photo purges unless approved product/security operations document establishes it. Source prototype UI values are demonstrations; real performance/capacity measurements require staging load tests.

## 15 — Testing, contract fixtures and development gates

**Test pyramid:** pure use case/state units; ViewModel signal tests; typed HTTP adapter/mapping tests with mocked responses; Angular route/component tests; API contract test fixtures; real backend integration tests (not frontend-only mocks); browser E2E for all 35 Admin use cases; cross-role negative security tests. Fixtures must include 401/403/404/409/412/422/429 and timeout/duplicate outcomes.

**P0 test gates before production:**

1. Password-only or demo 123456 cannot authenticate Admin; MFA claim always server-verified.
2. Unauthorized Owner/Contractor/Supervisor requests cannot read Admin routes or Admin API.
3. Admin cannot read Contractor-private finance, exact Owner contact/plot address, wages or Company AI Vault data from response payload.
4. Suspend/reinstate cannot target self or bypass reason, version, audit and session revocation.
5. Verification approval fails for incomplete checklist, stale revision, invalid evidence or missing rationale/expiry.
6. Appeal does not restore a suspended account or rewrite past verification decisions.
7. Repeat announcement publish/retry does not duplicate recipients or outbox events.
8. CSV audit/export includes only approved fields and itself creates evidence.
9. Versioned policies, templates, categories and own-profile changes cannot elevate Admin role or overwrite history.
10. All current `ADM-UC-001..035` have implemented feature, API, test, and status evidence, and not just a prototype mock.

**Test plan:** `Registers/Admin_Acceptance_and_Security_Tests.csv` is a 35-use-case test baseline plus additional negative critical-security scenarios. Candidate test IDs in this new architecture are design identifiers, not claims of executed passing tests.

## 16 — Code migration strategy from combined prototype

1. Freeze original `buildzync-web.zip`; inventory Admin UI components (`src/app/features/admin/*.ts`, `src/app/features/auth/admin-auth.component.ts`, `src/app/layouts/admin-shell.component.ts`, `admin-shared.ts`) and CSS assets. Preserve UI markup/design, but not authority of mock data.
2. Scaffold independent `buildzync-admin-web` Angular 22.1 project pinned to CI-tested versions; copy/migrate approved Admin components and shared presentation assets only. **Do not include Contractor/Engineer/Supervisor routes or their business stores**.
3. Replace `BuildZyncStoreService` Admin reads/writes and `MockAuthService` with feature use cases, domain repositories, server DTO mapping, session coordinator. Remove one-click MFA demo and hardcoded credentials.
4. Stand up Admin route guards and server auth/session integration; verify a 401/403/expired MFA never reveals protected screen. Then implement dashboard/directory/project/verification/notifications/audit/settings slices.
5. For each slice, map `ADM-SCR` + `ADM-UC` → exact registered API method/path → DTO mapping → status/event → tests. Register unresolved operations instead of inventing route strings.
6. Build backend Admin output projections to whitelist fields; change `ADM-SCR-005` prototype card data to safe aggregates; never leave hidden confidential fields in the fetched object.
7. Test cross-role events against real Contractor/Owner apps (verification status, account restriction, announcements, service taxonomy), with contract fixtures and role-specific auth.
8. Run full `npm ci`, lint, typecheck, unit/contract/browser E2E, security scan, production build and deployment smoke tests before accepting the application. These builds have not yet been run in this architecture-writing task.

**Suggested release sequencing is implementation dependency ordering**, not product Phase 1/Phase 2 scope reduction. All approved 35 Admin use cases remain in development scope. API gap resolution is a prerequisite to their real backend completion.

## 17 — Risks, gaps and pre-development decision gates

**Highest-impact open decisions:**

- **P0-SEC:** security owner to approve real Admin provisioning, TOTP factor enrollment/recovery, session refresh/cookie/CSRF strategy, protected and step-up actions; never ship static MFA shortcut.
- **P0-PRIV:** privacy owner to sign Admin metadata field allowlist and exceptional compliance access policy (`OPEN-05`). Until approval, deny ambiguous fields.
- **P0-CONTRACT:** API owner to complete missing Admin endpoint operations and fully typed DTOs. API v2.4 is a 271-route **design register**, not 271 complete schemas.
- **P0-COMPLIANCE:** exact verification appeal, checklist atomicity, validity/expiry, revoke and re-review status rules, evidence history and account independence.
- **P1-EXPORT:** approved export privacy, CSV injection, audit evidence and partial large exports; secure delivery/retry action contract.
- **P1-OPS:** hosting region/origin, CORS, retention, logging, backup/recovery, session timeout and monitoring numeric policies.
- **P1-RELEASE:** coordinated backend EF Core migration team and API contract freeze; Admin Angular cannot fix missing server state on its own.

**No-gap claim boundary:** this document is a full design reference **with explicit unresolved gaps**. The design is not an unconditional assertion that current API v2.4, Database v3.2 or static Angular prototype can already execute every Admin action. The `Admin_API_Gap_Register.csv` is mandatory for backend/API alignment before sprint acceptance.

## 18 — Final implementation checklist and handover acceptance

- [ ] Independent `buildzync-admin-web` repository, CI pipeline, fixed package lock and own deployment.
- [ ] All nine `ADM-SCR` IDs mapped; 35 `ADM-UC` IDs functionally tested; no duplicate/removed screens.
- [ ] Admin auth has *real* credential + MFA backend, no 123456 demo or mock session.
- [ ] All feature ViewModels use server repositories; no authoritative localStorage/seeded domain store.
- [ ] Guarded routes and field-level backend permissions match intended actions, revocations and exceptional access.
- [ ] Verification/appeal workflow, independent account restriction, versioning and audit implemented.
- [ ] Projects metadata-only projection tested by JSON inspection and negative authorization fixtures.
- [ ] All announcements, delivery retries, audit exports and category/template settings have explicit API contracts.
- [ ] OpenAPI typed schemas completed for consumed Admin operations and verified against C# handlers.
- [ ] Browser forms, charts, drawers, evidence preview and responsive accessibility remain true to approved UI.
- [ ] Outbox/audit/session invalidation tested across Owner, Contractor and Admin clients.
- [ ] No unsupported claim of fully executable production implementation from this document alone.

## Appendix A — Canonical source register

| ID | Authoritative asset | Scope used in this handover |
|---|---|---|
| S01 | `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md` | Current release boundary, mandatory real implementation, privacy, exclusions |
| S02 | `BuildZync_Platform_Admin_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` | 9 screens, 35 cases, updated rights, acceptance and historical reconciliation |
| S03 | `BuildZync_Admin_Portal_UI_UX_Architecture_Handover_CORRECTED_v2.1.md` | Exact designed UI routes, controls, status semantics and known privacy issue |
| S04 | `BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md` + complete CSV | Route/method definitions, role scopes, provisional DTOs and security |
| S05 | `BuildZync_Database_and_ER_v3.2_Final_Corrected.md` + table inventory | 98-table target schema, governance entity names, backend ownership |
| S06 | `BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md` | C# modules, tenant permissions, outbox, security and deployment contracts |
| S07 | `buildzync-web.zip` (static inspected prototype source) | Observed Angular package and exact Admin component/route migration input |
| S08 | `05_Platform_Admin_URS_User_Journeys_Web_UX_v2.1.docx` and `07_IA_Permissions_Conceptual_Data_Traceability_v2.1.docx` | Historical traces, only where not superseded by current corrected sources |

**Source count cautions:** Admin URS v2.2 records *112 explicitly present historical UR-ADM requirement rows* (IDs up to 120, eight absent); do not invent the missing eight. The correct `ADM-UC-035` belongs to verification appeal under `ADM-SCR-006`, not Settings, despite a stale inventory label. These lineage differences are resolved in the v2.2 URS and must stay resolved in the Angular implementation.


## Appendix B — Complete Admin API v2.4 operation inventory (exact registered paths)

All **31** Admin-scoped operations below were extracted unchanged from the full 271-operation API v2.4 CSV. They are registered designs, **not proof of deployed endpoints or fully typed DTOs**. Other authenticated shared operations (sign-in, MFA, `/v1/me`, notifications) are in the source register and are captured in the 35-UC mapping.

| Method | Registered path | Scope / screen |
|---|---|---|
| `GET` | `/v1/admin/verification-queue` | ADM-SCR-006 |
| `GET` | `/v1/admin/tenders` | Cross-app / shared |
| `GET` | `/v1/admin/projects/{projectId}/compliance-docs` | ADM-SCR-005 |
| `GET` | `/v1/admin/commercial/audits` | Cross-app / shared |
| `GET` | `/v1/admin/announcements` | ADM-SCR-007 |
| `POST` | `/v1/admin/announcements` | ADM-SCR-007 |
| `PATCH` | `/v1/admin/announcements/{announcementId}` | ADM-SCR-007 |
| `GET` | `/v1/admin/announcements/{announcementId}/delivery` | ADM-SCR-007 |
| `POST` | `/v1/admin/announcements/{announcementId}/publish` | ADM-SCR-007 |
| `GET` | `/v1/admin/audit-logs` | ADM-SCR-008 |
| `GET` | `/v1/admin/audit-logs/{auditEventId}` | ADM-SCR-008 |
| `GET` | `/v1/admin/dashboard` | Cross-app / shared |
| `GET` | `/v1/admin/notification-templates` | Cross-app / shared |
| `PATCH` | `/v1/admin/notification-templates/{templateId}` | Cross-app / shared |
| `POST` | `/v1/admin/notification-templates/{templateId}/publish` | Cross-app / shared |
| `GET` | `/v1/admin/organisations` | Cross-app / shared |
| `GET` | `/v1/admin/organisations/{organisationId}` | Cross-app / shared |
| `GET` | `/v1/admin/policies` | ADM-SCR-009 |
| `POST` | `/v1/admin/policies` | ADM-SCR-009 |
| `GET` | `/v1/admin/projects` | ADM-SCR-005 |
| `GET` | `/v1/admin/projects/{projectId}` | ADM-SCR-005 |
| `GET` | `/v1/admin/settings` | ADM-SCR-009 |
| `PATCH` | `/v1/admin/settings/{settingKey}` | ADM-SCR-009 |
| `GET` | `/v1/admin/users` | ADM-SCR-004 |
| `GET` | `/v1/admin/users/{userId}` | ADM-SCR-004 |
| `POST` | `/v1/admin/users/{userId}/reactivate` | ADM-SCR-004 |
| `POST` | `/v1/admin/users/{userId}/restrict` | ADM-SCR-004 |
| `GET` | `/v1/admin/verification-submissions` | ADM-SCR-006 |
| `GET` | `/v1/admin/verification-submissions/{submissionId}` | ADM-SCR-006 |
| `POST` | `/v1/admin/verification-submissions/{submissionId}/decision` | ADM-SCR-006 |
| `GET` | `/v1/admin/ai-governance/vaults` | ADM-SCR-009 |

## Appendix C — All 35 designed Admin use cases and backend operation traceability

The use-case descriptions below are **extracted from Admin URS v2.2**, with exact UC ID and screen ownership. The candidate mapping is a design assignment to real registered `/v1` operations; any unresolved step is marked `GAP`. Full original trigger/required/acceptance text lives in `Registers/Admin_UI_UC_to_API_Traceability.csv`.

| Use case | Source screen | Registered API mapping or integration | Gap |
|---|---|---|---|
| ADM-UC-001 | ADM-SCR-001 | `POST /v1/auth/sign-in` | — |
| ADM-UC-002 | ADM-SCR-001 | `POST /v1/auth/mfa/verify`; `GET /v1/me` | — |
| ADM-UC-003 | ADM-SCR-001 | `POST /v1/auth/recovery/start`; `POST /v1/auth/recovery/complete` | — |
| ADM-UC-004 | ADM-SCR-002 | `POST /v1/auth/sign-out` | — |
| ADM-UC-005 | ADM-SCR-003 | `GET /v1/admin/dashboard` | GAP-ADM-01 |
| ADM-UC-006 | ADM-SCR-003 | `GET /v1/admin/dashboard` | — |
| ADM-UC-007 | ADM-SCR-004 | `GET /v1/admin/users` | — |
| ADM-UC-008 | ADM-SCR-004 | `GET /v1/admin/users/{userId}` | — |
| ADM-UC-009 | ADM-SCR-004 | `POST /v1/admin/users/{userId}/restrict` | — |
| ADM-UC-010 | ADM-SCR-004 | `POST /v1/admin/users/{userId}/reactivate` | — |
| ADM-UC-011 | ADM-SCR-004 | `GET /v1/admin/users` | GAP-ADM-02 |
| ADM-UC-012 | ADM-SCR-005 | `GET /v1/admin/projects` | — |
| ADM-UC-013 | ADM-SCR-005 | `GET /v1/admin/projects` | GAP-ADM-03 |
| ADM-UC-014 | ADM-SCR-005 | `GET /v1/admin/projects/{projectId}` | GAP-ADM-03 |
| ADM-UC-015 | ADM-SCR-006 | `GET /v1/admin/verification-submissions` | — |
| ADM-UC-016 | ADM-SCR-006 | `GET /v1/admin/verification-submissions/{submissionId}` | — |
| ADM-UC-017 | ADM-SCR-006 | `GET /v1/admin/verification-submissions/{submissionId}` | GAP-ADM-06 |
| ADM-UC-018 | ADM-SCR-006 | `GET /v1/admin/verification-submissions/{submissionId}` | GAP-ADM-04 |
| ADM-UC-019 | ADM-SCR-006 | `POST /v1/admin/verification-submissions/{submissionId}/decision` | GAP-ADM-06 |
| ADM-UC-020 | ADM-SCR-006 | `POST /v1/admin/verification-submissions/{submissionId}/decision` | GAP-ADM-06 |
| ADM-UC-021 | ADM-SCR-007 | `GET /v1/notifications`; `POST /v1/notifications/{notificationId}/read` | — |
| ADM-UC-022 | ADM-SCR-007 | `POST /v1/admin/announcements`; `POST /v1/admin/announcements/{announcementId}/publish` | — |
| ADM-UC-023 | ADM-SCR-007 | `GET /v1/admin/announcements/{announcementId}/delivery` | GAP-ADM-07 |
| ADM-UC-024 | ADM-SCR-008 | `GET /v1/admin/audit-logs` | — |
| ADM-UC-025 | ADM-SCR-008 | `GET /v1/admin/audit-logs/{auditEventId}` | — |
| ADM-UC-026 | ADM-SCR-008 | `GET /v1/admin/audit-logs` | GAP-ADM-08 |
| ADM-UC-027 | ADM-SCR-009 | `GET /v1/admin/settings`; `GET /v1/admin/notification-templates`; `GET /v1/admin/policies` | — |
| ADM-UC-028 | ADM-SCR-009 | `GET /v1/admin/notification-templates`; `PATCH /v1/admin/notification-templates/{templateId}` | GAP-ADM-09 |
| ADM-UC-029 | ADM-SCR-009 | `GET /v1/admin/policies`; `POST /v1/admin/policies` | GAP-ADM-11 |
| ADM-UC-030 | ADM-SCR-009 | `GET /v1/me`; `PATCH /v1/me` | — |
| ADM-UC-031 | ADM-SCR-009 | `GET /v1/me/sessions` | — |
| ADM-UC-032 | ADM-SCR-009 | `DELETE /v1/me/sessions` | — |
| ADM-UC-033 | ADM-SCR-009 | `GET /v1/admin/settings` | GAP-ADM-10 |
| ADM-UC-034 | ADM-SCR-009 | `GET /v1/admin/settings` | — |
| ADM-UC-035 | ADM-SCR-006 | `GET /v1/admin/verification-submissions/{submissionId}` | GAP-ADM-05 |

## Appendix D — API gap register (required before real development sign-off)

The gap descriptions are based on the actual **current** UI requirements compared with the **registered** API v2.4 routes. They do **not** assert unregistered endpoints exist. See `Registers/Admin_API_Gap_Register.csv` for the complete owner/action details.

| Gap | Priority | Missing/ambiguous contract | Impacted UC |
|---|---|---|---|
| GAP-ADM-01 | P1 | Dashboard period API query | ADM-UC-005/006 |
| GAP-ADM-02 | P0 | Auditable user-directory export | ADM-UC-011 |
| GAP-ADM-03 | P1 | Admin project filter contract | ADM-UC-013/014 |
| GAP-ADM-04 | P0 | Persist verification checklist | ADM-UC-018 |
| GAP-ADM-05 | P0 | Verification appeal review | ADM-UC-035 |
| GAP-ADM-06 | P0 | Evidence access and decision DTO | ADM-UC-017/019/020 |
| GAP-ADM-07 | P0 | Notification delivery retry | ADM-UC-023 |
| GAP-ADM-08 | P0 | Audit log export | ADM-UC-026 |
| GAP-ADM-09 | P1 | Create notification templates | ADM-UC-028 |
| GAP-ADM-10 | P0 | Service categories CRUD/toggle | ADM-UC-033 |
| GAP-ADM-11 | P1 | Policy draft vs publish semantics | ADM-UC-029 |
| GAP-ADM-12 | P0 | Production Admin auth issuance/provisioning | ADM-UC-001/002/003 |
| GAP-ADM-13 | P0 | Privacy-safe metadata allowlist | ADM-UC-012/014 |

## Appendix E — Admin security and functional acceptance catalogue

The following **source-derived** test scenarios are from Admin URS v2.2. Extra proposed negative tests are supplied separately in the CSV. This document does not assert any of them have been run.

| Test | Scenario | Required result |
|---|---|---|
| ADM-AT-01 | Admin public self-registration attempt | Deny; no public Admin registration page/API. |
| ADM-AT-02 | Correct password without MFA | Deny protected data and routes until verified MFA. |
| ADM-AT-03 | Demo MFA 123456 / fixed one-click autofill | Cannot authenticate production account; remove demo action. |
| ADM-AT-04 | Invalid/expired/replayed MFA and repeated failures | Server rejects; audit/limits applied under signed-off security policy. |
| ADM-AT-05 | Admin sign-out and token reuse | Backend invalidates session; no cached project/user sensitive data on back navigation. |
| ADM-AT-06 | Dashboard timeframe and KPI navigation | Counts match scoped filters with working endpoints and correct drill-down. |
| ADM-AT-07 | User search, role and state filters | Query returns only permitted fields, paginated; no cross-role leakage. |
| ADM-AT-08 | User detail and restricted data | Only fields permitted to Admin are returned; no password hashes. |
| ADM-AT-09 | Suspension missing policy reason | Reject with validation; do not change account state. |
| ADM-AT-10 | Suspend active user with valid rationale | Reasoned state transition + audit + all old sessions revoked. |
| ADM-AT-11 | Attempt Admin self-suspension | Deny both UI and backend. |
| ADM-AT-12 | Reinstate account | Independent reasoned state transition; old suspension history remains. |
| ADM-AT-13 | User directory CSV export | Authorised, sanitised fields only; export audit recorded. |
| ADM-AT-14 | Admin project registry filter | Read-only minimised project metadata; no restricted contract/financial/private fields. |
| ADM-AT-15 | Search by restricted project owner/plot data | No data inference via search suggestions, filters, errors or exports. |
| ADM-AT-16 | Verification queue KPI/case open | Case IDs, state and evidence versions match backend records. |
| ADM-AT-17 | Verification evidence file access | Private authorised view only; expired links and unrelated company denied. |
| ADM-AT-18 | Approve without completed checklist | Server denies even if frontend bypassed. |
| ADM-AT-19 | Approve verified case with requirements | Record reason/checklist/expiry/version and notification. |
| ADM-AT-20 | Needs-info, reject, revoke | Reason required; prior evidence and decisions preserved. |
| ADM-AT-21 | Appeal to verification decision | Revision-bound decision; appeal alone never reactivates account. |
| ADM-AT-22 | Notifications filter and deep links | Visibility re-authorised on destination; read status not approval. |
| ADM-AT-23 | Announcement publish with scoped audience | Versioned publish; selected audience only; audit emitted. |
| ADM-AT-24 | Repeated announcement delivery/retry | Idempotent retry; no duplicate records or audience leakage. |
| ADM-AT-25 | Audit Activity/Sign-in/Denied filters | Chronological, server-owned, authorised records only. |
| ADM-AT-26 | Audit event detail includes tokens/private payload | Sensitive payload redacted; no secrets in UI. |
| ADM-AT-27 | Audit CSV export | Role-limited and minimised; export itself logged. |
| ADM-AT-28 | Template editor / save | Server validation; version preservation; no unsafe script/token exposure. |
| ADM-AT-29 | Policy/help publish | Correct revision + audit; previous version accessible under policy. |
| ADM-AT-30 | Own profile change and session revocation | Cannot escalate roles; revoke-other-sessions invalidates tokens. |
| ADM-AT-31 | Category status toggle | Authorized taxonomy change only; no supplier login enabled. |
| ADM-AT-32 | Admin attempts to attest GRN / approve variation | 403 denied; zero mutation and audit of attempt. |
| ADM-AT-33 | Suspended Contractor signs in with Google | Google identity success does not bypass BuildZync account restriction. |
| ADM-AT-34 | Other-organisation private document/AI vault request | Denied even by manually constructing API URL. |
| ADM-AT-35 | Open legacy complaint/support/trial/moderation route | Not registered as active Admin product module. |
| ADM-AT-36 | Concurrent verification/restriction submissions | Stale version rejected; no duplicate history or double decision. |

## Appendix F — Architecture diagrams (editable DOT source included)

Six figures below are architecture **design proposals**, not observed deployments. They are supplied as `.dot`, `.svg`, `.png` in `Diagrams/`.

### Figure 1 — Three client boundaries and the shared Backend

![Figure 1 — Three client boundaries and the shared Backend](Diagrams/01_system_context.png){width=6.2in}

### Figure 2 — Clean MVVM code ownership / dependencies

![Figure 2 — Clean MVVM code ownership / dependencies](Diagrams/02_feature_layers.png){width=6.2in}

### Figure 3 — Real Admin MFA authentication states

![Figure 3 — Real Admin MFA authentication states](Diagrams/03_admin_mfa.png){width=6.2in}

### Figure 4 — Versioned verification and independent account state

![Figure 4 — Versioned verification and independent account state](Diagrams/04_verification_flow.png){width=6.2in}

### Figure 5 — Field-level privacy projection and auditable Admin read

![Figure 5 — Field-level privacy projection and auditable Admin read](Diagrams/05_governance_data.png){width=6.2in}

### Figure 6 — Extract-from-prototype and independent Admin deployment

![Figure 6 — Extract-from-prototype and independent Admin deployment](Diagrams/06_migration_deployment.png){width=6.2in}


## Appendix G — Document build and validation scope

- Static source QA: 9 exact ADM-SCR IDs, 35 exact ADM-UC IDs, 271 API routes, 31 directly Admin-scoped routes, 98 Database v3.2 tables, 6 diagram sources, and 13 documented contract gaps.
- Document QA: Markdown/Word/PDF conversion and diagram render; no executable Angular app created, no API/DB migration executed, no access-control penetration test or hosted deployment performed.
- **Final design acceptance:** Suitable as the dedicated Admin architecture reference **only when used together with the explicit open-issue registers**. Engineering must close P0 security, privacy and API contract gaps before calling the actual implementation production-ready.
