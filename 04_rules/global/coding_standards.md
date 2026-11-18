# BuildZync — Coding Standards & Code Review Rules

**Document ID:** `BZ-STD-CODE-001`  
**Version:** `1.0`  
**Applies to:** Dev1–Dev7 and their AI coding agents  
**Scope:** `buildzync-backend-dotnet`, `buildzync-web-contractor`, `buildzync-web-admin`, `buildzync-mobile-flutter`  
**Suggested Second Brain path:** `04_rules/global/coding_standards.md`  
**Status:** Team coding policy; feature-specific contracts and unresolved product decisions remain authoritative.

> **Goal:** Make code written independently by seven developers consistent, reviewable, testable, secure and easy to integrate. These rules apply to both human-authored and AI-generated changes.

## 1. Mandatory starting rules

1. Read `SOURCE_OF_TRUTH.md`, `00_START_HERE.md`, the assigned `DevN_Agent.md`, applicable `04_rules/` documents, relevant `03_contracts/`, architecture, workflow and current application code **before editing**.
2. Use the **approved contract for the specific feature**. Never invent API fields, role permissions, database tables, state transitions or business decisions. An API registered in the design is not necessarily fully typed or implemented.
3. Change **only assigned feature areas**. Any shared root, migration, authentication or contract change needs its designated owner's review.
4. Make small, cohesive changes. Keep unrelated refactors, renames, dependency upgrades and formatting out of feature PRs.
5. Every feature must be testable in isolation; use typed fixtures/fakes for unfinished dependencies. **Mock-tested is not integrated or accepted.**
6. Never commit secrets, access tokens, private customer information, real financial evidence or production data.
7. Keep work evidence accurate: if a test, migration or build was not run, write `NOT_RUN` with the reason, never `PASS`.

## 2. Shared naming, structure and quality conventions

| Item | Standard |
|---|---|
| Language | English identifiers, API fields, comments, commits and documentation; user-facing copy may support English, Tamil and Sinhala where approved |
| Names | Descriptive, domain-relevant names; avoid `data`, `temp`, `helper`, `misc`, `common2`, arbitrary abbreviations |
| File scope | One coherent responsibility per file; split oversized components/services by behavior, not arbitrary line counts |
| Feature ownership | Group code by business feature; keep UI, application logic, data adapters and tests separated |
| Duplication | Reuse an existing canonical Project/User/Organisation model; never introduce a parallel model for convenience |
| Configuration | Centralized environment-aware configuration; no hard-coded service URL, secrets, role IDs or credentials |
| Dependencies | Use approved pinned versions; upgrades require dedicated review and lockfile changes |
| Comments | Explain *why*, invariant, security assumption or non-obvious decision; avoid narrating self-explanatory code |
| Error handling | Typed/structured errors, actionable logs, safe user-facing messages; never swallow errors silently |
| Dates and money | UTC timestamps for storage + explicit local rendering; follow approved LKR minor-unit/decimal-string contract once confirmed; no float-based persisted currency |

**Formatting:** Use the project's checked-in formatter/linter/analyzer configuration. Do not invent conflicting per-developer formatter settings. Run the format/check command relevant to the files you changed.

## 3. Backend — C# / ASP.NET Core / EF Core

**Architecture:** Feature-first **modular monolith** with Clean Architecture boundaries: `Domain` → `Application` ← `Infrastructure`, with `Api` as transport/composition layer. Keep optional workers separate from HTTP request handlers.

### C# conventions

- `PascalCase`: classes, records, interfaces, methods, properties, enums; `camelCase`: local variables and parameters; `_camelCase`: private fields.
- Prefix interfaces with `I` only where a real abstraction is useful (`IProjectRepository`); do not create interfaces automatically for every class.
- Enable nullable reference analysis and the solution's analyzer rules. Avoid null-forgiving `!` unless justified by a proven invariant.
- Prefer typed request/response DTOs and validated domain value objects. Do **not** expose EF entities as public JSON contracts.
- Controllers/minimal endpoints: parse/authorize/delegate/respond; business decisions belong in Application/Domain.
- Prefer dependency injection with explicit lifetimes. No mutable global service state or service locator patterns.
- Await asynchronous I/O; propagate `CancellationToken`; do not use `.Result`/`.Wait()` on async work.
- Use parameterized EF Core queries, explicit paging, deterministic ordering and only necessary projections. Avoid N+1 queries and unbounded list endpoints.
- Use structured logs with correlation/request identifiers; redact passwords, identity tokens, private banking data and sensitive documents.
- Persist changes transactionally where required; use concurrency/version checks and idempotency for repeated approvals, callbacks or external events.
- For background jobs/outbox handlers, make retries safe and side effects deduplicated.

### Database and migration ownership

- **Dev1 owns database structure, DbContext coordination, migrations, migration history and release application.**
- **Dev2 owns Active Project and Admin business behavior** and can write/review feature entities and configurations, but submits schema proposals to Dev1 for migration generation/approval.
- Never run `EnsureCreated` as a replacement for real migrations in shared environments; never edit an applied migration silently.
- Each schema change needs: entity/config mapping, FK/unique/index/nullability review, data compatibility notes, migration-from-empty check and upgrade-path test when relevant.
- Keep database accesses server-side. Mobile/browser clients never connect directly to PostgreSQL.
- The 98-table Database v3.2 design is a **design baseline**, not proof that 98 tables have been created/tested.

### API contract discipline

- Confirm HTTP method/path, typed DTO, response statuses, validation, actor permission, error format, version and idempotency **before frontend/backend integration**.
- Return consistent error envelopes without stack traces or sensitive internal details. Use appropriate HTTP status codes, including `401`, `403`, `404`, `409` and `422` when the approved API contract defines them.
- Never change existing API field names/status meanings without a versioned contract review and consumer acknowledgement.
- Maintain endpoint authorization at the backend by user identity, account status, company membership, project assignment, allowed action and workflow state.
- Money movement is **not** supported: record external payment proof and PM receipt verification, never claim funds are transferred by the app.

## 4. Contractor Angular — Dev3 & Dev4

- **Dev3:** Angular app foundation/root routing/shared styling, authentication, Contractor pre-active tender-to-agreement UI.
- **Dev4:** Active Contractor PM and restricted Supervisor feature modules; use Dev3 bootstrap after its merge, and request review for shared root changes.
- Use **strict TypeScript**, standalone Angular components, feature-scoped folders, typed forms and typed HTTP services/adapters.
- `PascalCase`: types/classes/components; `camelCase`: values/functions/properties; `kebab-case`: filenames, route segments and CSS classes. Match established repo suffixes (e.g. `.component.ts`, `.service.ts`, `.spec.ts`).
- Keep templates declarative and accessible: proper labels, button types, keyboard focus, loading/empty/error states. Business rules belong in view-model/application services, not large template expressions.
- Use **Signals for local component/view state** and **RxJS for async HTTP streams/cancellation**; prevent subscription leaks with the approved lifecycle utilities.
- Avoid `any`, direct DOM mutations, deep component-to-component data coupling and duplicated backend state stores.
- Use **SCSS + CSS custom property design tokens**. Do not introduce Bootstrap or Tailwind without an explicit team-approved architecture change.
- UI guards, hidden buttons and disabled controls **do not replace server authorization**. One Contractor Angular app serves both PM and *assigned* Supervisor with distinct permissions.
- Use contract-shaped mocks only in development/test; swap to real adapters without changing UI business semantics.

## 5. Admin Angular — Dev7

- Keep the **Admin application separate** from Contractor Angular while following the same strict TypeScript, standalone components, typed HTTP and **SCSS + CSS design-token** conventions.
- Build feature-first modules for Admin authentication/MFA, company verification, user/org governance, metadata-only oversight, announcements, audit and settings.
- Admin identity/MFA infrastructure is provided by **Dev1**; Admin governance business APIs by **Dev2**. Dev7 owns frontend integration and tests.
- Never provide Admin default access to Contractor private rates, company AI vaults, unpublished evidence, private chats or payment proofs.
- Governance actions need confirmation when relevant, explicit reason/audit metadata where required, access-denied and failure states.

## 6. Owner Flutter — Dev5 & Dev6

- **Dev5:** Flutter project bootstrap/shared theme/router/auth/pre-active Owner journey.
- **Dev6:** Active Project Owner workspace, progress/inspection, documents, decisions, finance and handover features after Dev5 foundation handoff.
- Use **Dart null safety**, `flutter_lints` or the repository's approved analyzer configuration, `dart format`, feature-based folders and clear presentation/domain/data boundaries.
- `PascalCase`: widget/classes/types; `camelCase`: members/variables; `snake_case`: Dart source filenames. Keep widgets small and focused.
- **Riverpod** for app state/dependencies, **GoRouter** for navigation, **Dio** for HTTP; use a single approved auth/session mechanism.
- Keep network/data parsing in repository or adapter layers, not directly inside build methods. Model loading, empty, success and failure states explicitly.
- Use Flutter **Material 3 + BuildZync ThemeData/design values**; do not hard-code repeated colors and spacing in individual widgets.
- Avoid `setState` for shared business state; local transient widget state may use it where appropriate. Avoid side effects in `build()`.
- Do not create a standalone Snag List; use task-linked issue/rectification flows. Display only PM-published Owner-visible content.
- Mocks/seeded ACTIVE projects are **development/test only**; real guarded routes and API calls must use backend-issued identity and project access.

## 7. Domain-specific non-negotiable rules

1. **Project lifecycle:** One canonical `projectId`; Draft/Tender/Agreement/ACTIVE transitions are validated on the server. Invitation acceptance or Owner quote selection alone never activates a project.
2. **Agreement:** Both authorized parties confirm the **same immutable agreement version**; activation is atomic and idempotent.
3. **Field evidence:** Assigned Supervisor submits; PM reviews/returns and explicitly **publishes** the correct revision; Owner sees published content only.
4. **Progress/quality:** Reported physical progress, Owner task acceptance and milestone quality sign-off are separate concepts.
5. **Procurement:** PM authorizes procurement; assigned Supervisor records actual physical receipt/GRN; worker and supplier accounts are out of scope.
6. **Finance:** External payment evidence does not equal verified receipt or an in-app payment transfer.
7. **Variations:** Owner approval is exact-version and applied to baseline **once**; AI drafts cannot auto-approve or post changes.
8. **Admin and AI privacy:** Enforce company/project scoped access on backend and AI retrieval. AI recommendations require human review before consequential actions.
9. **Unknown policies:** Leave `OPEN_POLICY` or `FEATURE_GATED` explicit; never silently invent product/legal/privacy rules.

## 8. Testing standards — every task, not only final milestone

**Required testing sequence:** Contract/fixture → isolated unit/widget/component tests → API/contract tests → real authenticated UI/API/DB integration → cross-role/negative tests → regression/acceptance.

| Layer | Minimum expected tests |
|---|---|
| C# Domain/Application | Valid, invalid, boundary and duplicate/retry paths; actor/state/version checks |
| C# Infrastructure | EF query/constraint behavior, migration smoke test, integration with test database where possible |
| Angular | Component/form/view-model tests for success, loading, validation, API failure and forbidden action |
| Flutter | Provider/repository/widget tests for parsing, state transitions, navigation and UI error states |
| Cross-app | Tender→ACTIVE, Supervisor→PM Publish→Owner, claims/payment records, variations, Admin governance, Handover |
| Security | Wrong role/company/project, unpublished version, stale revision, expired session and replay/idempotency negatives |

- Tests are written with the feature, not deferred to M8. New bug fixes should have a regression test wherever practical.
- Use deterministic synthetic test fixtures; no production customer records or secrets.
- If a dependency is missing, test with an explicitly named fake/fixture and mark integration **PENDING**, not **PASS**.
- Never claim coverage percentages without a measured report. Do not mark a milestone complete from screenshots alone.

**Suggested local quality checks** (run only what the repository actually supports):

```bash
# Backend
 dotnet format --verify-no-changes
 dotnet build
 dotnet test

# Angular (from the relevant Angular repository)
 npm ci
 npm run lint
 npm test -- --watch=false
 npm run build

# Flutter
 dart format --output=none --set-exit-if-changed .
 flutter analyze
 flutter test
```

> If a command or script is absent, report it and use the repo's actual documented equivalent; do not report it as successful.

## 9. Git, PR and shared-file rules

- One short-lived feature branch per scoped change; protected integration/main branches; request review rather than pushing directly to protected branches.
- Include task ID, goal, changed files, source/contract reference, DB/API impact, tests actually run, failures and handoffs in every PR.
- **Shared-file ownership:** Dev1 reviews EF migrations and shared Backend root; Dev3 owns Contractor root routes/theme; Dev5 owns Flutter root router/theme; Dev7 owns Admin frontend root. Changes by other developers require explicit review.
- For API/schema/status changes, producer records the change, affected consumers acknowledge it, and targeted consumer regression tests run after merge.
- Keep `Dev_log/DevN/DevN_Task_worked.md`, `DevN_worked_History.md`, `DevN_Change_Request.md` current, with branch/PR/commit and accurate test evidence. These files are in the **Second Brain repository**, not proof that code merged.
- Do not commit build outputs, `.env`, secrets, database dumps, generated dependency trees or unrelated large assets.
- Format only changed files when possible; resolve merges by understanding behavior, not by deleting the other developer's changes.

## 10. AI coding-agent checklist

Before implementation:

- [ ] Identified Dev number, owned application repo, milestone/task and requested feature.
- [ ] Read relevant original source, current contracts/rules/workflows and actual code.
- [ ] Verified root/shared-file ownership and other developers' relevant Change Requests.
- [ ] Identified exact permissions, status transitions, API DTO version and DB impact.

Before reporting completion:

- [ ] Made the smallest maintainable change with consistent naming/layering.
- [ ] Added/updated relevant unit, widget or component tests.
- [ ] Checked negative security/state cases and tenant/project isolation.
- [ ] Clearly distinguished mock, unit-verified, integrated and accepted states.
- [ ] Recorded real executed commands/results or `NOT_RUN` reasons.
- [ ] Documented consumer handoff and updated the correct Dev log files.

## 11. Definition of Done

A task can be called **ACCEPTED** only when its reviewed feature contract is met, code is merged, required tests have executed successfully, relevant API/database integration works with real authorization, negative/role/state checks pass and regression evidence exists. If only part of this is verified, report the precise state: `CONTRACT_READY`, `UNIT_VERIFIED`, `API_READY`, `INTEGRATED`, `BLOCKED` or `NOT_RUN`.

---

**Related project files:** `04_rules/global/global_rules.md`, `04_rules/backend/backend_rules.md`, `04_rules/contractor/contractor_rules.md`, `04_rules/flutter/flutter_rules.md`, `04_rules/admin/admin_rules.md`, `04_rules/git_workflow/git_workflow_rules.md`, `04_rules/ai_agent/ai_agent_rules.md`, `03_contracts/README.md`, `SOURCE_OF_TRUTH.md`.

**Change control:** Modify this standard only through a reviewed Second Brain change; feature-specific approved contracts override generic style examples where they conflict. A document existing in Git does not automatically enforce lint, CI, permissions or test execution.
