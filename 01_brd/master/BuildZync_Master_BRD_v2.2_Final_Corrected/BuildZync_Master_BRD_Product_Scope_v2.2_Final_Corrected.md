# BuildZync — Master Business Requirements Document & Product Scope

**Document ID:** BZ-BRD-MASTER-2026-V2.2-FINAL-CORRECTED  
**Edition:** 2.2 — Final Corrected Product Baseline  
**Date:** 17 November 2026  
**Classification:** Internal — Product, Engineering and Delivery Reference  
**Status:** Product scope and documented UI requirements consolidated. Explicitly identified cross-application UX, legal and operational policy decisions remain OPEN and must be closed before their dependent production features are enabled. This is a requirements baseline, not evidence of implemented functionality or successful integration tests.

> **Product owner's explicit clarification (17 Nov 2026):** Functions retained in the three current corrected UI/UX handovers are **required development scope**. They must be implemented with genuine backend/data integrations; UI prototypes and demo simulations do not count as delivery. Google Sign-in / Google Sign-up shown in the Project Owner and Contractor UI is **MANDATORY**, not optional. A removed or superseded legacy feature does not become required merely because it appears in an older document. This BRD supersedes the contradictory parts of Master BRD v2.1 for scope planning.

## 1. Purpose, authority and change control

### 1.1 Purpose

BuildZync is a Sri Lankan construction collaboration and management platform spanning project initiation, contractor sourcing, BOQ quotation, mutual agreement, construction delivery, workforce/site evidence, progress acceptance, material decisions, record-only financial controls, and digital handover. This BRD defines **what the product must do**, **who is authorised**, **which workflows govern decisions**, **what is explicitly excluded**, and **which sign-offs remain open**. Individual application architecture documents will be created later; they shall conform to this BRD, the corrected UI coverage, the shared status contract, the corrected API specification and the approved database conventions.

### 1.2 Source precedence for this corrected edition

| Priority | Source | Governing purpose / caution |
|---|---|---|
| 1 | Product owner decisions in this conversation, 17 Nov 2026 | Approved UI functions are development scope; Google Sign-in mandatory for Owner and Contractor; four software projects / three client applications. |
| 2 | Corrected Owner, Contractor and Admin UI/UX Handover v2.1, 17 Nov 2026; cross-application correction companion | Defines current 73 screen IDs / 141 use cases, role-specific UI behaviour and explicit removed/proposed features. Prototype-only implementation is not proof of working functionality. |
| 3 | Master BRD & Product Scope v2.1; role URS v2.1; Master E2E Workflows v2.1; IA, source and decision log v2.1 | Preserved for business semantics where not superseded by newer UI or current product-owner instructions. |
| 4 | Corrected API Contract v2.3; Database & ER v3.1 AI-Ready | Implementation-design references **pending additional Google identity and monetary data-contract corrections**. Endpoint counts and table counts are not immutable BRD requirements. |
| 5 | Older API/DB/BRD/architecture documents and source prototypes | Historical or technical input. Legacy Supplier Portal, separate snag screen, unfrozen roles and demo credentials do not re-enter scope. |

**Conflict rule:** If a business rule differs among documents, record the conflict, apply the above precedence, and update downstream requirements/API/DB/architecture documents. Do not silently merge incompatible status meanings, credentials, payments or application roles.

### 1.3 Product acceptance interpretation

- **Required:** A documented active UI feature and its complete real user journey, authorised backend API, data persistence or appropriate stateless processing, error recovery, events and tests.
- **Proposed workflow completion needed:** Functionality expressly planned in the final documents but lacking a signed-off UI entry point/permissions. It remains in the delivery plan; do not fabricate a working screen or activate insecurely.
- **Excluded / superseded:** Older behaviours intentionally removed from the final active product design.
- **OPEN:** Business/legal/security/operational policy decisions whose numerical or regulatory terms cannot be invented by engineering.

## 2. Product definition and objectives

### 2.1 Mission and beneficiaries

BuildZync connects Project Owners, verified Main Contractor organisations / Project Managers, and assigned site users while permitting limited Platform Admin governance. Its purpose is to make quotations and contractual decisions attributable, improve construction visibility without leaking internal commercial information, separate reported work from accepted work, and preserve auditable handover records.

### 2.2 Core outcomes

1. A Project Owner creates a project, discovers eligible contractors and issues a **direct request to exactly 1 firm** or a **competitive tender to 2–3 firms**, privately.
2. Contractor PM receives/responds, drafts a versioned BOQ/quotation and signs the agreement independently of the Owner; invitation acceptance and award do not activate construction.
3. PM establishes milestones/tasks and assigns authorised field roles; assigned Site Supervisor records actual work, attendance and physical goods receipts.
4. PM reviews submitted records and publishes an authorised snapshot; Owner sees only published content, accepts tasks/milestones separately, and resolves task-linked issues.
5. Finishes and material selections, owner-impacting variations, progress claims, external payment evidence and handover occur through explicit, traceable approvals.
6. Google authentication in the already-designed Owner and Contractor interfaces works against the actual Google identity provider. AI assistance is integrated without giving AI legal, engineering or payment approval authority.

## 3. Application model, software projects and authenticated roles

There are **three client applications**, deployed as **four independently developed software projects** once the shared backend is included. The Site Supervisor uses restricted Contractor web routes, **not** a separate application. Project Owner is the sole mobile stakeholder.

| Deployable client / software project | Technology baseline | Authorised audience | Boundaries |
|---|---|---|---|
| Project Owner App (project 1) | Flutter; Android/iOS | Project Owner; guest contractor discovery with restricted actions | Owner project creation, direct/competitive sourcing, quotation review, decisions, monitoring and handover. |
| Contractor Web (project 2) | Separate Angular application | Main Contractor / Project Manager and invited, assigned Site Supervisor | Contractor business operations; restricted field shell inside **same app**. Site Engineer UI references are gated until role provisioning/permissions approved. |
| Platform Admin Web (project 3) | Separate Angular application | Platform Admin | Governance, business verification, user restrictions, permitted aggregate/metadata views, notifications, audit and policies; **no** project execution. |
| Shared Backend (project 4) | ASP.NET Core Web API, EF Core, PostgreSQL + private storage | Server-side services for all three clients | Single authority for auth, roles, business transactions, published projections, finance ledger, AI gateway, audit and outbox. |

**Current active authenticated categories:** Project Owner, Main Contractor/Project Manager, Site Supervisor and Platform Admin. A **Site Engineer** appears in the latest Contractor UI, but its approved invitation, project assignment and exact capability model are **OPEN**; no Engineer physical-GRN or attendance write authority may be inferred. Workers, suppliers, trade subcontractors, consultants and architects do not gain logins from their mention in operational records. No Super Admin tier is assumed.

### 3.1 UI coverage to preserve

| Product surface | Final screen IDs | Final use-case IDs | Interpretation |
|---|---|---|---|
| Owner Flutter | `OWN-SCR-001..033` | `OWN-UC-001..048` | 33 screens, 48 use cases, existing visual design retained. |
| Contractor / restricted Site Web | `CON-SCR-001..031` | `CON-UC-001..058` | 31 screens, 58 use cases; a tab/view is not automatically a separate route. |
| Platform Admin | `ADM-SCR-001..009` | `ADM-UC-001..035` | 9 screens, 35 use cases, strict privacy masking required. |
| **Total** | **73 screens** | **141 use cases** | Implementation coverage and QA traceability baseline. |

## 4. Authentication and account lifecycle — mandatory Google integration

### 4.1 Product requirements

| ID | Requirement | Application / source screen | Priority |
|---|---|---|---|
| AUTH-GOOG-01 | Real **Continue with Google** sign-in alongside the existing email/password path. | Owner `OWN-SCR-004` | MUST |
| AUTH-GOOG-02 | Google Sign-in and Google Sign-up with genuine provider account selection (not a preset account demo modal). | Contractor `CON-SCR-002`, `CON-SCR-003` | MUST |
| AUTH-GOOG-03 | Existing verified account users may safely sign in via linked Google identity; duplicate account and mismatched-email conditions must be handled explicitly. | Owner + Contractor + Backend | MUST |
| AUTH-GOOG-04 | First-time Google Owner receives a correctly provisioned Owner account and completes mandatory profile/consent if required. | Owner + Backend | MUST |
| AUTH-GOOG-05 | First-time Google Contractor **must complete firm registration, company profile and business verification**. Google authentication never grants verification status or automatically activates awarded-project access. | Contractor + Backend | MUST |
| AUTH-GOOG-06 | Site Supervisor authentication must respect a valid invitation, existing authorised account and project assignment. Google login through the common interface must not create an uninvited Supervisor/Engineer account or elevate privileges. | Contractor restricted web + Backend | MUST security rule; exact staff Google linking policy OPEN |
| AUTH-GOOG-07 | Backend verifies provider identity/security assertions and issues BuildZync's own session; sign-out, revocation and account suspension terminate relevant access. | Shared Backend | MUST |
| AUTH-GOOG-08 | Admin sign-in continues with designated secure credentials plus mandatory MFA. Google Authenticator as a TOTP app does **not** mean Google social sign-in. | Admin `ADM-SCR-001` | MUST |

### 4.2 Secure Google identity rules

- Do not trust an email address, UI-supplied user name, or client-provided role as identity proof. Validate the Google OIDC ID-token issuer, signature, audience, expiry and authentication flow requirements; use the stable Google **`sub`** together with issuer/provider as the identity link key.
- A validated provider email address may assist registration but **must not automatically merge** with an existing account based solely on matching email. A user must prove control of the existing BuildZync account or use an approved secure linking flow.
- Use short-lived one-time login initiation state/nonce and platform-appropriate OAuth/OIDC protections (PKCE where applicable). Do not place provider credentials, demo tokens, refresh secrets or static access tokens in frontend source code, URLs, logs or analytics.
- BuildZync account state, Contractor organisation verification, staff invitation, project assignment and authentication provider state are separate controls. Google account success is **authentication**, never **project authorisation**.
- The real user journey must handle Google cancellation, popup blocked/closed, network loss, expired credentials, disabled account, revoked role, conflicting email and replayed linking attempts. Offer the approved email/password fallback where applicable.
- Auth requirements include registration/OTP/recovery, session renewal, active-session revocation, secure storage, rate limiting, suspicious-login audit and app-specific error feedback. Admin MFA demo codes and Contractor demo account pickers must not be accepted in production.

**Downstream document amendment required:** API v2.3 needs complete OIDC/account-linking/auth-session endpoints and typed DTOs; Database v3.1 needs authenticated external-identity mapping and uniqueness constraints if not already provided. This BRD does **not** pretend those earlier technical files have been updated.

## 5. End-to-end project lifecycle and functional stages

| Stage | Business functions | Principal actor / gate |
|---|---|---|
| 01. Entry and registration | Guest discovery, language selection, email/password + **Google sign-in**, OTP/recovery and account/profile setup. | Owner, Contractor PM; Admin separate MFA. |
| 02. Project initiation | Create/edit/resume draft, scope, location, project media/files, target budget, timing and draft readiness. | Owner owns draft; protected by ownership. |
| 03. Contractor discovery | Verified company directory/profile, service/district filters, portfolio/reviews, bookmarks, AI match recommendations. | Owner / guest limited public view. |
| 04. Direct request or tender | **1 firm direct** or **2–3 competitive**, disclosure setting, scoped attachments, invitations and addenda, tender progress/deadline. | Owner. |
| 05. Participation | Contractor invite review, accept/decline with reason, project information/clarification. | Invited PM; no competing bid disclosure. |
| 06. BOQ quotation | Costed/unpriced lines, revisions, company AI BOQ assistance, technical clarifications, submit immutable version. | Contractor PM. |
| 07. Selection | Read-only side-by-side comparison, AI BOQ risk/comparison, Owner selection or rejection. | Owner; selection is not activation. |
| 08. Mutual agreement | Exact agreed scope/price/timeline, agreement explanation, independent Owner and Contractor confirmations/evidence. | Both sides; after completion project may activate. |
| 09. Delivery setup | WBS/work packages, milestones, tasks, dependencies, due dates, team invitation and assigned site permissions. | Contractor PM. |
| 10. Daily site execution | Workforce register, attendance/muster, tasks, safety/RFI, photographs, trilingual voice daily logs and material needs. | Assigned Supervisor; PM reviews. |
| 11. Progress review/publication | Supervisor submit, PM review/return/publish, Owner progress dashboard and task photo inspection. | PM controls publication; Owner controls acceptance. |
| 12. Quality and rectification | Task-level Flag Issue, correction assignment, new evidence, re-review, milestone quality sign-off. | Owner/PM/Supervisor. |
| 13. Procurement/Owner decisions | Internal material request, PM vendor/PO, physical site GRN, curated finish selection and authorised material advance records. | PM, assigned Supervisor, Owner where approval needed. |
| 14. Documents & communication | Controlled drawing revisions, published downloads/acknowledgement, Owner–PM chat, internal site chat, AI language translation. | Role-scoped; no draft leakage. |
| 15. Finance & changes | Three-component claims, partial offline remittance, PM bank credit verification, expenses, variations, contract ledger adjustments. | PM/Owner with distinct permissions. |
| 16. Digital handover | Completion evidence, as-built/warranty package, Owner acknowledgement or return for correction, verified review and project history. | PM prepares; Owner acknowledges. |

The table is an **end-to-end business workflow**, not development release phases. All active documented UI functions belong to the development scope.

## 6. Functional requirements — Project Owner Flutter

### 6.1 Authentication, discovery and project creation

- Owner may choose a preferred language (English, Sinhala or Tamil as designed), use guest/public contractor discovery, and authenticate via email/password or **mandatory Google Sign-in** before protected actions.
- Owner creates/resumes a draft project, edits project title, site location, approximate scale, supporting cover photos/plans, scope, budget disclosure preference, target duration and target handover.
- AI Scope Writer supports text/trilingual voice-assisted scope drafting; AI Budget Sanity Check provides indicative guidance. AI output is a proposed draft and must be reviewable before being saved or shared.
- Directory filters, verified profiles, portfolio/reviews and bookmarks must reflect actual backend data and approved public disclosure rules.

### 6.2 Tender, quotations and agreement

- Direct Quotation Request invites exactly one contractor; competitive tender invites **2–3 distinct firms**. Contractor invitations are private, not public tender listings. Never expose a competing firm's quotation or Contractor-private costing to another bidder.
- Owner sees each invitation and quote status; reads uploaded quotation documents, itemised BOQ, `Unpriced` items, duration and exclusions; uses comparison, risk insight and clarification threads.
- Owner cannot alter Contractor-authored quotation values. Award/selection requires an explicit action and exact submitted quote version.
- Owner reviews agreement version and plain-language AI explanation, confirms own side and waits for Contractor counter-confirmation. Only an authorised completed mutual confirmation activates the project.

### 6.3 Active workspace, approvals and quality

- Owner sees Overview, Progress, Documents, Finance, Actions and linked detail screens. Display reported, planned and accepted progress separately where available.
- Owner can inspect **PM-published** task photos, use advisory AI visual pre-check, accept a task or flag a **task-linked** issue with reason/evidence, and re-inspect after correction. Milestone quality sign-off requires applicable task acceptance gates.
- Owner can view published drawing revisions, acknowledge a version, view decisions, choose 2–4 Contractor-curated finish options, reject proposed options with rationale and record approved external material advances when applicable.
- Owner may create/review variations and their assessed cost/day impacts, approve/reject an exact version, request clarification or withdraw an eligible Owner request. Approved amendments must adjust contract value only once.
- Owner sees authorised three-part claims and can approve/reject/clarify according to agreed authority; may record bank transfer/receipt evidence. BuildZync does **not** move money.
- Owner exchanges project-related messages with PM, can translate/formalise text and voice across English/Tamil/Sinhala, and sees only authorised notifications and attachments.
- Owner reviews a versioned handover package, acknowledges or returns it for rectification, and provides a Contractor rating/review as permitted. Owner acknowledgement does not substitute for regulatory engineering certification.

**Removed Owner UI:** No standalone Site Concerns / Snag List screen or standalone `/snags` workflow. Quality defects are linked to the relevant task; final handover concerns follow the handover-return path. Existing project issues/RFIs are not an unrestricted new snag module.

## 7. Functional requirements — Contractor Angular and Site Supervisor workspace

### 7.1 Main Contractor / PM

- Register firm using required details and **real Google Sign-in / Sign-up or email/password**, complete OTP/recovery and business verification (BRN/CIDA) workflows. A verified Google account is not automatically a verified Contractor company.
- Manage company profile/portfolio, staff invitations/project assignments, tender inbox/direct requests, quotation drafts/BOQ revisions, clarifications and agreement counter-confirmation.
- Maintain awarded project portfolio, WBS, milestones, tasks/dependencies and schedule. Review incoming task evidence, Owner-flags, quality/RFI and correction cycles.
- Review/return/publish Supervisor reports and evidence before they reach Owner-facing projections. No automatic Owner disclosure from an upload alone.
- Manage external supplier contacts, requests, purchase orders, PO lines, invoice references, material deliveries and discrepancies. Suppliers do not log in to BuildZync.
- Manage private internal labour costs, expenses, machines, cost plan, progress claims, partial external receipts, variations, curated finish options and contract/approved-change ledger.
- Maintain project document versions, signed business decisions, internal field and Owner threads, notifications, handover and Company AI Pricing & Knowledge Vault / personalized AI BOQ drafting.

### 7.2 Restricted Site Supervisor

- Supervisor account arises from a secure one-time invitation and assigned-project permission. Common sign-in UI may provide Google login for an **already authorised and securely linked** account, but Google login may never create an uninvited workforce or site role.
- Supervisor sees assigned projects/tasks/drawings only, records daily task percentages, blockers, workforce/attendance, morning muster, daily reports, work/quality photos, safety/RFIs, material requests and physical received/damaged/rejected quantities.
- Supervisor submits site reports/evidence. PM reviews and may return or publish. Supervisor does not approve Owner variations or sign Contractor agreements.
- Physical delivery GRN must be attributable to the assigned authorised Supervisor, not impersonated by PM. Site Engineer has no such inherited write permission without explicit approval.
- Supervisor must receive price-redacted PO views and has **no access to PM margins, supplier commercial terms, confidential cost plans, payables or full private Owner details**.

### 7.3 Conditional site-role requirement

The latest Contractor UI references **Site Engineer** on some shared screens. That design must be retained as a **documented gated capability**, but an Engineer account may not be enabled until invitation/provisioning, assigned-project guards, permitted read/write actions, audit and recovery requirements are approved and reflected in UI/API/DB. This is a required resolution task, not proof that an unrestricted new role is approved.

## 8. Functional requirements — Platform Admin Angular

- Distinct Angular project, independent Admin login plus **mandatory MFA**, secure recovery and session revocation.
- Dashboard shows approved platform aggregates, new registrations and contractor verification backlog.
- Search/filter authorised users/organisations; review/suspend/reactivate accounts with reasons; keep account state separate from business verification status and history.
- Review Contractor business registration and CIDA evidence, request more information, approve/reject/revoke verification with expiry/checklist and audit.
- Show **privacy-limited project metadata**, not project-level private finance, contractor margins, unpublished site records, full site addresses or Owner contact details by default. Same restrictions apply to exports, search, notifications and AI output.
- Manage platform announcements/notification templates, delivery-health tracking, audit/security logs, approved service categories, policy/help records and own session/profile settings.
- Admin has no authority to change project award, agreement, scope variation, purchasing, progress inspection, site goods receipt or bank reconciliation decisions.
- No internal complaint/support-ticket product module or Super Admin tier shall be inferred from old Admin URS/prototypes; external support contact processes do not create an in-app ticket queue.

## 9. Business workflows, states and integrity boundaries

### 9.1 State separation

| Object / area | Required distinction |
|---|---|
| Identity | Authenticated identity, account active/suspended, staff invitation and Contractor verification are separate state machines. |
| Tender | Invitation accepted != quotation submitted != Contractor selected != signed agreement != project Active. |
| Quotation | Draft != immutable submitted version != superseded revision; clarification never edits submitted records silently. |
| Site report/evidence | Draft != Submitted != PM Reviewed/Returned != PM Published != Owner Viewed != Owner Accepted. |
| Task/progress | Supervisor reported percentage != PM published progress != Owner accepted percentage. |
| Documents | Uploaded/revised != PM published != Owner acknowledged; old versions preserved. |
| Variation | Requested != costed/assessed != Owner approved != applied to contract baseline. |
| Procurement | Requested != PO issued != physically received != usable accepted stock. |
| Finance | Claim submitted != Owner claim decision != Owner external payment sent != PM bank receipt verified != reconciled/cleared. |
| Handover | PM packaged != published != Owner acknowledged/returned != Project Completed. |

### 9.2 Minimum execution and payment safeguards

1. Owner-approved task evidence and milestone acceptance are independent from payment-cleared statuses. A claim is based on eligible verified milestones/change items; settlement proof must be reconciled separately.
2. Three claim components are **base, approved variations and approved unforeseen** amounts. Repeated claims and variations must not double-post the same source value.
3. Partial payments and multiple remittance proofs must be supported. Owner proof is not evidence of bank credit; PM confirms actual corporate account receipt, with amount/date/reference and exceptions.
4. Supplier, crew, machinery and material-advance UI actions that say "pay" must represent **recording an external payment** only. No wallet, bank transfer or payment execution is provided.
5. Original agreed contract terms remain immutable. An approved incremental adjustment is linked to its exact change source and posted once; curated finish selection does not automatically add a hidden charge without explicit approved finance policy.
6. Report/document publication, formal approvals, bank reconciliation and closeout must be server-authorised, versioned and attributable; no client-only success state is authoritative.

### 9.3 Contractor-originated private projects

The Contractor UI has a private-project Owner-linking design, while the Owner final UI does not yet contain a complete verified invitation accept/decline journey. Preserve the **feature and integration requirement**, but keep creation/link execution **feature-gated until the inbound Owner UX, single-use secure invitation, expiry, correct-recipient acceptance and independent agreement confirmation have been designed and accepted**. Never substitute a "Simulate Owner Accepts" button in production.

## 10. AI-enabled product scope — 14 defined capabilities

**All fourteen are included in the product's documented AI development scope.** The first eleven already have named UI entry points and must receive genuine AI/backend functionality. The final three are in the planned functionality catalogue with database design support, but require dedicated signed-off UI/permissions/API behaviour **before production activation**. This is a UX/implementation dependency, **not** a reason to omit them from architecture or planning.

| # | Capability | Current workflow and UI reference | Delivery/UX status |
|---|---|---|---|
| 01 | AI Contractor Matchmaker | Owner directory `OWN-SCR-006` | Designed UI; real integration required. |
| 02 | AI Scope Writer + trilingual voice intake | Owner direct/project intake `OWN-SCR-008`, `010` | Designed UI; generated scope is editable draft. |
| 03 | AI Budget Sanity Check | Owner intake `OWN-SCR-008`, `011` | Designed UI; non-binding estimate. |
| 04 | AI Quotation Comparator | Owner quote comparison `OWN-SCR-015` | Designed UI; compare only authorised bid data. |
| 05 | AI BOQ Risk Detector | Owner quotation detail `OWN-SCR-016` | Designed UI; warn on unpriced/missing items. |
| 06 | AI Agreement Explainer | Owner agreement `OWN-SCR-017` | Designed UI; plain-language aid, not legal approval. |
| 07 | Company AI Pricing & Knowledge Vault | Contractor `CON-SCR-031` | Designed UI; private organisation RAG/rates. |
| 08 | Personalized AI BOQ Drafter | Contractor tender/quotation `CON-SCR-012` | Designed UI; PM reviews submitted prices. |
| 09 | Trilingual Voice-to-Daily-Log | Supervisor `CON-SCR-030` | Designed UI; Supervisor verifies transcript and facts. |
| 10 | AI Chat Translation & Formalisation | Owner `OWN-SCR-030`, Contractor `CON-SCR-017`, field `CON-SCR-030` | Designed UI; preserve source message and translated version. |
| 11 | AI Visual Milestone Pre-Check | Owner `OWN-SCR-019`, `020`; Contractor `CON-SCR-018` | Designed UI; advisory only, not engineering certification. |
| 12 | Silent Scope-Creep Detection + Variation Drafter | Chat/daily logs -> PM review -> formal variation | Planned; full UI, confidence/feedback and approval workflow pending. |
| 13 | AI Cost-Overrun Prediction | Contractor finance/cost monitoring | Planned; forecast accuracy, permissions and alert UX pending. |
| 14 | AI Schedule-Slippage Prediction | Contractor schedule/milestones | Planned; forecast history and alert UX pending. |

### 10.1 AI governance rules

- AI does **not** autonomously sign contracts, submit Contractor quotes, accept quality evidence, approve variations/claims, change contract value or mark bank receipts settled. Every high-impact mutation requires the authorised human workflow.
- Company AI Vault, internal cost rates and business margins are private to their Contractor organisation and may not be retrieved for Owner/other-firm/Admin assistance without a separately approved lawful policy.
- Persist source references, processing jobs, model/prompt version, structured result, human edits/feedback and audit where the workflow needs them. Guest directory matching may remain stateless/public-data-only until the user authenticates.
- Audio and photo analysis require explicit upload/processing policies, transcript review, confidence/error displays and safe failure handling. No AI output is structural/quality certification.
- `ai_feature_configs` and new AI persistence entities in Database v3.1 are *implementation proposals* and require final DTO/model compatibility, privacy and backend testing. Provider, embedding dimensions, cost quotas and retention are OPEN technical selections.

## 11. Required non-AI external and infrastructure integrations

- Google OAuth/OIDC for Owner + Contractor, with account linking and BuildZync-issued sessions.
- Secure email/SMS for account OTP, invitations, recovery and notifications as selected; notification provider and delivery SLAs require a technical decision.
- Private, access-controlled object storage for drawings, receipts, site photos, evidence, AI files and versioned documents. No public forever-links for confidential media.
- REST/HTTPS APIs, role-specific read projections and server-side authorisation. SSE and push notifications may provide updates but always recheck resource permission when opened.
- PostgreSQL relational transactions, row/tenant isolation, referential constraints and immutable audit/outbox events. `pgvector` usage must match approved embedding model dimensions.
- External bank transfers occur **outside** BuildZync. BuildZync does not connect to or execute a payment processor merely because a bank-slip UI exists.

## 12. Explicit exclusions and superseded functions

| Excluded/superseded item | Current resolution |
|---|---|
| Standalone Owner Site Concerns / Snag List page or independent snag management module | **Removed**; task-level Flag Issue / rectification and handover return only. `task_defect_events` or quality records do not mean a new standalone UI. |
| Supplier portal, vendor login, supplier-authenticated quotation/dispatch/PO acknowledgement or payment receipt | Excluded; supplier is external counterparty in PM-managed records. |
| Labourer/worker self-service app or payroll engine | Excluded; workforce is recorded by authorised Contractor/Supervisor. |
| Separate Site Supervisor mobile app, Site Engineer app, subcontractor/architect/QS/consultant portal | Excluded. Engineer may be a gated role **inside existing Contractor web only** once approved. |
| Public/open bidding marketplace or bidder-to-bidder quote visibility | Excluded; Owner-selected private sourcing. |
| In-app transfer/gateway, wallets or automatic bank settlement | Excluded; record-only external payment evidence and PM reconciliation. |
| In-app Platform Admin support/complaint ticket queues or Super Admin level | Excluded; governance-only Admin. |
| Hardcoded OTP, one-click demo login, fake Google account picker, simulated approval/payment or AI result | **Not deliverable product functionality.** Replace with real secure integration; do not retain production bypasses. |

## 13. Security, roles, privacy and audit baseline

| Information or command | Owner | Contractor PM | Assigned Supervisor | Platform Admin |
|---|---|---|---|---|
| Owner project brief and tender | Own/project-authorised | Invited/awarded scope | Assigned permitted summary | Metadata only |
| Competitor quotation | Own tender submitted bids | Own organisation's quotations only | No | No private quote |
| Contractor cost/margins/company AI Vault | No | Own organisation only | No | No |
| Site draft/evidence before publication | No | Review/manage | Submit assigned records | No |
| Published task/photo/drawing | Own authorised | Manage publish | Assigned read | No default private access |
| Physical delivery GRN | Optional published information | Review exceptions | **Attest assigned site only** | No |
| Variation/milestone/claim approval | Owner decision where required | Assess/confirm own step | No | No |
| Contractor business verification | Read public badge | Submit evidence | No | **Decide** |
| Account suspension and platform audit | Own account only | Own account/firm relevant | Own session | Scoped governance authority |

- Enforce permissions on every backend endpoint and file download, including uploads, search, exports, logs, deep links, AI retrieval and event streams.
- Secure state-changing actions against duplicate submissions and stale versions. Persist actor, organisation/project, source entity and exact source version, old/new states, reason, event time and correlation ID where applicable.
- Admin verification/business status, account suspension, role activation and project status are separate; changing one does not silently change another.
- Personnel data, NIC, location/GPS and muster imagery must be minimised, purpose-bound and retained/purged according to approved privacy rules. A database trigger alone does not delete a cloud object; background deletion confirmation is required.

## 14. Non-functional requirements

| Dimension | Mandatory qualitative requirement | Quantitative/selection gate |
|---|---|---|
| Authentication | Real Google and password login, secure MFA for Admin, revocable sessions and one-time invites. | Token/session TTL and MFA recovery policy sign-off. |
| Authorization & tenant security | Project-scoped RBAC/ABAC, no cross-tenant reads, signed access to private files, backend enforcement. | Penetration, negative-access and tenant-isolation testing. |
| Data integrity | Transactional state changes, exact quotation/agreement/doc revisions, immutable audit and idempotency. | PostgreSQL migration/constraint tests. |
| Money | No floating-point loss; consistent LKR wire/storage/arithmetic; partial receipts and adjustments. | Single approved minor-unit/decimal policy and rounding/tax sign-off. |
| UX/accessibility | Preserve existing UI layouts, accessible forms, clear loading/empty/denied/error/unknown-result states. | Device/browser accessibility and responsive QA. |
| Localization | English, Sinhala and Tamil where approved in UI, consistent construction terms and Sri Lankan LKR display. | Translations, typography and voice language QA. |
| Reliability | Outbox/worker retries, safe uploads, no false success on network loss and no duplicate payments/variations. | SLO, recovery/backup targets and failure drill. |
| Performance | Paginated queries, media optimisation, practical loading feedback and AI fallback. | Agreed page/API/upload latency and load tests. |
| Privacy | Retention/deletion/export policies, access logging, private media and lawful AI consent controls. | Approved retention durations, purge SLA and security review. |
| Observability | Correlated logs/traces, structured domain errors, AI usage and notification delivery audits. | Hosting/monitoring vendor and alerting policies. |

## 15. Logical information domains and shared technical baselines

Business records required include Identity/External Identity, Contractor Organisation/Verification, Project/Participation, Direct/Competitive Tender/Invitation, BOQ Quotation Versions, Agreement and Confirmations, Milestones/Tasks/Dependencies, Task Evidence/Publication/Issue Events, Workforce/Muster/Daily Reports, Material Requests/PO/GRN, Drawings/Revisions, Owner Decisions/Finish Options, Variations/Approved Adjustments, Claims/Payment Events, Chat/Notifications, Handover/Reviews, AI Vault/RAG and AI Generation/Detection/Predictions/Feedback. Exact table count is a database design decision, not a product KPI.

**Current technical references:** Database & ER **v3.1 AI-Ready (94 proposed tables)** and Shared API Contract **v2.3 (264 registered operations)**. Both are **not frozen as implementation-final** until mandatory Google authentication model/operations, money precision, complete DTOs, role/security policies and remaining OPEN decisions are reconciled and tested. No need to recreate approved UI layouts merely because backend contracts are updated.

## 16. Open decisions, approved defaults and blocking dependencies

These are not permission to drop mandatory UI features; they identify missing terms or cross-application gates that must be addressed before production enablement.

| ID | Open decision | Safe current treatment / responsible approval |
|---|---|---|
| BRD-O01 | Site Engineer provisioning/invite, site assignment and exact role permissions | Engineer feature-gated; no physical GRN/attendance write rights by inference. Product/Security. |
| BRD-O02 | Contractor-originated private Owner-link project: invite accept/decline/recovery UX | Keep feature planned but gated until real Owner flow, security and agreement step approved. Product/UX/Security. |
| BRD-O03 | Tender cancellation/expiry, quotation revision, deadline and evidence rules | Preserve versioning and private invitations; approve timing and legal policies. Product/Legal. |
| BRD-O04 | Agreement electronic signature validity and required evidence | Preserve two distinct party confirmations; no unsupported legal certification claims. Legal/Product. |
| BRD-O05 | Finance: amount units, cents/whole-LKR, tax/rounding, finish allowance and advance/claim approval | One shared canonical money contract required before API/DB freeze. Finance/Engineering. |
| BRD-O06 | Admin precise permitted metadata and exceptional compliance access | Deny financial/PII detail by default; approve allowed fields and exceptions. Privacy/Security. |
| BRD-O07 | Personal data/media retention, GPS/muster collection, cloud object deletion/exports | Minimise and audit; approve retention/purge/backup policy. Legal/Operations. |
| BRD-O08 | AI provider, embedding dimensions, voice/vision consent, quotas, model metrics | Central AI gateway + no autonomous approvals; technical/provider sign-off. AI/Engineering. |
| BRD-O09 | UX/API details for scope-creep, cost forecasting and schedule forecasting | Required design deliverables prior to launch; no invented live endpoints or secret automation. Product/UX/AI. |
| BRD-O10 | Hosting/cloud region, notifications, monitoring SLO and disaster recovery targets | Architecture can be drafted with nonbinding defaults; approval before deployment. Engineering/Operations. |
| BRD-O11 | Staff Google account linking and Google-disabled/identity-recovery edge cases | Mandatory Owner/Contractor social auth; no uninvited staff account creation. Security/Product. |

**Confirmed product decision in this revision:** Google Sign-in and Google Sign-up controls already in Owner/Contractor UI are **MANDATORY development scope**, not an OPEN decision and not to be deferred by labelling them optional. Vendor credentials, project provisioning and safe account-linking implementation still require standard technical design and testing.

## 17. Implementation coverage, cross-document action list and change log

### 17.1 Required acceptance gates for this BRD

1. All 73 approved UI screen IDs and 141 use cases map to an owning app, route/component, backend operation or justified stateless handler, data record, actor policy, error state and QA test. No fake action remains as the final result.
2. Google Owner login/registration and Contractor login/firm registration pass real OIDC, account linking, cancelled-flow, revoked/suspended-account, re-login and auth bypass negative tests. Admin MFA remains enforced independently.
3. Direct (1) versus competitive (2–3) tender, immutable quote, dual agreement activation and private bidder access are tested end-to-end.
4. Supervisor and PM submission/publication gates, task defect rectification, milestone acceptance and handover/return are tested with stale versions and wrong-role actors.
5. External bank records, partial verified receipts, three-part claims, Contractor-private finance and unique variation adjustments pass reconciliation/precision tests.
6. All 11 designed AI controls connect to actual appropriately secured processing; three additional AI flows receive approved UX/API, model evidence, review gates and test coverage before being enabled.
7. No removed standalone snag, supplier portal, worker login, fake MFA, nonapproved Engineer privilege, private Admin finance view or money-transfer operation is introduced.

### 17.2 Documents requiring aligned update before development freeze

| Document | Required next revision / action |
|---|---|
| Master BRD | **This document v2.2** is updated; treat earlier v2.1 as historical baseline where contradictory. |
| Owner & Contractor URS / UI handovers | Annotate Google controls as required real integration (not demos), reconcile wording and screen-to-API acceptance criteria without redesigning layout. |
| Master Workflow / Decision Log | Add Google/OIDC first-login and account-linking branches and scope decision; correct tender, issue and AI release language. |
| Database & ER v3.1 | Add or verify external identities mapping; approve money standard, identity constraints and tenancy policies; issue corrected version. |
| API Contract v2.3 + OpenAPI starter | Add full Google OIDC/account link/registration/merge security operations and typed schema; synchronise validation/status dictionaries. |
| Four implementation architectures | Write subsequently for Flutter, Contractor Angular, Admin Angular and ASP.NET Core backend, plus one shared integration/ADR reference. |

### 17.3 Corrections since Master BRD v2.1

| Change ID | Revision |
|---|---|
| CH-01 | Explicitly committed **real Google Sign-in/Sign-up** Owner/Contractor development requirement, account-linking and backend security flows. |
| CH-02 | Updated documented UI coverage to 33 Owner + 31 Contractor + 9 Admin screens, 141 use cases. |
| CH-03 | Clarified **Direct 1 / Competitive 2–3** invitation rules and secure competing-bid privacy. |
| CH-04 | Removed standalone Owner Snag List; normalised defects to task-linked issue/rectification and handover return. |
| CH-05 | Specified Google auth is not Contractor verification; Admin MFA is independent and Site Engineer permissions remain gated. |
| CH-06 | Added all 14 documented AI features, including UX dependencies for the three forecasting/detection workflows. |
| CH-07 | Clarified PM publication versus Owner acceptance; physical GRN Supervisor authority, partial bank receipts, three-component claims and no in-app money movement. |
| CH-08 | Made unresolved money-unit, retention, legal-signature, private-link and AI model policies visible rather than silently declaring them resolved. |
| CH-09 | Documented that four software projects share three client applications and one central backend; architectures are separate later deliverables. |

## 18. BRD sign-off and delivery status

**Product scope:** consolidated for engineering planning, including mandatory Google login and all current UI-designed functions.  
**Pending:** close the explicit policy/UX decisions in Section 16, align API/DB and application architecture versions, and pass implementation/test gates in Section 17.  
**Do not claim:** that previous prototype simulations are real Google OAuth, that the backend/ER has already migrated, that the OpenAPI starter defines complete DTOs, or that all 14 AI capabilities have production-evaluated models.  
**Product approval record:** to be completed by product owner and engineering/security stakeholders when Section 16 decision owners have provided sign-off.
