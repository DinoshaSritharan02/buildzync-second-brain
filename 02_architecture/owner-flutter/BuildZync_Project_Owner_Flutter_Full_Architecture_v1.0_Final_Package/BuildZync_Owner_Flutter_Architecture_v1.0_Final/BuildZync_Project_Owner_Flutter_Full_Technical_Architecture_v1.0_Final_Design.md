# BuildZync — Project Owner Flutter Full Technical Architecture

**Document ID:** `BZ-ARCH-OWN-FLUTTER-2026-V1.0-FINAL-DESIGN`  
**Edition:** 1.0 — Final Corrected Architecture Design Reference  
**Prepared:** 17 November 2026  
**Application:** Project Owner Mobile — Flutter (Android and iOS)  
**Status:** **FULL ENGINEERING DESIGN REFERENCE — NOT IMPLEMENTED OR PRODUCTION-CERTIFIED**  
**Primary product authority:** Master BRD v2.2; Project Owner URS v2.2; corrected Owner UI/UX Handover v2.1.  
**Shared technical authority:** API Contract v2.4 (271 registered operations); Database v3.2 (98 proposed tables); Shared Backend Architecture v1.0.  
**Historical technical reference:** Flutter Code-Free Architecture V1.4.0 (79 pages). Superseded where conflicting with the 33-screen current UI.

> **Document rule.** All **currently approved** Owner UI functions are required to be genuinely implemented. Google Sign-in / Sign-up is mandatory, not an optional placeholder. The existing Flutter prototype is only evidence of a designed UI; no production backend, .NET environment, EF migrations, real Google account, AI provider, or physical device test has been demonstrated. Features with missing security/acceptance UX (notably Contractor-created private-project Owner linking) are explicitly gated, not represented as delivered.

## Document map

1. Authority, scope, architecture acceptance and conflict rule
2. Platform context and shared system boundaries
3. Tech stack, version policy and architecture ADRs
4. Feature-first Clean Architecture and strict import boundaries
5. Target Flutter repository/folder structure
6. App startup and dependency injection composition
7. Riverpod Notifier/AsyncNotifier state-management design
8. GoRouter navigation, shells, deep-links and SafeArea
9. Auth: mandatory Google OIDC, email/OTP, session refresh
10. Feature ownership and domain/application contracts
11. All 33 screens and exact route inventory
12. All 48 use-case to API v2.4 candidate mappings
13. Project intake, tender, quote and agreement transitions
14. Progress, inspection, task issue, documents and handover
15. Financial ledger, external bank event and Money value object
16. Private files, drawings, uploads, GPS, media and offline policy
17. Eight Owner AI capabilities and cross-application AI boundaries
18. Chat, notifications, personalization and localization
19. Security model, data privacy and threat controls
20. Error, performance, accessibility and reliability controls
21. Tests, CI/CD, build flavors and developer definition of done
22. Implementation sequence, open issues and approval gates
Appendices — exact inventory, source registers, diagrams and traceability

---

## 1. Source authority, product scope and design maturity

### 1.1 Governing sources and precedence

| Level | Source | Binding interpretation |
| --- | --- | --- |
| P0 | User-confirmed BuildZync mandatory current UI scope + Master BRD v2.2 | Approved UI functions are development scope, real Google auth Owner/Contractor, actor exclusions, product rules. |
| P1 | Owner URS v2.2 + Owner UI/UX Handover CORRECTED v2.1 | **33 `OWN-SCR` screens, 48 `OWN-UC` use cases**; exact route/action/acceptance scope. |
| P2 | API v2.4 + Database v3.2 + Shared Backend Architecture v1.0 | Server route/money/identity/data design; only **10 fully typed OpenAPI key operations** system-wide. |
| P3 | Master E2E Workflows v2.1 + IA/Permissions v2.1 + Cross-App Decisions | Source for nonconflicting workflow invariants, access and open gaps. |
| P4 | Flutter Code-Free Architecture V1.4.0; legacy owner C01-C35 and prototype | Reusable technical ideas only. **Not authoritative** for current screens, snag routes, tender counts or data contracts. |

### 1.2 System scope

- Exactly **three user-facing applications**: Owner Flutter, Contractor Angular including restricted Site Supervisor, Admin Angular. One **shared ASP.NET Core C# backend** serves all; separate Admin/Contractor deployments are NOT Flutter packages.
- Flutter Owner app owns guest directory, onboarding and identity, Owner project briefs/drafts, private bidding, quotation comparison, agreements, Owner-published progress, evidence inspection, records of payments, material/finish decisions, variations, chat, digital handover and Owner AI interaction.
- No Supplier account, Worker app, Site Engineer Flutter app, Admin moderation ticket client or independent Owner Snag List. Standalone `/snags`, `/issues`, old `C29–C31` routes and older 1–5 contractor tender semantics MUST NOT be generated from the historical guide.
- Current current-scope, not feature-gated: **real Google login, 8 Owner AI UI capabilities, task-linked defect acceptance, partial bank event history**. Feature-gated and missing Owner UX: Contractor-created private project acceptance/owner-link flow.

### 1.3 Delivery and confidence labels

`REQUIREMENT` = approved business/UI requirement; `REGISTERED API` = exact method/path exists in v2.4 register but may lack typed DTO; `PROPOSED` = implementation architecture choice pending engineering approval; `OPEN` = policy/contract decision; `FEATURE-GATED` = never execute without specific missing UX/security approval; `IMPLEMENTED` is reserved for tested source and is **not** asserted anywhere in this design document.

## 2. System topology and trust boundaries

All mobile clients are untrusted. Authentication, project ownership, tenancy, tender invitation counts, quotation version, publication, payment claims, variation impact and handover are **server-owned**. Mobile controls may hide invalid choices for user convenience but never confer authorization. The backend validates access token, user/account, project, action, expected record version and approved state before committing durable changes. The backend returns role-projected DTOs. The database and object storage are never directly accessed by Dart code.

![Figure 1. Four-project system context: one Owner client and shared backend](Diagrams/01_system_context.png){width=6.00in}

**Boundary rules**

- Owner can view only PM-published construction tasks, reports and document revisions. Supervisor draft reports are contractor-internal.
- Owner cannot read company-internal cost rates, supplier quotes, private AI Vault vectors or unshared worker personal information.
- File grants are user/resource/version scoped and time-limited; notification deep links re-check authorization when opened.
- Backend AI provider calls originate from authenticated ASP.NET Core services, never directly from Flutter. The client does not bundle an LLM vendor secret.
- A selected winning quotation does not create an active construction project; dual exact-version agreement confirmation is required.

## 3. Technology stack and version governance

| Concern | Design decision | Verification and boundary |
| --- | --- | --- |
| Mobile platform | Flutter 3.x, Dart 3.x; Android and iOS | Choose pinned, currently supported SDK versions **and test them** before repo bootstrapping; no compilation is claimed. |
| UI | Material 3, approved BuildZync UI tokens, reusable widgets | Preserve current 33 screen designs rather than redesign UI around folder structure. |
| Architecture | Feature-first Clean Architecture | Each business feature contains `presentation`, `domain`, `data` (with application use-case ownership explicit). |
| State | Riverpod 2.x Notifier/AsyncNotifier | **Proposed migration** from handover-observed Provider/ChangeNotifier prototype; no dual mutable state source. |
| Navigation | GoRouter 14 baseline with RouterNotifier | Target route matrix matches current `/project/:id/...` paths, not old `/projects/:id/snags`. |
| Networking | Dio 5, JSON parsing/DTO validation, domain mappers | Every protected call uses BuildZync API v2.4; pin tested exact version. |
| Money | Immutable LKR Money value object (minor-unit BigInt) | Must align to DB v3.2/REST string; tax and rounding remain finance sign-off gate. |
| Auth | Real Google OIDC + email/password/OTP | Owner mandatory; Google identity verified server-side, not Flutter trust-only. |
| Local secrets | OS Keystore/Keychain secured storage | Unsent form-draft policy pending; NO user password or private financial ledger in shared preferences. |
| Files | Authorized object upload/preview/download grants | No public permanent URLs for site/photo/private files. |
| i18n | EN / TA / SI | Full translations, numeric LKR, named districts and date conventions. |
| Backend | ASP.NET Core C#; PostgreSQL v3.2 | Flutter has **zero direct PostgreSQL access**. |
| AI | 8 Owner-visible AI functions; 14 platform-wide | AI jobs, validation and human-review gateway are backend-owned. |

**Version governance:** Flutter, Riverpod, GoRouter, Dio and code-generator versions listed in earlier V1.4.0 remain a target *baseline*, not proof of future compatibility. `pubspec.lock`, analyzed SDK constraint, reproducible `flutter pub get`, analyzer, build_runner and device tests must certify a specific tested set before implementation freeze.

### 3.1 Architectural Decision Records

| ADR | Decision | Status |
| --- | --- | --- |
| ADR-01 | Modular Flutter client | ACCEPTED DESIGN |
| ADR-02 | Feature-first Clean Architecture | ACCEPTED DESIGN |
| ADR-03 | Riverpod migration | PROPOSED IMPLEMENTATION |
| ADR-04 | GoRouter 14 baseline | PROPOSED IMPLEMENTATION |
| ADR-05 | Dio 5 network | PROPOSED IMPLEMENTATION |
| ADR-06 | Money | OPEN MONEY POLICY |
| ADR-07 | Real Google OIDC | CONFIRMED SCOPE |
| ADR-08 | Secure token storage | PROPOSED IMPLEMENTATION |
| ADR-09 | Evidence projection | CONFIRMED BUSINESS INVARIANT |
| ADR-10 | Tender modes | CONFIRMED BUSINESS INVARIANT |
| ADR-11 | Task level defects | CONFIRMED BUSINESS INVARIANT |
| ADR-12 | Dual agreement | CONFIRMED BUSINESS INVARIANT |
| ADR-13 | External-only payments | CONFIRMED BUSINESS INVARIANT |
| ADR-14 | AI human control | CONFIRMED BUSINESS INVARIANT |
| ADR-15 | Remote files | PROPOSED IMPLEMENTATION |
| ADR-16 | No unsupported offline acceptance | PROPOSED IMPLEMENTATION |
| ADR-17 | Notifications | PROPOSED IMPLEMENTATION |
| ADR-18 | Testing | REQUIRED ENGINEERING GATE |
| ADR-19 | Owner-link private project | FEATURE-GATED |
| ADR-20 | Versioning | SOURCE AUTHORITY |


## 4. Feature-first Clean Architecture dependency contract

**Compilation boundary** (not merely folder naming): `presentation` imports feature `domain` and `application` only; `application` invokes pure domain policies/ports; `domain` imports neither Flutter/Riverpod/HTTP nor `data`; `data` implements `domain` repository ports using dedicated Dio remote sources, DTO validation and mapping. Application composition/DI binds concrete adapters to interfaces. Keep `core/` technical and `shared/` visual; no global mutable `AppState` containing all Owner business records.

![Figure 2. Clean import inversion and Owner UI request flow](Diagrams/02_clean_architecture.png){width=6.00in}

**Static enforcement rules:** `domain/**` has zero imports from `flutter`, `flutter_riverpod`, `dio`, transport DTOs, widget libraries and `data`; feature internal folders cannot import another feature's private notifier or remote adapter. A source-provided published interface or app-level orchestrator is used for cross-feature navigation/use cases. No synchronous business authorization based on a route/visible button. Automated import-boundary checks fail the CI build for violations.

**State ownership examples:** `tenders` owns invitation lifecycle; `quotations` owns immutable quote display; `agreements` owns two-sided confirmation; `progress` owns Owner-reported vs accepted visual projections and task actions; `finance` owns external transfer records; `issues` owns **task-linked** defect events only (not a new `/snags` screen). `projects` owns workspace shell and typed project context, not every tab's data repository.

## 5. Proposed complete Flutter solution / repository layout

The following is a **target structure**. It is not an inventory of source code already implemented; create files only when they have a clear responsibility. Avoid gratuitous one-class-per-button wrappers.

```text
buildzync-owner-flutter/
  pubspec.yaml
  analysis_options.yaml
  dart_defines/                  # public environment keys only, never provider secrets
  assets/                        # approved images, fonts, localization assets
  lib/
    main.dart                    # binding, error hooks, bootstrap
    app/
      app.dart                   # MaterialApp.router, theme, localization
      bootstrap.dart             # async initializers, no UI business state
      router/
        app_router.dart          # single GoRouter instance
        route_names.dart         # typed canonical route constants
        route_guards.dart        # pure auth redirect / project check hints
        router_refresh_notifier.dart
      providers/
        app_providers.dart       # composition bindings only
    core/
      auth/
        auth_session_coordinator.dart
        secure_token_storage.dart
        session_generation.dart
      network/
        api_client.dart
        api_request_options.dart
        auth_interceptor.dart
        refresh_client.dart
        api_problem.dart
        connectivity_monitor.dart
      routing/
        safe_return_target.dart
      domain/
        money.dart               # pure BigInt minor units + LKR
        exact_revision.dart
      errors/
        app_failure.dart
        problem_mapper.dart
      files/
        secure_file_grants.dart
        upload_coordinator.dart
      localization/
      telemetry/
      config/
    shared/
      theme/                     # BuildZync colors, typography, spacing, elevations
      widgets/                   # app button/form/state, photo/document viewer
      dialogs/                   # destructive confirmations, empty/error
      accessibility/             # focus, semantics, text scale, tap target
    features/
      authentication/
      owner_profile/
      contractor_discovery/
      projects/
      tenders/
      quotations/
      agreements/
      progress/
      issues/                    # TASK-LINKED only
      documents/
      finance/
      approvals/                # finish decisions + variations
      communication/
      notifications/
      handover/
  test/
    architecture/
    core/
    features/
    providers/
    widgets/
    golden/
    fixtures/
  integration_test/
    auth_google_test.dart
    tender_dual_confirmation_test.dart
    published_progress_test.dart
    external_payment_test.dart
  tool/
    validate_screen_uc_traceability.dart
    validate_api_fixture_compatibility.dart
  .github/workflows/owner_ci.yml
```

### 5.1 Required feature internal structure

```text
features/progress/
  presentation/
    screens/progress_tab_view.dart
    screens/milestone_detail_screen.dart
    providers/milestone_notifier.dart
    providers/progress_query_provider.dart
    models/progress_view_state.dart
    widgets/published_task_card.dart
    widgets/milestone_quality_gate.dart
  application/use_cases/
    load_published_progress.dart
    accept_published_task.dart
    flag_task_issue.dart
    accept_milestone_quality.dart
  domain/
    entities/published_task.dart
    entities/milestone_progress.dart
    value_objects/progress_measurement.dart
    repositories/progress_repository.dart
    rules/milestone_signoff_policy.dart
  data/
    dtos/progress_dto.dart
    dtos/task_evidence_dto.dart
    mappers/progress_mapper.dart
    remote/progress_remote_data_source.dart
    repositories/progress_http_repository.dart
  progress_providers.dart
```

**Rule:** `MilestoneQualityGate` may visually calculate button eligibility from server-approved projection, but backend alone accepts formal milestone command. Domain entity is not the raw API DTO; nullable/unpriced and unknown statuses must be parsed/fail safely.

## 6. Startup, configuration and dependency lifecycle

1. `WidgetsFlutterBinding.ensureInitialized` and guarded logging/crash hooks.
2. Load public environment configuration (`API_BASE_URL`, build flavor, version, public Google client IDs as appropriate). NEVER embed API secrets.
3. Initialize localized settings and secure credential store; handle corrupted storage by safe sign-out.
4. Create auth session coordinator, dedicated Dio refresh transport and normal Dio client.
5. Launch `ProviderScope` with testable environment overrides and a single router.
6. Resolve auth state (`unknown` -> `authenticated` or `guest`) before rendering protected route data; suppress cross-user flash.
7. Resume only validated same-app intended deep link; request project permissions from backend on entry.
8. On logout, revoke server session where possible, increment local session generation, cancel requests, clear private caches, push tokens and draft policy-managed storage.

A process crash during token rotation cannot be made fully transactional across OS secure-storage writes; cold-start always validates stored token/session and fails closed on inconsistency.

## 7. Riverpod state management and MVVM bridge

The current corrected Owner UI handover identifies a Flutter Material 3 prototype using `Provider / ChangeNotifier` and `AppState`. The historical code-free V1.4.0 proposes **Riverpod 2.x only**. The target implementation therefore **migrates presentation view state to Riverpod**, retaining visuals and business semantics. Do not present an existing `ChangeNotifier` method or fake `AppState` transition as a production use case.

| Layer | Allowed objects/state | Forbidden responsibilities |
| --- | --- | --- |
| View (`ConsumerWidget` or `ConsumerStatefulWidget`) | UI render, input focus, animations, SafeArea, local ephemeral controller lifecycle, semantics | Direct REST, SQL, Google token validation, global mutable business store. |
| Riverpod `Notifier` / `AsyncNotifier` | `AsyncValue`, filtered list/screen state, intent commands, load/cancel/retry | Enforcing server auth, transferring funds, changing agreement baseline locally. |
| Application use case | Strong typed intent, expected record version, repository contract | Importing widgets/Dio/context, direct object-store keys. |
| Domain | Pure entities, Money, status and eligibility helpers | HTTP transport DTOs and framework imports. |
| Data | HTTP adapters, runtime JSON validation, mapping, upload grants | Trusting local status as proof of formal approval. |
| ASP.NET Core | Authoritative permissions, transitions, audit and persistence | Delegate permission decisions to client. |

**Common screen states:** `initial`, `loading`, `ready`, `empty`, `editing`, `saving`, `submitted-awaiting-confirmation`, `published`, `access-denied`, `stale-conflict`, `recoverable-error`, `offline`, `unknown-command-outcome`. Presentation states are **not** DB workflow statuses. Response handling must ignore stale requests from previous project/user/session, cancel screens/providers when disposed, and reload server-authoritative state after unknown mutation outcomes.

### 7.1 Riverpod lifetimes and invalidation

- Per-route auto-dispose for sensitive detail screen notifiers; keep list pagination/filters scoped by authenticated user + project + data revision.
- Single auth provider at app scope. Dispose/cancel subordinate providers after sign-out or project de-authorization.
- Use `ref.watch` for reactive read and `ref.read` only inside callbacks/explicit commands; avoid side effects in provider `build()`.
- Stream/listeners for chat/notifications are closed on lifecycle pause/dispose/revocation; never retain leaked tokens or sensitive result data in provider debugging logs.
- A `Notifier` may request `submitClaimDecision` but **must** wait for server response before showing success. Optimistic toggles are restricted to reversible local UI, not legal/financial state.

## 8. Navigation, route guards, SafeArea and deep links

**Source of truth:** `OWN-SCR-001..033` from Owner URS v2.2 §7. The 5-tab active project workspace is **one root route** `/project/:id/workspace?tab=0..4` with embedded tab views, not five duplicate navigators. Global shell tabs `/home`, `/explore`, `/my-projects`, `/account` reuse approved visual hierarchy. Detailed route inventory appears in Section 11 / screen CSV.

- **Guest public:** `/start`, `/language`, `/welcome`, `/explore`, `/contractor/:id`, `/auth?...`; restricted project routes redirect to authentication while preserving allowed `from=` target.
- **Authenticated Owner:** project create/drafts, tenders, quote review, agreement, workspace, docs, finance, variations, messages, handover, notifications. Backend checks ownership separately from router guards.
- **Banned route:** `/snags` or `/project/:id/snags`. No standalone issue tracker or Admin complaint queue in Owner app.
- **Feature-gated:** Contractor-originated private project Owner claim link route; no fake acceptance button or deep-link activation without approved Owner UX.
- **Security:** Decode `from` once, allow relative local path + exact route families, block `//`, schemes, backslashes, traversal and auth redirects; ignore invalid targets. Re-verify resource permission on destination.
- **Visual:** use `SafeArea`/`MediaQuery.viewPadding` for status bar/notches and bottom gesture navigation, `viewInsets` for keyboard, edge-to-edge overlay testing; large text/landscape tablet constraints are QA targets, no unreviewed forced portrait-only assumption.

## 9. Mandatory real Google OpenID Connect and session security

**Scope: REQUIRED** on Owner `OWN-SCR-004`: `Continue with Google` in sign-in and registration, backed by a real provider authorization flow. It is **not** a preselected fake account/modal or a social-auth UI toggle. Contractor Google identity is separate account category through same backend; Admin remains credential + MFA without new social login assumption.

![Figure 3. Real Google OIDC: mobile delegation and backend verification](Diagrams/04_google_auth.png){width=3.24in}

### 9.1 Identity state and protocol

1. Flutter invokes installed Google authentication platform component or approved system browser; requests provider identity with state/nonce/PKCE as appropriate for selected SDK, handles cancellation.
2. Return verified provider artifact through **registered API** `POST /v1/auth/google/attempts` and `POST /v1/auth/google/exchange` (exact request shape to be typed). Backend verifies issuer, audience, nonce, expiration, credentials and stable provider `sub`. Do not trust a raw client-supplied email as identity.
3. Existing verified provider-subject link -> authenticated BuildZync Owner user; first-time identity -> approved Owner onboarding via `POST /v1/auth/google/onboarding/complete`. Existing email collision -> safe verified account-linking challenge, not silent automatic merge.
4. Backend issues BuildZync session JWT/rotating refresh pair; Flutter stores only permitted tokens in OS secure storage and runs `GET /v1/me` after login.
5. A suspended/deactivated account, canceled provider, expired OIDC attempt, reused nonce or wrong audience returns a typed non-leaking error and does NOT create a session.
6. Account identity linking, unlinking and sessions use registered `/v1/me/linked-identities*` operations; exact client UX and cooldowns are OPEN and must be approved without demoting mandatory Google login to optional.

### 9.2 Email/OTP/recovery

`POST /v1/auth/owner/register`, `POST /v1/auth/sign-in`, `POST /v1/auth/recovery/start`, `/complete`, `/v1/auth/session/refresh`, `/v1/auth/sign-out` are exact registered v2.4 operations. A **distinct production OTP verify/resend endpoint contract is not fully covered** by these route names; it is `OWN-GAP-03`. UI currently uses a six-digit OTP. Backend challenge TTL, retry count, resend cooldown and lockouts need typed policy + implementation.

### 9.3 Refresh and replay matrix

| Event | Client behavior | Server contract |
| --- | --- | --- |
| Parallel 401 on valid session | One inflight refresh, waiters share outcome | Rotated session is accepted once. |
| Logout while refreshing | Cancel request, increment generation, scrub token/provider caches | Revoke refresh/session; return denied after logout. |
| Request from previous user/session | Do not replay when originating session generation differs | Token/policy guards reject cross-account access. |
| Safe read after refresh | Replay only when new active same-user session valid | GET/HEAD idempotency as usual. |
| High-impact POST after lost response | Query current record, avoid blind duplicate | Require idempotency key and expectedVersion/If-Match. |
| Multipart/form upload | Never auto replay non-rewindable stream | Create fresh authorized upload intent if needed. |
| Disabled account / revoked project | Force auth/permission failure and clear protected caches | Deny with 401/403 or resource-obscuring 404. |

## 10. Feature ownership and implementation contracts

Each feature defines its **screen owner, notifier/read model, named use cases, domain repository port, remote adapter, permission scope, expectedVersion rules, tests**. Folder names below are modules, not new screens.

| Feature | Owner screens | Owned use cases / permission boundary |
| --- | --- | --- |
| authentication | OWN-SCR-004 | GoogleOidcSignIn, RegisterOwner, VerifyChallenge, RecoverSession; Public identity, Owner account, no demo Google token |
| owner_profile | OWN-SCR-033,002 | LoadOwnProfile, UpdateProfile, SetLanguage, SignOut; Own account only; locale persistence, secrets cleared on logout |
| contractor_discovery | OWN-SCR-006,007 | SearchVerifiedContractors, ReadFirmPublicProfile, SaveContractor; Guest public projection; bookmarks Owner-only; matchmaker advice |
| projects | OWN-SCR-005,008..012,018 | CreateDraft, UpdateDraft, AttachMedia, VerifyReadiness, LoadWorkspace; Draft->tender-ready; owner-scoped, project membership server-only |
| tenders | OWN-SCR-008,013,014 | SendDirectRFQ, SendCompetitiveTender, AddScopeAddendum, WithdrawInvite; Direct one vs competitive two/three; selected firms see only shared docs |
| quotations | OWN-SCR-015,016 | ReadImmutableQuote, CompareBids, ClarifyQuotation, SelectWinner; Read-only rates; unpriced null distinct from 0; versioned selection |
| agreements | OWN-SCR-017 | ReviewExactAgreement, ConfirmOwnerSide; Exact agreement revision; two-sided activation, not automatic |
| progress | OWN-SCR-018..020 | LoadPublishedMilestones, AcceptTask, SignMilestoneQuality; Owner published-only projection; reported != accepted != finance |
| issues | OWN-SCR-020 | FlagTaskIssue, ReadCorrectionHistory; Task-linked defect only; no standalone Snag module |
| documents | OWN-SCR-021,022 | PreviewPublishedRevision, AcknowledgeRevision, CommentOnDrawing; Private time-limited grants, immutable acknowledgement |
| finance | OWN-SCR-023,024,027 | ReviewClaim, ApproveOrRejectClaim, RecordExternalPayment; Real bank outside app, cents wire strings, partial reconcile |
| approvals | OWN-SCR-025..029 | SelectFinish, RecordAdvance, SubmitVariation, DecideVariation; Exact-version approval; no double application of variation |
| communication | OWN-SCR-030 | LoadMessages, ComposeAndSend, TranslateDraft; Owner/PM only; project confirmed gate for project thread |
| notifications | OWN-SCR-032 | ListNotifications, MarkRead, OpenScopedDeepLink; Per-user read & authorized route; never grants new resource access |
| handover | OWN-SCR-031 | ReadPackage, AcknowledgeOrReturn, ReviewContractor; Owner response versioned; no statutory certification inference |

**Repository expectations per module:** each public contract includes `get`/`list`/`execute` as justified by UI, returns pure domain projections, uses cancellation, validates status enums, handles request conflicts, cannot return Contractor-only fields, tests wrong-owner project and stale version. Test doubles are injected through Riverpod overrides/ports, never through a global locally mutable production store.

## 11. Canonical 33-screen and route inventory

The table below is copied semantically from **Owner URS v2.2 §7** (not legacy Flutter C01–C35). Location syntax is source language; implement named typed routes and aliases without duplicate UI components.

| Screen | Canonical screen and route | Owner use cases |
| --- | --- | --- |
| OWN-SCR-001 | Brand Splash & Start Screen  —  Standalone /start (StartScreen) | OWN-UC-001 |
| OWN-SCR-002 | Language Selection Screen  —  Standalone /language (LanguageSelectionScreen) | OWN-UC-002 |
| OWN-SCR-003 | Welcome & Guest Entry Gate  —  Standalone /welcome (WelcomeScreen) | OWN-UC-001, OWN-UC-003 |
| OWN-SCR-004 | Auth Workspace (Sign In, Register, OTP, Recovery)  —  Standalone /auth?mode=login (register, otp, recovery) (AuthWorkspaceScreen) | OWN-UC-003, OWN-UC-004, OWN-UC-005 |
| OWN-SCR-005 | Owner Home Dashboard  —  GlobalShellScaffold (Tab 0) → /home (HomeScreen) | OWN-UC-006, OWN-UC-007 |
| OWN-SCR-006 | Contractor Directory  —  GlobalShellScaffold (Tab 1) → /explore (ContractorDirectoryScreen) | OWN-UC-008, OWN-UC-009, OWN-UC-045 |
| OWN-SCR-007 | Contractor Public Profile  —  Standalone /contractor/:id (ContractorProfileScreen) | OWN-UC-009, OWN-UC-010 |
| OWN-SCR-008 | Direct Contractor Quote Request & Draft Resume  —  Standalone /contractor/:id/direct-intake (DirectContractorIntakeScreen) | OWN-UC-011, OWN-UC-012, OWN-UC-043, OWN-UC-044 |
| OWN-SCR-009 | My Projects Portfolio  —  GlobalShellScaffold (Tab 2) → /my-projects (alias /projects) (MyProjectsScreen) | OWN-UC-007, OWN-UC-013 |
| OWN-SCR-010 | Project Intake — Step 1: Basic Scope & Media  —  Standalone /project/:id/create/basic (CreateProjectBasicScreen) | OWN-UC-013, OWN-UC-014, OWN-UC-043 |
| OWN-SCR-011 | Project Intake — Step 2: Budget & Timeline  —  Standalone /project/:id/create/finance (CreateProjectFinanceScreen) | OWN-UC-014, OWN-UC-044 |
| OWN-SCR-012 | Project Draft Readiness & Sourcing Gate  —  Standalone /project/:id/draft-readiness (ProjectDraftReadinessScreen) | OWN-UC-015 |
| OWN-SCR-013 | Tender Composer & Selective Document Sharing  —  Standalone /project/:id/tenders/composer (TenderComposerScreen) | OWN-UC-016 |
| OWN-SCR-014 | Tender & Direct Request Tracking  —  Standalone /project/:id/tenders & /project/:id/tenders/tracking (TenderTrackingScreen) | OWN-UC-017, OWN-UC-018 |
| OWN-SCR-015 | Quotation Inbox & Comparison  —  Standalone /project/:id/tenders/quotes (QuotationInboxScreen) | OWN-UC-019, OWN-UC-046 |
| OWN-SCR-016 | Quotation BOQ Detail, Attachments & Clarification  —  Standalone /project/:id/tenders/quotes/:quoteId & /quotation/:quoteId (QuotationDetailScreen) | OWN-UC-019, OWN-UC-020, OWN-UC-021, OWN-UC-046 |
| OWN-SCR-017 | Contract Agreement Review & Dual Confirmation  —  Standalone /project/:id/agreement/select/:quoteId & /project/:id/agreement/direct (AgreementReviewScreen) | OWN-UC-022, OWN-UC-023, OWN-UC-046 |
| OWN-SCR-018 | Project Workspace Shell & Tab 0 — Overview  —  Standalone /project/:id/workspace?tab=0..4 (ProjectWorkspaceOverviewScreen) | OWN-UC-024, OWN-UC-025 |
| OWN-SCR-019 | Workspace Tab 1 — Construction Progress  —  /project/:id/workspace?tab=1 (ProgressTabView) | OWN-UC-025, OWN-UC-048 |
| OWN-SCR-020 | Milestone & Task Photo Verification Screen  —  Standalone /project/:id/progress/:msId & /project/:id/progress/milestone/:msId (MilestoneDetailScreen) | OWN-UC-026, OWN-UC-027, OWN-UC-028, OWN-UC-048 |
| OWN-SCR-021 | Workspace Tab 2 — Drawings & Documents  —  /project/:id/workspace?tab=2 (DocumentsTabView) | OWN-UC-029 |
| OWN-SCR-022 | Document Detail, Preview & Revision Acknowledgment  —  Standalone /project/:id/documents/:docId (DocumentDetailScreen) | OWN-UC-029, OWN-UC-030 |
| OWN-SCR-023 | Workspace Tab 3 — Finance & Claims  —  /project/:id/workspace?tab=3 (FinanceTabView) | OWN-UC-031 |
| OWN-SCR-024 | Milestone Claim Detail & External Bank Receipt Upload  —  Standalone /project/:id/finance/claim/:claimId (MilestoneClaimDetailScreen) | OWN-UC-032, OWN-UC-033, OWN-UC-034 |
| OWN-SCR-025 | Workspace Tab 4 — Actions Hub  —  /project/:id/workspace?tab=4 (ActionsTabView) | OWN-UC-035..OWN-UC-041 |
| OWN-SCR-026 | Owner Decision Centre (Finishes & Materials)  —  Standalone /project/:id/actions/decisions (OwnerDecisionCentreScreen) | OWN-UC-035, OWN-UC-036 |
| OWN-SCR-027 | Finish / Material Decision Detail & Advance Settlement  —  Standalone /project/:id/actions/decisions/:decId (FinishDecisionDetailScreen) | OWN-UC-035, OWN-UC-036 |
| OWN-SCR-028 | Scope Variations List  —  Standalone /project/:id/actions/variations (VariationListScreen) | OWN-UC-037 |
| OWN-SCR-029 | Variation Detail & Contract Impact Decision  —  Standalone /project/:id/actions/variations/:varId (VariationDetailScreen) | OWN-UC-037, OWN-UC-038 |
| OWN-SCR-030 | Project Messages (Owner–Contractor Thread)  —  Standalone /project/:id/actions/messages (ProjectMessagesScreen) | OWN-UC-039, OWN-UC-047 |
| OWN-SCR-031 | Digital Handover & Contractor Review Portal  —  Standalone /project/:id/actions/handover (DigitalHandoverScreen) | OWN-UC-040, OWN-UC-041 |
| OWN-SCR-032 | Notification Centre  —  Standalone /notifications (NotificationCentreScreen) | OWN-UC-042 |
| OWN-SCR-033 | Account, Profile & App Settings  —  Standalone /account (AccountSettingsScreen) | OWN-UC-002, OWN-UC-042 |

## 12. Exactly 48 Owner use cases → registered API v2.4 operations

**Traceability principle:** a route listed here is an **exact candidate registered method/path**, not evidence of a deployed endpoint, complete DTO, or semantically exhaustive user journey. A single use case can need multiple API operations, and some behavior (OTP verification, secure file preview, chat versioning) has **additional unresolved contracts**. `OWN-GAP-01` applies to every UC because API v2.4 documents only **10 fully typed key operations system-wide**. Full source actions/acceptance text and all candidate operations are in `Registers/Owner_48_UC_to_API_v2.4_Traceability.csv`.

| Use case | Current UI intent (source) | Example exact registered API candidate |
| --- | --- | --- |
| OWN-UC-001 | Open app, tap Explore Contractors | GET /v1/public/contractors |
| OWN-UC-002 | Select language card & tap Continue | PATCH /v1/me |
| OWN-UC-003 | Enter credentials & tap Sign In (or Google) | POST /v1/auth/sign-in |
| OWN-UC-004 | Register name/email/password, enter 6-digit OTP | POST /v1/auth/owner/register |
| OWN-UC-005 | Enter email/mobile & request reset | POST /v1/auth/recovery/start |
| OWN-UC-006 | Inspect KPIs; tap pending action item or + Create Project | GET /v1/owner/projects |
| OWN-UC-007 | Filter list, tap project card | GET /v1/owner/projects |
| OWN-UC-008 | Type search query, filter category, toggle bookmark | GET /v1/public/contractors |
| OWN-UC-009 | Inspect CIDA grade, zoom portfolio photo, read client reviews | GET /v1/public/contractors/{organisationId} |
| OWN-UC-010 | Tap Request Direct Quotation | GET /v1/public/contractors/{organisationId} |
| OWN-UC-011 | Pick saved Draft project, expand inline editor, edit scope/budget/docs & save | GET /v1/owner/projects |
| OWN-UC-012 | Complete brief & docs, toggle budget disclosure, tap Request Quotation | POST /v1/owner/projects/{projectId}/tenders |
| OWN-UC-013 | Fill title/district/scope, attach cover & PDF/DWG files, tap Save or Continue | POST /v1/owner/projects |
| OWN-UC-014 | Enter budget, pick duration, toggle disclosure, tap Review Draft Readiness | PATCH /v1/owner/projects/{projectId} |
| OWN-UC-015 | Inspect checklist completeness & proceed to Tender Composer | POST /v1/owner/projects/{projectId}/mark-tender-ready |
| OWN-UC-016 | Pick 2 or 3 contractors, tick shared docs, tap Send | POST /v1/owner/projects/{projectId}/tenders |
| OWN-UC-017 | Track Pending → Accepted → Quote Submitted; tap Issue Scope Addendum | GET /v1/owner/projects/{projectId}/tenders |
| OWN-UC-018 | Cancel pending direct request or individual contractor invitation | POST /v1/owner/projects/{projectId}/tenders/cancel |
| OWN-UC-019 | Toggle Card vs Comparison Table; inspect unpriced flags & doc counts | GET /v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison |
| OWN-UC-020 | Preview contractor quote PDFs/docs; type & send clarification query | GET /v1/owner/quotations/{quotationId} |
| OWN-UC-021 | Accept winning quote (→ Agreement) OR confirm Rejection | POST /v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award |
| OWN-UC-022 | Step through Scope, preview/download agreement PDF, inspect clauses | GET /v1/agreements/{agreementId} |
| OWN-UC-023 | Confirm Agreement digitally; once Contractor confirms, tap Open Active Project Workspace | POST /v1/owner/agreements/{agreementId}/sign |
| OWN-UC-024 | Open workspace; inspect Overview progress (Reported vs Accepted) & jump tabs | GET /v1/owner/projects/{projectId} |
| OWN-UC-025 | Inspect stage progress bars, open a Milestone (OWN-SCR-020), or open Chat | GET /v1/projects/{projectId}/milestones |
| OWN-UC-026 | Inspect task description & zoom site verification photos | GET /v1/projects/{projectId}/milestones/{milestoneId}/tasks |
| OWN-UC-027 | Accept completed task OR Flag issue with defect note / chat message | POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect |
| OWN-UC-028 | Once ALL milestone tasks are accepted, tap Accept Milestone Quality (or Reject w/ reason) | POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/accept |
| OWN-UC-029 | Filter docs (Drawings, Lab Reports, etc.), open doc, zoom preview sheets | GET /v1/projects/{projectId}/documents |
| OWN-UC-030 | Tap Acknowledge Revision; type & submit technical sheet comment | POST /v1/owner/projects/{projectId}/documents/{documentId}/acknowledge |
| OWN-UC-031 | Review Approved Contract vs Paid vs Pending; tap Claim (OWN-SCR-024) | GET /v1/owner/projects/{projectId}/finance/summary |
| OWN-UC-032 | Inspect claim proof docs; Approve submitted claim or Reject w/ mandatory reason | GET /v1/owner/projects/{projectId}/claims/{claimId} |
| OWN-UC-033 | Enter Transfer Ref #, Paid Amount, Date & attach bank slip; submit | POST /v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance |
| OWN-UC-034 | View Contractor bank credit verification & issued receipt reference | GET /v1/owner/projects/{projectId}/payment-events |
| OWN-UC-035 | Compare 2–4 curated finishes (Brand, LKR, photo), confirm choice OR reject w/ reason | GET /v1/projects/{projectId}/decisions |
| OWN-UC-036 | Approve/reject Standard Material Spec; if Advance required, record bank ref & receipt | POST /v1/owner/projects/{projectId}/decisions/{decisionId}/select-option |
| OWN-UC-037 | Submit Owner variation request (Title *, Description *) or withdraw open request | POST /v1/owner/projects/{projectId}/variations |
| OWN-UC-038 | Post clarification note; Approve or Reject contractor-assessed variation | POST /v1/owner/projects/{projectId}/variations/{variationId}/approve |
| OWN-UC-039 | Send Owner message to Contractor (when Contract Confirmed) | GET /v1/projects/{projectId}/chat/threads |
| OWN-UC-040 | Inspect closeout checklist & docs; Acknowledge Handover OR Return w/ reason | GET /v1/projects/{projectId}/handover |
| OWN-UC-041 | Select 1–5 stars, write review, tap Submit Review | POST /v1/owner/projects/{projectId}/review |
| OWN-UC-042 | Tap notification (targetRoute); Edit Name/Phone/Email/Address (F16) or Photo; Sign Out | GET /v1/notifications |
| OWN-UC-043 | Tap AI Draft Scope, speak/type project requirements, apply generated draft | POST /v1/owner/ai/scope-draft |
| OWN-UC-044 | Enter square footage / district / LKR budget and inspect AI benchmark | POST /v1/owner/ai/budget-sanity |
| OWN-UC-045 | Toggle AI Matchmaker mode above Contractor Directory list | POST /v1/owner/ai/match-contractors |
| OWN-UC-046 | Compare bid variance, review risk alerts, tap suggested clarification chip, expand plain-language clauses | POST /v1/owner/projects/{projectId}/ai/compare-quotations |
| OWN-UC-047 | Filter thread read language (Original/EN/தமிழ்/සිංහල); dictate voice note or polish draft to EN before sending | POST /v1/projects/{projectId}/chat/threads/{threadId}/ai/translate |
| OWN-UC-048 | Open Progress tab pill or expand AI Visual Milestone Card inside Milestone Detail | POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck |

### 12.1 Registered operation groups with Owner enforcement

| Feature domain | Existing v2.4 method/path examples (exact) | Extra server rule |
| --- | --- | --- |
| Google OIDC | `POST /v1/auth/google/attempts`; `POST /v1/auth/google/exchange`; `POST /v1/auth/google/onboarding/complete` | Token verification, nonce/subject linking, Owner-only account category. |
| Project drafts | `POST /v1/owner/projects`; `PATCH /v1/owner/projects/{projectId}` | Expected version, project Owner ID, attachment ACL. |
| Private tender | `POST /v1/owner/projects/{projectId}/tenders`; `POST /v1/owner/tenders/{tenderId}/addenda` | Direct exactly 1; competitive 2-3 and immutable shared documents. |
| Quotes | `GET /v1/owner/quotations/{quotationId}`; `GET /v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison` | Quotation read-only; no cross-owner/cross-bid leaks. |
| Agreement | `GET /v1/agreements/{agreementId}`; `POST /v1/owner/agreements/{agreementId}/sign` | Owner confirmation only; separate Contractor exact-version sign. |
| Progress/quality | `GET /v1/projects/{projectId}/milestones/{milestoneId}/tasks`; `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/accept` | Published only, task acceptance not automatically milestone quality sign-off. |
| Defect | `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | Task-linked issue; return to PM for rectification. |
| Finance | `GET /v1/owner/projects/{projectId}/finance/summary`; `POST /v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | Sent != received != verified; partial events tracked. |
| Handover | `GET /v1/projects/{projectId}/handover`; `POST /v1/owner/projects/{projectId}/handover/{handoverId}/respond` | Exact package revision; explicit Owner decision. |
| AI | `POST /v1/owner/ai/match-contractors`; `POST /v1/owner/ai/scope-draft`; `POST /v1/owner/ai/budget-sanity` | Authorised content and human-reviewed output only. |

## 13. Project creation, direct tender, comparison and agreements


![Figure 4. Owner project sourcing and exact-version agreement state transitions](Diagrams/03_tender_agreement.png){width=2.45in}

### 13.1 Project draft and tender-ready transition

Owner starts from Home/My Projects/Direct Intake; valid draft contains project type/district, scope, budget or explicit disclosure settings, duration and authorised media. `OWN-SCR-010` and `OWN-SCR-011` form a two-step intake; `OWN-SCR-012` readiness reports missing scope, budget, duration or required documents. Draft Save does NOT issue a tender; `mark-tender-ready` does not activate construction. Private contractor direct intake from `OWN-SCR-008` can reuse an existing draft and must bind to the correct authenticated Owner after guest login.

### 13.2 Tender and quote invariants

- Direct Request sends invitation to **one** specific verified eligible contractor.
- Competitive private tender sends to **2–3** approved firms. One owner request cannot leak a competitor's quote or private bid to another invited firm.
- Document sharing is per selected attachment/version; addenda are revisioned. Withdraw/cancel has accurate state and audit, no phantom sent invitation on offline double tap.
- `Accepted Invitation` means intent to participate, not quotation submission, award or contract activation.
- Submitted quotes and BOQ versions are immutable; no Owner editing of Contractor rates, exclusions or unpriced lines. A `null` price is not zero LKR. Owner clarification uses a formal scoped thread.
- Owner picks winning quote, both parties review the **exact agreement version**. `ACTIVE` requires independently recorded Owner and PM confirmations. Chat click, view or selection cannot substitute for agreement sign.

### 13.3 Failure/alternate states

Handle expired/canceled invitation, not-yet-submitted quote, quote revision change, stale selection/award, forgotten shared attachment, stale agreement, Contractor rejected/suspended, upload interruption and already-active project. Recovery logic reloads exact server state before displaying eligibility.

## 14. Construction progress, inspection, published drawings and handover


![Figure 5. PM-published progress, task flag/rectify and Owner quality signoff](Diagrams/05_progress_inspection.png){width=4.09in}

### 14.1 Three distinct measures

**Contractor-reported physical completion** is not the same as **Owner-accepted quality completion**. The Owner `OWN-SCR-018` overview displays both. The `OWN-SCR-019` Progress tab displays milestones, stage dates, percent, published photos and advisory visual check. Financial payment completion is a **third independent metric**, derived only from reconciled external payment records. Do not set any gauge by optimistic client increments.

### 14.2 Work verification

Supervisor attaches task evidence and submits; Contractor PM reviews and publishes allowed evidence. Only *that snapshot* becomes Owner-visible. On `OWN-SCR-020`, Owner zooms photos, accepts each published task or flags a task-linked issue with reason. The PM fixes and republishes corrected evidence; the Owner reinspects. `Accept Milestone Quality` remains blocked until every relevant task is completed, PM-published, and Owner accepted. Milestone rejection, Owner task acceptance and Contractor reported completion are independent events. AI visual check of four cues is advisory only.

### 14.3 Document revision control

Owner list shows published drawings/lab reports/contracts only. Private storage grant is short-lived; Owner acknowledges **exact document revision** on `OWN-SCR-022`. An upload by PM, an internal draft, a superseded revision, a notification or a link held by another user never grants Owner read permission automatically. Drawing comments are attributable and scoped.

### 14.4 Digital handover

`OWN-SCR-031` shows versioned handover, as-builts and warranties. Owner acknowledges package or returns for rectification with reason; review/rating is separate and constrained to eligible completed work. Handover acknowledgment does not certify structural/legal/statutory completion without approved legal policy.

## 15. External finance, LKR precision, advances and variations


![Figure 6. External bank event vs Owner claim approval and Contractor receipt](Diagrams/06_external_finance.png){width=2.41in}

### 15.1 No BuildZync payment processor

Contractor PM drafts and submits claims; Owner reviews items including Planned/Variation/Unforeseen, approves/rejects with required reason; payment occurs **outside** the platform. Owner logs `Payment Sent` reference, date, amount and bank proof. PM alone verifies actual bank credit and reconciles full or partial receipts. An Owner upload or `Payment Sent` cannot mark paid automatically. Owner material advance is another external event with the same unit/authorization controls. `Finance %` cannot be inferred from physical/milestone progress.

### 15.2 Canonical Money value object (target design)

- DB v3.2 proposes **LKR minor-units** with `BIGINT` and a shared API decimal-safe string representation. Dart domain Money uses integer `BigInt` minor units; Angular uses precision-safe strings and C# uses integer/decimal-safe domain value objects.
- Never calculate contract totals from IEEE754 `double`. Provide explicit currency `LKR`; treat `null` (unpriced) and `0` differently.
- Example JSON structure *illustrative pending typed DTO sign-off*: `{"currency":"LKR","minorUnits":"1250000000"}` means LKR 12,500,000.00. Actual **field names, taxes, rounding, partial allocation and backfill** must follow the final typed API contract, not this illustrative fragment.
- Version match and idempotency prevent two transfers or variation applications. All approval-relevant amounts remain server-computed, including approved variation delta and finish-option allowance impact.
- A selected finish upgrade is not an automatic extra invoice: use approved variation/allowance rules once and audit exactly which contract revision was adjusted.

## 16. File, multimedia, location and offline rules

**File upload lifecycle:** (1) Owner selects file locally and sees type/size/consent prompt; (2) mobile requests short-lived file upload intent (`POST /v1/files/upload-sessions`); (3) uploads validated bytes directly to approved private object store, including progress/cancel; (4) finishes via `POST /v1/files/{assetId}/complete`; (5) associates immutable asset ID with project/draft/claim via scoped business command; (6) server scans content/creates revisions/grants; (7) only authorised `GET /v1/files/{assetId}/access` produces limited-access download. Do not log signed grant URLs or cache a grant beyond expiry.

**Media policy:** compressed but evidence-preserving photo derivatives, original hash/metadata, consent-aware optional GPS, device camera/gallery permissions, audio handling for AI, PDF preview, DWG viewer/back-end conversion as approved. Never assume all DWG files render natively on all devices. Respect media MIME/size limits **as signed off per endpoint** (source prototype limits do not constitute global policy).

**Offline:** full offline-first sync is not approved. Allow safe draft UI and connection feedback; optional encrypted local unsent Owner brief requires retention sign-off. No claim approved/payment sent/variation decision/task acceptance may show `success` offline. Unknown outcome after connectivity returns -> query the server before another command.

## 17. Owner AI: required eight UI capabilities and platform-wide boundary

All AI UI controls retained in Owner handover are required **real backend integrations**. The total platform has **14 AI capabilities**; the Owner client directly presents eight distinct capability families. The 3 additional silent scope-creep, cost overrun and schedule slippage features are shared platform scope but **not** new Owner screens without finalized UI. Contractor private Vault/RAG and Supervisor Voice Log belong to the Contractor/Supervisor app, not Owner direct data access.


![Figure 7. Owner AI request, authorized context, validation and human review](Diagrams/07_owner_ai.png){width=4.77in}

| Owner AI function / screen | v2.4 registered API | Required human boundary |
| --- | --- | --- |
| AI Contractor Matchmaker / OWN-SCR-006 | POST /v1/owner/ai/match-contractors | Owner chooses; relevance advisory and public contractor list only |
| AI Scope Writer + voice / OWN-SCR-008,010 | POST /v1/owner/ai/scope-draft | Owner edits and saves; voice consent + no autonomous tender |
| AI Budget Sanity / OWN-SCR-008,011 | POST /v1/owner/ai/budget-sanity | Uncertain ranges LKR; Owner chooses budget |
| AI Quotation Comparator / OWN-SCR-015 | POST /v1/owner/projects/{projectId}/ai/compare-quotations | Only invited/scope-authorised bids; price truth from DB |
| AI BOQ Risks / OWN-SCR-016 | POST /v1/owner/quotations/{quotationId}/ai/boq-risks | Read-only quote analysis; cannot mutate quotation |
| AI Agreement Explainer / OWN-SCR-017 | POST /v1/owner/agreements/{agreementId}/ai/explain | No legal certification/signature; exact revision |
| AI Chat Translation & Formalization / OWN-SCR-030 | POST /v1/projects/{projectId}/chat/threads/{threadId}/ai/translate | Draft preview only; manual Send |
| AI Visual Milestone Precheck / OWN-SCR-019,020 | POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck | Published images; 4-check advisory; no auto acceptance |

**AI request safety:** backend validates user/project/quote, permitted revisions, rate limits, data minimization and provider configuration. RAG retrieval MUST scope tenant and resource permissions prior to vector similarity filtering; Owner cannot query Contractor private company Vault or raw cost structures. Any model output is checked against typed schema; show advisory label + explanation and allow human edits. Track AI job/provenance and feedback in DB v3.2 AI tables with approved PII retention. AI cannot sign agreements, approve variations or claims, certify structure/quality, send chat automatically or transfer funds.

**AI failure UX:** Loading, provider timeout, quota exhausted, no relevant sources, partial transcription, unsupported language and malformed JSON fall back to safe form/manual flow; no fabricated AI recommendation as if verified. Model/provider/embedding dimensions and AI cost budgets require open decision approval.

## 18. Project chat, notifications, profile and trilingual UX

- Owner–PM project messages unlock only after agreement confirmation per `OWN-SCR-030`; pre-award tender clarification remains in its own controlled channel. File attachment policies must honor permission and project scope.
- Chat translation EN/TA/SI is a draft overlay; `Send` always requires explicit Owner gesture. Preserve original message; do not edit immutable original text when translating.
- In-app notifications and mobile push are derived from backend event/outbox. Store per-user read status; deep links reauthenticate and authorize on open; purge notification tokens on logout/switch.
- Account/profile, camera avatar, support contact and locale switching from `OWN-SCR-033` must not reintroduce an Admin ticket queue. Localize accessible forms/error states and currency/date formats. Avoid layout overflow for long Tamil/Sinhala and keyboard-open chat.

## 19. Security, threat model and server-enforced policies

| Threat | Required mitigation | Negative acceptance |
| --- | --- | --- |
| Client route bypass | Validate JWT + Owner project membership on every endpoint | Deep-linked outsider sees no project data. |
| Cross-project / tenant inference | Tenant-specific query/projection; obscure existence as appropriate | Different Owner's task/document/finance 403/404. |
| Google forged identity | Server-side OIDC signature, `iss`, `aud`, `sub`, expiry, nonce/PKCE and collision-safe account binding | Tampered ID token or email-only link denied. |
| Session refresh race | Dedicated refresh transport, single flight, generation/cancel on logout, rotation | Old response cannot revive session. |
| Duplicate approval/payment | Idempotency-Key + expectedVersion + server transaction | Duplicate POST does not pay/approve twice. |
| Private file URL leak | Short-lived signed grants bound to authorisation; scan/hash; bucket private | Expired/superseded URL cannot read. |
| AI prompt injection / RAG leak | Authorization before retrieval; untrusted documents as context, not system instructions; result validation | Private Contractor Vault never retrieved by Owner. |
| Debug / analytics leakage | Redacted logs; no access token, NIC, bank slip, signed URLs or raw project messages | Crash log scrub scan passes. |
| Unauthorized official consent | Explicit version-bound human approvals only | AI/chat/push cannot approve an agreement. |
| Removed module resurrection | Route/feature assertions; v2.2 precedence | No standalone `/snags` or supplier/worker account route. |

Use HTTPS, app attestation where feasible, minimum data retention, OS secure storage for session secrets, rate limits, audit correlation IDs and safe visible validation messages. Device compromise, rooted phone, screenshots, push preview privacy and optional local biometrics require a documented policy; do not promise that Flutter client is a secure enclave.

## 20. Performance, accessibility, quality and observability

- Responsive list queries: server pagination/sorting/filtering, local stale request cancellation, bounded photo previews, virtualization where needed; no unbounded PDF preload.
- Accessibility: Material 3 semantics, at least approved tap target sizes, screen-reader labels, text scaling, keyboard focus/traversal, color-independent status, gestures plus alternatives, motion sensitivity.
- Safe areas: top notch, bottom system gesture bar, Android edge-to-edge, iOS dynamic island, long text and keyboard sheets, image zoom overlay (`ModernPhotoViewerModal`) and document viewers.
- Error taxonomy: `Unauthenticated`, `Forbidden`, `NotFoundOrNotVisible`, `ValidationFailure`, `RecordConflict`, `RateLimited`, `NetworkTimeout`, `ProviderUnavailable`, `UnknownOutcome`; map stable v2.4 error codes, field errors and correlation ID to UI without leaking sensitive context.
- Telemetry: record technical failure and performance timing with redaction; feature-specific metrics (Google failure, tender send success, upload failure, publication refresh, AI validation fail); no fake success. Numeric SLO/device coverage thresholds are `OPEN`, not invented.
- Cross-platform quality: Android/iOS auth callback deep link, secure storage, crash/resume, camera/storage permission, network interruption, time zone Asia/Colombo and locale EN/TA/SI.

## 21. Testing, CI/CD and implementation Definition of Done

### 21.1 Test pyramid

1. Domain unit: Money parse/format/add/subtract, status and exact-version/tenant invariants; boundary tests independent of Flutter.
2. Riverpod/provider: async load, multi-project stale result, autoDispose/revocation, auth refresh race and idempotent no-repeat.
3. UI widget/golden: all 33 canonical screens; loading/empty/error/conflict, text scale, SafeArea, three languages, photo/modal keyboard layouts.
4. Client API-contract: fixture parse and generated schemas from typed OpenAPI; wrong/unknown enums and missing required fields fail safely. **Only 10 system-wide key operations currently typed**; DTO completion is a hard contract gate.
5. Integration: real Google sandbox credential and negative cases, tender/quote/contract, published task issue, external receipt, notification auth, Owner AI provider/mock contract.
6. Security/E2E: cross-tenant, revoked links, oversharing, replay, uploaded private file grant, account/identity link collision and no unauthorized public cache.
7. Device: Android and iOS cold start/process death, backgrounding, permission grant/deny, push, camera, audio, long language strings and accessibility.

### 21.2 Build and release gate

`flutter format --set-exit-if-changed .`; `flutter analyze`; tests for domain/provider/widget and architecture import rules; generated API fixture validation; Android/iOS signed flavor builds; E2E staging against ASP.NET Core; dependency/license/vulnerability scan; secret scan and privacy notice review. Repo does not become production-ready from having a PDF. Keep Developer/Staging/Production API base URLs isolated and credentials in secured CI secrets. Every app release records DB/API compatibility and release notes.

### 21.3 Acceptance/test register

The accompanying `Registers/Owner_Flutter_Acceptance_and_Security_Tests.csv` contains **56** detailed negative/positive test specifications. They are **specified, NOT EXECUTED**. The source Owner URS has 24 minimum acceptance tests; the new engineering QA extends them without dropping their scope.

## 22. Recommended build sequence, issues and sign-off

### 22.1 Vertical-slice delivery order

1. Establish Flutter package, Clean Architecture boundaries, localization/theme, Riverpod test harness, routers and environment config.
2. Build authentication **including real Google OIDC**, email/OTP/recovery, session refresh, secure storage and `/me`.
3. Guest directory and Owner contractor profile + bookmark; complete profile/private projection tests.
4. Project draft/attachments, direct intake, competitive tender, addenda, quotation and agreement dual confirmation.
5. Active workspace overview, progress/inspection, task defects, published documents and handover.
6. Claim/finance/advance/variation/finish decisions with exact Money domain + bank event reconciliation.
7. Chat, notifications, profile and trilingual translation.
8. Eight Owner AI features, with backend provider/DTO/human review and failure UX; conditional cross-app AI extensions as approved.
9. Regression all 33 screens / 48 use cases, cross-tenant/security test, physical Android/iOS E2E and production release checks.

**Implementation can be incremental without inventing separate business-scope phases.** All approved current UI functions remain required for the agreed finished BuildZync product; pending secure acceptance journeys remain feature-gated until explicit sign-off.

### 22.2 Gap and decision table

The 24 items below are not failures of completed code (code has not been built). They are specific missing contract, security, workflow and operational decisions to close **before releasing dependent behavior**.

| ID / priority | Open issue | Required closure |
| --- | --- | --- |
| OWN-GAP-01 / P0 | Provisional API DTOs across 271 operations | Complete owner-specific request/response JSON Schema, enums, validation, nullable/optional, error contracts; only 10 system-wide typed |
| OWN-GAP-02 / P0 | Google OAuth production and account-link UI | Implement real Android/iOS OAuth/OIDC via platform SDK or browser; exchange to .NET; secure linking, nonce/PKCE, collision/cancelled provider UX |
| OWN-GAP-03 / P0 | OTP send/verify exact endpoint contract | Complete register/OTP/resend/cooldown/expiry/error sequence and stable request/response DTOs; do not assume owner register endpoint itself verifies OTP |
| OWN-GAP-04 / P0 | LKR minor-unit money wire mapping | Freeze cents representation, string encoding and ALL DTO fields/rounding/taxes/unpriced items; v3.2 target vs other older clients |
| OWN-GAP-05 / P0 | Owner-published projection and secured asset grants | Permission-filter project tasks/reports/documents/photos on server; signed grant expiry; no unpublished Supervisor evidence |
| OWN-GAP-06 / P0 | Exact agreement signature evidence / activation policy | Define e-sign evidence, quote version and dual-confirmation semantics; selection must not activate |
| OWN-GAP-07 / P0 | Task + milestone quality and progress calculus | Server-derived contractor reported, Owner accepted and finance gauges; task flag/version and all-tasks-accepted milestone gate |
| OWN-GAP-08 / P0 | Claim, payment event, advance and partial reconciliation | Record sent vs received vs verified, same bank transfer evidence; reject double settlement and stale claim versions |
| OWN-GAP-09 / P0 | Variation once-only baseline adjustment | Exact-version approval, stale conflict and idempotency; clarify optional finish delta and schedule impact |
| OWN-GAP-10 / P1 | Private-project Owner inbound link route | API has feature-gated invite/claim routes but no approved owner accept/decline screen or token-binding UX; block activation until designed |
| OWN-GAP-11 / P1 | AI provider, output schema, consent and provenance | Define each Owner AI DTO, feature version, response schema, review/edit, failure, budget ceilings and data reuse restrictions |
| OWN-GAP-12 / P1 | Mobile document viewer for CAD/PDF/image | Approve secure preview/download pipeline, object quota, DWG handling, malware scan, image/GPS consent |
| OWN-GAP-13 / P1 | Secure mobile session policy | Approve access/refresh TTL, rotation, logout-all, deep-link continuation, disabled account UX and device revocation |
| OWN-GAP-14 / P1 | Notifications and reconnect consistency | FCM/APNs architecture, SSE foreground policy, notification mapping, process-death/deep-link and revoked-project access |
| OWN-GAP-15 / P1 | Guest auth continuation for Direct Intake | Freeze pre-login intended route, server draft creation order, draft recovery after auth, no cross-account draft leak |
| OWN-GAP-16 / P1 | Tender validity, expiry, addenda and versioning | Specify 1-vs-2-3 invite constraints in API, scope addendum snapshot, cancel rules, quote expiry/revisions |
| OWN-GAP-17 / P1 | Contractor review eligibility | Review only signed-off job with rightful Owner; moderate spam/report flow without reintroducing Admin ticket module |
| OWN-GAP-18 / P1 | Accessibility and localization review | EN/TA/SI string extraction/RTL none; text scale, small devices, keyboard insets and safe area; locale-specific LKR |
| OWN-GAP-19 / P1 | Offline/draft persistence security | Approve whether encrypted unsent drafts are stored; reject offline formal submissions; clear on logout/tenant switch |
| OWN-GAP-20 / P1 | App-store, CI/CD, crash and analytics privacy | Choose build flavors, signing, privacy manifests, service secrets, redaction and crash tooling |
| OWN-GAP-21 / P1 | Handover legal and version acceptance | Define required evidence/deficiency reason, Owner review status vs statutory certificate, contract closeout |
| OWN-GAP-22 / P1 | Vendor/hosting retention & service level targets | Hosting region, backup RPO/RTO, evidence retention, legal deletion/export and practical media caps |
| OWN-GAP-23 / P1 | Chat pre-agreement restrictions and attachment scopes | Specify allowed pre-confirmation clarifications vs project messages, channels, message translations not automatic decisions |
| OWN-GAP-24 / P1 | UI screen-to-API coverage discrepancies | Certain v2.4 registered operations lack granular list queries, OTP/document/rejection DTOs; resolve with contract deltas not fabricated routes |

### 22.3 Source version change note

The Owner URS v2.2 was drafted before API v2.4 and Database v3.2 were published, so its own historical dependency note still mentions API v2.3/DB v3.1. **This new architecture intentionally uses the later v2.4/v3.2 contract baseline**, without changing its agreed business behavior. The handover's `Provider/ChangeNotifier` is an observed UI prototype design; adopting Riverpod is a **target refactoring decision** from the historical code-free architecture, not an observed fact about current build code.

### 22.4 Sign-off roles

- Product Owner / Business Analyst: owner journeys, tender constraints, missing private-project Owner link, acceptance and legal disclosure.
- Flutter Lead: Riverpod/GoRouter version set, plugin/device compatibility, package boundaries, design reuse and tests.
- Backend / API Lead: request/response DTO schema coverage, auth provider integration, role projections, status/idempotency.
- Database / Finance Lead: Money minor-unit field mapping, taxes/rounding, receipt reconciliation and migration authorizations.
- AI / Privacy Lead: model/provider, dataset consent, tenant isolation, content/retention, advisory result UX.
- QA / Security / DevOps: build reproducibility, E2E environment, release SLOs, threat cases, Android/iOS delivery.

---

## Appendix A. Source and artifact register

| Referenced artifact | Applied version | Purpose |
| --- | --- | --- |
| Master BRD Final Corrected | v2.2 | Required product scope and Google confirmation. |
| Owner URS Final Corrected | v2.2 | 168 historical UR entries, 33 screens, 48 use cases, 24 source QA cases. |
| Owner UI/UX Architecture Handover CORRECTED | v2.1 | Approved current screen actions/navigation/visual detail. |
| Flutter Project Owner Code-Free Architecture | V1.4.0 historical | Technical options for Riverpod/GoRouter/Dio, not old screen/standalone snag scope. |
| Shared API Contract | v2.4 | 271 registered operations; 10 typed key schemas; API gap controls. |
| PostgreSQL Database/ER | v3.2 | 98 proposed tables; LKR minor-unit target, Google identity, AI tables. |
| Shared ASP.NET Core Backend Architecture | v1.0 | Server-owned behavior, auth, AI/RAG, privacy and migration ownership. |
| Corrected Cross-App Contracts + Master Workflows | v2.1 nonconflicting | PM publication, dual agreement, field attestation, financial ownership. |

## Appendix B. Required engineering registers in the ZIP

- `Owner_33_Screen_Inventory.csv` — exact `OWN-SCR-001..033` and source route titles.
- `Owner_48_UC_to_API_v2.4_Traceability.csv` — exact `OWN-UC-001..048` source actions, acceptance, candidate API operations and gaps.
- `Owner_API_v2.4_Candidate_Accessible_Operations.csv` — all public, Owner, shared/public/scope candidates, not a guaranteed accessible endpoint list (server policy applies).
- `Owner_AI_to_UI_API_Matrix.csv` — 8 Owner AI capability families with exact registered API paths.
- `Owner_API_and_Policy_Gap_Register.csv` — 24 tracked gap decisions, priorities, owners.
- `Owner_Flutter_Architecture_Decision_Register.csv` — 20 ADR records.
- `Owner_Flutter_Acceptance_and_Security_Tests.csv` — 56 test specifications, 0 executed.
- `Validation_Report.json`, `SHA256SUMS.txt`; seven diagrams in editable `.dot`, `.svg`, `.png`.

## Appendix C. Validation and non-certification statement

This handover is a **complete design/reference artifact** aligned to the supplied current documents; it is NOT proof of working code or production readiness. No Flutter/Dart source was compiled, no device test run, no Google/AI provider integration executed, no EF migration performed, and no API contract integration completed. API route count is a registration number, not DTO maturity. Always record unresolved decisions and implementation tests before claiming delivery.
