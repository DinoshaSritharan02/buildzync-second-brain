# BuildZync — Shared ASP.NET Core Backend & Database Rules

**Rule ID:** `BZ-RULE-BACKEND-001` · **Version:** 1.0  
**Repository:** `buildzync-backend-dotnet` (team workspace name).  
**Primary owners:** **Dev1** = all PostgreSQL/EF migrations, shared Auth, Draft→ACTIVE backend; **Dev2** = Active→Handover + **Admin governance business APIs**.

## 1. Architecture boundaries (must hold)

- Use **one ASP.NET Core modular monolith** in C# with Clean Architecture separation (`Domain`, `Application`, `Infrastructure`, `Api`) and optional background Worker within the same backend solution. Feature-first boundaries: identity/organisations/projects/tendering/quotations/agreements, planning/field-ops/procurement/documents/finance/decisions/variations/communication/handover, governance and AI.
- Domain must not reference API, EF Core, UI frameworks or LLM SDKs. Application use cases depend on domain and abstractions. Infrastructure implements persistence, provider adapters, outbox, storage, auth and AI. API binds routes, auth, validation, response mapping and DI; keep business transitions out of controllers.
- One canonical `User`, `Organisation`, `Project` identity across all modules. Do not fork Project for Admin reporting, Finance or Active Project. No separate Admin database or duplicate backend service.
- Build and test each feature/module independently. Modules communicate through approved application interfaces, IDs and transactional/outbox events, not by direct querying another module's implementation tables without reviewed contract.

## 2. Immutable developer ownership

| Concern | Dev1 | Dev2 |
|---|---|---|
| PostgreSQL provisioning + pgvector | **Own** | consume/review |
| Shared DbContext, model snapshot, ordered EF Core migrations | **Only coordinator/merge owner** | feature entity configurations/proposals |
| OIDC sessions, JWT/refresh, Admin credentials+MFA, invitation identity | **Own** | consume auth abstraction |
| Shared authorisation infrastructure, canonical IDs/status primitives | **Own** | define/apply feature policy requirements |
| Owner project draft, discovery/invitation, quotation, exact-version agreement and activation | **Own** | consume real ACTIVE project |
| Active WBS/tasks, field operations, procurement/GRN, files, claims/finance, variations, communication, handover | review shared interfaces | **Own** |
| Admin verification, user restrictions, registry projections, announcements, audit/settings business APIs | auth/DB support | **Own** |
| AI/RAG | tender/company Vault and shared gateway foundations | active execution/voice/vision/prediction feature workflows |

When Dev2 needs a DB table/FK/change: implement/review feature domain config in a separate feature branch, prepare migration-impact request, **do not independently publish or merge another EF migration/snapshot**. Dev1 integrates mappings from the current branch and creates the ordered migration, verifies clean/upgraded test DB, then publishes schema revision for Dev2 integration.

## 3. M0 database and API foundation acceptance

1. Build/restore the entire .NET solution from a clean checkout. Health endpoint returns a real response.
2. Provision **PostgreSQL 16+** and pgvector with secret-less checked-in templates. Validate real DB connection and extension existence.
3. Map reviewed v3.2 **98 proposed** physical entities as appropriate; validate keys/FKs/uniqueness and **identify pending policy fields**, do not assert 98 actual tables without inspection.
4. Run EF migration **from zero**, then from previous revision (once one exists) on disposable test databases. Record migration IDs and compatibility.
5. Provide synthetic Owner, PM, Supervisor, Admin identities and **seeded ACTIVE project** for tests only; restrict fixture configuration to development/test and make it impossible to enable in production.
6. Publish shared DTO/error conventions, role/project membership policy interfaces, identity session abstractions and versioning rules. `03_contracts` is authoritative for what is approved/frozen, not a new endpoint invented in a task.
7. Unit, architecture, migration and smoke tests run in CI; backend feature modules compile without external Google/AI credentials via test doubles.

## 4. API contract and transport rules

- The **v2.4 design registers 271 method/path operations** but only 10 key flows are fully typed; **261 DTOs are provisional**. For an endpoint being implemented, freeze method/path, JSON schemas, actor/project scope, status pre/postconditions, error behavior, pagination/filtering and version/concurrency BEFORE parallel UI integration.
- Do not invent controller URLs, DTO field names, payment flags or final enum wire strings. If a route is missing, log `API_GAP` and propose review; no silent endpoint mutation.
- API must derive `userId`, `organisationId`, roles and resource permissions from authenticated server context; never trust client-supplied actor/tenant identifiers without verifying ownership.
- Validate all command input server-side. Use stable IDs and record version checks for irreversible transitions; return appropriate authorization, conflict, validation and not-found errors without leaking hidden resources.
- Mutations that can replay (agreement activation, publication, payment allocations, variation application) must be transactional/idempotent with audit/event correlation. Avoid N+1 DB queries and return role-projected DTOs, not EF entities.
- Financial numbers: v3.2 **proposes** signed BIGINT minor units and JSON decimal strings; legacy whole-LKR and tax rounding require approved migration. Never use floating point for canonical money or silently cast old and new scales.

## 5. Authentication / authorisation implementation

- Owner and Contractor support **real Google OIDC** server verification and the approved alternative credential flows. Bind external provider identity by `(issuer, subject)`; avoid auto-merging solely by matching email. Tokens must be audience/state/nonce/expiry validated as protocol requires.
- Admin privileged account is controlled/invited plus server-enforced MFA and revocable sessions. Google social login is **not** an Admin option. A valid login does not imply company verified or project member.
- Supervisor is invite-bound and project-assignment scoped. Test negative cases for unassigned projects, unverified company eligibility (where policy approved), suspended actors, expired/revoked sessions, wrong company, private assets and stale versions.
- Client authorization guards do not replace backend resource checks; audit decisions with actor, scope, old/new state, version, time, correlation without writing secrets/PII into logs.

## 6. Domain invariants: tested before integration

| Feature | Positive case | Mandatory negative case |
|---|---|---|
| Tender | Owner sends direct RFQ to 1 or competitive tender to 2–3 eligible firms | 0 / 4 firms; unauthorized bidder; competitor quote leak |
| Quotation | Submitted BOQ/quote preserved by immutable version | silent overwrite of selected quote |
| Agreement | both authorized parties confirm same version; one atomic ACTIVE | one-sided/stale confirmation or double ACTIVE |
| Field | assigned Supervisor submits, PM reviews and publishes | Owner sees draft or reviewed-only report |
| Quality | Owner task linked flag → rectification → republish → reinspect | standalone snag or AI autoaccept |
| Procurement | PM approves PO; assigned Supervisor attests physical GRN | PM impersonates site-receipt signature |
| Finance | external payment proof recorded; PM verifies actual bank receipt | proof automatically becomes settled; float/duplicate allocation |
| Variation | authorized Owner approval applies baseline delta once | stale approval or double ledger entry |
| Admin | Dev2 exposes explicit metadata-projected governance endpoints | Admin inherits PM commercial powers |
| Handover | PM publishes package; Owner returns/acknowledges correct version | upload alone completes project |

## 7. Files, AI, asynchronous processing

- Store actual user files in private object storage; DB keeps scoped metadata/revisions. Generate time-limited access only after backend authorization and object/version validation.
- Use outbox/worker for durable notifications and AI/media jobs as designed; retry-safe consumers and deduplication are mandatory for side-effecting jobs.
- AI provider API keys, vector stores, speech/vision calls and **Company Vault/RAG retrieval** are backend-only. Filter retrieval by company/project permission **before** retrieval/prompt construction; log provenance without raw secret content.
- 14 planned AI capabilities remain advisory. AI 12–14 remain `FEATURE_GATED` pending UI/threshold/privacy/permission sign-off. ML.NET custom training is **optional**, not part of basic RAG requirements.
- Provider, storage, email/SMS, push and cloud vendor choices are OPEN; create abstract ports and test doubles rather than making unapproved vendor lock-in.

## 8. Test gates and PR evidence

- Domain: pure unit/state-transition tests with fake clock and storage ports; no live DB for every unit test.
- Infrastructure: integration tests against **real disposable PostgreSQL**, migration replay, FK/transaction/idempotency, tenant isolation and object grant logic.
- API: real auth/token tests, RBAC, role/project access, exact-version conflicts, OpenAPI contract tests and negative 401/403/404 boundaries.
- Cross-client: Dev1 tests Draft→Tender→Agreement→ACTIVE; Dev2 tests ACTIVE→Supervisor submit→PM publish→Owner decision→Handover plus Admin verification/registry. Finance and AI need human-approval tests.
- Every PR includes domain/requirements ID, changed DTO/API/migrations, test command and actual result, security impact, consumer handoff. `NOT_RUN` is never written as `PASS`.

## 9. Forbidden shortcuts

No hardcoded fake OAuth success, no Admin MFA bypass, no code-side magic `project.status=ACTIVE`, no direct frontend DB or LLM calls, no duplicate `DbContext` migration authority, no unscoped company Vault retrieval, no auto-payment, no new Supplier/Worker login, no silent schema rename, no unchecked AI output writes.

**Related:** [`../../03_contracts/database/database_contract.md`](../../03_contracts/database/database_contract.md), [`../../03_contracts/api/api_contract_index.md`](../../03_contracts/api/api_contract_index.md), [`../global/global_rules.md`](../global/global_rules.md).
