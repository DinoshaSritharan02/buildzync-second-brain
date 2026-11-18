# BUILDZYNC — Main Contractor + Site Supervisor Angular Web

**Full Technical Architecture & Implementation Handover v1.0 — Final Design Reference**  
**Document ID:** BZ-ARCH-CON-ANG-2026-V1.0  
**Prepared:** 17 November 2026  
**Software project:** `buildzync-contractor-web` (one Angular app with separate Contractor PM and restricted Site Supervisor shells)  
**Backend:** Shared C# / ASP.NET Core Architecture v1.0  
**System contracts:** Master BRD v2.2; Contractor URS v2.2; final corrected Contractor UI/UX v2.1; Database v3.2; API v2.4  
**Design status:** FINAL DOCUMENT / **PENDING ENGINEERING IMPLEMENTATION, CONTRACT COMPLETION AND SIGN-OFF**

> **Release maturity and evidence boundary:** The document is an implementation **design**, not a compiled Angular application, completed DTO schema, deployed authentication provider or security certification. Current prototype screens contain mock services/localStorage. All **31 current Contractor/Supervisor UI screens and 58 use cases** remain development scope; features requiring unapproved authorization or Owner-link semantics are designed but must be feature-gated until safe. The API register has 271 operations system-wide, but only 10 fully typed OpenAPI key operation DTOs; remaining typed schemas are incomplete. Database v3.2 has 98 proposed tables, not migrated PostgreSQL structures.

**Document legend:** `SOURCE` = confirmed current product/UI rule; `OBSERVED` = static fact from the uploaded prototype ZIP; `DESIGN` = chosen architecture recommendation; `REGISTERED API` = exact method/path in v2.4 but not deployed; `GAP` = missing/ambiguous contract or policy; `GATED` = implement safe shell and UX but deny protected execution until approved; `EXCLUDED` = superseded scope.

## Document map

1. Executive architecture decision and source authority  
2. Overall system topology, roles and boundaries  
3. Technology stack, standards and architecture decisions  
4. Angular solution layout and code migration strategy  
5. Feature-based Clean Architecture + MVVM contracts  
6. Complete feature ownership matrix  
7. 31-screen UX/route inventory and 58-use-case traceability  
8. Authentication: real Google OIDC, staff invitation and session security  
9. Authorization, tenant scopes, feature flags and data projections  
10. Core product workflows and state machines  
11. API v2.4 integration, DTO maturity, errors, idempotency and concurrency  
12. Server data, Signals, RxJS, caching, drafts and forms  
13. Finance, precision and claim reconciliation  
14. Files, revisions, uploads and deletion governance  
15. AI, Company Vault RAG and ML integration  
16. Notifications, chat, event stream and lifecycle  
17. Localization, design system and responsive/a11y  
18. Security/privacy and threat model  
19. Testing, coverage and contract validation  
20. CI/CD, environments, deployment and operations  
21. Development sequence and migration acceptance gates  
22. GAP register, decision log and delivery checklists  
Appendices: full registers, validated operation counts, seven editable diagrams and source lineage.

## 1 — Executive architecture decision and source authority

**Final architectural direction:** Separate **Angular 22.1 standalone-components Contractor SPA**, with Contractor PM area and invited Site Supervisor restricted workspace, using **feature-first Clean Architecture + MVVM + Angular Signals**. Domain and use cases do not depend on Angular. HTTP adapters consume generated/validated API v2.4 DTOs. A single ASP.NET Core backend authorizes every command, persists PostgreSQL v3.2 business records and AI outputs; frontend never connects directly to SQL or an AI provider.

**Do not create** a second Supervisor app, duplicate Admin app code or a worker/supplier login. Site Engineer screens visible in historical prototype remain gated pending authorization design. Contractor-created private projects and unlinked Owner acceptance are also gated. Complete architecture coverage does **not** imply automatically enabling unsafe transitions.

### 1.1 Source precedence and reconciliation

| Priority | Authoritative source | Implementation consequence |
| --- | --- | --- |
| 1 | Master BRD v2.2 (17 Nov 2026) | Mandatory UI functionality, Google Sign-in, exclusions, 14 AI capability coverage. |
| 2 | Contractor URS v2.2 | 192 historical UR-MC entries reconciled; 15 workflows; 31 screens; 58 UI cases and 36 source tests. |
| 3 | Contractor UI/UX Handover CORRECTED v2.1 | Preserve 31 existing visual screen layouts; existing mock UI is not production proof. |
| 4 | API v2.4 + Backend Architecture v1.0 | 271 exact registered method/paths; Google OIDC; C# roles; 10 typed DTOs, 261 provisional. |
| 5 | Database & ER v3.2 | 98 proposed tables; LKR minor-units; AI Vault/pgvector; Google issuer+subject mapping. |
| 6 | Owner/Admin v2.2 and v2.1 handovers; Site Supervisor URS v2.1 | Cross-actor Owner approval, Admin verification and Supervisor-only GRN rights. |
| 7 | Legacy Contractor Architecture PDF v2.1; buildzync-web.zip | Reference for 20 feature folders/Angular patterns; old 99 proposed API paths superseded; static prototype only. |

**Specific changes since 59-page legacy Contractor architecture:** Replace its 99 proposed HTTP operations with the exact registered v2.4 contract; update standalone Admin split; require real Google OIDC; align 31 canonical screen IDs rather than 26+15 reusable template IDs; include v3.2 minor-unit money and 14 AI capabilities; preserve Site Engineer/contractor private project as gated designs, not granted actions. Never reintroduce 1–5 competitive tenders, public tender marketplace, Supplier portal, autonomous payment settlement or standalone Snag List.

### 1.2 Delivery boundary

Implementation-ready in the **architectural** sense means: agreed module boundaries, route ownership, component responsibilities, cross-role workflow invariants, technical dependencies, exact known API route references, design QA and explicit gaps. Implementation still requires TypeScript code, all provisional OpenAPI DTOs, C# API implementations, migrations, real Google credentials and passing tests.

## 2 — System topology, actor and trust boundaries

![BuildZync Contractor app context](Diagrams/01_system_context.png)

- **Owner Flutter:** originates private tenders; selects quote; signs own agreement; receives PM-published records; accepts task/milestone; approves variations; records external transfer proof; responds to handover.
- **Contractor PM Angular:** owns firm profile/rates, bidding, BOQ, WBS, staff, purchasing, financial evidence, PM review/publication, official claims and handover.
- **Site Supervisor Angular:** inside the same Contractor deployment, assigned sites only; physical attendance, task evidence, reports, needs, onsite goods receipt and internal chat.
- **Admin Angular:** separate deployment, company verification and limited platform governance; not a fallback operational superuser.
- **Shared .NET API:** authoritative role/org/project/version checks, immutable events, tenancy, business rules, audit, file service, AI gateway and outbox.
- **PostgreSQL v3.2 and private object storage:** never accessible from browser; provider-specific secrets and company AI vault private knowledge stay server side.

**Core lifecycle:** Owner draft → 1-firm direct request or 2–3-firm competitive private tender → Contractor invitation response → immutable quotation → Owner selection → dual exact-version agreement confirmation → Active execution → Supervisor field evidence → PM review/publish → Owner inspection/decisions → claims/external bank confirmation → variation approvals → handover acknowledgment.

## 3 — Technology stack, coding rules and decisions

| Concern | Architecture choice | Evidence / constraint |
| --- | --- | --- |
| Language/runtime | Angular `^22.1.0` and TypeScript `~6.0.2` observed; pin tested exact lockfile | Prototype packages observed, not compiled in this handover. |
| UI | Standalone components, Angular Router, typed reactive forms | Retain approved screen shell and BuildZync design tokens. |
| Presentation | Feature-scoped injectable ViewModels with `signal`, `computed`; RxJS for async HTTP | Server owns durable state and role decisions. |
| Domain/application | Pure entities/value objects, use cases, domain repository ports | No Angular/DOM/HttpClient imports in domain. |
| Data | HttpClient adapter, DTO runtime validation, mappers, unified error model | Exact API v2.4; DTO schemas still need completion. |
| Identity | Real Google OIDC + email/password; one-time Supervisor invite | Google succeeds != company verified; no fake accounts. |
| Money | LKR minor-units decimal strings as v3.2/v2.4 design | Tax/rounding and compatibility policy must be approved. |
| Realtime | Existing REST chat + notifications SSE; other transports conditional | No unauthorized channels in stream payload. |
| File/AI | Backend-mediated private files, .NET AI/RAG, background jobs | No provider keys/firm private margin sent from browser to unauthorized actor. |
| Testing | Vitest units, Angular Testing, browser E2E, contract fixtures, import-boundary lint | Counts/examples not evidence tests already pass. |

### 3.1 Architecture decision records

The complete 18-entry ADR register is supplied as **`Registers/Contractor_Architecture_Decision_Register.csv`**. Key decisions: independent Contractor/Admin deployments; same PM/Supervisor application but distinct shells and capability DTOs; clean inward dependencies; canonical CON-SCR IDs; real OIDC; backend authorization; source-traceable money and AI; no client-authoritative state; no standalone snag page; gated Engineer/private project activation.

## 4 — Angular solution structure and prototype migration

```text
buildzync-contractor-web/
├── package.json / package-lock.json / angular.json / tsconfig*.json
├── eslint.config.* / vitest.config.* / public/
├── src/
│   ├── main.ts                 # bootstrapApplication
│   ├── styles.scss             # approved BuildZync design tokens
│   ├── app/
│   │   ├── app.config.ts       # provideRouter, provideHttpClient, interceptors
│   │   ├── app.routes.ts       # NO /admin or active /engineer route family
│   │   ├── core/
│   │   │   ├── auth/           # verified principal, session, refresh coordinator
│   │   │   ├── authorization/  # visual route guards and capability hints
│   │   │   ├── http/           # interceptors, RFC9457 errors, cancellation
│   │   │   ├── api-contracts/  # generated DTOs, schema validators, mappers
│   │   │   ├── config/         # public, per-env config (NO secrets)
│   │   │   ├── money/          # decimal-string/BigInt parsing + display
│   │   │   ├── files/          # upload intent, cancellation, scan/result
│   │   │   ├── telemetry/      # correlation IDs, privacy-safe metrics
│   │   │   └── i18n/          # EN / TA / SI app strings
│   │   ├── shells/
│   │   │   ├── public-shell/
│   │   │   ├── auth-shell/
│   │   │   ├── pm-shell/          # ContractorShellComponent migration
│   │   │   └── supervisor-shell/  # denied finance/Owner-chat routes
│   │   ├── shared/
│   │   │   ├── ui/ forms/ tables/ lightbox/ progress/
│   │   │   ├── design-system/ accessibility/ dialog/
│   │   │   └── states/             # loading/empty/403/409/offline
│   │   └── features/
│   │       ├── auth/ company-profile/ dashboard/ tenders/
│   │       ├── agreements/ projects/ planning/ staff-access/
│   │       ├── site-operations/ site-reports/ procurement/ finance/
│   │       ├── documents/ owner-decisions/ variations/
│   │       ├── issues-quality/ communication/ handover/
│   │       ├── notifications/ account-settings/
│   │       └── ai/                 # composed UI facades; private API access
└── tests/
    ├── architecture/ api-contracts/ auth/ role-security/
    ├── workflow/ visual-regression/ e2e/ fixtures/
```

**Source distinction:** The 20 top-level feature names reflect the existing Contractor architecture design. `ai/` is a cross-feature UI composition/orchestration **proposal**, not a 21st product portal. It may instead be grouped inside `company-profile`, `tenders`, `site-reports`, `planning` and `communication` with one shared typed AI adapter; decide one code owner to avoid duplicate state. Other folder names are target structure, not assertions that source ZIP already contains these files.

### 4.1 Observed prototype code — extraction plan

`buildzync-web.zip` contains one `app.routes.ts` with `/contractor/*`, `/supervisor/*`, `/admin/*`, and legacy `/engineer/*` redirects. The ZIP shows `ContractorShellComponent`, `AdminShellComponent`, site-supervisor components, mock authentication and a root `BuildZyncStoreService`; its localStorage-derived business state is **prototype behavior**, not a backend.

1. Snapshot baseline and screen assets; preserve approved layout, labels and interactions from `CON-SCR-001..031`.
2. Create clean `buildzync-contractor-web` Angular workspace; copy only Contractor, auth (non-Admin), Supervisor, common visual tokens and needed assets. Admin components/routes/services belong in `buildzync-admin-web`, not this bundle.
3. Route all `/engineer/*` legacy links to explicit access-denied/feature-off states (or safe static redirects), not into Supervisor privileges. Scope future Engineer feature behind server flags/RBAC.
4. Replace root business store, fixed OTP (`123456`), preset Google picker, demo temporary staff credentials and mocked Owner confirmation with real .NET repositories and authenticated server state.
5. Migrate one vertical slice at a time: View → feature ViewModel → use case → domain repository interface → HTTP adapter; import tests forbid leakage of mock `BuildZyncStoreService` into production features.
6. Contract-test both PM and Supervisor projections, then remove unused Admin/Engineer/supplier code and dead mocks; do not submit a screen merely because it renders.

![Target Clean Architecture dependency direction](Diagrams/02_clean_mvvm.png)

## 5 — Feature-first Clean Architecture and MVVM

**Source-code dependencies:** Presentation imports its feature application/domain and Shared UI only. Application imports pure domain types and repository ports. Data imports domain ports and transport DTO validators, never ViewModel. Composition root binds adapters with DI. Runtime flow is UI → VM → UseCase → Repository port → HTTP adapter → .NET API → server-confirmed result → VM Signal.

```text
features/site-reports/
  presentation/
    pm/report-review.component.ts + report-review.viewmodel.ts
    supervisor/daily-report.component.ts + daily-report.viewmodel.ts
    components/photo-evidence-list.component.ts
  application/use-cases/
    save-report-draft.usecase.ts
    submit-daily-report.usecase.ts
    return-report.usecase.ts
    publish-report.usecase.ts
  domain/
    models/site-report.ts, site-report-status.ts
    repositories/site-report.repository.ts
  data/
    dtos/site-report.dto.ts
    mappers/site-report.mapper.ts
    http/site-report-http.repository.ts
  site-report.providers.ts / site-report.routes.ts
```

**View contract:** rendering, accessible interactions, form binding and visible feedback; no raw `HttpClient` or trusted role decisions. **ViewModel:** signal-based loading/empty/ready/saving/conflict states, derived eligibility hints, explicit commands, teardown of stale requests. **Use case:** one named user intent and valid input, no browser APIs. **Repository port:** data interface owned inward; actual HTTP adapter owns API URLs, field/rowVersion mapping. **Backend:** exact capability, transaction and version authority.

**Example server-confirmed task publication:** PM opens Supervisor-completed task → reads exact evidence revision → clicks publish → VM sends `expectedVersion` + idempotency key to registered `POST /v1/contractor/projects/{projectId}/tasks/{taskId}/publish` → backend checks original Supervisor evidence and PM role → returns published projection → UI updates visible badge. It must never set `publishedToOwner=true` before server success.

### 5.1 State and error contract

- Use one standard `Loadable<T>` UI state per feature: `initial`, `loading`, `ready`, `empty`, `error`, `forbidden`, `conflict`, `unknownOutcome`. These UI states are **not** persisted business status enums.
- For writes: prevent double-click; attach row revision/If-Match + Idempotency-Key where required; on `409/412` refresh the exact record, show conflict and never silently overwrite.
- For `401`, coordinate refresh or sign-out; on `403`, immediately erase sensitive screen cache; on `404`, do not infer private record exists; `422` maps field errors; `429` backoff; network timeout of a committed write is `unknownOutcome`, not automatic failure/success.
- Query keys include actor user, org, project, filters, page and revision; invalidate on logout, staff revocation, company suspension, role switching and project context change.
- Use typed Angular Reactive Forms with unsaved-changes warnings and upload progress; no global mutable business store.

## 6 — Feature ownership and permissions

| Feature / owned domain | Functional responsibility | Source roles | CON-SCR | API v2.4 module |
| --- | --- | --- | --- | --- |
| auth | Sign-in, Google OIDC, OTP/recovery, Supervisor invite | PM / invited Supervisor | 02–08 | 01 |
| company-profile | Firm profile, portfolio, BRN/CIDA, appeal | PM | 010 | 02 |
| dashboard | PM portfolio/actions and assigned field hub | PM + assigned Supervisor | 009,025 | 03,04,06 |
| tenders | Private invites, addenda, BOQ, revisions, clarifications | PM | 012 | 04 |
| agreements | Exact-version mutual confirmation | PM | 012 | 04 |
| projects | Portfolio, clients, private-link gate, workspace context | PM / assigned field read | 011,014,017,026,027 | 03 |
| planning | Milestones, WBS, tasks, RFI, evidence publication | PM; Supervisor assigned operations | 018,028 | 05 |
| staff-access | Invite Supervisor, assign/revoke access | PM; assigned Supervisor activation | 013,006,007 | 02,03 |
| site-operations | Non-account workers, attendance, muster verification | Assigned Supervisor recorder; PM review | 019,029 | 06 |
| site-reports | Daily logs, revisions, submission, PM publication | Supervisor writer; PM publisher | 019,030 | 06 |
| procurement | Material need, curated choices, vendors/PO, GRN | PM purchasing; Supervisor physical GRN | 020,030 | 07,10 |
| finance | Claims, labour/machinery costs, bank receipts, allocations | PM ONLY | 021 | 09 |
| documents | Versioned drawings, technical checks, publish/withdraw | PM publisher; field read only | 022,030 | 08 |
| owner-decisions | Owner choices, allowances, material advance | PM prepares/publishes; Owner decides | 020 | 10 |
| variations | Scope/cost/time proposals and exact-version decisions | PM prepares; Owner approves | 023 | 10 |
| issues-quality | Task-linked defects, rectify, review, checklist | Supervisor evidence; PM coordinates | 018,024,028 | 05 |
| communication | Owner-PM and internal site chat, task clarifications | PM both; field INTERNAL only | 017,030 | 12 |
| handover | Package versions, warranty/as-built, Owner response | PM publishes; Owner responds | 024 | 11 |
| notifications | Role-scoped alerts/deep links and stream | PM + assigned Supervisor | 015 | 12 |
| account-settings | Own profile, locale, sessions and policies | Own authenticated user | 016 | 01 |
| AI composition | Vault, BOQ, speech, translate, vision, forecasts | PM private; Supervisor limited voice | 012,017,018,030,031 | 14 |

**No cross-feature private ViewModel imports:** `projects` may compose feature route outlets; features communicate through published `application` ports and backend state. `core` contains technical plumbing only; it must not become another BuildZync global state store.

### 6.1 PM vs Supervisor capability table

| Operation | Contractor PM | Assigned Site Supervisor | Server invariant |
| --- | --- | --- | --- |
| Tender/BOQ/Agreement | Yes | No | Must belong to invited firm; quote immutable on submit. |
| Task create/assign | Yes | Field read/update assigned only | Project-task-actor scopes validated. |
| Task/photo evidence submit | Review and publish | Submit field evidence | Owner sees published snapshot only. |
| Worker/attendance | Review, restricted corrections | Record original assigned-site facts | Worker is record, not login. |
| Vendor/PO prices | PM only | Only redacted expected delivery | Supplier has no authenticated portal. |
| Physical GRN | Review exceptions, no attestation | Attest actual delivery | Attributable physical quantities and condition. |
| Private wages, profit, AI rate Vault | Yes | No | Never sent in field API payload. |
| Claim/bank verification | Yes | No | No electronic funds transfer. |
| Owner chat | Yes | Never | Field internal channel only. |
| Company AI Vault | Yes | No | Server enforces org isolation. |
| Project documents | Publish | Read allowed active sheets | Upload != publish. |
| Handover | Prepare/publish | Evidence support only | Owner acknowledgment is separate. |

## 7 — Canonical UI screens, routes and use-case traceability

**Canonical inventory:** `CON-SCR-001..031` represent designed screens/workspace tabs, and `CON-UC-001..058` represent business actions. A shared tab or modal does not imply an additional route or screen. The historical architecture's `PM-01..26` and `SUP-01..15` are reusable template examples, **not** approved screen IDs. The full untruncated source route, roles and UC mappings are preserved in `Registers/Contractor_31_Screen_Inventory.csv`.

| Screen | Designed screen / workspace | Current UI route (summary) | Production rule |
| --- | --- | --- | --- |
| CON-SCR-001 | Public Landing & Verified Contractor Directory | Root / (LandingPageComponent) | Role/project scoped |
| CON-SCR-002 | Contractor & Staff Sign-In | /auth?mode=signin (AuthWorkspaceComponent) | Role/project scoped |
| CON-SCR-003 | Contracting Firm Registration | /auth?mode=register (AuthWorkspaceComponent) | Role/project scoped |
| CON-SCR-004 | Email OTP Verification | /auth?mode=otp (AuthWorkspaceComponent) | PM-only |
| CON-SCR-005 | Password Recovery & Reset | /auth?mode=reset (AuthWorkspaceComponent) | Role/project scoped |
| CON-SCR-006 | First-Time Mandatory Password Change | /auth (mode=forcePasswordChange in AuthWorkspaceComponent) | GATED Engineer mentions |
| CON-SCR-007 | Staff Invitation Token Onboarding | /staff-invite/:token (AuthWorkspaceComponent) | GATED Engineer mentions |
| CON-SCR-008 | Restricted & Access Denied States | /restricted/suspended, /restricted/access-denied, /restricted/pr | Role/project scoped |
| CON-SCR-009 | Contractor Command Dashboard | ContractorShellComponent → /contractor/dashboard (ContractorDash | PM-only |
| CON-SCR-010 | Company Profile & Business Verification | ContractorShellComponent → /contractor/verification (CompanyVeri | PM-only |
| CON-SCR-011 | Projects Portfolio | ContractorShellComponent → /contractor/projects (ProjectsPortfol | GATED Engineer mentions |
| CON-SCR-012 | Tenders, Direct Requests & Agreements | ContractorShellComponent → /contractor/tenders (TendersQuotation | PM-only |
| CON-SCR-013 | Site Staff & Team Access | ContractorShellComponent → /contractor/staff (StaffManagementCom | PM-only |
| CON-SCR-014 | Clients & Project Owners Directory | ContractorShellComponent → /contractor/clients (ClientDirectoryC | PM-only |
| CON-SCR-015 | Notifications Center & Slide-Over Inbox | ContractorShellComponent → /contractor/notifications (Contractor | GATED Engineer mentions |
| CON-SCR-016 | Account Settings, Language & Policies | ContractorShellComponent → /contractor/settings (ContractorSetti | GATED Engineer mentions |
| CON-SCR-017 | Project Workspace Shell & Project Chat Drawer | ContractorShellComponent → /contractor/projects/:projectId (Proj | GATED Engineer mentions |
| CON-SCR-018 | Workspace Tab 1: WBS & Milestones | /contractor/projects/:projectId?tab=planning (WbsPlanningTabComp | GATED Engineer mentions |
| CON-SCR-019 | Workspace Tab 2: Workforce & Reports | /contractor/projects/:projectId?tab=siteops (SiteOpsWorkforceTab | GATED Engineer mentions |
| CON-SCR-020 | Workspace Tab 3: Materials & Receipts | /contractor/projects/:projectId?tab=materials (MaterialsPurchasi | GATED Engineer mentions |
| CON-SCR-021 | Workspace Tab 4: Finance & Claims | /contractor/projects/:projectId?tab=finance (FinanceClaimsTabCom | GATED Engineer mentions |
| CON-SCR-022 | Workspace Tab 5: Drawings & Docs | /contractor/projects/:projectId?tab=documents (DocumentsDrawings | GATED Engineer mentions |
| CON-SCR-023 | Workspace Tab 6: Scope Variations | /contractor/projects/:projectId?tab=variations (VariationsDecisi | GATED Engineer mentions |
| CON-SCR-024 | Workspace Tab 7: Digital Handover | /contractor/projects/:projectId?tab=quality (QualityIssuesHandov | GATED Engineer mentions |
| CON-SCR-025 | Field Operations Dashboard | ContractorShellComponent → /supervisor/dashboard (SupervisorDash | GATED Engineer mentions |
| CON-SCR-026 | Assigned Construction Sites | ContractorShellComponent → /supervisor/sites (SupervisorSitesCom | GATED Engineer mentions |
| CON-SCR-027 | Scoped Project Execution Workspace | ContractorShellComponent → /supervisor/sites/:projectId (Supervi | GATED Engineer mentions |
| CON-SCR-028 | Field Work Tasks | ContractorShellComponent → /supervisor/tasks (SupervisorTasksCom | GATED Engineer mentions |
| CON-SCR-029 | Workforce Roll Call & Morning Muster | ContractorShellComponent → /supervisor/attendance (SupervisorAtt | GATED Engineer mentions |
| CON-SCR-030 | Daily Site Reports, Gate Material Receipts, Read-Only Drawings & | /supervisor/reports (SupervisorDailyReportsComponent), /supervis | GATED Engineer mentions |
| CON-SCR-031 | Company AI Pricing & Knowledge Vault | ContractorShellComponent → /contractor/ai-vault (CompanyAiVaultC | GATED Engineer mentions |

### 7.1 Route architecture — target, not a duplicate UI rebuild

- Public `/` verified directory; `/auth?mode=signin|register|otp|reset`, `/staff-invite/:token`, `/restricted/*`.
- PM `/contractor/dashboard`, `/contractor/verification`, `/contractor/projects`, `/contractor/projects/:projectId?tab=planning|siteops|materials|finance|documents|variations|quality`, `/contractor/tenders`, `/contractor/staff`, `/contractor/clients`, `/contractor/notifications`, `/contractor/settings`, `/contractor/ai-vault`.
- Supervisor `/supervisor/dashboard`, `/supervisor/sites`, `/supervisor/sites/:projectId?tab=tasks|attendance|reports|receipts|drawings|chat` and relevant field aliases; all `projectId` guarded by backend ownership/assignment. The exact path variant is a target route decision; preserve navigational intent from source handover.
- **No `/admin/*`** in the Contractor deployed router. **No active `/engineer/*`** permissions; unapproved Engineer links deny access and remain behind a feature flag.
- Finance/variations/Company Vault are absent from Supervisor navigation and server DTO projection. A user-entered URL cannot bypass 403/404.
- Deep links from notifications always re-resolve active user, current assignment and current record version; if permission revoked, route to safe access-denied.

### 7.2 58 use cases: requirements → registered API route candidate crosswalk

For each `CON-UC`, the ZIP provides the **original source action and acceptance wording**, actor/screen ID, one or more **exact registered API v2.4** candidate routes, and related gaps: `Registers/Contractor_58_UC_to_API_v2.4_Traceability.csv`. A route candidate is **not** proof that the UI operation is fully covered or the DTO is typed. The matrix below is a compact index of all 58.

| UC | Source UI action (short) | Primary exact registered API operation |
| --- | --- | --- |
| CON-UC-001 | Filter category, Click View Portfolio & Reviews | GET /v1/public/contractors |
| CON-UC-002 | Enter loginEmail & loginPassword, Click Sign In (or Google account) | POST /v1/auth/sign-in |
| CON-UC-003 | Fill firm details & submit Register & Send OTP | POST /v1/auth/contractor/register |
| CON-UC-004 | Enter 6 digits (123456), Click Verify Email & Enter Workspace | POST /v1/auth/contractor/register |
| CON-UC-005 | Enter email, 6-digit recovery OTP, and new password | POST /v1/auth/recovery/start |
| CON-UC-006 | Enter new private password (>=8 chars) & confirm | POST /v1/me/password |
| CON-UC-007 | Open /staff-invite/:token, enter name/phone/password, click Activate Account | POST /v1/auth/supervisor-invitations/accept |
| CON-UC-008 | Attempt to open restricted route or suspended workspace | GET /v1/me |
| CON-UC-009 | View dashboard, Click project card or quick action | GET /v1/contractor/projects |
| CON-UC-010 | Inspect Physical vs Financial progress; Click Action Queue item | GET /v1/contractor/projects |
| CON-UC-011 | Upload cover image (<=5MB), edit profile fields, click Save Public Profile | GET /v1/contractor/company |
| CON-UC-012 | Select category, upload BRN/CIDA/TIN PDFs (<=10MB), click Submit Verificati… | POST /v1/contractor/company/verification |
| CON-UC-013 | Enter appeal rationale, attach rectified evidence, click Submit Formal Appe… | POST /v1/contractor/company/verification-submissions/ |
| CON-UC-014 | Add/remove completed showcase project (Save to Public Profile); inspect ver… | POST /v1/contractor/company/portfolio |
| CON-UC-015 | Filter by tab or search query; click Open Workspace → | GET /v1/contractor/projects |
| CON-UC-016 | + Create Private Project, fill form & cover photo, click Create Project & P… | POST /v1/contractor/projects/private |
| CON-UC-017 | Enter Owner Name & Email, click Send Invitation Email; Owner links account | POST /v1/contractor/projects/ |
| CON-UC-018 | Filter inbox, select invitation, inspect scope/budget/duration, preview att… | GET /v1/contractor/tenders |
| CON-UC-019 | Acknowledge Addendum vN;  Accept Invitation or Decline (with declineReasonT… | POST /v1/contractor/tenders/ |
| CON-UC-020 | Add/edit BOQ lines, toggle Unpriced (amountLkr = null), add inclusions/excl… | POST /v1/contractor/tenders/ |
| CON-UC-021 | Validate dates & priced lines, click Submit Quotation to Owner | POST /v1/contractor/quotations/ |
| CON-UC-022 | Adjust BOQ line rates/scope after Owner feedback, click Submit Revision v{{… | POST /v1/contractor/quotations/ |
| CON-UC-023 | Type technical/commercial query and click Send Query | POST /v1/tender-clarifications |
| CON-UC-024 | Preview contract PDF, click Confirm & Activate Project (or Return for Amend… | GET /v1/agreements/ |
| CON-UC-025 | Fill supervisor details, generate temp password, select assigned projects, … | POST /v1/contractor/company/staff/invitations |
| CON-UC-026 | Inspect assigned sites per supervisor; click Resend Temp Password | GET /v1/contractor/company/staff |
| CON-UC-027 | Click Revoke Access, enter mandatory audit reason (>=5 chars), confirm | POST /v1/contractor/projects/ |
| CON-UC-028 | Filter/search clients, select client, preview Signed Agreement PDF or jump … | GET /v1/contractor/projects |
| CON-UC-029 | Open notification drawer/page, click Open → on alert, or click Mark All Read | GET /v1/notifications |
| CON-UC-030 | Switch Preferred UI Language; inspect tokenVersion and governance policies | PATCH /v1/me |
| CON-UC-031 | Open project workspace, switch between permitted operational/commercial tabs | GET /v1/contractor/projects/ |
| CON-UC-032 | + Add Milestone, enter msTitle *, msPhase, msDate *, click Save Milestone… | POST /v1/contractor/projects/ |
| CON-UC-033 | PM/Engineer assigns child task; Supervisor clicks Acknowledge Instruction o… | POST /v1/contractor/projects/ |
| CON-UC-034 | Supervisor uploads verification photos & completes task; PM inspects photos… | POST /v1/supervisor/projects/ |
| CON-UC-035 | + Create Rectification Sub-Task & dispatch to Supervisor; reply in Task Cli… | POST /v1/supervisor/projects/ |
| CON-UC-036 | Log new Technical RFI (rfiSubject *, rfiQuestion *), post engineering answe… | POST /v1/supervisor/projects/ |
| CON-UC-037 | Supervisor uploads morning group photo; PM inspects photo in Lightbox and c… | POST /v1/supervisor/projects/ |
| CON-UC-038 | Register labourer; mark daily attendance (8h/4h/Absent); enter mandatory Au… | POST /v1/contractor/workforce |
| CON-UC-039 | Select date & weather, enter workforceCount, summary *, safetyNotes, attach… | POST /v1/supervisor/projects/ |
| CON-UC-040 | Fill mrItem *, mrCategory, mrStage, mrQty *, mrUnit, mrIsFinish, click Subm… | POST /v1/supervisor/projects/ |
| CON-UC-041 | Curate Options, enter 2–4 catalog options (label *, brand *, unitPriceLkr *… | POST /v1/contractor/projects/ |
| CON-UC-042 | Request Material Advance Claim (or Order on Contractor Credit), click Verif… | POST /v1/contractor/projects/ |
| CON-UC-043 | Enter grnNoteRef *, grnReceivedQty *, grnCondition (Good/Damaged/ShortDeliv… | POST /v1/supervisor/projects/ |
| CON-UC-044 | Inspect Revised Contract Value, Verified Cash, Actual Cost + Accrued, Net M… | GET /v1/contractor/projects/ |
| CON-UC-045 | Select unpaid worker shifts, click Request Labour Draw from Owner or Mark P… | POST /v1/contractor/projects/ |
| CON-UC-046 | Compose & submit claim (MilestoneStage/MaterialAdvance/WorkforceSalary); in… | POST /v1/contractor/projects/ |
| CON-UC-047 | Log machinery hire (+1 Day, Pay & Close Rental), disburse supplier GRN paym… | POST /v1/contractor/projects/ |
| CON-UC-048 | Upload new sheet or revision (v1.0, v2.0), click Tech Check, click Publish … | POST /v1/contractor/projects/ |
| CON-UC-049 | Select document row, inspect revision history, type markup note (docComment… | GET /v1/projects/ |
| CON-UC-050 | Open chat drawer, select channel, type message (chatInput), press Enter or … | GET /v1/projects/ |
| CON-UC-051 | Enter varTitle *, varCost * (LKR), varDays *, varNotes, click Submit Variat… | POST /v1/contractor/projects/ |
| CON-UC-052 | Inspect supervisor verification photos and quality checklist completion met… | GET /v1/projects/ |
| CON-UC-053 | Complete rectification sub-task with photo proof (028), click Mark Issue Re… | POST /v1/supervisor/projects/ |
| CON-UC-054 | Review completed checklist count, warranty certificates, and as-built drawi… | POST /v1/contractor/projects/ |
| CON-UC-055 | Inspect Owner acceptance (Acknowledged) or return reason (Returned), rectif… | GET /v1/projects/ |
| CON-UC-056 | Calibrate base rate (LKR/sq.ft), overhead/margin %, mason/helper daily rate… | GET /v1/contractor/company/ai-vault |
| CON-UC-057 | Select Bid Strategy (CompetitiveWin / StandardVault / Conservative), toggle… | POST /v1/contractor/projects/ |
| CON-UC-058 | Dictate/convert trilingual voice log (தமிழ்/සිංහල/EN), translate/formalize … | POST /v1/supervisor/projects/ |

## 8 — Authentication and session security: mandatory Google OIDC

![OIDC and staff invitation gates](Diagrams/03_auth_google_and_invite.png)

**Product requirement:** Real Google Sign-in and Google Sign-up are mandatory for PM (`CON-SCR-002/003`), alongside real email/password and recovery/OTP. **Never** ship prototype Google picker, test code `123456`, fixed staff password or localStorage-created user authority. Google is an **identity provider**, not Contractor business verification.

**Registered API v2.4 handshake:**

1. Browser starts `POST /v1/auth/google/attempts`; backend returns a short-lived attempt tied to state, nonce, registered redirect and PKCE policy.
2. Browser completes official Google authorization; no client secret shipped in SPA. `POST /v1/auth/google/exchange` sends provider proof and one-time attempt. Backend validates issuer, signature, audience, expiry and attempt binding.
3. Backend locates `(provider, issuer, subject)` in `user_external_identities` (DB v3.2). **Never link by matching email alone.** Existing linked PM obtains scoped BuildZync session; first-time PM gets constrained onboarding ticket.
4. `POST /v1/auth/google/onboarding/complete` collects firm registration attributes and creates an unverified business record. Separate Admin BRN/CIDA decision required before verification-dependent capabilities.
5. Signed-in PM may link/unlink verified identities through `GET /v1/me/linked-identities`, `POST /v1/me/linked-identities/google/attempts`, `POST /v1/me/linked-identities/google/complete`, `DELETE /v1/me/linked-identities/{identityId}`; recent auth and last-login-method safeguards enforced in backend.
6. Email/password (`POST /v1/auth/sign-in`), OTP/recovery and session refresh (`POST /v1/auth/session/refresh`), sign-out and session revocation all use real backend records. OTP verification specifics are a contract gap—see GAP-CON-04.
7. Supervisor receives an attributable one-time invitation (`POST /v1/contractor/company/staff/invitations`) and activates through `POST /v1/auth/supervisor-invitations/accept`; no public field-worker Google self-provisioning. Even a linked Google subject cannot grant assignment or company membership.

**Browser session policy OPEN:** secure HttpOnly cookie vs short-lived bearer-in-memory must be agreed jointly with C# backend, same-site/CORS/CSRF rules and Google redirect scheme. Never persist refresh/session secrets as readable authoritative localStorage; defend concurrent 401 refresh, logout-in-flight and cross-account stale reply. UI guards are convenience only; server rejects every unauthorized command.

### 8.1 Session ViewModel state machines

`unknown → checking → anonymous / authenticated / onboardingPending / accountRestricted / sessionExpired`. Google button: `idle → attempting → providerRedirect → exchanging → completed/onboarding/relinkRequired/failed/cancelled`. A prior request's response must not mutate a newly signed-in user's UI context. Verify current user/project after refresh and deep links.

## 9 — Permissions, project isolation and conditional actors

- **Backend role + org + assignment + record state** is necessary for every command. A stored route role, Angular Signal, JWT role name or user-supplied `orgId` is never enough.
- PM commercial projection includes authorised contract values, claims, wage cost, vendor unit price and company Vault; Supervisor projection omits all of these fields at JSON serialization, not merely hidden with CSS.
- Supervisor can attest original GRN only for own assigned project; PM may review exception and record supplier follow-up, not masquerade as field receipt actor. Worker and suppliers remain non-account records.
- A Contractor PM cannot see a competitor's quotation, other organisation rate Vault, unrelated project or Owner-unpublished resources. Owner sees only expressly PM-published evidence and cannot view private wage/commercial internals.
- **Site Engineer** is shown in historical source screens but final exact onboarding/role capability set is unresolved. Keep flags off and require API policy, staff invite, action-level acceptance before granting any protected Engineer route. It must not inherit Supervisor-only GRN writes.
- **Contractor-originated private project** create/send routes are registered, but Owner mobile accepted-link workflow is unresolved; UI may display a locked pending invitation, never fake “Owner Accepted” or activate project.
- Use feature flags delivered from authenticated backend; a client-side flag is only a display hint. Server must gate each conditional mutation independently.

## 10 — Core workflow contracts and state ownership

![Task evidence, PM review and Owner acceptance](Diagrams/04_task_review_publication.png)

### 10.1 Tender → quote → agreement

Owner requests **one contractor for Direct** or **2–3 firms for Competitive private tender**; a PM sees own invitation only. Invite **accepted** is not construction award. Draft BOQ lines are editable; a submitted quotation version is immutable; amendments create a new revision. Unpriced `null` differs from zero. Owner selection does **not** activate project; exact agreement version requires **separate Owner and PM confirmation**. Return-for-amendment invalidates stale confirmations. Client must show backend outcomes only.

### 10.2 Planning, evidence, progress and quality

PM creates WBS/milestone/tasks, assigns staff, records dependencies/instructions. Supervisor acknowledges instructions, flags blockers, adds percentage/report/photos, and completes assigned task with at least **one real verification photo** where required. PM reviews, returns correction or publishes the exact authorised task/report snapshot. Only **published** versions are Owner-visible. Owner may accept task or flag task-linked issue; PM creates rectification subtask, Supervisor resubmits evidence, PM republishes, Owner reinspects. Milestone quality sign-off requires **all applicable tasks completed, PM-published and Owner-accepted**; progress and financial gauges remain separate. AI visual readiness is advisory.

**Task-level defect only:** No standalone Snag List route, independent Snag module or AI-made legal sign-off. Preserve `task_defect_events` and quality-inspection history in backend.

### 10.3 Workforce, daily logs and physical receiving

Supervisor records original worker muster, attendance and day report for active assigned site; PM verification may initiate physical morning group-photo purge under approved retention. Attendance corrections require attributable reason/version. Supervisor material request is not a PO. PM selects vendor and issues price-private purchase record; Supervisor receives a **price-redacted** delivery expectation and physically attests accepted/damaged/rejected/short quantities with reference/evidence. Stock only increases for actual accepted usable quantities, not order quantity. PM sees exceptions but cannot change original physical attestation silently.

![Procurement and external-finance boundaries](Diagrams/05_procurement_and_finance.png)

### 10.4 Claims, bank evidence, expenses and variations

Contractor PM creates claim **Draft**, then separately **Submits** to Owner (`POST /claims/{claimId}/submit`). Owner approval or owner-recorded bank transfer proof is not payment settlement; PM bank credit verification and partial allocation are distinct events. No money transfers or bank payouts happen in BuildZync. Variation cost/day impacts may be drafted/estimated by PM; **Owner** is the authorised decision-maker for Owner-impacting change; contract baseline adjusts **exactly once** after valid acceptance with correct version. Ordinary chat does not constitute approval.

### 10.5 Documents, chat and handover

Drawing upload → technical review (where required) → PM publish exact version → Owner/field permitted read; an uploaded draft is never Owner-visible by default. Chat channels: PM may join Owner–Contractor and Internal Site Team; Supervisor sees only internal team, with any task-specific clarification restricted to its allowed role. AI translate/formalize creates editable **draft**, explicit Send remains necessary. PM prepares handover with as-built/warranty refs, publishes exact version; Owner acknowledges or returns with reason; acceptance is not inferred from notification viewed.

## 11 — API v2.4: exact registered operations and DTO integration

**API source:** `BuildZync_API_v2.4_Complete_Endpoint_Register.csv` contains **271 unique method+path operations** total. Exactly **97** rows have `CONTRACTOR_PM` scope and **20** `SITE_SUPERVISOR` scope. Shared `PUBLIC`, `AUTHENTICATED_SCOPED`, `PROJECT_MEMBER_SCOPED`, `OWNER_OR_PM` and `SESSION` routes are also consumed by this app; they are not included in 117 direct-scoped count. The ZIP includes the exact 117 scoped rows **without rewriting any route** (`Registers/Contractor_API_v2.4_Exact_Scoped_Operations.csv`).

**Critical maturity:** Only **10 key operations** are fully typed in the whole API v2.4 OpenAPI package; 261 others have route/role metadata but not complete DTO definitions. Frontend implementation must not generate production clients from provisional placeholders and treat them as fully validated. A cross-team OpenAPI schema owner must finish request/response/enums/headers/errors, add positive/negative contract fixtures and update the frozen register before binding affected screen commands.

### 11.1 Representative exactly registered operations

| UC | Method / exact v2.4 path | Actor scope in API register |
| --- | --- | --- |
| CON-UC-002 | POST /v1/auth/google/attempts | PUBLIC |
| CON-UC-002 | POST /v1/auth/google/exchange | PUBLIC |
| CON-UC-007 | POST /v1/auth/supervisor-invitations/accept | PUBLIC |
| CON-UC-011 | PATCH /v1/contractor/company | CONTRACTOR_PM |
| CON-UC-020 | PATCH /v1/contractor/quotations/{quotationId} | CONTRACTOR_PM |
| CON-UC-021 | POST /v1/contractor/quotations/{quotationId}/submit | CONTRACTOR_PM |
| CON-UC-024 | POST /v1/contractor/agreements/{agreementId}/sign | CONTRACTOR_PM |
| CON-UC-027 | POST /v1/contractor/projects/{projectId}/staff-assignments/{assignmentId}/revoke | CONTRACTOR_PM |
| CON-UC-034 | POST /v1/contractor/projects/{projectId}/tasks/{taskId}/publish | CONTRACTOR_PM |
| CON-UC-037 | POST /v1/contractor/projects/{projectId}/attendance/muster/verify | CONTRACTOR_PM |
| CON-UC-039 | POST /v1/supervisor/projects/{projectId}/daily-reports/{reportId}/submit | SITE_SUPERVISOR |
| CON-UC-039 | POST /v1/contractor/projects/{projectId}/daily-reports/{reportId}/publish | CONTRACTOR_PM |
| CON-UC-043 | POST /v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receive-grn | SITE_SUPERVISOR |
| CON-UC-046 | POST /v1/contractor/projects/{projectId}/claims/{claimId}/submit | CONTRACTOR_PM |
| CON-UC-046 | POST /v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance | CONTRACTOR_PM |
| CON-UC-051 | POST /v1/contractor/projects/{projectId}/variations/{variationId}/submit | CONTRACTOR_PM |
| CON-UC-054 | POST /v1/contractor/projects/{projectId}/handover/{handoverId}/publish | CONTRACTOR_PM |
| CON-UC-056 | POST /v1/contractor/company/ai-vault/documents | CONTRACTOR_PM |
| CON-UC-057 | POST /v1/contractor/projects/{projectId}/ai-estimator/generate-boq | CONTRACTOR_PM |
| CON-UC-058 | POST /v1/supervisor/projects/{projectId}/ai/daily-log-transcribe | SITE_SUPERVISOR |

### 11.2 HTTP wire, idempotency and errors

- Use HTTPS and typed DTO runtime parsing. Responses have explicit server-authoritative status, safe error code, revision/rowVersion, actor and timestamp where applicable. Role projections remain separate.
- `Idempotency-Key` on consequential writes (e.g., submit quotation/claim, publish evidence, GRN, payment verification, variation apply, handover). An unknown network outcome must be reconciled by GET/status query before retry.
- `If-Match` or expected revision on stale-sensitive writes; map `409/412` to UI reload/conflict, not overwrite. Protect exact quotation/variation/document snapshot version.
- Standard `application/problem+json` RFC 9457 errors with stable `errorCode`, `traceId`, optional `fieldErrors`. Handle `400,401,403,404,409,412,422,429,500`; limit error detail for unauthorized record existence.
- File upload flow: authenticated upload session `POST /v1/files/upload-sessions`, private object upload as allowed, `POST /v1/files/{assetId}/complete`, short-lived authorised `GET /v1/files/{assetId}/access`. A client preview URL does not confer publication rights.
- Do not create invented REST paths for UI gaps. GAP register distinguishes current API route from required new DTO/operation or policy decision.

## 12 — Frontend data, Signals, RxJS, forms and cache

**Read flow:** Route resolves project/filters → ViewModel starts cancellable request → use case uses repository port → HTTP adapter authenticates and validates JSON → Domain mapped state → Signals update. For rapid search, `switchMap` ignores stale responses; cleanup with `takeUntilDestroyed`. Pagination stable, server-filtered, bounded; never load every worker/expense into browser and hide fields.

**Write flow:** Typed Reactive Form validates required fields → user confirms high-impact action → command includes record ID/revision/idempotency → backend verifies current actor and transition → UI shows server-returned status/event. On transient error, retain unsent form values only under approved privacy policy; don't store private contractor costs or bank proofs as localStorage authority.

**ViewModel examples:** `TenderInboxViewModel`, `QuoteEditorViewModel`, `TaskReviewViewModel`, `FieldReportViewModel`, `GateReceiptViewModel`, `ClaimsLedgerViewModel`, `AiVaultViewModel`; each is feature scoped, route-injectable, testable with fake use cases, and manages `loading/error/ready/conflict` state. Source repository interface return types are domain records, not raw API DTOs.

**Cache:** key by `userId/orgId/projectId/scope/filter/revision`; clear on logout, org switch, assignment revocation, suspension, project state change or 403. Avoid leaking data through service workers, browser restore and cached forbidden deep links.

**Fields/forms:** BOQ `Unpriced` line price `null` not 0; Project task completion `>=1` photo; GRN actual accepted/rejected/damaged/short; daily report date/time locale and human-confirmed speech text; variation exact revised cost/time/version. Build a role-aware form schema without trusting client-side required flags as authorization.

## 13 — Monetary and financial precision

Database v3.2 and API v2.4 propose LKR **minor-units** (`BIGINT` server, decimal **string** in JSON). For example `"totalAmountMinorUnits": "34000000"` means LKR 340,000.00. In Angular parse with validated decimal string and `bigint`, and format LKR using integer/string operations; **do not** keep contract amounts in JS `number` for authoritative sums. The backend alone computes final totals, tax/rounding and claim allocations. Money policies are `OPEN` until signed off; UI formulas are advisory projections.

Distinct records: `claim Draft`, `claim Submitted`, `Owner decision`, `Owner Payment Sent`, `PM bank receipt verified`, `payment allocation`, `expense posted`, `variation adjustment`. No in-app gateway payment or inferred bank settlement. Partial payments must reconcile by stable receipt/claim allocation IDs and not double-count supplier costs or labor draws. In UI finance tab PM only; field DTOs omit LKR values and rates even for shared records.

## 14 — Documents, upload lifecycle, purge and evidence provenance

- Document and image records point to backend-issued private object IDs; object URLs are temporary authorized grants, not saved public permanent URLs.
- File type, size, virus scan and content validation are repeated server-side. Client supports upload progress, cancellation, retry without duplicate attachments, evidence preview with zoom, and clear upload/processing/ready/failed states.
- Preserve original submitted report/quote/doc versions; follow-up revision does not mutate earlier evidence. Publication must refer to **exact allowed revision**, not mutable draft.
- On PM morning muster verification, trigger private group-photo deletion subject to signed privacy-retention policy; record purge status and exceptions. Do not assert local state removal means object deleted. Owner sees no raw worker/muster images by default.
- `.dwg/.dxf` browser rendering remains unresolved: use authorized PDF/image conversions or controlled download; do not imply prototype placeholder viewer is native CAD engine.

## 15 — AI, Company Vault RAG, multilingual speech and forecasting

![Contractor-private AI/RAG architecture](Diagrams/06_ai_rag_and_alerts.png)

**All 14 BuildZync AI capabilities** are covered by the shared backend. The Contractor client directly exposes 5 current UI interaction families (Company Vault, personalised BOQ, Voice Log, Chat Translate/Formalize, Visual Pre-Check), plus **three additional PM-only workflow candidates** (Scope-Creep, Cost Overrun, Schedule Slippage) requiring new reviewed alert UX/policy. Owner-only AI is handled by Flutter but shares provider/orchestration contracts. Historical “Phase 1/Phase 2” prototype labels are **not grounds to drop a feature** from the complete architecture.

### 15.1 Feature contracts for this Angular app

| AI feature | Source UI | API status / route | Human and privacy rule |
| --- | --- | --- | --- |
| Company AI Vault | CON-SCR-031 | GET/POST /v1/contractor/company/ai-vault... | PM rates, margin, inclusions, past BOQ docs; private to org; no field/Owner/Admin raw access. |
| Personalized BOQ Drafter | CON-SCR-012 | POST /v1/contractor/projects/{projectId}/ai-estimator/generate-boq | Firm-context draft only; PM edits and explicitly submits quote. |
| Trilingual Voice Daily Log | CON-SCR-030 | POST /v1/supervisor/projects/{projectId}/ai/daily-log-transcribe | Supervisor reviews EN/TA/SI transcription; no wage, price or private commercial extraction. |
| AI Chat Translate / Formalize | CON-SCR-017,030 | POST /v1/projects/{projectId}/chat/threads/{threadId}/ai/translate | Role-authorized thread only; editable draft; explicit Send. |
| AI Visual Milestone Pre-Check | CON-SCR-018 | Owner registered visual-check route; PM invocation GAP-CON-15 | 4 advisory checks, source/photo and disclaimer; cannot certify/approve/publish. |
| Silent Scope-Creep Detection | PM chat/variations — UI OPEN | POST /v1/contractor/projects/{projectId}/ai/scope-creep/detect | PM-private alert → draft variation → PM formal submission → Owner approval. |
| Cost-Overrun Prediction | CON-SCR-021 — alert UI OPEN | POST /v1/contractor/projects/{projectId}/ai/cost-overrun/forecast | Firm-private costs, confidence and source; no auto-expense/claim. |
| Schedule-Slippage Prediction | CON-SCR-018 — alert UI OPEN | POST /v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast | Task dependency and baseline version, explanatory alert; no silent plan change. |

### 15.2 RAG and AI pipeline

PM uploads authorized private rates/BOQ/document → C# backend issues private upload grant → worker extracts/chunks text → provider creates embeddings with selected dimension → `company_ai_doc_chunks` stores PostgreSQL `pgvector` vectors scoped to **server-authorized** organisation → query retrieves only matching org documents → prompt builder includes source revision and least-privilege context → LLM outputs JSON draft → C# validates schema/tenant/amount/attribution → Angular renders editable result. RAG **does not train a custom model**. `AI Vault` needs profile/rate-card write contract (GAP-CON-14). No direct frontend call to an AI provider and no provider keys in web bundle.

**AI persistence (DB v3.2):** `company_ai_vaults`, `company_ai_knowledge_docs`, `company_ai_doc_chunks`, `ai_job_runs`, `ai_generated_outputs`, `ai_detection_events`, `ai_prediction_snapshots`, `ai_voice_transcripts`, `ai_feedback_records`, `ai_feature_configs`. Optional `ML.NET` training dataset/run/model registry is backend-only and not required for RAG or all inference use cases. Treat `feature_config`/model/provider names and vector dimension as versioned decisions.

**AI user experience:** show generating / pending / failed / review / accepted draft; preserve prompt/model/asset version and trace. Prompt injection, malicious PDF content and tenant crossing require negative tests. The AI cannot auto-submit quotation, broadcast a message, publish inspection, mark bank payment, approve variation or sign handover.

## 16 — Notifications, project chat and real-time delivery

`GET /v1/notifications`, `POST /v1/notifications/read-all`, `GET /v1/notifications/stream` support scoped notifications; project chat uses registered REST thread/message routes. Choose typed event streaming and reconnect behavior for live chat as a **design decision**; do not invent a working WebSocket API. Every SSE event or notification deep link rechecks active authorization and proper audience; after staff revocation, there must be no leaked payload or cached thread access.

Owner–PM thread and Supervisor internal-team thread are distinct channels even when UI drawer is shared. PM can access both if authorized; staff never sees Owner chat. AI translations should display source and translated text without replacing source message, with explicit user Send and proper role scoping. Delivery/retry state is not agreement acceptance, report publication or contractual decision.

## 17 — Accessibility, responsive UI, localization and design tokens

- Preserve approved BuildZync navy/orange/light-theme visual language from corrected handover (CSS variables; shared visual tokens may be copied, not shared mutable app features with Admin).
- Contractor desktop: sidebar, topbar, project tabs, data table/list, split panel; Tablet: collapse columns; Site Supervisor: **360px** minimum responsive field cards and actionable touch targets.
- WCAG-oriented design: label/description input association, keyboard navigation, focus trapping in dialogs, accessible status announcements, alt text for site photos, high contrast, visible progress and failure alternatives. No color-only red/green issue state.
- English, தமிழ் and සිංහල: use complete locale resource dictionaries and language switch; localize date/time, validation, status dictionary and numerical LKR display; never translate authoritative enum wire values.
- AI voice recording: explicit mic permission, record-stop state, refusal/failure alternatives, manual text fallback, uploaded audio consent/retention and no automatic submission.
- Form warnings for unsaved drafts; field forms should remain usable under unstable connectivity, but **do not** assert a site report/GRN is Submitted before confirmed API response.

## 18 — Security/privacy threat model

| Threat / failure | Required mitigation | Verification |
| --- | --- | --- |
| Cross-project IDOR | Backend checks actor, org, active assignment, exact resource scope; safe 404 | Supervisor requests other org/projectId denied. |
| Commercial leakage | Distinct PM/field DTO allowlists; no wages/PO price/AI Vault in field serialization | Inspect raw HTTP/SSE/file grants for sensitive fields. |
| Fake Google login / account merge | Server verified OIDC state+nonce+issuer+subject, safe linking | Wrong subject and replay attempts denied. |
| Stale sessions | Rotate refresh, revoke sessions, clear cache on 401/403 | Old token after role revocation denied; no cross-account replay. |
| CSRF/XSS/token theft | CSRF policy for cookies, strict CSP, output sanitization, trusted file viewer | Browser security and malicious document tests. |
| Tampered money/version | Minor-unit string validation, exact revision, server totals | Wrong scale/overflow and stale variation rejected. |
| Unauthorized AI context | Server-bound org/project retriever, content sanitization, output verification | Other-firm embedding cannot be retrieved or emitted. |
| Object link leakage | Short-lived file grants and explicit publication class | Revoked actor/owner draft download blocked. |
| Audit tampering | Backend append-only actor/reason/time/version; outbox after commit | Rejected operations and policy decisions attributable. |
| Muster retention breach | Real object-delete workflow plus retention/backup policy | Storage lifecycle verification after PM confirmation. |

**PII minimization:** workforce names/contact, site photos, attendance, bank slips, location and audio are protected categories. Record approved retention, erasure and export rules rather than assuming arbitrary periods. Never log tokens, raw audio, private PM rates or unnecessary personal data in browser telemetry. Prevent insecure direct object references even via suggested AI document chunk IDs.

## 19 — Test strategy, traceability and definition of done

**Source QA:** Contractor URS v2.2 contains **36** `CON-AT` acceptance scenarios. This architecture adds **22** explicit security/regression scenarios, all packaged in `Registers/Contractor_Acceptance_and_Security_Tests.csv` (**58 scenarios total**, none executed in this documentation task). Separately, each of the **58** `CON-UC` requirements has its acceptance wording retained in the UC-to-API CSV; those are feature-level checks, not 58 additional passed tests.

**Unit:** domain money value objects (BigInt), DTO validators, ViewModel state transitions, transport error mappers, form constraints, use-case decisions. **Component:** source-aligned 31 screen surfaces, dialogs, field keyboard/touch behavior, validation feedback. **Contract:** each required method+path with generated response validator, actor scopes, 401/403/404, 409/412, 422/429 and idempotency. **Integration:** real C# service + EF database + private storage test tenant; Google OIDC sandbox, Worker/AI provider fixtures. **E2E:** Owner invite→PM quote→agreement, Supervisor submit→PM publish→Owner accept, material need→GRN, claim→Owner proof→PM verify, variation, handover, revocation. **Security:** cross-tenant + cross-role, Google subject collision, prompt injection/RAG and file access. **Visual:** compare migrated screens against final approved UI.

**DoD for each `CON-UC`:** screen matches approved UX; proper form error and accessible state; every action has real server API and completed typed DTO; valid server state transitions; negative permission tests; audit/evidence; no client dummy store; loading/error/retry; integration test outcome; source UC and API IDs traced. High-risk claim/variation/GRN/auth commands require idempotency and stale-revision tests.

## 20 — Build, CI/CD, hosting and runtime operations

**Environments:** isolated Dev, Staging and Production (separate OIDC redirect/callback allowlists, API URLs, storage, logs, service principals). No vendor/provider choice is asserted. Use reproducible `npm ci`, pinned Node/Angular/TS compatibility, typecheck, ESLint architecture-import rules, unit, contract and browser E2E gates; build production artifacts with hashes/source maps stored privately as policy allows.

**Static hosting:** Angular SPA on TLS CDN/origin with SPA history fallback; contractor domain distinct from Admin domain, strict CSP and CORS; only public runtime config exposed. Backend version compatibility: reject incompatible API/model DTO changes in CI, tie migrations to managed backend release, support rollback of static client without schema corruption.

**Telemetry:** route-load and API latency, error correlation, upload failures, SSE reconnects, AI job durations/cost and user-visible 403/409 counts; no PII/secret in metrics. Alerting, availability/response SLO, upload maximum, session TTL, privacy retention, backup RPO/RTO and provider pricing are **open operational approval inputs** (do not invent fixed targets).

## 21 — Recommended implementation sequence and ownership

![Prototype extraction and integration gates](Diagrams/07_release_migration.png)

1. **Foundation:** freeze current screen screenshots and 58 source UC IDs; split Contractor from Admin; enable import-boundary lint, repository abstraction, CI, design tokens and i18n scaffolding.
2. **Real auth:** OIDC/Google PM plus password/OTP and Supervisor invitation, secure sessions, role gates, tenancy. Remove fake picker/test OTP/staff passwords.
3. **Tender + agreement vertical:** public directory, firm verification, Owner private invite, BOQ draft/submission/revision, mutual exact-version agreement and project activation.
4. **Execution vertical:** WBS/tasks, Supervisor assignments, muster/daily reports, PM publish/Owner decisions, task-linked rectification; strict permissions.
5. **Procurement + finance vertical:** need→curation/advance→PO→physical GRN; expenses, claim Draft→Submit, external bank proof, partial receipt verification, variations.
6. **Document and closeout:** private revisions, Owner publication, project chat, notifications, handover acceptance/return.
7. **AI integration:** Contractor Company Vault/RAG, personalised BOQ, voice log, translation, advisory vision, scope-creep and forecasts with human review, provider/audit cost controls.
8. **Cross-client hardening:** all 58 UCs integrated with Owner and Admin, completed DTOs, negative tests, performance, localization, privacy and deployment review. This sequence is **developer integration order**, not a reduction of the full requested feature scope.

**Team ownership:** Contractor team owns Angular shells/ViewModels/forms and client tests. Shared Backend team owns API, auth, tenant enforcement, model entities/EF migrations and business status transitions. Owner team owns Owner consent/signature/payment/task acceptance. Admin team owns verification decisions. QA owns cross-role acceptance. One named cross-team contract owner reviews every OpenAPI DTO change and migration impact.

## 22 — Open gaps, release gates and sign-off

**Registered API does not mean the business UI is done.** The following **21** architecture gaps are tracked in full with severity, source UC and required resolution in `Registers/Contractor_API_Gap_Register.csv`. They include incomplete Google browser security, Engineer authority, private Owner-link UX, Google/OTP onboarding details, quotation money fields, PM task publication snapshots, actual muster blob purge, Supervisor GRN, claim & rounding, Owner-impacting variation authority, company rate-card update, visual AI Contractor route, SSE/chat decision and fully typed DTO maturity.

| Gap ID | Severity | Open area / release gate | Required action (short) |
| --- | --- | --- | --- |
| GAP-CON-01 | P0 | Google OIDC browser security and account collision | Approve code+PKCE state/nonce, blocked popup fallback, cookie/CSRF choice, staff-link rule; real provider inte… |
| GAP-CON-02 | P0 | Legacy Engineer access in prototype | Gate Engineer-specific login/route/write operations until role provisioning, assignment and per-command RBAC a… |
| GAP-CON-03 | P0 | Private project Owner acceptance | No client simulated Owner confirmation or project ACTIVE transition; finalize expiry, link acceptance and dual… |
| GAP-CON-04 | P1 | OTP verification completion | Agree OTP challenge issue/resend/verify contract or existing registration flow composition; register and type … |
| GAP-CON-05 | P1 | Firm verification appeal submission | Define appeal vs evidence correction state, deadlines, actor and versioning, add explicit contract if not fold… |
| GAP-CON-06 | P0 | Quotation BOQ draft and unpriced line fields | Freeze money minor-unit strings; Unpriced ≠ 0; quantity/units/date/exclusions & immutable revision tests. |
| GAP-CON-07 | P0 | Task review gate and evidence revision | Type review/return/rectification states, evidence version and Owner acceptance safeguards before client bindin… |
| GAP-CON-08 | P0 | Morning muster photo purge semantics | Define purge protocol, delayed object-store eventual consistency, retry and privacy proof after PM verificatio… |
| GAP-CON-09 | P0 | Supervisor physical GRN exactness | Define accepted/damaged/rejected/short quantities and correction actor history; PM cannot attest original rece… |
| GAP-CON-10 | P0 | Payment claims, labour, supplier allocations | Freeze minor-unit arithmetic, claim Draft→Submitted, expense posted only after external payment, PM bank verif… |
| GAP-CON-11 | P0 | Variation command ambiguity | Document distinct PM technical endorsement vs Owner binding approval; avoid PM authorizing Owner-impacting cha… |
| GAP-CON-12 | P1 | Document technical verification/withdrawal | Define exact document verification/withdraw operation or typed state command; protect published exact revision… |
| GAP-CON-13 | P1 | Site daily report publication metadata | Define idempotency, revision, attachment version, owner visibility, time/date/locale; true report publish dist… |
| GAP-CON-14 | P1 | AI Vault profile/rate-card edit | Agree profile update command, private margin/wages fields, index status, embedding schema and tenant tests. |
| GAP-CON-15 | P1 | AI Visual Pre-Check Contractor invocation | Decide shared permitted job invocation or Contractor route; AI cannot publish/accept work. |
| GAP-CON-16 | P1 | Live chat transport + translated draft | Choose polling/SSE/WebSocket and define missed-event recovery; AI translation is a draft; explicit Send requir… |
| GAP-CON-17 | P1 | Full i18n dictionary and responsive field states | Complete EN/TA/SI resource coverage and backend error localization semantics; mobile 360px, screen reader test… |
| GAP-CON-18 | P1 | Offline/draft upload behavior | Do not claim offline submission or receipt; define non-sensitive draft persistence and resumable file limits. |
| GAP-CON-19 | P0 | Complete OpenAPI DTO maturity | Finish 261 provisional schemas/consumers, errors, idempotency and required field conventions before implementa… |
| GAP-CON-20 | P1 | Additional AI alert UI workflows | Design PM-private alert, human action, forecast version/confidence and no automatic baseline adjustment. |
| GAP-CON-21 | P1 | Transport/security operational decisions | Approve NFR and privacy security profiles before production rollout. |

### 22.1 Mandatory pre-development and pre-production sign-off

- **API:** 271 registered operations, 10 fully typed; finish DTO validation for all invoked operations, plus remaining 261 system-wide contracts before declaring complete API. Resolve generated client model compatibility and any missing routes via controlled API revision.
- **Finance:** approve v3.2 cents/minor-unit use end to end, tax/rounding, partial allocation, claimant evidence and legal signing semantics. Do not mix whole-LKR v2.3 with minor-unit v2.4.
- **Auth:** Google provider credentials/config, OIDC PKCE/nonce/session cookies vs bearer, secure linking and staff invite/OTP rules.
- **Role policy:** Site Engineer permissions and Contractor private-project Owner acceptance need full role/user journeys; protected actions remain gated in the meantime.
- **AI/ops:** provider, embedding model dimension, retrieval threshold, 3 pending AI alert UIs, retention/consent, object storage region, SLO/RPO/RTO, upload max, monitoring.
- **QA:** no feature marked accepted until real integration tests on actual Angular, C# API, DB and provider sandbox pass. This is a final **design document**, not a statement that a full application or migrations already exist.

### 22.2 Document delivery and developer handoff

The package includes: this Markdown source, an editable Word edition and readable PDF review edition; seven editable DOT diagrams with PNG/SVG renders; **31-screen source inventory**, **58-UC source action/acceptance-to-registered-API matrix**, **117 direct-scoped API v2.4 operations**, **21-gap register**, **58 acceptance/security test designs**, **18 ADR records**, README and file hashes. Always use the **latest v2.2/v2.4/v3.2 sources** when a historical Contractor architecture PDF uses obsolete 99 candidate endpoints, optional Google login or v2.1 AI exclusions.

**Final sign-off:** Product scope aligned / architecture design authored / current source IDs traced; runtime implementation, fully typed contracts, data migrations, security testing, provider credentials and field UAT **PENDING**.

## Appendix — artifact and source register

| Reference | Observed contents | Authority |
| --- | --- | --- |
| Contractor URS v2.2 corrected | 192 historical UR-MC (with 11 gaps); current 15 workflows, 31 screens, 58 UCs, 36 tests | Primary role requirements. |
| Corrected Contractor UI/UX Handover v2.1 | Source layouts, 31 CON-SCR, 58 CON-UC and prototype behavior | Visual and interaction authority; mock state not backend. |
| Master BRD v2.2 | Mandatory Google, 14 AI capabilities, 3 client apps + shared C# backend | Scope authority. |
| Backend Architecture v1.0 | C# Modular Monolith, 98 DB tables, 271 routes, 14 AI integrations | Shared server responsibilities and auth. |
| Database v3.2 Final Corrected | 98 proposed physical tables; tenant/AI/Google IDs; minor-unit money | Data design, not migrations. |
| API v2.4 Final Corrected | 271 registered unique method+paths, 10 typed, 261 provisional | Exact API registry; requires DTO completion. |
| Legacy Contractor Architecture PDF v2.1 | 20 feature folders; Angular Signals + MVVM; older 99 candidate routes | Historical technical reference only. |
| buildzync-web.zip | Combined contractor/supervisor/admin Angular prototype, mock/store and routes | Static migration reference, not production functionality. |

*End of BuildZync Contractor + Site Supervisor Angular Full Technical Architecture v1.0 — Final Design Reference. No unverified implementation success or production readiness is asserted.*

