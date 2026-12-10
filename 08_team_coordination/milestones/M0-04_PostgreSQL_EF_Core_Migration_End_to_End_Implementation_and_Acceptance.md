# M0-04 — PostgreSQL / EF Core migration implementation and acceptance

## 1. Document control

| Field | Record |
|---|---|
| Project / milestone | BuildZync / M0 Shared Foundation |
| Task / owner | M0-04 / Dev1 |
| Contributor | Dev3 (Sujeepan), acting as Dev1 for M0/M1, with Codex assistance |
| Version / date | 1.0 live verification / 2026-11-25 |
| Backend branch / HEAD | `DEV01-M0-M1` / `49097e9b7157127d8a5d7241b27df228279b94d4` (current HEAD; M0-04 backend implementation commit; no PR/merge claimed) |
| Second Brain branch / HEAD | `docs/m0-04-migration-acceptance` / `7f390633e26335eb4b8ea76ce8d76392bf2ba075` (isolated worktree; uncommitted) |
| Acceptance status | **TECHNICALLY VERIFIED — FORMAL REVIEW PENDING**; isolated PostgreSQL 19 migration, constraints and replay passed |
| Formal review / merge | NOT VERIFIED; no PR or approval asserted |

This document separates `SOURCE_VERIFIED` (migration/model/source and offline SQL) from `LIVE_VERIFIED` (authenticated PostgreSQL migration/catalog/constraint/replay). A green technical test is not formal acceptance or permission to change another database.

## 2. Executive summary

The current backend has one `BuildZyncDbContext` and 17 ordered EF Core migration classes. Offline EF tooling discovered all 17, found no pending model changes, and generated a PostgreSQL idempotent upgrade script. After conditional user authorization and authenticated read-only preflight, the exact new M0-04 database was created. The opt-in test applied all 17 migrations from zero on PostgreSQL 19.0, verified representative catalogs and SQLSTATE constraint behavior, and repeated migration without changes. Independent catalog queries confirmed 98 application tables and 17 ordered history rows. Formal code review, commit/merge and milestone acceptance remain pending.

## 3. Official task requirements

The [official milestone register](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md) states: “Generate initial schema migration from reviewed baseline; create, reset and upgrade a clean test database; record migration manifest and rollback limitations.” Acceptance evidence: “Migration-from-zero and replay/idempotent deployment checks; FK/index smoke tests.” The word “reset” does **not** authorize resetting an existing database here. This rehearsal uses a new, unique target and retains it for review. The expanded catalog, column and constraint checks below are engineering verification beyond the exact milestone row.

## 4. Source-of-truth references

Read [SOURCE_OF_TRUTH](../../SOURCE_OF_TRUTH.md), [00_START_HERE](../../00_START_HERE.md), [backend rules](../../04_rules/backend/backend_rules.md), [Git workflow](../../04_rules/git_workflow/git_workflow_rules.md), [database contract](../../03_contracts/database/database_contract.md), [shared backend architecture][architecture], [DB v3.2 design][design], the official milestone, and current backend model, migrations and tests. DB v3.2 is a proposed dictionary; the existing EF migration chain, rather than every proposed design field, was verified live.

## 5. Architecture overview

Backend `src/BuildZync.Infrastructure/Persistence/BuildZyncDbContext.cs` is the single discovered canonical context; it applies all Infrastructure entity configurations. `src/BuildZync.Infrastructure/DependencyInjection/BuildZyncPersistenceRegistration.cs` registers it through `UseNpgsql` with external `ConnectionStrings:BuildZyncDb`. The Infrastructure package pins `Npgsql.EntityFrameworkCore.PostgreSQL 10.0.3`; offline EF command-line tools are 10.0.4 and SDK is 10.0.403. Migrations and snapshot are under `src/BuildZync.Infrastructure/Persistence/Migrations/`. Startup is `src/BuildZync.Api/`. API startup does not automatically run migrations.

## 6. Complete ordered EF Core migration inventory

All IDs below were returned by `dotnet ef migrations list --no-connect` and are source-verified. Each `Up` contains table/index creation; some also add FKs. No `Up` contains a drop, raw SQL, extension installation, data rewrite or nontransactional operation. `Down` methods contain destructive drops; rollback was **not** executed. Risk “Medium” reflects a large fresh-schema create/FK dependency, not a detected defect.

| Order | Migration ID | Main schema family / Up risk | Live verification |
|---|---|---|---|
| 1 | `20261119093531_InitialIdentityOrganisationProject` | Identity, org, project; 3 tables, 7 indexes, 1 added FK; Medium | LIVE_APPLIED |
| 2 | `20261119144426_AddIdentityAuthenticationFoundation` | Auth foundation; 5 tables, 11 indexes; Medium | LIVE_APPLIED |
| 3 | `20261120024608_AddPortfolioItemsAndServiceCategories` | Portfolio/categories; 2 tables, 2 indexes; Low | LIVE_APPLIED |
| 4 | `20261120041754_AddStaffAndSavedContractors` | Staff/saved contractors; 3 tables, 10 indexes; Medium | LIVE_APPLIED |
| 5 | `20261120042551_AddFileAssetsAndFileDeletionJobs` | File assets/deletion; 2 tables, 6 indexes; Low | LIVE_APPLIED |
| 6 | `20261120050449_AddProjectAccessAndHistory` | Project access/history; 5 tables, 15 indexes; Medium | LIVE_APPLIED |
| 7 | `20261120055005_AddTenderQuotationsAndAgreements` | Tender/quote/agreement; 9 tables, 32 indexes, 5 added FKs; Medium | LIVE_APPLIED |
| 8 | `20261120171622_AddExecutionTasksAndInspections` | Tasks/inspections; 11 tables, 40 indexes, 1 added FK; Medium | LIVE_APPLIED |
| 9 | `20261120172159_AddWorkforceAndDailyEvidence` | Workforce/daily evidence; 7 tables, 21 indexes; Medium | LIVE_APPLIED |
| 10 | `20261120172624_AddProcurementFoundation` | Procurement; 8 tables, 31 indexes; Medium | LIVE_APPLIED |
| 11 | `20261120172956_AddOwnerDecisionCycle` | Owner decisions; 2 tables, 4 indexes, 2 added FKs; Medium | LIVE_APPLIED |
| 12 | `20261120173230_AddCommercialDocumentsAndHandover` | Documents/handover; 14 tables, 44 indexes; Medium | LIVE_APPLIED |
| 13 | `20261120182925_AddClaimsPaymentsAndAdjustments` | Finance; 6 tables, 21 indexes; Medium | LIVE_APPLIED |
| 14 | `20261121022459_AddAdministrationNotificationsAndAudit` | Admin/audit; 10 tables, 23 indexes; Medium | LIVE_APPLIED |
| 15 | `20261121023148_AddAiJobOutputs` | AI jobs/outputs; 7 tables, 35 indexes; Medium | LIVE_APPLIED |
| 16 | `20261121023814_AddOptionalModelLineage` | Optional model lineage; 3 tables, 11 indexes; Low | LIVE_APPLIED |
| 17 | `20261124062256_AddOidcLoginAttempts` | OIDC attempts; 1 table, 4 indexes; Medium | LIVE_APPLIED |

Source total: 98 application tables, 317 index creation statements and added FKs plus FKs defined within table creation. Migration-history is a separate EF table. These counts are **not** live catalog counts.

## 7. PostgreSQL environment

`pg_config --version` and `psql --version` returned PostgreSQL 19.0; `pg_isready -h 127.0.0.1 -p 5432` reported accepting connections; `postgresql-x64-19` service was Running. The earlier no-password failure was resolved by the user's local pgpass setup. An independently executed `psql -X -w` read-only query outside the sandbox returned `postgres|postgres|19.0|127.0.0.1|5432` (exit 0); no credential content was read or displayed. The role had `rolcreatedb=true` and `rolsuper=true`. The new target uses UTF8 and `English_United States.1252` collation/ctype. pgvector 0.8.7 was available cluster-wide but was **not enabled** in the M0-04 database; the migration chain needs no extension.

## 8. Isolation and database safety

Exact isolated target: `buildzync_m004_migration_acceptance_20261125_4d9c6a` on `127.0.0.1:5432`. On 2026-11-25 the user authorized CREATE of only this target, the existing migration chain, rollback-contained constraint tests and a no-op repeat **after** secure authentication and read-only confirmation. The authenticated preflight returned `target_exists=false`, server version 19.0, the expected role/host/port and CREATE DATABASE privilege. Database inventory contained only the M0-02 sandbox, `buildzync_dev3_local`, `postgres` and template databases. `CREATE DATABASE ... WITH TEMPLATE template0 ENCODING 'UTF8'` exited 0. Direct connection confirmed the exact identity, zero user tables and absent EF history before migration. Protected databases were not selected or modified. The new target is retained for review; no DROP/reset was run.

## 9. Migration preflight

Source: 17 IDs ordered, no duplicate IDs found; `has-pending-model-changes` returned “No changes have been made to the model since the last migration” (exit 0). Offline SQL generation exit 0. Authenticated maintenance-database preflight ran in `BEGIN READ ONLY` and verified local identity, privilege and exact-name absence. The new database initially had no user tables, extra user schemas or EF history. `dotnet ef migrations list --connection` authenticated through the local credential setup and reported all 17 IDs **Pending** before migration (exit 0). No extension was required.

## 10. Reproducible migration workflow

From the backend root, after exact-target approval and secure configuration:

```powershell
dotnet restore BuildZync.sln
dotnet build BuildZync.sln --no-restore
$env:ConnectionStrings__BuildZyncDb = '<secure M0-04 connection from approved local mechanism>'
dotnet ef migrations list --no-connect --project src/BuildZync.Infrastructure --startup-project src/BuildZync.Api --context BuildZyncDbContext
dotnet ef migrations has-pending-model-changes --project src/BuildZync.Infrastructure --startup-project src/BuildZync.Api --context BuildZyncDbContext
dotnet ef migrations script --idempotent --project src/BuildZync.Infrastructure --startup-project src/BuildZync.Api --context BuildZyncDbContext
```

The placeholder is illustrative; do not paste a password into a terminal command or commit it. Script generation is offline and should be reviewed before applying anything. The opt-in acceptance test is the prepared live runner; it performs the migration only with both `BUILDZYNC_M004_APPROVED_DATABASE` set to the exact target and `BUILDZYNC_M004_MIGRATION_CONNECTION_STRING` configured securely for it. Its guard requires loopback host, port 5432, exact database, a username and default search path. The test never creates/drops a database.

## 11. Live migration execution evidence

**LIVE_VERIFIED 2026-11-25.** The command `dotnet test tests/BuildZync.IntegrationTests/BuildZync.IntegrationTests.csproj --no-build --no-restore --filter FullyQualifiedName~M004MigrationAcceptanceTests.Fresh_migration_schema_constraints_and_repeat_are_verified --verbosity minimal` ran outside the sandbox with `BUILDZYNC_M004_APPROVED_DATABASE` equal to the exact target and a passwordless-to-command local connection string. It exited 0: **1 passed, 0 failed, 0 skipped**, duration 14 seconds. The test asserted zero initial user tables, 17 expected source migrations, zero initially applied migrations, then executed `BuildZyncDbContext.Database.MigrateAsync()`. All 17 IDs in §6 were applied. The CLI did not separately run the first upgrade; the opt-in test was the migration executor. Exact wall-clock start/end timestamps were not captured; no timestamp is invented.

## 12. Migration-history verification

Expected and actual: **17 ordered rows** in `public."__EFMigrationsHistory"`. A separate authenticated `psql -X -w` query compared every applied `MigrationId` with the 17 source filenames: **17 expected, 17 actual, 0 differences, 0 duplicates** (exit 0). First ID: `20261119093531_InitialIdentityOrganisationProject`; last: `20261124062256_AddOidcLoginAttempts`. The live test also asserted zero pending migrations. It refused to begin when user tables or extra user schemas were present.

## 13. Actual schema verification

Offline generated SQL contains 98 application `CREATE TABLE` statements, 317 `CREATE INDEX` statements and 289 `FOREIGN KEY` occurrences. Independent authenticated PostgreSQL catalog queries found **one user schema (`public`), 98 application tables, 1,186 application columns (885 marked NOT NULL; 137 with defaults), 99 PK constraints including EF history, 289 FKs, 32 check constraints, 416 indexes including 140 unique indexes**, and 17 history rows. No `vector` extension was enabled in this database. Representative live columns: `users.email varchar(180) NOT NULL`, `users.registered_at timestamptz NOT NULL`, `projects.id varchar(64) NOT NULL`, `projects.status varchar(32) NOT NULL`, with optional `projects.owner_user_id varchar(64)`. Catalog definitions confirmed `PK_users`, `PK_projects`, `FK_users_organisations_organisation_id`, `FK_projects_users_owner_user_id`, `IX_users_email` unique and `IX_projects_project_code` unique. A separately focused **read-only** `Existing_migrated_schema_matches_model_tables_columns_and_nullability` test exited 0 (1 passed): every mapped EF table name, column name and nullability matched the actual catalog; 17 history rows and 289 FKs were confirmed. This is stronger than object-count parity, but it does not assert every physical type/default/index definition against EF metadata. The 1,186 physical columns are compared with the current migration chain, not the proposed v3.2 dictionary's historical 1,180-column figure.

## 14. Constraint acceptance tests

**LIVE_VERIFIED.** The passing opt-in test inserted synthetic `users` rows inside a transaction and asserted PostgreSQL SQLSTATEs for duplicate PK (**23505**), duplicate email unique index (**23505**), invalid organisation FK (**23503**), and null required full name (**23502**). Savepoints isolated each expected rejection; the enclosing transaction was rolled back. A post-test query found `users_rows=0`. Assertions require the exact SQLSTATE, so an arbitrary SQL exception would fail the test. Representative EF mapping was exercised through `BuildZyncDbContext` migration/history APIs; a feature-entity CRUD mapping test is not claimed.

## 15. Repeat migration and idempotency

Offline idempotent script generated successfully, with history guards. The live test called `MigrateAsync` a second time and asserted unchanged 17-row history and zero pending migrations. A separate `dotnet ef database update --no-build --project src/BuildZync.Infrastructure --startup-project src/BuildZync.Api --context BuildZyncDbContext --connection <passwordless local M0-04 connection>` exited 0 and reported **“No migrations were applied. The database is already up to date.”** Before/after catalog fingerprint of column types/nullability/defaults, index definitions and constraint definitions was identical: `5801cb5010c01e702d8a574da5b333de`. History remained 17 rows; application tables remained 98. No Down/rollback or DROP operation was run.

## 16. EF model and snapshot consistency

`dotnet ef migrations has-pending-model-changes` exit 0; no model changes since latest migration. The snapshot remains source/model evidence, not physical database evidence. No new migration or snapshot edit was generated for M0-04.

## 17. Automated test architecture

`tests/BuildZync.IntegrationTests/M004MigrationAcceptanceTests.cs` includes offline exact-target checks, a catalog-based pristine-database guard and its pure decision logic, one opt-in fresh migration/constraint test and one opt-in **read-only** existing-schema parity test. The new guard suite supplies controlled catalog results without opening a database connection. It permits only built-in PostgreSQL catalogs, `information_schema`, the empty `public` namespace, and optional `plpgsql`; it rejects extra non-temporary schemas, other extensions, public relations, functions/procedures, types/domains, operators and related operator/text-search objects, collations, conversions, large objects, publications, replication origins, subscriptions, foreign-data wrappers/servers and migration history. The rejected-catalog path is tested to ensure the migration callback is never called. The live fresh test was not rerun during this guard-only change; prior live migration evidence remains historical and the new catalog SQL has not been independently exercised against PostgreSQL. Normal tests without explicit M0-04 opt-in variables perform no database writes.

## 18. Backend build and test results

On the final defect-resolution run, focused database-free `M004FreshDatabaseGuardTests` passed **34 / failed 0 / skipped 0**. `dotnet restore BuildZync.sln` exited 0. `dotnet build BuildZync.sln --no-restore` exited 0 with 0 warnings/errors. The ordinary full `dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal` passed **545 / failed 0 / skipped 6** (Domain 210, Application 171, Integration 164). The six skipped tests are four separate M1 PostgreSQL cases and the two M0-04 opt-in cases; the live cases were intentionally not run in this task. An initial sandboxed full-suite attempt had 15 failures caused by denied Windows Event Log writes; the authorized rerun passed. Previously reported focused live acceptance results (two separate passes) remain historical and were not repeated. The historical 511-pass default result is superseded by this new ordinary-suite count after 34 offline guard tests were added.

## 19. Security and safety verification

Offline guard tests reject missing/malformed connection, remote host, wrong port, protected database names, alternate search path, any name other than the exact authorized target, and unexpected catalog objects. No test logs credentials or connects to PostgreSQL. The live case required a separate explicit approval marker and checked authenticated database identity/version before migration. PostgreSQL authentication used the user's existing local pgpass mechanism; the credential file contents were not opened, copied or logged. Protected M0-02/Dev3 databases were visible only to a read-only inventory query and were not selected for writes. The initial sandbox-only no-password failure and one catalog query's Windows shell-quoting failure were resolved without database mutation.

## 20. Migration risks and resolutions

Fresh `Up` files contain only create/index/add-FK operations; no raw SQL, extension or destructive Up operation was detected. The complete chain, including the final OIDC migration, executed on PostgreSQL 19.0. FK/index and representative column checks passed. A first catalog SQL query failed because PowerShell native-argument quoting removed quoted history identifiers; the corrected read-only query was sent through psql stdin and passed. That failure did not indicate a migration defect. No migration was modified.

### Partial migration failure handling

EF Core does not guarantee that an entire multi-migration update is one transaction; earlier migrations may already be committed when a later migration fails. The opt-in test now reports `PARTIALLY_APPLIED - MANUAL REVIEW REQUIRED` when its post-failure, read-only history probe confirms one or more applied migration IDs, `MIGRATION_FAILED - MANUAL REVIEW REQUIRED` only when that probe succeeds and finds none, and `MIGRATION_STATE_UNKNOWN - MANUAL REVIEW REQUIRED` when the history probe itself fails. The diagnostic includes the exact authorized database name, last confirmed ID, first expected-but-unapplied migration when determinable, and exception type; it omits exception text and connection details. Offline tests cover all three history outcomes and verify that synthetic password text is not exposed. It stops; it does not retry, clean, recreate, alter migration history, or claim a transaction rolled back previously committed migrations. Treat any target that has entered migration execution—or failed a later acceptance assertion—as no longer fresh. Preserve it for review. Read-only follow-up may inspect `__EFMigrationsHistory` and PostgreSQL catalogs. A new rehearsal requires a separately authorized target and its own nonexistence preflight; never silently reuse a partial or completed target.

## 21. Rollback limitations

Every historical `Down` drops its objects and may lose data. Rollback is source-reviewed only, not tested. This task does not authorize migration rollback, database reset, DROP, TRUNCATE or automatic cleanup. Any rollback plan requires separate data-impact review and authorization.

## 22. Dev1 ownership and Dev2 dependencies

Dev1 owns canonical DbContext, migration ordering, review and final merge; Dev2 submits feature entity/configuration and schema proposals through the [database contract](../../03_contracts/database/database_contract.md). M0-04 checks the existing chain only. It does not choose M0-17 actor/ID policy, create B13 `company_ai_doc_chunks`, or approve new business schema. The [M0-17 handoff](M0-17_Dev1_to_Dev2_Backend_Implementation_Handoff.md) remains separate.

## 23. Acceptance evidence matrix

| Requirement | Expected evidence | Actual evidence | Status | Remaining work |
|---|---|---|---|---|
| Initial migration and manifest | Ordered source/EF IDs | 17 IDs, no duplicate; §6 | PASS | Review by owner |
| Clean database create and upgrade | Authenticated empty target, full migration history | Exact target absent before CREATE; empty after CREATE; 17 migrations applied and matched | PASS | Formal review |
| Replay/idempotent deployment | No-op repeat, stable history | Live second MigrateAsync and separate EF update no-op; stable catalog fingerprint/history | PASS | Formal review |
| FK/index smoke | Actual catalog and constraint behavior | 289 live FKs, 416 indexes, representative definitions; exact model/catalog table-column-nullability parity; SQLSTATE PK/unique/FK/NOT NULL checks | PASS | Physical type/default/index-definition parity remains optional follow-up |
| New pristine-target guard | Database-free catalog classifier tests; migration not invoked on rejection | 34 guard cases pass; catalog SQL itself was not rerun against PostgreSQL in this task | PASS (offline logic) | Live preflight against a separately authorized fresh target remains future evidence |
| Partial migration recovery | Failure status, applied-history evidence, stop/no-cleanup behavior | Pure failure-state cases cover partial, none and unknown history; no live migration failure was induced | PASS (offline reporting logic) | Preserve any future failed rehearsal target for manual review |
| Rollback limitations | Reviewed Down risk | Destructive Down documented, not executed | PASS | Owner review |
| Model/snapshot consistency | EF drift check | Exit 0; no changes | PASS | None for current source |
| Formal acceptance | Reviewed delivery and evidence | No PR/merge/approval | NOT_VERIFIED | Review and sign-off |

## 24. Remaining issues

The official M0-04 live technical gate has passed based on the prior live run. The current guard/reporting changes have offline regression coverage, but the strengthened catalog SQL has not been rerun on a new database. Remaining work is independent code review, commit/PR/merge and Dev1 formal acceptance. Table/column/nullability model-to-catalog parity is automated; exhaustive physical type/default/precision/index-definition parity is not. The retained database is for review only and must not be reused as a “fresh” target. Four M1 PostgreSQL cases require their own separately authorized target and are not M0-04 failures.

## 25. Final technical status

**M0-04 TECHNICALLY VERIFIED — FORMAL REVIEW PENDING.** Source/model/SQL, authenticated PostgreSQL 19 fresh migration, 17-row history, FK/index and transaction-contained constraint behavior, and no-op replay are verified. This is technical readiness, not a merged or formally accepted milestone.

## 26. Review and formal acceptance

| Field | Record |
|---|---|
| Dev1 reviewer / date | PENDING |
| Database target and explicit authorization reference | Exact target in §8; user authorized conditionally in this conversation on 2026-11-25; authenticated preflight passed before CREATE |
| Live execution log/history/catalog evidence | §11–15: fresh and read-only parity tests exit 0, 17 exact history IDs, 98 tables, all mapped columns/nullability, 289 FKs, 416 indexes, 4 SQLSTATE cases, stable replay fingerprint |
| Backend PR/merge | PENDING |
| Formal M0-04 acceptance | PENDING |

[architecture]: ../../02_architecture/backend/BuildZync_Shared_Backend_Full_Architecture_v1.0_Final_Package/BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md
[design]: ../../03_er/database-v3.2/BuildZync_Database_and_ER_v3.2_Final_Corrected.md
