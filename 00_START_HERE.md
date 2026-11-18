# START HERE — BuildZync Developer & AI Agent Entry Point

**Applies to:** Dev1–Dev7 and any AI coding agent working on BuildZync.

**Goal:** Work from the correct source, in the correct repository, without duplicating shared implementations or incorrectly reporting completion.

## Before starting a task — follow this order

1. **Identify assignment:** Developer ID (`Dev1`–`Dev7`), milestone/task ID, product role, feature, and source-code repository. Do not infer cross-team ownership from an old file.
2. **Confirm current references:** Read [`SOURCE_OF_TRUTH.md`](SOURCE_OF_TRUTH.md). Verify the referenced files actually exist at the recorded paths and note `OPEN_POLICY`/`FEATURE_GATED`/`DESIGN_PROPOSED` items. A path marked `PATH_VERIFIED` is not automatically approved or implemented.
3. **Read rules:** `04_rules/README.md` → `04_rules/global/global_rules.md` → the relevant `backend/`, `contractor/`, `flutter/` or `admin/` rules → `04_rules/git_workflow/git_workflow_rules.md`. AI agents also read `04_rules/ai_agent/ai_agent_rules.md`.
4. **Read task-specific sources:** Relevant `01_brd/`, `02_architecture/`, `03_contracts/`, `05_ui_ux/`, and `06_workflows/` files. Read `07_testing/` and `08_team_coordination/milestones/BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md` where relevant. Do **not** read every document by default; choose the ones that govern the assigned feature.
5. **Check developer coordination:** Read your `Dev_log/DevN/DevN_Task_worked.md`, `DevN_worked_History.md`, and `DevN_Change_Request.md`, plus the relevant upstream developer's change requests and shared handoffs.
6. **Verify code truth:** Inspect the correct application repository, checked-out branch, current implementation, actual EF migrations/OpenAPI, recent PRs, and available tests. A Second Brain log is **not evidence** that code has merged or tests have run.
7. **Plan a small feature slice:** Confirm actor, input/output DTO, status changes, project/company isolation, API maturity, database impact, fixture, unit tests, and integration dependency. Report any unresolved approval rather than inventing a business rule.
8. **Implement and test:** Write feature-scoped code and unit/widget/component tests first. Use typed test fixtures where real Auth/API is not ready; do not enable mock-identity or ACTIVE bypass in production.
9. **Integrate and hand over:** After reviewed contracts and real dependencies are available, test real UI → API → database, negative permissions, and regression; record PR, commit SHA and actual test results. Update your own three developer logs as applicable.

## Responsibility quick reference

| Developer | Main responsibility | Must coordinate with |
|---|---|---|
| **Dev1** | .NET foundation, **sole coordinator/owner of the DB schema and ordered EF Core migrations**, Auth/Google OIDC/Admin MFA foundation, pre-active backend | Dev2 submits feature model/configuration proposals for review; Dev3/Dev5/Dev7 consume contracts |
| **Dev2** | Active → Handover backend and **Admin governance APIs** | Dev1 for migrations/Auth; Dev4/Dev6/Dev7 for feature contracts |
| **Dev3** | Contractor Angular bootstrap, shared theme/routes, registration → agreement UI | Dev4 for shared Angular files; Dev1 for pre-active API |
| **Dev4** | Contractor PM Active + restricted Supervisor feature UI | Dev3 for root router/theme; Dev2 for Active APIs |
| **Dev5** | Owner Flutter bootstrap, shared theme/router, registration → agreement UI | Dev6 for Flutter root files; Dev1 for pre-active API |
| **Dev6** | Owner Flutter Active → Handover feature UI | Dev5 for router/theme; Dev2 for Active APIs |
| **Dev7** | Standalone Admin Angular UI | Dev1 Auth/MFA; Dev2 governance APIs |

## Repository mapping — choose the correct codebase

| Repository | Responsibility | Assigned developers |
|---|---|---|
| `buildzync-second-brain` | Shared documentation, requirements, design references, rules, milestones, and logs | Dev1–Dev7 (reviewed documentation changes) |
| `buildzync-backend-dotnet` | Shared .NET API and coordinated EF Core/database migrations | Dev1, Dev2 |
| `buildzync-web-contractor` | One Angular application for Contractor/PM and restricted Site Supervisor | Dev3, Dev4 |
| `buildzync-mobile-flutter` | Owner Flutter mobile application | Dev5, Dev6 |
| `buildzync-web-admin` | Independent Admin Angular application | Dev7 |

**Branch handling:** In the four application repositories, use assigned `dev1`–`dev7` branches and reviewed PRs into `develop` according to `04_rules/git_workflow/`. The Second Brain documentation repository currently uses `main` with reviewed documentation branches; **do not assume it has a `develop` branch**. Verify each repository's target branch before opening a PR. Never commit, push or merge automatically.

**Prototype availability:** The local `05_ui_ux/prototypes/` source code was intentionally excluded from the first staged documentation publication pending security review. Do not assume it is available after cloning the shared Second Brain.

## Minimum startup handoffs — do not wait for all Auth features

- **Dev1 → Dev2:** .NET solution, canonical identity/project/status types, database baseline, migration process, typed interfaces and synthetic test fixtures.
- **Dev3 → Dev4:** Contractor Angular bootstrap merged, shell/routes, theme tokens, HTTP/error conventions and typed Active-project fixtures.
- **Dev5 → Dev6:** Flutter bootstrap merged, Riverpod/GoRouter/Dio conventions, ThemeData, feature extension points and typed Active-project fixtures.
- **Dev1/Dev2 → Dev7:** Admin MFA identity contract from Dev1; governance/verification APIs and DTOs from Dev2. Dev7 can build independent UI with mocks earlier.

**Rule:** An upstream foundation must be merged before dependent developers edit its shared root files. **Complete Google login is not required to start independent domain/UI unit tests.** Real Auth, object permissions, genuine project activation and real API/database evidence are required to mark protected workflows integrated or accepted.

## Developer log filenames — use the latest exact structure

```text
Dev_log/DevN/
├── DevN_Task_worked.md      # Current task, status, blocker, next step
├── DevN_worked_History.md   # Verified finished work/PR/test evidence
└── DevN_Change_Request.md  # Requested cross-developer/shared changes
```

Replace `N` with `1` to `7`. **Some older `04_rules/` text still mentions `devwork.md` / `workHistory.md`: those are legacy names; the three filenames above take precedence.** Update old rule references during the next documentation maintenance PR.

## Completion evidence

Use completion labels accurately; **they are evidence categories, not a mandatory single sequence**:

- **`PLANNED`:** task defined, not implemented.
- **`MOCKED`:** UI or workflow uses synthetic fixtures; not real integration.
- **`UNIT_VERIFIED`:** named unit/widget/component tests actually ran and passed, with evidence.
- **`CONTRACT_READY`:** exact feature DTO/status/permissions/errors have been reviewed and frozen.
- **`API_READY`:** relevant backend behavior and contract checks are implemented and verified; do not infer this from a document alone.
- **`INTEGRATED`:** real UI → API → database flow and applicable negative-permission cases have been tested.
- **`ACCEPTED`:** designated reviewers accepted against the agreed requirements and evidence.
- **`BLOCKED`:** a decision or dependency prevents the affected work; independent tasks can continue.

Mocking and unit tests can progress before real Auth/API or contract freeze where practical. Only declare integration and acceptance with actual test and approval evidence.

A completion report must include **what changed, files touched, contract/status impacts, exact tests actually run, tests NOT_RUN, branch/PR/SHA if available, dependency/handoff, and remaining blockers**. Do not claim any test, migration, PR or integration without evidence.

**Security invariants:** One canonical project ID; no premature ACTIVE state; PM publication before Owner visibility; Contractor internal rates/AI Vault private; Admin governance limited to authorized scope; no in-app money transfer; AI cannot approve or execute irreversible decisions.
