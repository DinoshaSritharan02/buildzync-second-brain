# M0 Dev1 Foundation Acceptance Reconciliation

**Evidence date:** 2026-11-25
**Official owner:** Dev1
**Implementation contributor:** Dev3 (Sujeepan), acting as Dev1 for M0/M1; Codex assisted with implementation and verification.
**Backend:** `buildzync-backend-dotnet`, branch `DEV01-M0-M1`, checked-out HEAD `49097e9b7157127d8a5d7241b27df228279b94d4`.
**Second Brain:** `docs/m0-17-contract-readiness`, HEAD `7f390633e26335eb4b8ea76ce8d76392bf2ba075`.
**Status:** Technical evidence reconciled; M0 overall formal acceptance is not recorded.

This is an evidence reconciliation note. It does not replace the official milestone register, approve policy, or change ownership. It records what the current backend source and safe verification runs establish, while keeping prior live database evidence distinct from checks executed in this pass.

## Official scope

The official [BuildZync 9 Milestones register](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md) assigns M0-01 through M0-07 to Dev1 and M0-17 to Dev1 + Dev2. Its M0 integration exit gate additionally requires a fresh database migration, all four application codebases to build, shared role/project ID/status/DTO conventions, and typed fixtures/basic CI tests. That cross-repository gate is not satisfied solely by the backend results below.

## Evidence labels

- **CODEX_VERIFIED (current pass):** checked or executed against the current local checkout on 2026-11-25.
- **USER_VERIFIED / prior-run evidence:** retained from the earlier documented setup or authorized PostgreSQL run; not independently replayed in this pass.
- **NOT_RUN:** no execution evidence. A skipped test is not a pass.
- **OPEN:** the governing contract or approval remains unresolved.

## Dev1 task matrix

| Task | Official acceptance focus | Current implementation evidence | Current status / remaining work |
|---|---|---|---|
| M0-01 | Clean restore/build; health response; architecture/dependency tests | CODEX_VERIFIED: `dotnet build BuildZync.sln --no-restore` succeeded with 0 warnings/errors. Full suite passed. Focused `M0FoundationTests` passed 13/13 after a sandbox Event Log permission failure was rerun with approved access. Tests exercise `/health`, production health surface, layer references, one DbContext, and no startup migration. | **PASS — technical.** No formal M0-wide acceptance implied. |
| M0-02 | Reproducible PostgreSQL/pgvector setup, fresh connectivity, extension checks, no credential leakage | CODEX_VERIFIED: PowerShell diagnostic suite 141/141; default diagnostic found PostgreSQL 19 client tools, reported `DATABASE_CHECK=NOT_RUN` and `SAFE_USAGE_ONLY`, exit 1. Read-only `psql -w` to the existing M0-02 sandbox returned “no password supplied”; no credential was read. USER_VERIFIED evidence retained in the backend environment guide records PostgreSQL 19.0, pgvector 0.8.7 availability/activation, and vector distance result. | **PASS — environment evidence is user-verified; CLI SQL NOT_VERIFIED in this pass.** Existing live evidence was not repeated. |
| M0-03 | v3.2 baseline mapping, canonical DbContext, migrations/snapshot, keys/FKs/naming review | CODEX_VERIFIED: one `BuildZyncDbContext`, one snapshot, 17 ordered migration source files; model-manifest and schema-governance tests pass in the full suite. Manifest marks `company_ai_doc_chunks` blocked; the model adds the separately scoped `oidc_login_attempts` table. | **PASS — mapped baseline with recorded exception.** The OIDC persistence proposal still says `PROPOSED / NOT APPROVED` while its entity/migration are present; owner approval evidence must be reconciled before treating that change as approved. Do not rewrite or roll back a historical migration in this audit. |
| M0-04 | Migration from zero, replay/idempotency, FK/index smoke, migration manifest and rollback limits | The separate M0-04 reference/worktree records the earlier authorized PostgreSQL 19 run: 17 migrations/history entries, 98 application tables, 1,186 columns, 289 FKs, 32 checks, 416 indexes, representative SQLSTATE constraint checks, and replay no-op. Current full suite passes; both opt-in M0-04 live tests were skipped. The newer catalog guard SQL has not been live-executed. | **PASS — prior live migration evidence; current guard SQL live check NOT_RUN.** Reference and updated row are in the separate M0-04 worktree and are not present in this Second Brain branch. Formal review remains pending. |
| M0-05 | Canonical identity/membership/project status, minor-unit wire and record version | CODEX_VERIFIED: canonical primitives, identity uniqueness/stable ID checks, money integer-string parsing/overflow cases, and record-version tests pass in the full suite. Contract types label money/status decisions `DESIGN_PROPOSED` or `OPEN_POLICY`. | **PASS — technical primitives.** Wire and lifecycle policy approval remains open; no final policy is inferred from tests. |
| M0-06 | Identity/session/OIDC/Admin MFA interfaces, permission hooks, error conventions, test fixtures | CODEX_VERIFIED: application interfaces and deny-by-default implementations exist; production registration tests reject fake auth and client-supplied MFA; synthetic fixture registration is environment-gated. `ApiProblem` and money maturity are explicitly provisional. | **PASS — interface/fail-closed foundation.** Production session, Admin MFA and remaining auth policy are not claimed complete by M0-06 interface tests. |
| M0-07 | Repository-wide schema review, Dev1 ordered migration authority, Dev2 submission contract, conflict rejection and clean rebuild after accepted Dev2 configuration | CODEX_VERIFIED: `schema-change-submission.md`, proposal gate, one-context/snapshot/ordered-migration checks, and negative competing-snapshot tests exist and pass. No accepted Dev2 proposal/rebuild scenario was found in the checked records. | **PARTIAL.** No accepted Dev2 configuration was available for the acceptance replay; reconcile the unapproved OIDC proposal/migration evidence and then run the acceptance case. |
| M0-17 (shared) | Role/tenant scopes, ACTIVE fixture, typed gaps, ownership, minimal harness; DTO parity, owner approval, cross-tenant denial | CODEX_VERIFIED: synthetic fixture and two-project/cross-tenant test coverage are in the backend history; current suite passes. The current checked-in D1-D13 matrix and Second Brain package retain decisions as OPEN. Real HTTP/PostgreSQL tenant verification was not run. | **PARTIAL — implementation committed, formal contract owner approval pending.** Dev2/Product review and live tenant evidence remain outstanding. |

## Verification executed in this pass

| Command / check | Result |
|---|---|
| `dotnet build BuildZync.sln --no-restore --verbosity minimal` | Exit 0; 0 warnings, 0 errors |
| `dotnet test BuildZync.sln --verbosity minimal` | Exit 0; Domain 210 passed, Application 171 passed, Integration 164 passed / 6 skipped; total 545 passed, 0 failed, 6 skipped |
| `dotnet test tests/BuildZync.IntegrationTests/BuildZync.IntegrationTests.csproj --no-build --no-restore --verbosity minimal --filter FullyQualifiedName~M0FoundationTests` | Exit 0 after approved rerun; 13 passed, 0 failed, 0 skipped. Initial restricted run failed when .NET could not write the Windows Event Log; it did not expose a test assertion failure. |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-pgvector.Tests.ps1` | Exit 0; 141 passed, 0 failed, 0 skipped |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-pgvector.ps1` | Exit 1 with `DATABASE_CHECK=NOT_RUN` / `SAFE_USAGE_ONLY`; no connection by default |
| Read-only `psql -w` against `buildzync_m002_pgvector_sandbox` | NOT_RUN successfully; connection failed with `no password supplied`. No credential extraction or write was attempted. |

The six default-suite skips comprise four separately scoped M1 PostgreSQL tests and two opt-in M0-04 live tests. They are not counted as passed. No database-writing or migration test ran during this reconciliation.

## Git and worktree state

- Backend local branch is clean at `49097e9b7157127d8a5d7241b27df228279b94d4`. Its stored `origin/DEV01-M0-M1` ref is two commits ahead at merge commit `62141ee`; no fetch, switch, reset, rebase, merge, stage, or commit was performed.
- The local backend history contains M0-17 implementation commit `a274fce` and M0-04 safety-test commit `49097e9`.
- M0-02 implementation content is present in the stored `origin/develop` ref at `13082d7` (#20); its tree matches the implementation tree recorded by commit `532fa075`. This is based on local remote-tracking refs; no network refresh was made.
- The M0-04 Second Brain worktree `buildzync-second-brain-m004` is a separate branch/worktree at the same base. It already has a staged M0-04 reference and Dev1 task-log change plus two Flutter `.dart_tool` working-tree entries. Those staged entries and metadata files were not changed here.
- This note and its Dev1 log reconciliation are on the main Second Brain checkout branch `docs/m0-17-contract-readiness`; they do not merge the M0-04 worktree.

## Open acceptance blockers

1. M0-17 D1-D13 remain OPEN; no contract-owner approval or Dev2 acknowledgement is recorded.
2. Real HTTP/PostgreSQL tenant-isolation evidence is NOT_RUN; synthetic policy tests do not prove production database/API isolation.
3. M0-04’s updated catalog preflight has offline coverage but no live execution against a new authorized pristine database in this pass.
4. The OIDC persistence proposal still states `NOT APPROVED`, while `oidc_login_attempts` exists in the current model/migration chain. The responsible owner must reconcile approval evidence; no migration was changed here.
5. M0-07’s clean rebuild after an accepted Dev2 entity configuration remains unverified because no accepted proposal was identified.
6. The official M0-wide exit gate requires all four application codebases to build. Only the Backend was built here. Shared contract conventions are not all frozen while M0-17 decisions remain OPEN.
7. Git review/merge/formal milestone acceptance remains separate from passing technical tests.

**Overall M0 status: NOT FORMALLY ACCEPTED.** Backend technical evidence is strong for M0-01/M0-02/M0-04/M0-05/M0-06; M0-03 has a documented blocked-table exception; M0-07 and M0-17 remain partial. The open approvals and unverified cross-application gate must remain visible.

## Source references

- [Official 9 Milestones](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md)
- [M0-17 End-to-End reference](M0-17_Shared_Contract_Freeze_End_to_End_Implementation_and_Acceptance.md)
- [Backend database contract](../../03_contracts/database/database_contract.md)
- [Authentication contract](../../03_contracts/authentication/authentication_contract.md)
- [Permissions matrix](../../03_contracts/permissions/permissions_matrix.md)
- [Status transition contract](../../03_contracts/shared_statuses/status_transition_contract.md)
- Backend `docs/database/migration-baseline.md`, `docs/database/migration-proposal.md`, `docs/database/schema-change-submission.md`, `docs/database/postgresql-environment.md`
- Backend tests: `M0FoundationTests`, `M0SchemaGovernanceTests`, `M0SharedContractEvidenceTests`, `M004MigrationAcceptanceTests`, `CanonicalPrimitiveTests`, `AuthenticationFoundationTests`, and `check-pgvector.Tests.ps1`
