# M0-17 — Dev1 → Dev2 backend implementation handoff

## 1. Handoff control and scope

| Field | Value |
|---|---|
| Version / date | 1.0 / 2026-11-25 |
| Status | **TECHNICAL HANDOFF PREPARED — DEV2 REVIEW PENDING** |
| Official M0-17 owners | Dev1 + Dev2 |
| Preparer | Dev3 (Sujeepan), acting as Dev1 for M0/M1, with Codex assistance |
| Working branches / HEADs | Backend `DEV01-M0-M1` / `532fa0757fb5ba9f3b282293b376700ad38f5653`; Second Brain `docs/m0-17-contract-readiness` / `1b14ae0ceb1be415042352bbf9b6993ad577a36f`; M0-17 work uncommitted |
| Authority | [official milestone register](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md), [source hierarchy](../../SOURCE_OF_TRUTH.md), [existing M0-17 evidence](M0-17_Shared_Contract_Freeze_End_to_End_Implementation_and_Acceptance.md), [D1–D13 proposals](M0-17_D1-D13_Proposed_Decisions_and_Approval_Package.md), [original approval requests][matrix] |

This is a receiver implementation guide, not a signed freeze. Dev2 has not acknowledged it. D1–D13 are **OPEN**. Backend paths below are relative to sibling `buildzync-backend-dotnet`. “Ready now” means safe feature-local work under existing source rules, not permission to expose unfinished production endpoints. The official M0-17 acceptance requires synthetic DTO parity, contract-owner approval and no accidental cross-tenant access; the last two gates are still incomplete.

## 2. Architecture and trust boundaries

```mermaid
flowchart LR
  A[Dev1 M1 session and identity foundation] --> B[Server-resolved actor and current membership]
  B --> C[Canonical User / Organisation / Project and status]
  C --> D[Dev1 M3 exact-version ACTIVE transition; pending]
  D --> E[Dev2 Active Project and Admin services; future real integration]
  E --> F[Dev3/4 Contractor and Supervisor; Dev5/6 Owner; Dev7 Admin]
  T[Dev1/Dev2 synthetic ACTIVE fixture; test-only] -. unit test input .-> E
  G[Dev1 single DbContext and ordered migrations] --> C
  G --> E
```

The synthetic path does not issue a session, persist a project, confirm an agreement or prove HTTP/DB tenant isolation. The real path requires Dev1's authenticated actor, approved status transition and Dev2's protected scoped query. Client route guards are never authority. [Permissions contract](../../03_contracts/permissions/permissions_matrix.md) is the source-backed access baseline; exact endpoint/field decisions still need review.

## 3. Existing backend components Dev2 must reuse

| Component / namespace | Exact backend path | Responsibility and Dev2 use | Maturity |
|---|---|---|---|
| `BuildZync.Infrastructure.Persistence.BuildZyncDbContext` | `src/BuildZync.Infrastructure/Persistence/BuildZyncDbContext.cs` | One canonical EF context; propose feature configuration to Dev1, do not fork context/snapshot | Implemented; live M0-17 schema acceptance not run |
| Canonical User, Organisation, Project | `src/BuildZync.Domain/Modules/Identity/User.cs`; `src/BuildZync.Domain/Modules/Organisations/Organisation.cs`; `src/BuildZync.Domain/Modules/Projects/Project.cs` | Reuse established string persistence IDs; do not duplicate entities | Implemented |
| `BuildZync.Domain.Common.ActorContext`, `ActorRole`, `ProjectLifecycleStatus` | `src/BuildZync.Domain/Common/ActorContext.cs`; `src/BuildZync.Domain/Common/ActorRole.cs`; `src/BuildZync.Domain/Common/ProjectLifecycleStatus.cs` | Active/Admin domain-policy input; require server mapping and current grants for production | Implemented type; D1/D2 mapping OPEN |
| `BuildZync.Application.Identity.ActorContext`, `IBuildZyncSessionBoundary`, `IPermissionHook` | `src/BuildZync.Application/Identity/AuthenticationFoundation.cs` | Dev1 auth interfaces; do not treat unconfigured adapters or caller claims as real login | Foundation/fail-closed; live M1 pending |
| `IActiveProjectReadClient.GetSnapshotAsync` | `src/BuildZync.Application/Abstractions/IActiveProjectReadClient.cs` | Unit-test read port accepts `Guid projectId` and Domain actor; future real adapter needs approved ID/session mapping | Test-port contract, not live API |
| `ActiveProjectSyntheticFixture`, `SyntheticFixtureIds`, `SyntheticActorAccess` | `src/BuildZync.Application/TestSupport/` | Stable Colombo Villa graph, Owner/PM/Supervisor/current synthetic grants; consume in isolated unit tests | Test-only |
| `FakeActiveProjectReadClient` | `src/BuildZync.Application/TestSupport/FakeActiveProjectReadClient.cs` | Reads default graph or custom projects with explicit trusted access directory; deny missing/current-grant failures; withhold Supervisor contract value | Synthetic application-policy evidence only |
| `SyntheticFixtureEnvironment`, `AddDev2SyntheticActiveFixtures` | `src/BuildZync.Application/TestSupport/SyntheticFixtureEnvironment.cs`, `src/BuildZync.Application/DependencyInjection/Dev2ModuleServiceCollectionExtensions.cs` | Flag permits fixture only in Development/Testing; Staging/Production reject even when enabled | Implemented/tested guard |
| `ActiveProjectSnapshotDto`, `MoneyAmountDto`, `ApiProblem` | `src/BuildZync.Contracts/Modules/ActiveProject/ActiveProjectSnapshotDto.cs`, `Common/MoneyAmountDto.cs`, `ApiProblem.cs` | Use as test/mock reference; resolve D5/D6/error shape before production clients bind | DESIGN_PROPOSED, not frozen |
| Active/Admin endpoint skeletons | `src/BuildZync.Api/Endpoints/ActiveProject/ActiveProjectEndpointExtensions.cs`, `AdminGovernance/AdminGovernanceEndpointExtensions.cs` | 501 placeholders; anonymous `/modules` 200 exposure needs D4 review. Do not treat as protected feature APIs | Skeleton / exposure OPEN |
| Schema submission and tenant test plan | `docs/database/schema-change-submission.md`, `docs/test-plans/m0-17-postgres-tenant-acceptance.md` | Submit entity/DDL proposal; implement isolated real-denial cases with Dev1 | Governance docs; seven live cases NOT_RUN |

The current M0-17 backend changes are **uncommitted**. Dev2 should consume a reviewed merged revision for shared-file integration under [Git workflow rules](../../04_rules/git_workflow/git_workflow_rules.md); feature-local code and isolated unit tests can be prepared earlier. No implementation exists here for a real M3 activation service or Dev2's M4–M8 business modules.

## 4. Dev2-owned official tasks and dependency order

The following IDs and task names are from the [official milestone register](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md). Rows list a useful dependency path, not every milestone task; the register remains authoritative for complete assignment.

| Official task | Dev2 backend responsibility | Shared prerequisite / decision | Acceptance test evidence |
|---|---|---|---|
| M0-08 — Active Project module skeletons | Planning, field ops, procurement, docs, finance, decisions, handover skeletons | Dev1 solution; D3/D4/D5 | Compile without auth provider; no public business bypass |
| M0-09 — Admin governance feature modules and contracts | Consume Dev1 identity/MFA; metadata-only Admin projections | D1/D2/D4/D10 | Fake-principal permissions and forbidden commercial fields |
| M0-10 — synthetic ACTIVE project fixtures | Provide assigned Owner/PM/Supervisor and fake clients | D8/D9; fixture guard | Stable IDs; no Production fixture registration |
| M0-17 — first contract freeze (joint Dev1+Dev2) | Review shared role/tenant/ACTIVE/API/data/test split | D1–D13 | Parity, owner approval, tenant denial |
| M1-08 — governance authorization tests | Consume Dev1 roles; define Admin read/write metadata | D1/D2/D10 | Owner/Contractor/Admin isolation; metadata-only |
| M3-08 — activation event/contract and realistic ACTIVE seed (joint) | Consume Dev1 exact-version activation contract | D7/D8/D9 | Stable project ID; real activation-to-execution smoke |
| M4-01 — WBS hierarchy | Implement project-scoped hierarchy/order/dependencies | M3-08, D3/D9 | No cycles, cross-project or invalid parent links |
| M4-03 — staff invite and Supervisor scope | Implement assignment/revocation checks | M1 identity, D1/D2/D9 | Unassigned/revoked Supervisor denied |
| M4-04 — role-specific projections | PM/Supervisor/Owner views | D5/D6/D9 | Private wages/rates/costs absent from forbidden views |
| M4-11 — schema changes (joint Dev1+Dev2) | Submit WBS/assignment config to Dev1 | D3; DB contract | Reviewed ordered migration and clean upgrade |
| M5-01 — daily log draft/submit | Assigned-site/project reports | M4 assignments, D9 | Role/state/actor scope; no worker login |
| M5-03 — PM review/return/publish | Separate submit/review/publish state | M5-01; status contract | Reviewed ≠ Published; stale version denied |
| M5-04 — Owner published-only reads | Filtered progress/evidence projection | M5-03; D9 | Unpublished/private data absent |
| M5-13 — field-to-Owner integration (Dev2+Dev4+Dev6) | Real ACTIVE + session-backed flow | M3-08, M4/M5; D9/D12 | DB, cross-tenant 403, corrections/audit |
| M6-01 — procurement/PO | PM approvals and supplier external records | M4 access, D3/D9 | Supplier no login; status/role negatives |
| M6-08 — milestone/variation claims | Claim eligibility/versioning | D5/D6/D9 | No duplicate source, eligible amount only |
| M6-12 — formal variations | Exact-version Owner decision and once-only baseline | D6/D9; shared statuses | Stale/unauthorised/duplicate application denied |
| M6-20 — three-surface integration (Dev2+Dev4+Dev6) | Procurement, GRN, finance, docs integration | M6 feature contracts; D12 | Real DB, partial money, role/revision negatives |
| M6-21 — finance schema review (joint Dev1+Dev2) | Propose types/tax/rounding and DTO changes | D6; Dev1 migration authority | Fresh migration and LKR minor-unit parity |
| M7-02 — verification decisions | Admin evidence queue/decision/audit | Dev1 identity/MFA, D10 | Evidence and state/audit negatives |
| M7-03 — suspension/reactivation | Governance policy handlers | D1/D2/D10 | Invalid target, unauthorised Admin, suspended staff |
| M7-04 — Admin registry | Metadata-only bounded projection | D4/D5/D9 | Private quotes/wage/Vault/chat/finance excluded |
| M7-10 — Admin MFA integration (joint Dev1+Dev2+Dev7) | Protected governance decision | M1 session, D10/D12 | Persisted audit, no commercial authority |
| M8-01 — handover package | Versioned PM publication/Owner view | M5/M6 state and permissions | Upload ≠ publish; rejected revision/private docs |
| M8-04 — handover to Completed | Guarded state transition | Shared status policy, D9 | No premature COMPLETE; immutable audit |
| M8-11 — high-risk regression (joint Dev1+Dev2) | Concurrency/money/tenant/media checks | M4–M8 and all relevant decisions | Cross-tenant 403, duplicate proof, audit |

Other Dev2-owned M4–M8 tasks remain in the official register and must be read when starting their feature. M2 is predominantly Dev1 pre-active work (M2-01 to M2-05); M2-12 AI Vault is Dev1-owned. Dev2 should not reassign these tasks or start real ACTIVE data before M3-08.

## 5. Data, entity and migration ownership

| Data family | Dev1 foundation | Dev2 contribution | Gate |
|---|---|---|---|
| User, Organisation, membership, Project, lifecycle | Canonical entities, IDs, authentication and shared status | Consume via approved interfaces; never duplicate | D1–D3, D7, D10 |
| WBS, staff assignment, site, procurement, finance, docs, Admin | Review IDs, FKs, tenancy, audit, EF context and order | Propose feature entities/configuration and behavior tests | Feature policy + Dev1 schema review |
| EF migration files and snapshot | Single migration coordinator and merger | Submit schema change with entity/config, data/backfill and tests | [database contract](../../03_contracts/database/database_contract.md), [submission template][schema] |
| Money and status wire values | Review shared serializer and physical types | Propose per-feature DTO and validation | D5/D6 + source contract sign-off |
| B13 AI chunk/vector schema | Dev1 coordinates after model/dimension/index policy | Defer Active AI persistence | D13 separate approval |

No Dev2 feature may introduce a second DbContext, parallel snapshot, duplicate User/Organisation/Project, cross-project FK or unchecked migration. Use one canonical `projectId` from draft through ACTIVE and handover. DB v3.2 is a design dictionary; actual migrations determine current schema. Submit proposed table/column/index/tenant key, required permissions, FK, upgrade/backfill, rollback risk and test plan to Dev1; Dev1 reviews and produces an ordered migration on an approved disposable target. Do not run migrations against a shared developer DB.

## 6. API/DTO integration and initial freeze candidate

The [v2.4 endpoint register][register] has **271 unique operations: 10 typed design candidates, 261 provisional** (264 core, 4 conditional private-link, 3 conditional AI). A typed marker is not approval. The [OpenAPI YAML][yaml] and [API index](../../03_contracts/api/api_contract_index.md) are design references until a per-feature freeze. The ten typed design candidates are seven Dev1 Google/linked-identity operations, `POST /v1/contractor/projects/{projectId}/claims` (Dev2), `GET /v1/ai/jobs/{jobId}` and `POST /v1/contractor/company/ai-vault/query` (AI). The initial Dev1→Dev2 ACTIVE read/activation boundary is **not** thereby a frozen live DTO.

| Priority / route | Owner | Request/response status | Security and remaining review |
|---|---|---|---|
| P0: M1 Google exchange and session-bound actor | Dev1 | Typed design candidate; `GoogleExchangeRequest/Result` | D1/D2/D10, proof/null/error mapping, no account merge by email |
| P0: M3-08 activation handoff and Dev2 scoped ACTIVE read | Dev1 + Dev2 | Provisional; `ActiveProjectSnapshotDto` is DESIGN_PROPOSED mock | D5/D7/D9; exact ID/status, project membership, forbidden fields, error/404/403 |
| P0: M0/M1 Admin MFA and Dev2 metadata boundary | Dev1 + Dev2 | Provisional skeleton; `/modules` unregistered | D4/D5/D10; no anonymous governance exposure without review |
| P1: `POST /v1/contractor/projects/{projectId}/claims` | Dev2 | Typed design candidate, not frozen | D5/D6; claim minor units, idempotency, roles, state |
| P2: AI jobs and Vault query | Dev1/Dev2 per milestone | Typed design candidates, not launch approval | D13, company ACL and AI policy; defer from first freeze |

For every operation Dev2 implements, record method/path, schema ref, required/nullable fields, canonical IDs, status/error shape, auth/role/org/project scope, idempotency, pagination/version and owner approval. `ApiProblem.Code` and OpenAPI error naming differ; do not assume parity. Source-sync verification exists in `scripts/verify-m0-17-openapi-source.ps1` for a selected Google request; run it against authoritative sibling YAML in CI and review remaining fields manually. No external client parity was executed.

## 7. Security rules Dev2 must enforce server-side

| Actor | Required current scope | Deny examples / projection |
|---|---|---|
| Project Owner | Active account, owned canonical Project and appropriate state/version | Owner B project, rival private quotation, PM internal wage/rate, unpublished evidence |
| Contractor PM | Active account, current organisation membership and project participation/grant | Other firm's project/tender, stale membership, suspended account |
| Assigned Site Supervisor | Invited identity, active membership and **current** project assignment/grant | Unassigned/revoked project, PM decision, contract amount/internal cost, impersonation |
| Platform Admin | Privileged account + server-verified MFA and governance permission | No default commercial Project snapshot, Vault, chat, private quote or wage data; metadata only |
| Anonymous / worker / supplier | Public-only route where explicitly approved | No protected project access; worker/supplier are records, not login roles |

The [permissions matrix](../../03_contracts/permissions/permissions_matrix.md) governs source-backed distinctions; detailed field/endpoint exceptions remain open. Check current account, membership, project relationship, record state/version and field classification at each protected read/write. Organisation membership alone is insufficient for project access. Test two existing projects, cross-org grant reuse, revoked grants, suspended actor, wrong role, unassigned Supervisor, forbidden Admin projection, unpublished Owner data and no cross-tenant response fields. A synthetic fake denial is only unit evidence. Real service + HTTP + disposable PostgreSQL tests are required for production security claims; seven M0-17 live cases remain **NOT_RUN**.

## 8. ACTIVE synthetic fixture: immediate test use and later real handoff

`ActiveProjectSyntheticFixture.ColomboVilla` has stable `SyntheticFixtureIds` for Project, Organisation, Owner, PM, Supervisor and milestones. `LifecycleStatus` is `Active`. It is a synthetic example, not evidence of completed dual-signature activation. Construct `FakeActiveProjectReadClient()` for its default graph; for custom projects use `FakeActiveProjectReadClient(projects, trustedAccessDirectory)`. The project-only constructor deliberately fails closed. Never build authority from a caller's `AssignedProjectIds` alone. The fake requires current synthetic account/role/membership/project grant and matching project participant; Supervisor receives `ContractValue = null`.

Run isolated tests in Development/Testing with explicit fixture flag. `SyntheticFixtureEnvironment` refuses Staging/Production even with the flag. No fixture is registered as a production auth provider. Dev2 should acknowledge graph semantics, add own Active consumer tests, then replace this test path with an approved M3-08 real activation handoff preserving the canonical Project ID and permission checks.

## 9. Implementation sequence and approval gates

| Category | Work Dev2 can perform | Required exit evidence |
|---|---|---|
| **READY TO IMPLEMENT NOW** | Feature-local M0-08/M0-09 skeleton/domain tests; metadata redaction policy tests; M0-10 synthetic consumer tests; schema proposals (without migration); existing shared-source contract review | Compile, unit negatives, no production fake registration, Dev1 shared-file review |
| **READY FOR PROTOTYPE OR TEST-ONLY IMPLEMENTATION** | ACTIVE fixture consumers, proposed DTO adapters, isolated WBS/field/finance behavior tests without real auth/DB | Clearly marked synthetic; custom trusted grants; no public API/security claim |
| **REQUIRES CONTRACT REVIEW** | Actor/role/ID translator, money/error/wire names, M3 activation, production skeleton route policy, first API freeze, test split, consumer alignment | D1–D12 selected option and owner evidence; source contracts updated |
| **BLOCKED FOR PRODUCTION** | Real protected Dev2 handlers before session/tenant enforcement; anonymous unregistered module exposure acceptance; financial write contract; B13 AI schema/enablement | Approved policies, live HTTP/DB security, reviewed migrations, Dev2/owner sign-off |

The sequencing is: (1) acknowledge this packet and open D1–D13 questions; (2) prepare feature-local tests and schema proposals; (3) resolve identity/session/role/ID and D4 exposure; (4) freeze the first named API/DTO/error/money subset; (5) Dev1 delivers real M3-08 activation and approved disposable test target; (6) Dev2 implements protected Active/Admin services and projection negatives; (7) Dev1/Dev2/consumers execute real cross-module and frontend checks; (8) record approvals and merge through normal review.

## 10. Integration dependency and evidence matrix

| Task | Dev1 prerequisite | Dev2 responsibility | Decision | Current status | Acceptance evidence |
|---|---|---|---|---|---|
| M0-08/09/10 | Solution, canonical entities, fixture guard | Skeletons, Admin projections, fixture graph | D1–D4, D8 | Synthetic/partial | Unit isolation and no production fake |
| M0-17 | Decision and shared contract packet | Co-review and acknowledge | D1–D13 | OPEN | DTO parity, owner approval, tenant denial |
| M1-08 | M1 session/role context | Governance auth tests | D1/D2/D10 | Pending real session | Protected HTTP role negatives |
| M2-01–05 | Dev1 pre-active Project/quote | Consume contract only; no Dev2 reassignment | D3/D5/D6 | Dev1 future work | Stable Project ID and approved DTO |
| M3-08 | Dev1 M3-03 exact-version ACTIVE event | Real Active seed/consumer smoke | D7–D9 | Synthetic only | Stable ID, activation-to-execution DB smoke |
| M4-03/04/11 | M3 ACTIVE + migration governance | Assignment/projection/schema proposal | D3/D9 | Not implemented | Revocation, privacy, clean migration |
| M5-01/03/04/13 | Real assignment and session | Field publication/Owner projection | D9/D12 | Not implemented | 403, state, DB and audit |
| M6-01/08/12/20/21 | Money/status decision and reviewed schema | Procurement, claims, variations, integration | D5/D6/D9 | Not implemented | Race, exact-version, LKR, role tests |
| M7-02/03/04/10 | Dev1 MFA/session | Admin governance and metadata | D4/D10/D12 | Skeleton only | MFA, audit, forbidden commercial fields |
| M8-01/04/11 | Approved completion policy | Handover and high-risk regression | D9/D11 | Not implemented | No premature COMPLETE; tenant/revision audit |

## 11. Repository verification and Dev2 review checklist

Use the backend repository root for safe source checks:

```powershell
dotnet restore BuildZync.sln
dotnet build BuildZync.sln --no-restore
dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify-m0-17-openapi-source.ps1 -YamlPath ..\buildzync-second-brain\02_architecture\api-contracts\v2.4\BuildZync_Final_Shared_API_Contract_v2.4_Corrected\BuildZync_API_v2.4\BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml
```

Last reported verification of current uncommitted M0-17 code: build 0 warnings/errors; **500 passed, 0 failed, 4 skipped** (separate M1 PostgreSQL cases). This handoff is documentation-only and did not rerun tests. Do not count skipped cases as passed. The YAML sync checks selected candidate content, not all 271 operations. For future live tests use an explicitly approved disposable target and follow `docs/test-plans/m0-17-postgres-tenant-acceptance.md`; never point destructive tests at a shared developer database.

- [ ] Dev2 reads [official M0-17 scope](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md), [existing end-to-end evidence](M0-17_Shared_Contract_Freeze_End_to_End_Implementation_and_Acceptance.md), [D1–D13 package](M0-17_D1-D13_Proposed_Decisions_and_Approval_Package.md) and [original requests][matrix].
- [ ] Dev2 records agreement or corrections for fixture graph, actor/role/ID boundaries, first API freeze, Dev2 task order and test split.
- [ ] Dev2 reviews D4 anonymous skeleton exposure, D7 activation, D9 tenant evidence and D10 session consumption with Dev1; escalate product/legal/finance questions to actual owner.
- [ ] Dev2 submits feature schema proposals to Dev1; no parallel migration edits.
- [ ] Dev2 supplies protected-handler, HTTP and disposable-DB negative evidence plus client contract review where relevant.
- [ ] Dev1 and Dev2 attach decision approvals, contract versions, test commands/results and PR references; only then change decision states.

Dev2 acknowledgement: **PENDING**. Reviewer name/date/reference: **PENDING**. Product/Architecture sign-off: **PENDING**. No PR, merge or formal M0-17 acceptance is claimed.

[matrix]: ../../../buildzync-backend-dotnet/docs/m0-17-approval-matrix.md
[schema]: ../../../buildzync-backend-dotnet/docs/database/schema-change-submission.md
[register]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Complete_Endpoint_Register.csv
[yaml]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml
