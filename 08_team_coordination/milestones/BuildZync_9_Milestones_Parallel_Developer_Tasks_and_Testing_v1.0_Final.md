# BUILDZYNC — Development Milestones, Parallel Task Breakdown & Testing Plan

**Document ID:** BZ-ENG-MILESTONES-2026-V1.0  
**Version:** 1.0 — Final Planning Baseline  
**Date:** 18 November 2026  
**Coverage:** M0–M8; Dev1–Dev7; 3 client apps; shared ASP.NET Core backend and PostgreSQL  
**Document status:** Final *planning* reference — **NOT a claim of implemented, merged or tested software**.  
**Tracking format:** Independent task IDs and test evidence. This document deliberately contains no individual team member names or external tracker issue links.

> **Release principle:** All 7 developers work during M0. Once the relevant bootstrap code and typed contracts are merged, Dev2/Dev4/Dev6 begin Auth-independent feature development with test-only identity and ACTIVE-project fixtures. Real Auth and real ACTIVE project are required for secure integration/acceptance, not for starting every unit-testable task.

## 1. Product and delivery boundaries

- **Applications:** (1) Owner Flutter mobile; (2) Contractor PM + restricted Site Supervisor in ONE Angular web application; (3) independent Platform Admin Angular web application. Shared ASP.NET Core backend and PostgreSQL. **No separate Supervisor app**, worker login or supplier portal.
- **People:** Dev1–Dev7 only. Dev1 and Dev2 share the backend source repo; Dev3/Dev4 share Contractor Angular; Dev5/Dev6 share Flutter; Dev7 owns Admin Angular.
- **Source baseline:** Master BRD / Owner / Contractor / Admin URS v2.2; Supervisor URS v2.1 where not superseded; corrected UI/UX handovers v2.1; Database/ER v3.2; API v2.4; Backend/Angular/Flutter architectures v1.0; Test Strategy v1.0; AI development pack v1.1.
- **Auth:** Real Owner and Contractor Google OIDC required, separate Admin password+MFA; identity/account status, company verification and project membership are separate controls.
- **Business invariants:** Canonical `projectId` across Draft–Handover; private RFQ to 1 firm or private competitive tender to 2–3; invitation accepted != quote submitted != selected != mutually confirmed != ACTIVE.
- **Execution invariants:** Supervisor field submission != PM Reviewed != PM Published != Owner Viewed != Owner Accepted. Contractor rates/wages and Company AI Vault remain private. Physical GRN attested by assigned Supervisor. Owner payment proof != PM-confirmed receipt. No in-app fund transfer.
- **Controlled change:** Variation affects agreement baseline **once only after exact-version Owner approval**; task-linked issue/rectification (no standalone snag module). AI is advisory/draft and cannot approve construction/legal/financial actions.
- **Unresolved:** API v2.4 has 271 registered routes but only 10 fully typed key schemas; 261 provisional and 58 client gap entries remain. Contract typing is an explicit task precondition, not an assumption. Scope/permissions and vendor/policy decisions remain OPEN where documented.

## 2. Definitive developer responsibility matrix

| Dev | Exclusive / primary ownership | Consumes from others | Does **not** own |
|---|---|---|---|
| Dev1 | All database architecture, PostgreSQL/pgvector initial setup, EF DbContext/model snapshot, ordered migrations and schema approval; shared backend/identity/Admin MFA; Draft–Tender–Agreement backend and related AI. | Receives feature entity/config proposals from Dev2; exposes Auth/project/DB contracts. | All Active Project feature business logic or Admin governance endpoints by default. |
| Dev2 | Active Project–Handover backend (WBS, Supervisor, procurement, finance, documents, variations, chat, handover); Admin governance business APIs; active AI. | Consumes Dev1 identity/migration foundation and submits schema changes for Dev1-reviewed migrations. | Independent EF migration author/merger, duplicate Auth services or Admin MFA implementation. |
| Dev3 | Contractor Angular base shell/routing/SCSS tokens plus pre-active registration/tenders/BOQ/agreement. | Consumes Dev1 APIs; passes stable app shell to Dev4. | Active PM/Supervisor feature ownership. |
| Dev4 | Contractor PM + restricted Supervisor Active Project feature modules in Dev3 Angular app. | Consumes Dev3 shell and Dev2 APIs; uses typed fixtures until ready. | Separate Supervisor app or independent root Angular configuration. |
| Dev5 | Flutter Owner app shell/GoRouter/Riverpod/theme plus pre-active auth/draft/invite/selection/agreement. | Consumes Dev1 APIs; passes stable Flutter shell to Dev6. | Active Owner features or independent app bootstrap by Dev6. |
| Dev6 | Flutter Owner Active Project/inspection/finance/documents/variation/handover features. | Consumes Dev5 shell, Dev2 APIs and agreed fixtures. | Independent global router/theme authority. |
| Dev7 | Entire standalone Admin Angular app including its shell, verification, registry, user governance, audit/settings UI. | Consumes Dev1 Admin identity/MFA and Dev2 governance APIs. | Own backend or unauthorised private project/commercial APIs. |

### 2.1 Database ownership protocol (mandatory)

1. **Dev1 is the single database authority for the entire project**, not just M0. Dev1 provisions PostgreSQL, owns the canonical physical schema/mapping, owns `DbContext`, EF migration directory and model snapshot, and performs migration merges.
2. In M0 Dev1 implements the reviewed v3.2 proposed database baseline (98 tables as design inventory), runs a fresh-database migration and records any unresolved policy/schema assumptions. The baseline is *tested code* only when the actual migration/build reports prove it.
3. Dev2 owns execution/Admin **business feature entities and handlers** and may author isolated EF entity/configuration proposals. Dev2 does not independently create or merge shared migration files. Schema-change review and controlled migration are performed by Dev1.
4. Dev1 must not become the author of all Dev2 application business logic; Dev2 stays free to write modules and unit tests while a schema migration is being reviewed. CI applies migrations on a clean test DB before merge.
5. Money is a single LKR minor-unit representation with decimal-string wire transport as designed in v3.2/API v2.4. Tax/rounding/partial-allocation policies require approval; avoid premature hard-coded policy constraints.

### 2.2 Shared root-file change ownership

| Root/shared area | Primary change coordinator | Other developer path |
|---|---|---|
| Backend `Program`, composition, common contracts | Dev1 | Dev2 submits small reviewed composition changes |
| Backend EF `DbContext` and `Migrations` | Dev1 exclusively | Dev2 submits schema changes, feature configurations and tests |
| Contractor `app.routes` / theme / core auth client | Dev3 | Dev4 owns child routes/modules and requests root integration |
| Flutter `app_router`, theme, core session provider | Dev5 | Dev6 owns feature-local providers/routes and requests integration |
| Admin Angular root/theme | Dev7 | Dev1/Dev2 publish API contracts only |

## 3. Parallel milestone model — not a sequential waterfall

| Milestone | Product checkpoint | Primary roles | May run concurrently with | Hard completion dependency |
|---|---|---|---|---|
| M0 | Foundation + database baseline | All 7 | All M0 bootstrap lanes; Dev2/4/6 can start independent subwork | Clean builds + migrations + frozen minimal contracts |
| M1 | Auth + onboarding | Dev1, Dev3, Dev5; Dev7/Admin MFA | M4, M7, early M2 UI | Real OIDC/MFA/session + role tests |
| M2 | Draft + private tender + BOQ | Dev1, Dev3, Dev5 | M4, M5, M7 | Real Auth + quote version contract |
| M3 | Agreement + ACTIVE gate | Dev1, Dev3, Dev5 | M5, M6, M7 | Real M2 quoted version and dual confirmation |
| M4 | ACTIVE project setup/WBS | Dev2, Dev4, Dev6 | M1, M2, M7 | Real Auth + approved ACTIVE project for integration |
| M5 | Site evidence/publication/inspection | Dev2, Dev4, Dev6 | M2, M3, M7 | M4 field objects + PM publication; real ACTIVE for acceptance |
| M6 | Procurement/finance/docs/variation/chat | Dev2, Dev4, Dev6 | M3, M5, M7 | M4 auth/membership + required upstream publication/approval |
| M7 | Independent Admin governance | Dev1 identity + Dev2 APIs + Dev7 UI | M1–M6 | Real Admin MFA + governance API + audited permissions |
| M8 | Handover + full regression/release | All 7 | Handover coding overlaps M5–M7 | M3–M7 real integration + open-risk decision gates |

### 3.1 Practical waves (overlapping work windows; **not** fixed calendar dates)

| Work window | Stream A — Dev1/3/5 | Stream B — Dev2/4/6 | Stream C — Dev7 + Admin APIs | Test focus |
|---|---|---|---|---|
| Foundation | **M0** database/identity/Contractor shell/Flutter shell | **M0** execution feature contracts/skeletons | **M0** Admin shell; Admin contracts | Clean builds, migration-from-zero, unit fixture smoke |
| Wave 1 | **M1** real Auth/onboarding | **M4** WBS/assignments/screens using synthetic ACTIVE | **M7** Admin views, MFA mock, verification API handlers | Unit/widget/component + contract tests |
| Wave 2 | **M2** project/private tender/versioned BOQ | **M5** daily report/PM publication/Owner inspection | **M7** verification/registry integration | Slice-by-slice API/DB + negative security tests |
| Wave 3 | **M3** dual confirmation/ACTIVE | **M6** control feature slices (procurement/finance/docs/etc.) | **M7** governance final acceptance | Cross-role integration and version/finance tests |
| Final gate | Tender/activation regression | **M8** handover/regression | Admin governance regression | Security, migration, quality, E2E sign-off |

**No false dependency:** A *start prerequisite* is not the same as an *integration/Done prerequisite*. Dev2/4/6 can code after the applicable M0 bootstrap even when Google Auth is not finished. Conversely, no protected feature is accepted on a mock token or fake ACTIVE flag.

### 3.2 Start-readiness levels (applies to every task)

| Level | Meaning | May be implemented/tested | Cannot yet be declared |
|---|---|---|---|
| L0 — Repo bootstrap | Relevant app/feature folders compile | Architecture, component shells, pure business rules | Functional API completion |
| L1 — Typed contract + fixture | Roles/DTOs/routes/test data approved for the feature | Unit, provider/widget, UI components, fake-adapter tests | Real cross-application integration |
| L2 — Real service + DB | Endpoint and schema physically available in test environment | Repository, contract, API integration and 401/403 tests | Full business completion if real auth/state missing |
| L3 — Authenticated ACTIVE workflow | Real session, membership and project business state | Cross-app E2E, PM publish, payment reconciliation, handover | Production release if policy/AI gates remain open |
| L4 — Release approved | All required decisions/tests/evidence complete | Release acceptance | Nothing untested labelled Passed |

## 4. Detailed implementation task register — M0 through M8

**How to read task rows:** `M5-07` is a stable task ID within this document; its `Unit / component test` is independently executable with typed fixtures. `M5 live gate` is a separate milestone-level cross-app acceptance, not automatically satisfied when rows compile. Each deliverable should have a small reviewed commit, result evidence and cross-owner handoff when required.

### M0 — Shared Foundation and Database Baseline

**Outcome:** Create four independently buildable codebases, a tested PostgreSQL/EF Core initial schema baseline, stable shared contracts, and feature-team handoff interfaces. Do not wait for full Google login or business workflows.

**When work starts:** All seven developers start immediately. Dev2/4/6 begin contracts, fixtures and independent module scaffolds; their code builds on the earliest merged backend/Angular/Flutter bootstrap, without waiting for all M0 checks.

**Within-milestone parallelism:** Dev1 database/backend bootstrap || Dev3 Contractor Angular shell || Dev5 Owner Flutter shell || Dev7 separate Admin Angular shell. Dev2 execution/Admin interface skeleton, Dev4 PM/Supervisor feature skeleton, Dev6 Owner active feature skeleton follow their specific upstream bootstrap.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M0-01 | Dev1 | Create ASP.NET Core modular-monolith solution, solution/projects, feature module registration and health endpoint. | Clean checkout restore/build, health response and architectural dependency-rule tests. |
| M0-02 | Dev1 | Provision PostgreSQL and pgvector development environments with local reproducible configuration, secrets placeholders and test database. | Fresh database connectivity, extension checks and no credential leakage. |
| M0-03 | Dev1 | Map v3.2 database baseline (98 proposed tables) into canonical EF Core entities/configurations; own DbContext, migration sequence and model snapshot. | Model/table/foreign-key inventory review, duplicate mapping detection, naming and constraints. |
| M0-04 | Dev1 | Generate initial schema migration from reviewed baseline; create, reset and upgrade a clean test database; record migration manifest and rollback limitations. | Migration-from-zero and replay/idempotent deployment checks; FK/index smoke tests. |
| M0-05 | Dev1 | Establish canonical User, Organisation, Project, memberships, status/state boundaries, money minor-unit wire and record-version primitives. | Identity uniqueness, stable projectId, invalid state transition and LKR serialization tests. |
| M0-06 | Dev1 | Publish identity/session/Google OIDC/Admin MFA interfaces, permission policy hooks, DTO error conventions and typed development fixtures. | Fake-auth adapter restricted to test, session/permission abstraction contract tests. |
| M0-07 | Dev1 | Build repository-wide database-change review process; only Dev1 produces/merges ordered EF migrations; create schema change submission contract for Dev2. | Reject conflicting migration snapshots; clean rebuild after accepted Dev2 entity configuration. |
| M0-08 | Dev2 | Add separate Active Project domain/application/API module skeletons: planning, field ops, procurement, docs, finance, decisions and handover. | Architecture/unit test project compiles without any authentication provider. |
| M0-09 | Dev2 | Define Admin governance feature modules and contracts; consume Dev1 identity/MFA without duplicating auth or schema ownership. | Permission interface tests with fake principals; forbidden commercial-data projection checks. |
| M0-10 | Dev2 | Define synthetic ACTIVE project, assigned Supervisor, PM and Owner fixtures; provide service-level fake clients. | Fixture identities consistent and hidden from production build/configuration. |
| M0-11 | Dev3 | Bootstrap Contractor + restricted Supervisor Angular app; establish shared shell, feature routes, HTTP client, error/loading patterns and SCSS/CSS design tokens. | Angular build, primary route smoke and reusable component unit tests. |
| M0-12 | Dev4 | Create Active PM + Supervisor feature routes/screens as independently owned child modules; consume Dev3 shell and agreed role-scoped DTOs. | Independent route/component tests with mock project and supervisor assignment. |
| M0-13 | Dev5 | Bootstrap Owner Flutter app; configure feature folders, GoRouter, Riverpod, Dio, Material/theme design tokens, auth service interface. | Flutter analyze/test, router and core widget/provider checks. |
| M0-14 | Dev6 | Create Owner Active Project feature shell, repositories and mock providers; avoid edits to Dev5 global router/theme except reviewed interface requests. | Widget/provider test under mocked ACTIVE project and missing-data states. |
| M0-15 | Dev7 | Bootstrap independent Admin Angular app with SCSS/tokens, route shell, HTTP client, MFA UI contract and reusable controls. | Standalone Admin Angular build, dashboard-shell route and component tests. |
| M0-16 | Dev3 + Dev5 + Dev7 | Agree front-end contract fixtures, API error shape and component/theme boundaries with Dev1; each frontend independently records a clean bootstrap commit. | Fixture schema parity and clean checkout build for all three frontend apps. |
| M0-17 | Dev1 + Dev2 | Define first contract freeze: role/tenant scopes, Project ACTIVE fixture, OpenAPI v2.4 gaps to type before live feature work, data ownership and minimal test harness. | Synthetic DTO parity checks, contract owner approval, no accidental cross-tenant access. |

**M0 integration / exit gate:** Fresh database from empty state migrates and validates, all four application codebases build, role/project ID/status/DTO conventions agreed, typed fixtures and basic CI tests execute. Database schema may reflect v3.2 proposed entities but OPEN policies must remain noted; no claim of production schema approval.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M1 — Authentication, Identity and Onboarding

**Outcome:** Deliver real Owner/Contractor Google identity, BuildZync sessions, onboarding and Admin MFA. M4 and M7 UI/domain coding can run concurrently from M0 foundations.

**When work starts:** M0 bootstrap contracts and identity tables are usable. M4/M7 independent UI and domain tasks start in parallel; secure production integration waits for M1 real-session availability.

**Within-milestone parallelism:** Dev1 OIDC/session/MFA backend || Dev3 Contractor login/profile || Dev5 Owner login/profile || Dev7 Admin login/MFA UI || Dev2 Admin governance contracts and ACTIVE domain logic.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M1-01 | Dev1 | Implement Google OIDC callback/state/nonce verification and secure external-identity issuer+sub binding for Owner/Contractor. | Invalid issuer, audience, nonce, replay and email-only merge rejection tests. |
| M1-02 | Dev1 | Implement BuildZync access/refresh session issuance, revocation, expiry, safe recovery and account-status enforcement. | Expired/revoked token and refresh race/idempotency security tests. |
| M1-03 | Dev1 | Implement Admin credential-auth plus MFA challenge, completion, throttling, audit and session policies. | MFA expiry/replay, wrong code, throttling and forbidden-role tests. |
| M1-04 | Dev1 | Implement organisation registration, Owner/Contractor onboarding and separation of account status from company verification. | Duplicate organisation, pending verification and invalid membership transitions. |
| M1-05 | Dev3 | Implement Contractor Google sign-in/sign-up, account recovery, company profile and verification-submission UI against typed contracts. | Angular login error/loading/disabled states, form validation and state store tests. |
| M1-06 | Dev5 | Implement Owner Google sign-in/sign-up, onboarding and profile screens with Riverpod session state and protected navigation. | Flutter provider/router/widget tests and unsuccessful callback UX. |
| M1-07 | Dev7 | Implement Admin login/MFA UI, protected routes, expired-session recovery and accessible error/locked states. | Admin route guard tests with fake sessions, invalid challenge display. |
| M1-08 | Dev2 | Implement reusable governance authorization handler tests that consume Dev1 roles; define Admin read/write metadata projections. | Owner/Contractor/admin isolation tests, metadata-only Admin projection. |
| M1-09 | Dev1 + Dev3 + Dev5 | Integrate actual Owner/Contractor client OIDC -> backend session -> onboarding and logout. | Device/browser callback, account-linking, session refresh and 401/403 E2E. |
| M1-10 | Dev1 + Dev7 | Integrate Admin login -> MFA -> allowed governance landing; prove Admin cannot assume Owner/PM authority. | Real Admin MFA + negative-role integration and audit evidence. |

**M1 integration / exit gate:** Real Google OIDC validated, secure account linking and sessions, onboarding roles, Admin MFA and negative authorization tests work against the real backend. An unverified mock login never closes M1.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M2 — Owner Project Creation, Private Tender and Versioned Quotation

**Outcome:** Create one canonical Draft project and private 1-firm or 2–3-firm sourcing workflow with independent responses, protected BOQ/quotation versions and owner comparison.

**When work starts:** Domain/DTO contract ready; API implementation builds on Dev1 DB baseline. Angular/Flutter workflows and AI advisory UI may be built using typed fixtures while secure M1 integration is in progress.

**Within-milestone parallelism:** Dev1 projects/invitations/BOQ APIs + AI 01/02/03/07/08 || Dev5 draft/discovery/tender/compare || Dev3 profile/tender inbox/BOQ submission. Business integration depends on actual Auth and private invitation roles.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M2-01 | Dev1 | Implement Project Draft and single canonical Project ID, ownership, edit validation and scope document associations. | Draft state validation, stable projectId and foreign-project denial tests. |
| M2-02 | Dev1 | Implement eligible contractor directory/search, private single-firm RFQ and 2–3-firm competitive invitation commands. | 1/2/3 firm limits, duplicate invite, wrong owner/firm and visibility tests. |
| M2-03 | Dev1 | Implement per-firm invitation response tracking and server-side access-filtered tender file views. | Independent accept/decline states; uninvited firm cannot read content. |
| M2-04 | Dev1 | Implement Contractor BOQ entry, quotation validation, immutable submission/version history and submission-actor audit. | Version retained, invalid amounts, stale edits and cross-firm quote denial. |
| M2-05 | Dev1 | Implement Owner submitted-quote comparison projection; show only current authorised bid versions and explicit selection-ready data. | Owner can see own bids; Contractor cannot see competitors; version correctness. |
| M2-06 | Dev5 | Create Owner draft wizard, AI scope/budget editable draft UI, project validation and save/reopen. | Widget/provider tests: save failure, retries, local navigation and edits. |
| M2-07 | Dev5 | Create Contractor discovery, direct vs competitive invite flow and invitation-status tracking. | Selection count, eligibility, duplicate firm and error-state widget tests. |
| M2-08 | Dev5 | Create Owner quotation comparison and BOQ-risk detail screens with selection action kept distinct. | Empty bids, version label and compare error UI tests. |
| M2-09 | Dev3 | Create Contractor profile/verification evidence submission, tender inbox, accept/decline and bid eligibility views. | Component tests for pending/rejected invite, missing scope and permission states. |
| M2-10 | Dev3 | Create BOQ builder, price validations, submit confirmation and immutable revision view; AI draft edit surface. | Typed data validators, currency formatting and resubmit-new-version UI tests. |
| M2-11 | Dev1 | Implement AI 01 Contractor Matchmaker, AI 02 Scope Writer and AI 03 Budget Sanity advisory handlers with input validation. | Output schema, source disclosure, quota, no automatic invite/commit tests. |
| M2-12 | Dev1 | Implement private Company AI Vault/RAG foundation (AI 07) and personalized BOQ Draft AI 08 behind PM review. | Cross-organisation retrieval prohibited, citation checks, draft-not-submitted. |
| M2-13 | Dev1 + Dev3 + Dev5 | Integrate private tender end-to-end with real user sessions and stored quotation versions. | Contract, persistence, role-negative and retry/idempotency evidence. |

**M2 integration / exit gate:** Real Owner draft -> invited firm -> Contractor response -> immutable submitted quotation -> Owner comparison succeeds, with negative access tests and 1 vs 2–3 invitation enforcement.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M3 — Quote Selection, Two-Party Agreement and Project Activation

**Outcome:** Freeze selected quotation/version, assemble the precise agreement version, require separate Owner and Contractor confirmations, then atomically activate the same project.

**When work starts:** M2 submitted quote exists; UI/AI explanation components can start from immutable synthetic quotations. Live activation must use real tender, identity and approved agreement-evidence policy.

**Within-milestone parallelism:** Dev1 agreement/version/activation + AI 04/05/06 || Dev5 selection/confirmation UI || Dev3 PM agreement/confirmation UI. All can unit test independently before full tender integration.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M3-01 | Dev1 | Implement exact submitted quotation version selection and prevent invitation acceptance or quote selection from activating a project. | Selection invariant, stale version and premature ACTIVE rejection. |
| M3-02 | Dev1 | Implement Agreement draft/version history, immutable confirmed snapshot and two distinct party-confirmation records. | Mismatch/replay/revision invalidation and separate actor tests. |
| M3-03 | Dev1 | Implement transactional Project ACTIVE transition, idempotent confirmation and audit/outbox event. | Only once ACTIVE, no partial confirmation, rollback on failed transaction. |
| M3-04 | Dev3 | Implement Contractor agreement review and confirm-current-version UX, including changed-version rejection. | Confirm disabled on stale agreement, audit receipt view. |
| M3-05 | Dev5 | Implement Owner quote selection, agreement explanation/review and confirm-current-version UX. | Owner role tests, re-confirm required on revised agreement. |
| M3-06 | Dev1 | Implement AI 04 quotation comparison, AI 05 BOQ risk and AI 06 agreement explanation as advisory-only tools. | Citations/version grounding; no AI selection or legal confirmation. |
| M3-07 | Dev1 + Dev3 + Dev5 | Perform real Draft -> Invite -> Quote -> Select -> Mutual Confirm -> ACTIVE end-to-end acceptance. | Wrong firm, old version, duplicate request, one-sided confirmation negative cases. |
| M3-08 | Dev1 + Dev2 | Deliver activation event/contract and realistic ACTIVE-project seed to Dev2; validate stable projectId and state invariants. | Consumer contract and real-activation-to-execution smoke. |
| M3-09 | Dev1 | Record the accepted agreement evidence/signing decision before enabling any legally represented e-sign capability. | Approved policy traceability and negative unsupported-signature claims. |

**M3 integration / exit gate:** A real Project becomes ACTIVE only after both sides confirm the identical latest permitted agreement version; confirmation audit recorded and negative/stale-version tests pass. Signing/evidence legal policy requires approval.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M4 — Active Project Workspace, WBS, Staff and Supervisor Access

**Outcome:** Build planning, milestone/task hierarchy and role-scoped Active PM/Owner workspaces. Independent coding uses a synthetic ACTIVE project; real authorization waits on M1 and real activation on M3.

**When work starts:** M0 backend/Contractor/Flutter feature foundations and approved DTO fixtures. No need for live authentication to author unit tests and screens.

**Within-milestone parallelism:** Dev2 WBS/task/progress core || Dev4 Contractor PM/Supervisor planning UI || Dev6 Owner active overview UI; Dev1 maintains DB/migration authority for any schema change.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M4-01 | Dev2 | Implement WBS/block/floor/phase/task hierarchy and ordering/dependency validation. | No task cycles, cross-project relationships, invalid parent links. |
| M4-02 | Dev2 | Implement task assignment, milestone state machine, progress calculation inputs and audit events. | Allowed transitions, progress range, double-count and stale revision tests. |
| M4-03 | Dev2 | Implement company staff invite, assignment and Supervisor-to-project scope enforcement. | Unassigned Supervisor denied, revoked grant immediately rejected. |
| M4-04 | Dev2 | Implement PM vs Supervisor vs Owner read projections; reject internal wages/rates/costs in Owner/Admin payloads. | Projection snapshots and no private field leakage tests. |
| M4-05 | Dev4 | Implement PM active dashboard, WBS planner, milestone/task views and task assignment UI. | Component/form tests on ordering, bad inputs and saving states. |
| M4-06 | Dev4 | Implement restricted Supervisor workspace, assigned-project selector and task entry/permissions UI. | Route guards and 403/empty state components; no private PM tab. |
| M4-07 | Dev6 | Implement Owner Active Project list/detail, WBS/milestone summary, progress/notice cards using mock repository. | Riverpod state tests, empty/project denied/loading/error widget tests. |
| M4-08 | Dev2 | Create forecast-ready task snapshots and revision metadata, without enabling AI forecasts until approved. | Snapshot integrity and stable baseline historical comparison tests. |
| M4-09 | Dev2 + Dev4 | Integrate authenticated PM assignment -> Supervisor accepted assignment -> restricted workspace. | Real 403 access denial, project revocation and invitation audit. |
| M4-10 | Dev2 + Dev6 | Integrate authenticated Owner overview -> permitted planning/progress projection. | Actual project membership tests and private-data exclusion. |
| M4-11 | Dev2 + Dev1 | Submit any WBS/assignment schema change to Dev1 for reviewed ordered migrations. | Clean upgrade and no parallel migration snapshot changes. |

**M4 integration / exit gate:** Real ACTIVE project displays role-filtered plan across web/mobile; Supervisor only sees assigned projects, Owner sees permitted progress, and tenant/security tests pass.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M5 — Site Execution, Evidence Publication, Owner Inspection

**Outcome:** Complete Supervisor field evidence, Contractor PM review/publish and Owner published-only inspection with task-linked correction loops.

**When work starts:** M0 modules and M4 state/DTO models. Voice/UI can be built with fixtures before Auth; live publication requires authenticated, assigned, ACTIVE project and PM publication rules.

**Within-milestone parallelism:** Dev2 report/evidence/publication/quality + AI 09/10/11 || Dev4 Supervisor reporting/PM review UI || Dev6 Owner progress/inspection UI; independent unit/widget tests in parallel.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M5-01 | Dev2 | Implement daily log draft/submit and crew/attendance evidence linked to assigned site/project. | Draft/submit validation, actor scope, no worker self-service account. |
| M5-02 | Dev2 | Implement evidence/photo/media intent, versioned file metadata and private object access policy. | File type/size, unauthorized URL download, retry without false submit. |
| M5-03 | Dev2 | Implement PM review/return/publish state machine for daily reports and progress snapshots. | Reviewed != Published, conflict/version and re-review tests. |
| M5-04 | Dev2 | Implement Owner published-only task/progress/evidence read projections. | Unpublished snapshots never appear; Owner no PM-internal fields. |
| M5-05 | Dev2 | Implement task-linked Flag Issue, rectify, re-publish and re-inspection with milestone sign-off separation. | No standalone snag module; issue closed only after valid owner path. |
| M5-06 | Dev4 | Implement Supervisor daily logs, photo uploads, crew/attendance UI and offline/error recovery states. | Angular form, upload retry/denied and missing-data tests. |
| M5-07 | Dev4 | Implement PM daily-log review/return/publish UI and version/evidence history. | Reviewer actions role scoped, publish confirmation and rework loops. |
| M5-08 | Dev4 | Implement Supervisor task evidence/completion forms and published state indications. | Task completion validations and forbidden PM-only controls. |
| M5-09 | Dev6 | Implement Owner progress feed, task photos, milestone inspection, Accept and Flag Issue views. | Widget tests: private/unpublished absent, action loading/error/disabled. |
| M5-10 | Dev6 | Implement issue reinspection/rectification history, published revision notifications and read-state tracking. | Revision swap, duplicate accept and declined/returned UX tests. |
| M5-11 | Dev2 | Implement AI 09 trilingual voice daily log draft and AI 10 chat translation/formalization, retaining source text. | Language/schema tests, no auto-submit/publish/chat send. |
| M5-12 | Dev2 | Implement AI 11 visual milestone pre-check as advisory evidence review. | No automatic milestone sign-off, unsupported visual certainty rejected. |
| M5-13 | Dev2 + Dev4 + Dev6 | Integrate Supervisor -> PM publication -> Owner inspection using real ACTIVE project and sessions. | Full state+DB, cross-tenant 403, returned correction and audit. |
| M5-14 | Dev1 + Dev2 | Validate field-event schema changes and central AI provider/storage permissions through Dev1 migration authority. | Migration replay, AI tenant-scope and media ACL contract tests. |

**M5 integration / exit gate:** Supervisor Submitted -> PM Reviewed/Returned -> PM Published -> Owner Views -> Owner Accepts/Flags Issue -> Rectification -> Reinspection. Owner never reads unpublished content.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M6 — Project Controls: Procurement, Finance, Documents, Variations and Communication

**Outcome:** Deliver independent feature slices that integrate into ACTIVE execution; keep physical receipts, Owner financial decisions, PM bank verification and contract variations as distinct audited states.

**When work starts:** Individual domain contracts and ACTIVE fixtures allow parallel implementation. Live controls require M1 Auth/M4 access and relevant PM/Owner publication/approval flows.

**Within-milestone parallelism:** Dev2 builds separately testable modules; Dev4 PM/Supervisor views; Dev6 Owner decisions; Dev1 reviews all database changes. Procurement, finance, documents, quality and communication can unit test independently.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M6-01 | Dev2 | Implement material request, PM procurement approval and PO lifecycle with supplier as external record only. | Request/PO status transitions; no supplier login/portal. |
| M6-02 | Dev2 | Implement Supervisor-attested physical GRN, PO quantity exceptions, stock receipt adjustments. | Only assigned Supervisor attests receipt; over/short count cases. |
| M6-03 | Dev4 | Implement PM procurement request/PO/receiving exception UI and Supervisor actual receipt screen. | Buttons by actor, quantity form errors and pending GRN states. |
| M6-04 | Dev2 | Implement workforce/machinery/attendance ledger references while keeping internal labour rates private. | Company privacy, no worker account, totals validation. |
| M6-05 | Dev2 | Implement documents/drawings upload, revision, PM publication, access-filtered downloads and acknowledgement state. | Upload != publish; prior revisions and forbidden downloads tests. |
| M6-06 | Dev4 | Implement Contractor document library, drawing revisions, publication approval and attachment errors. | Version history, return, retry and owner-visible flag UI tests. |
| M6-07 | Dev6 | Implement Owner approved document revision view and acknowledgement UI. | Unpublished/old revision hidden or correctly labelled. |
| M6-08 | Dev2 | Implement milestone/variation-based claim eligibility, claim versioning and Owner claim decision recording. | Only eligible amounts, no duplicate claim source and rejection states. |
| M6-09 | Dev2 | Implement external payment proof submission, partial/multiple remittances, PM verification of bank receipt and reconciliation. | Proof != receipt; amount reconciliation, duplicates, multiple partials. |
| M6-10 | Dev4 | Implement PM claims, external incoming transfer verification, payment status and exception UI. | PM-only receipt authority, no in-app fund transfer. |
| M6-11 | Dev6 | Implement Owner claim review, acceptance/rejection, external transfer proof and payment history UI. | Decimal string/minor-unit roundtrip; proof not payment success. |
| M6-12 | Dev2 | Implement formal variation draft -> PM proposal -> exact-version Owner decision -> once-only baseline application. | Stale version, unauthorized approval and duplicate baseline-post tests. |
| M6-13 | Dev4 | Implement Contractor variation cost/schedule preparation, version submission, accepted-baseline view. | Draft vs submitted status, no auto-apply on PM proposal. |
| M6-14 | Dev6 | Implement Owner variation review/approve/reject/return and resulting contract impact summary. | Only exact version allowed; cancel/decline UI and concurrency tests. |
| M6-15 | Dev2 | Implement task-linked quality issue and evidence/notification references, without a standalone snag product. | Issue tied to task, PM publish/Owner accept separation. |
| M6-16 | Dev2 | Implement project chat, authorised membership and append-only message revisions/translations/notification outbox. | Cross-project chat denial, ordered messages and duplicate outbox retries. |
| M6-17 | Dev4 | Implement Contractor PM project chat and role-scoped notification inbox. | Message draft/confirm, translation preview and denied project tests. |
| M6-18 | Dev6 | Implement Owner chat, decisions inbox, notification deep links and wrong-project denial. | No cross-project deep links; offline/network retry UX. |
| M6-19 | Dev2 | Design AI 12 scope-creep variation draft, AI 13 cost-overrun forecast and AI 14 schedule-slip forecast with feature flags (GATED). | Schema/permission/evaluation tests; no production enablement before UX/privacy signoff. |
| M6-20 | Dev2 + Dev4 + Dev6 | Integrate procurement/GRN + finance/claims/payment + variation approval + documents across three surfaces. | Real DB, race/partial money, role negative and revision regression. |
| M6-21 | Dev1 + Dev2 | Review financial column types, tax/rounding OPEN decisions, audit migrations and contract DTO changes. | Fresh migration and LKR minor-unit decimal-string tests. |

**M6 integration / exit gate:** Each control slice has real UI->API->DB positive/negative tests and company/private-data policies. Complete claims, GRN, variations and publication journeys accepted before M8 final release.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M7 — Independent Admin Governance

**Outcome:** Deliver separate Admin Angular governance features with Dev1 identity/MFA and Dev2 governance APIs; Admin reads metadata by default and never gains project commercial approval.

**When work starts:** Admin Angular bootstrap in M0; mock Admin UI/domain tests start during M1 and continue in parallel with M2-M6. Real secure integration requires the relevant identity and governance APIs.

**Within-milestone parallelism:** Dev7 Admin pages/components || Dev2 verification/user/registry/audit endpoints || Dev1 MFA/shared identity and database migrations. This is NOT delayed until M6 completion.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M7-01 | Dev1 | Deliver Admin MFA identity/session/role foundation and organisation/verification-related schema through controlled migrations. | Wrong-role, token replay, admin session expiry; migrate from zero. |
| M7-02 | Dev2 | Implement verification evidence queue, decision, reason and audit handlers using Dev1 identity and schema. | Evidence existence, repeat decision, company vs account status separation. |
| M7-03 | Dev2 | Implement user/org suspension/reactivation governance and scoped platform role policies. | Unauthorized admin, suspended staff, invalid target tests. |
| M7-04 | Dev2 | Implement Admin project registry and dashboard metadata-only projections and bounded search/pagination. | Private quotes, wage, Vault, chat and financial detail excluded. |
| M7-05 | Dev2 | Implement announcement publishing, moderation/configuration and immutable audit views. | Approved actor/scope, delivery retries and history preservation. |
| M7-06 | Dev2 | Implement Admin settings and operational policy edit endpoints with audit/version control. | Settings version conflict and unauthorized writes. |
| M7-07 | Dev7 | Implement Admin verification queue/evidence/review decision and decision history screens. | Missing evidence, accept/reject, loading/denied/error component tests. |
| M7-08 | Dev7 | Implement users/organisations, registry/dashboard, search/filter/pagination and metadata-only cards. | Angular query store, pagination, no private fields rendered. |
| M7-09 | Dev7 | Implement announcements/audit/settings screens with shared controls and permissions. | Route guards, unsaved state, form error and audit readonly tests. |
| M7-10 | Dev1 + Dev2 + Dev7 | Integrate Admin credential -> MFA -> governance decision with persisted audit trail. | Positive/negative access and no commercial authority E2E. |
| M7-11 | Dev2 + Dev7 | Integrate registry/settings/announcement read and state changes with server-side filtering. | Pagination, change history, invalid role and audit regression. |

**M7 integration / exit gate:** Real Admin MFA -> verification queue -> decision/audit, user governance, metadata registry, announcements/settings; access isolation and negative-privilege checks succeed.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

### M8 — Handover, Cross-App Regression and Release Acceptance

**Outcome:** Complete Active -> Handover business path and certify all required integrated milestones; close only after real app/API/database and security evidence, not simulated screens.

**When work starts:** Handover backend/UI task development can begin during M5-M6 with fixtures. Final business acceptance requires approved M3 ACTIVE, M5 publication/inspection and M6 controls; Admin accepted separately in M7.

**Within-milestone parallelism:** Dev2 + Dev4 + Dev6 build handover independently while other milestones run; Dev1 validates baseline/migration and all developers run regression in owned areas. The release gate is last, not the start of testing.

| Task ID | Owner | Independently deliverable functionality | Unit / component test (first evidence) |
|---|---|---|---|
| M8-01 | Dev2 | Implement versioned handover checklist/package assembly, PM publication and published-only Owner projections. | No upload-only publish, rejected revision and private document tests. |
| M8-02 | Dev4 | Implement Contractor handover pack assembly, completion evidence, review return/correction UI. | Missing required item, returned package and publish-state tests. |
| M8-03 | Dev6 | Implement Owner handover review, request correction, acknowledgement and completion-history UI. | Partial ack, returned package and wrong-version state tests. |
| M8-04 | Dev2 | Implement handover -> completed transition with required accepted milestones/issue/finance policy checks. | No premature COMPLETE, immutable final revision and audit. |
| M8-05 | Dev1 | Verify full database migration chain from empty and upgraded schema, backup/restore rehearsal and seeded ACTIVE creation. | Schema FK, row visibility, migration repeat/recovery checks. |
| M8-06 | Dev1 + Dev3 + Dev5 | Run and evidence full private tender -> immutable quote -> dual confirmation -> ACTIVE regression. | Real login and application APIs; errors, duplicates, wrong org. |
| M8-07 | Dev2 + Dev4 + Dev6 | Run active execution -> Supervisor submission -> PM publication -> Owner inspection -> rectification -> handover regression. | Physical receipt permissions, private data, stale versions. |
| M8-08 | Dev1 + Dev2 + Dev7 | Run Admin MFA, verification, metadata-only registry, user governance and audit regression. | No private project access, suspension/session revocation. |
| M8-09 | Dev1 + Dev2 | Complete AI feature evaluation matrix, prompt-injection/tenant tests and enforce three gated AI launch conditions. | 14 accounted for; no automatic approval or ungated #12-14. |
| M8-10 | Dev3 + Dev4 + Dev5 + Dev6 + Dev7 | Run client route/state/accessibility/language checks across allowed English/Tamil/Sinhala support and targeted devices/browsers. | Responsive controls, offline/errors, screenreader checks and translation cases. |
| M8-11 | Dev1 + Dev2 | Run high-risk concurrency, money/reconciliation, retention/media, observability and security regression. | Cross-tenant 403, duplicate variation proof, private media audit. |
| M8-12 | All Dev1–Dev7 | Produce signed acceptance evidence list, residual-risk decisions, deploy/rollback runbook and feature-gated release list. | No P0/P1 release blockers; actual tested version/commit and results. |

**M8 integration / exit gate:** Complete Owner/Contractor/Supervisor/Admin paths are evidenced, negative security/finance/version tests pass, open must-fix decisions resolved or gated, no critical unresolved defects; production readiness explicitly approved.

**Parallel execution rule:** Each task above can be built and unit-tested after its specific contract/fixture is available. Integrate each completed API/client slice immediately when its real prerequisite is ready; never wait for unrelated sibling tasks within the milestone.

## 5. AI capability assignment — all 14 included, none silently removed

These are **planned** product capabilities, not proof of functioning models. The three additional AI capabilities (#12–14) require approved UI/permissions/privacy/DTO/quality rules before production enablement; their architecture and safe feature flags belong in M6 development.

| AI | Capability | Embedded milestone | Owners (backend / client) | Availability | Minimum isolated test / authority boundary |
|---|---|---|---|---|---|
| 01 | Contractor Matchmaker | M2 | Dev1 / Dev5 | Designed UI | Ground firm-data ranking; human chooses invite; no blind invite. |
| 02 | Trilingual Scope Writer | M2 | Dev1 / Dev5 | Designed UI | EN/TA/SI draft/edit; user must save; no scope autopublish. |
| 03 | Budget Sanity Check | M2 | Dev1 / Dev5 | Designed UI | Non-binding range; validate money and sources. |
| 04 | Quotation Comparator | M3 | Dev1 / Dev5 | Designed UI | Only owner-authorised versioned bids; no automatic winner. |
| 05 | BOQ Risk Detector | M3 | Dev1 / Dev5 | Designed UI | Warnings grounded in submitted BOQ; no quote mutation. |
| 06 | Agreement Explainer | M3 | Dev1 / Dev5 | Designed UI | Advisory text; never auto-confirm agreement. |
| 07 | Company AI Vault/RAG | M2 | Dev1 / Dev3 | Designed UI | Firm-isolated retrieval and provenance; no rates in owner/admin. |
| 08 | Personalized BOQ Drafter | M2 | Dev1 / Dev3 | Designed UI | Draft only; PM review required for submission. |
| 09 | Trilingual Voice Daily Log | M5 | Dev2 / Dev4 | Designed UI | Supervisor confirms transcript; PM publishes separately. |
| 10 | Chat Translation/Formalization | M5-M6 | Dev2 / Dev4 / Dev6 | Designed UI | Keep original and translation; sender confirms. |
| 11 | Visual Milestone Pre-Check | M5 | Dev2 / Dev6 | Designed UI | Advisory check; no automatic quality acceptance. |
| 12 | Silent Scope-Creep / Variation Draft | M6 | Dev2 / Dev4 / Dev6 | Feature-gated | Consent, PM review, Owner exact-version approval required. |
| 13 | Cost-Overrun Forecast | M6 | Dev2 / Dev4 | Feature-gated | Private PM risk, no automatic ledger/budget edits. |
| 14 | Schedule-Slippage Forecast | M6 | Dev2 / Dev4 | Feature-gated | Advisory drivers; PM approves schedule changes. |

**AI engineering contract (each AI item):** Define allowed role/source IDs, typed input/output, provenance, prompt/model version, quota/failure/abstention, data-minimisation, tenant isolation, injection prevention and human review. No direct secrets in clients; C# backend gateway/provider adapters; RAG `pgvector` reads remain company-authorised. Optional ML.NET training is a separate evidence-based decision, not a blocker for other AI functionality.

## 6. Testing framework — parallel from the first task

| Test level | Responsible person per task | Isolated example / required evidence | When |
|---|---|---|---|
| Domain/unit | Owning backend developer (Dev1 or Dev2) | State transitions, amount calculations, policies, idempotency, stale versions; automated test result | During feature implementation (L0–L1) |
| Component/widget/provider | Owning frontend developer (Dev3–Dev7) | Angular component/state tests; Flutter `flutter_test` provider/widget/router tests; loading/403/error UX | During screen implementation (L0–L1) |
| API contract | Backend owner + consuming frontend | Fully typed request/response/error DTO, role/tenant permissions; no use of `ProvisionalPayload` as certified contract | Before real client integration (L1–L2) |
| Database integration | Dev1 owns migrations, Dev2 owns feature persistence tests | Fresh PostgreSQL migration, FK, transactions, query isolation, idempotency and money precision | At schema/API integration (L2) |
| Feature slice E2E | Backend + affected client developer(s) | Real screen -> real API -> PostgreSQL; permission 401/403, wrong project/tenant, file ACL, retries | As each slice reaches L3 |
| Milestone acceptance | Affected Dev owners + independent reviewer | Actual actor and state transition; negative cases; no mocks accepted as business completion | At each M1–M8 exit gate |
| Cross-app release regression | All Dev1–Dev7 | Tender-to-ACTIVE, supervisor publication, external payment reconciliation, admin governance, handover; security/performance | M8 final gate; earlier regressions throughout |

### 6.1 Task lifecycle (repeat for *every* functionality)

1. **Contract ready:** Confirm BRD/URS UI role, typed API DTO, error semantics, expected version, tenant/project authorization, DB impact, synthetic fixture and non-happy-path tests. A v2.4 provisional payload cannot be treated as a frozen DTO.
2. **Independent implementation:** Write backend domain/application/DB or UI feature code in the owning module; add automated unit/widget/component tests **before declaring code complete**.
3. **Verified change:** Run lint/analyze, build, unit suite and affected contract/security tests; request review and merge a small change with test evidence.
4. **Real integration:** Replace test adapters with typed production API adapters; run real session, permission, persistence and state checks when dependencies land. Record handoff and rerun targeted regression.
5. **Feature accepted:** Demonstrate positive, negative, role/tenant, concurrency/version/error states. A stubbed screen or unit-only pass is **implemented in isolation**, not **integrated complete**.

### 6.2 Example: M5 progress/publication can be tested in parallel

| Developer | Independent task and test without real Auth | Later real integration requirement |
|---|---|---|
| Dev2 | Report/PM publication domain state machine; test `Submitted -> Reviewed -> Published` and `Returned -> resubmit`; ensure Owner projection excludes drafts. | Server-issued identity, actual assigned project, PostgreSQL and route permission tests. |
| Dev4 | Supervisor reporting and PM review screens against typed fake repository; component tests for uploading, returning, publish confirmation and 403. | Real restricted Supervisor and PM sessions and live report API. |
| Dev6 | Owner progress/inspection widget against published-only fixture; test accept/flag issue/reinspect/error states. | Actual PM-published snapshot, Owner project membership and live inspection endpoints. |
| Combined | Each PR independently testable and mergeable with mock adapters. | Real Supervisor submit -> PM publish -> Owner view/decision, denied unpublished access, audit regression. |

## 7. Dependency graph and integration handoff rules

### 7.1 Minimal critical-path relationships

```text
M0 backend/DB/auth-contract --> M1 real auth --> production-secure cross-app integration
       |                    |
       +--> M2 draft/private tender --> M3 exact agreement + dual confirmation --> real ACTIVE
       |                                                             |
       +--> M4 WBS/Active fixture (unit-tested in parallel) ------------+
       |                  |                                          |
       +--> M5 evidence/PM publication/Owner inspection  <-------------+
       |                  |
       +--> M6 procurement/finance/docs/variations/chat (independent slices) --> M8 handover
       |
       +--> M7 Admin governance (Dev1 identity + Dev2 API + Dev7 UI) --> M8 Admin regression
```

The arrows identify **live integration or acceptance dependencies**. M4/M5/M6 screen/domain development can start with M0 fixture contracts, before M3 completes. M8 handover coding can begin earlier; final release acceptance is last.

### 7.2 Required handoffs

| From -> To | Earliest useful handoff | Receiver action | Evidence |
|---|---|---|---|
| Dev1 -> Dev2 | Base .NET solution, schema/identity/project DTOs, synthetic ACTIVE seed | Build feature modules; submit migration proposals only | Shared contract version, commit, test logs |
| Dev3 -> Dev4 | Contractor Angular shell, routing and SCSS token standards | Integrate child PM/Supervisor routes and regression | Shell commit, component test result |
| Dev5 -> Dev6 | Flutter shell, GoRouter/Riverpod/Dio abstractions | Integrate Owner Active screens and widget tests | Shell commit, mock provider schema |
| Dev1 -> Dev7 | Admin MFA/session identity contract | Replace mock Auth adapter when ready | MFA/role negative tests |
| Dev2 -> Dev7 | Verification/registry/users/settings typed Admin API contracts | Integrate each governance feature separately | API contract, CI and DB test evidence |
| Dev1 -> Dev2/4/6 | Real ACTIVE event/project and stable projectId | Replace synthetic fixture in real acceptance | Real activation integration test |
| Dev2 -> Dev4/6 | Published/role-projected Active APIs with complete DTOs | Replace fake repositories; do consumer contract tests | Endpoint version, 401/403, owner-published tests |
| Dev2 -> Dev1 | Entity/configuration change proposal (WBS/finance/AI/etc.) | Review/create ordered EF migration; communicate generated schema | Fresh DB migration + cross-module integration test |

### 7.3 Repository + test isolation

- Source repositories stay distinct for backend, Contractor Angular, Admin Angular and Flutter; shared documentation/coordination remains in separate Second Brain repository.
- Each developer creates small feature-owned branches; shared root-file ownership above prevents competing edits to routes, sessions and migration snapshots.
- Shared API changes have producer and consumer tests and compatible error/permission semantics before client merge; record integration state `MOCKED`, `CONTRACT_READY`, `API_READY`, `INTEGRATED`, `ACCEPTED`.
- M0 fixtures must be synthetic and enabled in test/dev only; a test fixture never becomes a production Auth bypass or a shortcut for the agreement ACTIVE gate.

## 8. Concrete milestone acceptance checklist

| Milestone | Evidence required before `ACCEPTED` | Key negative test |
|---|---|---|
| M0 | Four clean builds; real PostgreSQL migration from zero; identity/status/money contracts; Dev2/4/6 feature fixtures; CI smoke | Duplicate schema/migration, missing FK, exposed test credentials |
| M1 | Real Owner/Contractor Google OIDC and Admin MFA, issued/revoked BuildZync sessions | Wrong Google issuer/replay, email auto-link, revoked session |
| M2 | Private 1-firm and 2–3-firm tender, Contractor response, immutable BOQ/quote versions, real data | Uninvited firm access, competitor bid disclosure |
| M3 | Exact-version two-party agreement confirmation and one ACTIVE transition | Single-sided confirmation or stale agreement activates |
| M4 | Real ACTIVE project WBS/assignments and role-projected PM/Supervisor/Owner views | Unassigned Supervisor reads another project |
| M5 | Submitted/reviewed/published/inspected/rectified evidence path | Owner sees unpublished Supervisor draft or AI auto-accepts |
| M6 | Physical receipt, documents, claim/proof/bank verification, variation baseline, chat slices | Duplicate variations/payment; unauthorized supplier or commercial info |
| M7 | Admin MFA verification/user/registry/announcements/audit/settings with metadata-only access | Admin gets PM financial authority / private chat or Vault |
| M8 | Handover return/ack/complete, migrations, cross-app E2E, AI policy gates and signed release result | Incomplete package marked completed; unapproved AI feature enabled |

## 9. Open-decision and risk register (do not invent approved policy)

| Decision/risk | Impact | Required treatment |
|---|---|---|
| Agreement signing/evidence | M3 legal claim and ACTIVE evidence semantics | Two separate confirmations retained; legal policy sign-off before e-sign representation. |
| Invitation expiry/withdrawal/clarifications | M2/M3 timestamps and transitions | Versioned private-tender default; freeze precise expiry/revision policy before live flows. |
| Finance tax/rounding/partial allocations | M6 API/DB monetary arithmetic | Keep LKR minor-unit decimal-string contract; product/finance sign-off for business calculations. |
| Company verification -> tender eligibility | M1/M2/M7 gate | Make explicit eligibility policy; do not silently conflate firm verification with account activation. |
| Supervisor multiple assignments | M4/M5 role/tenant scope | Authorise only assigned projects; granular approval needed for multi-assignment. |
| Owner-linked contractor-created private project | M2 cross-app UX/security | Feature-gated until secure Owner accept/decline journey and two-party confirmation approved. |
| Site Engineer role | M4/M5 permissions | Feature-gated; never grant GRN/attendance rights by implication. |
| AI 12–14 UI/consent/thresholds | M6 enablement | Build gated contracts/fixtures/evaluation; never enable without sign-off. |
| AI/vision/speech/cloud/email/push providers | M1/M5/M6/M8 integrations | Provider decision + privacy/credentials, fallback and test plan. |
| 261 provisional API schemas and 58 gaps | All real client integrations | Type/approve *each consumed endpoint* before integration; do not claim all 271 typed. |
| Dev2 workload (Active + Admin APIs + AI) | M4–M7 delivery capacity | Split tasks by domain and front-load Admin verification/registry contracts for Dev7; limit concurrent WIP. |
| Full v3.2 schema baseline vs open policies | M0/Dev1 | Build tested schema baseline, record decisions; revise through Dev1 migrations when policies approved. |
| Delivery dates/capacity | All milestones | No arbitrary 18–28 Nov completion promise: baseline and measure realistic velocity, QA/rework buffer and weekend availability. |

## 10. Definition of Done and release rule

A task is **UNIT_VERIFIED** only with reproducible passing automated unit/widget/component tests. It is **INTEGRATED** only when live frontend/API/DB paths and relevant authorization checks pass. It is **ACCEPTED** only when role-appropriate positive, negative, stale-version, idempotency, accessibility/error and relevant regression tests are evidenced. A milestone is not Accepted just because screenshots or mock fixtures look correct.

For every accepted work item preserve: stable task ID; Dev owner and reviewer; source requirement/use-case; API DTO status; affected entity/migration; commit/version; test command and result; cross-repository consumer handoff; security/role test; and residual OPEN decisions. Do not invent historical results.

## 11. Architecture / requirements references (planning provenance)

- `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md` — product scope, states, 14 AI features, open decisions.
- `BuildZync_Project_Owner_URS_User_Journeys_Mobile_UX_v2.2_Final_Corrected.md` — Owner journeys.
- `BuildZync_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` — PM and restricted Supervisor UI requirements.
- `04_Site_Supervisor_URS_User_Journeys_Restricted_Web_v2.1.docx` — detailed earlier Supervisor source where not superseded.
- `BuildZync_Platform_Admin_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` — Admin governance journeys.
- `BuildZync_Database_and_ER_v3.2_Final_Corrected.md` — **proposed** DB schema and money/identity design.
- `BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md` — 271 routes, only 10 fully typed key contracts.
- `BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md` and three client Architecture v1.0 documents.
- `BuildZync_Full_System_Test_Strategy_and_Case_Design_v1.0_Final.md` — test planning reference (NOT EXECUTED).
- `BuildZync_AI_Development_Pack_Implementation_Guidelines_v1.1_7Dev_Final.md` — AI/agent safety and 14-feature matrix.

