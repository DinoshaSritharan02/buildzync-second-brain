# BuildZync — Shared API Contract Index & Freeze Procedure

**Contract ID:** BZ-CONTRACT-API-001  
**Version:** 1.0 · 18 November 2026  
**Owner:** Dev1 (pre-active/shared identity), Dev2 (active execution and **Admin governance backend**)  
**Status:** `DESIGN_PROPOSED` — index of actual v2.4 design, **not** 271 typed or deployed endpoints.

## 1. Canonical source and limits

Use the existing **API v2.4** package as the detailed endpoint register, not this summary:

- `BuildZync_API_v2.4_Complete_Endpoint_Register.csv`: **271 distinct method/path entries** (264 retained + 7 Google identity operations), actor scope and DTO-maturity metadata.
- `BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml`: OpenAPI 3.1 route/security metadata and **10 fully typed key flows**.
- `BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md`: semantics, HTTP/error, security, finance and AI rules.
- `BuildZync_API_v2.4_Change_Register.csv`: breaking/pending revisions.

**Critical maturity:** 10/271 typed; **261 provisional**. The register sometimes names illustrative request/response fields for untyped operations: **they are not frozen JSON schemas**. No runtime controllers, generated clients or integration tests are proven by these documents. API v2.4 examples use a placeholder hostname; do not treat it as deployed.

## 2. Registered v2.4 modules

| Module | Domain | Operations | Backend responsibility |
|---|---|---:|---|
| 01 | Identity, authentication, sessions | 23 | Dev1 |
| 02 | Organisations, discovery, verification | 18 | Dev1 shared identity/organisation; Dev2 Admin decision actions |
| 03 | Projects, attachments, status, private invitations | 19 | Dev1; private Owner-link flow `FEATURE_GATED` |
| 04 | Tender, versioned BOQ and agreement | 25 | Dev1 |
| 05 | Planning, tasks, quality/defects | 19 | Dev2 |
| 06 | Site workforce, muster and logs | 21 | Dev2 |
| 07 | Materials, PO, physical GRN | 14 | Dev2 |
| 08 | Documents and controlled revisions | 13 | Dev2 |
| 09 | Claims and external bank records | 22 | Dev2 |
| 10 | Owner decisions and variations | 22 | Dev2 |
| 11 | Handover and reviews | 9 | Dev2 |
| 12 | Communications and notifications | 14 | Dev2, with shared identity services from Dev1 |
| 13 | Platform Admin, compliance and audit | 26 | **Dev2 Admin backend**, Dev1 authentication/MFA |
| 14 | Company AI/RAG | 26 | Dev1 tender/company Vault; Dev2 active-project AI; shared backend orchestration |
| **Total** | | **271** | |

## 3. Exact registered routes for initial integration slices

These **method/path pairs and actor scopes were checked against the v2.4 endpoint register**. Their presence only establishes registration, **not fully typed readiness**. Frontends cannot infer unlisted field names.

| Milestone / interaction | Method | Registered route | Scope in v2.4 |
|---|---|---|---|
| M1 Google attempt | POST | `/v1/auth/google/attempts` | PUBLIC |
| M1 Google exchange | POST | `/v1/auth/google/exchange` | PUBLIC |
| M1 Google onboarding | POST | `/v1/auth/google/onboarding/complete` | PUBLIC |
| M1 Admin MFA verification | POST | `/v1/auth/mfa/verify` | PUBLIC — requires server-side MFA challenge |
| M2 Owner creates tender | POST | `/v1/owner/projects/{projectId}/tenders` | OWNER |
| M2 Contractor tender inbox | GET | `/v1/contractor/tenders` | CONTRACTOR_PM |
| M2 PM submits quotation | POST | `/v1/contractor/quotations/{quotationId}/submit` | CONTRACTOR_PM |
| M2 Owner compares bids | GET | `/v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison` | OWNER |
| M3 Owner agreement confirmation | POST | `/v1/owner/agreements/{agreementId}/sign` | OWNER |
| M3 Contractor agreement confirmation | POST | `/v1/contractor/agreements/{agreementId}/sign` | CONTRACTOR_PM |
| M5 PM publishes task | POST | `/v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | CONTRACTOR_PM |
| M5 Owner flags linked defect | POST | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | OWNER |
| M6 Supervisor physical GRN | POST | `/v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receive-grn` | SITE_SUPERVISOR |
| M6 Owner external remittance evidence | POST | `/v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | OWNER |
| M6 PM verifies bank receipt | POST | `/v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | CONTRACTOR_PM |
| M6 Owner variation approval | POST | `/v1/owner/projects/{projectId}/variations/{variationId}/approve` | OWNER |
| M7 Admin dashboard (metadata only) | GET | `/v1/admin/dashboard` | PLATFORM_ADMIN |
| M7 Verification queue | GET | `/v1/admin/verification-queue` | PLATFORM_ADMIN |
| M8 PM publishes handover | POST | `/v1/contractor/projects/{projectId}/handover/{handoverId}/publish` | CONTRACTOR_PM |
| M8 Owner handover response | POST | `/v1/owner/projects/{projectId}/handover/{handoverId}/respond` | OWNER |

**Security exception:** the register also contains certain Admin compliance/commercial-audit routes. Their presence is **not permission to expose bank slips, private bids, Owner contact/location data or Contractor costs**. Block projection implementation until specific field allowlist and exceptional audit-access policy are approved (`OPEN_POLICY`, BRD-O06).

## 4. Mandatory HTTP/wire contract baseline

| Concern | Proposed v2.4 expectation / release check |
|---|---|
| URL/version | `/v1/` stable route scheme; a breaking DTO semantics change requires a coordinated version/migration plan. |
| Transport | HTTPS, allowlisted client origins and correctly configured CORS; browser cookie sessions need CSRF protections if selected. |
| Identity | Valid BuildZync session + checked account state, org/project membership, role and per-record permission; never trust role ID from client. |
| IDs | Stable opaque record IDs; single canonical `projectId` from Draft to Completed. |
| Input/output | Request + success response + error response schemas must be frozen per **method/path**, including nulls, enums and version fields. |
| Audit/concurrency | Append attributable events; use `rowVersion` / `If-Match` or an approved equivalent for stale writes. |
| Idempotency | Consequential actions (agreement signatures, publication, payment events, variation posting, handover) need `Idempotency-Key` / equivalent durable replay protection. |
| Validation | Reject unknown enum values, cross-project file IDs, wrong status transitions and invalid money. |
| Pagination | Bounded `page`/`pageSize`/`hasMore`; use cursor for event feeds where needed. |
| Errors | RFC 9457 `application/problem+json`; include stable machine error code and trace ID; distinguish 400, 401, 403/404, 409/412, 422, 429. |
| Notifications | Business transaction commits before outbox notification; delivery never counts as a second approval. |
| AI | Asynchronous job handling/retry where applicable; private tenancy and human review. |

### Money compatibility — STOP gate before financial coding

DB v3.2 + API v2.4 **propose** monetary totals as **signed integer LKR minor units** stored in PostgreSQL `BIGINT` and encoded as **decimal strings** over JSON, for example `"34000000"` represents LKR 340,000.00. Null `unpriced` line is **not** zero. Detailed rounding/tax policy, partial allocation and rollout approval remain OPEN; v2.3 used whole LKR. Never combine whole-LKR and cents silently. See `../database/database_contract.md`.

## 5. Feature-level contract record — complete BEFORE real integration

Copy this template to the feature's own implementation PR or approved contract register; do **not** replace the canonical full API register with duplicated ad hoc routes.

```yaml
feature_id: "M5-example-task-publication"           # Example only
source_urs_and_screen: "<approved reference>"
backend_owner: "Dev2"
frontend_consumers: ["Dev4", "Dev6"]
method_path: "POST /v1/contractor/projects/{projectId}/tasks/{taskId}/publish"
actor_scopes: ["CONTRACTOR_PM", "organisation_member", "project_member"]
request_schema_ref: "<typed schema + revision>"   # MANDATORY; NOT assumed ready
success_schema_ref: "<typed schema + revision>"
problem_codes: ["<typed machine code(s)>"]
state_before_after: "<approved transition + rowVersion>"
data_projection: "<private vs published DTO allowlist>"
idempotency_and_concurrency: "<defined rules>"
fixtures: "<synthetic, no secrets>"
negative_tests: ["wrong org", "unpublished owner read", "stale version"]
contract_status: "DESIGN_PROPOSED"
approved_by: "<reviewers + date>"
```

## 6. Contract freeze & change procedure

1. **M0**: freeze shared `User/Organisation/Project` IDs, auth/session interfaces, common errors, money transport proposal and secure fixture format. Dev1 owns initial database and migration baseline.
2. **M1 / M2 / M3**: Dev1 publishes typed OIDC/tender/quote/agreement DTOs; Dev3 and Dev5 review/freeze only the routes needed by their screens. Test valid and invalid states.
3. **M4 / M5 / M6**: Dev2 supplies typed execution/contracts while Dev4 and Dev6 may build test-only mocks beforehand. Freeze publish, accepted task, claims, payment and variation **separately**, not as one giant module.
4. **M7**: Dev2 implements governance/business APIs; Dev7 implements Admin Angular. Dev1 supplies MFA/session primitives, not a competing Admin backend.
5. **M8**: validate cross-role activation → site publication → decisions/finance → handover. Unit tests pass independently **before** full integration gate.
6. A field change affecting consumers requires backend DTO revision, explicit change record, compatible client parser tests, PR review and migration review (Dev1 if schema affected). Never silently rename a field across applications.

## 7. Minimum tests per API action

- **Unit:** validation, money arithmetic, state machine rules, authorisation handler and idempotency service.
- **Contract:** DTO JSON round-trip, null vs zero, unknown enum, RFC9457 errors, OpenAPI schema checks in .NET, Angular and Flutter clients.
- **Integration:** real API + PostgreSQL, correct authenticated actor, wrong-org/project and wrong-role denials, stale revision, file publication and replay.
- **E2E:** real Owner ↔ PM ↔ Supervisor journey for relevant transitions; Admin isolation tested independently.

**Cannot mark feature `DONE`:** mock screen only; untyped provisional payload; auth bypass; missing role-negative tests; unreviewed migration; financially meaningful OPEN rule silently guessed.

## 8. Outstanding release dependencies

`OPEN_POLICY`: finance rounding/tax/advances; exact agreement signing evidence; tender expiry/revision rules; Admin per-field metadata allowlist; privacy/retention/GPS; Supervisor Google-linking; protected AI forecast UI/consent. `FEATURE_GATED`: Contractor-originated Owner link, Site Engineer and three forecast/scope-creep AI user journeys. See `../shared_statuses/status_transition_contract.md` and `../permissions/permissions_matrix.md`.
