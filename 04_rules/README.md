# BuildZync — `04_rules/` Engineering & AI-Agent Rulebook

**Document set:** `BZ-RULES-v1.0` · 18 November 2026  
**Applies to:** all 7 developers, all AI coding agents, four application code repositories and the separate Second Brain repository.  
**Status:** team-operating rulebook drafted against current project decisions and design documents. **Not proof that any application, database migration, test or deployment has been completed.**

## 1. Read order (mandatory for an implementation task)

1. Read `global/global_rules.md` and this README.
2. Read the rule file for the repository being edited (`backend/`, `contractor/`, `flutter/`, or `admin/`).
3. Read `git_workflow/git_workflow_rules.md` and, for AI-generated changes, `ai_agent/ai_agent_rules.md`.
4. Read the exact **related** source requirements in `01_brd/`, architecture in `02_architecture/`, contracts in `03_contracts/`, workflows in `06_workflows/`, and the current nine-milestone task plan. Do not assume an agent automatically discovers these files merely because they exist.
5. Read `Dev_log/DevN/devwork.md`, `Dev_log/DevN/workHistory.md`, and relevant upstream/dependency logs; then confirm actual source/PR/CI state in the application repository.

## 2. Rules and ownership index

| File | Primary coverage | Coordinator |
|---|---|---|
| [`global/global_rules.md`](global/global_rules.md) | product boundaries, source authority, feature gates, release/testing evidence | all 7; code-owning Dev responsible |
| [`backend/backend_rules.md`](backend/backend_rules.md) | C#/.NET modular monolith, EF Core, PostgreSQL, APIs, security, AI | Dev1 DB/Auth/Pre-active; Dev2 Active/Admin business |
| [`contractor/contractor_rules.md`](contractor/contractor_rules.md) | one Contractor/PM + restricted Supervisor Angular app; SCSS tokens | Dev3 shell/Pre-active; Dev4 Active/Supervisor |
| [`flutter/flutter_rules.md`](flutter/flutter_rules.md) | Owner Flutter; Riverpod, GoRouter, Dio, secure mobile state | Dev5 shell/Pre-active; Dev6 Active |
| [`admin/admin_rules.md`](admin/admin_rules.md) | separate Admin Angular; server-MFA, verification, metadata-only access | Dev7 frontend; Dev2 governance APIs; Dev1 Auth |
| [`git_workflow/git_workflow_rules.md`](git_workflow/git_workflow_rules.md) | five-repo workflow, shared-file ownership, PRs, schema handoffs, Dev logs | all 7; shared-file coordinator |
| [`ai_agent/ai_agent_rules.md`](ai_agent/ai_agent_rules.md) | safe agent execution, evidence, read-before-write and no invented contracts | all AI agents, reviewed by assigned Dev |

## 3. Baseline project decisions

- **Three clients:** Owner Flutter, Contractor Angular (PM plus **restricted Site Supervisor in the SAME app**), separate Admin Angular. **One shared ASP.NET Core backend** plus optional worker in the backend solution. **One PostgreSQL system of record** plus private object storage.
- **Five Git repositories:** one Second Brain + four application-code repositories (`buildzync-backend-dotnet`, `buildzync-web-contractor`, `buildzync-web-admin`, `buildzync-mobile-flutter`). Treat names as current team workspace labels, not proof of their remote existence.
- **Dev1:** entire database schema/migrations and common identity/MFA foundation; pre-active backend (Draft → Tender → Agreement → ACTIVE), related AI.
- **Dev2:** Active Project → Handover backend, **Admin governance business APIs**, relevant AI; may submit EF entity/configuration changes, but **Dev1 alone coordinates/merges ordered EF migrations**.
- **Dev3:** Contractor Angular shell, theme, authentication and pre-active UI; Dev4: PM Active and Supervisor-restricted UI using Dev3 foundations.
- **Dev5:** Owner Flutter shell, theme/auth and pre-active UI; Dev6: Owner Active Project UI using Dev5 foundations.
- **Dev7:** independent Admin Angular app; consumes Dev1 Auth/MFA and Dev2 Admin governance APIs.
- **Styling decision:** Contractor/Admin Angular use **SCSS + custom CSS Design Tokens**, not Bootstrap/Tailwind as a selected baseline. Flutter uses Material 3/ThemeData and equivalent brand tokens. Preserve approved visuals; do not add Tailwind/Bootstrap without a documented new decision.

## 4. Source references / maturity

| Input | What it establishes | What it does NOT establish |
|---|---|---|
| Master BRD and Owner/Contractor/Admin URS **v2.2**; Supervisor URS **v2.1** where non-conflicting | product rules, actors, user journeys | running application |
| Shared Backend, Contractor Angular, Owner Flutter, Admin Angular Architecture **v1.0** | intended architecture & feature partitions | compiled code or security audit |
| API design **v2.4** | **271 registered** operations across 14 modules; **10 fully typed**, **261 provisional** | complete production OpenAPI or deployed endpoints |
| Database & ER design **v3.2** | **98 proposed tables**, EF/data integrity design | executed EF migration / verified schema |
| `03_contracts/` **v1.0** | focused contract freeze, identity, permissions and state boundary rules | final approval for each OPEN item |
| `06_workflows/` **v1.0**; 9-milestone plan **v1.0** | workflow and proposed parallel work gates | completed milestones or passed tests |

**Authority rule:** latest explicitly approved business decision and corrected BRD/URS govern scope. Type/freeze each consumed API/DTO/schema/status contract before integration. Existing merged source + tests are evidence of *implementation*, not authorization to change business policy. If sources conflict, log and escalate; never silently choose a convenient version.

**Labels:** `SOURCE_RULE` confirmed scope; `DESIGN_PROPOSED` planned technical contract; `OPEN_POLICY` unresolved decision; `FEATURE_GATED` not enabled until approval; `IMPLEMENTED_VERIFIED` only with commit/CI/real test evidence.

## 5. Milestone operation — tasks run in parallel

- **M0:** four clean application builds, initial PostgreSQL/EF migrations, shared auth/DTO/role/status contracts, synthetic fixtures and feature shells. Dev2/Dev4/Dev6 start independent tasks **as soon as their specific foundation PR merges**.
- **Concurrent windows:** M1 Auth + M4 Active Setup + M7 Admin; M2 Tender + M5 Site/Progress + M7; M3 Agreement + M6 Controls + M7. Handover coding may begin earlier; **M8 is final cross-app acceptance**, not the first time tests run.
- **Test each task:** contract/fixture → implementation + unit/widget/component tests → API contract/DB integration → role/state negative checks → milestone acceptance. Mocks cannot satisfy final integration/Done.
- **Auth-independent rule:** synthetic principals and `ACTIVE` projects allowed **only in development/test**. No production auth bypass, fake project activation or unsafe seed endpoint.

## 6. What to do when blocked

1. State the **exact missing contract/field/endpoint/permission/review**, not “backend not ready”.
2. Continue independently testable domain/UI work against **typed approved fixtures**, if safe.
3. Add a dependency handoff; attach PR/commit reference; mark work `MOCKED` or `CONTRACT_READY`, **not `ACCEPTED`**.
4. Re-run all relevant real security/contract/regression checks when the producer delivers.

## 7. Related contracts (relative to this README)

- [`../03_contracts/api/api_contract_index.md`](../03_contracts/api/api_contract_index.md)
- [`../03_contracts/database/database_contract.md`](../03_contracts/database/database_contract.md)
- [`../03_contracts/authentication/authentication_contract.md`](../03_contracts/authentication/authentication_contract.md)
- [`../03_contracts/permissions/permissions_matrix.md`](../03_contracts/permissions/permissions_matrix.md)
- [`../03_contracts/shared_statuses/status_transition_contract.md`](../03_contracts/shared_statuses/status_transition_contract.md)

**Deployment note:** Merely placing these Markdown files in Second Brain does not make IDE agents read/enforce them. Link the relevant rule paths from each code repo's agent-instruction entry point or from the prompt, with normal code-review ownership.
