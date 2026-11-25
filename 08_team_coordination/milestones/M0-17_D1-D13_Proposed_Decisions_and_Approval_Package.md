# M0-17 — D1–D13 proposed decisions and approval package

## A. Document control and authority

| Field | Value |
|---|---|
| Version / prepared | 1.0 / 2026-11-25 |
| Official owners | Dev1 + Dev2 |
| Technical preparer | Dev3 (Sujeepan), acting as Dev1 for M0/M1, with Codex assistance |
| Backend / documentation branches | `DEV01-M0-M1` / `docs/m0-17-contract-readiness` |
| Baseline HEADs | Backend `532fa0757fb5ba9f3b282293b376700ad38f5653`; Second Brain `1b14ae0ceb1be415042352bbf9b6993ad577a36f`; M0-17 edits uncommitted at preparation |
| State | **PROPOSED — OWNER REVIEW REQUIRED** for every recommendation; D1–D13 **OPEN**, no sign-offs |
| Governing references | [source hierarchy](../../SOURCE_OF_TRUTH.md), [official M0-17 row](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md), [original decision requests][matrix], [end-to-end evidence](M0-17_Shared_Contract_Freeze_End_to_End_Implementation_and_Acceptance.md), [Dev1→Dev2 handoff](M0-17_Dev1_to_Dev2_Backend_Implementation_Handoff.md) |

The [original D1–D13 matrix][matrix] records the exact request titles, options and decision makers. This package supplies implementation-ready proposals; it does not amend that matrix or freeze a contract. Approved BRD/URS rules outrank reviewed contracts, architecture designs and code behavior according to [SOURCE_OF_TRUTH](../../SOURCE_OF_TRUTH.md). Where source texts conflict, the affected privileged action stays disabled until a recorded decision. All paths beginning `src/`, `tests/` or `docs/` below are relative to the sibling `buildzync-backend-dotnet` repository.

## B. Decision summary

| ID | Exact decision title | Required decision maker | State | Proposed resolution | Impact / next evidence |
|---|---|---|---|---|---|
| D1 | Which actor object is canonical? | Dev1 and Dev2 | OPEN | Explicit session-to-domain mapping at trusted boundary | M0/M1 Active handlers; approve mapping and test identity/scope |
| D2 | How do role names translate? | Dev1 and Dev2 | OPEN | Reviewed translation table; unknown role denies | All clients; approve wire names and negative mapping tests |
| D3 | How do six `*Behavior` `Guid` ids relate to EF string ids? | Dev2 proposes; Dev1 approves migrations | OPEN | Keep behavior models nonpersistent until ID mapping reviewed | Procurement; migration proposal and replay evidence |
| D4 | What is the production policy for anonymous Dev2 skeletons? | Dev2, with owner acceptance of exposure | OPEN | Hide module metadata in Production pending policy | Active/Admin hosts; HTTP route exposure tests |
| D5 | Which API v2.4 surface is in the M0-17 freeze? | Owner, with Dev1 and Dev2 | OPEN | Name a small typed initial scope after field review | 271 operations; signed per-route DTO/security record |
| D6 | Which money JSON is canonical? | Owner | OPEN | Evaluate v2.4 `MoneyAmount` as wire candidate | Finance; currency/rounding/precision approval and parity |
| D7 | Does two-party signature activate a project? | Owner, then Dev1 | OPEN | Keep activation fail-closed until legal/state policy | M3; exact-version dual-party/transaction tests |
| D8 | Who owns the Colombo Villa ACTIVE fixture? | Dev2, acknowledged by Dev1 | OPEN | Dev2 graph, Dev1 production refusal | M0-10; fixture acceptance and acknowledgement |
| D9 | Where must tenant denial be proven? | Dev1 session boundary; Dev2 protected reads | OPEN | Layered synthetic, HTTP and disposable-DB evidence | M0-17/M3–M6; real negative tests |
| D10 | Where is the session boundary? | Dev1 | OPEN | Server-resolved M1 session; onboarding ticket distinct | M1; token/revocation/actor-binding tests |
| D11 | Who runs which tests? | Dev1 and Dev2 | OPEN | Dev1 shared foundation, Dev2 modules, joint integration | CI; named ownership and results |
| D12 | Are Dev3–Dev7 clients aligned? | Dev3, Dev4, Dev5, Dev6, Dev7 | OPEN | Each consumer verifies the operations it uses | Client apps; actual fixture/schema parity evidence |
| D13 | Is B13 in this packet? | Owner, then Dev1 | OPEN | Exclude AI schema from first freeze | M2-12/M6; separate policy and migration review |

Every resolution in this table is **PROPOSED — OWNER REVIEW REQUIRED**. “Typed” means design candidate, not formally frozen. The [API index](../../03_contracts/api/api_contract_index.md) and [v2.4 register][api-register] record 271 operations: 10 `typed_key_flow`, 261 `documented_untyped_detail_review`. The source register is not a blanket approval.

## C. Individual decision specifications

### D1 — Which actor object is canonical?

- **Problem / verified implementation:** `src/BuildZync.Domain/Common/ActorContext.cs` (`BuildZync.Domain.Common.ActorContext`) uses `Guid UserId`, `Guid? OrganisationId`, `IReadOnlyList<Guid> AssignedProjectIds`, `MfaVerified` and `ProjectOwner` role. `src/BuildZync.Application/Identity/AuthenticationFoundation.cs` (`BuildZync.Application.Identity.ActorContext`) uses string identity and `Owner`. These represent different boundaries; neither is approved as universal.
- **Approved references / options:** [authentication contract](../../03_contracts/authentication/authentication_contract.md), [permissions matrix](../../03_contracts/permissions/permissions_matrix.md), [original options][matrix]: keep Domain actor in Active handlers, Application actor at session boundary, or define mapping. **PROPOSED — OWNER REVIEW REQUIRED:** keep both only with a single explicit server-side translator; never cast, parse or trust caller-supplied assignment/role without current lookup.
- **Behavior / Dev1 / Dev2:** Dev1 specifies the trusted M1 session principal, ID conversion failures, current account/membership lookup and mapping tests. Dev2 consumes only a server-resolved actor through protected handlers; `IActiveProjectReadClient.GetSnapshotAsync(Guid, Domain.ActorContext, CancellationToken)` is test-port evidence, not a live principal resolver. No new actor class is approved.
- **Security / DB / API / frontend:** Reject missing/invalid ID, stale membership, suspended account and role mismatch; EF strings remain unchanged; wire IDs require per-route agreement; clients cannot submit authority fields. Tests: valid mapping plus malformed ID, wrong org, stale assignment, impersonated role and revoked account. Acceptance: one reviewed mapping contract and actual protected-handler evidence. **If open:** do not assert production tenant security. Approval evidence: **PENDING**.

### D2 — How do role names translate?

- **Problem / implementation:** `src/BuildZync.Domain/Common/ActorRole.cs` has `ProjectOwner`; Application auth uses `Owner`; v2.4 register uses `PUBLIC`, `AUTHENTICATED_SCOPED`, `CONTRACTOR_PM`, while Google attempt uses `OWNER` / `CONTRACTOR_PM`. Public/scoped register labels are route access classes, not necessarily stored roles.
- **Options / proposal:** Original matrix calls for a translation table. **PROPOSED — OWNER REVIEW REQUIRED:** Dev1 and Dev2 publish an exact, case-aware mapping by boundary (stored role, session role, domain enum, API label); unknown, ambiguous or mismatched values deny. Do not add role aliases to production until signed.
- **Implications / responsibilities:** Dev1 owns identity/session mapping and canonical role serialization; Dev2 owns feature permission policies; frontend teams consume the reviewed wire spelling only. No EF role rewrite or DTO freeze is implied. Tests: every approved mapping and negative unknown/case/mismatch/duplicate membership; route class must not grant project access. Acceptance: signed translation table plus policy and serialization tests. **If open:** feature writes requiring translation remain gated. Approval evidence: **PENDING**.

### D3 — How do six `*Behavior` `Guid` ids relate to EF string ids?

- **Problem / verified code:** Dev2 behavior objects use `Guid` (e.g. `ExternalVendorBehavior.Id`); canonical `src/BuildZync.Domain/Modules/Organisations/`, `Modules/Projects/Project.cs` and `src/BuildZync.Infrastructure/Persistence/BuildZyncDbContext.cs` use string persistence IDs. The v3.2 schema is a proposal, not authority to migrate.
- **Options / proposal:** Approve an explicit mapping, or keep behavior objects nonpersistent. **PROPOSED — OWNER REVIEW REQUIRED:** keep behavior objects as isolated domain/test models now; Dev2 submits an entity/ID/FK mapping before persistence. Dev1 alone coordinates ordered migration generation/review under [database contract](../../03_contracts/database/database_contract.md).
- **Implications / tests:** Never create a second canonical Project/User/Organisation or change existing PK type casually. API IDs and fixture Guids need an approved adapter. Test mapping round-trip, invalid IDs, FK consistency and disposable migration replay after approval. Dev1 reviews schema/order; Dev2 owns feature mapping proposal. **If open:** no new Dev2 migration or persisted conversion. Approval evidence: **PENDING**.

### D4 — What is the production policy for anonymous Dev2 skeletons?

- **Problem / implementation:** `src/BuildZync.Api/Endpoints/ActiveProject/ActiveProjectEndpointExtensions.cs` and `AdminGovernance/AdminGovernanceEndpointExtensions.cs` map anonymous HTTP 200 `GET /v1/active/modules` and `GET /v1/admin/modules`. Other skeleton paths return 501. The `/modules` routes are absent from the 271-operation v2.4 register.
- **Options / proposal:** Remove in Production, require a future session, or explicitly approve public metadata. **PROPOSED — OWNER REVIEW REQUIRED:** exclude these metadata routes from Production until Dev2 and Product Owner accept their exposure and API status. Existing behavior is an unresolved issue, not an approved public API.
- **Security / API / tests / ownership:** No credentials or commercial content may be projected. Dev2 proposes route lifetime and response contract; owner approves exposure; Dev1 reviews host authentication composition. HTTP tests: Production/Development route presence, anonymous status, authenticated scope, absence of private fields, 501 paths. No DB change. Frontends must not depend on the skeleton. **If open:** do not ship or advertise metadata routes as contracted production endpoints. Approval evidence: **PENDING**.

### D5 — Which API v2.4 surface is in the M0-17 freeze?

- **Problem / sources:** [endpoint register][api-register] and [OpenAPI YAML][openapi] list 271 operations, 10 typed design candidates and 261 provisional. `docs/m0-17-contract-review.md` enumerates ten candidates: seven Google/linked-identity, one claim, two AI. None is automatically frozen by a `typed_key_flow` marker.
- **Options / proposal:** Freeze only selected typed design references or wait for more typing. **PROPOSED — OWNER REVIEW REQUIRED:** first approve the Dev1↔Dev2 ACTIVE read/activation handoff, identity/session mapping and one explicit error/ID/status schema set; type any needed provisional routes before live integration. Do not freeze all 271 or treat a test JSON as authority.
- **Per-operation review record:** method/path; owner; request/response schema; required/nullable fields; ID/money/status/error representation; authentication and role/org/project scope; 400/401/403/404 behavior; idempotency/pagination; version; consumer; approval reference. Dev1 leads shared/API versioning; Dev2 reviews Active/Admin surfaces; owner signs freeze. Tests compare source YAML with C#/JSON and exercise negative input. **If open:** route contracts remain proposals; frontend mocks are not parity. No API YAML change is authorized here. Approval evidence: **PENDING**.

### D6 — Which money JSON is canonical?

- **Problem / verified shapes:** OpenAPI `MoneyAmount` requires `currency=LKR` plus `minorUnits`; `src/BuildZync.Contracts/Common/MoneyAmountDto.cs` has `Currency` and `AmountMinorUnits`; `src/BuildZync.Contracts/MoneyWire.cs` has `MinorUnits` only; claim design uses scalar `totalAmountMinorUnits`. Tax, rounding and precision are open in v2.4 guide §4.
- **Options / proposal:** Select OpenAPI object, current DTO object or scalar minor-unit convention after consumer review. **PROPOSED — OWNER REVIEW REQUIRED:** use the v2.4 object as comparison baseline, preserving LKR and exact minor units; settle naming, decimal-string/number encoding, range, precision, tax and rounding before freezing. Do not silently change any existing wire shape.
- **Implications / tests / ownership:** Money cannot use binary floating point; Owner finance decisions and Dev2 claims need same representation. Dev1 reviews database column/migration; Dev2 owns feature calculations; Dev3/5/6 verify display/input. Test round-trip, overflow, negative/invalid amount, currency mismatch, rounding boundary and JSON parity. **If open:** no production financial DTO freeze. Approval evidence: **PENDING**.

### D7 — Does two-party signature activate a project?

- **Problem / source conflict:** [status contract](../../03_contracts/shared_statuses/status_transition_contract.md) says Owner selection or one confirmation cannot activate. `ProjectLifecycleBoundary` remains `OPEN_POLICY`; one provisional register description says contractor signing activates. Synthetic `ActiveProjectSyntheticFixture` is not an Agreement workflow or legal signature.
- **Options / proposal:** Keep activation denied or define approved exact-version dual-party transition. **PROPOSED — OWNER REVIEW REQUIRED:** deny real ACTIVE transition until Owner confirms signing evidence, legal semantics, withdrawal/expiry and same-version two-party rules. Then Dev1 implements atomic once-only transition and outbox event in M3-03; Dev2 consumes stable project identity in M3-08.
- **Implications / tests:** Preserve one canonical Project ID and immutable agreement versions. Reject stale version, unauthorised party, one-sided confirmation, replay, concurrent duplicate and failed transaction; verify event once and rollback. Dev1 owns transition/migration; Dev2 owns consumer contract and smoke test. API status literals and evidence DTO remain unapproved. **If open:** no real activation claim. Approval evidence: **PENDING**.

### D8 — Who owns the Colombo Villa ACTIVE fixture?

- **Problem / implementation:** `src/BuildZync.Application/TestSupport/ActiveProjectSyntheticFixture.cs`, `SyntheticFixtureIds.cs`, `SyntheticActorAccess.cs` and `FakeActiveProjectReadClient.cs` provide a deterministic synthetic ACTIVE snapshot. Default graph includes Owner, contractor PM, assigned/unassigned Supervisor and Admin; custom graphs require explicit trusted access directory. `IActiveProjectReadClient` returns nullable snapshot; Supervisor contract value is omitted.
- **Options / proposal:** The original matrix proposes Dev2 graph ownership and Dev1 production refusal. **PROPOSED — OWNER REVIEW REQUIRED:** Dev2 accepts fixture semantics and maintains feature-consumer cases; Dev1 retains `SyntheticFixtureEnvironment` and DI production guard. The fixture is enabled only by explicit flag in Development/Testing; Staging/Production reject.
- **Security / DB / API / tests:** Current account, role, membership, project grant, caller assignment and participant identity all gate reads; no real session or DB persistence. Test default authorized reads, custom trusted grants, absent/revoked grants, wrong existing project, role spoofing, stale claim, Supervisor redaction and production refusal. Dev4/6 may use the JSON as mock only. **If open:** no Dev2 acknowledgement or real M3 handoff. Approval evidence: **PENDING**.

### D9 — Where must tenant denial be proven?

- **Problem / evidence:** `tests/BuildZync.Application.Tests/M0TwoProjectIsolationTests.cs` and `M0ContractTenantIsolationTests.cs` verify two existing synthetic projects and role/grant denial. `docs/test-plans/m0-17-postgres-tenant-acceptance.md` lists seven live cases **NOT_RUN**. No protected production HTTP/PostgreSQL read has been proven.
- **Options / proposal:** Accept fake only as fixture evidence, or require layered real acceptance. **PROPOSED — OWNER REVIEW REQUIRED:** require (1) synthetic policy, (2) real service, (3) HTTP, (4) disposable PostgreSQL, (5) Dev1→Dev2 cross-module evidence before a cross-tenant production claim.
- **Plan / ownership:** Dev1 supplies real session/account/membership resolver and isolated test DB approval; Dev2 implements project-scoped handlers/query filters. For Owner A/B existing projects, PM A/B orgs, unassigned/revoked Supervisor, suspended user, missing membership, role spoofing and private projection, assert actual deny and no leaked fields. Capture command, target DB, result and trace without secrets. **If open:** M0-17 tenant acceptance is partial. Approval evidence: **PENDING**.

### D10 — Where is the session boundary?

- **Problem / implementation:** [authentication contract](../../03_contracts/authentication/authentication_contract.md) distinguishes Google attempt/exchange, onboarding ticket, linked identity, admin MFA and session. `AuthenticationFoundation.cs` defines `IGoogleOidcClient`, `IBuildZyncSessionBoundary`, `IPermissionHook` and unconfigured/fail-closed adapters. Typed v2.4 exchange permits `Authenticated`, `OnboardingRequired` or `AccountLinkRequired`; a ticket is not a session.
- **Options / proposal:** Keep session issuance in M1 and server-resolve every protected actor. **PROPOSED — OWNER REVIEW REQUIRED:** Dev1 owns proof validation, session issuance/refresh/revocation, account state and MFA binding; Dev2 accepts only verified server context, never raw client ID/role/MFA claims. Onboarding is separate.
- **Implications / tests:** No second auth store in Dev2; shared User/Organisation IDs and membership lookup remain canonical. Test replay/expired proof, wrong issuer/subject, suspended account, revoked session, last-factor unlink, MFA bypass, tenant propagation and anonymous denial. Exact token lifetime/refresh policy requires Dev1 review. **If open:** no live protected integration. Approval evidence: **PENDING**.

### D11 — Who runs which tests?

- **Problem / options:** M0-17 belongs to Dev1+Dev2; a green Dev1 synthetic suite does not certify Dev2 endpoints. Original matrix asks to record ownership. **PROPOSED — OWNER REVIEW REQUIRED:** Dev1 owns shared identity/role mapping, schema/migration and session/DTO source-sync tests; Dev2 owns Active/Admin handler, projection, status and security tests; both own M3-08 and protected integration evidence.
- **Test split / CI:** Domain: canonical IDs/status transitions (Dev1 shared; Dev2 feature); Application: fixture/permissions/DTOs (respective owner); API: bearer/MFA/403/404/projection (Dev2 feature + Dev1 auth); DB: FK and tenant replay (Dev1 target/governance, Dev2 query assertions); consumer: Dev3/4/5/6/7. CI must run full solution and source YAML sync; skipped DB tests report skipped, not passed. No new test framework or DB mutation is proposed here.
- **Acceptance:** Named suites, owners, target isolation and green evidence attached to reviewed PR. **If open:** integration sign-off ambiguous. Approval evidence: **PENDING**.

### D12 — Are Dev3–Dev7 clients aligned?

- **Problem / evidence:** Consumer application repositories were not tested in this package. M0-17 C#/JSON tests cover selected candidate fields only; no TypeScript/Dart/Admin parity was run. Official milestone assignments: Dev3 Contractor, Dev4 Supervisor/Active Contractor, Dev5 Owner Flutter, Dev6 Owner Active, Dev7 Admin.
- **Options / proposal:** Each owner checks consumed typed operations against same reviewed version. **PROPOSED — OWNER REVIEW REQUIRED:** publish a per-operation compatibility sheet (method/path, request/response, IDs, nullability, status, error, security, version) and require each consumer's actual compile/fixture tests. Dev1 coordinates auth/Owner, Dev2 Active/Admin; each frontend owner signs its own parity.
- **Tests / implications:** Negative unknown enum, missing required field, null/empty distinction, forbidden projection, 401/403 and stale version; do not infer client compliance from mocks. No DB implication until contract changes are approved. **If open:** no cross-client parity claim. Approval evidence: **PENDING**.

### D13 — Is B13 in this packet?

- **Problem / evidence:** Original matrix's `BLOCKED_PGVECTOR` evidence is historical. M0-02 documents PostgreSQL 19/pgvector 0.8.7 sandbox readiness, user-verified; it does not approve embedding provider/model, vector dimension, HNSW/IVFFlat strategy or `company_ai_doc_chunks` schema. The chunk table remains absent from current EF snapshot.
- **Options / proposal:** Include B13 in first freeze or defer. **PROPOSED — OWNER REVIEW REQUIRED:** exclude B13 from M0-17 initial shared freeze; retain M2-12 Dev1 AI Vault foundation and later Dev2 Active AI as separate reviewed milestones. Do not use `vector(1536)` by guess or create schema from a design dictionary.
- **Security / API / DB / tests:** Require organisation-scoped retrieval, document-level source ACL, citation checks, no cross-company output, advisory-only AI, approved retention/storage and Dev1 migration review. Dev2 can defer Active AI schema and build isolated feature prototypes behind gates only. Product Owner decides scope; Dev1 coordinates physical migration; Dev2 confirms downstream impact. **If open:** B13 production schema remains blocked, M0-17 documentation can proceed. Approval evidence: **PENDING**.

## D. Review and decision recording procedure

1. Acting Dev1 sends this proposal and the [implementation handoff](M0-17_Dev1_to_Dev2_Backend_Implementation_Handoff.md) to the actual listed decision maker; Dev2 reviews all shared implementation impacts.
2. Product/Architecture Owner decides product, legal, money, production-exposure and scope policies; Dev1 coordinates shared identity/schema implementation.
3. Record the selected option, exact approved wording, approver/date/reference and affected versions in the authoritative decision register and update [original request matrix][matrix] through its review process.
4. Update affected [contracts](../../03_contracts/api/api_contract_index.md), v2.4 schemas and implementation only after approval; run positive and negative regression plus disposable integration tests.
5. Mark a row APPROVED only with a traceable approval record. An unsigned proposal, green tests or this handoff does not close a decision.

| Approval record field | Value to complete after review |
|---|---|
| Decision ID / selected option / final text | PENDING |
| Approver / Dev2 acknowledgement / review date | PENDING |
| Approval reference / affected contract version | PENDING |
| Affected tasks / implementation status / test evidence | PENDING |
| Exceptions and follow-up owner | PENDING |

[matrix]: ../../../buildzync-backend-dotnet/docs/m0-17-approval-matrix.md
[api-register]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Complete_Endpoint_Register.csv
[openapi]: ../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml
