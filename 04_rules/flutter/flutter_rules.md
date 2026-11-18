# BuildZync — Owner Flutter Architecture & Coding Rules

**Rule ID:** `BZ-RULE-FLUTTER-001` · **Version:** 1.0  
**Code repository:** `buildzync-mobile-flutter` · **Owners:** Dev5 (bootstrap/Auth/Pre-active), Dev6 (Active Project).

## 1. Single Owner app and responsibility boundary

- One Flutter Android/iOS application for **Project Owner**. Do not embed Contractor, Supervisor or Platform Admin web consoles in Flutter. Worker/Supplier accounts and standalone Snag pages are outside current scope.
- **Dev5**: create/maintain Flutter bootstrap, dependency versions, app/router shell, Material 3 ThemeData/design tokens, shared networking/session interfaces, project draft, private tender, quote comparison, agreement, Google Sign-in/Sign-up.
- **Dev6**: Active Project Owner workspace — progress, task/milestone inspection, published documents, decisions/variations, claims/external payment evidence, chat/notifications and handover. Dev6 consumes Dev5's foundational providers/router; requests root modifications through Dev5 review.
- Use current Owner v2.2 URS and v1.0 Flutter architecture **33 screen / 48 use-case** mapping; older `C01–C35` and `/snags` conventions are superseded where conflicting.

## 2. Preferred technology and layering

- Pin verified Flutter/Dart SDKs plus **Riverpod** for app state, **GoRouter** for route/deep-link composition, **Dio** for HTTP, and secure OS-backed storage for session secrets. Architecture references contain proposed version baselines; use only tested compatible pinned versions.
- Feature-first Clean Architecture separation: `presentation/` widgets/notifiers, `application/` use cases/ports as needed, `domain/` immutable models/rules, `data/` DTOs/mappers/repository adapters. Domain cannot depend on Flutter UI or Dio.
- Provider ownership: a feature owns its own immutable state and refresh logic. Avoid simultaneous ChangeNotifier/Provider and Riverpod sources controlling the same data. UI should display `loading`, `empty`, `error`, `permissionDenied`, `staleVersion` and `ready` explicitly.
- GoRouter root entry and protected route registration are Dev5-owned shared files. Dev6 exports feature routes/builders and uses typed navigation inputs; do not hardcode unauthorized `ACTIVE` state into navigation.
- **Styling:** Flutter Material 3 + `ThemeData` and centralized BuildZync brand/color/spacing/typography tokens. SCSS/CSS are **not** Flutter styling mechanisms. Preserve approved mobile design, accessibility, responsive layouts and EN/TA/SI content requirements.

## 3. Authentication and data authority

- Real **Google OIDC Sign-in and Sign-up** is mandatory in Owner UI. Validate provider response in Dev1 backend and issue backend sessions; a local Google account success screen is **not** a BuildZync login.
- Mobile secure storage only for approved secret/session material; **never** keep password, JWT or bank proof in plaintext preferences. Define refresh/revocation/logout; clear protected caches on account/org switch and expired sessions.
- Owner's project list/record belongs to backend. Owner cannot inject a `projectId` to obtain another Owner's data. Restrict project/role views at API and local cache keys; deep-link handler must re-check real auth and membership.
- Owner sees **PM-published** task, report and document revisions; should never infer hidden raw Supervisor drafts. Separate `reportedProgress`, `publishedProgress`, `ownerTaskAcceptance` and `milestoneQualityAcceptance` in models and UI.
- A selected bid is not ACTIVE. Owner and Contractor confirm **same agreement version**, and backend activates after both approvals.
- Finance in app is **recording of external payments**, never transfer execution; Owner bank proof is not PM-confirmed receipt. Keep proposed minor-unit LKR representations safe and exact, subject to remaining finance policy sign-off.
- Owner task-linked issue: Flag Issue → corrective action → PM republish → Owner reinspect. No standalone Snag List. Owner approval of variation must bind exact source/version; AI drafts are advisory.

## 4. Dev6 starts before Auth completion, but with safety constraints

**Allowed after Dev5 initial foundation merge:** progress/dashboard widgets, task inspection UI, document revision cards, claims/variation forms, handover screens, fake repository providers, widget tests using **synthetic** `ACTIVE` project, local loading/error states.

**Not allowed until real security/contract integration:** mark Active features accepted, assert Owner has access to any arbitrary project, publish report, accept variation as real state, call untyped invented endpoints or ship fake login toggle. Replace fake adapters with real validated `Dio` repositories as each feature DTO is frozen and Dev1/Dev2 endpoints are available.

## 5. Networking and contract rules

- Consume registered API v2.4 **per frozen DTO revision**. Exactly 10 full typed OpenAPI key flows exist system-wide in the reference; do not generate complete clients from provisional endpoints without typing and approval.
- Local draft UI and server canonical records are separate. Handle 401/relogin, 403/no permission, stale version/conflict, offline network error, attachment upload retry (without false publication) and validation errors.
- Never embed database credentials, AI provider keys, confidential Company Vault prompts or private permanent file URLs in Dart bundles. Backend mediates AI, file grants and durable state.
- Apply backend-issued role-projected DTOs; unknown JSON/status fields must fail safely, not silently be interpreted as `approved`/`paid`.

## 6. Mandatory tests

| Dev | Isolated test | Cross-app gate |
|---|---|---|
| Dev5 | Riverpod auth/provider unit tests; Google/OTP UI loading/retry; route guards; tender/quote comparison widget tests | real Google session, Draft→Tender→Agreement→ACTIVE with Dev1/Dev3 |
| Dev6 | Active project provider errors/empty states; milestone/task accepted-vs-reported view; document/version widget tests; finance form validation; handover UI tests | real backend projection (Dev2), PM publication (Dev4), Owner decisions and cross-role security |
| Both | accessibility/semantics, localization EN/TA/SI, project-switch cache isolation, attachment error/retry, navigation restoration | signed-in deep-link reauthorization, logout/revocation, privacy regression |

No `ACCEPTED` claim until real UI→API→DB under authenticated Owner role, negative project access tests and business state validation. Record actual test commands + outcomes and changed API contract versions per PR.

## 7. Shared-file coordination

Dev5 owns `pubspec.yaml`/lockfile changes, root `GoRouter` definitions, application theme, DI composition and auth/session providers. Dev6 contributes feature folders and proposes shared changes via a small reviewable request. No duplicate Owner auth implementations, project entity models or conflicting route IDs. Pull latest feature branch baseline before adding Active modules; run focused widget tests, then app-wide regression on merged route changes.

**Related:** [`../global/global_rules.md`](../global/global_rules.md), [`../../03_contracts/authentication/authentication_contract.md`](../../03_contracts/authentication/authentication_contract.md), [`../../03_contracts/shared_statuses/status_transition_contract.md`](../../03_contracts/shared_statuses/status_transition_contract.md), [`../git_workflow/git_workflow_rules.md`](../git_workflow/git_workflow_rules.md).
