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

## 8. Global Typography and Text Readability Standards (`BZ-RULE-FLUTTER-TYPO-001`)

To ensure optimal readability across both standard Android mobile devices (360dp–430dp) and screen-mirrored viva/projector presentations, all Flutter screens (M1 to M8) must strictly adhere to the centralized `AppTypography` and `AppTokens` typography system:

1. **Font Family & Fallback:**
   - Primary: `Inter` (weights 400..800 configured in `pubspec.yaml`).
   - Fallbacks: `['Roboto', 'Noto Sans Tamil', 'Noto Sans Sinhala', 'sans-serif']` (automatic trilingual fallback for Sinhala and Tamil characters).

2. **Mandatory Semantic Typography Hierarchy:**
   | Role | Token (`AppTypography`) | Token (`AppTokens`) | Size (sp) | Typical Usage |
   |---|---|---|---|---|
   | Display Hero | `displayHero` | `fontSizeDisplay` | 32.0 sp | Splash tagline, hero presentation |
   | Main Heading | `mainScreenHeading` | `fontSizeMainHeading` | 25.0 sp | Screen titles (OWN-SCR-001..004) |
   | Section Heading | `sectionHeading` | `fontSizeSectionHeading` | 20.0 sp | AppBars, card section dividers |
   | Card Title | `cardTitle` | `fontSizeCardTitle` | 17.5 sp | Project cards, milestone headers |
   | Primary Body | `primaryBody` | `fontSizePrimaryBody` | 15.5 sp | Form inputs, prominent details |
   | Secondary Body | `secondaryBody` | `fontSizeSecondaryBody` | 14.5 sp | Explanatory text, subtitles |
   | Button Label | `buttonLabel` | `fontSizeButton` | 15.5 sp | Primary & secondary action buttons |
   | Input Text | `inputText` | `fontSizeInput` | 15.5 sp | TextFormField input contents |
   | Form Label | `formLabel` | `fontSizeFormLabel` | 14.5 sp | Input field labels, chip titles |
   | Navigation Label | `navigationLabel` | `fontSizeNavigation` | 13.5 sp | Tab bar text, step indicators |
   | Caption | `caption` | `fontSizeCaption` | 13.0 sp | Timestamps, metadata, legends |
   | Badge / Tag | `badge` | `fontSizeBadge` | 12.5 sp | Status pills, role chips |
   | Micro | `micro` | `fontSizeMicro` | 12.0 sp | Security notices, versioning, SSL |

3. **Rules for Future Milestone Implementation (M2–M8):**
   - **No Hardcoded `fontSize`:** Developers (Dev5 and Dev6) must NEVER hardcode raw arbitrary `fontSize: 10`, `11`, `13.5` in UI widgets. Always use `AppTypography.<style>` or `Theme.of(context).textTheme.<role>`.
   - **Android Text-Scaling Compatibility:** Never hardcode fixed text-scale factor limits that disable Android accessibility. Keep layouts responsive with `SingleChildScrollView` or `Wrap` where content height may expand.
   - **Touch Target & Button Padding:** Action buttons must maintain a minimum height of 48–50dp (via `BuildZyncButton` or `BzButton`) to ensure comfortable touch targets and prevent text clipping when displayed on small or high-density displays.
   - **Dev6 Workspace Alignment:** When implementing M4–M8 Active Project features, consume `AppTypography` and `AppTokens` for milestone headers, quality inspection sheets, document vault tables, and financial claims.

**Related:** [`../global/global_rules.md`](../global/global_rules.md), [`../../03_contracts/authentication/authentication_contract.md`](../../03_contracts/authentication/authentication_contract.md), [`../../03_contracts/shared_statuses/status_transition_contract.md`](../../03_contracts/shared_statuses/status_transition_contract.md), [`../git_workflow/git_workflow_rules.md`](../git_workflow/git_workflow_rules.md).
