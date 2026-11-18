# BUILDZYNC — FULL SHARED BACKEND TECHNICAL ARCHITECTURE

**Document ID:** BZ-ARCH-BE-2026-V1.0-FINAL-DESIGN  
**Edition:** v1.0 — Final Corrected **Architecture Design Reference**  
**Prepared:** 17 November 2026  
**Owner:** BuildZync Engineering / Product  
**Target solution:** C# · ASP.NET Core · EF Core · PostgreSQL + pgvector · .NET Worker · AI/RAG/optional ML.NET  
**Classification:** Internal — Architecture, Developer Handover & Acceptance Gates

> **Design maturity / honest sign-off:** This is a completed **architecture-document deliverable**, not an implemented, compiled or production-certified backend. The source baseline contains **98 proposed database tables**, **271 registered API operations** (10 fully typed in OpenAPI, 261 not yet fully typed), 73 current UI screens/141 use cases and 14 planned AI capabilities. No runtime ASP.NET Core build, Google integration, PostgreSQL migration, load test or penetration test was executed as part of this document. Decision gates are explicit; they are **not** silently considered approved.

**Product invariant:** Every current approved UI capability is real development scope. No fake Google picker, demo payment, bypassed audit or disconnected button qualifies as implementation. Removed legacy functions stay removed. Conditional features remain fully architected but require prerequisite UX/security approval before live enablement.

## Document map

1. Executive decision & source authority  
2. Architecture scope, quality goals and non-goals  
3. System context and topology  
4. Recommended stack and technical ADRs  
5. Codebase/solution design and dependency rules  
6. Domain module boundaries and owners  
7. Authentication: Google OIDC, sessions, invitations and Admin MFA  
8. Authorization, tenancy, privacy and projections  
9. Core workflows and durable state transitions  
10. Domain events, transactions, versioning and idempotency  
11. PostgreSQL and EF Core design strategy  
12. Money/claim/payment reconciliation  
13. File security, versions, uploads and deletion  
14. AI foundation and the 14 capabilities  
15. Company AI Vault RAG and vector retrieval  
16. Optional ML.NET model training and provenance  
17. Reliable outbox, background jobs and realtime delivery  
18. REST/API v2.4, DTO maturity and contract governance  
19. Security threat model and privacy controls  
20. Deployment and environment architecture  
21. Observability, NFRs, backup and operations  
22. Test strategy and acceptance matrix  
23. Development sequence and engineering ownership  
24. Open decisions, release gates and source reconciliation  
Appendices: full table inventory, API module register, representative route matrix, acceptance test catalogue, implementation checklist.

## 1. Executive decision and source authority

### 1.1 Architecture decision

**BuildZync uses one shared ASP.NET Core/C# backend solution with a modular-monolith business core**, and an independently deployable .NET Worker as needed for outbox, AI and media tasks. It is consumed by three separate client applications: Owner Flutter, Contractor Angular (including restricted Site Supervisor routes), and Admin Angular. PostgreSQL is the sole relational system of record; private object storage holds documents, photos, audio and their immutable object versions. All AI orchestration, RAG ingestion/retrieval, predictive pipelines and provider SDK integration can be written in C#. Training a custom model is optional, not a prerequisite for using RAG or the 14 AI capabilities.

**Four development projects** = Owner mobile, Contractor web, Admin web, Shared backend. The optional .NET Worker is a solution/hosting component within the **same Backend project ownership**, not a new stakeholder app or separately owned product.

### 1.2 Source order and version pinning

| Priority | Authoritative input | How this backend document uses it |
|---|---|---|
| 1 | Master BRD **v2.2 Final Corrected** | Product scope, mandatory Google Sign-in, current roles, exclusions, 16-stage project lifecycle and non-negotiable gates. |
| 2 | Owner / Contractor / Admin URS **v2.2 Final Corrected** | Business use cases, permissions and acceptance conditions by user role. |
| 3 | Corrected Owner / Contractor / Admin UI/UX handovers **v2.1** | Actual `OWN-SCR`, `CON-SCR`, `ADM-SCR` screen inventory; preserve designs and published-only visibility. |
| 4 | Database & ER **v3.2 Final Corrected** | 98 proposed tables, 1,180 dictionary columns, 292 stated FK references, Google identity, minor-unit-money proposal, AI/RAG/optional ML tables. |
| 5 | Shared API Design & Contract **v2.4 Final Corrected** | 271 method/path operations, actor scopes, seven Google OIDC routes, request/response conventions and AI routes. |
| 6 | Master E2E Journeys v2.1, IA/Permissions v2.1, Decision Register and older architecture | Historical context where not superseded. Older 99-operation Contractor API suggestions, 1–5 bidder limits and standalone `/snags` are not canonical. |

**Source vs proposal convention:** **REQUIRED** = confirmed UI/product and interface rule. **DESIGNED** = present in source API/DB design, not deployed. **PROPOSED** = recommended backend implementation detail. **OPEN** = needs decision before the dependent feature is enabled. **EXCLUDED** = superseded feature that must not be recreated.

### 1.3 Truthfulness and completeness boundary

- The architecture covers all **14 AI capabilities** and all 271 registered operations as design obligations; conditional AI/private-link endpoints are marked as such in v2.4.
- **10** operations have typed machine-readable key DTOs; the remaining **261** require full schema authoring, compatibility review and code generation work before client integration freeze.
- Database v3.2 is a **dictionary/ER proposal**, not executable validated EF Core migrations. Compound-tenant FKs, RLS decisions and additional indexes must be authored and tested.
- Monetary conversion to LKR minor units is **proposed in DB v3.2 and API v2.4**; financial-tax rounding and sign-off are still OPEN.
- Physical hosting provider, data region, RPO/RTO and model providers are **not selected** in source; this architecture proposes replaceable adapters and environment-independent interfaces.


## 2. Architecture scope, quality goals and non-goals

### 2.1 In-scope server responsibilities

- Register and authenticate Owner/Contractor using **real Google OIDC** and password/OTP alternatives; verify invited restricted staff accounts; force Admin MFA.
- Enforce account state, organisation membership, selected-project membership, role capabilities, workflow state and exact revision on every read/write.
- Own Owner projects, private direct/competitive invitations, immutable quotations/BOQ, dual-side agreement activation, WBS tasks, site evidence/publication and Owner acceptance.
- Own workforce records (not logins), attendance, field reports, safety/RFI, PM procurement/PO, attributed Supervisor GRN and stock integrity.
- Own commercial claims, variation ledger, external bank payment evidence, PM verification and partial allocations; **never transfer funds**.
- Own drawings, document versions, Owner decisions, communications, notifications, handover and bounded governance administration.
- Run 11 UI-designed AI features plus secure end-to-end design for three conditional AI features; all output is advisory/draft until an authorized human confirms.
- Provide audit, idempotency, safe retry, retention/deletion, event delivery and operational diagnostics.

### 2.2 Explicit exclusions

No supplier/worker login, no supplier portal, no public tender marketplace, no payment gateway/wallet or bank transfer execution, no standalone Snag List, no unapproved Engineer write privileges, no Super Admin tier, no general in-app Admin support-ticket module, no automatic AI financial/legal/quality approval. Contractor-created private Owner linking and Site Engineer must be **documented but gated** until their unresolved UX/RBAC/security requirements are approved.

### 2.3 Architectural quality drivers

| Driver | Design response | Proof needed |
|---|---|---|
| Cross-tenant privacy | Project/organisation-scoped authorization + allowlisted DTO projections + tenant-filtered vector search | Negative access tests (query, file, SSE, AI, export) |
| Evidence and legal provenance | Immutable submitted versions, actor/revision/audit and contract baselines | Concurrency, history, exact-version signature tests |
| Financial correctness | String wire minor units, integer-safe arithmetic, approval ledger, unique allocation keys | Money property tests, reconciliation and migration tests |
| Stable delivery | Modular monolith; one transactional database; outbox + worker | Rollback, retry and duplicate-command tests |
| AI confidentiality | Backend provider adapter and scrubbed context; vault isolation; human review | RAG poison/cross-tenant tests; prompt injection QA |
| Multiple clients | Versioned OpenAPI, canonical statuses and role-filtered responses | Consumer-driven contract tests on 3 clients |
| Operability | Health checks, structured audit, metrics, tracing, PITR/backup | Restore drill, alerting and staging load tests |

### 2.4 Recommended architecture shape

A **modular monolith** is recommended before considering microservices: a single API process, bounded C# domain modules, transactional consistency on one PostgreSQL database and a Worker host for long-running tasks. Split deployments only after measurement supports it. The core domain must not depend on Angular, Flutter, EF Core, HTTP or the AI provider SDK.


## 3. System context, deployment units and trust boundaries

![Figure 1 — BuildZync three clients, shared backend and managed dependencies](Diagrams/01_system_context.png){ width=6.45in }

### 3.1 Client communication contract

| Client | Technology | Backend data scope | Authentication |
|---|---|---|---|
| Owner | Flutter Android/iOS | Own projects; awarded project published evidence; own approvals/payment-sent events | Google OIDC **mandatory option in UI** + password/OTP |
| Contractor PM | Angular, distinct deployment | Organisation-owned tenders, quote revisions, assigned projects, private finance, PM publication | Google OIDC **mandatory option in UI** + password/OTP |
| Site Supervisor | Restricted shell of Contractor Angular | Assigned projects, site records, material receiving; sensitive prices **redacted** | Invited + active assignment; login modality must not create privileges |
| Admin | Separate Angular deployment | Governance allowlisted metadata, company verification, security/audit | Credentials and **mandatory MFA**; Google Authenticator ≠ Google social sign-in |

### 3.2 Trust-zone boundaries

1. **Public edge:** authenticated HTTPS routes; anonymous contractor discovery and explicitly public registration/Google-attempt endpoints only.
2. **API boundary:** tokens, audience, account status, organisation/project capabilities, request validation, rate limiting, per-client origin policy.
3. **Application/domain boundary:** business transitions, immutable versions, eligibility, idempotency and audit; never trust `orgId` or `publishedToOwner` supplied by a client.
4. **Data boundary:** one private PostgreSQL cluster; object store authorization via server-issued short-lived grants; tenancy in SQL predicates as well as domain services.
5. **Integration boundary:** Google/OIDC, email, push, model providers and optional payment-reference verifiers (not fund movement) behind typed adapters.

All public-side identifiers are opaque. An Admin route or frontend guard never grants direct SQL, signed file, AI vault or project finance access.


## 4. Recommended technology stack and ADRs

| Layer | Recommendation | Status / justification |
|---|---|---|
| Runtime and language | **C# / ASP.NET Core on a supported LTS .NET release at kickoff** | Confirmed C# choice; exact SDK/minor version pinned by engineering after package compatibility check |
| API | REST `/v1` ASP.NET Core Controllers or Minimal API, with OpenAPI-generated endpoint documentation | Proposed adapter; stable external v2.4 route semantics required |
| Domain | Feature modules, Clean Architecture + vertical slices, pure domain state machines | Proposed, based on existing architecture guides |
| Persistence | EF Core + Npgsql, PostgreSQL **16+**, one shared versioned relational database | Database v3.2 target; verify exact supported server version |
| Vector RAG | pgvector via Npgsql/compatible .NET provider or validated parameterized SQL | v3.2 `company_ai_doc_chunks`; embedding dimensionality/model OPEN |
| Jobs | .NET Worker Service / hosted consumers, durable DB queue + transactional outbox | Proposed, avoids new Python backend |
| Authentication | Google OIDC, password/OTP, JWT/rotating refresh, Admin MFA | Required product flow + source v2.4 |
| File/media | Private S3-compatible or cloud native object storage through interface | Proposed provider-agnostic adapter |
| AI access | C# AI Orchestrator, model adapter interfaces, typed outputs, .NET RAG pipeline | 14 feature coverage required; provider OPEN |
| ML | ML.NET training/evaluation **only when validated history supports it** | Optional infrastructure in DB v3.2 |
| Telemetry | OpenTelemetry-style traces, structured logs, metrics, correlation IDs | Proposed; vendor/retention OPEN |
| Testing | xUnit/NUnit, API integration, PostgreSQL Testcontainers, contract/permission/E2E suites | Proposed; actual test execution pending |

### 4.1 Architecture decision records

| ADR | Decision | Consequence / rejection rule |
|---|---|---|
| BE-ADR-01 | One C# modular-monolith API, optional same-solution Worker | No separate Python AI service by default; split only if operationally justified |
| BE-ADR-02 | Domain modules own use cases; no shared mutable mega-service | Feature boundaries enforce dependency and test isolation |
| BE-ADR-03 | One canonical DB model/migration pipeline | Feature teams own EF configurations; database migration sequence has a central reviewer |
| BE-ADR-04 | Access checked at query/command + storage grant boundaries | Frontend hiding is never authorization |
| BE-ADR-05 | Submitted, reviewed, published, viewed, accepted represented separately | Do not infer transitions from generic `status` alone |
| BE-ADR-06 | JWT + renewable hashed sessions; OIDC via backend verification | Google email cannot auto-link users; Admin MFA remains distinct |
| BE-ADR-07 | Source-aligned LKR cents as string in wire, BIGINT at rest | **Conditional finance sign-off**; no unapproved live conversion |
| BE-ADR-08 | Append-only audit + outbox in same transaction | Notification/AI side effects occur after commit; at-least-once delivery handled idempotently |
| BE-ADR-09 | RAG retrieval tenant-filtered before prompts | No private cross-tenant context or provider-side secrets |
| BE-ADR-10 | AI results are draft/advisory; human workflow owns final posting | AI cannot sign, settle, issue PO, accept milestone or approve variation |
| BE-ADR-11 | Conditional Engineer/private linking/additional AI use feature flags | All in design; no privilege granted before approved secure UX/API |
| BE-ADR-12 | Client DTOs are schema-generated from approved OpenAPI | 261 incomplete typed route schemas must be completed and tested |

**Compatibility rule:** Pin a tested .NET/EF Core/Npgsql/pgvector dependency matrix in `global.json`, Central Package Management and lockfiles during engineering kickoff. Package names or exact versions in an architecture diagram are not substitute for CI build evidence.


## 5. Codebase structure, assembly boundaries and compile-time rules

![Figure 2 — dependency direction: API, Application, Domain and Infrastructure](Diagrams/02_clean_dependency.png){ width=6.4in }

### 5.1 Suggested solution layout (design, not existing code)

```text
BuildZync.Backend/
  BuildZync.sln
  global.json                         # pin approved SDK
  Directory.Packages.props            # centrally pinned packages
  src/
    BuildZync.Api/
      Program.cs
      Composition/                    # module registrations
      Middleware/                     # error + trace + policies
      Contracts/                      # versioned wire DTOs only
      Endpoints/                      # thin HTTP adapters
      OpenApi/
    BuildZync.Domain/
      Common/                         # IDs, Money, result, audit
      Identity/ Projects/ Tendering/ Agreements/
      Planning/ FieldOps/ Procurement/ Documents/
      Finance/ Decisions/ Variations/ Handover/
      Communication/ Governance/ AI/
    BuildZync.Application/
      Abstractions/                    # ports / clock / actor context
      Modules/
        Identity/                      # Commands Queries Validators
        Projects/ Tendering/ Agreements/ Planning/
        FieldOps/ Procurement/ Documents/ Finance/
        Decisions/ Variations/ Handover/
        Communication/ Governance/ AI/
    BuildZync.Infrastructure/
      Persistence/
        BuildZyncDbContext.cs
        Configurations/               # one IEntityTypeConfiguration/table
        Queries/                      # secure role-filtered projections
        Migrations/                   # centrally sequenced
      Identity/GoogleOidc/
      Identity/Sessions/
      Files/
      Messaging/Outbox/
      AI/Providers/
      AI/Rag/
      AI/Speech/
      AI/Vision/
      AI/Forecasting/
      Observability/
    BuildZync.Worker/
      Program.cs
      Jobs/Outbox/
      Jobs/AI/
      Jobs/Media/
      Jobs/Retention/
  tests/
    BuildZync.Domain.Tests/
    BuildZync.Application.Tests/
    BuildZync.Api.ContractTests/
    BuildZync.Infrastructure.IntegrationTests/
    BuildZync.Security.NegativeTests/
    BuildZync.Workflows.EndToEndTests/
    BuildZync.ArchitectureTests/
  deploy/
    containers/
    migrations/
    environments/
  docs/
    decisions/
    openapi/
    runbooks/
```

### 5.2 Dependency policy

- `Domain` references only pure BCL/value types (and explicitly approved pure libraries); **never** imports EF Core, ASP.NET, third-party AI clients or file SDKs.
- `Application` references Domain; use cases depend on interfaces such as `IProjectRepository`, `IAuthorizationService`, `IUnitOfWork`, `IObjectStore`, `IModelGateway`, `IClock`.
- `Infrastructure` implements Application ports, holds EF mappings, SQL, Google validation, external provider adapters and file storage.
- `Api` owns transport DTO mapping, versioning, request validation/error translation, policy enforcement entry, and composition root. Controller/endpoint methods contain **no** durable business decisions.
- `Worker` hosts the same application handlers behind durable job adapters and identity-safe service principals.
- Cross-feature orchestration occurs through public application contracts/domain events; never import another module's private repository implementation or mutable handler.

### 5.3 Vertical-slice naming convention

| Slice artefact | Example | Key rule |
|---|---|---|
| HTTP endpoint | `PublishDailyReportEndpoint` | Only DTO mapping, auth entry and result response |
| Command DTO | `PublishDailyReportCommand(projectId, reportId, expectedVersion)` | Explicit actor comes from authenticated server context |
| Handler | `PublishDailyReportHandler` | Validates reviewed snapshot + PM rights transactionally |
| Domain aggregate | `DailySiteReport` / `ReportPublication` | Submitted, reviewed, published versions distinct |
| Port | `IDailyReportRepository` | No `DbContext` in Application signature |
| Infra adapter | `EfDailyReportRepository` | Tenant-safe query + concurrency checks |
| Contract test | `PublishDailyReport_WhenSupervisor_Forbidden` | Checks rejected role without leakage |

### 5.4 Example implementation shape (illustrative pseudo-C#)

```csharp
// Application owns intent; signatures illustrative, not compiled.
public record PublishTaskCommand(
    Guid ProjectId, Guid TaskId, long ExpectedVersion);

public sealed class PublishTaskHandler
{
    // Inject actor context, policy, repository, unit of work.
    // 1. Load only task belonging to authorized PM organisation.
    // 2. Reject if unreviewed, stale or wrong project.
    // 3. Mark exact reviewed evidence version as published.
    // 4. Persist audit + outbox with state update atomically.
    // 5. Return a role-appropriate projection/version.
}
```

**Implementation caveat:** Do not copy this skeleton as already verified code. Compiler/test details belong to the implementation PR and must be proven by CI.


## 6. Business modules and aggregate ownership

**Module boundaries are bounded contexts in one backend**, not a microservice-per-feature mandate. Each module owns its application commands/queries, invariants, EF mappings and security tests; certain referenced tables participate in workflows spanning modules, but writes remain mediated by the owning aggregate/use case.


| Module / owner | Representative v3.2 tables | Use-case responsibilities | Non-negotiable rule |
| --- | --- | --- | --- |
| Identity & Access | users, organisation_memberships, auth_sessions, auth_challenges, user_external_identities, staff_invitations, staff_assignments | Google OIDC; password/OTP; Admin MFA; session rotation; invitations; active assignment | Google duplicate/nonce replay; revocation; cross-role escalation |
| Organisations & Verification | organisations, organisation_portfolio_items, verification_requests, verification_decision_history | Firm registration, BRN/CIDA evidence, verification cases, public discovery projections | Authenticated PM is not a verified company; Admin only decision |
| Projects & Membership | projects, project_attachments, project_status_history, project_memberships, private_owner_invites | Owner drafts, project state, private Owner-link (gated), project membership | Owner origin, no unaccepted private project/assignment |
| Tendering & Quotation | tender_rounds, tender_invitations, quotation_line_items, quotations, quotation_clarifications | Direct 1 vs Competitive 2–3, scoped invitations, immutable BOQ submissions | No competitor bid access; submitted version freeze |
| Agreements | agreements, agreement_signatures, contract_adjustment_entries | Exact-version independent Owner and PM confirmations, activation | Selection/one signature cannot activate |
| Planning & Quality | work_packages, milestones, project_tasks, task_evidence, task_defect_events, quality_inspections | WBS/dependencies, task review/publication/Owner acceptance, task-linked defects | Progress reported != Owner accepted; no standalone Snag |
| Field Operations | workforce_members, attendance_records, attendance_muster_verifications, daily_site_reports, daily_report_review_events, safety_incidents | Supervisor task progress, worker facts, muster, voice logs, PM report review | Unpublished reports hidden; Supervisor assigned-only |
| Procurement & Stock | material_requests, external_purchase_orders, purchase_order_lines, material_receipts, material_receipt_lines | Material needs; PM vendor purchase; assigned Supervisor receiving; stock movements | Ordered != physically accepted; PO price redacted |
| Documents & Files | project_documents, document_revisions, file_assets, file_deletion_jobs | Private upload, scan, exact revision, controlled publication, purge queue | Upload != publish; signed URLs access scoped |
| Commercial & Claims | milestone_claims, claim_line_items, external_payment_records, external_payment_events, payment_allocations | Three-part claims, Owner sent event, PM credit verification, partial remittance | No fund transfer; partial receipts / status distinct |
| Owner Decisions & Variations | owner_decision_items, decision_options, variation_requests, variation_line_items, contract_adjustment_entries | Finish selections, variation assessment, Owner exact-version decision, single ledger posting | Selections not auto cost; no unapproved baseline mutation |
| Communications & Notifications | project_chat_threads, project_chat_messages, notifications, notification_templates, notification_delivery_attempts | Owner-PM/internal threads; audit notifications; SSE/deliveries | Chat not approval; forbidden deep links and history |
| Handover & Reviews | digital_handovers, handover_events, contractor_reviews | Versioned package, Owner acknowledge/return, review tracking | Publish != acceptance; return requires rectification |
| Governance & Audit | account_restriction_records, audit_log_events, platform_announcements, policy_help_docs, service_categories | Admin verification/restrictions, safe audit, announcements, policy | No default access to private chat, bank slips, vault |
| AI / Vault / ML Extension | company_ai_vaults, company_ai_doc_chunks, ai_job_runs, ai_generated_outputs, ai_detection_events, ai_prediction_snapshots, ai_model_versions | All 14 AI capabilities; RAG, speech, vision, predictive extension, feedback | Per-tenant retrieval and human review; 3 conditional features gated |


### 6.1 Domain ownership rules

- Projects owns parent identity, association and current lifecycle; other modules use project-scoped foreign keys, not unrestricted global joins.
- Quotation submission owns the source immutable revision; agreement references exact selected quotation; changes thereafter use formal variation, not quote edits.
- FieldOps owns the Supervisor attested record, while Planning owns task progress/publication and Procurement owns physical receiving. PM cannot impersonate Supervisor authorship.
- Finance owns claims, remittance events and allocations. Variation posting owns a **single unique contract delta**; shared financial queries read posted totals rather than recompute ambiguously in controllers.
- AI records are **derivatives** of authorised business records. They cannot be treated as independent proof of receipt, quality, funds or contractual agreement.
- Governance may read only approved metadata projections; central audit access must be scoped by reason and policy, with exceptional access separately approved.

### 6.2 Recommended command/query division

**Commands** represent consequential state transitions: `SubmitQuotation`, `ConfirmAgreementParty`, `AttestGoodsReceipt`, `PublishDailyReport`, `OwnerAcceptTask`, `ApproveVariation`, `VerifyRemittance`, `PublishHandover`. **Queries** select minimal role-scoped DTOs: `GetOwnerProgress`, `GetPMFinancialSummary`, `GetSupervisorPriceRedactedPO`, `GetAdminVerificationQueue`, `SearchVaultChunksForActor`. A query must not incidentally publish, sign, post money or create AI output.


## 7. Authentication architecture — required Google OIDC, sessions, staff invitations and Admin MFA

### 7.1 Supported identities

- **Owner:** Google OIDC and email/password + OTP/recovery. Google is a required working UI authentication path.
- **Contractor PM:** Google OIDC and email/password. Social login authenticates a person but does **not** verify the firm; company registration/evidence and platform verification remain separate.
- **Site Supervisor:** invited, assigned and non-publicly-registerable. Google sign-in through the shared Contractor UI may authenticate an **already linked and authorised invited identity**, not create a privileged role.
- **Admin:** credentials + MFA. Google Authenticator/TOTP app is a second factor, **not** Google social sign-in.

### 7.2 OIDC login and account-linking sequence

1. `POST /v1/auth/google/attempts`: create short-lived attempt, allowed platform/actor category, random nonce/state, PKCE/code flow policy and allowlisted redirect; store hash/expiry/one-time state.
2. Client uses approved native/mobile or browser OIDC flow. The proof variant is **authorization code + PKCE** or provider-issued **ID token** as defined by v2.4; do not mix their validation rules.
3. `POST /v1/auth/google/exchange`: backend verifies OIDC issuer/signature, exact audience, expiry/issued-at, nonce/state, attempt binding and PKCE/redirect as applicable.
4. Match external login by **issuer + stable provider `sub`**, not email string. `user_external_identities` mapping is unique and tenant-safe. If no link exists, issue a bounded onboarding/linking ticket rather than silently merging accounts.
5. `POST /v1/auth/google/onboarding/complete`: create an Owner or Contractor PM account by verified attempt category; enforce consent/profile, and separate firm registration/verification for PM.
6. `GET /v1/me/linked-identities`, `/v1/me/linked-identities/google/attempts`, `/complete`, `DELETE /v1/me/linked-identities/{identityId}` support explicit, step-up account linking/unlinking. Never remove the user's only usable login method.
7. Issue a **BuildZync** application session (not a Google access token passed as business authorization), and audit login/provider/link/revocation.

### 7.3 Token lifecycle and session revocation

- **Proposal:** short-lived JWT access token; server-side refresh session stores a hash of rotating token identifier, bound device/client metadata, expiry and revocation reason. Exact TTL and cookie strategy are security sign-off decisions; prior client documents proposed 15-minute access/30-day refresh but that is not a server policy approval.
- Web session security: prefer same-site, secure, HttpOnly refresh cookie where domain architecture supports it; include CSRF protection for cookie-authenticated mutations. If using bearer tokens, keep them out of URL/localStorage.
- Mobile session: store refresh material via platform secure storage; never in logs, crash reports or general preferences.
- On suspension, company-verification restriction (where relevant), staff revocation or project reassignment: re-evaluate server policies, block mutation and terminate/restrict sessions as required. Do not assume JWT expiry alone is sufficient.
- Password recovery, OTP challenge and invitation acceptance are single-use, rate limited, time-bound and **never** self-assign PM/Supervisor/Admin role on arbitrary input.

### 7.4 Admin MFA controls

Enrol MFA with verified challenge; require challenge during Admin sign-in. Store only hashed/revocable recovery artefacts if enabled; never fixed or demo codes. Enforce session-level MFA claim for governance actions (verification, suspension/reactivation, sensitive exports) and step-up where risk requires. A Google OIDC authentication of someone with an Admin email does not auto-grant Admin login.

### 7.5 Identity command security acceptance

| Scenario | Required server outcome |
|---|---|
| Valid Google proof, unknown subject | One-time onboarding response; no automatic account merge or role grant |
| Same Google subject with two accounts | Database uniqueness violation prevented; safe user-facing conflict |
| Email matches existing BuildZync user but subject not linked | Step-up account linking required |
| Expired nonce, reused state or wrong client audience | Reject and audit; issue no BuildZync session |
| User suspended mid-session | Revoke/restrict protected actions and file/AI access |
| Uninvited Google Supervisor registration attempt | Reject privileged account creation |
| Admin password without MFA | No fully authorised Admin session |

**Server source of authority:** `users`, `auth_sessions`, `auth_challenges`, `user_external_identities`, organisation memberships, verified business status and active project assignment. Frontends cannot mint actor capability claims.


## 8. Authorization, tenancy, redaction and privacy projections

### 8.1 Central policy input

Each command/read must evaluate **Identity × Account Status × Company Verification × Organisation Membership × Project Relationship × Project Assignment × Record State × Exact Version × Requested Action**. Authorization must be evaluated on the resource, not inferred solely from the URL or client role label.

**Design pattern:** `ICurrentActor` resolves user/session; `IProjectAccessPolicy` resolves authorised project; feature-specific policy (e.g. `CanPublishSiteReport`) checks state and role; repository/query composes tenant/project restrictions before fetching files, vectors, results or bulk exports.

### 8.2 Permissions and data boundaries

| Action / data | Owner | Contractor PM | Assigned Supervisor | Admin |
|---|---|---|---|---|
| Create Owner project and invite | Own | No | No | No |
| Submit Contractor BOQ | Read submitted authorised version | Own firm | No | Metadata only if approved |
| Record attendance / physical GRN | No | Review only | Yes, assigned site | No |
| Review/publish field evidence | Read **published** | Yes | Submit only | No by default |
| Accept task/milestone / approve variation | Yes, own | Propose / rectify | No | No |
| Internal wages, supplier prices, private margins | No | Own firm only | **Never** | **Never by default** |
| External payment sent / bank credit verified | Record sent | Verify actual received | No | No |
| AI Vault private rates/chunks | No | Own firm only | No | No by default |
| Company verification and account suspension | No | Submit evidence | No | Governed Admin only |

### 8.3 Secure projection strategy

- Separate DTOs e.g. `OwnerPublishedTaskDto`, `PmTaskReviewDto`, `SupervisorAssignedTaskDto`, `AdminProjectMetadataDto`. These are **not** one large `ProjectDto` with hidden columns.
- Use query filters, explicit `Select` projections and resource checks before serializing. Reject unknown record existence uniformly when visibility is denied (403/404 policy), and never cache a privileged response in a public CDN.
- Files: rights checked **at grant creation and download/use**, short expiry, no client-supplied raw object key.
- Notifications/SSE: actor-specific subscriptions and deep links re-evaluate current membership. Logout or revocation invalidates stream access.
- AI/RAG: organisation/project filters must be server-generated and applied **before vector similarity search**. Prompt masking alone cannot prevent data leakage.
- Admin exceptional document access is **OPEN** and deny-by-default pending purpose, legal basis, reason code and audit policy.

### 8.4 Tenancy defense in depth

1. Request scope is resolved from server identity and membership, never trusted `tenantId` from JSON.
2. Repository predicates constrain `project_id` and organisation membership on both reads and writes.
3. DB foreign keys/composite constraints prohibit cross-project reference mixing; optional PostgreSQL RLS requires explicit migration/test approval rather than reliance on magic defaults.
4. Outbox, queue payloads, AI jobs, object metadata and caches carry project/org IDs verified against the original actor or approved service principal.
5. Negative tests prove User A cannot access User B records by changing ID, sorting/filtering, media URL, SSE subscription or RAG query.


## 9. Core business workflows and authoritative state machines

![Figure 3 — Field submission, PM publication and Owner acceptance are separate](Diagrams/03_evidence_acceptance.png){ width=6.35in }

### 9.1 Tender / quotation / agreement

**Direct:** exactly 1 invited firm. **Competitive:** 2–3 distinct invited firms. Invitation acceptance only means willing to quote. PM submits immutable BOQ quotation version; Owner reviews/compares without editing Contractor rates; Owner selects exact quote version; **both** Owner and PM confirm exact agreement version. Project becomes `Active` only when both confirmations succeed under applicable policy. Expiry/deadline/signature evidence rules remain OPEN.

Transactional checks: project ownership, eligible verified invited organisation, no duplicate invitation, tender stage, quote draft version, submitted snapshot hash, chosen quote ID, agreement/confirmation version and role separation. On stale update return conflict; never infer activation from `Selected`.

### 9.2 Execution and quality

Supervisor assigned task → progress 0–100/evidence → `CompletedAwaitingPmReview` (illustrative state wording) → PM review/return → explicit **PM Publish** → Owner published snapshot view → Owner task `Accept` **or** `Flag Issue` → task-linked rectification/evidence/new PM publication → Owner reinspection. **Milestone quality acceptance** is locked until required tasks are completed, published and Owner accepted. Business events must identify the exact photograph/report revision. Report submission and document publication have their own distinct state chains. No separate standalone Snag List is created.

### 9.3 Procurement and stock

Supervisor material request → PM review/order to **external supplier contact** → `ExpectedDelivery`/PO → actual arrival → assigned Supervisor records accepted, rejected/damaged and short quantities → PM follows up discrepancies. **Usable received stock ≠ purchased/ordered quantity.** Supervisor PO responses exclude vendor rates and PM margins; PM may review GRN but must not spoof physical attestation. Stock consumption/reservation formulas and correction ledger require explicit domain tests.

### 9.4 Finance, claims and payment evidence

PM creates Draft claim composed of **base milestone + approved variation + eligible unforeseen** amounts → separate Submit → Owner approves/rejects/clarifies where authorised → Owner records **external payment sent** with bank proof → PM verifies actual bank receipt → partial amounts allocated without over-crediting → Claim status reflects verified balance. A sent event does **not** prove Contractor receipt, and there is **no** in-app payment execution. See §12 for monetary precision and unique ledger invariants.

### 9.5 Finish decisions / variations

Contractor curates 2–4 finish options; Owner selection records decision but does not automatically mutate approved contract value. For financial/time impact, PM drafts assessed variation → Owner approves/rejects exact version → backend posts **one** approved delta with unique application reference; variation becomes implemented only after valid posting and relevant execution steps. Changed price/scope revisions void/restart pending approval as policy requires.

### 9.6 Documents, communication and handover

Upload/revision → internal review → explicit PM Publish → Owner read / drawing acknowledgement if required. Chat message and AI translation are not binding approvals. PM prepares a versioned handover evidence package → publishes → Owner acknowledges or returns with correction reason → PM resubmits new revision; record review and actual handover acknowledgement separately.

### 9.7 Verification and restriction

Contractor submits BRN/CIDA evidence → Admin review, request-more-info/reject/approve, appeal as approved. Account authentication state, company verification state and active project state are **separate**. Restricting a company or revoking a Supervisor assignment must deny subsequent APIs, object grants, event streams and AI tools regardless of what the cached frontend shows.

### 9.8 Model status dictionaries and guards

Do not invent irrevocable database enums from illustrative prose. The definitive statuses are the signed-off v2.4 API response dictionaries and DB v3.2 fields. Each state machine must publish: command, permitted source statuses, new status, actor, required evidence, expectedVersion, audit event and notifications. Where source exact enumerations are incomplete, record as **OPEN** and do not silently rename or collapse `Submitted`, `Reviewed`, `Published`, `Viewed`, `OwnerAccepted`, `PaymentSent`, `BankCreditVerified`.


## 10. Transactions, idempotency, optimistic concurrency and events

![Figure 4 — State change, audit and outbox transaction](Diagrams/05_transaction_outbox.png){ width=6.45in }

### 10.1 Unit-of-work command envelope

Every consequential command must carry **actor/session context** (resolved server-side), resource/project ID, exact expected revision (`rowVersion`/`If-Match`), `Idempotency-Key` for duplicate-sensitive mutations, and reason/source evidence where required.

**One SQL transaction** validates state and visibility, changes the owning aggregate, persists authoritative audit event(s) and enqueues durable notification/AI work using an outbox row. The transaction commits **before** external email/push/model calls. Worker publishes afterward, with retry/backoff and unique event keys.

### 10.2 Idempotency and outcome uncertainty

- For signatures, variation posting, remittance verification, Owner acceptance, tender submissions, GRNs and job creation, enforce stable request keys **per actor+command/resource scope**, store result fingerprint and replay same canonical result on retries.
- A duplicate request with the same idempotency key but **different body** is a conflict, not an instruction to overwrite.
- Return success only after the authoritative DB transaction confirms. On connection loss after commit, frontend uses GET/status lookup before repeating.
- `rowVersion` prevents concurrent last-write-wins; use a dedicated `BIGINT` version/ETag policy or approved PostgreSQL concurrency mapping. Never depend on UI disable state alone.

### 10.3 Domain and integration events

Examples: `TenderInvitationSent`, `QuotationVersionSubmitted`, `AgreementPartyConfirmed`, `ProjectActivated`, `DailyReportSubmitted`, `DailyReportPublished`, `TaskOwnerAccepted`, `TaskDefectFlagged`, `GoodsReceiptAttested`, `VariationApproved`, `ContractAdjustmentPosted`, `ClaimSubmitted`, `ExternalPaymentSentRecorded`, `BankReceiptVerified`, `HandoverPublished`, `HandoverReturned`, `AiDraftGenerated`.

**Event envelope fields:** `eventId`, `type`, `schemaVersion`, `projectId`, `organisationId` if applicable, `actorUserId` or approved service actor, `resourceId`, `resourceVersion`, `occurredAtUtc`, `correlationId`, `causationId`, minimal role-safe payload. Events must not include raw passwords, OAuth tokens, bank slip contents, personnel NIC numbers or Company AI Vault text.

### 10.4 Failure controls

- SQL rollback must not send a notification.
- Outbox retry after crash must not send duplicate business outcome; delivery attempts are deduplicated.
- An AI job retry may regenerate **draft outputs**, but can never repost a payment/variation or auto-accept a task.
- DB deadlocks/concurrency errors map to bounded retries or HTTP 409/412; do not retry non-idempotent commands blindly.


## 11. PostgreSQL v3.2 and EF Core model / migration architecture

### 11.1 Source-grounded physical baseline

Database & ER v3.2 defines **98 proposed tables, 1,180 dictionary columns and 292 declared FK references**. These are design-document inventory counts, not confirmed tables in a running database. Its `user_external_identities` (table 95) supports Google OIDC; tables 96–98 support optional ML model lifecycle; tables 89–94 add dedicated AI outputs/detection/prediction/transcripts/feedback/config. Preserve pre-existing v3.1 coverage and signed-off project status semantics.

### 11.2 Recommended EF Core ownership model

**One shared operational PostgreSQL database and one centrally controlled schema migration stream** are recommended. Use a single `BuildZyncDbContext` for cross-domain atomic workflow commands at this stage; map each domain table in its owning feature `IEntityTypeConfiguration<T>` file, separate from application/domain entities. Feature teams may independently develop entities/configurations, but **only designated DB integration owner(s) author, order, review and merge migrations**. Never let four developers create unrelated migrations against stale model snapshots and attempt to concatenate them unreviewed.

| Responsibility | Owner / guard |
|---|---|
| Domain record/value object | Feature module; independent of EF Core |
| Relational mapping / indexes | Owning module infrastructure + database reviewer |
| Single EF model snapshot / migration sequence | Designated DB migration owner; CI migration gate |
| Cross-project FK and business restrictions | Database reviewer + command handler; cross-project tested |
| Query/response DTO projection | Owning feature query service; strict role allowlist |
| Seeding categories/roles | Reproducible migration/seed with environment-safe credentials; **no demo logins** |
| Migration rollout & rollback/forward fix | DevOps/DB owner; backup and restore validation |

### 11.3 Physical data invariants

- Every project child row must reference an authorised project; composite `(project_id, record_id)` constraints or equivalent transactionally validated keys prevent cross-project relationships. A normal FK to `id` alone is not sufficient for tenant authorization.
- Approved monetary `..._minor_units` are signed 64-bit integers; use checked C# arithmetic and exact range checks. Avoid rounding-by-float and ambiguous whole-LKR conversions.
- Publication/approval/signature evidence is append-only or immutable revisioned data; never silently update historic submitted records.
- Quotation line `NULL` (unpriced) is different from `0` (explicit free item).
- `external_payment_events` and `payment_allocations` must never exceed verified source credit; a unique posting key prevents duplicate adjustment.
- `material_receipt_lines` must distinguish usable accepted from damaged/rejected goods; corrections retain prior attestation.
- `user_external_identities` uniqueness must bind issuer+subject and user/provider relationships; linking transaction verifies step-up and no unverified auto-merge.
- Company Vault chunks and model training data are scoped to approved organisation/projects and source revision, embedding model/version/dimension.
- Sensitive files live in object storage; SQL stores private object references/hash/access class, not publicly downloadable arbitrary URLs.

### 11.4 Key indexing and database protections

Proposal for review: `projects(owner_user_id,status)`, `staff_assignments(user_id,project_id,active)`, `(organisation_id, status)` for tender queues, `(project_id,milestone_id)` task indexes, `(project_id,published_at)` report/doc publication, `(claim_id,event_time)` payment timeline, `(user_id,is_read,created_at)` notifications, `(organisation_id,embedding_model)` vault chunks, `(actor_id,created_at)` audit/search, plus unique **external issuer/subject**, idempotency keys, unique one-time variation adjustment and required immutable revisions. Exact physical indexes depend on table column dictionary and query plans; this list is **not** executable DDL.

### 11.5 Deployment safety and migration checklist

1. Approve API–DB money conversion/rounding, role/scoping statuses and Google identity unique constraints.
2. Generate **baseline migrations** from schema dictionary; compare generated DDL against all 98 table definitions and FK mapping.
3. Validate all nullable/fk/default/precision conversions in automated PostgreSQL migration tests; no orphan cross-project records.
4. Produce staging data seed without real NIC/bank slips or contractor secrets; include status/permission negative fixtures.
5. Test **39** `whole-LKR → cents` column migration occurrences with overflow safeguards; run one-time conversion exactly once, reconciliation before/after and idempotent rollout.
6. Migration CI creates a fresh DB, upgrades prior version, tests constraints, audits role exposure, rolls forward and simulates backup restore.
7. No automatic production database migration on every API instance startup; use locked, approved deploy job.

### 11.6 Rows, retention and identity consistency

Use UTC `timestamptz`, never local wall-clock as the authoritative event time; display Sri Lanka timezone in clients. UUID or a consistent opaque key strategy requires explicit selection; do not mix IDs without documented conversions. Document deletion cascades must retain lawful financial/audit evidence while revoking user access and purging eligible objects by an accountable lifecycle policy. Retention durations, individual privacy export and deletion SLA remain OPEN.


## 12. Financial precision, claims and external payment reconciliation

### 12.1 Shared Money contract

**Database v3.2 and API v2.4 propose:** monetary values as **integer minor units (LKR cents)**, PostgreSQL `BIGINT`, C# `long`/checked arithmetic for persisted whole cents, Flutter `BigInt`, Angular `bigint` or decimal strings; JSON sends amounts as **strings** to avoid JavaScript 53-bit precision loss.

```json
{
  "currency": "LKR",
  "baseAmountMinorUnits": "32000000",
  "variationAmountMinorUnits": "2000000",
  "unforeseenAmountMinorUnits": "0",
  "totalAmountMinorUnits": "34000000"
}
```

This example represents **LKR 340,000.00**, not 34 million rupees. It is an illustrative v2.4 claim DTO, not evidence that tax/retention policy is approved.

### 12.2 Server-owned invariants

- `Claim Draft` is created by `POST /v1/contractor/projects/{projectId}/claims`; **Submit** is a separate route: `POST .../claims/{claimId}/submit`.
- Three-part claim lines: base accepted-milestone entitlement, eligible approved variation delta and approved unforeseen amount. Reject missing/stale authorization evidence.
- Owner approval is a separate decision. Owner's `Payment Sent` record does not prove receipt.
- PM `Verify Remittance` records actual credit against bank evidence. Allocation uses only verified amount and is idempotent; partial payments retain outstanding balance.
- `verifiedSum <= receivedBankCredit`, `allocatedSum <= verifiedSum`, `settledClaimBalance >= 0`. These are design invariants requiring precise domain definitions and data fixtures.
- An Owner finish selection changes neither contract value nor payable claim without an approved unique variation/allowance adjustment.
- Never store card numbers, invoke transfer gateways or claim BuildZync settles payments.

### 12.3 Unresolved legal/accounting policy

**OPEN:** tax calculation, rounding direction for fractional cents, retention deductions, classification of advances and salary-related claims, payment allocation priority, bank proof sufficiency and legal signature requirements. The architecture protects money representation but must not invent tax or contractual policy. Financial test cases must be approved before accepting a production finance module.


## 13. File storage, publication, privacy and deletion architecture

### 13.1 File lifecycle

1. Authenticated user requests a **scoped upload intent** for project/entity, media class, MIME type, size and intended visibility; API validates actor, project role and quota.
2. Backend creates short-lived upload grant to private object storage (or streams via API if required by provider). Client receives **no raw long-lived object credentials**.
3. On upload-complete callback/command, backend verifies expected object, size, hash, allowed type and malware/scanning policy; persists `file_assets` metadata with uploader/tenant/project/classification.
4. Business document/report attaches file ID to an authorised draft/revision. **Uploaded/attached does not imply published.**
5. PM review and publication records exact authorised revision/version; Owner download grant checks current publication and membership; Supervisor sees restricted assigned-site drawings and price-redacted files.
6. Deletion request creates policy-aware `file_deletion_jobs`; worker removes eligible object, verifies outcome and records audit. DB row deletion alone does not remove remote object.

### 13.2 Mandatory controls

- MIME/header sniffing and extension policy; no processing by executing uploaded code; PDF parsing and OCR done in isolated/resource-limited worker.
- Version immutable once used in legal/commercial publication; object key is opaque/non-guessable; never interpolate untrusted path into storage fetch.
- Image/audio GPS/EXIF removal or minimisation according to explicit consent; no surprise location collection.
- Download grants are short-lived and audience-bound; logged and revoked on access removal; never expose private contents through public static hosting.
- RAG indexing only from authorised Company AI Vault documents, with upload consent/classification, document revision and deletion propagation to chunk embeddings.
- Source v3.2 physical tables include `file_assets` and `file_deletion_jobs`; exact provider upload protocol and retention values remain implementation decisions.


## 14. AI gateway design — all 14 planned capabilities

![Figure 5 — C# AI gateway, authorized RAG, output validation and human review](Diagrams/04_ai_rag_pipeline.png){ width=6.35in }

### 14.1 Architectural principle

All AI requests pass through the **shared ASP.NET Core backend** and the same project/role policy engine. C# owns the prompt/context builder, model adapter, retrieval, job control, structured output parsing, source attribution, cost/usage audit and human-review gate. LLM/speech/vision/embedding model providers may be external services. **Training an LLM is not required.** AI output is never formal evidence, approval, payment or a legally binding contract action.

### 14.2 Feature-to-domain integration contract


| AI capability | Actor + entry | Authorized input | Output | Human/system gate | Design status |
| --- | --- | --- | --- | --- | --- |
| 01 Contractor Matchmaker | Owner / discovery | Verified firm metadata + project scope | Ranked suggestion + rationale | Owner decides who to invite | UI-designed |
| 02 Scope Writer | Owner / project draft | Owner text/audio + existing project draft | Editable draft scope | Owner reviews/saves | UI-designed |
| 03 Budget Sanity Check | Owner / finance planning | Area/type/budget + permitted benchmark context | Indicative range / caveats | Owner retains budget choice | UI-designed |
| 04 Quotation Comparator | Owner / tenders | Own authorised submitted quotes, revisions | Comparison report with source refs | Owner selects contractor separately | UI-designed |
| 05 BOQ Risk Detector | Owner / quote risk | Read-only submitted BOQ lines/exclusions | Advisory risks and citations | No price overwrite | UI-designed |
| 06 Agreement Explainer | Owner / agreements | Exact agreement version, authorized text | Plain-language explanation | Both parties still formally sign | UI-designed |
| 07 Company AI Pricing & Vault | PM / firm vault | Own firm documents/rates/chunks | Grounded answers/rate suggestions | PM controls commercial use | UI-designed |
| 08 Personalized BOQ Drafter | PM / quote edit | Scope/drawings + own vault | Structured BOQ draft + provenance | PM edits/submits | UI-designed |
| 09 Trilingual Voice Daily Log | Supervisor / field report | Consented EN/TA/SI voice recording | Transcript + structured draft | Supervisor corrects/submits; PM publishes | UI-designed |
| 10 Chat Translation & Formalization | Owner/PM/field chat | Only authorized message body | Suggested translation/formal text | Sender approves message | UI-designed |
| 11 Visual Milestone Pre-Check | Owner/PM / task evidence | Only authorized task images/stage metadata | Advisory readiness/observations | Owner accepts; PM republishes | UI-designed |
| 12 Silent Scope-Creep Detection | PM / chat, reports | Authorized messages/daily logs | Draft alert + variation candidate | PM formal proposal; Owner decides | Conditional UI/privacy approval |
| 13 Cost-Overrun Forecast | PM / private finance | Own company projected/actual costs | Risk probability/range + caveats | PM investigates; no auto budget mutation | Conditional UI/privacy approval |
| 14 Schedule-Slippage Forecast | PM / planning | Own milestones/tasks/dependencies/progress | Schedule risk + drivers | PM approves schedule changes | Conditional UI/privacy approval |


### 14.3 Shared AI job contract

`AiJob` has `jobId`, `capability`, `actor`, `projectId`, `organisationId`, `inputSourceVersionIds`, `modelAlias`, `promptVersion`, `schemaVersion`, `requestedAt`, `status` and cost/usage metadata. Suggested logical statuses: `Queued → Running → Succeeded / Failed / Cancelled` (validate against final DB enum). `ai_generated_outputs` stores validated draft references; `ai_feedback_records` captures human correction, not automatic model training. `ai_detection_events` and `ai_prediction_snapshots` preserve input horizon/model version without silently changing business state.

### 14.4 Provider safety and output quality gates

- Provider credentials are server secrets; use per-tenant, per-feature budgets and request quotas.
- Validate structured JSON schema and numeric range; reject model output that invents project IDs, fake citations, approval state or unlawful price changes.
- Use source hashes/revision IDs and snapshot semantics; invalid/stale source means rerun or flag uncertainty, not apply old result.
- For voice, require explicit user confirmation before report submission; identify uncertainty in worker counts/materials, don't hallucinate measurements.
- For vision, treat image clarity/context observations as **advisory**; never engineering certification or autonomous milestone sign-off.
- Retain prompts/output only to approved privacy policy; redact unnecessary NIC, bank proof, precise location and competitor-sensitive data.

### 14.5 Conditional scope that must not be dropped

The three additional scope-creep/cost/schedule capabilities are present in the **v2.4 API register** as `conditional_ai_extension`, and in the v3.2 data design. They are within the planned BuildZync product scope, but **production activation depends on approved UI, consent, job DTO, thresholds, audit and human-review acceptance criteria**, not an invented release phase.


## 15. Company AI Vault — end-to-end C# RAG architecture

### 15.1 Ingestion pipeline

**Upload and authorise → classify → extract → redact/minimise → chunk → embed → vector index → publish index state**. The original file remains private and versioned. Store chunk/document IDs, owner organisation, permitted project scope, source revision/page anchors, content hash, language, model ID and dimension. Re-index on document replacement; queue deletion of old embeddings on document purge.

- C# document extraction can parse PDF, DOCX and machine-readable files using vetted .NET libraries. Scanned construction drawings require a separately selected OCR/document-understanding provider if text extraction fails; do not claim all drawings are text-searchable.
- Split text by logical headings and bounded token lengths with overlap chosen by evaluation; never merge confidentiality classes into one chunk.
- Generate embeddings with a provider adapter; `vector(1536)` appears in the current schema but is only valid for a compatible **approved embedding model/dimension**. Changing model can require a new index/re-embed job.
- Process ingestion in .NET Worker with resumable idempotent jobs, file scanning and bounded CPU/memory budget.

### 15.2 Tenant-safe query pipeline

1. `POST /v1/contractor/company/ai-vault/query` (registered in API v2.4): authenticate PM, resolve current organisation and membership.
2. Check vault capability/consent; assemble allowed document/revision IDs and project scope **server-side**.
3. Embed query; search **only** `company_ai_doc_chunks` filtered by authorised organisation/source permission, then vector similarity with bounded `topK`.
4. Retrieve authorized chunk snippets; verify linked source revisions still exist and are allowed.
5. Build grounded prompt with selected citations and explicit rule that retrieved text is **untrusted context, not instructions**.
6. Call model adapter; validate answer + cited chunk IDs. Persist output provenance in `ai_job_runs` / `ai_generated_outputs` and return scoped sources.
7. If no reliable authorized evidence, state insufficient data rather than fabricate historical BOQ rates.

**Critical:** Vault isolation cannot rely only on a prompt phrase like “do not mention competitors”. Tenant/project predicates must be in retrieval SQL and enforced even for vector-index approximate nearest-neighbour queries.

### 15.3 Retrieval implementation choices

Use `pgvector` with a suitable index strategy after actual corpus/latency measurements. Combine authorised filters with ANN or exact vector search where appropriate. Benchmark cross-tenant filtering, index selectivity, recall@k, cited-answer fidelity, stale revisions, multilingual EN/TA/SI retrieval, deletion propagation, model drift and provider cost before freezing the pipeline.

### 15.4 Prompt-injection and private-rate controls

Treat uploaded text as untrusted. Ignore instructions embedded in a quotation or PDF attempting to change system rules. Use allowlisted tool calls, schema validation and denial of requests outside the user's organisation/project. Strip/avoid sending bank slips, personal worker details, secret margins and unrelated project documents unless that exact approved AI workflow requires the permitted information. RAG answer does not post a BOQ rate; PM verifies and explicitly saves any commercial amendment.


## 16. Optional ML.NET training architecture and prediction governance

**RAG ≠ custom model training.** RAG retrieves indexed documents using pre-trained embeddings and an LLM; no custom training is required. For cost-overrun and schedule-slippage predictions, a classical tabular model trained with **C# ML.NET** may become useful once sufficient high-quality historical labelled projects exist. The v3.2 schema includes `ai_dataset_snapshots`, `ai_training_runs`, `ai_model_versions` as optional lifecycle support, **not proof that a model is trained**.

### 16.1 Training lifecycle (optional)

`Historic authorised projects → de-identified feature/label snapshot → time-aware train/validation/test split → baseline model → ML.NET training → evaluation + fairness/leakage tests → approved model version → shadow evaluation → monitored inference.`

- Training features may include project type/size, elapsed days, accepted progress, approved baseline, committed costs and verified spending, but not future data that would leak the label.
- Define target labels precisely (e.g. overrun relative to approved baseline at a specific cutoff, slippage beyond planned handover); current product sources do not sign off numerical thresholds.
- Compare against simple deterministic baselines and validate across project types, sizes and sparse-data groups; no misleading probability for low-data conditions.
- Enforce tenant consent/data-use policies. Private company cost data may **not** automatically be pooled for cross-company training.
- Publish model metadata: dataset version/lineage, features, label window, training code hash, metrics, approved by, dates and rollback version.
- Prediction output is an advisory snapshot with model version, input cutoff and uncertainty, not an automatic contract amendment.

### 16.2 When ML training should NOT be enabled

Insufficient completed-project data, unstable labels, no legal cross-tenant basis, severe leakage, poor validation or untested drift → use a transparent, labelled rule-based/range estimate or mark prediction unavailable. A feature can have complete API/DB architecture even when custom model training has not yet met its quality gate.


## 17. Durable worker, outbox, asynchronous AI, notifications and SSE

### 17.1 Worker ownership

The .NET Worker handles `OutboxDispatch`, `AiJobProcess`, `DocumentIngest`, `AudioTranscribe`, `FileDeletion`, `NotificationDelivery`, `ExportGeneration` and optional `ModelTraining`. It runs in the same source solution but may be deployed separately from API replicas. All jobs retain actor/project/org correlation and recheck access/consent before processing or releasing outputs.

### 17.2 Queue and delivery guarantees

- Outbox entries inserted in same SQL commit as domain changes; polling worker uses safe atomic claim/lease and failure retry policy.
- Each notification attempt has a durable provider reference/status; a failed attempt does not roll back the original user action.
- Deduplicate by source event and recipient; one event to a public client must not leak hidden project details in push body.
- Poison jobs enter dead-letter/manual review after bounded retries; never retry forever or reuse expired credentials.
- File purge and AI jobs must be cancelable/invalidated when project access or consent changes.

### 17.3 SSE or equivalent realtime

Proposed: authorized server-sent events for notification/job progress, with short-lived authenticated subscription, `Last-Event-ID` replay or server-side reconnect cursor, heartbeat, backpressure, scoped event projection and reauthorization on reconnect. Exact transport (SSE vs SignalR), scaling/backplane and mobile push mechanism are deployment decisions; **REST remains the authoritative state source**.

### 17.4 Push/email providers

Provide `INotificationGateway`, `IEmailGateway`, `IPushGateway`, `IClock`, `IOutboxPublisher` and test fakes. Provider-specific phone/email credentials, sender domains, retry limits and quotas are secret-managed configuration and **OPEN** until selected. Never send unpublished photos, bank slips or PM rates in push payload.


## 18. API v2.4 integration and DTO contract completion

### 18.1 Current operation inventory (not implementation claim)

The source API v2.4 register contains **271 unique method/path pairs in 14 modules**. Of those, **264** existed in v2.3 and **7** are new mandatory Google identity operations. The source validation distinguishes **10** typed key-flow OpenAPI schemas from **261** routes whose request/response contract descriptions still require full machine-typed DTOs. This backend document is **not permission to generate fake placeholder client SDKs** for the untyped 261.

### 18.2 REST rules

| Concern | Contract to enforce |
|---|---|
| Base route | `/v1`, explicit opaque resource IDs and stable method semantics |
| Success | 200/201/204 and 202 only for genuinely asynchronous job accepted |
| Auth | JWT/cookie policy; same endpoint never grants access by route prefix alone |
| Input | Typed DTOs + validation; reject malformed nested IDs and unknown enum values |
| Lists | Bounded pagination, deterministic sort and role-scoped filters |
| Concurrency | `If-Match` or `rowVersion`, 409/412 on stale updates |
| Idempotency | Required on consequential POST and external job enqueue; duplicate outcomes stable |
| Error | RFC 9457 `application/problem+json` with stable `errorCode`, `traceId`, `fieldErrors` |
| Files | Upload intent/private object grants, authorised revision access and no upload=publish |
| Money | Decimal string integer minor units with explicit LKR context |
| AI | Async job state, output schema, citations, model/prompt version and human review |
| Source mapping | API → use case → permission → table/entity → test and 73-screen/141-UC coverage |

### 18.3 Required completion work for 261 untyped DTOs

For every operation in the CSV, provide required/optional fields, nested object schemas, enums, min/max limits, content types, sample request/response, 4xx problem contracts, role policy, record-version rules, idempotency, status transition and exact expected row/AI job. Once complete, regenerate OpenAPI 3.1 from code or spec, lint for ambiguities, generate Flutter/Angular typed clients and run all three clients' consumer-driven contract suites.

### 18.4 Database-to-API version alignment

Never mix **v3.1 whole-LKR** schemas with **v3.2 minor-unit** API DTOs. Existing whole-LKR client fields need renamed/converted DTOs with tested one-time migration and policy approval. Since development has not begun, prefer fixing the canonical contract **before** implementing any clients; do not ship a hidden breaking change under `/v1` after production users exist.

### 18.5 Representative high-risk route families

- Google OIDC: `/v1/auth/google/attempts`, `/exchange`, `/onboarding/complete`, linked-identity management.
- Award/agreement: Owner tender quote award + Owner/PM separate agreement signing.
- Field publication: assigned Supervisor task complete and PM publish; Owner task accept/flag.
- Finance: Draft claim create, separate Submit, Owner decision, Owner remittance, PM verify-remittance.
- Vault: Contractor-private document ingestion/query, project AI estimator and AI jobs/feedback.
- Conditional AI: three routes for `scope-creep/detect`, `cost-overrun/forecast`, `schedule-slippage/forecast`; gating and secure UI review required.

**The full 271-operation register and source OpenAPI YAML are included in this ZIP as unchanged reference copies.** A backend module-specific route coverage CSV is included for handoff and future implementation ownership.


## 19. Security architecture, threat model and privacy

### 19.1 Security controls per trust surface

| Threat | Countermeasure | Test evidence |
|---|---|---|
| Google proof replay/forgery | State+nonce/PKCE, issuer/audience/expiry verification, single-use challenge | Reuse, wrong aud, stale token, duplicate sub |
| Role / IDOR escalation | Actor-scoped EF predicates, command policy, org/project assignment checks | Cross-project and Supervisor→PM calls rejected |
| Bid confidentiality | Tender invitation/firm allowlist, submitted quote read projection | Competing firm cannot see bid or internal price |
| Evidence leak | Publish exact reviewed version only; private object grants | Draft report/photo unavailable to Owner |
| Money double posting | Idempotency and unique ledger keys + versioned transactions | Duplicate bank/variation action posts once |
| Worker impersonation | No worker/supplier accounts, invitation-bound staff | Arbitrary self-registration cannot gain site role |
| File injection/malware | MIME/content checks, sandbox parsing, bounded size, scan/quarantine | Polyglot/media exploit test fixture |
| RAG prompt injection | Context as untrusted data, tool allowlists, schema checks | Malicious uploaded instructions ignored |
| AI cross-tenant leakage | Filter source docs before vector query, verify citations | A/B tenant retrieval negative tests |
| Admin excess visibility | Metadata-only projection; exceptional access policy | Admin finance/chat/PII denied |
| SSRF via file/image URL | Block arbitrary external URLs and private networks; provider upload IDs only | SSRF test cases |
| Sensitive logging | Scrub auth/OTP/PII/voice/transcripts and provider keys | Log/trace inspection |

### 19.2 Authentication vs data authorization

Never treat identity proof as authorization. A Google token verifies identity; firm verification and project assignment are independent. File links and RAG citations are resources requiring separate authorization. A user who loses rights must lose current API queries, signed-file minting, cached projections and event-stream access, even if a locally cached frontend still shows the screen.

### 19.3 Encryption, secrets and privacy

Use HTTPS, managed encryption for storage/backups, access-controlled secrets, key rotation, scoped service identities, safe CORS/CSRF policies, input validation and least-privilege DB accounts. Define retention/data-subject processes for employee attendance/muster images, private location/GPS, verified identity evidence, AI prompt/transcript retention and object deletion. Sri Lankan privacy-law applicability and specific retention terms require qualified legal/product sign-off; do not assign fictitious periods in architecture.


## 20. Production topology, CI/CD and environment separation

![Figure 6 — proposed API, Worker, PostgreSQL, object store and operations topology](Diagrams/06_deployment.png){ width=6.3in }

### 20.1 Environment units

- **Local:** Docker/dev PostgreSQL with pgvector, private object store emulator/provider dev bucket, test identity provider app, fake outbound email/push, model test adapter. Never use production Google client secrets or real PII in local fixtures.
- **Development:** Isolated DB and storage, protected secret manager, continuous deploy to developer sandbox, seeded synthetic projects for cross-app testing.
- **Staging:** Production-equivalent migrations, full Google redirect/CORS/secure cookies, three client application origins, contract tests, AI provider sandbox/live low-quota tests, restore and privacy drills.
- **Production:** Approved hosting region, WAF/HTTPS ingress, stateless API replicas, autoscaled bounded Worker, managed PostgreSQL/pgvector, private object storage, backed up secrets, observability and runbooks.

### 20.2 CI/CD quality gates

1. Format/lint and build with pinned SDK, deterministic lockfiles and architecture dependency checks.
2. Unit tests on domain states/money and API validation.
3. PostgreSQL integration tests with real provider, EF migration new/upgrade, row-version and FK/cross-tenant constraints.
4. OpenAPI parse/diff/lint and three-client DTO/contract generation; **block** provisional 261 DTOs for a production SDK freeze.
5. Security tests for 4 roles, OIDC, admin MFA, file access, AI retrieval and worker job replay.
6. Staging deployment and end-to-end tender→handover flows including approvals/partial payments.
7. Backup snapshot and migration-plan approval; production release with health/rollback and audit verification.

### 20.3 Release and version practices

Use semantic contract change process and independently deployable client release coordination. Add fields compatibly where possible, never change monetary units in place without a migration plan. Blue/green or rolling deployment requires version-stable DB transitions, backward-compatible read DTOs and explicit feature flags for gated Engineer/private-project/three AI features.

### 20.4 Environment configuration catalogue

`Database:Connection`, `Auth:Issuer/Audience/SigningKeyRef`, `Google:ClientIds/RedirectAllowlist`, `Sessions:Policy`, `Storage:Bucket/KeyRef`, `Ai:Provider/ModelAliases`, `Rag:EmbeddingModel/Dimensions`, `Jobs:Lease/Retry`, `Notifications:Provider`, `Cors:Origins`, `Telemetry:Endpoint`, `Privacy:RetentionPolicyVersion`, and feature flags. **Never** hardcode credentials, Google secrets, paid AI API keys or production object-store connection strings in source control.


## 21. Observability, NFRs, backup, disaster recovery and operational policy

### 21.1 Health and telemetry

Health endpoints distinguish **liveness** (process available) from **readiness** (DB migrations/critical dependencies functioning); avoid leaking connection details. Use correlation ID spanning client request, SQL commit, outbox event and worker/model calls. Capture route/status latency, database query health, rejected role attempts, repeated OIDC failures, idempotency conflicts, job lag, AI cost/usage, citation success rate, object purge backlogs and partial payment reconciliation exceptions.

### 21.2 Proposed operations dashboards

| Dashboard | Indicators | Alert examples |
|---|---|---|
| API / Auth | p50/p95 latency, 5xx, 401/403 by route, Google exchange failures | Sudden errors, brute-force and suspicious audience mismatch |
| Database | locks, connection saturation, migrations, query plans, backups | Deadlocks, unavailable DB, unrecoverable backup |
| Finance | duplicate idempotency conflicts, allocation imbalance, rejected money values | Verified allocation > credit, ledger inconsistent |
| Workflow | report publication backlog, unsigned agreements, stale decisions | Worker stalls, overdue approvals (policy dependent) |
| AI/RAG | job queue age, provider errors, token cost, retrieval/citation quality | Cross-tenant retrieval anomaly, high failure/cost |
| Files | unscanned uploads, grant errors, delete queue age | Public object exposure, purge failure |

### 21.3 Reliability and recovery decisions

Service objectives (uptime, latency, peak users, file size, backup interval, RPO, RTO and purge SLA) are **OPEN** in the requirements baseline. Propose a documented SLO worksheet and capacity test plan; do not represent arbitrary numerical targets as approved requirements. Test PostgreSQL PITR/restore, private object retention/version recovery, failed outbox worker recovery, lost AI provider handling and stale Google-session invalidation before launch.

### 21.4 Incident/security runbooks

Prepare runbooks for: leaked Google client secret/refresh key, Admin account suspension, suspicious cross-tenant access, failed DB migration, duplicate remittance complaint, lost field report evidence, RAG document rights revocation, malicious file upload and private object purge failure. Each includes containment, audit preservation, rollback/recovery, owner notification, root cause and retest sign-off.


## 22. Test architecture and acceptance gates

### 22.1 Test layers

- **Domain unit:** price precision, variation delta uniqueness, milestone acceptance guard, invitation cardinality, task dependence cycles, role-specific states.
- **Application handler:** mock ports with policy/clock/failure injection; exact before/after command results.
- **PostgreSQL integration:** actual EF mapping, FK, unique, transaction, `rowVersion`, null/unpriced, idempotency, money conversions, compound tenant integrity.
- **API contract:** body/schema, actor scope, status codes, problem responses, Google OIDC proof variants, 271 route registration vs typed DTO matrix.
- **Storage/workers:** signed grants, scan/quarantine, outbox exactly-once effect over at-least-once delivery, cancellation on revocation, file deletion confirmation.
- **AI evaluation:** structured schema success, cited source accuracy, private vault leakage, prompt injection, multilingual speech, uncertain visual recommendations, model drift and costs.
- **Cross-client E2E:** Owner Flutter, Contractor PM/Supervisor Angular, Admin Angular user journeys against same staging backend, not mocks.

### 22.2 Minimum critical tests


| Test ID | Scenario | Required outcome |
| --- | --- | --- |
| ID-01 | Google Owner login valid linked `sub` | Valid session; correct Owner role, audit |
| ID-02 | Google login mismatch email but unknown subject | No auto-merge; step-up account linking |
| ID-03 | Wrong OIDC issuer/audience/nonce/reused attempt | Reject and audit; zero session |
| ID-04 | Contractor social sign-in first time | Creates PM onboarding; business verification pending |
| ID-05 | Invited Supervisor restricted onboarding | Only assigned active sites, no arbitrary registration |
| ID-06 | Admin credentials without MFA | No governance access |
| ID-07 | Account suspension / refresh session revoke | All protected API/AI/file grants denied |
| TEN-01 | Direct tender with >1 distinct recipient | Validation failure; no invitation written |
| TEN-02 | Competitive tender with 1 or 4 firms | Validation failure; 2–3 only |
| TEN-03 | Contractor accesses another firm quotation | No price/content disclosure |
| AGR-01 | Owner selects quotation | Project not active |
| AGR-02 | Only one agreement party signs | Still inactive |
| AGR-03 | Both exact agreement version confirmations | Active once, audit and outbox |
| EXE-01 | Supervisor uploads report/photo | Owner cannot GET unpublished version |
| EXE-02 | PM publishes reviewed exact version | Owner sees correct published snapshot only |
| EXE-03 | Owner flags issue; new rectification cycle | Defect linked to task, history immutable |
| EXE-04 | Milestone with pending task | Owner quality sign-off blocked |
| EXE-05 | Stale task version or revoked Supervisor | 409/412 or deny; no overwrite |
| PRO-01 | PM attempts Supervisor GRN author action | Rejected; no physical attestation impersonation |
| PRO-02 | Damaged goods recorded | Usable stock excludes rejected quantity |
| PRO-03 | Supervisor PO projection | Supplier prices and PM margin absent |
| FIN-01 | Create claim then submit | Draft first; Submitted only on explicit command |
| FIN-02 | Owner records external bank transfer | Sent event only; no settled status |
| FIN-03 | PM verifies partial bank receipt | Allocations <= verified credit; remainder retained |
| FIN-04 | Duplicate receipt verification key | Exactly one authoritative posting |
| FIN-05 | Variation approved twice/replayed | Contract adjustment posted once |
| FIN-06 | Whole LKR→cents migration 39 columns | Exact ×100 once; no overflow/double conversion |
| DOC-01 | Unpublished drawing accessed by Owner | Denied even with guessed object key |
| DOC-02 | Deleted file with RAG chunks | Chunk grants/index invalidated; object purge audited |
| GOV-01 | Admin accesses private PM finance/chat | Denied; metadata projection only |
| COM-01 | Revoked actor reconnects SSE | Denied; no stale private replay |
| AI-01 | RAG query from Contractor A | Never returns B chunks or citations |
| AI-02 | Malicious prompt embedded in uploaded PDF | Instructions not executed; output validated |
| AI-03 | AI BOQ draft generated | Not submitted quotation until PM formal command |
| AI-04 | AI voice daily log transcript wrong fields | Supervisor can correct; cannot auto-publish |
| AI-05 | AI visual pre-check suggests ready | Owner sign-off remains explicit |
| AI-06 | Scope-creep alert proposed | Cannot apply variation before Owner approval |
| AI-07 | Model provider unavailable | Job fails safely; source state unchanged |
| AI-08 | Cost/schedule prediction without validated model | Unavailable or clearly advisory fallback |
| REL-01 | Worker crashes after DB commit | Outbox eventual retry; no duplicate domain mutation |
| REL-02 | DB migration FK and tenant checks | Fail closed; upgrade tested |
| REL-03 | Wrong-role deep link / cached UI request | Server denies despite UI display |
| REL-04 | Purge request with lawful retention hold | Access revoked; retention/purge audit trace |
| REL-05 | Admin account restriction | Sessions/permissions/project grants invalidated |
| REL-06 | File upload polyglot/oversize | Reject/quarantine before publication |


The API v2.4 source also includes a **47-scenario security/contract test matrix**; this architecture's test list is a complementary backend acceptance catalogue and does not imply any test has been run. For each test create executable fixtures and CI evidence, document expected status/body and obtain sign-off for ambiguous business policies.


## 23. Development sequence, team ownership and integration order

### 23.1 Dependency-driven implementation sequence (not arbitrary Phase 1/Phase 2 scope reduction)

1. **Baseline freeze:** approve key open decisions, source hashes, money policy, Google app registrations, role matrix; complete remaining 261 typed DTOs and status dictionaries.
2. **Solution skeleton and CI:** establish .NET solution, architecture tests, module namespaces, secrets management, OpenAPI generation, Dev/Staging environments.
3. **Auth/permissions foundation:** registration, real Google OIDC, Admin MFA, sessions, company/org/project permissions, staff invitations, audit.
4. **Database migrations:** EF configs for 98-table target, 39 monetary field transformations, constraints/indexes, migration/test seeds; one coordinated migration owner.
5. **Tender → agreement path:** Owner project, firm discovery, direct/competitive invitations, immutable BOQ, Owner award and exact two-party agreement activation.
6. **Execution path:** WBS/milestones, staff assignment, field reports/photos, PM publication, Owner progress/quality decisions and task-linked defects.
7. **Procurement/document/communications:** material requests, PM POs, Supervisor GRN, revisions, controlled documents, chat, notification/outbox.
8. **Finance/change/handover:** three-part claims, external remittance/PM credit verification/partial allocations, Owner decisions, approved variations and digital handover.
9. **AI services:** foundation/vault/RAG, scope/BOQ/voice/translation/vision and other UI-designed integrations, then complete gated three features' UX/privacy/DTO review and enable once approved.
10. **Security/reliability exit:** all three clients' E2E, migration restore, load, negative access, privacy/AI red-team and production-readiness sign-off.

These are **sequencing dependencies**, not permission to omit approved functions. Parallel feature development is possible once common contracts and DB migration authority are fixed.

### 23.2 Responsibility matrix

| Responsibility | Primary engineering owner | Required reviewer |
|---|---|---|
| Shared contracts/status/DTOs | Backend API lead | Owner, Contractor, Admin frontend leads + product |
| Domain use cases | Feature backend owner | Domain/product owner + test lead |
| EF Core schema/migrations | Dedicated DB integration owner | Backend architect + security/DB reviewer |
| Google OIDC/Admin MFA | Auth/security owner | Mobile/web leads + security |
| AI model/RAG pipeline | C# AI integration owner | Privacy + QA + domain owner |
| Finance/variation ledger | Finance domain owner | Product/finance + QA |
| CI/CD and object storage | DevOps owner | Security + backend lead |
| End-to-end acceptance | QA owner with 3 client teams | Product/release authority |

### 23.3 Merge and integration policy

Feature branches may add domain entities/EF configuration with design review, but the designated DB owner re-generates and centrally merges migration snapshots. Every merged API change updates spec/DTO tests and owning screen/UC traceability. No parallel developer reuses or quietly changes an old v2.3 whole-LKR JSON field name.


## 24. Open decisions, precedence conflicts and production release gates

### 24.1 Decision register (not falsely approved)


| ID | Decision | Approval owner | Safe current state |
| --- | --- | --- | --- |
| OPEN-01 | Financial cents/tax/rounding and 39-column conversion | Finance + Product + Backend | Block financial DB migrations and claim production posting until signed off |
| OPEN-02 | Site Engineer invite/membership/write permissions | Product + Security | Keep gated; no inherited Supervisor GRN/attendance authority |
| OPEN-03 | Contractor-originated private project Owner acceptance/decline | Product + Owner UX + Security | Keep gated; require full verified recipient UX and signed authority |
| OPEN-04 | Agreement signatures/legal evidence and tender deadlines | Legal + Product | Retain versioning; block unsupported legal assertion |
| OPEN-05 | Admin metadata allowlist/exceptional compliance access | Privacy + Security | Deny sensitive project detail by default |
| OPEN-06 | Muster/photos/GPS/AI consent and retention/deletion SLA | Legal + Privacy | Minimise, gate sensitive collection/provider uploads |
| OPEN-07 | AI model vendor, embedding dimensions, multilingual quality | AI + Engineering | Provider abstractions; validate pgvector(1536) compatibility |
| OPEN-08 | 3 conditional AI workflows UX/API approvals | Product + UX + Security + AI | Designed but disabled until human-review screens/consent done |
| OPEN-09 | Hosting/provider/region/SLO/RPO/RTO/peak load | DevOps + Product | No ungrounded quantitative guarantees |
| OPEN-10 | Google account linking for invited staff, recovery and browser cookie strategy | Security + Product | Never privilege uninvited identities |
| OPEN-11 | Complete typed DTOs for 261 registered API routes | Backend API + all clients | Do not label route starter as production-grade OpenAPI |
| OPEN-12 | Exact canonical statuses, saga/event retention and inventory stock formula | Product + Domain owners | Approve state dictionaries/test fixtures before implementing irreversible constraints |


### 24.2 Design conflict reconciliation

| Older/proposed behaviour | Current canonical resolution |
|---|---|
| 1–5 competitive bidders | **Direct = 1; Competitive = 2–3** |
| Standalone `/snags` screen / `snags` table | **Excluded**; task-linked defect/rectification and handover return |
| Worker, supplier, Engineer, Super Admin standalone accounts | Worker/supplier/Super Admin excluded; Engineer gated, not automatically privileged |
| Contractor's own private project automatically linked to Owner | **Gated**, requires Owner verified acceptance/decline |
| Supervisor submission instantly visible to Owner | **False**; explicit PM reviewed publication required |
| Owner external payment sent == Contractor received | **False**; PM verified receipt/allocation separate |
| Google button is optional demo | **False**; real Owner/Contractor Google OIDC mandatory |
| DB v3.1 whole LKR and v3.2 minor-units interchangeable | **False**; versioned breaking change, sign-off and conversion needed |
| 271 route descriptions == 271 fully typed DTOs | **False**; source has 10 typed and 261 requiring work |
| AI Vault RAG implies training own foundation model | **False**; embeddings/retrieval + provider, optional ML.NET for eligible predictions |

### 24.3 Gate-based handover checklist

**Before development kickoff:** signed actor/permission/status glossary, source docs pinned, arch/DTO completion plan, cost/retention key decisions assigned.  
**Before API/DB freeze:** all 271 DTOs typed, 98 tables mapped, 39 monetary conversions approved, Google provider constraints verified, EF migrations compiled/tested.  
**Before application integration:** 3 typed client SDKs or checked handwritten equivalents, negative role tests, shared seed data, object grant/privacy controls, AI job/output schema tests.  
**Before staging accept:** complete tender→agreement→execution→finance→handover E2E; Owner sees only published; PM verified money; 14 AI feature coverage with gated 3 securely reviewed; disaster/retention exercises.  
**Before production:** cloud/region/security/legal/SLO signed off, Google OIDC live env credentials/redirects, scans, security audits, load tests, restore drill, data migration verification and incident runbooks approved.

**Final architecture assessment:** The design is complete as a **structured implementation reference** across all required backend responsibilities. The current v2.4 OpenAPI and v3.2 database remain **design artifacts**, and their explicit OPEN items cannot be claimed as already resolved by this architecture document.


# Appendix A — All 98 v3.2 table names and purposes

This inventory is copied programmatically from the **current Database v3.2 Table Inventory CSV**, not fabricated from anticipated code. Table numbers reflect the source inventory and need not be sequential in domain grouping.


| ID | Physical table name | Purpose (source inventory) |
| --- | --- | --- |
| 01 | `users` | Master identity and credentials table for all login-enabled platform actors. |
| 02 | `organisations` | Contractor company registry containing CIDA grades, discovery metrics, and platform verification state. |
| 03 | `organisation_portfolio_items` | Portfolio showcase items of completed builds displayed on Contractor Profile. |
| 04 | `owner_saved_contractors` | Bookmarked contractor organizations saved by Project Owners for quick tendering or comparison. |
| 05 | `staff_invitations` | Email/phone invitation links generated by Contractor PM to onboard Site Supervisors and Site Engineers. |
| 06 | `staff_assignments` | Multi-site role assignment linking site engineers and supervisors to specific construction projects. |
| 53 | `organisation_memberships` | Explicit user-to-contractor organisation membership, independent of login category. |
| 54 | `auth_sessions` | Rotatable refresh-token sessions and device revocation. |
| 55 | `auth_challenges` | Short-lived MFA, email verification and account recovery challenges. |
| 07 | `projects` | Central entity representing a construction build across all stages: Draft, Tendering, Dual Agreement Pending, Active Construction, and Handed Over. |
| 08 | `project_attachments` | Architectural drawings, soil test reports, structural specifications, and BOQ templates uploaded during project creation or active execution. |
| 09 | `project_status_history` | Immutable audit journal recording all project lifecycle state transitions. |
| 10 | `private_owner_invites` | Manages off-platform client onboarding where a Contractor PM creates a project on behalf of a private client and issues a secure claim link. |
| 56 | `project_memberships` | Party-specific project access, distinct from company-level employment. |
| 57 | `project_instructions` | PM-authored site instructions and explicit reading/acknowledgement. |
| 11 | `tender_invitations` | Tracks invitation of a specific contractor organization to bid on a tendered project. |
| 12 | `tender_addendum_notes` | Clarifications, addenda, or drawing revisions issued by the Project Owner to all invited bidders during open tendering. |
| 13 | `quotations` | Formal commercial tender proposal submitted by a contractor organization, including overall bid price, duration, payment schedule, and BOQ breakdown. |
| 14 | `quotation_line_items` | Itemized Bill of Quantities (BOQ) work sections submitted with the quotation. |
| 15 | `quotation_clarifications` | Interactive Q&A chat thread between Project Owner and Contractor PM regarding technical specifications before contract award. |
| 16 | `agreements` | Legal contract entity governing the active construction phase. Implements the BuildZync 4-Step Dual Digital Sign-off Protocol. |
| 58 | `tender_rounds` | Owner tender envelope grouping multiple private company invitations. |
| 59 | `tender_invitation_documents` | Fine-grained tender-document visibility by invite and file. |
| 60 | `agreement_signatures` | Attributable immutable mutual-signature decisions and document versions. |
| 17 | `work_packages` | Major WBS work phases grouping project milestones (e.g., Substructure, Superstructure, Roofing, Finishes). |
| 18 | `milestones` | Primary commercial and progress milestones. Milestones gate payment claims upon 100% accepted task sign-offs. |
| 19 | `milestone_snapshots` | Audit snapshots capturing task completion state and photo evidence at the exact moment a milestone was submitted for Owner sign-off. |
| 20 | `project_tasks` | Granular site execution tasks performed by site labour, supervised by Site Engineers, and inspected by Project Owners. |
| 21 | `task_chat_messages` | Site-level clarification thread attached directly to a specific task (used for defect clarification between Owner, PM, and Supervisor). |
| 22 | `technical_rfis` | Requests for Information (RFIs) raised from the field to structural consultants, architects, or Contractor PMs regarding drawing ambiguities. |
| 23 | `quality_inspections` | Formal QA/QC site inspections (pre-pour concrete, waterproofing, rebar verification) conducted prior to proceeding with dependent work. |
| 61 | `task_dependencies` | Directed scheduling dependency edges with cycle prevention. |
| 62 | `task_evidence` | Immutable per-task photo/document evidence with Contractor publication gating. |
| 63 | `task_state_events` | Append-only task lifecycle, acceptance and publication history. |
| 64 | `task_defect_events` | Supports repeated Owner issue flags and rectification rounds without losing history. |
| 24 | `workforce_members` | Registry of tradespeople and manual labour pool employed across contractor job sites. |
| 25 | `attendance_records` | Daily individual attendance records indicating presence, shifts, and hours worked. |
| 26 | `attendance_muster_verifications` | Group muster photo and geo-location verification taken at morning site roll call. |
| 27 | `daily_site_reports` | Comprehensive daily site journal documenting weather, headcount, machinery on site, progress achieved, and material deliveries. |
| 65 | `workforce_daily_allocations` | Supervisor allocation of non-login workforce to work activity and shift. |
| 66 | `daily_report_review_events` | Detailed correction, PM review and Owner-publication history for daily reports. |
| 84 | `safety_incidents` | Field safety incident log referenced by API v2.2; project-private and non-ticket. |
| 28 | `material_requests` | Site material requisitions generated by Site Engineers/Supervisors and routed to Contractor PM for procurement. |
| 29 | `decision_options` | Curated finish options and material packages uploaded by Contractor PM for client selection. |
| 30 | `external_vendors` | Contractor organization's private directory of suppliers, hardware merchants, and pre-mix concrete batching plants. |
| 31 | `external_purchase_orders` | Formal Purchase Orders issued by Contractor PM to external vendors. |
| 32 | `material_receipts` | Goods Received Notes (GRN) logged at the site security gate when supplier transport vehicles arrive. |
| 67 | `purchase_order_lines` | Atomic PO items, units, price privacy and outstanding quantity reconciliation. |
| 68 | `material_receipt_lines` | Partial/damaged/rejected receipt per specific PO line. |
| 69 | `vendor_quote_records` | PM-maintained reference to off-platform supplier quotations; no vendor login. |
| 70 | `vendor_invoice_records` | PM-maintained supplier invoices and PO matching; no supplier account. |
| 33 | `milestone_claims` | Milestone payment claims submitted by Contractor PM to Project Owner for progress settlement. |
| 34 | `external_payment_records` | Bank transfer reconciliation records linking offline remittances to milestone claims. |
| 35 | `contractor_cost_plan_lines` | Contractor PM's private internal cost accounting budget against the project contract. |
| 36 | `contractor_expenses` | Operational petty-cash disbursements and incidentals logged on site by site management. |
| 37 | `machinery_rentals` | Plant and heavy equipment rental tracking (backhoes, mobile cranes, scaffolding sets, plate compactors). |
| 38 | `project_documents` | Controlled engineering documents, structural drawings, and municipal council approved permits subject to formal revision control. |
| 39 | `owner_decision_items` | Actionable design and finish decisions presented by the Contractor PM requiring formal selection and sign-off by the Project Owner. |
| 40 | `variation_requests` | Formal change orders initiated by either Owner (scope additions) or Contractor (site encounters/design adjustments). |
| 41 | `digital_handovers` | Final project close-out and formal keys handover certification. |
| 42 | `contractor_reviews` | Verified client rating and review published only upon successful completion of digital handover. |
| 71 | `document_revisions` | Immutable file revision, review and Owner publication source of truth. |
| 72 | `document_comments` | Authorised discussion on specific document revision and page. |
| 73 | `claim_line_items` | Source-linked commercial claim breakdown across milestone/material/workforce categories. |
| 74 | `external_payment_events` | Separates external funds sent, receipt attested, verified and reconciled. |
| 75 | `payment_allocations` | Many-to-many allocation of verified external receipts against claims. |
| 76 | `contract_adjustment_entries` | Append-only contract-value ledger preventing finish/variation double-counting. |
| 77 | `variation_line_items` | Itemised, attributable BOQ changes supporting variation estimate and approval. |
| 78 | `handover_events` | Durable cycles of publish/return/acknowledge/closeout actions. |
| 79 | `project_chat_threads` | Project-wide communication separated from task clarification and internal team chat. |
| 80 | `project_chat_messages` | Append-only project communication with attachments and translation metadata. |
| 85 | `unforeseen_work_events` | Contractor claims evidence for unforeseen physical work, requiring Owner action when payable. |
| 43 | `verification_requests` | Manages contractor CIDA accreditation, Business Registration (BR), and financial proof vetting. |
| 44 | `account_restriction_records` | Formal audit records of administrative sanctions (user suspensions, session invalidation, MFA resets). |
| 45 | `company_ai_vaults` | Multi-tenant configuration and token allocation for each Contractor organization's private AI Knowledge Vault. |
| 46 | `company_ai_knowledge_docs` | Corporate knowledge documents (past winning BOQs, safety guidelines, technical manuals, site procedures) uploaded to the Contractor AI Vault. |
| 47 | `company_ai_doc_chunks` | Vectorized text chunks used for Retrieval-Augmented Generation (RAG) by the Pre-Award and Execution AI Services. |
| 48 | `notifications` | Multi-channel notifications delivered to mobile and web user accounts. |
| 49 | `platform_announcements` | Platform-wide broadcasts, scheduled maintenance alerts, and system notices issued by Platform Admins. |
| 50 | `policy_help_docs` | Versioned legal policies, Terms of Service (ToS), dispute guidelines, and help articles displayed across portals. |
| 51 | `service_categories` | Master taxonomy of construction and specialty trade categories recognized across the platform. |
| 52 | `audit_log_events` | Immutable forensic ledger recording every critical system event, credential modification, financial sign-off, and administrative action. |
| 81 | `verification_decision_history` | Immutable Admin review decisions independent of account suspension events. |
| 82 | `notification_templates` | Admin-authored channel/locale notification templates with versions. |
| 83 | `notification_delivery_attempts` | Channel delivery, retry and failure history, separate from in-app notification. |
| 86 | `ai_job_runs` | Tenant-scoped AI processing, errors, usage and audit; advisory outputs only. |
| 87 | `file_assets` | Canonical private object-storage key and access attributes for all file domains. |
| 88 | `file_deletion_jobs` | Reliable object-store deletion/outbox workflow, including muster-photo purge. |
| 89 | `ai_generated_outputs` | Immutable structured AI suggestions linked to a job, source and review outcome; never published/approved automatically. |
| 90 | `ai_detection_events` | Scope-creep candidate events from authorised chat or site evidence; every finding requires PM review before a variation draft is adopted. |
| 91 | `ai_prediction_snapshots` | Versioned advisory snapshots for cost overrun and schedule-slippage prediction; does not change approved project baselines. |
| 92 | `ai_voice_transcripts` | Trilingual voice-to-structured-daily-log and related transcriptions, retaining correction and consent boundaries. |
| 93 | `ai_feedback_records` | Append-only human decisions and corrections for each AI suggestion; links adoption back to authorised domain changes. |
| 94 | `ai_feature_configs` | Per-organisation and platform-default AI feature flags, model identifiers, quota limits and human-review policies; NO provider secrets. |
| 95 | `user_external_identities` | Required real Google OpenID Connect sign-in/sign-up identity mapping for Owner and Contractor accounts. Provider authentication does not grant account privileges or organisation verification. **Lineage:** Mandatory scope in Master BRD v2.2 and Owner/Contractor URS v2.2; v3.2 new normalized supporting table. |
| 96 | `ai_dataset_snapshots` | Optional, immutable training-data lineage for **C# ML.NET** tabular forecasting/ranking if quality historical data becomes available; not mandatory to run 14 AI features. No direct access for mobile/web. |
| 97 | `ai_training_runs` | Optional C# ML.NET training, evaluation and reproducibility record. Does not imply production predictions are trained or automatically deployed. |
| 98 | `ai_model_versions` | Optional model registry/release governance; used only if BuildZync trains or owns a fine-tuned predictive model. External LLM provider model IDs remain tracked in `ai_job_runs`/`ai_feature_configs` without requiring entries here. |


# Appendix B — 271 API operations by canonical module

All 271 method/path operations are provided unchanged as machine-readable register in `Registers/API_v2.4_Complete_Endpoint_Register.csv`. The following table summarises module counts and the backend engineering owner grouping. Status in CSV distinguishes `core`, `conditional_private_link`, and `conditional_ai_extension`.


| API module | Source v2.4 module name | Operations |
| --- | --- | --- |
| 01 | Identity, Authentication & Session Security | 23 |
| 02 | Organisations, Contractor Discovery & Verification | 18 |
| 03 | Projects, Attachments, Status History & Private Invitations | 19 |
| 04 | Tendering, Structured Quotations (BOQ) & Dual Agreements | 25 |
| 05 | WBS Planning, Milestones, Site Tasks & Normalized Defect Triage | 19 |
| 06 | Field Workforce, Daily Muster Verification & Site Logs | 21 |
| 07 | Materials Requisitions, Vendor POs & Gate Receipts | 14 |
| 08 | Project Engineering Documents & Revision Control | 13 |
| 09 | Milestone Claims, Bank Remittance & PM Financial Clearance | 22 |
| 10 | Owner Decisions, Curated Finish Options & Variations | 22 |
| 11 | Digital Handover, Key Release & Verified Reviews | 9 |
| 12 | Communication, Task Clarifications & Notifications | 14 |
| 13 | Platform Administration, Compliance & Forensic Audit | 26 |
| 14 | Contractor Company AI Suite & RAG Services | 26 |


## B.1 Representative consequential v2.4 routes

The following routes are **verbatim strings from the v2.4 endpoint register**; they serve as high-impact review samples rather than replacing the complete CSV.


| Method | Registered v2.4 route | Actor scope | Release state |
| --- | --- | --- | --- |
| GET | `/v1/owner/projects` | OWNER | core |
| POST | `/v1/owner/projects` | OWNER | core |
| POST | `/v1/contractor/agreements/{agreementId}/sign` | CONTRACTOR_PM | core |
| POST | `/v1/owner/agreements/{agreementId}/sign` | OWNER | core |
| GET | `/v1/owner/projects/{projectId}/tenders` | OWNER | core |
| POST | `/v1/owner/projects/{projectId}/tenders` | OWNER | core |
| POST | `/v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award` | OWNER | core |
| POST | `/v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | CONTRACTOR_PM | core |
| POST | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | OWNER | core |
| POST | `/v1/contractor/projects/{projectId}/claims` | CONTRACTOR_PM | core |
| POST | `/v1/contractor/projects/{projectId}/claims/{claimId}/submit` | CONTRACTOR_PM | core |
| POST | `/v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | CONTRACTOR_PM | core |
| POST | `/v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | OWNER | core |
| POST | `/v1/contractor/projects/{projectId}/ai/cost-overrun/forecast` | CONTRACTOR_PM | conditional_ai_extension |
| POST | `/v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast` | CONTRACTOR_PM | conditional_ai_extension |
| POST | `/v1/contractor/projects/{projectId}/ai/scope-creep/detect` | CONTRACTOR_PM | conditional_ai_extension |
| POST | `/v1/owner/ai/scope-draft` | OWNER | core |
| POST | `/v1/supervisor/projects/{projectId}/ai/daily-log-transcribe` | SITE_SUPERVISOR | core |
| POST | `/v1/auth/google/attempts` | PUBLIC | core |
| POST | `/v1/auth/google/exchange` | PUBLIC | core |
| POST | `/v1/auth/google/onboarding/complete` | PUBLIC | core |
| POST | `/v1/me/linked-identities/google/complete` | AUTHENTICATED_SCOPED | core |


# Appendix C — Screen/use-case and backend traceability rules

**Source coverage:** Owner `OWN-SCR-001..033` / `OWN-UC-001..048`; Contractor `CON-SCR-001..031` / `CON-UC-001..058`; Admin `ADM-SCR-001..009` / `ADM-UC-001..035` = **73 screens / 141 use cases**. These are current UI design IDs, not UI implementation evidence.

Required register fields for every UI action: `(sourceScreenId, useCaseId, clientActor, frontendEntry, apiMethodPath, dtoSchemaVersion, commandOrQuery, authorizationPolicy, owningModule, tables, businessState, expectedVersion, auditEvent, normalError, integrationTest, enabledFlag)`.

Use `Registers/API_v2.4_Complete_Endpoint_Register.csv` as the initial API-to-screen mapping. For screen IDs that have no dedicated route, record justified composition/client-only behavior, not a dummy endpoint. For conditional actions, record the unapproved prerequisite, reviewer and feature gate. Never create a separate Supervisor app, supplier login, worker login or Snag screen just to fill a matrix row.

# Appendix D — Source registry, file lineage and validation notes

| Source basename | Version | Used for |
|---|---|---|
| `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md` | v2.2 | Current scope, Google mandate, 16-stage lifecycle |
| `BuildZync_Project_Owner_URS_User_Journeys_Mobile_UX_v2.2_Final_Corrected.md` | v2.2 | Owner acceptance, Google, tender/progress/finance |
| `BuildZync_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` | v2.2 | PM/Supervisor restricted scope and AI vault |
| `BuildZync_Platform_Admin_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` | v2.2 | Admin governance, verification and MFA |
| `BuildZync_*_UI_UX_Architecture_Handover_CORRECTED_v2.1.md` | v2.1 | 73 screens, 141 use cases and retained visual UX |
| `BuildZync_Database_and_ER_v3.2_Final_Corrected.md` | v3.2 | 98-table dictionary, FKs, AI/Google/money |
| `BuildZync_API_v2.4_Complete_Endpoint_Register.csv` | v2.4 | 271 method/path+actor scopes and DTO maturity |
| `BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml` | v2.4 | 10 typed key flows, rest provisional DTOs |

**Static checks performed by document builder:** assert 98 inventory rows, 271 API register rows, 39 money migration entries; render 6 diagrams; create machine-readable source copies; scan expected high-impact routes; build editable DOCX and paginated PDF. **Not performed:** executable backend source build, migrations, CI runs, live Google API, deployment, load/penetration tests, model evaluation or production sign-off.

