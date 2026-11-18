# BuildZync — Shared Implementation Contracts (`03_contracts`)

**Document set:** v1.0 — 18 November 2026  
**Purpose:** concise, reviewable cross-application contract index for the BuildZync Second Brain.  
**Status:** **Design handover / development baseline — not evidence of approved policies, implemented endpoints, executed migrations, or passed tests.**

## 1. Why this folder exists

BuildZync has three clients (Owner Flutter, Contractor Angular **including restricted Site Supervisor**, separate Platform Admin Angular), one shared ASP.NET Core backend and PostgreSQL. Seven developers implement separate features in parallel. These files define **how those features connect** and what must be approved before an interface is considered frozen. They do **not** replace the complete BRD, URS, database data dictionary or 271-operation API specification.

| File | Contract covered | Change coordinator |
|---|---|---|
| [`api/api_contract_index.md`](api/api_contract_index.md) | API inventory, request/response requirements, maturity, protocol, contract freeze, test expectations | Dev1 (foundation/pre-active), Dev2 (active/Admin); shared review |
| [`database/database_contract.md`](database/database_contract.md) | PostgreSQL/EF Core baseline, entity ownership, controlled migrations, seed and schema-test procedure | **Dev1 — sole migration coordinator**; Dev2 submits feature configurations |
| [`authentication/authentication_contract.md`](authentication/authentication_contract.md) | Google OIDC, credentials, MFA, sessions, user identity vs authorisation, test seams | **Dev1**; Dev3/Dev5/Dev7 consume |
| [`permissions/permissions_matrix.md`](permissions/permissions_matrix.md) | Least-privilege role/action/visibility matrix, project isolation, privileged admin limits | Dev1 infrastructure + **Dev2 active/Admin feature policies** |
| [`shared_statuses/status_transition_contract.md`](shared_statuses/status_transition_contract.md) | Domain lifecycle transitions, actor gates, publication, finance and idempotency | Dev1 pre-active + Dev2 active/Admin modules |

## 2. Sources actually used

1. `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md` (17 Nov 2026).
2. Corrected Project Owner, Contractor/PM, and Admin URS v2.2; restricted Supervisor URS v2.1 where not superseded.
3. `BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md`, `BuildZync_API_v2.4_Complete_Endpoint_Register.csv`, `BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml` (17 Nov 2026).
4. `BuildZync_Database_and_ER_v3.2_Final_Corrected.md`, 98-row table inventory and foreign-key/money mapping CSV (17 Nov 2026).
5. Corrected UI/UX handovers v2.1; `07_IA_Permissions_Conceptual_Data_Traceability_v2.1.docx`; current `06_workflows/` reference documents.
6. `BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md` and **latest team decisions**: Dev1 owns all database migrations; Dev2 owns Admin governance backend; Dev3/5 own respective frontend bootstraps; Dev2/4/6 build auth-independent feature slices using contracts/fixtures until live auth is available.

### Authority / disagreement rule

Business scope and mandatory/forbidden operations are decided by the latest approved product decision and corrected BRD/URS. API v2.4 and DB v3.2 are **design candidates**, not auto-approved runtime truth. Check the actually merged OpenAPI, EF migrations and repository tests for implemented behavior. Record conflicts, obtain owner approval and update *both* relevant contracts rather than silently choosing one. In particular, an older workflow document describes Admin backend under Dev1; **current agreed ownership is Dev2**, with Dev1 retaining identity/MFA and DB foundations.

## 3. Contract maturity legend

| Label | Meaning | Permitted use |
|---|---|---|
| `SOURCE_RULE` | Business rule established in corrected BRD/URS | Apply to design and tests |
| `DESIGN_PROPOSED` | Schema, endpoint, protocol, or status shape proposed in v2.4/v3.2 | Typed mocks/feature design; no claim of signed-off schema |
| `OPEN_POLICY` | Business/legal/security/finance decision unresolved | Block dependent production action; never invent values |
| `FEATURE_GATED` | Planned scope with incomplete approved UX/security contract | Keep disabled in production until approved |
| `IMPLEMENTED_VERIFIED` | PR merged, matching schema/API deployed to test DB, tests passing | Only mark after real evidence; **none are asserted in this package** |

## 4. Freeze one feature at a time (M0 through M8)

1. **Feature contract draft:** reference BRD/URS use-case/screen, API route and method, exact DTO JSON schema, roles/scopes, object states, DB relationship, test fixture, expected errors.
2. **Backend review:** Dev1 validates shared identity, migrations and common status primitives; Dev2 validates active and Admin governance semantics where relevant.
3. **Consumer review:** Dev3/4/5/6/7 verify one shared DTO version against their Angular/Flutter models and screen behavior.
4. **Freeze & publish:** record contract ID, owner, revision, source references, approved fields, actor permission and migration compatibility; use explicit change notes for breaking changes.
5. **Build/unit tests in parallel:** mocks and seeded ACTIVE projects are **dev/test only**; they may not bypass production authorisation.
6. **Real integration:** verify UI → API → DB, negative roles, stale versions, tenant leakage, idempotency and regression. A mock UI is not a feature `DONE`.

## 5. Non-negotiable boundaries

- **No extra applications/roles:** 3 clients; Supervisor restricted inside Contractor Web; workers/suppliers no accounts; Site Engineer feature-gated.
- **No early project activation:** tender invite acceptance, quote selection or one-sided agreement confirmation never activates a project.
- **No Owner draft leakage:** PM explicitly publishes before Owner sees daily reports, task evidence or drawings; Owner acceptance is another step.
- **No bank transfer execution:** BuildZync records external payment evidence and PM bank verification only.
- **No implicit Admin data access:** governance metadata only by default, not Contractor vault/rates, private chats or bank slips.
- **No autonomous AI contract approvals:** outputs are advisory drafts, subject to normal review and authorisation.
- **No ad-hoc EF migrations:** Dev1 owns one reviewed ordered migration stream.

## 6. Required cross-repo verification record

For each frozen feature, record the following in the team coordination log (not in these static source references):

```text
Feature ID / owning milestone:
Source URS screen & use case:
Backend owner / frontend consumer(s):
Method + path + exact DTO revision:
DB schema migration revision + checksum (if changed):
Role / organisation / project policy version:
Status transition table revision:
Fixture and unit-test identifiers:
API contract / integration / negative-test evidence:
Merged PR / commit SHA:
Approval status / outstanding policy decisions:
```

**Security note:** This is a *repository-ready design document pack*. Do not check in credentials, tokens, key material, production personal details or bank records.
