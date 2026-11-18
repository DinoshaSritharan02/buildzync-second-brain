# BuildZync — Project Owner User Requirements Specification & Mobile User Journeys

**Document ID:** BZ-URS-OWN-MOB-2026-V2.2-FINAL-CORRECTED  
**Version:** 2.2 — Final Corrected Owner Requirements Baseline  
**Date:** 17 November 2026  
**Client:** Project Owner Flutter Mobile Application (Android / iOS)  
**Status:** Final corrected **requirements** baseline for development planning; listed policy/security integration decisions remain OPEN until stakeholder sign-off. Not a claim of implementation or production validation.  
**Governing product source:** Master BRD v2.2 Final Corrected, 17 November 2026.  
**Design source:** Corrected Owner Flutter UI/UX Handover v2.1, 17 November 2026 (33 screens, 48 use cases).  
**Source continuity:** Owner URS v2.1 (168 legacy numbered requirements, 18 lifecycle phases) retained in Appendix A with v2.2 dispositions.

> **Confirmed scope decision:** Every active function in the current corrected Owner UI is **required to be genuinely implemented** end to end. In particular **Owner Google Sign-in/Sign-up is mandatory**; a demo button or locally simulated authentication does not satisfy the requirement. Earlier removed features are not revived.

---

## 1. Document control and precedence

| Item | Requirement / reference |
| --- | --- |
| Purpose | Owner-focused functional and non-functional needs, complete end-to-end journeys, screen/use-case coverage, permissions, acceptance tests and source reconciliation. |
| Primary authority | BuildZync Master BRD & Product Scope v2.2 Final Corrected; current explicit user decisions on mandatory UI features. |
| Approved UI reference | BuildZync Owner App UI/UX Architecture Handover CORRECTED v2.1; OWN-SCR-001..033 and OWN-UC-001..048. |
| Historical source | 02_Project_Owner_URS_User_Journeys_Mobile_UX_v2.1.docx, including original UR-OWN-001..168. |
| Cross-role sources | Master E2E Workflows v2.1, IA/Permissions v2.1, Cross-Application Contracts & Open Decisions v2.1. |
| Technical dependencies | API Contract v2.3 and Database/ER v3.1 are referenced, but Google identity, money representation and other OPEN contracts require later revision. |
| Conflict handling | Explicit current product decisions + corrected final UI take precedence over conflicting historical URS text. Existing historical IDs remain discoverable in Appendix A with corrections. |

### 1.1 Status and delivery terms

| Marker | Meaning |
| --- | --- |
| MUST | Required development scope. Implementation includes live backend/identity or intentional stateless processing, authorised data, validation and test coverage. |
| OPEN | Policy/UX/legal/technical term requiring sign-off. Mandatory feature itself does not become optional because a detail is open. |
| FEATURE-GATED | Documented future/conditional path must not execute or escalate privilege until the specified missing workflow/security decisions are approved. |
| SUPERSEDED LITERAL | Older requirement text remains for audit but its standalone UI or old actor/state semantics must not be implemented as written. |
| IMPLEMENTED IN DESIGN | Prototype contains UI behaviour. This **does not** mean a deployed, integrated backend feature. |

### 1.2 Change log from Owner URS v2.1

| Change ID | Final v2.2 correction |
| --- | --- |
| OWN-CH-01 | Mandatory real Google OpenID Connect (OIDC) sign-in/sign-up on OWN-SCR-004; safe first-time owner provisioning and explicit identity-linking and error handling. |
| OWN-CH-02 | Complete current Owner UI inventory OWN-SCR-001..033 and traceable OWN-UC-001..048; older C01..C35 and other legacy route references not authoritative. |
| OWN-CH-03 | Direct RFQ to exactly one eligible firm or competitive private tender to 2–3 firms; reject legacy 1–5 and unconstrained multi-select language. |
| OWN-CH-04 | No standalone Owner Snag List, generic Site Concerns or /snags route; task-linked flag/rectification and handover return only. |
| OWN-CH-05 | Owner sees PM-published task evidence and documents only; owner task acceptance and milestone quality acceptance independent of progress and payment. |
| OWN-CH-06 | Record-only external bank transfers, claim approvals, advance and partial-payment reconciliation; no BuildZync funds transfer. |
| OWN-CH-07 | Owner pre-award AI controls and execution AI chat/photo controls are mandatory integrations, advisory and human-reviewed. |
| OWN-CH-08 | Preserve 168 historic UR IDs with explicit dispositions; do not translate Admin support tickets into Owner Snag workflow. |
| OWN-CH-09 | Mark unauthorised private project owner-link acceptance as missing Owner-side UX, not as available functionality. |
| OWN-CH-10 | Identify unresolved source/API/DB precision, auth and legal issues without inventing signed-off rules. |

## 2. Scope, actors and operational boundaries

**Primary actor:** authenticated Project Owner using the Flutter mobile application. **Unauthenticated guest:** only browsing and limited non-sensitive content. **Supporting actors:** Main Contractor / PM, assigned Site Supervisor through the Contractor Angular web, and Platform Admin for separate governance. No Owner functionality is performed by an Admin as a substitute for Owner approval.

**Deployment model:** 3 user-facing applications (Owner Flutter, Contractor Angular with restricted Supervisor shell, separate Admin Angular) + one shared ASP.NET Core backend project. This Owner URS specifies product behaviour, **not** a frontend/backend folder structure.

### 2.1 Included Owner capabilities

- Trilingual first-use/language preferences; guest contractor directory; mandatory email/password and real Google authentication; account recovery.
- Owner profile, project drafts, project intake (scope, files, budget, duration), contractor discovery and saved profiles.
- Direct RFQ (1 firm), private competitive tender (2–3 firms), selective document disclosure, addenda, status tracking and cancellation.
- Read-only quotation review and comparison, unpriced BOQ visibility, versioned clarifications, Contractor selection and two-party agreement confirmation.
- Active project 5-tab workspace, planned/reported versus Owner-accepted progress, PM-published task photos, task flags and milestone acceptance.
- Published document revisions, preview, permitted download and acknowledgement; finance/claims and external payment evidence.
- Material/finish selections, approved advance records, variation requests and assessed approval, Owner–PM project chat and multilingual AI help.
- Digital handover acknowledgement/return for completion, Contractor review, notifications and account settings.
- AI Contractor Matchmaker, Scope Writer, Budget Sanity, Quotation Comparator, BOQ Risk, Agreement Explainer, Chat Translate/Formalize and Visual Milestone Pre-Check.

### 2.2 Explicit exclusions and restricted capabilities

- No standalone Owner Snag List /site-concerns screen, independent snag queue or `/snags` route. Old UR-OWN-120..130 apply only where explicitly reinterpreted as task-linked defect/rectification or handover return.
- No Owner access to unreviewed/unpublished Supervisor reports, draft drawings, PM cost plans, supplier private rates or private workforce details.
- No payment gateway, wallet, bank transfer execution, online supplier purchase, automated contractor selection or AI approval of legal/financial decisions.
- No Supplier, Worker, Trade Subcontractor, Consultant, Site Engineer or Admin app access created by Owner user stories.
- Contractor-created private project owner-link invitation cannot be deemed accepted through a Contractor-side demo. Owner-side secure accept/decline view and backend semantics are OPEN and feature-gated.

### 2.3 Core workflow distinctions

| Concern | Non-negotiable meaning |
| --- | --- |
| Tender | Invitation accepted ≠ quotation submitted ≠ Owner selects preferred Contractor ≠ agreement activated. |
| Agreement | Owner confirmation AND Contractor confirmation of exact version required before ACTIVE project operations. |
| Field evidence | Supervisor submission ≠ PM review ≠ PM publication ≠ Owner view ≠ Owner acceptance. |
| Progress | Contractor-reported physical percentage and Owner-accepted task percentage remain separate; payment completion is a third financial dimension. |
| Documents | Uploaded/revised ≠ PM-published ≠ Owner acknowledged. Only authorised published versions are readable. |
| Quality | Owner flags issue on an eligible published task, PM rectifies/republishes, Owner reinspects; milestone sign-off only after all relevant tasks accepted. |
| Finance | Claim submitted ≠ claim approved ≠ Owner payment-sent record ≠ Contractor bank receipt verification ≠ reconciled paid total. |
| Variation | Draft/assessed change ≠ approved exact revision ≠ applied baseline once; chat cannot substitute for signed approval. |
| Handover | PM publishes package; Owner acknowledges exact version or returns with reason. Owner acknowledgement is not technical/statutory certification. |

## 3. Owner registration and real Google authentication — MUST

Owner `OWN-SCR-004` has four modes (`login`, `register`, `otp`, `recovery`) plus a visible **Continue with Google** control for both login and registration. The final app **must integrate the genuine Google sign-in account selection and backend OIDC verification**. A local mock or static Google picker does not meet acceptance.

| ID | Owner requirement / acceptance outcome | Source |
| --- | --- | --- |
| OWN-AUTH-01 | Email/password sign in, registration with required fields, OTP verification and recovery work through real authorised backend flows. | OWN-SCR-004; OWN-UC-003..005; UR-OWN-001/002/162 |
| OWN-AUTH-02 | Continue with Google works on Owner login and registration, including provider cancel/no-consent, network loss and denied/suspended-account states. | Master BRD AUTH-GOOG-01, 03, 04, 07; OWN-SCR-004 |
| OWN-AUTH-03 | Backend validates token issuer, signature, audience, expiry and Google stable `sub`; never trusts UI-supplied email/role for entitlement. | Master BRD v2.2 §4 |
| OWN-AUTH-04 | Returning Owner uses previously linked Google identity; existing email-password identity linking is secure and explicit, not automatic email match. | Master BRD AUTH-GOOG-03 |
| OWN-AUTH-05 | First-time Google identity creates/continues a correctly provisioned Owner profile and required consent; no Contractor/Admin/Supervisor role can be self-asserted. | Master BRD AUTH-GOOG-04 |
| OWN-AUTH-06 | Guest can browse permitted directory and view profiles; protected direct requests/project records redirect to auth while preserving original destination safely. | OWN-SCR-003, 006..008; OWN-UC-001, 010 |
| OWN-AUTH-07 | Expired/revoked sessions protect saved drafts and confirmed actions without pretending a failed transaction succeeded. | UR-OWN-167, 168 |
| OWN-AUTH-08 | App sign-out revokes session as configured, clears protected in-memory data and returns to public entry. | OWN-SCR-033; UR-OWN-166 |

### 3.1 Authentication user journey and alternate flows

1. Owner selects language (English/Tamil/Sinhala), opens Welcome; can browse verified public Contractor profiles as a Guest.
2. On Sign In or Register, Owner selects existing email/password+OTP path or `Continue with Google`.
3. For Google, use actual provider consent/account selection; backend verifies OIDC token and returns BuildZync Owner account/session only after safe identity resolution.
4. New Owner completes required profile/consent where needed; returning Owner resumes own profile. The intended protected route is validated for safe internal navigation before redirect.
5. When Google is cancelled, unavailable, unlinked, or conflicts with an existing identity, show a clear retry/linking/recovery action; do not silently create a duplicate or bind accounts by email.
6. On expired session, reauthenticate; private projects/documents and financial records remain inaccessible until the backend validates the new session.

**OPEN for engineering/security:** exact session expiry, Google account-link/recovery UI details, final OIDC endpoints and secure token storage. **Not OPEN:** including Google authentication in the released Owner app.

## 4. Owner end-to-end user journeys (development scope)

### OWN-J01 — First-use, language and guest discovery

**Screen coverage:** OWN-SCR-001..004, 006..007.  **Main flow:** Start → language → welcome → guest explore; guest filters profiles and sees public Contractor details; protected actions require authentication.  **Acceptance/exception:** Preserve selected locale; show guest-specific gates; no private project data as Guest.

### OWN-J02 — Mandatory sign-in, registration, OTP, Google and recovery

**Screen coverage:** OWN-SCR-004, 033.  **Main flow:** Sign in/register with email or Google; server verifies identity; complete required owner profile; recover account; logout.  **Acceptance/exception:** Safe identity linking, real Google provider, no simulated success, deep-link continuation.

### OWN-J03 — Create and resume project draft

**Screen coverage:** OWN-SCR-005, 009..012.  **Main flow:** Create project → basic scope, district, media/docs → target budget, disclosure, duration → Save Draft → readiness → resume/edit.  **Acceptance/exception:** Budget and positive duration required before tender; source draft remains recoverable and not ACTIVE.

### OWN-J04 — Discover and shortlist contractors

**Screen coverage:** OWN-SCR-006..007.  **Main flow:** Filter verified directory, inspect CIDA/profile/portfolio/reviews, save/remove Contractor; consult advisory AI Matchmaker.  **Acceptance/exception:** Guest allowed public view; private bookmarking or invitation gated; ratings source not fabricated.

### OWN-J05 — Direct private quotation request — one contractor

**Screen coverage:** OWN-SCR-007..008, 014.  **Main flow:** Select eligible Contractor → choose existing eligible draft or create direct brief → choose attachments and budget disclosure → dispatch to exactly one firm → tracking.  **Acceptance/exception:** Owner identity verified, correct Contractor recipient, no competitive cross-bid disclosure.

### OWN-J06 — Competitive private tender — two to three contractors

**Screen coverage:** OWN-SCR-012..014.  **Main flow:** Complete readiness → select 2–3 verified firms, choose shared project documents, send, track responses and versions, issue scoped addenda/cancel.  **Acceptance/exception:** Reject <2 or >3 selection; preserve invitation versions and recipient-specific access.

### OWN-J07 — Quotation, BOQ and clarification review

**Screen coverage:** OWN-SCR-014..016.  **Main flow:** Open submitted Contractor quote, inspect exact version and attachments/unpriced lines, compare bids, inspect AI hints, ask formal clarification or reject.  **Acceptance/exception:** Owner cannot alter PM submitted prices or BOQ lines; competing bids private to Owner.

### OWN-J08 — Select Contractor and mutually confirm agreement

**Screen coverage:** OWN-SCR-016..017.  **Main flow:** Select preferred bid, review generated agreement and AI explainer, confirm Owner side, await PM independent confirmation, open active workspace.  **Acceptance/exception:** Selection never alone activates; exact quote/agreement version and both parties recorded.

### OWN-J09 — View active project and contractor progress

**Screen coverage:** OWN-SCR-018..019.  **Main flow:** Inspect overview, current stage, Contractor reported %, Owner accepted %, stage status, site photo count and AI photo readiness; request PM clarification.  **Acceptance/exception:** Only PM-published progress and photos; finance displayed separately.

### OWN-J10 — Task-linked inspection and milestone acceptance

**Screen coverage:** OWN-SCR-020.  **Main flow:** Open published task photos, zoom/evaluate evidence, accept work or flag issue with note, PM corrects/republishes, reinspect, then accept/reject milestone.  **Acceptance/exception:** Photo/evidence gate respected; all tasks accepted before milestone sign-off; AI advisory only.

### OWN-J11 — Inspect and acknowledge published documents

**Screen coverage:** OWN-SCR-021..022.  **Main flow:** Filter published drawings by category, view revision, preview/zoom, download when permitted, add sheet comment, acknowledge exact published revision.  **Acceptance/exception:** No draft/PM-private file; acknowledgement not contract approval.

### OWN-J12 — Review claims, bank records and finance

**Screen coverage:** OWN-SCR-023..024.  **Main flow:** Review three-component claims, decide approved/rejected with reason, record actual external payment amount/ref/date/optional evidence, view PM verification and partial paid totals.  **Acceptance/exception:** Record only, not in-app money movement; partial receipts/advance and no double count.

### OWN-J13 — Choose material/finish options and advances

**Screen coverage:** OWN-SCR-025..027.  **Main flow:** Open pending decision, compare curated 2–4 options or standard spec, approve/reject/request info; record external material advance if required.  **Acceptance/exception:** Exact option/version and approval history; finish cost impact not silently appended.

### OWN-J14 — Initiate or decide construction variations

**Screen coverage:** OWN-SCR-028..029.  **Main flow:** Request change with title/description/support; PM assesses cost/time; Owner clarifies/approves/rejects exact version; monitor implementation.  **Acceptance/exception:** No work baseline adjustment without formal approved delta; at-most-once posting.

### OWN-J15 — Project communications and AI translation

**Screen coverage:** OWN-SCR-030.  **Main flow:** Send project-specific PM messages/attachments, request clarification, choose source language or voice draft, review AI formalized English before sending.  **Acceptance/exception:** Pre-confirmation messages locked as designed; AI never auto-sends/approves.

### OWN-J16 — Digital handover and Owner review

**Screen coverage:** OWN-SCR-031.  **Main flow:** Review versioned completion package, warranties/as-built docs and outstanding tasks; acknowledge exact package or return for correction with reason; optionally review contractor.  **Acceptance/exception:** Acknowledgement ≠ certification; returns preserve historic versions and reasons.

### OWN-J17 — Notifications, profile and locale

**Screen coverage:** OWN-SCR-032..033.  **Main flow:** Receive private deep-linked notifications, mark read, edit permitted Owner profile/photo, change language, use external help contact and sign out.  **Acceptance/exception:** Notifications never grant permission; secure profile update and logout.

### OWN-J18 — Missing Owner-link acceptance dependency

**Screen coverage:** No approved Owner screen — feature-gated.  **Main flow:** If Contractor-originated Private Project is enabled, Owner must get an approved inbound signed invite accept/decline journey before any linking/activation.  **Acceptance/exception:** OPEN: exact new UX/route, token expiry, correct recipient, deduplication and confirmation; do not treat simulated acceptance as implemented.

## 5. Owner functional requirements by domain

| Owner domain | Required behaviour / business constraints | Primary screens |
| --- | --- | --- |
| Onboarding & authentication | Language, guest access, email login, 6-digit OTP/recovery, real Google sign-in/up, safe session, profile and deep-link replay. | 001–004, 033 |
| Dashboard and projects | Role-specific home KPIs, action queue, projects by Draft/Tendering/Active/Completed, draft editing, two-step intake, positive budget/duration and selective disclosure. | 005, 009–012 |
| Contractor selection | Search/filter, CIDA/company status, saved profiles, AI match explainability, single direct invitation or 2–3 competitive tender, scope addenda and cancellation. | 006–008, 012–014 |
| BOQ, quotation and agreement | Versioned private submissions, read-only quote comparison, unpriced lines, attachments, validity, risk AI and clarification, independent two-party activation. | 015–017 |
| Project progress and quality | Dual gauges, milestone stage dates, published photos, AI advisory, task-level accept/flag, PM rectification, 100% accepted tasks before milestone sign-off. | 018–020 |
| Controlled documents | Published authorized revisions, visual preview, conditional download and document acknowledgment/comment; PM-private originals hidden. | 021–022 |
| Finance and claims | Three-category claims (planned, variation, unforeseen), approve/reject with reason, externally completed bank payment-sent evidence, PM bank verification, partial payment and advances. | 023–024, 027 |
| Owner decisions and variations | Curated finish/material options, exact-version decisions and rejected reasons, owner-initiated and PM-assessed variations; approved financial changes applied once. | 025–029 |
| Chat and notifications | Owner–PM project-linked messages and restricted attachments, AI trilingual translation, explicit manual send, notifications deep link with reauthorization. | 030, 032 |
| Handover and profile | Review/return/acknowledge versioned handover, contractor review post-completion, user settings/profile/language, external support contact. | 031, 033 |

### 5.1 Additional v2.2 requirements not expressible in the old 168-ID text

| ID | Status | Requirement | Source screen / trace |
| --- | --- | --- | --- |
| OWN-V22-001 | MUST | Real Google sign-in and sign-up in existing Owner authentication UI, using provider-validated identity and BuildZync session. | OWN-SCR-004 / OWN-UC-003,004 |
| OWN-V22-002 | MUST | Returning Owner account linking requires explicit secure verification; never silently merge by matching email. | OWN-SCR-004 |
| OWN-V22-003 | MUST | Preserve protected intended route after successful authentication; reject malicious or unauthorized redirect. | OWN-SCR-004,008 / OWN-UC-010 |
| OWN-V22-004 | MUST | Project supports direct single-contractor quotation request and a separate competitive private tender with 2–3 eligible firms. | OWN-SCR-008,012,013 |
| OWN-V22-005 | MUST | Tender composer allows explicit project-document sharing and later scoped addendum; preserves recipient/version scope. | OWN-SCR-013,014 |
| OWN-V22-006 | MUST | Owner-initiated project is Draft until appropriate tender/agreement confirmations; selection alone never activates. | OWN-SCR-010..017 |
| OWN-V22-007 | MUST | Owner compares only authorized immutable quotations, including unpriced BOQ line warning and Contractor attachment previews. | OWN-SCR-015,016 |
| OWN-V22-008 | MUST | Owner sees two distinct progress metrics, Contractor Reported and Owner Accepted, never conflated with paid percentage. | OWN-SCR-018,019 |
| OWN-V22-009 | MUST | Owner quality flag and defect evidence are attached to published milestone tasks; no independent Snag module. | OWN-SCR-020 |
| OWN-V22-010 | MUST | Milestone quality sign-off unavailable until every applicable milestone task is completed, PM-published and Owner-accepted. | OWN-SCR-020 |
| OWN-V22-011 | MUST | Owner only sees authorized published document/report versions; can acknowledge a published revision independently. | OWN-SCR-021,022 |
| OWN-V22-012 | MUST | Owner may approve/reject claims and record actual external payment-sent events with bank reference, date and amount; PM verified receipt is separate. | OWN-SCR-023,024 |
| OWN-V22-013 | MUST | Base, approved variation and approved unforeseen claim components displayed and reconciled; partial receipts and material advances do not double-post. | OWN-SCR-023,024,027 |
| OWN-V22-014 | MUST | Owner selects contractor-curated finish/material options; selection alone cannot silently authorize separate contract delta. | OWN-SCR-025,026,027 |
| OWN-V22-015 | MUST | Owner variations reference exact cost/day assessment revision and apply approved incremental change at most once. | OWN-SCR-028,029 |
| OWN-V22-016 | MUST | Owner reviews AI translation/formalization/voice drafts before explicitly sending the message. | OWN-SCR-030 |
| OWN-V22-017 | MUST | Handover can be returned with non-empty reason or acknowledged against exact package version without engineering certification claim. | OWN-SCR-031 |
| OWN-V22-018 | MUST | AI Contractor Matchmaker on directory produces advisory rationale; never selects on Owner behalf. | OWN-SCR-006 |
| OWN-V22-019 | MUST | AI Scope Writer + trilingual voice and budget sanity checks produce editable non-binding draft/advice. | OWN-SCR-008,010,011 |
| OWN-V22-020 | MUST | AI Quotation Comparator, BOQ Risk analysis and Agreement Explainer show editable/non-authoritative guidance, not approval. | OWN-SCR-015,016,017 |
| OWN-V22-021 | MUST | AI Visual Milestone Pre-Check presents four advisory evidence checks and never certifies quality or accepts tasks automatically. | OWN-SCR-019,020 |
| OWN-V22-022 | MUST | Owner/Contractor AI interactions are backend mediated, tenant-authorized and do not expose confidential company margin or unshared documents. | All Owner AI use cases |
| OWN-V22-023 | OPEN / GATED | Contractor-created Private Project inbound Owner invite acceptance needs approved Owner UX, identity binding and security rules before activation. | Owner route not approved |
| OWN-V22-024 | OPEN | Canonical LKR minor units vs whole-LKR, tax/rounding, approved finish delta/allowance and partial payment reconciliation rules must be signed off before DB/API freeze. | Finance / API / DB |
| OWN-V22-025 | OPEN | Quote expiry policy, legal agreement evidence, retention/GPS/media policies and owner support contact method require formal product/legal decision. | Cross-app decision log |

## 6. AI features — required Owner integration and controls

| Owner AI capability | UI entry / use case | Required outcome & guard |
| --- | --- | --- |
| AI Contractor Matchmaker | OWN-SCR-006 / OWN-UC-045 | Relevance rationale from authorised public/project context; Owner chooses Contractor. |
| AI Scope Writer + EN/TA/SI voice | OWN-SCR-008,010 / OWN-UC-043 | Prompt/voice to structured editable scope text; explicit Owner save; external voice processing requires consent. |
| AI Budget Sanity | OWN-SCR-008,011 / OWN-UC-044 | Regional LKR/sqft estimated range; disclose uncertainty and do not block Owner budget by AI opinion. |
| AI Quotation Comparator | OWN-SCR-015 / OWN-UC-046 | Compare authorised bid versions, pricing/duration outliers and unpriced lines; no unauthorized other-bid disclosure. |
| AI BOQ Risk / Clarification | OWN-SCR-016 / OWN-UC-046 | Highlight BOQ risks/quote validity/terms; suggestion enters draft only, never auto-sends. |
| AI Agreement Explainer | OWN-SCR-017 / OWN-UC-046 | Plain-language contract clauses; no claim of independent legal advice/certification/auto-sign. |
| AI Chat Translation & Formalization | OWN-SCR-030 / OWN-UC-047 | English/Tamil/Sinhala preview/draft; message send always manual and permission-checked. |
| AI Visual Milestone Pre-Check | OWN-SCR-019,020 / OWN-UC-048 | Four checks, readiness indicator and advisory disclaimer; not engineering certificate or automatic work acceptance. |

**Related Contractor/back-end AI:** Company AI Pricing & Knowledge Vault, AI BOQ Drafting and Supervisor Voice Daily Log are implemented by their corresponding app/feature contracts; Owner AI remains one authorized backend tenant-scoped consumer. Three additional planned AI workflows (scope-creep auto variation draft, cost overrun prediction and schedule slippage prediction) are platform scope but not automatically new Owner screens without approved UX.

## 7. Screen inventory — authoritative Owner UI IDs

| Screen | Final approved name and location | Related Owner use cases |
| --- | --- | --- |
| OWN-SCR-001 | Brand Splash & Start Screen  —  Standalone /start (StartScreen) | OWN-UC-001 |
| OWN-SCR-002 | Language Selection Screen  —  Standalone /language (LanguageSelectionScreen) | OWN-UC-002 |
| OWN-SCR-003 | Welcome & Guest Entry Gate  —  Standalone /welcome (WelcomeScreen) | OWN-UC-001, OWN-UC-003 |
| OWN-SCR-004 | Auth Workspace (Sign In, Register, OTP, Recovery)  —  Standalone /auth?mode=login (register, otp, recovery) (AuthWorkspaceScreen) | OWN-UC-003, OWN-UC-004, OWN-UC-005 |
| OWN-SCR-005 | Owner Home Dashboard  —  GlobalShellScaffold (Tab 0) → /home (HomeScreen) | OWN-UC-006, OWN-UC-007 |
| OWN-SCR-006 | Contractor Directory  —  GlobalShellScaffold (Tab 1) → /explore (ContractorDirectoryScreen) | OWN-UC-008, OWN-UC-009, OWN-UC-045 |
| OWN-SCR-007 | Contractor Public Profile  —  Standalone /contractor/:id (ContractorProfileScreen) | OWN-UC-009, OWN-UC-010 |
| OWN-SCR-008 | Direct Contractor Quote Request & Draft Resume  —  Standalone /contractor/:id/direct-intake (DirectContractorIntakeScreen) | OWN-UC-011, OWN-UC-012, OWN-UC-043, OWN-UC-044 |
| OWN-SCR-009 | My Projects Portfolio  —  GlobalShellScaffold (Tab 2) → /my-projects (alias /projects) (MyProjectsScreen) | OWN-UC-007, OWN-UC-013 |
| OWN-SCR-010 | Project Intake — Step 1: Basic Scope & Media  —  Standalone /project/:id/create/basic (CreateProjectBasicScreen) | OWN-UC-013, OWN-UC-014, OWN-UC-043 |
| OWN-SCR-011 | Project Intake — Step 2: Budget & Timeline  —  Standalone /project/:id/create/finance (CreateProjectFinanceScreen) | OWN-UC-014, OWN-UC-044 |
| OWN-SCR-012 | Project Draft Readiness & Sourcing Gate  —  Standalone /project/:id/draft-readiness (ProjectDraftReadinessScreen) | OWN-UC-015 |
| OWN-SCR-013 | Tender Composer & Selective Document Sharing  —  Standalone /project/:id/tenders/composer (TenderComposerScreen) | OWN-UC-016 |
| OWN-SCR-014 | Tender & Direct Request Tracking  —  Standalone /project/:id/tenders & /project/:id/tenders/tracking (TenderTrackingScreen) | OWN-UC-017, OWN-UC-018 |
| OWN-SCR-015 | Quotation Inbox & Comparison  —  Standalone /project/:id/tenders/quotes (QuotationInboxScreen) | OWN-UC-019, OWN-UC-046 |
| OWN-SCR-016 | Quotation BOQ Detail, Attachments & Clarification  —  Standalone /project/:id/tenders/quotes/:quoteId & /quotation/:quoteId (QuotationDetailScreen) | OWN-UC-019, OWN-UC-020, OWN-UC-021, OWN-UC-046 |
| OWN-SCR-017 | Contract Agreement Review & Dual Confirmation  —  Standalone /project/:id/agreement/select/:quoteId & /project/:id/agreement/direct (AgreementReviewScreen) | OWN-UC-022, OWN-UC-023, OWN-UC-046 |
| OWN-SCR-018 | Project Workspace Shell & Tab 0 — Overview  —  Standalone /project/:id/workspace?tab=0..4 (ProjectWorkspaceOverviewScreen) | OWN-UC-024, OWN-UC-025 |
| OWN-SCR-019 | Workspace Tab 1 — Construction Progress  —  /project/:id/workspace?tab=1 (ProgressTabView) | OWN-UC-025, OWN-UC-048 |
| OWN-SCR-020 | Milestone & Task Photo Verification Screen  —  Standalone /project/:id/progress/:msId & /project/:id/progress/milestone/:msId (MilestoneDetailScreen) | OWN-UC-026, OWN-UC-027, OWN-UC-028, OWN-UC-048 |
| OWN-SCR-021 | Workspace Tab 2 — Drawings & Documents  —  /project/:id/workspace?tab=2 (DocumentsTabView) | OWN-UC-029 |
| OWN-SCR-022 | Document Detail, Preview & Revision Acknowledgment  —  Standalone /project/:id/documents/:docId (DocumentDetailScreen) | OWN-UC-029, OWN-UC-030 |
| OWN-SCR-023 | Workspace Tab 3 — Finance & Claims  —  /project/:id/workspace?tab=3 (FinanceTabView) | OWN-UC-031 |
| OWN-SCR-024 | Milestone Claim Detail & External Bank Receipt Upload  —  Standalone /project/:id/finance/claim/:claimId (MilestoneClaimDetailScreen) | OWN-UC-032, OWN-UC-033, OWN-UC-034 |
| OWN-SCR-025 | Workspace Tab 4 — Actions Hub  —  /project/:id/workspace?tab=4 (ActionsTabView) | OWN-UC-035..OWN-UC-041 |
| OWN-SCR-026 | Owner Decision Centre (Finishes & Materials)  —  Standalone /project/:id/actions/decisions (OwnerDecisionCentreScreen) | OWN-UC-035, OWN-UC-036 |
| OWN-SCR-027 | Finish / Material Decision Detail & Advance Settlement  —  Standalone /project/:id/actions/decisions/:decId (FinishDecisionDetailScreen) | OWN-UC-035, OWN-UC-036 |
| OWN-SCR-028 | Scope Variations List  —  Standalone /project/:id/actions/variations (VariationListScreen) | OWN-UC-037 |
| OWN-SCR-029 | Variation Detail & Contract Impact Decision  —  Standalone /project/:id/actions/variations/:varId (VariationDetailScreen) | OWN-UC-037, OWN-UC-038 |
| OWN-SCR-030 | Project Messages (Owner–Contractor Thread)  —  Standalone /project/:id/actions/messages (ProjectMessagesScreen) | OWN-UC-039, OWN-UC-047 |
| OWN-SCR-031 | Digital Handover & Contractor Review Portal  —  Standalone /project/:id/actions/handover (DigitalHandoverScreen) | OWN-UC-040, OWN-UC-041 |
| OWN-SCR-032 | Notification Centre  —  Standalone /notifications (NotificationCentreScreen) | OWN-UC-042 |
| OWN-SCR-033 | Account, Profile & App Settings  —  Standalone /account (AccountSettingsScreen) | OWN-UC-002, OWN-UC-042 |

**Screen reconciliation:** This table contains exactly 33 `OWN-SCR` IDs; an embedded tab/modal is not automatically a new standalone screen. C01..C35 legacy Flutter architecture screen references are non-authoritative for the final Owner URS.

## 8. Use-case traceability — current 48 Owner use cases

| Use case / screen | UI action (source aligned) | Acceptance criterion (UI baseline) |
| --- | --- | --- |
| OWN-UC-001  /  OWN-SCR-001, 003 | Open app, tap Explore Contractors | Guest can browse contractors without forced login |
| OWN-UC-002  /  OWN-SCR-002, 033 | Select language card & tap Continue | Selected language persists on cold relaunch |
| OWN-UC-003  /  OWN-SCR-004 (login) | Enter credentials & tap Sign In (or Google) | Intended deep link replays cleanly when coming from Guest gate |
| OWN-UC-004  /  OWN-SCR-004 (register, otp) | Register name/email/password, enter 6-digit OTP | Blocks mismatched passwords; validates OTP entry |
| OWN-UC-005  /  OWN-SCR-004 (recovery) | Enter email/mobile & request reset | Empty identifier rejected cleanly |
| OWN-UC-006  /  OWN-SCR-005 | Inspect KPIs; tap pending action item or + Create Project | Pending counter equals sum of open claims, decisions & quotes |
| OWN-UC-007  /  OWN-SCR-005, 009 | Filter list, tap project card | Correct screen launches per project status |
| OWN-UC-008  /  OWN-SCR-006 | Type search query, filter category, toggle bookmark | Bookmark icon syncs with OWN-SCR-007 |
| OWN-UC-009  /  OWN-SCR-006, 007 | Inspect CIDA grade, zoom portfolio photo, read client reviews | Reviews accurately reflect completed projects & OWN-UC-041 updates |
| OWN-UC-010  /  OWN-SCR-007 | Tap Request Direct Quotation | Guest cannot open Direct Intake unauthenticated |
| OWN-UC-011  /  OWN-SCR-008 | Pick saved Draft project, expand inline editor, edit scope/budget/docs & save | Changes immediately reflect inside Draft summary card |
| OWN-UC-012  /  OWN-SCR-008, 014 | Complete brief & docs, toggle budget disclosure, tap Request Quotation | Tracking screen shows Pending Contractor Acceptance |
| OWN-UC-013  /  OWN-SCR-010 | Fill title/district/scope, attach cover & PDF/DWG files, tap Save or Continue | Uploaded docs preview via ModernDocumentViewerModal |
| OWN-UC-014  /  OWN-SCR-011 | Enter budget, pick duration, toggle disclosure, tap Review Draft Readiness | Budget <= 0 blocked before proceeding |
| OWN-UC-015  /  OWN-SCR-012 | Inspect checklist completeness & proceed to Tender Composer | Checklist accurately flags Scope, Budget, Duration & Docs |
| OWN-UC-016  /  OWN-SCR-013 | Pick 2 or 3 contractors, tick shared docs, tap Send | Rejects < 2 or > 3 contractor selections (canInviteContractor) |
| OWN-UC-017  /  OWN-SCR-014 | Track Pending → Accepted → Quote Submitted; tap Issue Scope Addendum | Empty addendum note rejected; addendum version displays on cards |
| OWN-UC-018  /  OWN-SCR-014 | Cancel pending direct request or individual contractor invitation | Direct cancellation returns Owner cleanly to /my-projects |
| OWN-UC-019  /  OWN-SCR-015 | Toggle Card vs Comparison Table; inspect unpriced flags & doc counts | Unpriced item (null) triggers explicit warning banner & badge |
| OWN-UC-020  /  OWN-SCR-016 | Preview contractor quote PDFs/docs; type & send clarification query | Every contractor-attached document renders tappable & zoomable |
| OWN-UC-021  /  OWN-SCR-016 | Accept winning quote (→ Agreement) OR confirm Rejection | Rejection requires AlertDialog confirmation first |
| OWN-UC-022  /  OWN-SCR-017 | Step through Scope, preview/download agreement PDF, inspect clauses | Both Preview and Download buttons work in Step 2 |
| OWN-UC-023  /  OWN-SCR-017 | Confirm Agreement digitally; once Contractor confirms, tap Open Active Project Workspace | Workspace button appears only when isBothConfirmed == true |
| OWN-UC-024  /  OWN-SCR-018 | Open workspace; inspect Overview progress (Reported vs Accepted) & jump tabs | Dual progress gauges match task/milestone state |
| OWN-UC-025  /  OWN-SCR-019 | Inspect stage progress bars, open a Milestone (OWN-SCR-020), or open Chat | Photo count accurately sums published verification photos |
| OWN-UC-026  /  OWN-SCR-020 | Inspect task description & zoom site verification photos | Unpublished contractor tasks remain hidden from Owner |
| OWN-UC-027  /  OWN-SCR-020 | Accept completed task OR Flag issue with defect note / chat message | Flagging requires non-empty issueNote; updates UI immediately |
| OWN-UC-028  /  OWN-SCR-020 | Once ALL milestone tasks are accepted, tap Accept Milestone Quality (or Reject w/ reason) | Accept Milestone Quality stays locked while any task is unaccepted |
| OWN-UC-029  /  OWN-SCR-021, 022 | Filter docs (Drawings, Lab Reports, etc.), open doc, zoom preview sheets | Filtering and preview work across all document categories |
| OWN-UC-030  /  OWN-SCR-022 | Tap Acknowledge Revision; type & submit technical sheet comment | Requires Acknowledgment badge clears immediately |
| OWN-UC-031  /  OWN-SCR-023 | Review Approved Contract vs Paid vs Pending; tap Claim (OWN-SCR-024) | Sums match Planned + Variation + Unforeseen amounts |
| OWN-UC-032  /  OWN-SCR-024 | Inspect claim proof docs; Approve submitted claim or Reject w/ mandatory reason | Rejecting without reason is blocked |
| OWN-UC-033  /  OWN-SCR-024 | Enter Transfer Ref #, Paid Amount, Date & attach bank slip; submit | Renders Awaiting Contractor Bank Verification banner |
| OWN-UC-034  /  OWN-SCR-024 | View Contractor bank credit verification & issued receipt reference | Financial progress increments only after bank reconciliation |
| OWN-UC-035  /  OWN-SCR-025–027 | Compare 2–4 curated finishes (Brand, LKR, photo), confirm choice OR reject w/ reason | Curated choice cannot confirm with no option selected |
| OWN-UC-036  /  OWN-SCR-027 | Approve/reject Standard Material Spec; if Advance required, record bank ref & receipt | Standard Spec flow cleanly bypasses option picker |
| OWN-UC-037  /  OWN-SCR-028, 029 | Submit Owner variation request (Title *, Description *) or withdraw open request | Required title & description enforced |
| OWN-UC-038  /  OWN-SCR-029 | Post clarification note; Approve or Reject contractor-assessed variation | Re-approval/double mutation blocked by guard |
| OWN-UC-039  /  OWN-SCR-030 | Send Owner message to Contractor (when Contract Confirmed) | Pre-confirmation composer locked with guidance banner |
| OWN-UC-040  /  OWN-SCR-031 | Inspect closeout checklist & docs; Acknowledge Handover OR Return w/ reason | Certified state also exposes Accept After Rectification after return |
| OWN-UC-041  /  OWN-SCR-031, 007 | Select 1–5 stars, write review, tap Submit Review | Review immediately visible on Contractor Public Profile |
| OWN-UC-042  /  OWN-SCR-032, 033 | Tap notification (targetRoute); Edit Name/Phone/Email/Address (F16) or Photo; Sign Out | Empty Name blocked in Edit Profile; Guest view hides Sign Out & Edit Profile |
| OWN-UC-043  /  OWN-SCR-008, 010 | Tap AI Draft Scope, speak/type project requirements, apply generated draft | Owner retains full edit control before saving draft |
| OWN-UC-044  /  OWN-SCR-008, 011 | Enter square footage / district / LKR budget and inspect AI benchmark | Does not hard-block owner budget input; advisory only |
| OWN-UC-045  /  OWN-SCR-006 | Toggle AI Matchmaker mode above Contractor Directory list | Preserves bookmark & profile navigation behavior |
| OWN-UC-046  /  OWN-SCR-015–017 | Compare bid variance, review risk alerts, tap suggested clarification chip, expand plain-language clauses | Never auto-sends messages or auto-signs contracts |
| OWN-UC-047  /  OWN-SCR-030 | Filter thread read language (Original/EN/தமிழ்/සිංහල); dictate voice note or polish draft to EN before sending | Owner reviews & manually taps Send (Icons.send); respects lock |
| OWN-UC-048  /  OWN-SCR-019, 020 | Open Progress tab pill or expand AI Visual Milestone Card inside Milestone Detail | Strict advisory aid inside Milestone Detail (no standalone Snag screen) |

**Traceability caveat:** The corrected v2.1 UI handover captures prototype behaviour. v2.2 adds server-side acceptance such as authorization, exact-version writes, idempotency, no demo authentication and mandatory audit. Where a prototype acceptance description mentions instant local state, it must become a **server-confirmed** outcome in production.

## 9. Permission and information visibility matrix

| Resource or operation | Owner mobile authority | Must NOT be exposed or inferred |
| --- | --- | --- |
| Public Contractor directory | Guest browse / Owner browse, save, invite from permitted profiles. | Unpublished company verification evidence, internal staff contacts or private quote pricing. |
| Owner project draft and budget | Create/edit own eligible draft; choose whether target budget is disclosed to invited firms. | Another Owner project; PM overwriting original Owner submitted brief. |
| Tender and quotations | Invite private selected firms, see all submitted bids on own tender, compare/select. | Invited Contractor viewing competitor bid; Owner editing Contractor quote or margin. |
| Agreement | Confirm exact agreed version on Owner side; await PM confirmation. | Owner signing PM side or activation before required mutual confirmation. |
| Workforce and attendance | No internal access by default. | Worker personal data, wage costs, internal muster photos. |
| Reports and evidence | See PM-published authorised copies, task photos and progress. | Raw Supervisor draft, PM-returned report, unpublished file URL. |
| Quality | Accept/flag published task, sign off eligible milestone, review corrected evidence. | Standalone snag records not task-linked; automatic AI acceptance. |
| Drawings | Read published authorized revisions; acknowledge or comment per screen. | Draft/superseded private versions, unapproved download. |
| Decisions & variation | Approve/reject eligible Owner-impacting exact version; initiate scoped variation. | PM purchase authority, silent change to contract baseline. |
| Claims/payment | Make eligible claim decision, record externally made payment, see PM-verified receipt. | Internal contractor cost plan, wages, supplier prices, gateway disbursement. |
| Handover | Review, return reason, acknowledge package exact revision; review Contractor. | Regulatory certification automatically conferred by Owner button. |
| Admin and support | Owner may access help/contact support surface. | Admin moderation/verification authority or internal Admin support ticket queue. |

## 10. Business state transitions and rejection cases

| Workflow | Owner trigger / expected state | Required negative test |
| --- | --- | --- |
| Guest → Owner | Valid email credentials or genuine Google OIDC token → authenticated Owner, route replay. | Guest attempts protected project/claim URL; invalid linking; revoked session. |
| Draft → Tender/Direct | Owner dispatch; direct exactly 1, competitive 2–3; invitations become pending. | 0, >1 direct, <2/>3 competitive, wrong firm, unauthorized attachment. |
| Quote → Selection | Submitted immutable quote version → Owner selection pending agreement. | Owner edits price; expired quote policy ambiguity; double selection conflict. |
| Agreement → Active | Owner signs own exact version; PM signs own version; only then Active. | Missing PM confirmation, quote mismatch, forged role, stale revision. |
| Field report → Published | PM accepts/reviews and publishes; Owner sees published projection only. | Owner queries internal Supervisor draft ID or unpublished binary. |
| Task → Owner Accepted | PM-published completed task with evidence; Owner accepts or Flags Issue; rectify and re-check. | Accept without publication, missing photo/eligibility, unassigned project. |
| Milestone → Quality Signed Off | Owner accepts milestone only when all tasks accepted and allowed by contract. | Any open task flag or unaccepted task; duplicate sign-off. |
| Claim → Payment Record | Approved eligible claim → Owner records actual sent payment; PM later verifies bank credit. | Sent incorrectly marks paid; duplicate idempotency key; excess/negative payment. |
| Variation → Applied | Exact-version Owner approved change recorded once against contract. | Stale assessment, repeated approval, selection-only pricing change. |
| Handover → Acknowledged | PM-published package → Owner acknowledges version or returns reason; status history preserved. | Unpublished handover, missing return reason, stale package version. |

## 11. Inputs, validation and error/recovery requirements

| UI area | Required input and validation | Recovery/edge state |
| --- | --- | --- |
| Login / Google | Email/phone + password; Google OIDC; OTP six digits in UI; protect role and verified external identity. | Google cancelled, popup/browser unavailable, wrong linked email, suspended account, expired session; clear safe retry. |
| Project basic | Title, district, nonempty scope; photo/doc types as designed; draft save. | Interrupted input retains eligible draft; untrusted files rejected safely. |
| Budget/timeline | Budget > 0; duration > 0; LKR format, budget-disclosure choice. | Server authoritative amount format; unresolved cents/tax policy flagged rather than guessed. |
| Tender composer | 2–3 eligible companies, explicitly shared docs, confirmation. | 1 or 4 rejected; expired/cancelled invite; simultaneous changes conflict. |
| Direct intake | Exactly 1 selected company; valid fresh or saved draft; attachment review. | Guest rerouted to auth; declined/expired/cancelled direct request visible. |
| Quotation | Read-only immutable submitted BOQ; unpriced distinct from zero-priced line; validity. | Unsupported attachments; stale revision; expired quote disposition OPEN. |
| Milestone issue | Only published task action; non-empty issue note; photo zoom and clarity. | PM correction state, repeat flag, stale task, reinspection required. |
| Document revision | Read authorized published version; acknowledge exact revision; comments nonempty. | Access-revoked download, superseded link, offline error, no draft leakage. |
| Claims/payment | Rejection reason mandatory; external payment reference, positive amount, date; evidence slip policy OPEN. | Partial payment, repeated transfers, conflicting credited amount, failed upload. |
| Variation | Owner title and description mandatory; exact version approval/rejection; actual assessed cost/time visible. | Late revision, unapproved baseline change, duplicate contract adjustment. |
| Handover | Return reason mandatory; only PM-published package, exact version binding. | Outstanding tasks; old revision acknowledgement denied. |
| AI | Consent where required; data least privilege; advisory output; visible error/fallback; human decision. | Provider unavailable, low-quality voice/photo, uncertain result, model fail; no fabricated approvals. |

## 12. Non-functional requirements and testable quality expectations

| NFR ID | Category | Minimum testable requirement / measurement status |
| --- | --- | --- |
| OWN-NFR-01 | Security | Server validates every protected action for identity, Owner-project relationship, capability and exact record version; 401/403/404 handled safely. |
| OWN-NFR-02 | Google auth | OIDC token signature/issuer/audience/expiry and stable subject bound server-side; denied link/duplicate/suspended login tests mandatory. |
| OWN-NFR-03 | Privacy | Owner receives authorised projected fields/files only; no Contractor private cost/worker PII; Admin access separate. |
| OWN-NFR-04 | Audit | Confirmations, quotation selection, approvals, task flags, payment records and handover transitions record actor/version/time and reason where applicable. |
| OWN-NFR-05 | Money | Decimal safe LKR end-to-end. DB/API amount units and rounding are OPEN and must be frozen prior to implementation tests. |
| OWN-NFR-06 | Transactions | Mutating actions are idempotent or detect uncertain/repeated submission; stale record changes return conflict and do not overwrite approved history. |
| OWN-NFR-07 | UX states | Loading, empty, saving, success-after-server, denied, stale/conflict, invalid, offline/network error and retry states for every actionable screen. |
| OWN-NFR-08 | Accessibility | Readable font scaling, tap targets, accessible labels, focus/keyboard behavior, contrast on mobile and tablet as appropriate. |
| OWN-NFR-09 | Localization | English, Tamil and Sinhala menu/text labels and relevant user-generated voice language as designed; dates, LKR and regional terminology consistent. |
| OWN-NFR-10 | Files | Private uploads and published downloads, revision identity and MIME/size checks; CAD preview method, retention and object-store vendor OPEN. |
| OWN-NFR-11 | Notifications | Only authorised actor sees notification; deep-link reauthorises and does not bypass revoked project access. |
| OWN-NFR-12 | AI safety | AI results advisory, labelled, attributable and approved by human before sending/signing; voice/image processing follows consent/privacy policy. |
| OWN-NFR-13 | Reliability | After interrupted network, app queries authoritative state before repeating payment/approval/variation commands; no false completion banners. |
| OWN-NFR-14 | Performance | Paginated media-limited project/quote lists and upload progress; concrete latency/SLO thresholds OPEN (Operations). |
| OWN-NFR-15 | Operations | Server-side audit/log correlation and error telemetry; retention/deletion, backup recovery target and service monitoring OPEN. |

## 13. Owner acceptance test register (minimum)

| Test ID | Minimum end-to-end acceptance condition |
| --- | --- |
| OWN-QA-01 | Guest may browse directory; project/private quote and Owner draft API denied until login. |
| OWN-QA-02 | Google sign-in and Google sign-up complete through real Google; first-time Owner created; returning linked account restored. |
| OWN-QA-03 | Wrong token audience/issuer, cancelled provider flow, unlinked email collision, revoked/suspended account and replay attempts fail safely. |
| OWN-QA-04 | OTP, password recovery, logout and intended-route replay have no wrong-user data leakage. |
| OWN-QA-05 | Create/Edit Draft with photos/docs and positive LKR budget/duration; draft survives session expiry. |
| OWN-QA-06 | Direct quotation exactly 1 Contractor, private selected document sharing; backend rejects other recipient. |
| OWN-QA-07 | Competitive tender sends only to 2–3 selected firms; no bidder sees competitor quote; addendum version history correct. |
| OWN-QA-08 | Quotation BOQ has immutable version, unpriced lines and attachments; Owner cannot edit submitted pricing. |
| OWN-QA-09 | Owner selection not project activation; two separate agreement confirmations are needed. |
| OWN-QA-10 | Owner dashboard reported % and accepted % differ correctly; finance % independent. |
| OWN-QA-11 | No Supervisor private/draft or PM-unpublished task evidence accessible through API or direct file URL. |
| OWN-QA-12 | Published task accept or Flag Issue; correction evidence republished; milestone sign-off fails until all tasks accepted. |
| OWN-QA-13 | AI visual readiness is advisory; no automatic task, milestone or contract approval. |
| OWN-QA-14 | Only published document revision downloadable; acknowledgement references exact document version. |
| OWN-QA-15 | Claim rejection needs reason; external payment sent does not mark verified paid; partial receipt reconciles accurately. |
| OWN-QA-16 | Finish choice approval does not silently double add variation or invoice amount. |
| OWN-QA-17 | Variation changes baseline only after exact-version approval and exactly once. |
| OWN-QA-18 | AI Scope Writer, Budget, Matchmaker, Quote, Agreement, Chat, Visual use real authorised backend processing with fallback. |
| OWN-QA-19 | Chat AI draft preview needs explicit Owner Send, and pre-agreement message lock enforced. |
| OWN-QA-20 | Owner handover acknowledge/return is versioned, requires reason on return, and never claims statutory certification. |
| OWN-QA-21 | No standalone snag screen or generic owner complaint ticket queue is exposed. |
| OWN-QA-22 | Direct old URL, stale role, expired session and deep-linked notification cannot leak protected records. |
| OWN-QA-23 | Owner link acceptance cannot be simulated through Contractor app; no activation while feature gate OPEN. |
| OWN-QA-24 | Screen inventory 33/33 and current use-case traceability 48/48 present with real API/stateless ownership and error tests. |

## 14. Original UR-OWN-001..168 reconciliation policy

The following **historical** 168 requirements are reproduced exactly in Appendix A to preserve document provenance. In v2.2, no old ID is deleted or renumbered. Each receives an effective disposition and current Owner screen family. For retained rows, detailed behaviour is restricted by the Master BRD v2.2 and new requirements above. For replaced rows, the historical wording is retained for audit only and cannot generate a new standalone module.

| Historic phase | Original UR-OWN IDs | Current mapped Owner UI |
| --- | --- | --- |
| 01 — Account Registration & Authentication | 001..002 | OWN-SCR-001..004,033 |
| 02 — Project Creation & Management | 003..006 | OWN-SCR-005,009..012 |
| 03 — Contractor Discovery & Saved Contractors | 007..011 | OWN-SCR-006..008 |
| 04 — Tender Invitations & Invitation Tracking | 012..020 | OWN-SCR-008,012..014 |
| 05 — Tender Quotation Receiving & Review | 021..032 | OWN-SCR-014..016 |
| 06 — Contractor Selection & Project Confirmation | 033..042 | OWN-SCR-016..018 |
| 07 — Project Owner Dashboard & Project Overview | 043..051 | OWN-SCR-005,009,018 |
| 08 — Project Documents & Live Document Viewing | 052..063 | OWN-SCR-021,022 |
| 09 — Construction Progress & Milestone Monitoring | 064..075 | OWN-SCR-018..020,030 |
| 10 — Project Financial Visibility & Payment Tracking | 076..087 | OWN-SCR-023,024,027 |
| 11 — Owner Selections & Approval Management | 088..098 | OWN-SCR-025..027 |
| 12 — Construction Change Requests & Variation Approvals | 099..111 | OWN-SCR-028,029 |
| 13 — Direct Communication With Main Contractor | 112..119 | OWN-SCR-030 |
| 14 — Construction Issues, Complaints & Resolution | 120..130 | OWN-SCR-020,031; no standalone Snag |
| 15 — Construction Quality & Work Acceptance | 131..138 | OWN-SCR-020,031 |
| 16 — Project Completion & Digital Handover | 139..151 | OWN-SCR-031 |
| 17 — Notifications & Activity History | 152..159 | OWN-SCR-032 |
| 18 — Profile, Account & Application Settings | 160..168 | OWN-SCR-033,004 |

## 15. Open decisions, dependent documents and sign-off gates

| Decision ID | Policy/engineering item | Safe current handling and approval |
| --- | --- | --- |
| OWN-OPEN-01 | Google external identity table, account-linking/recovery UX, auth endpoints and session limits. | Owner Google auth MUST; API/DB/security contracts to be revised and tested. |
| OWN-OPEN-02 | Canonical money units, tax and rounding, finish incremental delta/allowance, partial reconciliation. | No floating-point or unexplained conversion; define one shared API/DB policy before schema freeze. |
| OWN-OPEN-03 | Contractor private-project Owner inbound link accept/decline and strong identity binding. | Feature-gated; new mapped Owner view/route and security tests needed. |
| OWN-OPEN-04 | Tender expiry/cancel, quote validity/revisions, agreement signature evidence legal policy. | Exact-version semantics retained; timing and legal thresholds require sign-off. |
| OWN-OPEN-05 | AI provider, embedding/voice model, consent, upload limits, retention and result explainability. | Integrate mandatory UI AI backend controls without autonomous approval. |
| OWN-OPEN-06 | Owner upload CAD viewer, binary streaming/download, GPS permissions, media retention. | Require private objects and secure preview; vendor-specific implementation pending. |
| OWN-OPEN-07 | Support contact channel/complaint closure wording. | Owner help contact allowed; no new Admin support ticket queue. |
| OWN-OPEN-08 | Handover evidence/acknowledgment, remaining contractual obligations and completion certificate copy. | Owner receipt is acknowledged, not statutory engineering certificate. |
| OWN-OPEN-09 | Finance bank slip mandatory vs optional and disputed payment receipt handling. | Preserve evidence fields and record-only statements; final evidence policy sign-off. |
| OWN-OPEN-10 | Monitoring/SLO, backup recovery, regional hosting and retention/delete/export timelines. | Operational numeric parameters not invented in URS. |

**Required follow-on edits:** Master Workflow/Decision Log must record mandatory Google branches; DB v3.1 must define verified external identity mapping and final money precision; API v2.3 must gain safe Google OIDC/session/link endpoints and complete owner DTO contracts; Flutter architecture later aligns with this URS and final 33-screen handover. These are separate document revisions, not already completed implementations.

## Appendix A — Preserved 168 source requirements with v2.2 dispositions

**Source-preserving appendix.** Column 2 contains the original text of each UR-OWN ID from `02_Project_Owner_URS_User_Journeys_Mobile_UX_v2.1.docx` (including its preserved v1.0 source appendix). Column 3 is the **current v2.2 interpretation**. “Retained” never overrides a specific corrected BRD v2.2 rule. This is a historical requirement register, not a new standalone feature count.

| Original ID | Original v2.1 wording (verbatim) | Effective v2.2 disposition / Owner UI |
| --- | --- | --- |
| UR-OWN-001 | The Project Owner must register an account to access BuildZync. | Retained + enhanced: mandatory Google sign-up/login (OWN-AUTH-02).  [OWN-SCR-004] |
| UR-OWN-002 | The Project Owner must log in to create, save, edit or manage a project. | Retained: protected Owner actions require authenticated Owner; Google is supported.  [OWN-SCR-004] |
| UR-OWN-003 | The Project Owner must be able to create a new construction project using a two-step project creation process: Step 1: Basic Details; Step 2: Financial Details. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009..012] |
| UR-OWN-004 | The Project Owner must be able to save a project as a Draft and continue completing it later. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009..012] |
| UR-OWN-005 | The Project Owner must be able to view all their created projects, including draft projects. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009..012] |
| UR-OWN-006 | The Project Owner must be able to edit their existing project details. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009..012] |
| UR-OWN-007 | The Project Owner must be able to browse and view contractor profiles. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-006..008] |
| UR-OWN-008 | The Project Owner must be able to view contractor information, experience, services, portfolio, reviews and ratings. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-006..008] |
| UR-OWN-009 | The Project Owner must be able to save contractor profiles to a Saved Contractors list. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-006..008] |
| UR-OWN-010 | The Project Owner must be able to remove contractors from the Saved Contractors list. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-006..008] |
| UR-OWN-011 | The Project Owner must be able to view and manage their saved contractor profiles. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-006..008] |
| UR-OWN-012 | The Project Owner must be able to select a saved project and invite contractors to participate in its tender. | Retained with direct/competitive split and project ownership.  [OWN-SCR-008,012..014] |
| UR-OWN-013 | The Project Owner must be able to select one or multiple contractors for a tender invitation. | Revised: exactly 1 direct recipient OR 2–3 competitive firms; do not use unconstrained “multiple”.  [OWN-SCR-008,013] |
| UR-OWN-014 | The system must send a tender invitation notification to each selected contractor. | Retained: server-scoped private dispatch; only chosen recipients.  [OWN-SCR-008,013,014] |
| UR-OWN-015 | The invited contractor must be able to accept or decline the tender invitation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-016 | The system must update the invitation status according to the contractor's response. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-017 | The Project Owner must be able to view the invitation status of each contractor. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-018 | The system must display the following invitation statuses: Sent; Pending Response; Accepted; Declined; Expired; Cancelled. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-019 | The Project Owner must be able to view the date and time of each invitation and its response. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-020 | The system must notify the Project Owner when a contractor accepts or declines a tender invitation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-008,012..014] |
| UR-OWN-021 | The Project Owner must be able to view contractors who have accepted the tender invitation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-022 | The Project Owner must be able to track whether each accepted contractor has submitted their tender quotation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-023 | The system must notify the Project Owner when a contractor submits a tender quotation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-024 | The Project Owner must be able to view all submitted tender quotations for the selected project. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-025 | The Project Owner must be able to view each contractor's proposed total price in LKR. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-026 | The Project Owner must be able to view each contractor's proposed project start date, estimated duration and estimated completion date. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-027 | The Project Owner must be able to view the proposed material specifications, quality commitments, labour scope and work inclusions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-028 | The Project Owner must be able to view payment schedules, terms and conditions, exclusions and quotation validity. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-029 | The Project Owner must be able to download and preview tender quotation attachments. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-030 | The Project Owner must be able to compare multiple contractor quotations by price, duration, specifications, inclusions and exclusions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-031 | The Project Owner must be able to request clarification from a contractor regarding a submitted quotation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-032 | The Project Owner must be able to view updated quotation versions and previous submitted versions without modifying contractor-provided information. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-014..016] |
| UR-OWN-033 | The Project Owner must be able to select a preferred contractor from the received tender quotations. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-034 | The Project Owner must be able to review the selected contractor's complete quotation before confirmation. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-035 | The Project Owner must be able to view the final agreed scope, price, proposed timeline, materials and payment terms. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-036 | The Project Owner must be able to confirm contractor selection through an explicit confirmation action. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-037 | The system must record the confirmation date, time, selected contractor and exact quotation version. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-038 | The system must notify the selected contractor about the Project Owner's decision. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-039 | The Project Owner must be able to view the contractor's agreement confirmation status. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-040 | The Project Owner must be able to access the confirmed project agreement and associated documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-041 | The system must create or activate the connected project workspace after the required confirmations. | Retained with gate: ACTIVE only after valid Owner and PM confirmations.  [OWN-SCR-017,018] |
| UR-OWN-042 | The system must preserve the original confirmed agreement and prevent unauthorised changes to its contents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-016..018] |
| UR-OWN-043 | The Project Owner must be able to view all their projects from a central mobile dashboard. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-044 | The Project Owner must be able to distinguish Draft, Tendering, Active, On Hold, Completed and Handed Over projects. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-045 | The Project Owner must be able to open a project-specific dashboard. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-046 | The Project Owner must be able to view project name, location, contractor, approved scope and current status. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-047 | The Project Owner must be able to view the agreed project start date and estimated completion date. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-048 | The Project Owner must be able to view reported project progress and formally accepted milestones separately. | Retained: Contractor reported % and Owner accepted % are distinct.  [OWN-SCR-018,019] |
| UR-OWN-049 | The Project Owner must be able to view upcoming project milestones. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-050 | The Project Owner must be able to view pending approvals, unresolved issues and important project notifications. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-005,009,018] |
| UR-OWN-051 | The Project Owner must be able to navigate from the project dashboard to documents, progress, finance, approvals, messages and issues. | Revised navigation: progress/finance/actions/messages; no standalone Issues tab.  [OWN-SCR-018,025] |
| UR-OWN-052 | The Project Owner must be able to access a document library for each confirmed project. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-053 | The Project Owner must be able to view architectural drawings published by the Main Contractor / Project Manager. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-054 | The Project Owner must be able to view published structural drawings and related authorised documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-055 | The Project Owner must be able to view published Quantity Surveyor (QS) documents, including permitted BOQs and cost summaries. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-056 | The Project Owner must be able to view authorised project agreements, specifications, selected materials and approval documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-057 | The Project Owner must be able to preview supported PDF documents and images directly in the mobile application. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-058 | The Project Owner must be able to download documents when the Main Contractor has permitted downloading. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-059 | The Project Owner must be able to identify the latest published document version, revision number and publication date. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-060 | The system must show newly published authorised documents and revisions without requiring the Project Owner to upload or manually replace documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-061 | The system must notify the Project Owner when a new document or revision is published. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-062 | The Project Owner must be able to ask questions or provide comments about a published document. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-021,022] |
| UR-OWN-063 | The system must prevent the Project Owner from accessing unpublished drafts, internal contractor cost sheets and unauthorised documents. | Retained with publication rule and server-side file grants.  [OWN-SCR-021,022] |
| UR-OWN-064 | The Project Owner must be able to view the overall reported construction progress. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-065 | The Project Owner must be able to view project progress by construction phase. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-066 | The Project Owner must be able to view the status of agreed construction milestones. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-067 | The Project Owner must be able to view planned milestone dates and reported actual completion dates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-068 | The Project Owner must be able to view authorised site progress photographs uploaded through the contractor management system. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-069 | The Project Owner must be able to view progress updates with descriptions, dates and associated construction activities. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-070 | The Project Owner must be able to distinguish work reported as completed from work inspected and accepted. | Retained: reported, published, task accepted and milestone quality sign-off distinct.  [OWN-SCR-018..020] |
| UR-OWN-071 | The Project Owner must be able to view important construction delays reported by the Main Contractor. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-072 | The Project Owner must be able to view the reported reasons for delays and their assessed schedule impacts. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-073 | The system must notify the Project Owner when a major milestone is reported as completed. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-074 | The Project Owner must be able to request clarification about reported progress. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-075 | The Project Owner must be able to view a chronological history of authorised project progress updates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-018..020,030] |
| UR-OWN-076 | The Project Owner must be able to view the original agreed project contract amount in LKR. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-077 | The Project Owner must be able to view approved financial changes to the original contract. | Retained: authorised incremental changes posted exactly once.  [OWN-SCR-023,029] |
| UR-OWN-078 | The Project Owner must be able to view the current approved project contract value. | Retained; amount calculation rule subject to OWN-OPEN-02.  [OWN-SCR-023] |
| UR-OWN-079 | The Project Owner must be able to view the agreed payment schedule and payment milestones. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-080 | The Project Owner must be able to view contractor-submitted milestone payment requests or progress claims. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-081 | The Project Owner must be able to view supporting progress and acceptance evidence associated with a payment request. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-082 | The Project Owner must be able to approve, reject or request clarification on payment claims where the agreement gives the owner that authority. | Retained within approved Owner claim authority; claim decision distinct from payment.  [OWN-SCR-024] |
| UR-OWN-083 | The Project Owner must be able to view recorded payments, dates, amounts, methods and references relating to their project. | Retained: record-only external transaction, never money transfer.  [OWN-SCR-024] |
| UR-OWN-084 | The Project Owner must be able to record an externally completed payment and provide its transaction reference or supporting evidence. | Retained: Owner payment-sent event; PM later verifies bank credit.  [OWN-SCR-024] |
| UR-OWN-085 | The Project Owner must be able to view outstanding amounts and upcoming agreed payment due dates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-086 | The system must notify the Project Owner about new payment requests and relevant due dates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-023,024,027] |
| UR-OWN-087 | The system must distinguish payment requested, approved, recorded as sent, acknowledged as received and disputed. | Retained with separate sent/received/verified/reconciled states and partial payments.  [OWN-SCR-023,024] |
| UR-OWN-088 | The Project Owner must be able to view all pending owner approval requests in one Approval Centre. | Retained as Actions Hub + finish and variation decision views.  [OWN-SCR-025..029] |
| UR-OWN-089 | The Project Owner must be able to view contractor-proposed material, colour, finish and fixture selections requiring a client decision. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-090 | The Project Owner must be able to view available selection options, specifications, photos, price differences and relevant timing impacts. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-091 | The Project Owner must be able to approve a proposed selection. | Retained: selection cost uplift requires separate authorised finance policy.  [OWN-SCR-027] |
| UR-OWN-092 | The Project Owner must be able to reject a proposed selection with a reason. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-093 | The Project Owner must be able to request additional information or clarification before making a decision. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-094 | The system must send the approval decision to the Main Contractor / Project Manager. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-095 | The system must record the exact item, revision, decision, actor and timestamp. | Retained: decision binds exact option/version, actor and timestamp.  [OWN-SCR-027] |
| UR-OWN-096 | The system must notify the Project Owner about pending or overdue decisions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-097 | The Project Owner must be able to view the history of approved, rejected and pending decisions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-098 | The system must prevent an outdated approval request from being approved after its underlying version changes. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-025..027] |
| UR-OWN-099 | The Project Owner must be able to request a change to the agreed construction scope. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-100 | The Project Owner must be able to describe the requested change and attach relevant photographs, references or documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-101 | The system must send the change request to the Main Contractor / Project Manager for assessment. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-102 | The Project Owner must be able to track the status of submitted change requests. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-103 | The Project Owner must be able to view contractor-proposed changes requiring their approval. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-104 | The Project Owner must be able to compare the original work specification with the proposed revision. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-105 | The Project Owner must be able to view the assessed additional cost or savings resulting from the proposed change. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-106 | The Project Owner must be able to view the contractor-assessed effect on project duration or completion date. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-107 | The Project Owner must be able to approve, reject or request clarification of a change proposal. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-108 | The system must notify the Main Contractor when the Project Owner makes a change decision. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-109 | The system must preserve the original agreed scope and the complete history of approved variations. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-110 | The Project Owner must be able to view changes that are awaiting approval, approved, rejected, being implemented or completed. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-028,029] |
| UR-OWN-111 | The system must prevent an unapproved change request from being represented as an authorised construction instruction. | Retained: only exact approved variation can become instruction/baseline delta.  [OWN-SCR-029] |
| UR-OWN-112 | The Project Owner must be able to communicate directly with the assigned Main Contractor / Project Manager through the mobile application. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-113 | The Project Owner must be able to send and receive project-specific text messages. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-114 | The Project Owner must be able to share relevant photographs and documents through permitted project conversations. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-115 | The Project Owner must be able to view conversation history and message timestamps. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-116 | The system must notify the Project Owner about new contractor messages. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-117 | The Project Owner must be able to raise questions about project progress, specifications, documents and agreed work. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-118 | The Project Owner must be able to view responses to project-linked clarification requests. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-030] |
| UR-OWN-119 | The system must preserve formal approval records separately from ordinary messages. | Retained: ordinary chat ≠ formal approval or contract change.  [OWN-SCR-030] |
| UR-OWN-120 | The Project Owner must be able to report a construction-related issue or complaint. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-121 | The Project Owner must be able to select an issue category, including workmanship, delay, material quality, damage, communication or payment-related concerns. | SUPERSEDED LITERAL: no standalone issue category picker; only task Flag Issue with required note.  [OWN-SCR-020] |
| UR-OWN-122 | The Project Owner must be able to add an issue title, description, location and supporting photographs. | SUPERSEDED LITERAL: no standalone issue title/location creation form; attach note/evidence to published task.  [OWN-SCR-020] |
| UR-OWN-123 | The system must send the reported issue to the relevant Main Contractor / Project Manager. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-124 | The Project Owner must be able to track an issue through Submitted, Under Review, Action Required, Resolution Submitted, Reopened and Closed statuses. | SUPERSEDED LITERAL: old generic issue state dictionary not authoritative; use task flag/rectification/reinspection states.  [OWN-SCR-020] |
| UR-OWN-125 | The Project Owner must be able to view the contractor's responses and proposed corrective actions. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-126 | The Project Owner must be able to view issue-related progress updates and completion evidence. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-127 | The Project Owner must be able to accept a proposed resolution or request further correction where owner verification is required. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-128 | The Project Owner must be able to reopen an issue if the proposed resolution is incomplete or unsatisfactory. | Reinterpreted: Owner may flag an issue again when correction remains inadequate, tied to task revision.  [OWN-SCR-020] |
| UR-OWN-129 | The system must notify the Project Owner when the issue status or responsible action changes. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-130 | The Project Owner must be able to view the complete issue history, comments, evidence and closure status. | SUPERSEDED AS STANDALONE: task-linked Flag Issue, PM rectification, Owner reinspection; handover return where applicable.  [OWN-SCR-020,031] |
| UR-OWN-131 | The Project Owner must be able to view permitted construction inspection results and quality reports. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-132 | The Project Owner must be able to view quality-related evidence, including site photographs and inspection checklists. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-133 | The Project Owner must be able to view defects identified during project execution. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-134 | The Project Owner must be able to view the status of corrective work and reinspection results. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-135 | The Project Owner must be able to review completed milestones requiring owner acceptance. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-136 | The Project Owner must be able to accept or reject submitted milestone work where the contract assigns acceptance authority to the owner. | Retained: milestone acceptance only after all task-level acceptance prerequisites.  [OWN-SCR-020] |
| UR-OWN-137 | The system must distinguish contractor-reported completion, technical inspection results and formal owner acceptance. | Retained: Contractor reported, AI inspection advisory and formal Owner acceptance separate.  [OWN-SCR-019,020] |
| UR-OWN-138 | The system must preserve acceptance, rejection and reinspection histories. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-020,031] |
| UR-OWN-139 | The Project Owner must be notified when the Main Contractor submits the project for final handover. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-140 | The Project Owner must be able to review the final project completion summary. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-141 | The Project Owner must be able to view the final agreed project scope and completed milestones. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-142 | The Project Owner must be able to view unresolved defects and outstanding contractual obligations. | Retained for handover package/outstanding task-linked corrections; no standalone snag list.  [OWN-SCR-031] |
| UR-OWN-143 | The Project Owner must be able to access final architectural and structural drawings made available for handover. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-144 | The Project Owner must be able to access authorised final BOQ-related documents, agreed variations and financial reconciliation records. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-145 | The Project Owner must be able to view relevant inspection records, certificates and approved completion documents. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-146 | The Project Owner must be able to access product warranties, manuals and maintenance instructions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-147 | The Project Owner must be able to review the proposed handover package and request missing information or correction. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-148 | The Project Owner must be able to acknowledge project handover while identifying any agreed outstanding obligations. | Retained: “acknowledge handover”; does not certify structural/statutory completion.  [OWN-SCR-031] |
| UR-OWN-149 | The system must record the handover acknowledgement date, user and accepted document version. | Retained: exact acknowledged handover version + actor/time.  [OWN-SCR-031] |
| UR-OWN-150 | The Project Owner must be able to download or retrieve their authorised digital handover records after project completion. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-151 | The Project Owner must be able to view the completed project in their project history. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-031] |
| UR-OWN-152 | The Project Owner must be able to access a central notification centre. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-153 | The system must notify the Project Owner about relevant tender invitation responses, quotation submissions and contractor selection updates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-154 | The system must notify the Project Owner about important construction progress and milestone updates. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-155 | The system must notify the Project Owner about newly published project documents and drawing revisions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-156 | The system must notify the Project Owner about pending client approvals and change requests. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-157 | The system must notify the Project Owner about relevant payment requests, issue updates and handover submissions. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-158 | The Project Owner must be able to distinguish read and unread notifications and open the related project record. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-159 | The Project Owner must be able to view a chronological activity history of important authorised project events. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-032] |
| UR-OWN-160 | The Project Owner must be able to view and update their personal profile. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-161 | The Project Owner must be able to update their permitted contact information. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-162 | The Project Owner must be able to change their password and recover account access securely. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-163 | The Project Owner must be able to manage basic notification preferences. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-164 | The Project Owner must be able to view the application's privacy policy and terms of service. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-165 | The Project Owner must be able to contact platform support or submit an application-related support request. | Revised: existing Help/Customer Support contact surface only; no internal support-ticket queue.  [OWN-SCR-033] |
| UR-OWN-166 | The Project Owner must be able to securely log out of their account. | Retained, subject to current BRD v2.2 business rules and Owner handover.  [OWN-SCR-033,004] |
| UR-OWN-167 | The system must prevent unauthorised users from viewing private project data, documents and messages. | Retained: authorization always backend-validated, project-scoped and publication-aware.  [All protected Owner screens] |
| UR-OWN-168 | The system must preserve saved project drafts and confirmed actions when the application session expires, while requiring secure reauthentication. | Retained: session failure does not lose confirmed actions; reauthentication and authoritative state refresh.  [OWN-SCR-004,009] |

## Appendix B — Source and verification register

| Ref | Document / version | What was used |
| --- | --- | --- |
| SRC-01 | BuildZync Master BRD Product Scope v2.2 Final Corrected | Authority for required Google, current product boundary, 14 AI features, tender and issue corrections, OPEN decisions. |
| SRC-02 | 02_Project_Owner_URS_User_Journeys_Mobile_UX_v2.1.docx | Original 18 phases, 168 exact requirement wordings, responsibilities and journey intent. |
| SRC-03 | BuildZync Owner App UI/UX Architecture Handover CORRECTED v2.1 | Exact 33 final Owner screen names/routes, 48 use cases, controls, form and workflow evidence. |
| SRC-04 | 06_Master_End_to_End_Journeys_Workflows_Statuses_v2.1.docx | Cross-role submission/review/publication, agreements, claims, receipt and handover safeguards. |
| SRC-05 | 07_IA_Permissions_Conceptual_Data_Traceability_v2.1.docx | Role boundaries, data ownership and privacy model. |
| SRC-06 | BuildZync Cross-Application Contracts & Open Decisions v2.1 | Private project Owner-link, Engineer role, GRN/finance/privacy/quality exception handling. |
| SRC-07 | BuildZync Shared API Contract v2.3; Database/ER v3.1 AI-Ready | Reference technical dependencies only; later revisions needed for mandatory Google external identity and money model. |

## Appendix C — Product / engineering sign-off register

| Role / decision owner | Required sign-off |
| --- | --- |
| Product Owner | Confirm v2.2 scope, current 33-screen UI, 48 use cases, mandatory Google, direct 1 / competitive 2–3, no standalone snag. |
| UX Owner | Approve new or updated Owner flow for Google account linking/recovery and private Owner-link if that Contractor feature is enabled. |
| Security / Identity | Approve OIDC, account link/recovery, staff boundaries, roles, session and secure file controls. |
| Finance / Legal | Approve monetary precision, upgrades/allowances, claims, legal evidence and handover wording. |
| Engineering / QA | Approve downstream API/DB mapping and verify each Owner UI action, 48 use cases and 168 traceable original requirements. |

**Final classification:** Owner URS v2.2 is a corrected development requirements baseline; no production implementation, OAuth provider registration, API/DB migration, AI model validation or real-world testing is represented as complete. OPEN decisions must be resolved before their dependent production operations execute.
