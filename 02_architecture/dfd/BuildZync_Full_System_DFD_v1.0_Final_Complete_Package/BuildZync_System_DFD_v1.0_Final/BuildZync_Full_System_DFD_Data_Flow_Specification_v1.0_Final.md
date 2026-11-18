# BuildZync — Full System Data Flow Diagrams & Data Movement Specification

**Document ID:** BZ-DFD-SYSTEM-2026-V1.0-FINAL-DESIGN  |  **Date:** 17 November 2026  |  **Status:** Final consolidated *DFD design handover*; implementation, some API DTOs and policy approvals remain pending.

**Based on:** Master BRD v2.2; Owner/Contractor/Admin URS v2.2; corrected UI/UX handovers v2.1; Shared Backend Architecture v1.0; API Contract v2.4; Database & ER v3.2. This document visualises **logical data movement**, not deployed services, database access permissions or executable API contracts.

> **Scope decision:** Three client applications (Owner Flutter, Contractor Angular with restricted Supervisor area, and Admin Angular), one C# / ASP.NET Core shared backend; mandatory Google Sign-in/Sign-up for Owner and Contractor. Four approved authenticated actor categories: Owner, Contractor PM, assigned Site Supervisor and Platform Admin. Workers and external vendors are **records**, not login users.

## 1. Executive overview

This package contains **1 Level 0**, **1 complete Level 1**, **2 Level 1 readability detail views**, **12 Level 2 process diagrams**, **4 high-risk Level 3 drills**, an exhaustive **98-table logical-store mapping**, exact **271 registered API operations → DFD processes** and a machine-readable data-flow register. The Level 1 detail views repeat the same numbered processes, not new application modules.

### 1.1 Reference architecture and trust zones

The three UI clients call a single authenticated **ASP.NET Core API**. The server checks identity, role, active organisation/project assignment, record revision and state. The backend coordinates PostgreSQL v3.2 logical data stores, private object storage, an outbox/worker, Google OIDC, authorised model providers and notification delivery. No browser or phone directly accesses PostgreSQL, raw file buckets, AI keys or the Google token store.

**Money and contractual boundary:** BuildZync records Owner-reported bank transfers and Contractor PM-verified external receipt, but never performs bank transfers. All proposed money totals use `{ "currency": "LKR", "minor_units": "123456" }` (integer cents as a string). Final tax and rounding rules remain an approval gate.

**Reading guide:** Rectangular blue = external actor/provider; orange ellipse = logical system process; green cylinder = logical data store or private object store; labelled arrow = actual data crossing a boundary. An arrow **does not by itself imply approval**, database table creation, or implemented HTTP route. Database store D1–D10 are logical groups containing 98 proposed tables, not 10 physical databases.

## 2. Level 0 — System Context DFD

![Level 0 system context](Diagrams/00_Context_DFD_Level_0.png)

**Boundary:** BuildZync is one process at this level. External entities are Owner, Contractor PM, Site Supervisor, Admin, Google OIDC, AI model provider and email/SMS/push delivery provider. The **external bank has no data-flow arrow** because BuildZync has no authorised direct settlement integration; users separately upload payment evidence. Delivery providers acknowledge messages but cannot make Owner or PM decisions.

### Level 0 external interface catalogue

- **Owner Flutter:** Project intake, bid invitation and selection, published progress and task inspection, variations, claim decisions, bank-slip evidence, AI request.

- **Contractor PM Angular:** Firm onboarding, private invitation responses, BOQ/quote versions, project planning, PM publication, procurement, finance, handover.

- **Assigned Supervisor Angular:** Attendance/muster, daily site reports, task photos, material requests, actual site receipt, internal messages.

- **Platform Admin Angular:** Credential/MFA-gated verification, account restrictions, announcements, redacted audit queries.

- **Google OIDC:** Provider authorization and signed identity proof used for mandatory Owner/Contractor Google sign-in.

- **AI model provider:** Authorised context to LLM, speech, vision and embeddings; model outputs are untrusted drafts.

- **Delivery provider:** Recipient-limited email/SMS/push payloads and delivery acknowledgements.

- **External bank:** Out-of-system funds transfer; BuildZync only records user-reported/verified payment events.

## 3. Level 1 — Whole System Decomposition

![Whole system Level 1](Diagrams/01_Whole_System_DFD_Level_1.png)

The whole Level 1 uses processes **1.0–12.0**, ten logical PostgreSQL stores **D1–D10** and private file store **F1**. For legibility, two detail views reproduce the same process IDs and store IDs:

![Level 1 project delivery view](Diagrams/02_Level_1_Project_Delivery.png)

![Level 1 governance and AI view](Diagrams/03_Level_1_Platform_Governance_AI.png)

### 3.1 Numbered process catalogue

**P1 — Sessions and identity linking**  
*Data stores:* D1. *Scope:* Google OIDC, owner/PM login, staff invitation, Admin MFA. *Invariant:* No user role granted solely from Google proof.


**P2 — Firm discovery and verification**  
*Data stores:* D2 / F1. *Scope:* Company onboarding, verification decision, public directory. *Invariant:* Owner sees eligible public firm projection; Admin verifies, not bids.


**P3 — Projects, tender and contract**  
*Data stores:* D2 / D3. *Scope:* Direct 1 or competitive 2–3; quotation versions; mutual confirmation. *Invariant:* Invitation acceptance is not award; selection is not activation.


**P4 — Schedule, progress and inspection**  
*Data stores:* D4 / F1. *Scope:* WBS, task evidence, PM publish, Owner accept/flag. *Invariant:* Submitted/reviewed/published/accepted are distinct.


**P5 — Workforce and daily site facts**  
*Data stores:* D5 / F1. *Scope:* Worker registry, muster, supervisor reports and PM review. *Invariant:* Unpublished reports never enter Owner projection.


**P6 — Material request and GRN**  
*Data stores:* D6 / F1. *Scope:* PM external POs, assigned Supervisor physical attestation. *Invariant:* Ordered is not received; PM cannot impersonate Supervisor.


**P7 — Finance and record-only settlement**  
*Data stores:* D7 / F1. *Scope:* Claims, Owner sent proof, PM verified credit, allocations. *Invariant:* BuildZync never initiates an external bank transfer.


**P8 — Documents, communications and changes**  
*Data stores:* D7 / D8 / F1. *Scope:* Revisioned files, chat, finish decisions, variations. *Invariant:* Chat is not approval; contract ledger changes once after approval.


**P9 — Handover**  
*Data stores:* D8 / F1. *Scope:* PM versioned package, Owner acknowledge/return, closeout. *Invariant:* Published is not accepted; preserve prior versions.


**P10 — Governance**  
*Data stores:* D1 / D2 / D9. *Scope:* Verification, suspensions, redacted oversight, announcements. *Invariant:* No general Admin access to private chat or money.


**P11 — AI, RAG and predictions**  
*Data stores:* D10 / F1. *Scope:* AI requests, vault retrieval, voice/vision, validation, model registry. *Invariant:* Human review only; tenant isolation; 3 workflows gated.


**P12 — Outbox and delivery**  
*Data stores:* D9. *Scope:* Pending event, role-filtered recipient, retry/audit. *Invariant:* Notifications not formal acceptance; re-authorise deep links.


### 3.2 Logical data stores (PostgreSQL + object storage)

- **D1 Identity & Sessions:** 8 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D2 Firms & Verification:** 5 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D3 Projects / Tenders / Agreements:** 13 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D4 Planning / Tasks / Quality:** 11 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D5 Workforce / Site Reports:** 7 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D6 Procurement / Receipts:** 8 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D7 Claims / Payments / Decisions:** 14 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D8 Documents / Chat / Handover:** 11 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D9 Governance / Audit / Notifications:** 8 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **D10 AI Vault / Jobs / Models:** 13 exact proposed v3.2 tables, mapped in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. Not a separate database instance.

- **F1 Private Object Storage (photos / drawings / audio / evidence):** Private original/derived file objects; database metadata, revision, publication, retention and grants are in mapped tables. No public bucket/URLs for private evidence.

## 4. Level 2 — Functional data flows

### 4.1 P1 — Identity, Google OIDC, invitation-bound access and Admin MFA

![Identity, Google OIDC, invitation-bound access and Admin MFA](Diagrams/L2_P1_Identity_Google_OIDC_invitation_b.png)

**Source-backed responsibility:** Google OIDC, owner/PM login, staff invitation, Admin MFA. **Boundary/invariant:** No user role granted solely from Google proof.

**Google OIDC rule:** Provider `issuer` + stable `subject`, nonce/state/audience and verified email are treated differently. Email matching alone cannot auto-link accounts. Company verification is separate; Site Supervisor must be invited and project-assigned; Admin MFA is not Google social login.



### 4.2 P2 — Company profiles, discovery and controlled verification

![Company profiles, discovery and controlled verification](Diagrams/L2_P2_Company_profiles_discovery_and_con.png)

**Source-backed responsibility:** Company onboarding, verification decision, public directory. **Boundary/invariant:** Owner sees eligible public firm projection; Admin verifies, not bids.



### 4.3 P3 — Owner projects, private invitations, BOQ quotation and mutual contract

![Owner projects, private invitations, BOQ quotation and mutual contract](Diagrams/L2_P3_Owner_projects_private_invitations.png)

**Source-backed responsibility:** Direct 1 or competitive 2–3; quotation versions; mutual confirmation. **Boundary/invariant:** Invitation acceptance is not award; selection is not activation.

**Tender cardinality:** Direct request selects exactly **one** eligible firm. Competitive private tender selects **two or three** distinct eligible firms. Submitted BOQ/quote revisions are immutable; an invitation accepted is not an award, and Owner selection does not activate a project without both party confirmations.



### 4.4 P4 — WBS, progress, PM publication, Owner quality decisions, task-linked defects

![WBS, progress, PM publication, Owner quality decisions, task-linked defects](Diagrams/L2_P4_WBS_progress_PM_publication_Owne.png)

**Source-backed responsibility:** WBS, task evidence, PM publish, Owner accept/flag. **Boundary/invariant:** Submitted/reviewed/published/accepted are distinct.

**Task and milestone controls:** A Supervisor-submitted task evidence version is not Owner-visible until Contractor PM publishes; Owner task acceptance and milestone quality sign-off are distinct. Task-linked defects/rectifications only; **no standalone Snag List**.



### 4.5 P5 — Worker registry, daily attendance, trilingual site report and PM publication

![Worker registry, daily attendance, trilingual site report and PM publication](Diagrams/L2_P5_Worker_registry_daily_attendance.png)

**Source-backed responsibility:** Worker registry, muster, supervisor reports and PM review. **Boundary/invariant:** Unpublished reports never enter Owner projection.

**Daily log:** AI voice transcription can propose structured fields, but Supervisor confirms them; PM alone can review/publish to Owner.



### 4.6 P6 — Site material requests, external supplier records and Supervisor physical GRN

![Site material requests, external supplier records and Supervisor physical GRN](Diagrams/L2_P6_Site_material_requests_external_su.png)

**Source-backed responsibility:** PM external POs, assigned Supervisor physical attestation. **Boundary/invariant:** Ordered is not received; PM cannot impersonate Supervisor.

**Stock invariant:** PO/expected delivery is not physical stock. Only Supervisor-attributed accepted receipt quantities affect usable stock. PM sees full prices but does **not** impersonate the field receipt recorder.



### 4.7 P7 — Claims, Owner external bank transfer evidence, PM credit and allocations

![Claims, Owner external bank transfer evidence, PM credit and allocations](Diagrams/L2_P7_Claims_Owner_external_bank_transfe.png)

**Source-backed responsibility:** Claims, Owner sent proof, PM verified credit, allocations. **Boundary/invariant:** BuildZync never initiates an external bank transfer.

**Payment invariant:** Claim `Draft → Submitted` requires a distinct submission command; Owner proof indicates sent, Contractor PM verifies actual receipt, allocations can be partial. No payment gateway or in-app cash transfer.



### 4.8 P8 — Revisioned documents, project chat, Owner selections and variation approvals

![Revisioned documents, project chat, Owner selections and variation approvals](Diagrams/L2_P8_Revisioned_documents_project_chat.png)

**Source-backed responsibility:** Revisioned files, chat, finish decisions, variations. **Boundary/invariant:** Chat is not approval; contract ledger changes once after approval.

**Decision invariant:** Owner chat and AI alerts do not approve a variation. Only a revision-bound formal decision permits exactly one contract adjustment. Owner sees approved published document versions; Supervisor internal chat stays private.



### 4.9 P9 — Published digital handover, Owner response and closeout

![Published digital handover, Owner response and closeout](Diagrams/L2_P9_Published_digital_handover_Owner_r.png)

**Source-backed responsibility:** PM versioned package, Owner acknowledge/return, closeout. **Boundary/invariant:** Published is not accepted; preserve prior versions.

**Handover invariant:** Package published, Owner viewed, Owner returned and Owner accepted are separate records. Preserve revisions and correction loops.



### 4.10 P10 — Admin MFA-scoped verification, account control and metadata-only oversight

![Admin MFA-scoped verification, account control and metadata-only oversight](Diagrams/L2_P10_Admin_MFA_scoped_verification_acco.png)

**Source-backed responsibility:** Verification, suspensions, redacted oversight, announcements. **Boundary/invariant:** No general Admin access to private chat or money.

**Admin privacy:** Metadata-only project oversight by default. Admin cannot access private company AI vault, internal quotes, bank slips, wages or private Owner chat as an ordinary permission.



### 4.11 P11 — C# AI gateway: safe input, tenant-scoped RAG, model call, human-reviewed output

![C# AI gateway: safe input, tenant-scoped RAG, model call, human-reviewed output](Diagrams/L2_P11_C_AI_gateway_safe_input_tenant_s.png)

**Source-backed responsibility:** AI requests, vault retrieval, voice/vision, validation, model registry. **Boundary/invariant:** Human review only; tenant isolation; 3 workflows gated.

**AI policy:** Eleven AI interactions are UI-designed. Three additional workflows (scope creep, cost overrun, schedule slippage) are planned but require complete reviewed UI/security contracts before activation. ML.NET model training is optional; RAG does not require custom training. AI cannot publish/approve or move money.



### 4.12 P12 — Transactional event outbox, scoped notifications and external delivery

![Transactional event outbox, scoped notifications and external delivery](Diagrams/L2_P12_Transactional_event_outbox_scoped.png)

**Source-backed responsibility:** Pending event, role-filtered recipient, retry/audit. **Boundary/invariant:** Notifications not formal acceptance; re-authorise deep links.

**Notification policy:** Durable business changes/outbox commit first, then role-filtered async deliveries. Email/push read or deep-link click is never formal acknowledgement; target API rechecks access.



## 5. Level 3 — High-risk sub-process expansions

### 5.1 Google OIDC proof exchange and safe account linking (P1 detail)

![Google OIDC proof exchange and safe account linking (P1 detail)](Diagrams/L3_3A_Google_OIDC_proof_exchange_and_safe.png)

**Control emphasis:** Validate actor, business record and exact revision before committing any relevant state change. Deny or return a controlled error on unauthorized, stale, duplicate or malformed submissions; do not infer a successful state from the UI alone.

### 5.2 PM publication and Owner task acceptance (P4/P5 detail)

![PM publication and Owner task acceptance (P4/P5 detail)](Diagrams/L3_3B_PM_publication_and_Owner_task_accep.png)

**Control emphasis:** Validate actor, business record and exact revision before committing any relevant state change. Deny or return a controlled error on unauthorized, stale, duplicate or malformed submissions; do not infer a successful state from the UI alone.

### 5.3 External payment reconciliation without payment gateway (P7 detail)

![External payment reconciliation without payment gateway (P7 detail)](Diagrams/L3_3C_External_payment_reconciliation_wit.png)

**Control emphasis:** Validate actor, business record and exact revision before committing any relevant state change. Deny or return a controlled error on unauthorized, stale, duplicate or malformed submissions; do not infer a successful state from the UI alone.

### 5.4 C# tenant-filtered Company AI Vault RAG (P11 detail)

![C# tenant-filtered Company AI Vault RAG (P11 detail)](Diagrams/L3_3D_C_tenant_filtered_Company_AI_Vault.png)

**Control emphasis:** Validate actor, business record and exact revision before committing any relevant state change. Deny or return a controlled error on unauthorized, stale, duplicate or malformed submissions; do not infer a successful state from the UI alone.

## 6. Data catalogue and field/flow semantics

The following records are **logical packets**, not complete API DTOs; each packet is mapped to a domain/process and its v3.2 logical store. All sensitive files are represented by authorized asset IDs, not permanent public URLs.

- **IdentityProof** (`P1`, D1): OIDC signed proof or password/OTP attempt; Google issuer/sub claim. **Visibility:** Identity/Secrets. **Rule:** Public auth flow, not public account data.

- **BuildZyncSession** (`P1`, D1): Application JWT, rotated refresh session, role/assignment projection. **Visibility:** Restricted. **Rule:** Token is not stored in ordinary client business state.

- **VerificationCase** (`P2/P10`, D2): BRN/CIDA evidence refs, review state, decision and appeal. **Visibility:** Restricted. **Rule:** Admin review; PM sees own decision.

- **ContractorDirectoryProjection** (`P2`, D2): Verified firm public name, services, eligibility and portfolio. **Visibility:** Public/Scoped. **Rule:** Never include Vault pricing/internal margin.

- **OwnerProjectBrief** (`P3`, D3/F1): Project type, budget, site details, scope, drawings. **Visibility:** Private Owner/Invited PM. **Rule:** Invite-specific projection only.

- **TenderInvitation** (`P3`, D3): One direct invite OR 2–3 competitive invitation IDs. **Visibility:** Tender-party scoped. **Rule:** No public tender marketplace.

- **QuotationVersion** (`P3`, D3): Immutable BOQ items, LKR amounts, submitted revision. **Visibility:** Owner + invited PM. **Rule:** No Owner editing of PM rates.

- **AgreementConfirmation** (`P3`, D3): Exact quote/scope version and each party consent record. **Visibility:** Parties only. **Rule:** Two confirmations needed for activation.

- **TaskEvidence** (`P4`, D4/F1): Assigned task, progress, evidence IDs, submitted revision. **Visibility:** SS+PM; published to Owner. **Rule:** PM publication gate.

- **OwnerTaskInspection** (`P4`, D4): Accept/Flag Issue, reason and task/milestone status. **Visibility:** Owner+PM. **Rule:** Task acceptance separate from milestone sign-off.

- **DailySiteReport** (`P5`, D5/F1): Work day, crew, summary, photos, review, publication. **Visibility:** SS+PM; published to Owner. **Rule:** Drafts internal until published.

- **MaterialNeed** (`P6`, D6): Material item, units, quantity, required date. **Visibility:** SS+PM. **Rule:** Not an order.

- **PurchaseOrderLine** (`P6`, D6): External vendor contact, expected quantity, PM price. **Visibility:** PM only; SS redacted. **Rule:** No vendor authenticated transaction.

- **GoodsReceiptAttestation** (`P6`, D6/F1): Actual, accepted, damaged/rejected qty, reporter, evidence. **Visibility:** SS write; PM review. **Rule:** Stock from accepted physical qty.

- **FinancialClaim** (`P7`, D7/F1): Draft/submitted claim, version, LKR minor units, attachments. **Visibility:** Owner + PM limited. **Rule:** Draft and submission distinct.

- **ExternalPaymentSent** (`P7`, D7/F1): Owner-entered bank reference, transfer proof. **Visibility:** Owner + relevant PM. **Rule:** Not verified settlement.

- **BankCreditVerification** (`P7`, D7): PM-side actual receipt, bank reference, allocations. **Visibility:** PM authoritative on receipt. **Rule:** Partial allocations supported.

- **ProjectDocumentRevision** (`P8`, D8/F1): File version ID, classification, review, publication. **Visibility:** Role + published only Owner. **Rule:** Upload != publish.

- **ProjectConversationMessage** (`P8`, D8): Thread/channel, author, message, attachment ID. **Visibility:** Role scoped. **Rule:** Chat not a legal decision.

- **VariationAssessment** (`P8`, D7): Exact revision, scope/time/cost proposed impact. **Visibility:** Owner+PM. **Rule:** AI may only draft.

- **OwnerDecision** (`P8`, D7): Exact revision approved/rejected, actor, reason. **Visibility:** Owner authoritative. **Rule:** Only approved revision may adjust baseline once.

- **HandoverRevision** (`P9`, D8/F1): PM package, warranty assets, version + published state. **Visibility:** Owner+PM. **Rule:** Return/accept explicit.

- **AuditEntry** (`P10/P12`, D9): Actor, role, action, entity, time, correlation, outcome. **Visibility:** Admin-safe projection. **Rule:** No unbounded privileged export.

- **NotificationEnvelope** (`P12`, D9): Recipient scoped event type, opaque link, delivery status. **Visibility:** Recipient only. **Rule:** Deep link reauthorization.

- **AIJobRequest** (`P11`, D10): Actor/org/project, feature, input IDs, prompt/model version. **Visibility:** Tenant restricted. **Rule:** Server minimises context.

- **VaultKnowledgeChunk** (`P11`, D10/F1): Company-owned document chunk, embedding, provenance. **Visibility:** PM/company only. **Rule:** Filter by org before retrieval.

- **AIReviewableOutput** (`P11`, D10): Validated draft/suggestion, source refs, quality/feedback. **Visibility:** Role scoped. **Rule:** Not auto-accepted contractual action.

- **AIForecastSnapshot** (`P11`, D10): Cost/schedule risk estimate, assumptions, model version. **Visibility:** PM private. **Rule:** Gated until UI and validation approved.

## 7. End-to-end event and decision/data boundaries

- **Project creation:** Owner draft created; **do not infer:** No automatic contractor award or active construction.

- **Tender acceptance:** Invited PM accepts participation; **do not infer:** Not an agreement or Owner selection.

- **Owner selects quote:** Exact frozen version selected; **do not infer:** No project activation without both-party agreement confirmations.

- **Supervisor daily report:** Submit creates internal reviewable version; **do not infer:** Not Owner-visible and not PM published.

- **PM approves and publishes:** Exact reviewed version becomes Owner projection; **do not infer:** Not Owner quality acceptance.

- **Owner task accept:** Separate acceptance / defect event; **do not infer:** Not automatically milestone quality sign-off.

- **PO recorded:** Expected quantities available for receiving; **do not infer:** Not physical usable stock.

- **Supervisor receipt attested:** Accepted quantity enters stock eligibility; **do not infer:** Not vendor payment or invoice approval.

- **Owner payment slip logged:** Externally sent transfer event; **do not infer:** Not Contractor verified receipt.

- **PM credit verified:** Receipt recorded and optionally allocated; **do not infer:** Claim settled only as reconciled by allocation policy.

- **Owner approves variation:** Version-bound formal Owner event; **do not infer:** Contract value adjusts only once in ledger after additional guard.

- **PM handover published:** Owner gets exact-version package; **do not infer:** Not Owner acknowledgement.

- **AI returns structured output:** Reviewable suggestion / draft; **do not infer:** Never automatic payment, agreement, variation or quality acceptance.

- **Notification delivered:** Delivery/read metadata; **do not infer:** Not record-level authorization or formal consent.

## 8. Data access, privacy and classification

**Owner:** Own project + invited quote data + PM-published evidence, own payment and decisions. **PM:** Own firm/projects incl commercial data, no competitor quotes. **Supervisor:** Assigned sites only, internal daily reporting, receipt attestation, price-redacted material information; no PM margins, wages or Owner money transactions. **Admin:** Verification, account controls, redacted project metadata and auditable security history, no arbitrary private company document/finance/chat access. **External AI:** Context minimised, filtered and provider-retention policy subject to sign-off; model output always treated as untrusted data.

Every protected DFD write must be checked in the backend against **identity → role → organisation → project membership/assignment → record version → transition**; read models must select only allowed fields. Short-lived private object grants are associated with a specific permitted file version. Admin compliance exceptions require a separately approved purpose, access log and least-privilege policy.

## 9. Failure paths and security acceptance

The following error alternatives apply to all Level 2 diagrams even where not drawn to avoid clutter: **401/expired session** (refresh or require login), **403/404 not authorised** (no private record leakage), **409/412 stale revision** (reload rather than overwrite), **422 validation** (retain draft), **429 provider/rate limit** (controlled retry), **idempotent replay** (return original command result), **external AI failure** (no business action performed), **file upload virus/type failure** (quarantine), **worker delivery retry** (no duplicate notification effect), **deleted assignment** (clear cached data and deny deep-link access).

### 9.1 Proposed test controls by path

- **SEC-01** — Google OIDC wrong issuer/audience/nonce/replay. *Expected:* Reject; no BuildZync session or account link.

- **SEC-02** — Provider email equals existing user but subject differs. *Expected:* Never auto-merge; require proof of ownership.

- **SEC-03** — Contractor A accesses Company B Vault or project. *Expected:* Zero cross-tenant retrieval or responses.

- **SEC-04** — Supervisor tries PM PO price, wage or receipt impersonation. *Expected:* 403/absent sensitive fields; attributable physical receipt.

- **SEC-05** — Admin opens finance/bank slip/private chat via guessed URL. *Expected:* No data in API response or object grant.

- **WF-01** — Direct/competitive tender wrong party count. *Expected:* Reject invalid cardinality.

- **WF-02** — Agreement only one party confirmed. *Expected:* Project not ACTIVE.

- **WF-03** — Submitted but unpublished field photo. *Expected:* Owner query returns no private evidence.

- **WF-04** — Owner flags task issue. *Expected:* Rectification revision, PM republish, Owner reinspect.

- **WF-05** — Order not received / damaged quantity. *Expected:* Stock does not count unaccepted quantity.

- **WF-06** — Owner logs payment slip without PM receipt. *Expected:* No settlement or verified financial progress.

- **WF-07** — Duplicate approved variation apply. *Expected:* Exactly one contract-adjustment ledger entry.

- **WF-08** — Owner reads handover without acceptance. *Expected:* No closeout until explicit Owner event.

- **AI-01** — Malformed LLM structured output. *Expected:* Reject/draft retry; no state change.

- **AI-02** — Prompt injection in uploaded company document. *Expected:* No override of system prompt or access scope.

- **OPS-01** — Notification outbox retry. *Expected:* No lost commit; deep-link requires authorization.

## 10. Coverage, API and database traceability

- **API v2.4:** 271 exact registered method/path operations mapped individually to P1–P12 in `Registers/DFD_API_v2.4_271_Operations_to_Processes.csv`; these are **design contracts**, not live endpoints. The 10 key fully typed OpenAPI DTOs do not establish schema completeness for the other 261 operations.

- **Database v3.2:** 98 proposed tables assigned exactly once to D1–D10 in `Registers/DFD_Database_98_Table_to_Logical_Stores.csv`. F1 is the private object store; its metadata belongs to PostgreSQL D8 and relevant domain records. One logical DFD store does not mandate one EF Core DbContext or one database schema.

- **Flow registry:** 317 conceptual labelled edges including all levels, with diagram IDs and boundary notes, in `Registers/DFD_Data_Flow_Register.csv`. These are not 1-to-1 API calls; DFD arrows may aggregate multiple operations.

- **Balancing:** Every external user/provider interface at Level 0 appears within Level 1; process decompositions conserve parent business inputs and authorised outputs at a logical level. Level 1 focus views are filtered copies; the complete Level 1 is authoritative. An independent static structural validator is included; full data lineage to every DTO/property requires the outstanding typed OpenAPI completion.

## 11. Open design decisions and implementation handoff gates

- **DFD-OPEN-01:** Google OIDC approved client IDs, PKCE redirects, identity-link policy and token TTL. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-02:** Tax/discount/rounding and monetary maximum/overflow rules for LKR minor units. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-03:** Exact submitted quotation expiration/amendment rules and agreement signature evidence. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-04:** Document classification, private download expiry, retention, deletion, evidence minimisation. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-05:** Admin exceptional compliance scope and fields allowed in read/export projection. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-06:** Site Engineer feature-gated assignment/permissions; no inherited Supervisor rights. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-07:** Contractor-created private project / Owner link consent; gated until approved. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-08:** 3 additional AI feature UI/review/access contracts; disabled until approved. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-09:** AI provider, embeddings dimension, audio consent, model evaluations/retention. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-10:** File upload caps, object storage provider, push/email/SMS delivery and retry SLAs. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-11:** Outbox transaction schema, long-running AI job capacity and notification dead-letter policy. Status **OPEN**; no unsafe feature activation by assumption.

- **DFD-OPEN-12:** Remaining 261 non-fully-typed API operation DTOs and final role/field projection tests. Status **OPEN**; no unsafe feature activation by assumption.

## 12. DFD vs ER / Architecture: responsibilities

A **DFD** illustrates data entering/leaving logical processes and stores and the access/publication boundaries. The **ER / DB document v3.2** defines physical entities, columns and 292 documented foreign-key references. The **API v2.4** document defines 271 method/path proposals and selected DTO shapes. The four **architecture v1.0** documents prescribe technical assemblies, service boundaries and UI mappings. This DFD **does not replace** those artifacts or prove execution.

## 13. Source register

- **BRD:** `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Owner URS:** `BuildZync_Project_Owner_URS_User_Journeys_Mobile_UX_v2.2_Final_Corrected.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Contractor URS:** `BuildZync_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Admin URS:** `BuildZync_Platform_Admin_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Backend Architecture:** `BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **API:** `BuildZync_API_v2.4_Complete_Endpoint_Register.csv` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Database:** `BuildZync_Database_v3.2_Table_Inventory.csv` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Owner Angular/Flutter UI:** `BuildZync_Owner_App_UI_UX_Architecture_Handover_CORRECTED_v2.1.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Contractor UI:** `BuildZync_Contractor_UI_UX_Architecture_Handover_CORRECTED_v2.1.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Admin UI:** `BuildZync_Admin_Portal_UI_UX_Architecture_Handover_CORRECTED_v2.1.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Owner Flutter Architecture:** `BuildZync_Project_Owner_Flutter_Full_Technical_Architecture_v1.0_Final_Design.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Contractor Angular Architecture:** `BuildZync_Main_Contractor_Supervisor_Angular_Full_Technical_Architecture_v1.0_Final_Design.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

- **Admin Angular Architecture:** `BuildZync_Platform_Admin_Angular_Full_Technical_Architecture_v1.0_Final_Design.md` — consulted as source/reference; this DFD adds design-level logical flow decomposition.

## 14. Diagram Index and editable sources

- **00_Context_DFD_Level_0** — LEVEL 0  |  SYSTEM CONTEXT  •  External bank transfer is off-system (8 nodes, 14 labelled flows); edit `Diagrams/00_Context_DFD_Level_0.dot`, vector `Diagrams/00_Context_DFD_Level_0.svg`, view `Diagrams/00_Context_DFD_Level_0.png`.

- **01_Whole_System_DFD_Level_1** — LEVEL 1  |  WHOLE SYSTEM •  12 logical processes / 10 PostgreSQL stores + private objects (30 nodes, 86 labelled flows); edit `Diagrams/01_Whole_System_DFD_Level_1.dot`, vector `Diagrams/01_Whole_System_DFD_Level_1.svg`, view `Diagrams/01_Whole_System_DFD_Level_1.png`.

- **02_Level_1_Project_Delivery** — LEVEL 1 DETAIL  |  Project delivery and finance (23 nodes, 61 labelled flows); edit `Diagrams/02_Level_1_Project_Delivery.dot`, vector `Diagrams/02_Level_1_Project_Delivery.svg`, view `Diagrams/02_Level_1_Project_Delivery.png`.

- **03_Level_1_Platform_Governance_AI** — LEVEL 1 DETAIL  |  Identity, governance and AI (17 nodes, 39 labelled flows); edit `Diagrams/03_Level_1_Platform_Governance_AI.dot`, vector `Diagrams/03_Level_1_Platform_Governance_AI.svg`, view `Diagrams/03_Level_1_Platform_Governance_AI.png`.

- **L2_P1_Identity_Google_OIDC_invitation_b** — LEVEL 2  |  P1  Identity, Google OIDC, invitation-bound access and Admin MFA (10 nodes, 17 labelled flows); edit `Diagrams/L2_P1_Identity_Google_OIDC_invitation_b.dot`, vector `Diagrams/L2_P1_Identity_Google_OIDC_invitation_b.svg`, view `Diagrams/L2_P1_Identity_Google_OIDC_invitation_b.png`.

- **L2_P2_Company_profiles_discovery_and_con** — LEVEL 2  |  P2  Company profiles, discovery and controlled verification (8 nodes, 11 labelled flows); edit `Diagrams/L2_P2_Company_profiles_discovery_and_con.dot`, vector `Diagrams/L2_P2_Company_profiles_discovery_and_con.svg`, view `Diagrams/L2_P2_Company_profiles_discovery_and_con.png`.

- **L2_P3_Owner_projects_private_invitations** — LEVEL 2  |  P3  Owner projects, private invitations, BOQ quotation and mutual contract (9 nodes, 16 labelled flows); edit `Diagrams/L2_P3_Owner_projects_private_invitations.dot`, vector `Diagrams/L2_P3_Owner_projects_private_invitations.svg`, view `Diagrams/L2_P3_Owner_projects_private_invitations.png`.

- **L2_P4_WBS_progress_PM_publication_Owne** — LEVEL 2  |  P4  WBS, progress, PM publication, Owner quality decisions, task-linked defects (9 nodes, 13 labelled flows); edit `Diagrams/L2_P4_WBS_progress_PM_publication_Owne.dot`, vector `Diagrams/L2_P4_WBS_progress_PM_publication_Owne.svg`, view `Diagrams/L2_P4_WBS_progress_PM_publication_Owne.png`.

- **L2_P5_Worker_registry_daily_attendance** — LEVEL 2  |  P5  Worker registry, daily attendance, trilingual site report and PM publication (8 nodes, 11 labelled flows); edit `Diagrams/L2_P5_Worker_registry_daily_attendance.dot`, vector `Diagrams/L2_P5_Worker_registry_daily_attendance.svg`, view `Diagrams/L2_P5_Worker_registry_daily_attendance.png`.

- **L2_P6_Site_material_requests_external_su** — LEVEL 2  |  P6  Site material requests, external supplier records and Supervisor physical GRN (8 nodes, 13 labelled flows); edit `Diagrams/L2_P6_Site_material_requests_external_su.dot`, vector `Diagrams/L2_P6_Site_material_requests_external_su.svg`, view `Diagrams/L2_P6_Site_material_requests_external_su.png`.

- **L2_P7_Claims_Owner_external_bank_transfe** — LEVEL 2  |  P7  Claims, Owner external bank transfer evidence, PM credit and allocations (8 nodes, 13 labelled flows); edit `Diagrams/L2_P7_Claims_Owner_external_bank_transfe.dot`, vector `Diagrams/L2_P7_Claims_Owner_external_bank_transfe.svg`, view `Diagrams/L2_P7_Claims_Owner_external_bank_transfe.png`.

- **L2_P8_Revisioned_documents_project_chat** — LEVEL 2  |  P8  Revisioned documents, project chat, Owner selections and variation approvals (11 nodes, 14 labelled flows); edit `Diagrams/L2_P8_Revisioned_documents_project_chat.dot`, vector `Diagrams/L2_P8_Revisioned_documents_project_chat.svg`, view `Diagrams/L2_P8_Revisioned_documents_project_chat.png`.

- **L2_P9_Published_digital_handover_Owner_r** — LEVEL 2  |  P9  Published digital handover, Owner response and closeout (7 nodes, 11 labelled flows); edit `Diagrams/L2_P9_Published_digital_handover_Owner_r.dot`, vector `Diagrams/L2_P9_Published_digital_handover_Owner_r.svg`, view `Diagrams/L2_P9_Published_digital_handover_Owner_r.png`.

- **L2_P10_Admin_MFA_scoped_verification_acco** — LEVEL 2  |  P10  Admin MFA-scoped verification, account control and metadata-only oversight (9 nodes, 11 labelled flows); edit `Diagrams/L2_P10_Admin_MFA_scoped_verification_acco.dot`, vector `Diagrams/L2_P10_Admin_MFA_scoped_verification_acco.svg`, view `Diagrams/L2_P10_Admin_MFA_scoped_verification_acco.png`.

- **L2_P11_C_AI_gateway_safe_input_tenant_s** — LEVEL 2  |  P11  C# AI gateway: safe input, tenant-scoped RAG, model call, human-reviewed output (10 nodes, 17 labelled flows); edit `Diagrams/L2_P11_C_AI_gateway_safe_input_tenant_s.dot`, vector `Diagrams/L2_P11_C_AI_gateway_safe_input_tenant_s.svg`, view `Diagrams/L2_P11_C_AI_gateway_safe_input_tenant_s.png`.

- **L2_P12_Transactional_event_outbox_scoped** — LEVEL 2  |  P12  Transactional event outbox, scoped notifications and external delivery (14 nodes, 15 labelled flows); edit `Diagrams/L2_P12_Transactional_event_outbox_scoped.dot`, vector `Diagrams/L2_P12_Transactional_event_outbox_scoped.svg`, view `Diagrams/L2_P12_Transactional_event_outbox_scoped.png`.

- **L3_3A_Google_OIDC_proof_exchange_and_safe** — LEVEL 3  |  Google OIDC proof exchange and safe account linking (P1 detail) (9 nodes, 14 labelled flows); edit `Diagrams/L3_3A_Google_OIDC_proof_exchange_and_safe.dot`, vector `Diagrams/L3_3A_Google_OIDC_proof_exchange_and_safe.svg`, view `Diagrams/L3_3A_Google_OIDC_proof_exchange_and_safe.png`.

- **L3_3B_PM_publication_and_Owner_task_accep** — LEVEL 3  |  PM publication and Owner task acceptance (P4/P5 detail) (9 nodes, 13 labelled flows); edit `Diagrams/L3_3B_PM_publication_and_Owner_task_accep.dot`, vector `Diagrams/L3_3B_PM_publication_and_Owner_task_accep.svg`, view `Diagrams/L3_3B_PM_publication_and_Owner_task_accep.png`.

- **L3_3C_External_payment_reconciliation_wit** — LEVEL 3  |  External payment reconciliation without payment gateway (P7 detail) (9 nodes, 14 labelled flows); edit `Diagrams/L3_3C_External_payment_reconciliation_wit.dot`, vector `Diagrams/L3_3C_External_payment_reconciliation_wit.svg`, view `Diagrams/L3_3C_External_payment_reconciliation_wit.png`.

- **L3_3D_C_tenant_filtered_Company_AI_Vault** — LEVEL 3  |  C# tenant-filtered Company AI Vault RAG (P11 detail) (10 nodes, 14 labelled flows); edit `Diagrams/L3_3D_C_tenant_filtered_Company_AI_Vault.dot`, vector `Diagrams/L3_3D_C_tenant_filtered_Company_AI_Vault.svg`, view `Diagrams/L3_3D_C_tenant_filtered_Company_AI_Vault.png`.

---
**Validation status:** Diagram files generated and syntax-checked with Graphviz; source inventory/API route counts verified; DOCX/PDF page-visual QA recorded separately. Business-policy/DTO uncertainty is documented rather than silently resolved. **No runtime system or integration test is claimed.**
