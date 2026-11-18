# BUILDZYNC

## Overall Solution Architecture — v1.0 Final Design Reference

**Document ID:** BZ-ARCH-OVERALL-2026-V1.0  
**Architecture type:** System context, logical containers, component boundaries, runtime interactions and external systems  
**Reference baseline:** Master BRD v2.2; Owner, Contractor and Admin URS v2.2; corrected UI/UX handovers v2.1; API Contract v2.4; Database and ER v3.2; four component architecture documents v1.0; system DFD v1.0; Technology Stack v1.0.  
**Design status:** Final consolidated *architecture design reference*. Logical components and contracts are proposed/defined, not evidence of an already deployed system. Unselected provider or policy values are clearly identified.

---

## 1. Overall Architecture — System at a Glance

BuildZync is a **three-client, single-shared-backend construction collaboration platform**. The separately deployed user-facing clients are **Project Owner Mobile (Flutter)**, **Main Contractor Web (Angular, containing a restricted Site Supervisor workspace)** and **Platform Admin Web (a second, independent Angular application)**. They communicate with a **single C# / ASP.NET Core REST API**. The API hosts bounded business modules under a **modular-monolith / Clean Architecture** design. PostgreSQL with pgvector supplies relational and authorized vector data, while private object storage supplies media. A .NET Worker handles durable asynchronous jobs. An internal C# AI gateway invokes authorized external model services and optional future ML.NET models.

![Figure 1 — Complete system context, applications, shared backend, data systems and external providers](Diagrams/01_System_Context.svg)

**Primary architecture invariants:**

1. Only the shared backend can authorize business actions or read private PostgreSQL rows, company AI vectors and protected file assets. No Flutter or Angular client connects directly to these stores.
2. Owner and Contractor Google Sign-in/Sign-up are **required real OIDC flows**; Admin uses credentials plus mandatory MFA. A successful provider login does not by itself grant a project/company role.
3. A Site Supervisor is a **restricted actor inside Contractor Angular**, not a fourth UI application, and is only authorized for assigned site operations.
4. Business state changes follow exact source records, allowed transitions, actor permissions and revisions. AI advice cannot approve milestones, contracts, variations or payments.
5. The sole source of truth for BuildZync project/financial state is PostgreSQL. Object storage carries binary evidence with database-owned metadata and access control.
6. Money is represented in the current v3.2/v2.4 design as **LKR minor units** (integer-safe representation); BuildZync records **external** bank remittance evidence and verification but never executes a bank transfer.

### 1.1 Architecture boundaries

| Boundary | Element | Actual role in the solution |
|---|---|---|
| Client | Owner Flutter app | Project initiation, sourcing, agreement, published progress, quality acceptance, payments recorded, chat, AI, handover |
| Client | Contractor Angular | Contractor PM commercial, project and site-management workspace |
| Client sub-area | Supervisor restricted routes | Attendance, reports, task evidence, material receipt for assigned projects; **same Contractor deployment** |
| Client | Admin Angular | Verification, account restrictions, limited metadata oversight, announcements, audit and policy governance |
| Application/API | ASP.NET Core shared backend | Authentication, authorization, transactions, core business logic, DTO projections, notification events, AI orchestration |
| Asynchronous execution | .NET Worker and outbox | Durable message delivery, media/AI tasks, retries, maintenance jobs |
| Relational/vector persistence | PostgreSQL + pgvector | Transactional tables, immutable histories, AI vectors and audit/outbox state |
| Media persistence | Private object storage | Versioned drawings, reports, photos, evidence, audio and associated protected files |
| Third-party integrations | Google identity, model APIs, email/SMS/push | Backend-mediated external capabilities; **providers are replaceable where not selected** |

## 2. System Context: Users, Clients and External Systems

### 2.1 Actors and application ownership

| Actor | Entry application | Authorized architecture surface | Excluded surface |
|---|---|---|---|
| Project Owner | Flutter Android/iOS | Own projects, tenders, quotes, agreements, published evidence, quality/finance decisions | Contractor internal wages, private margin, firm AI Vault |
| Main Contractor / PM | Angular Contractor | Own firm onboarding, tender responses, BOQ, project planning, internal commercial records, PM publication and handover | Other firms' private data; unilateral Owner approval |
| Assigned Site Supervisor | Contractor Angular restricted shell | Assigned-site attendance, daily logs, task photos, physical goods receipt and internal collaboration | PM-only prices, internal wages, external payment verification, owner approvals |
| Platform Admin | Angular Admin | Contractor verification, account governance, redacted project metadata, audit and announcements | Default access to private chats, bank slips, firm margins and AI Vault |

Construction workers, suppliers and external vendors are **managed records and external parties**, not automatically authenticated BuildZync users. Site Engineer references remain an architectural extension boundary until its role provisioning and permission model is approved; no accidental inheritance of Supervisor or PM privileges.

### 2.2 External services and system ownership

- **Google OpenID Connect:** provides identity proof for mandatory Owner/Contractor Google flows. BuildZync issues and owns its *own* application session and role checks after verification.
- **Email provider:** delivers verification, invitations and transactional notifications. The provider is an output channel, never an authorization authority.
- **SMS gateway:** permitted for approved OTP/alerts; channel/vendor selection is open.
- **Push notification provider:** delivers background/mobile notifications; Firebase Cloud Messaging or an equivalent provider is a proposed adapter, not a finalized vendor commitment.
- **External AI providers:** LLM, speech recognition, vision and embeddings accessed from C# backend services. No client-side API keys.
- **External bank:** **outside the BuildZync integration perimeter** for settlement. Owner and PM interact with their banking systems separately; BuildZync stores evidence and verified records only. No direct bank API or payment gateway is assumed.
- **Hosting and telemetry providers:** managed compute/network, managed database, object storage, secrets, and logs/metrics chosen through provider-neutral interfaces; vendors/regions remain open.

## 3. Logical Container and Deployment Architecture

![Figure 2 — Public clients, backend execution, private data zone and external provider boundaries](Diagrams/02_Logical_Containers.svg)

### 3.1 Runtime containers

| Container | Implementation | Trust placement | Primary dependencies |
|---|---|---|---|
| Owner Mobile | Flutter/Dart + Riverpod + GoRouter + Dio | End-user device | HTTPS API, platform-secure session store |
| Contractor Web | Independent Angular + TypeScript + Signals/RxJS + MVVM | Browser / dedicated web origin | HTTPS API; restricted Supervisor routes |
| Admin Web | Independent Angular + TypeScript + Signals/RxJS + MVVM | Browser / separate web origin | HTTPS API, MFA-driven Admin identity |
| API Edge | TLS endpoint / gateway or ingress | Public-to-private boundary | Routing, rate limits, request origin controls |
| Shared API | ASP.NET Core C# host | Private app/service zone | Domain services, EF Core, private storage, authentication, AI adapters |
| Background Worker | .NET Worker Service, same backend solution | Private service zone | Durable job/outbox state, storage, notification/AI providers |
| Relational DB | PostgreSQL 16+ with pgvector extension | Private data zone | EF Core / Npgsql access only |
| Private media | S3-compatible or cloud-native private object storage | Private data zone | Backend-issued upload and read grants |
| Third-party providers | OIDC, AI, email/SMS/push | External services | Only validated, credentialed backend adapters |

The API/Worker may be hosted together during early deployment or separately as different processes. They are not separate customer-facing backend products. The modular-monolith design aims for consistency within one relational source of truth before introducing distributed microservices.

### 3.2 Communication direction

**Synchronous:** Flutter/Angular sends authenticated HTTPS requests to the `/v1` API. Controllers/minimal endpoints validate input; the application layer checks permissions and invokes domain rules; EF Core persists the transaction and returns an **allowlisted actor-specific response**.

**Asynchronous:** A committed transaction writes a domain/integration event to the **transactional outbox**. The Worker consumes it with retry and idempotent delivery, handles queued AI/media processing and transmits restricted notifications. An optional SSE stream or authorized polling updates open screens. Push/email delivery is not itself confirmation of a business decision.

**Binary content:** A client requests authorized upload intent; the backend binds an object to project, actor, type and access scope; media is uploaded into private storage, then scanned/validated where policy requires. Upload completion does not automatically publish content to another role.

## 4. Backend Core — Logical Component Model

![Figure 3 — API, central policy, modular domain/application core and infrastructure adapters](Diagrams/03_Core_Backend_Modules.svg)

The application-facing solution is **modular monolith + Clean Architecture principles**: REST/adapters at the edge, application commands and queries inside, business invariants in the domain, and EF Core/provider implementations in infrastructure. Internal module boundaries are explicit even when all run in the same ASP.NET Core host.

### 4.1 Component catalogue

| Core module | Responsibilities | Data / boundary notes |
|---|---|---|
| Identity & Sessions | Google OIDC exchange, credentials/OTP, secure account linking, session refresh/revoke, invited staff | Provider `issuer + sub` identity linking; no role from email alone |
| Organisations & Verification | Contractor profile, firm eligibility, BRN/CIDA evidence and verification decision | Public company view is curated; verification is Admin-governed |
| Projects & Discovery | Owner project intake, project status, company discovery and invitation eligibility | Project identity and lifecycle owner |
| Tendering & Selection | Direct one-firm RFQ, private competitive 2–3 firms, tender rounds, response handling | No public marketplace or legacy 1–5 tender rule |
| BOQ / Quotations | Structured line items, exclusions, revisions, quote comparison, exact selected version | PM owns authored revision; Owner only submitted authorized versions |
| Agreements & Activation | Versioned agreement, two independent confirmations, effective activation | Selection is **not** activation; active workspace requires server transition |
| Planning & Quality | WBS, milestones, tasks, dependencies, status/progress, evidence, defects, milestone quality acceptance | Reported percentage and Owner-accepted percentage distinct |
| Field Operations | Site workforce, daily attendance/muster, daily reports, evidence, assigned staff | Supervisor attestation and PM publication are separate actions |
| Procurement & Receipts | Requests, external vendors/POs, material receiving, GRN, inventory effects | Ordered is not received; Supervisor sees redacted PO prices |
| Documents & Media | Project drawings, revisions, file metadata, controlled publication, download access | Asset upload, document revision and visibility are different states |
| Finance & Payments | Claims, claim submissions, payment-sent records, bank credit verification, partial allocation | External payment **tracking**, no settlement execution |
| Decisions & Variations | Owner finish/material decisions, variations, approvals, unique posted contract delta | No automatic contract change from chat or AI result |
| Communications | Project chat, task-linked clarifications, private staff chat and recipient-scoped notifications | No chat message is a formal contract approval |
| Handover & Closeout | Versioned handover package, return/acceptance, rectification and review | PM publish is distinct from Owner handover acceptance |
| Platform Governance | Admin verification, restrictions, announcements, allowed oversight and audit access | Metadata-only projection; no unrestricted project data |
| AI Gateway & Vault | 14 planned AI capabilities, vault ingestion/retrieval, model calls, job/output provenance | AI responses are validated drafts and never authoritative approvals |
| Shared cross-cutting services | Authorization, audit, outbox, idempotency, money, time, file policy | Shared across modules, single source for common invariants |

### 4.2 Vertical module interactions

Modules exchange **application commands, queries and domain events**; they do not bypass each other by modifying unrelated aggregates. Examples:

- **Agreements → Projects:** successful mutual agreement confirmation requests the **one authoritative activation transition**.
- **Projects → Planning:** active project membership/contract baseline permits WBS execution; Dev/actor-specific UI cannot manufacture `ACTIVE` state.
- **FieldOps → Planning/Owner projection:** Supervisor evidence is recorded as submitted, PM publishes an approved snapshot, then Owner may inspect or flag it.
- **Procurement → Stock:** an attributed goods receipt affects recorded received quantities; purchase order issuance alone never proves physical arrival.
- **Finance ↔ Variations:** only an approved, uniquely posted adjustment modifies the contract ledger; failed retries cannot duplicate an adjustment.
- **AI → Domain:** AI produces a recommendation or draft; a separate authorized application command performs any accepted state change.

## 5. Identity, Authentication, Session and Authorization Architecture

### 5.1 Authentication by application

**Owner and Contractor:** Real Google OIDC is a required UI authentication path, alongside existing credential/OTP routes. The client initiates an allowed Google flow; the backend validates signed identity proof, issuer, audience, nonce/state and PKCE/redirect properties as appropriate. It links by stable `issuer + sub`, not by matching an email string. The backend then issues BuildZync-owned application tokens/session and checks account/firm/project state.

**Supervisor:** Enters through invited/assigned Contractor access. Google login within that common web shell may authenticate an already linked user but cannot provision a privileged role without an invitation/assignment.

**Admin:** Separate credentials and **mandatory MFA**. A TOTP/Google Authenticator app is a *second-factor mechanism*, not Google social sign-in. The Admin web application never inherits Owner or Contractor OIDC role authorization.

**Session boundary:** Short-lived access credentials with revocable, rotating refresh sessions; secure browser cookie strategy (where compatible) or platform secure mobile storage. Role, account suspension and project assignment are rechecked server-side. Exact session TTL remains a policy choice.

### 5.2 Policy and data projection

Every protected operation evaluates:

`Authenticated actor → account status → organisation membership → company verification/eligibility → project relationship / assignment → role capability → record visibility + workflow status → exact requested revision`.

Server projections, rather than CSS/button hiding, enforce access:

- `OwnerPublishedTask` exposes **PM-published** evidence only.
- `ContractorPmProject` can include firm-private finance/operations for its own organization.
- `AssignedSupervisorTask` limits projects and excludes PM-only sensitive commercial fields.
- `AdminProjectMetadata` returns only governance-approved metadata; confidential messages, slips and Vault chunks are excluded.

Cross-tenant authorization applies to normal SQL queries, exports, file signed URLs, SSE notifications, RAG embeddings retrieval and any cached response. Data retrieved for AI is **equally permission-scoped**.

![Figure 6 — Four actor categories, server resource policy and restricted data projections](Diagrams/06_Trust_And_Data_Access.svg)

## 6. Core Construction Lifecycle and Integration Boundaries

### 6.1 End-to-end sequence

`Project Draft → Contractor Discovery → Direct RFQ / Competitive Tender → Tender Response → BOQ / Quotation → Owner Evaluation → Agreement Selection → Both Parties Confirm → ACTIVE Project → WBS / Site Operations → PM-Published Progress → Owner Inspection → Claims / Variations / Materials → Handover → Owner Acceptance / Rectification → Closeout`.

This is a business-state chain spanning several modules; it is **not** a requirement that each UI step use a separate backend service. The agreement/activation command is an explicit internal boundary between pre-active and active-project responsibilities.

### 6.2 High-risk application interactions

![Figure 4 — Contract activation, field-evidence publication and external payment tracking](Diagrams/04_Key_Interaction_Boundaries.svg)

**A. Private invitation and formal agreement**

1. Owner enters scope and selects an eligible company; the API creates direct invitation to exactly **1** firm or competitive private tender to **2–3** firms.
2. Authorized PM views/responds, authors BOQ/quotation drafts and submits a versioned offer.
3. Owner reviews authorized submitted versions and selects a quotation/contractor.
4. The backend produces an agreement referencing the chosen exact revision; each party independently confirms.
5. The Projects module changes the project to `ACTIVE` only when the required contractual conditions are satisfied; a selected contractor alone does not unlock execution.

**B. Active project evidence and quality**

1. Assigned Supervisor uploads daily report, attendance or task photos; the backend stores author, assignment, file/version and submitted state.
2. PM reviews and publishes appropriate evidence. Internal drafts remain outside the Owner projection.
3. Owner sees only published task evidence and may accept the task or flag a task-linked issue.
4. Rectification evidence moves back through PM review and publication; milestone quality sign-off stays distinct from task completion/progress metrics.
5. There is **no independent standalone Snag Management application/module**; task-linked defects and handover return are the approved paths.

**C. External finance and variations**

1. PM creates a claim draft, submits it as a separate action and references approved stage or eligible commercial basis.
2. Owner reviews and separately records proof of an externally executed bank transfer; no money is moved inside BuildZync.
3. PM verifies actual bank credit; partial allocations/reconciliation are recorded without counting unverified receipts as cash received.
4. For a scope change, PM proposes a versioned variation, Owner decides, and approved financial delta is applied once. Finish selection alone cannot silently mutate the contract.

**D. Admin governance**

1. Contractor provides company verification material through the Contractor application.
2. Admin Angular requests a **redacted governance view**, not unrestricted project/account data.
3. Admin approves/rejects/requests information under recorded policy; account restrictions and security actions are auditable.
4. Contractor project tender eligibility reflects the approved business verification status, but no Admin screen can directly alter a quote, payment or quality approval.

## 7. Data Architecture: Records, Files, Search and Events

### 7.1 Canonical stores

| Store | Technology | What it holds | Who can access |
|---|---|---|---|
| Relational records | PostgreSQL 16+ | **98 proposed** DB v3.2 tables across users, project records, tenders, tasks, finance, quality, governance, AI, audit | Backend EF Core/Npgsql only; role- and resource-filtered |
| Vectors | PostgreSQL `pgvector` extension | Company AI Vault chunk embeddings and authorized semantic retrieval | Backend RAG service with tenant filters; **not a separate cloud vector DB** |
| Private binary objects | Cloud-private object storage | Photos, drawing revisions, agreement exports, voice notes, payment evidence | Backend-mediated versioned metadata + short-lived controlled grants |
| Durable event outbox | PostgreSQL transactional outbox tables | Committed-but-pending messages and delivery attempts | Backend/Worker; not browser-accessible |
| Audit records | PostgreSQL audit/security events | Actor, action, reference, source version, timestamps, relevant metadata | Authorized governance and operational services, never public data |

The **v3.2 database design** documents 98 proposed tables, 1,180 columns and 292 foreign-key references. Those numbers describe the design dictionary, **not an already migrated production database**. Logical modules use one relational system of record; they are not 98 independently hosted databases.

### 7.2 File lifecycle

`Upload intent / authorization → private upload → integrity/media validation → DB file record + version → optional PM publication / document release → scoped viewer/download → retention or deletion lifecycle`.

Evidence carries source identity, project, author, revision and publication flags. A signed URL or cached asset must not outlive the caller's allowed access policy. Admin oversight does not turn media into a globally readable attachment.

### 7.3 Financial precision

Current API v2.4 and Database v3.2 specify `LKR` monetary values in **minor units** with integer-safe transport; strings on the JSON wire avoid JavaScript precision loss. PostgreSQL uses `BIGINT` storage in mapped money columns; C# uses checked integer-safe arithmetic. Legacy whole-LKR values from older API/DB documents must not be interpreted as minor units. Exact tax, rounding, partial-allocation policies remain open, so final production computation behavior is not invented here.

### 7.4 Durable events and consistency

Consequential commands commit business state and outbox/audit records in a database transaction. Background delivery is retryable and **at-least-once**, so consumers must be idempotent. Snapshot/revision rules protect agreement, payment and quality decisions from stale clients. Server-side timestamps and actor provenance are authoritative.

## 8. AI, Company Vault RAG and Optional ML Architecture

![Figure 5 — C# AI orchestration, authorized retrieval, model calls and human action boundary](Diagrams/05_AI_RAG_Architecture.svg)

### 8.1 AI service boundaries

All 14 designed/planned AI capabilities are routed through **C# backend feature handlers and a shared AI gateway**. Frontend clients do not invoke model providers or embeddings APIs directly. The gateway coordinates authorization, rate/cost policy, context selection, versioned prompts, provider adapters, structured output validation, job history, feedback and necessary human confirmation.

| AI feature group | Capabilities | Runtime input boundary | Output state |
|---|---|---|---|
| Owner project sourcing | Contractor Matchmaker; Scope Writer; Budget Sanity Check | Authorized project and verified firm metadata | Advisory ranking / editable draft / indicative check |
| Tender / contract analysis | Quotation Comparator; BOQ Risk Detector; Agreement Explainer | Exact submitted quotation/BOQ/agreement revisions | Read-only analysis with provenance |
| Contractor knowledge / drafting | Company Pricing & AI Vault; Personalized BOQ Drafter | Own organisation's rates, documents, drawings, scope | Private RAG response / PM-editable BOQ draft |
| Field and collaboration | Trilingual Voice Daily Log; Chat Translation; Visual Milestone Pre-Check | Authorized audio/chat/photos and stage context | Correctable transcript / suggested text / advisory visual review |
| Conditional intelligent operations | Scope-Creep Detection; Cost-Overrun Prediction; Schedule-Slippage Prediction | Permission-scoped chat, site reports, private finance, task schedule | Draft variation candidate / private forecasting snapshot |

The additional three intelligent-operation features are **part of the designed platform scope** but depend on approved alert/review UI, consent and human-review permissions before they are enabled. No AI result changes formal commercial, financial, legal or safety acceptance status automatically.

### 8.2 RAG architecture (C# end to end)

**Ingestion:** PM uploads firm-private knowledge into Company AI Vault → backend validates/records file → text extraction and chunking → embedding provider returns vectors → C# service writes `company_ai_doc_chunks` with organisation, source and version bindings → pgvector index enables semantic lookup.

**Retrieval:** Authenticated PM request → organisation/feature authorization → query embedding → tenant-filtered vector search → source/revision assembly → context-minimizing LLM call → structured answer + source attribution → human PM decision. Company A's vectors and private rates cannot be retrieved by Company B, Owner or default Admin access.

The embedding model and dimension must match the stored column/index configuration; provider selection is not yet frozen. **RAG indexing is not model training**.

### 8.3 ML.NET boundary

Optional later training/evaluation of **cost and schedule risk models** may use ML.NET with approved, quality-controlled historical datasets and model-version registry. The initial system can use validated rules/pre-trained models as appropriate; **no separate Python/ML server is required** for the overall architecture. Training and deployment remain behind the same backend tenant/privacy policy.

## 9. External Systems and Integration Interfaces

| External system | Data sent / received | BuildZync component | Architecture constraints | Provider status |
|---|---|---|---|---|
| Google OIDC | Authorization proof, subject, verified provider claims | Identity adapter | Issuer/audience/nonce/PKCE checks, account-link confirmation, local session issuance | **Required** |
| Email | Recipient-limited OTP, invitation, event notification + receipt | Notification adapter / Worker | Avoid sensitive financial/AI context in transport payload; retry/audit | **OPEN** |
| SMS | Approved OTP/alerts + provider delivery outcome | Notification adapter / Worker | Consent, rate limits, template and provider restrictions | **OPEN** |
| Mobile push | Device token and minimal update payload | Push adapter / Worker | Deep link reauthorizes access when opened | **OPEN** (FCM possible) |
| LLM provider | Authorized context and desired structured task | AI provider adapter | Backend-only secrets, output validation, tenant budgets | **OPEN** |
| Speech / vision provider | Scoped audio/image content and inference result | AI provider adapter | No provider result is certified field evidence | **OPEN** |
| Embedding provider | Chunk text/query and embeddings | Company Vault / RAG adapter | Model/dimension compatibility and private tenant index | **OPEN** |
| Cloud compute/storage | Encrypted backend services and private object API | Hosting/Storage adapter | Separate public/private zones, private DB, controlled secret access | **OPEN** |
| External banking system | **No direct BuildZync-to-bank API in current design** | Not applicable | Payment is outside platform; only uploaded/reconciled evidence stored | **Not integrated** |

### 9.1 Integration failure boundaries

- Google unavailable: no unsafe bypass or fabricated identity; existing valid sessions retain the access allowed by backend policy, and new Google attempts fail safely.
- AI provider unavailable: retain official project records; queued jobs may retry; official submissions/approvals are never synthesized by fallback text.
- Email/SMS/push delivery delayed: business database transaction remains authoritative; outbox retries delivery without double-posting a payment/variation.
- Storage unavailable: protected upload/download fails explicitly; no public bucket fallback and no implicit publication.
- Browser reconnects to SSE: replay/poll only recipient-authorized events; any follow-up GET performs normal project authorization again.

## 10. Deployment, Availability Boundaries and Operations Architecture

### 10.1 Provider-neutral deployment topology

- **Client tier:** Flutter binary deployed to mobile devices; Contractor and Admin are separately built/deployed Angular applications with distinct browser origins.
- **Public entry tier:** HTTPS termination, application/API routing, restricted CORS, rate limits, web application protection where appropriate.
- **Private compute tier:** ASP.NET Core API host and optional separately scaled .NET Worker host. Background jobs do not expose public HTTP endpoints.
- **Private persistence tier:** PostgreSQL 16+ with `pgvector`, private object storage and confidential secrets; avoid public database exposure.
- **External services tier:** Google OIDC, AI providers, email/SMS/push service APIs behind server-side configuration/adapters.
- **Telemetry tier:** correlated request IDs, structured application logs, traces/metrics, audit events and private operational dashboards.
- **Recovery tier:** PostgreSQL backup/PITR, versioned file recovery where enabled, durable event/outbox replay and controlled data restoration.

The cloud provider, hosting region, AI vendor, notification vendors and CI/CD vendor are **not selected** in the current source baseline. The layout therefore specifies **logical placement and connectivity**, not a fictitious AWS/Azure deployment or committed availability target.

### 10.2 Availability and operational separation

Business-critical reads/writes must not depend synchronously on the availability of email, push, AI or external notification delivery when the underlying workflow does not require their immediate outcome. Failed asynchronous work is observable and retryable. Audit and outbox metadata share the authoritative database transaction; health checks distinguish API readiness from optional provider degradation. Detailed SLA/RPO/RTO numbers belong to separate signed-off non-functional policies and are not invented in this architecture.

## 11. Architecture Contracts and Non-negotiable System Boundaries

| Architecture contract | Required design behavior |
|---|---|
| App topology | Three user-facing apps, four software projects including one shared backend; Supervisor is part of Contractor Angular |
| Backend topology | One modular-monolith ASP.NET Core API, optional .NET Worker in same backend solution |
| API | Versioned REST `/v1`, v2.4 route inventory of **271 proposed operations**; 10 have fully typed OpenAPI DTOs and remaining contracts need completion |
| Database | One PostgreSQL v3.2 proposal with 98 tables and pgvector extension; exact physical implementation not asserted |
| Authentication | Mandatory real Google sign-in for Owner/Contractor, invited Supervisor, Admin credentials with required MFA |
| Authorization | Project/organisation/data-state checks server-side before reads, downloads, streaming, AI, exports and actions |
| Tender | Direct exactly one firm, private competitive 2–3; no public marketplace |
| Agreement | Bid selection and mutual signature/confirmation precede activation |
| Progress | Submitted vs PM-published vs Owner-accepted are distinct state/visibility boundaries |
| Finance | Money in integer-safe LKR minor units; record-only external bank payments; PM verification of received credit |
| Defects | Task-linked issue/rectification and handover return; no standalone snag application |
| Company AI | Tenant-private Vault/RAG, backend-managed providers, advisory/draft outputs, human decisions |
| Admin | Governance metadata projections only; no implicit access to private contractor finance/chats/Vault |
| Conditional architecture | Site Engineer permissions, Contractor private-project linking and three additional AI review surfaces remain gated where approvals are missing |

## 12. Architecture Decision Status and Interfaces Remaining Open

This architecture is a complete **logical design reference** while distinguishing explicit requirements from unselected implementation details:

| Element | Design status | Architecture consequence |
|---|---|---|
| Client technologies; shared .NET backend; PostgreSQL + pgvector | **Selected / required design** | Stable container/component structure |
| Google OIDC Owner/Contractor; Admin MFA | **Required** | Identity module and external integration must be implemented |
| File/object provider, cloud/region, email/SMS/push providers, AI model providers | **OPEN vendor choices** | Use replaceable adapters; avoid provider-specific locks in domain logic |
| API v2.4 271-route register | **Defined inventory, not deployed** | DTO contract detail is partially provisional; client-facing semantics must conform to current API/DB version |
| LKR minor-unit storage/wire convention | **Selected design; financial policies open** | No whole-LKR/minor-unit mixing; final tax/rounding requires explicit decision |
| SSE and independently deployed .NET Worker | **Proposed runtime implementation** | Supports real-time/activity and durable processing; alternatives retain same security/event semantics |
| Engineer permissions / private project owner linking | **Conditional architecture** | Do not provision unapproved privileges or claim acceptance |
| Additional scope-creep, cost and schedule AI review flows | **Conditional UI/policy completion** | Backend-boundary architecture present; automatic approvals forbidden |

---

## Architecture Reference Sources

1. BuildZync Master BRD & Product Scope **v2.2 Final Corrected**.
2. BuildZync Owner / Main Contractor PM / Platform Admin URS **v2.2 Final Corrected**.
3. Corrected Owner / Contractor / Admin UI/UX Architecture Handovers **v2.1**.
4. BuildZync Shared API Design and Developer Integration Contract **v2.4 Final Corrected**.
5. BuildZync Database and ER **v3.2 Final Corrected**.
6. BuildZync Shared Backend, Owner Flutter, Contractor Angular, Admin Angular Architecture Documents **v1.0**.
7. BuildZync Full System DFD **v1.0** and Technology Stack **v1.0**.

**Document end — Overall Solution Architecture v1.0.**
