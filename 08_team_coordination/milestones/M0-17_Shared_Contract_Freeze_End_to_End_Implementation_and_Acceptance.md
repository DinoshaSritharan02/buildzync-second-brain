# M0-17 — Shared Contract Freeze: End-to-End Implementation and Acceptance

## 1. Document Control

| Field | Record |
|---|---|
| Project / milestone | BuildZync / M0 — Shared Foundation |
| Task | M0-17 — Shared Contract Freeze & Integration Readiness |
| Version / verification date | 1.1 / 2026-11-25 (pre-commit defect fixes) |
| Status | PARTIALLY VERIFIED — BLOCKERS REMAIN |
| Official owners | Dev1 + Dev2 |
| Actual contributor | Dev3 (Sujeepan), acting as Dev1 for M0/M1; assisted by Codex |
| Backend | `buildzync-backend-dotnet`, branch `DEV01-M0-M1` |
| Backend starting HEAD | `532fa0757fb5ba9f3b282293b376700ad38f5653` — committed M0-02; M0-17 changes remain uncommitted |
| Second Brain | `buildzync-second-brain`, isolated branch `docs/m0-17-contract-readiness` |
| Documentation starting HEAD | `1b14ae0ceb1be415042352bbf9b6993ad577a36f` — committed M0-02 log update |
| Reviewers / approval / PR / merge | NOT_RECORDED for this M0-17 change; sign-off fields in §26 |
| Authority | [Source of truth][truth], [milestone register][milestones], [existing D1–D13 approval requests][decisions] |

`CODEX_VERIFIED` means source inspection or an actual command executed during this task. `USER_VERIFIED` means supplied historical environment evidence. `NOT_RUN` identifies checks not executed. A green test is not owner approval. Backend links below assume sibling repository checkouts; no new commit or PR reference is invented.

**Receiver navigation (2026-11-25):** This end-to-end evidence reference is supplemented by the [D1–D13 proposed decisions and approval package](M0-17_D1-D13_Proposed_Decisions_and_Approval_Package.md) and the [Dev1 → Dev2 backend implementation handoff](M0-17_Dev1_to_Dev2_Backend_Implementation_Handoff.md). Both are review documents: every D1–D13 decision remains OPEN, Dev2 acknowledgement is pending, and neither document changes this reference's partial acceptance status.

## 2. Executive Summary

M0-17 establishes the first shared contract boundary so pre-active work owned by Dev1 can be consumed by Dev2's Active Project modules without different identities, accidental tenant access or falsely frozen provisional DTOs.

The backend already had two actor representations, a canonical EF model, fail-closed session/permission interfaces, a synthetic ACTIVE project and an in-memory read port. This task strengthened that existing test harness: current synthetic account state, organisation membership, project grants and participant identity are checked independently of caller claims. Supervisor contract amounts are withheld. It added versioned JSON compatibility checks, selected OpenAPI design-candidate checks, DI isolation tests and adversarial regression cases.

The resulting solution builds with zero warnings/errors and has **500 passed / 0 failed / 4 skipped** tests. Three targeted security tests demonstrably fail against the original client and pass against the corrected client. This is synthetic application-policy evidence. It is not authenticated HTTP/PostgreSQL tenant-security acceptance.

All **D1–D13 remain OPEN**. The API inventory still has **271 operations: 10 typed design candidates and 261 provisional**. No owner signed a freeze, no consumer repository was tested, and no real activation workflow was enabled. M0-17 is therefore not formally accepted.

## 3. Scope and Non-Scope

| Included | Boundary |
|---|---|
| Shared role, tenant, identity and status reconciliation | Record current representations and source rules; do not choose unsigned mappings |
| Synthetic ACTIVE fixture and read port | Deterministic, auth-independent test infrastructure; no persisted project or real session |
| Candidate DTO compatibility | C# serialization, versioned JSON and one selected v2.4 request component |
| Security and dependency isolation | Actual fake-client decisions, current synthetic grants, negative tests, no default/Production fake registration |
| Dev1–Dev2 handoff and data ownership | Explicit provider/consumer obligations and ordered migration review |
| Decision-ready gap register | Prioritise typing/approval before live integration |

Excluded: completing M1 authentication/onboarding, all M2 tender/quotation handlers, M3 dual-confirmation activation, Dev2's full execution workflows, all 271 APIs, production authorization implementation, new migrations, real tenant data changes and cross-language client certification. B13/Company AI Vault model, dimension and chunk-table decisions remain separate.

## 4. M0-17 Official Acceptance Requirements

Source: `08_team_coordination/milestones/BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md`, M0-17 row.

> Define first contract freeze: role/tenant scopes, Project ACTIVE fixture, OpenAPI v2.4 gaps to type before live feature work, data ownership and minimal test harness.

Acceptance evidence:

> Synthetic DTO parity checks, contract owner approval, no accidental cross-tenant access.

These are the three task acceptance gates evaluated in §22. The broader **M0 integration / exit gate** additionally calls for a fresh migrated database, builds of all four application codebases, agreed ID/status/DTO conventions and typed fixture/CI execution. This backend task does not establish those milestone-wide results. A proposed v3.2 schema is not production schema approval.

## 5. Source-of-Truth Hierarchy

| Source inspected | Maturity / governing use |
|---|---|
| [SOURCE_OF_TRUTH.md][truth], [00_START_HERE.md][start] | Authority hierarchy and working assignments; filenames containing “Final” do not prove approval |
| [Master BRD v2.2][brd], [Owner URS v2.2][owner], [Contractor URS v2.2][contractor], [Supervisor URS v2.1][supervisor], [Admin URS v2.2][admin] | Product/role/privacy rules; explicit legal, finance and security policies remain OPEN |
| [Authentication contract][auth] | SOURCE_RULE for identity distinctions; technical session/OIDC shape remains DESIGN_PROPOSED |
| [Permissions matrix][permissions] | Source-backed ownership, membership, assignment, publication and commercial-data denials; detailed capabilities still need review |
| [Status/transition contract][statuses] | Source-backed transition distinctions; example enum literals are not automatically final wire values |
| [API index][api-index], [v2.4 developer guide][api-guide], [endpoint register][api-register], [OpenAPI][openapi] | Route/design references; 10 typed candidates, 261 provisional; no approval implied |
| [API validation report][api-validation], [security test matrix][api-tests] | Specification evidence; the matrix's 47 scenarios remain marked NOT_EXECUTED in that source, not 47 executed tests |
| [Database contract][db-contract], [DB/ER v3.2][db-design] | Proposed schema and sole Dev1 migration coordination; not live database evidence |
| [Shared Backend Architecture][backend-architecture] | Modular-monolith design, shared infrastructure, role-specific projections |
| [Overall architecture package README][overall], [backend module diagram source][overall-modules], [trust/projection diagram source][overall-trust] | Actual available package material inspected. The complete architecture Markdown advertised in the README/source register is absent locally; its full prose could not be read |
| [Backend rules][backend-rules], [Git workflow][git-rules], [agent rules][agent-rules], `04_rules/AGENTS.md`, `04_rules/global/global_rules.md` | Task ownership, review/merge and test-evidence rules |
| [Decision register][decision-register], [D1–D13 requests][decisions] | No approval entries/signatures found; all 13 requests OPEN |
| Backend source and tests at the recorded HEAD plus current diff | Implementation/test evidence only; cannot overrule unsigned product/API decisions |

Source conflicts stay explicit: actor Guid/string IDs, role labels, three money shapes, error extension naming, provisional signature semantics and the missing overall-architecture prose. Current source-of-truth assignments govern Dev1/Dev2 ownership; older task suggestions do not silently reassign modules.

## 6. Existing Backend Architecture

| Layer / integration point | Actual path and responsibility |
|---|---|
| Domain actor and status primitives | `src/BuildZync.Domain/Common/ActorContext.cs`, `ActorRole.cs`, `ProjectLifecycleStatus.cs` |
| Persisted identity/project model | `src/BuildZync.Domain/Modules/Identity/User.cs`, `Modules/Organisations/Organisation.cs`, `Modules/Projects/Project.cs`; canonical EF IDs are strings |
| Session-side actor and fail-closed permission hook | `src/BuildZync.Application/Identity/AuthenticationFoundation.cs`; separate string-ID actor, `DenyByDefaultPermissionHook`, unconfigured session/MFA interfaces |
| Existing Active read port | `src/BuildZync.Application/Abstractions/IActiveProjectReadClient.cs`; Guid project ID plus Domain actor |
| Synthetic graph / fake | `src/BuildZync.Application/TestSupport/ActiveProjectSyntheticFixture.cs`, `SyntheticFixtureIds.cs`, `FakeActiveProjectReadClient.cs` |
| Shared DTOs | `src/BuildZync.Contracts/Modules/ActiveProject/ActiveProjectSnapshotDto.cs`, `Common/MoneyAmountDto.cs`, `MoneyWire.cs`, `ApiProblem.cs` |
| Current Google request/response DTOs | `src/BuildZync.Contracts/Modules/Identity/GoogleAuthDtos.cs` |
| Composition | `src/BuildZync.Application/DependencyInjection/Dev2ModuleServiceCollectionExtensions.cs`, `src/BuildZync.Api/Program.cs` |
| EF model / registration | `src/BuildZync.Infrastructure/Persistence/BuildZyncDbContext.cs`, `DependencyInjection/BuildZyncPersistenceRegistration.cs`; one context and one snapshot |
| API adapters | `src/BuildZync.Api/Endpoints/Identity/GoogleAuthEndpoints.cs`, `Endpoints/ActiveProject/`, `Endpoints/AdminGovernance/` |
| Test projects | `tests/BuildZync.Domain.Tests`, `BuildZync.Application.Tests`, `BuildZync.IntegrationTests`; existing xUnit infrastructure reused |

The current model has **17 ordered migrations and 98 snapshot tables**, including M1 OIDC attempts. This is source/model verification, not an assertion that a live database has 98 tables. No new DbContext, canonical entity, production authorization adapter or migration was introduced.

Current `POST /v1/auth/google/attempts` and `POST /v1/auth/google/exchange` adapters exist. This supersedes older M0 notes that said the operations were absent. Their tests exercise HTTP with test providers; they do not prove live Google credentials or accepted production session issuance.

## 7. D1–D13 Contract Decisions

Exact titles and decision makers below come from [the existing matrix][decisions]. “Options” remain proposals, not engineering selections. Every current state is **OPEN**; there is no written approval evidence. Blank signatures remain blank.

| ID / exact decision title | Existing description / evidence, reconciled to current code | Options in existing request | Decision owner / affected developers | Dependency, contract impact and closure action |
|---|---|---|---|---|
| D1 — Which actor object is canonical? | Domain actor: Guid IDs, ProjectOwner; Application actor: string IDs, Owner | Keep separate boundary actors or define an explicit reviewed mapping; no silent cast | Dev1 + Dev2; M0/M1, Dev4/Dev6 and consuming clients | Blocks shared actor freeze. Agree the boundary, ID conversion/validation and server-resolved account/membership facts; approve a versioned mapping |
| D2 — How do role names translate? | API scopes PUBLIC / AUTHENTICATED_SCOPED / CONTRACTOR_PM; Google categories OWNER / CONTRACTOR_PM; Domain ProjectOwner | Publish one translation table before clients bind | Dev1 + Dev2; all clients | Blocks role freeze. Approve table, unknown-role rejection and category-versus-permission distinction; no mapping added here |
| D3 — How do six `*Behavior` `Guid` ids relate to EF string ids? | E.g. ExternalVendorBehavior.Id Guid versus ExternalVendor.Id string; sample proposal NOT APPROVED | Approve mapping or retain nonpersistent behavior objects | Dev2 proposes; Dev1 approves migrations; procurement consumers | May remain outside written freeze while nonpersistent. Before persistence, submit FK/ID/nullability/tenant proposal with tests |
| D4 — What is the production policy for anonymous Dev2 skeletons? | `GET /v1/active/modules` and `GET /v1/admin/modules` have public 200 metadata; other skeleton routes 501; module routes absent from 271-register | Remove from Production, require future session, or explicitly approve public metadata | Dev2; Owner accepts exposure; Dev7/Active consumers affected | Blocks production exposure decision. No route policy changed without approval; record exact payload/exposure and owner decision |
| D5 — Which API v2.4 surface is in the M0-17 freeze? | Recounted CSV/YAML: 271 total, 10 typed, 261 provisional; 264 core | Freeze selected typed design references or type more first | Owner with Dev1/Dev2; Dev3–Dev7 | Blocks freeze scope. Name exact method/path/schema revisions and reviewers; typing alone is insufficient |
| D6 — Which money JSON is canonical? | MoneyAmount requires currency + minorUnits; MoneyAmountDto has currency + amountMinorUnits; MoneyWire only minorUnits | Choose a reviewed shape later; leave current conflict visible | Owner; Dev1/Dev2 finance, Dev4/Dev6 and pre-active consumers | Blocks money freeze. Approve transport, null/zero and rollout; tax/rounding separately OPEN |
| D7 — Does two-party signature activate a project? | ProjectLifecycleBoundary fails closed under OPEN_POLICY; provisional contractor sign text implies activation | Keep activation denied until approved state machine/evidence exists | Owner then Dev1; Dev2 consumes ACTIVE | Blocks including real activation. Approve exact-version, atomicity, replay and legal evidence; this task adds no activation |
| D8 — Who owns the Colombo Villa ACTIVE fixture? | Existing fixture, stable IDs and production guard; new tests strengthen its read scope | Dev2 owns graph; Dev1 production refusal; synthetic only | Dev2, acknowledged by Dev1; Dev4/Dev6 mocks | Blocks fixture sign-off. Review graph, nullable Supervisor money projection and sample JSON; acknowledge consumer expectations |
| D9 — Where must tenant denial be proven? | Synthetic client now checks trusted current state; protected stored-membership HTTP acceptance remains absent; seven planned cases NOT_RUN | Accept fixture evidence only as such; require later disposable-DB proof for live denial | Dev1 session boundary + Dev2 protected reads | Blocks full no-cross-tenant acceptance. Agree HTTP denial/error semantics and execute approved isolated API/DB cases |
| D10 — Where is the session boundary? | Typed exchange outcome can be Authenticated/OnboardingRequired/AccountLinkRequired; unconfigured session boundary issues no token | Keep onboarding/session issuance in M1; ticket is not a session | Dev1; Dev3/Dev5/Dev7, Dev2 session consumers | Gap documentation can proceed; live login cannot be accepted until transport, token/session and proof contracts are signed |
| D11 — Who runs which tests? | Dev1 schema/identity/migration tests; Dev2 Active/Admin handlers; joint M0-17 | Record ownership split; Dev1 green tests do not certify Dev2 authorization | Dev1 + Dev2; CI and integration consumers | Blocks test responsibility sign-off. Agree execution owners, CI gates and receiver acknowledgment |
| D12 — Are Dev3–Dev7 clients aligned? | No client repository opened/tested during this task | Each client owner validates consumed typed operations | Dev3/Dev4/Dev5/Dev6/Dev7 | Blocks cross-language parity claim, not backend gap register. Supply actual Angular/Dart parser/schema results and versions |
| D13 — Is B13 in this packet? | Original matrix says BLOCKED_PGVECTOR outside 97 tables. Current M0-02 env is verified historically; current 98-table snapshot still lacks company_ai_doc_chunks | Exclude B13 from this signature packet, subject to owner decision | Owner then Dev1; Dev2 coordination | Separate policy dependency, not reason to invalidate M0-02. Confirm scope exclusion; model/provider/dimension/schema/index approval still required |

**Implementation eligibility:** source-backed fail-closed identity/membership/project boundaries and commercial redaction can be tested in the existing synthetic client. D1/D2 mappings, D4 exposure policy, D5 freeze selection, D6 money JSON, D7 activation and D13 physical schema cannot be selected by the acting contributor.

## 8. Role & Permission Contract

The source identifies Project Owner, Contractor PM, invited/assigned Site Supervisor and Platform Admin. Contractor organisation is a scope, not an extra login role. Workers/suppliers are records, not new authenticated actors.

| Actor | Required authority | Allowed source-backed boundary | Explicit denials / current evidence |
|---|---|---|---|
| Owner | Current active account/session; own canonical project | Own pre-active project and eligible published Owner decisions | Other Owner's project, private Contractor data and unpublished evidence denied; synthetic participant denial tested, live publication projection NOT_RUN |
| Contractor PM | Current account/session, correct organisation membership and explicit project relationship | Own firm/project operations according to state/capability | Other firm/private bidder/project; synthetic org/participant checks tested; private tender HTTP authorization NOT_RUN |
| Site Supervisor | Invited account, current org membership, current project grant and correct assigned identity | Assigned site subset and permitted field actions | Unassigned/revoked projects, impersonation, PM privileges and commercial amounts; fake-client negatives and redaction tested |
| Platform Admin | Privileged current session with server-verified MFA; approved governance scope | Reviewed governance metadata only | Commercial Active snapshot denied even with MFA; exact production metadata allowlist remains OPEN |
| Anonymous / unknown role / inactive actor | No usable authority | Only explicitly public operations | Protected synthetic read denied; anonymous module metadata remains D4 OPEN |

In the synthetic harness, `SyntheticActorAccess.Role` is the trusted fixture role and must match the Domain actor's role. It is not an authentication claim. The source requires separate session, account, company verification, organisation membership and project participation facts. This task does not collapse them into one “authenticated” flag.

## 9. Tenant Isolation Contract

For each synthetic read:

1. Honour cancellation and find the exact requested project; unknown IDs return null.
2. Reject null/empty/unknown actor, missing access record, inactive account or mismatched trusted role.
3. Require a current trusted project grant and the actor's matching assignment. A stale caller assignment cannot restore a revoked grant.
4. Owner must match OwnerUserId. PM must match ContractorPmUserId, organisation and current membership. Supervisor must match AssignedSupervisorUserId, organisation and current membership.
5. Reject Admin/default roles for this commercial read port. Withhold ContractValue from an allowed Supervisor response.
6. Return no snapshot on denial. No persistent data changes occur.

Trusted access state is supplied independently through `IReadOnlyDictionary<Guid, SyntheticActorAccess>` and re-read on every request. Test directories are fresh per factory call. The injected dictionary may be changed by a test to represent revocation; it is not a concurrent production authorization store.

Null/malformed assignment or grant lists fail closed. Constructor validation rejects empty project/organisation/participant IDs. Existing production `DenyByDefaultPermissionHook` remains fail-closed until real server membership resolution is approved.

**Limits:** the shared synthetic snapshot contains synthetic progress dimensions and has no real publication records. It is not an Owner publication DTO, private-tender query, data repository, file ACL or row-level security implementation. Returning null here does not select HTTP 403 versus 404 (D9).

## 10. Canonical Identity & Status Contract

| Concern | Current implementation | Freeze constraint |
|---|---|---|
| Persisted User / Organisation / Project | String `Id` properties in the three canonical Domain modules; EF FKs refer to these entities | Do not introduce duplicate entities or parse every opaque string as Guid |
| Active synthetic actor/project IDs | Domain ActorContext and Active DTO use Guid; JSON strings hold fixture UUIDs | D1/D3 mapping to canonical EF strings is OPEN; no cast/persistence adapter supplied |
| Application identity actor | Required string UserId; role enum Owner, ContractorPm, SiteSupervisor, PlatformAdmin | Separate from Domain ProjectOwner=1, ContractorPm=2, SiteSupervisor=3, PlatformAdmin=4; D2 translation OPEN |
| Lifecycle enum | Draft, Tendering, AgreementPending, Active, Handover, Completed | Conceptual candidates; fixture emits string `Active`, not a globally approved `ACTIVE` wire enum |
| Progress dimensions | Reported / Published / OwnerAccepted are separate fields | No single “complete” Boolean; shared fixture is not actual published-record projection |
| Dates | Existing Google receipt uses DateTimeOffset; golden receipt test checks UTC round-trip | Per-route timezone/format and optional/null approval still needed |
| Money | Integer minor-unit decimal strings; null means unpriced/withheld, not zero | D6 shape and financial policies remain OPEN |

The same canonical persisted Project must survive Draft to Completed. A synthetic ACTIVE fixture does not prove agreement, same-version confirmation, outbox or transactional activation.

## 11. ACTIVE Synthetic Fixture Specification

`ActiveProjectSyntheticFixture.FixtureName` is `colombo-villa-active-v1`. It supplies one fixed graph without real authentication or persistence.

| Item | Stable synthetic ID / value |
|---|---|
| Project | `11111111-1111-4111-8111-111111111111` |
| Contractor organisation | `22222222-2222-4222-8222-222222222222` |
| Owner | `33333333-3333-4333-8333-333333333333` |
| PM | `44444444-4444-4444-8444-444444444444` |
| Assigned Supervisor | `55555555-5555-4555-8555-555555555555` |
| Unassigned Supervisor | `66666666-6666-4666-8666-666666666666` |
| Admin | `77777777-7777-4777-8777-777777777777` |
| Foundation / Superstructure milestones | `88888888-8888-4888-8888-888888888888` / `99999999-9999-4999-8999-999999999999` |
| District / status | Colombo / `Active` |
| Contract amount / progress | LKR `"4500000000"` minor units; reported 42, published 38, accepted 30 |
| Milestone status | Foundation InProgress, sortOrder 1; Superstructure Pending, sortOrder 2 |

The existing static graph remains unchanged. `CreateAccessDirectory()` creates fresh trusted test state: Owner/PM/assigned Supervisor have the one project grant, PM/Supervisors have the one organisation membership, unassigned Supervisor has no project grant, and Admin has no commercial grant.

The complete versioned sample is [active-project-synthetic-v1.json][active-json]. This is the shared, **proposed** fixture shape; an allowed Supervisor receives `contractValue: null`. Example boundary fields:

```json
{
  "projectId": "11111111-1111-4111-8111-111111111111",
  "organisationId": "22222222-2222-4222-8222-222222222222",
  "lifecycleStatus": "Active",
  "contractValue": { "currency": "LKR", "amountMinorUnits": "4500000000" },
  "reportedProgressPercent": 42,
  "publishedProgressPercent": 38,
  "ownerAcceptedProgressPercent": 30
}
```

This example is an excerpt, not a complete DTO. The full JSON also includes title, district, participant IDs and milestones. It is not a frozen OpenAPI Active endpoint response.

Lifecycle: construct graph/directory, create fake client, perform reads/revocation checks, discard memory. No migration/seed/SQL runs. `BuildZync:EnableSyntheticFixtures` defaults false. An explicit true is allowed only in Development or Testing; Staging and Production reject it under `04_rules/backend/backend_rules.md`. The one-argument custom-project constructor has an empty trusted directory and fails closed. Custom graphs require the two-argument constructor with their own trusted grants; the default constructor alone seeds Colombo Villa authority.

## 12. Dev1 → Dev2 ACTIVE Project Handoff

```mermaid
flowchart LR
    P["Dev1 pre-active foundation"] --> C["Canonical Project identity and approved ACTIVE boundary"]
    C --> D["Dev2 Active Project modules"]
    P -. "test-only graph; no activation" .-> F["Colombo Villa fixture + current synthetic access"]
    F --> R["IActiveProjectReadClient / FakeActiveProjectReadClient"]
    R -. "application tests only" .-> D
    C -. "D1/D2/D7 and protected adapter pending" .-> L["Future authenticated API + PostgreSQL integration"]
    L --> D
```

| Item | Provider | Consumer | Contract | Test | Status |
|---|---|---|---|---|---|
| Stable synthetic Project/participant graph | Dev1 implementation; Dev2 fixture sign-off requested | Dev2, Dev4, Dev6 | Existing ActiveProjectSnapshotDto and IDs | ActiveProjectSyntheticFixtureTests; JSON round-trip | PASS technical fixture / D8 OPEN |
| Current synthetic access checks | Acting Dev1 | Dev2 test harness | IActiveProjectReadClient.GetSnapshotAsync(projectId, Domain ActorContext, cancellationToken) | M0ContractTenantIsolationTests | PASS application-policy only |
| Supervisor commercial redaction | Acting Dev1 | Dev2/Dev4 | Nullable ContractValue withheld for Supervisor | M0FixtureSecurityRegressionTests | PASS synthetic; D8 review pending |
| Canonical persisted project/actor mapping | Dev1 + Dev2 | All backend modules | String EF IDs versus Guid Active boundary | Current conflict explicitly tested/documented | BLOCKED D1/D2/D3 |
| Production permission/session resolver | Dev1 | Dev2 protected services | Server-resolved current account, session, membership and grants | Existing deny-by-default boundary tests | PARTIAL; live resolver/HTTP access not accepted |
| Real ACTIVE transition and event/outbox | Dev1 | Dev2 execution | Same project, exact agreement version, atomic transition, replay-safe event | Seven-case future plan; no execution here | BLOCKED D7; NOT_RUN |
| Protected Active HTTP read / persistence | Dev2, using Dev1 identity/DB | Dev4/Dev6 | Reviewed role-filtered DTO and denial/error semantics | Isolated API/DB tenant suite | BLOCKED D4/D9 and typed DTOs |
| Cross-client consumption | Dev3/Dev5/Dev7 foundations; Dev4/Dev6 feature consumers | Shared consumers | Each approved schema revision and golden fixture | Angular/Dart contract tests | NOT_VERIFIED D12 |

The read port currently uses null for missing/denied synthetic reads and honours cancellation. No HTTP failure code, idempotency rule or event schema is inferred from that interface. Real activation must be idempotent and commit its business transition/outbox atomically after approval; no outbox implementation is claimed by this handoff.

## 13. OpenAPI v2.4 Gap Register

### Inventory evidence

CODEX_VERIFIED from the current files:

- CSV: 271 unique method/path entries; 10 `typed_key_flow`, 261 `documented_untyped_detail_review`.
- Release flags: 264 core, 4 conditional_private_link, 3 conditional_ai_extension.
- YAML: 271 HTTP operation definitions; 10 typed maturity markers.
- CSV SHA-256: `CC45EFFA23B0A640257E832D2E89945D82FB438FB2F590B68921066B9BF84CD3`.
- YAML SHA-256: `D9AA541AC7CB81D527C2767126CE31F18E063E8669992DBC08326D29BE74F199`.
- The security matrix has 47 specification scenarios; its NOT_EXECUTED labels were preserved.

The ten typed operations are the seven Google login/linking operations listed below, Contractor claim creation, AI job status and Company Vault query. Typed means a design schema exists; it does not mean approved, implemented or production-ready.

### Prioritised route/DTO register

`P0` = before next live identity/project handoff; `P1` = before the named dependent milestone; `P2` = feature-owned later typing. Priorities below are recommendations, not scope approvals. Paths come from the actual CSV, not illustrative legacy log paths.

| Priority / milestone | Method and path | Provider → consumer | Current DTO / maturity | Exact typing or approval work | Security scope / approval |
|---|---|---|---|---|---|
| P0 M1 | POST /v1/auth/google/attempts | Dev1 → Dev3/Dev5 | GoogleAttemptRequest / GoogleAttemptReceipt; typed candidate, HTTP adapter exists | Freeze platform/category literals, optional omission versus null, receipt format/expiry/redirect | PUBLIC attempt only; no project authority; D2/D5/D10 |
| P0 M1 | POST /v1/auth/google/exchange | Dev1 → Dev3/Dev5 | GoogleExchangeRequest / GoogleExchangeResult; typed candidate, HTTP adapter exists | v2.4 proof requires proofType discriminator; current GoogleProofDto lacks it. Freeze oneOf, session transport, outcome/null semantics | PUBLIC proof exchange; provider proof ≠ company verification; Dev1 + contract review |
| P0 M1 | POST /v1/auth/google/onboarding/complete | Dev1 → Dev3/Dev5 | GoogleOnboardingRequest / GoogleOnboardingReceipt; typed candidate | Complete profile/firm schema, required consents, one-time ticket versus session and receipt; do not infer full HTTP implementation from domain rules | PUBLIC with valid scoped ticket; D5/D10 and onboarding policy |
| P0 M1 | GET /v1/me/linked-identities | Dev1 → Dev3/Dev5 | LinkedIdentityList; typed candidate | Freeze identityId/providerCode/linkedAt/status, required collection and nullability; verify adapter availability in M1 | Current account only; D5/D10 |
| P0 M1 | POST /v1/me/linked-identities/google/attempts | Dev1 → Dev3/Dev5 | GoogleLinkAttemptRequest / GoogleAttemptReceipt; typed candidate | Recent-auth proof, return route, platform and omission rules | Authenticated current user; no automatic email merge |
| P0 M1 | POST /v1/me/linked-identities/google/complete | Dev1 → Dev3/Dev5 | GoogleLinkCompleteRequest / LinkedIdentityReceipt; typed candidate | proofType/oneOf, issuer+subject uniqueness, rowVersion and retry contract | Authenticated + approved fresh proof; D5/D10 |
| P0 M1 | DELETE /v1/me/linked-identities/{identityId} | Dev1 → Dev3/Dev5 | CommandReceipt; typed candidate | If-Match, recent-auth, last-login-method rule, error/status and session consequences | Own identity only; D5/D10 |
| P0 M1 | POST /v1/auth/session/refresh | Dev1 → all authenticated consumers | RefreshSessionRequest / AuthResult; provisional | Token transport/lifetimes, rotation/replay error, required/nullable fields and session DTO | SESSION; Dev1/session policy, not a new M0 implementation |
| P0 M2 | POST /v1/owner/projects | Dev1 → Dev5/Dev3 handoff | ProjectCreateRequest(title, location, budget, months) / OwnerProjectDetail; provisional | Exact required fields, location structure, canonical string IDs, budget minor-unit/null rule, date validation, response version, replay | OWNER own project; D1/D2/D5/D6 |
| P0 Active read | GET /v1/projects/{projectId}/milestones; GET /v1/supervisor/projects/{projectId} | Dev2 → Dev4/Dev6 | MilestoneDetailItem[] / SupervisorSiteDetail; provisional | Shared Project ID, status case, permitted fields, assignment revocation, publication projection, error semantics; synthetic snapshot is not either schema | PROJECT_MEMBER_SCOPED / SITE_SUPERVISOR; D1/D2/D8/D9 |
| P1 M2 | POST /v1/owner/projects/{projectId}/tenders | Dev1 → Dev3/Dev5 | TenderIssueRequest / TenderRoundReceipt; provisional | mode, contractorOrgIds, per-firm attachments, budget disclosure, deadline types/nulls, receipt invitation IDs, idempotencyKey | Own project; Direct=1 firm, Competitive=2–3; deadline policy OPEN |
| P1 M2 | POST /v1/contractor/quotations/{quotationId}/submit | Dev1 → Dev3/Dev5 | QuotationSubmitConfirmation(expectedVersion) / QuotationReceipt; provisional | BOQ/unpriced validation, exact immutable version and status, concurrency/replay, decimal-string amounts | Own invited firm; no other bidder data; D5/D6 |
| P1 M2/M3 | POST /v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award | Dev1 → Dev5/Dev2 | AgreementDraftResponse; provisional | Cross-record ID ownership, exact quote version, duplicate award/concurrency, receipt fields | OWNER of project; selection does not activate |
| P1 M3 | POST /v1/owner/agreements/{agreementId}/sign; POST /v1/contractor/agreements/{agreementId}/sign | Dev1 → Dev3/Dev5/Dev2 | DigitalSignatureRequest / AgreementSigningReceipt or AgreementActivationReceipt; provisional | Legal proof, server time vs client timestamp, same-version dual confirmation, idempotency/outbox, approved ACTIVE event | Each own side only; Owner + Dev1; D7 blocks |
| P1 M4–M6 | PATCH /v1/supervisor/projects/{projectId}/tasks/{taskId}; POST /v1/supervisor/projects/{projectId}/tasks/{taskId}/complete | Dev2 → Dev4/Dev6 | TaskProgressUpdateRequest / ProjectTaskItem; TaskCompletionSubmitRequest / TaskSubmissionReceipt; provisional | Field types, evidence IDs, separate reported/published/accepted states, version and errors; completion not Owner acceptance | Assigned Supervisor subset; D2/D5/D9 |
| P1 M4–M6 | POST /v1/contractor/projects/{projectId}/claims | Dev2 → Dev4/Dev6 | ClaimCreateRequest / ClaimDetail; typed candidate | Review category/milestone/source IDs, string money/nulls, durable idempotency, projection, signed finance rules | Own PM org/project; D5/D6; typed is not approved |
| P1 M7 | POST /v1/admin/users/{userId}/reactivate | Dev2 + Dev1 identity → Dev7 | AdminUserReactivateRequest(rationale) / CommandReceipt; provisional | Exact fields, restriction/version rules, MFA/session prerequisites, metadata allowlist/audit | PLATFORM_ADMIN with verified MFA; granular policy OPEN |
| P2 AI | GET /v1/ai/jobs/{jobId}; POST /v1/contractor/company/ai-vault/query | Feature owner per current milestone → clients | AiJobStatus; AiQueryRequest / AiQueryResponse; typed candidates | Job ownership, server-derived org, citation revocation, retention and provider contracts | AUTHENTICATED_SCOPED / CONTRACTOR_PM; B13 remains separate |
| P2 remaining feature routes | Remaining registered method/path entries | Owning Dev1/Dev2 feature → clients | Provisional unless among ten typed entries | Freeze in owning milestone using checklist below | No blanket approval or full implementation claimed |

For AI ownership, current milestone assignments govern: Dev1 owns M2-12 Company AI Vault foundations; Dev2 owns assigned Active AI integrations. A historical broad “Dev2 AI” label does not transfer all AI ownership.

### Mandatory per-route freeze record

For every row before live integration, capture: method/path and /v1 compatibility; request/success/error schema refs; each required/optional field and null policy; ID type/parent binding; money/currency/units; enum spelling; timestamp/timezone; authenticated actor/current account/org/project scope; permitted response projection; 400/401/403-or-404/409/412/422/429 rules and machine error codes; durable replay behavior; pagination limits/cursor if a list; rowVersion/If-Match; owner, consuming client, approval reference and tests.

The generic guide requires bounded page/pageSize/hasMore and consequential idempotency. Those are not automatically a complete contract for each provisional route. No missing field/type above is silently guessed.

## 14. DTO Parity Specification

No selected DTO was found to have an explicit D5 owner freeze record. Therefore these tests establish **design-candidate and synthetic compatibility**, not approved-contract or cross-language parity.

| Boundary | Expectations checked | Actual coverage / remaining discrepancy |
|---|---|---|
| Synthetic ActiveProjectSnapshotDto | Exact camelCase field set/values, Guid strings, Active literal, participant relationships, string amountMinorUnits, milestone order and distinct progress dimensions | Full versioned JSON comparison plus deserialization/reserialization; removed/replaced identity/status/money/milestone fields detected |
| GoogleAttemptRequest | Required clientPlatform/requestedCategory; allowed enums; optional string returnRoute; unknown fields forbidden | Selected OpenAPI component transcribed into JSON schema fixture; `scripts/verify-m0-17-openapi-source.ps1` compares it with authoritative YAML. CI must run that script with a Second Brain checkout before claiming continuing source parity |
| Google receipt | Required string receipt fields and DateTimeOffset UTC preservation | Focused C# JSON serialization; no full generic schema-engine or provider execution claimed |
| Optional/null | Missing optional string accepted by selected schema, explicit null rejected | Current web-default DTO serialization emits null returnRoute; gap test records incompatibility. Omission strategy requires reviewed M1 change |
| Google proof | v2.4 oneOf variants require proofType | Current DTO has IdToken/Code/CodeVerifier/RedirectUri but no discriminator; gap remains OPEN |
| Money | Synthetic currency+amountMinorUnits; MoneyWire minorUnits-only; OpenAPI currency+minorUnits | Current shapes deliberately not unified; D6 OPEN |
| API error | ApiProblem emits type/title/status/code/traceId, provisional | OpenAPI proposes errorCode; basic RFC-compatible structure does not resolve extension-name conflict. No false full error parity claim |
| Enums/status | Golden fixture rejects a change from Active or removal; Google request enum mutations rejected | Domain enum itself is not claimed as final JSON contract; D2/final status freeze pending |

Actual new test names are in `M0DtoCompatibilityTests`:

- `Synthetic_snapshot_matches_versioned_consumer_fixture_json`.
- `Synthetic_json_round_trip_preserves_identity_money_status_and_milestones`.
- `Fixture_parity_detects_removed_or_changed_boundary_fields` (8 cases).
- `Google_attempt_request_matches_selected_OpenAPI_component` (2 cases).
- `OpenAPI_candidate_rejects_breaking_field_enum_type_and_null_mutations` (8 cases).
- `Optional_null_serialization_gap_is_recorded_without_claiming_full_parity`.
- `Google_receipt_preserves_UTC_timestamp_and_required_string_fields`.
- `Error_extension_naming_gap_remains_explicit`.

The flat string/enum validator is intentionally limited to GoogleAttemptRequest. It is not a general JSON Schema validator and does not test URI allowlists, full proof schemas or every OpenAPI component. The copied component is checked into the backend so CI does not require an adjacent Second Brain clone. On contract revision, recompare it to the canonical component and update version/hash evidence with owner review.

Only C# and JSON were executed. TypeScript, Dart and actual Dev3/4/5/6/7 consumers are NOT_VERIFIED.

## 15. Database & Migration Ownership Matrix

| Entity / contract | Dev1 responsibility | Dev2 responsibility | Approval required | Current status |
|---|---|---|---|---|
| User, external identity, sessions, MFA | Canonical identity/schema/session foundations | Consume server-resolved actor; no parallel User | Dev1 + identity/security contract review | Existing model; live session policies open |
| Organisation/membership | Canonical model/FK and migration coordination | Validate feature org scope; submit needed mappings | Dev1 schema review; capability owner | Existing canonical model; live access proof pending |
| Project / project membership / lifecycle | One canonical Project and pre-active transition foundation | Consume same ID; propose execution grants/status use | Joint D1/D2/D7/D8/D9 | String/Guid bridge OPEN |
| WBS, tasks, milestones, evidence/site records | Review shared FK/delete/index/tenant consistency | Own assigned business entities, policies, application handlers and configuration proposals | Dev1 schema review + Dev2 feature approval | Existing model/policies; no new migration here |
| Procurement `*Behavior` objects | Review persistence/ID proposal | Own behavior and supply canonical mapping proposal | D3, Dev1 physical migration approval | Nonpersistent discrepancy remains explicit |
| Claims, payments, variations | Canonical money/schema review and ordered migrations | Own Active finance business/projection rules | Product finance approval + Dev1/Dev2 review | D6/policy OPEN |
| Admin governance | Shared identity/MFA and canonical DB foundations | Own governance business APIs and metadata projections | Admin allowlist/security review; D4 | Skeleton exposure decision OPEN |
| Company AI Vault / B13 | M2-12 ownership; approved model/dimension/schema migration coordination | Coordinate feature dependencies and assigned Active AI | Owner/provider/schema approval | M0-02 environment historical verification; chunk schema not added |
| DbContext / snapshot / migration chain | Sole coordinator for one context, one ordered chain and schema release | Review and submit feature proposals; no competing context/migration history | Dev1 + required PR review | Source verified: one context, 17 migrations, 98 snapshot tables |
| Shared DTO/status/event versions | Coordinate pre-active/shared contracts | Co-own Active handoff, consumers and compatibility | Contract owners + affected consumers | D1–D13 still OPEN |

Process: Dev2 submits source requirement, entity/config proposal, types/nullability, FK/delete rules, indexes, tenancy, money/state impact, backfill/compatibility plan and test evidence → Dev1 compares approved contract, DB design and current snapshot → unresolved policy stays isolated → reviewed model batch → Dev1 generates next ordered migration → approved disposable fresh/upgrade checks → review/merge/version publication → consumer acknowledgment.

Existing tests reject competing snapshots, duplicate migration IDs and claimed approval without evidence. See `docs/database/schema-change-submission.md`, `M0SchemaGovernanceTests` and `M0FoundationTests`. Historical notes about the initial two migrations do not replace the current 17-migration chain. No physical schema approval is inferred from a proposed 98-table dictionary.

## 16. Backend Implementation Evidence

Paths are relative to `buildzync-backend-dotnet`.

| File / symbol | Change in this task | Evidence / scope |
|---|---|---|
| `src/BuildZync.Application/TestSupport/SyntheticActorAccess.cs` | Added current synthetic role/account/membership/grant facts | Test-only state, not a new canonical actor or real session |
| `src/BuildZync.Application/TestSupport/ActiveProjectSyntheticFixture.cs` | Added CreateAccessDirectory() with independent fresh state | Existing graph, IDs and role factories preserved |
| `src/BuildZync.Application/TestSupport/FakeActiveProjectReadClient.cs` | Inject trusted directory; fail closed on stale/missing/suspended/wrong participant/org/grants; validate empty graph IDs; withhold Supervisor ContractValue | Existing read port reused; no live API/persistence |
| `tests/BuildZync.Application.Tests/M0ContractTenantIsolationTests.cs` | 35 cases: 27 denial scenarios, 3 positive roles, revocation/identity/cancellation/isolation checks | Actual client decisions, not canned HTTP status mocks |
| `tests/BuildZync.Application.Tests/M0FixtureSecurityRegressionTests.cs` | 3 targeted org/impersonation/commercial-data regressions | Same tests fail against original client; pass corrected client |
| `tests/BuildZync.Application.Tests/M0DtoCompatibilityTests.cs` | 23 selected DTO/schema/golden compatibility cases, including explicit known gaps | Design-candidate evidence, not stakeholder freeze |
| `tests/BuildZync.Application.Tests/SyntheticFixtureEnvironmentTests.cs` | Added 10 composition/DI isolation cases | Flag on/off across Development, Testing, Staging and Production; Staging/Production true throws |
| `tests/BuildZync.Application.Tests/M0TwoProjectIsolationTests.cs` | Added 2 tests with two existing projects and distinct owners, organisations, participants and grants | Own-project success; reciprocal cross-project denial; cross-org grant/membership reuse, stale claims and revocation denial; custom constructor fails closed without explicit grants |
| `scripts/verify-m0-17-openapi-source.ps1` | Added source-sync gate for the checked-in GoogleAttemptRequest excerpt | Source YAML versus local JSON field names, requiredness, types, enum values, nullability and unknown-field rule; mutated schema rejected |
| `tests/BuildZync.Application.Tests/FakeActiveProjectReadClientTests.cs` | Existing Supervisor test now requires withheld amount | Useful previous test preserved; source privacy rule strengthened |
| `tests/BuildZync.Application.Tests/ContractFixtures/active-project-synthetic-v1.json` | Full synthetic golden JSON | Versioned compatibility reference; not a live DTO approval |
| `tests/BuildZync.Application.Tests/ContractFixtures/google-attempt.schema.json` | Selected unchanged OpenAPI component transcription with provenance | Required fields, enums, types and unknown-field policy compared to source |
| `tests/BuildZync.Application.Tests/BuildZync.Application.Tests.csproj` | Copy JSON test fixtures to output | Existing xUnit/framework/package versions retained |
| `docs/m0-17-approval-matrix.md` | Dated evidence reconciliation | Original decision rows/options/states/signatures preserved |
| `docs/m0-17-contract-review.md`, `docs/m0-dev1-handoff.md` | Historical-source banners linking this current reference | Avoid treating old actor/API/migration/pgvector claims as current acceptance |

No production endpoint, DbContext, entity configuration, migration, snapshot, authentication workflow, package reference or OpenAPI source was changed.

## 17. Test Architecture

Existing xUnit projects remain the sole harness. The new tests need no real PostgreSQL connection, provider credential, User Secrets or persistent seed.

| Suite | Actual latest result |
|---|---|
| Domain | 210 passed / 0 failed / 0 skipped |
| Application | 171 passed / 0 failed / 0 skipped |
| Integration | 119 passed / 0 failed / 4 skipped |
| Total | **500 passed / 0 failed / 4 skipped**, exit 0 |
| Net increase over historical 427-pass baseline | 73 cases; all added in Application.Tests |

Executed commands from the backend root:

```powershell
dotnet restore BuildZync.sln
dotnet build BuildZync.sln --no-restore
dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal
```

Restore initially failed in the restricted execution context because the workstation NuGet.Config was unreadable; authorized rerun exited 0. Final build exited 0 with **0 warnings / 0 errors**.

On 2026-11-25 the focused two-project, tenant and environment suite passed **49/49**, exit 0. The full restricted run again hit Windows Event Log access denial in 15 existing HTTP tests (Domain 210 passed; Application 171 passed; Integration 104 passed / 15 failed / 4 skipped). The authorized workstation-context full rerun then passed **500/500 executed tests**, with four separate M1 PostgreSQL skips. The restricted failure is retained as environment evidence.

The source-sync command also passed with the current sibling Second Brain checkout:

```powershell
$yaml = Join-Path $PWD '../buildzync-second-brain/02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml'
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/verify-m0-17-openapi-source.ps1 -YamlPath $yaml
```

It returned exit 0. A temporary schema copy with `requestedCategory` renamed returned exit 1 and was removed. This script is an explicit source-sync gate; the .NET test suite alone still reads the checked-in JSON excerpt. CI must check out both repositories and run the command for continuing authoritative parity.

The first restricted test run exited 1: Domain 210 passed; Application 160 passed / 1 failed because the newly authored golden title had an incorrect Unicode transcription; Integration 104 passed / 15 failed / 4 skipped with Windows Event Log access denied. The JSON title was corrected to the actual existing U+2014 character. After adding the three focused regression tests and rebuilding, the authorized workstation-context rerun produced the final results above. The failed restricted run is preserved as an environment limitation, not relabelled as a successful run.

The four skipped `PostgresOidcAttemptPersistenceAcceptanceTests` require explicit `BUILDZYNC_M1_AUTH_TEST_CONNECTION_STRING` authorization for `buildzync_m1_auth_test`. The variable was confirmed absent without displaying its contents. Skips are not passes. No connection was configured and no M0-02 database was reused.

Optional focused rerun:

```powershell
dotnet test tests/BuildZync.Application.Tests/BuildZync.Application.Tests.csproj --no-build --no-restore --filter "FullyQualifiedName~M0ContractTenantIsolationTests|FullyQualifiedName~M0DtoCompatibilityTests|FullyQualifiedName~M0FixtureSecurityRegressionTests|FullyQualifiedName~SyntheticFixtureEnvironmentTests"
```

The complete solution run above is the executed acceptance evidence; this filtered command is a suggested developer convenience.

Existing governance/architecture coverage also ran, including:

- `M0FoundationTests.Dependency_direction_has_one_dbcontext`.
- `M0FoundationTests.Reviewed_model_matches_the_source_backed_inventory_without_a_new_migration`.
- `M0SchemaGovernanceTests.M1_extension_has_seventeen_ordered_migrations_and_ninety_eight_tables`.
- `M0SchemaGovernanceTests.Competing_snapshot_duplicate_migration_and_second_path_are_rejected`.
- `M0SchemaGovernanceTests.Claimed_approval_and_a_missing_field_do_not_authorize_a_migration`.
- `M0AuthenticationBoundaryTests.Production_registration_keeps_unconfigured_adapters_and_blocks_synthetic_fixtures`.
- `M0SharedContractEvidenceTests.Anonymous_production_admin_skeleton_returns_metadata_without_a_session` — documents the still-open D4 exposure; a passing observation is not security approval.

## 18. Security Test Matrix

| Scenario | Actual automated evidence | Expected / observed | Level / status |
|---|---|---|---|
| Owner A ↔ Owner B, both projects present | M0TwoProjectIsolationTests.Two_existing_projects_allow_only_their_own_currently_granted_owners | Both read own existing project and are denied the other, including stale caller claims | Synthetic PASS; live HTTP/DB NOT_RUN |
| PM → other organisation / missing org | pm-other-organisation, pm-no-organisation | null | Synthetic PASS |
| PM invalid current membership | pm-invalid-membership | null despite caller project assignment | Synthetic PASS |
| Different Contractor's participant graph | pm-foreign-invitation | null | Synthetic participant analogue PASS; actual private Tender endpoint NOT_RUN |
| Wrong Project ID / inconsistent project grant | wrong-project; Inconsistent_project_identity_cannot_reuse_the_original_grant | null | Synthetic PASS |
| Unassigned Supervisor / forged assignment | supervisor-unassigned; Another_supervisor_cannot_claim_the_assignment | null | Synthetic PASS |
| Supervisor from another org | supervisor-other-organisation; Assigned_supervisor_from_another_organisation_is_denied | null | Synthetic PASS |
| Same-org but wrong Supervisor identity, even with grant | supervisor-wrong-identity | null | Synthetic PASS |
| Revoked grant / revoked org membership | supervisor-revoked-grant, supervisor-revoked-membership; Revocation_is_rechecked_after_a_successful_read_with_the_same_actor | allow before revocation, deny after using same actor | Synthetic PASS |
| Suspended actor | suspended-owner, suspended-pm, suspended-supervisor | null | Synthetic active-state simulation PASS; real session suspension NOT_RUN |
| Anonymous, unknown/empty identity, unknown role | anonymous, unknown-user, empty-user, unknown-role | null | Synthetic PASS |
| Forged privileged role | owner-role-escalation | null | Synthetic PASS |
| Admin commercial read with/without MFA | admin-mfa, admin-no-mfa | null | Synthetic PASS |
| Supervisor commercial amount | Assigned_supervisor_does_not_receive_commercial_amounts | allowed snapshot with null ContractValue | Synthetic projection PASS |
| Missing/malformed access lists | missing-access-record, missing-current-grants, missing-current-memberships, supervisor-null-assignments | fail closed | Synthetic PASS |
| Production fake registration | Production_composition_rejects_the_flag_before_registering_a_fake | throws; no registration | DI PASS |
| Production/default composition | Normal_composition_does_not_register_an_active_project_fake | no read-client fake | DI PASS |
| Active/Admin production module metadata | Existing M0SharedContractEvidenceTests | public metadata 200 / skeleton users 501 | HTTP observation PASS; D4 unresolved |
| Actual Owner unpublished-evidence query / private Tender / tenant DB query | Seven-case PostgreSQL plan and feature acceptance tests | Need approved protected adapters and disposable target | NOT_RUN; not inferred from fixture success |

### Regression sensitivity

A fresh temporary project compiled the **original HEAD version** of FakeActiveProjectReadClient under a renamed type, referenced the existing Application project, and executed the same three focused security regression tests. This avoided altering the working implementation.

`dotnet test BaselineProbe.csproj --verbosity minimal` returned **exit 1: 0 passed / 3 failed / 0 skipped**, as expected: cross-org Supervisor read, another Supervisor claiming assignment, and commercial amount disclosure. The corrected implementation passes all three in the full suite. Only the probe's verified temporary directory was removed afterward; no repository reset was used.

The DTO tests separately mutate/remove required fields, identity/status/money fields, enums, types, nullability and unknown fields in memory. They demonstrate the selected compatibility checks reject breaking changes. No full production authorization mutation score is claimed.

## 19. Contract Dependency Matrix

| Developer | Provides | Requires / next evidence |
|---|---|---|
| Dev1 (implementation contributor Dev3 acting Dev1) | Shared identity/DB foundations, pre-active boundary, fixture support, ordered migrations | Joint actor/role/fixture sign-off; product/legal/finance decisions before irreversible flows |
| Dev2 | Active/Admin business contracts, fixture graph review, protected projections, domain/config proposals | Dev1 approved actor/session/project boundary; approve D8/D9/D11 and own feature HTTP/DB tests |
| Dev3 / Dev4 | Contractor Angular shell/pre-active / Active and Supervisor consumers | Agree actual Google/Project DTOs, restricted commercial fields, ID/status mapping; run TypeScript consumer tests |
| Dev5 / Dev6 | Owner Flutter shell/pre-active / Active consumers | Agree Owner published projection, canonical IDs/status/money and Dart null/enum parsing |
| Dev7 | Independent Admin Angular consumer | Dev1 Admin credential/MFA/session contract; Dev2 versioned governance DTO/allowlist; no implicit commercial access |
| Owner / relevant architecture, legal, finance and security reviewers | Required policy decisions and freeze evidence | Review exact proposed choices and record approver/date/reference; no delegate signature is assumed |

## 20. Integration Readiness Checklist

- [x] Actual backend/Second Brain branches and starting commits inspected; M0-02 work preserved.
- [x] Official M0-17 scope and exact evidence requirements extracted.
- [x] Role/tenant source rules reconciled with both existing actors.
- [x] Canonical EF versus synthetic ID discrepancy documented.
- [x] Existing ACTIVE graph reused, stable IDs and serialization checked.
- [x] Current synthetic grants/membership/account-state denial and Supervisor redaction tested.
- [x] Default/Production synthetic registration guards tested.
- [x] OpenAPI 271/10/261 recounted and prioritized gaps documented.
- [x] Money, error, proof-discriminator and optional-null discrepancies remain explicit.
- [x] Data/migration ownership and Dev1–Dev2 handoff recorded.
- [x] Restore/build/full test run completed with failed restricted attempts distinguished.
- [ ] D1–D13 choices and applicable exclusions formally approved.
- [ ] Typed per-route DTO/error/status versions frozen by owners and consumers.
- [ ] Dev2 acknowledges fixture and execution/test handoff.
- [ ] Production metadata exposure disposition agreed (D4).
- [ ] Real protected API/DB cross-tenant denials executed under approved session and isolated test target.
- [ ] Angular/Dart consumer parity executed and versions recorded (D12).
- [ ] Review/merge and formal M0-17 acceptance recorded.

## 21. D1–D13 Pending Approval Register

All states remain **OPEN**. This table proposes concrete closure packets without representing them as approvals.

| Decision | Required approver | Decision-ready next action / consequence while open |
|---|---|---|
| D1 | Dev1 + Dev2 | Approve actor boundary and string/Guid adapter semantics; no production bridge until then |
| D2 | Dev1 + Dev2 | Approve one role/category/scope translation with unknown-value denial; clients must not bind to internal enum names |
| D3 | Dev2 proposal + Dev1 migration review | Submit the six behavior-ID mapping/persistence decisions; keep them nonpersistent meanwhile |
| D4 | Dev2 + Owner acceptance | Choose removal, future auth or explicit public metadata for both module routes; current observation is an unresolved exposure concern |
| D5 | Owner + Dev1/Dev2 module reviewers | Name exact freeze operations, schema hashes/revisions and exclusions; no blanket typed=approved claim |
| D6 | Owner / required finance reviewer | Resolve money object/scalar JSON, currency/null rules, compatible rollout; keep tax/rounding open until separately signed |
| D7 | Owner then Dev1; legal evidence owner as required | Approve same-version signing/state machine/atomic event/replay criteria before enabling activation |
| D8 | Dev2 acknowledged by Dev1 | Review fixture graph, trust-state lifecycle, Supervisor redaction and sample consumer expectations |
| D9 | Dev1 session boundary + Dev2 protected reads | Decide denial/error semantics and evidence tier; execute API/DB cases before live tenant claim |
| D10 | Dev1 | Freeze approved production session transport/issuance and onboarding separation; no session from a mere ticket |
| D11 | Dev1 + Dev2 | Sign CI/test ownership and receiver acknowledgment requirements |
| D12 | Dev3, Dev4, Dev5, Dev6, Dev7 | Attach actual consumed-version TypeScript/Dart tests and sign compatibility |
| D13 | Owner then Dev1 | Decide exclusion of B13; environmental pgvector readiness does not approve vector dimension or schema |

Recommendations to reviewers: keep synthetic evidence explicitly bounded; settle D1/D2/D5/D8/D11 before client binding; select D4 exposure policy before deployment; resolve D9 protected-adapter evidence before accepting tenant isolation; require D6/D7 before money/activation enters the freeze. These priorities are PROPOSED, not recorded decisions.

## 22. Acceptance Evidence Matrix

| Requirement | Expected evidence | Actual evidence | Verification type | Status | Remaining work |
|---|---|---|---|---|---|
| A — Synthetic DTO parity checks | Reviewed contract shape, fixture identity/status/serialization and regression detection | Full synthetic C#/JSON fixture parity; selected Google request schema comparison; negative mutations; known money/error/proof/null conflicts explicit | CODEX_VERIFIED, synthetic C#/JSON only | PARTIAL | D1/D2/D5/D6/D8 approval, resolve selected schema mismatches and consumer parity |
| B — Contract owner approval | Written approved freeze choices, owners/date/reference | All 13 matrix requests OPEN; blank signatures; decision register has no approval entries | CODEX_VERIFIED source inspection | BLOCKED | Obtain actual owner decisions and approved contract version |
| C — No accidental cross-tenant access | Current role/org/project checks with negative evidence at approved integration tier | Strengthened synthetic client; revocation/suspension/membership/identity/role negatives and three baseline defect detections | CODEX_VERIFIED application-policy/DI tests; real tenant HTTP/DB NOT_RUN | PARTIAL | D4/D9 sign-off; protected server membership adapters and disposable HTTP/PostgreSQL verification |
| ACTIVE fixture infrastructure | Reusable graph, stable IDs, test-only operation | Existing fixture, new fresh trusted directory, JSON and port tests | CODEX_VERIFIED | PASS | Joint fixture acknowledgment remains D8 |
| Minimal test harness | Executable safe shared tests and test ownership | 500 pass / 0 fail / 4 skip; no real DB setup | CODEX_VERIFIED | PASS | Formal D11 ownership and broader integration remain open |
| Data ownership documentation | Canonical context/entity references and migration process | One context; 17 ordered migrations/98 snapshot tables; existing governance negatives pass | CODEX_VERIFIED source/model/tests | PASS | Actual schema changes still require Dev1 review |
| Shared API freeze | Exact typed operations and consumer approval | 271/10/261 and gap register; no newly approved operation | CODEX_VERIFIED inventory | BLOCKED | D5 and per-route reviewer/consumer records |
| All client builds / M0-wide database replay | All application builds, fresh migration and CI evidence | Only backend build/tests executed; no live replay in this task | NOT_RUN | NOT_VERIFIED | Owning teams and approved isolated DB run; distinguish M0-wide gate |
| M0-02 environment prerequisite | Separate environment setup evidence | Prior committed evidence: PostgreSQL 19.0, pgvector 0.8.7, dedicated sandbox, L2 result 5.196152422706632 | USER_VERIFIED pgAdmin; prior CODEX_VERIFIED files/tests; not re-executed here | PASS for recorded environment evidence | Does not prove M0-17 stored-membership security |
| Review / merge / acceptance | Reviewed PR/merge and actual sign-off | M0-17 code/docs uncommitted; no new PR/approval | CODEX_VERIFIED local Git state | BLOCKED | Human review, authorized commit/PR/merge, receiver acknowledgment and formal acceptance |

## 23. Known Limitations

1. No D1–D13 request was approved or silently changed to APPROVED.
2. No Dev2 receiver acknowledgment or production contract sign-off was obtained.
3. The protected role/org/project tests are synthetic application-policy tests; real private-tender/publication/file/RAG tenant HTTP/DB behavior is NOT_RUN.
4. The seven planned cases in `docs/test-plans/m0-17-postgres-tenant-acceptance.md` remain NOT_RUN, including replay; M1's four skipped PostgreSQL cases are a different suite.
5. 261 API operations remain provisional. Selected typed schemas have proof/null/error/money implementation gaps.
6. The shared synthetic snapshot is not an Owner published-data projection. Its synthetic internal progress dimensions must not be copied into a production Owner endpoint.
7. Current non-Production opt-in fixture behavior is retained; this is no substitute for production session or membership resolution.
8. The full overall-solution architecture Markdown advertised by its README is absent locally; available README and diagram sources were inspected.
9. No frontend repository, live Google provider, live activation event/outbox, production route policy change or authenticated PostgreSQL query was executed.
10. The restricted execution context cannot read workstation NuGet.Config or write Windows Event Log. Authorized command runs are separately recorded.
11. Historical backend documents and matrix evidence mention older migration/table/API states. Dated reconciliation banners preserve history and point to this reference.
12. M0-02's user-provided PostgreSQL/pgvector SQL remains attributed to the user; it is not newly executed Codex SQL.

## 24. Remaining Work Roadmap

| Task ID | Work required | Responsible | Dependency | Verification required | Approval required |
|---|---|---|---|---|---|
| M0-17-R01 | Agree actor, role and ID handoff; review behavior-ID persistence boundary | Dev1 + Dev2 | D1/D2/D3 | Explicit mapping positive/negative tests and canonical IDs | Joint contract owners; Dev1 for schema |
| M0-17-R02 | Choose Production module metadata disposition | Dev2 | D4 | Production anonymous/auth tests for selected policy | Owner exposure acceptance |
| M0-17-R03 | Select initial freeze surface; resolve proof/null/error/money discrepancies | Dev1/Dev2 + consuming client owners | D5/D6/D10 | Schema/DTO/JSON plus TypeScript/Dart parity on selected routes | Owner/module/security reviewers as applicable |
| M0-17-R04 | Acknowledge fixture and test split | Dev2 + Dev1 | D8/D11 | Run shared fixture suite; record exact receiver commit after merge | Joint owners |
| M0-17-R05 | Implement protected server session/member/grant adapters and per-role projections | Dev1 identity + Dev2 Active APIs | R01–R04, reviewed DTOs | Wrong-org/project/user/role, revocation, suspension and publication HTTP tests | D9 and required security contract review |
| M0-17-R06 | Execute seven-case isolated tenant plan and separate M1 DB cases when authorized | Dev1 + Dev2 | Approved disposable target/session; signed replay rules | Actual HTTP statuses/problem codes/stored membership/no extra rows | Owner DB target authorization, D7/D9 where relevant |
| M0-17-R07 | Consumer compatibility and cross-app handoff | Dev3/Dev4/Dev5/Dev6/Dev7 | Reviewed route/schema versions | Actual Angular/Dart parsers and build results | D12 consumer acknowledgments |
| M0-17-R08 | Decide real activation/event contract when included | Owner then Dev1; Dev2 consumer | D7/legal evidence | Same-version dual confirmation, atomicity, replay/outbox | Product/legal/architecture as required |
| M0-17-R09 | Confirm B13 scope exclusion and separate policy track | Owner + Dev1/Dev2 | D13 | No accidental chunk migration; future approved provider/model tests | Explicit scope decision; no inferred dimension |
| M0-17-R10 | Review current implementation/doc changes and publish accepted freeze version | Dev1 + Dev2 / required Owner | All mandatory acceptance gates | CI, real integration evidence, actual PR/merge/reference and signatures | Formal contract-owner approval |

No task above authorizes destructive DB operations, blind migration replay or a commit/push by this assistant.

## 25. Final Contract Freeze Status

**PARTIALLY VERIFIED — BLOCKERS REMAIN**

The synthetic harness improvements and scoped C#/JSON tests are technically verified. Formal M0-17 acceptance is blocked by mandatory owner decisions and incomplete approved-contract/live tenant evidence. The overall report verdict is **M0-17 BLOCKED — MANDATORY CONTRACT DECISIONS**.

There is no approved freeze version, completed PR, merged M0-17 change or formal acceptance recorded. Keep M0-17 in Dev1 Current Tasks; do not add it to Completed Work History.

## 26. Formal Sign-Off Record

| Sign-off field | Value |
|---|---|
| Dev1 reviewer | — |
| Dev2 reviewer | — |
| Product / Architecture owner, when required | — |
| Security / finance / legal reviewer, when required | — |
| Approval date | — |
| Approval reference / reviewed PR | — |
| Approved contract version / schema hashes | — |
| Receiver acknowledgment / consuming commit versions | — |
| Accepted exceptions / follow-up owners | — |

Only the actual reviewers may supply these records. Contributor attribution, test results and a completed document do not fill approval fields.

[truth]: ../../SOURCE_OF_TRUTH.md
[start]: ../../00_START_HERE.md
[milestones]: BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md
[decisions]: ../../../buildzync-backend-dotnet/docs/m0-17-approval-matrix.md
[decision-register]: ../../09_decisions/decision_register.md
[brd]: ../../01_brd/master_brd/BuildZync_Master_BRD_v2.2_Final_Corrected.md
[owner]: ../../01_brd/owner_urs/BuildZync_Owner_URS_v2.2_Final_Corrected.md
[contractor]: ../../01_brd/contractor_urs+%20supervisor_urs/BuildZync_Contractor_URS_v2.2_Final_Corrected.md
[supervisor]: ../../01_brd/contractor_urs+%20supervisor_urs/BuildZync_Site_Supervisor_URS_v2.1_Source_Converted.md
[admin]: ../../01_brd/admin_urs/BuildZync_Admin_URS_v2.2_Final_Corrected.md
[auth]: ../../03_contracts/authentication/authentication_contract.md
[permissions]: ../../03_contracts/permissions/permissions_matrix.md
[statuses]: ../../03_contracts/shared_statuses/status_transition_contract.md
[api-index]: ../../03_contracts/api/api_contract_index.md
[db-contract]: ../../03_contracts/database/database_contract.md
[db-design]: ../../03_er/database-v3.2/BuildZync_Database_and_ER_v3.2_Final_Corrected.md
[api-guide]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md
[api-register]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Complete_Endpoint_Register.csv
[openapi]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml
[api-validation]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Validation_Report.md
[api-tests]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Security_Contract_Test_Matrix.csv
[backend-architecture]: ../../02_architecture/backend/BuildZync_Shared_Backend_Full_Architecture_v1.0_Final_Package/BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md
[overall]: ../../02_architecture/overall-solution/BuildZync_Overall_Solution_Architecture_v1.0_Final_Package/BuildZync_Overall_Solution_Architecture_v1.0_Final/README_ARCHITECTURE.md
[overall-modules]: ../../02_architecture/overall-solution/BuildZync_Overall_Solution_Architecture_v1.0_Final_Package/BuildZync_Overall_Solution_Architecture_v1.0_Final/Diagrams/03_Core_Backend_Modules.dot
[overall-trust]: ../../02_architecture/overall-solution/BuildZync_Overall_Solution_Architecture_v1.0_Final_Package/BuildZync_Overall_Solution_Architecture_v1.0_Final/Diagrams/06_Trust_And_Data_Access.dot
[backend-rules]: ../../04_rules/backend/backend_rules.md
[git-rules]: ../../04_rules/git_workflow/git_workflow_rules.md
[agent-rules]: ../../04_rules/ai_agent/ai_agent_rules.md
[active-json]: ../../../buildzync-backend-dotnet/tests/BuildZync.Application.Tests/ContractFixtures/active-project-synthetic-v1.json
