# BuildZync — Main Contractor / Project Manager User Requirements Specification & Web User Journeys

**Document ID:** BZ-URS-CON-WEB-2026-V2.2-FINAL-CORRECTED  
**Version:** 2.2 — Final Corrected Requirements Baseline  
**Date:** 17 November 2026  
**Application:** Contractor Angular Web, including restricted Site Supervisor workspace  
**Status:** Final corrected **requirements** document for development planning. OPEN/FEATURE-GATED dependencies require explicit approval before affected production routes/actions are enabled. No deployed backend, security certification or live integration tests are claimed.  
**Primary authority:** Master BRD & Product Scope v2.2 Final Corrected (17 Nov 2026).  
**Design authority:** Corrected Contractor UI/UX Architecture Handover v2.1 (31 screens, 58 use cases).  
**Historical continuity:** Contractor URS v2.1, including **192 original numbered `UR-MC` requirement entries** from `UR-MC-001..203` with 11 historic gaps, preserved in Appendix A.  

> **Confirmed product decision — 17 November 2026:** Every active function in the current corrected Contractor web UI is required development scope, backed by real API/data/security/AI integration rather than demo logic. **Real Google Sign-in and Google Sign-up for Contractor web are mandatory**, not optional. Existing removed legacy features stay removed. Conditional functions are specified and traced, but their unsafe production activation remains gated until identified cross-app and permission decisions are approved.

---

## 1. Purpose, authority and document conventions

This URS specifies the Main Contractor / Project Manager's operational goals, restricted Site Supervisor interactions, business and permission boundaries, current UI actions and acceptance criteria from tender to handover. It does not prescribe code, implement database migrations, replace the separate Site Supervisor URS, or assert that prototype simulations are production-ready.

### 1.1 Governing references and precedence

| Precedence | Reference | Application |
| --- | --- | --- |
| 1 | Explicit product-owner decisions (17 Nov 2026); Master BRD v2.2 Final Corrected | Mandatory current UI implementation and mandatory Owner/Contractor Google OIDC; scope and privacy authority. |
| 2 | Contractor UI/UX Handover CORRECTED v2.1 + cross-application reconciliation | Final CON-SCR-001..031 / CON-UC-001..058, behavior and exceptional gated UI. |
| 3 | Contractor URS v2.1 + Supervisor URS v2.1 + Master E2E v2.1 + IA/permissions v2.1 | Preserve historic terminology and enforce nonconflicting workflow invariants. |
| 4 | Owner URS v2.2 Final Corrected; Admin UI/UX Handover CORRECTED v2.1 | Owner/PM dual confirmation, publication and decision gates, Admin verification. |
| 5 | API Contract v2.3 / Database & ER v3.1 AI-Ready | Current technical references; Google identity, monetary precision, Engineer/private link and some AI contracts require revisions. |
| 6 | Older four-portal architecture/legacy supplier specification; current Angular prototype | Reference only; prototype mock state is not proof of backend functionality. |

### 1.2 Requirement status definitions

| Term | Normative meaning |
| --- | --- |
| MUST | Current approved UI capability and full working backend/data/security behavior are delivery requirements. |
| OPEN | Exact policy, legal, privacy, finance or security detail awaits stakeholder sign-off; do not invent a settled value. |
| FEATURE-GATED | Function/route remains in design inventory but cannot perform protected actions until missing secure workflow and permissions are approved. |
| REINTERPRETED | Historical requirement intent is preserved under newer roles/workflows; literal old wording is not implemented. |
| SUPERSEDED LITERAL | Old wording/actor/portal is retained as source evidence but must not be deployed as written. |
| IMPLEMENTED IN DESIGN | Angular screen/mock interaction observed; not evidence of persisted records or working real integration. |

### 1.3 Change register — v2.1 to v2.2

| Change | Final corrected treatment |
| --- | --- |
| CON-CH-01 | Google login and firm registration via genuine Google OIDC are mandatory on CON-SCR-002/003, with safe account-linking, email/identity collision handling, and real backend sessions. |
| CON-CH-02 | Replace illustrative screen-group map with 31 final CON-SCR IDs and 58 source CON-UC IDs; preserve UX routes and subviews without fabricating new screens. |
| CON-CH-03 | Direct Owner request = exactly one Contractor; competitive private tender = 2–3 eligible firms; a PM sees only own submitted quotation. |
| CON-CH-04 | Company/private-project Owner-link UI remains documented, but cannot impersonate Owner acceptance or activate an unlinked project; secure Owner flow is OPEN and gated. |
| CON-CH-05 | Site Engineer appears in final web UI, but onboarding and precise role capabilities are OPEN; Supervisor-only goods receipt and attendance write authority is not inherited. |
| CON-CH-06 | Supplier marketplace/login/quote acknowledgement and five internal-role requirements are superseded; external supplier data is PM-managed and site receipts Supervisor-attested. |
| CON-CH-07 | Task photo submission != PM publish != Owner task acceptance != milestone sign-off; task-linked rectification replaces independent Snag List. |
| CON-CH-08 | Financial CTAs record externally completed payment events only; Owner payment-sent proof != PM bank verification; claims/advances/partial receipts reconcile independently. |
| CON-CH-09 | Company AI Vault, personalised BOQ drafting, trilingual voice log, chat translate/formalise, photo readiness AI require real provider integrations; 3 additional AI features require UI/permission review. |
| CON-CH-10 | 192 original UR-MC entries preserved with dispositions; not all historical words are current requirements; mark downstream API v2.3 and DB v3.1 contract changes explicitly. |

## 2. Product and role boundaries

**One Contractor Angular app** contains a Main Contractor / PM shell and a restricted Site Supervisor shell. The Site Supervisor is invited into the same app; there is no separate Supervisor application. Three user-facing clients (Owner Flutter, Contractor Angular, Admin Angular) use a shared ASP.NET Core backend; separate source repositories and deployments are an engineering choice, not a new actor.

**Active users:** Main Contractor / Project Manager, Project Owner (mobile only), Site Supervisor (restricted web), Platform Admin (independent web). The final Contractor prototype also contains some `SiteEngineer` routes/UI, but no complete approved Engineer invite/assignment/authorization journey; those actions are FEATURE-GATED. Workers and external suppliers are **records/counterparties**, not BuildZync login identities. No supplier portal, trade-subcontractor app, consultant portal or worker account is created by this document.

### 2.1 Main Contractor / PM accountability

- Registers and manages organisation, public contractor portfolio, verified compliance evidence and own profile; Admin alone determines independent company-verification outcome.
- Receives private Owner invitations, accepts/declines, acknowledges addenda, authors versioned BOQ quotations, confirms exact agreement version and accesses awarded projects only when valid.
- Creates the project WBS, milestones and task assignments; manages Site Supervisor invitations and active assigned-project access.
- Reviews Supervisor attendance/evidence/material requests; publishes selected authorised task evidence, reports and document revisions to Owner.
- Controls PM-only supplier records/purchase orders, procurement choices, internal cost/wages, claims, external payment-event bookkeeping, variations, company AI Vault and official handover packages.
- Maintains separate Owner communication and internal site chat. Project state changes, bank verification, legal confirmation and quality decisions always require authorised server-side records.

### 2.2 Restricted Site Supervisor accountability

- Activates an attributable one-time staff invitation and accesses only explicitly assigned sites.
- Reviews assigned tasks/current authorised drawings, acknowledges instructions, logs daily task progress and blockers, adds completion evidence, worker attendance, muster photo, daily reports and material needs.
- **Alone among current field staff attests actual gate deliveries / GRNs** with received/accepted/rejected/damaged quantities and photos; PM may review exceptions, not forge the original attestation.
- Sees price-redacted PO delivery details, no supplier unit prices, firm margin, private wages, unrestricted finance, formal Owner decisions or cross-project records.
- Drafts voice-to-daily-log content and internal chat with human review; PM remains publication authority for Owner-visible evidence.

### 2.3 Data visibility and authority

| Operation / Data | Contractor PM | Assigned Supervisor | Owner Flutter | Platform Admin |
| --- | --- | --- | --- | --- |
| Company onboarding / Google login | Own account; real Google sign-in and sign-up | Invite-only already authorised account; never self-enrol via Google | Owner independent identity | Independent Admin auth/MFA |
| Owner tender / Contractor quote | Own org: receive, write, submit, revision | None | Own project: request and compare eligible bids | Metadata only |
| Agreement / activation | Confirm own exact agreement version | No | Confirm own version | No execution approval |
| Milestone/task planning | Author and assign | View assigned; submit progress/evidence | Published/authorised view only | No |
| Workforce and morning muster | Review per permitted privacy policy | Record assigned project | No wages/private worker data | No |
| Supplier selection, PO, pricing | PM only | No; redacted delivery details | Authorised selections only | No |
| Physical goods receipt / GRN | Review exception; not attest as Supervisor | Record actual arrival, condition, photos | Only separately approved publication | No |
| Site report/document publication | Review / return / publish | Submit / read assigned | Read published snapshot only | No private access |
| Contractor finance / Company AI Vault | Own organisation only | No | No internal cost/margin | No by default |
| Owner decision / variation | Assess / request; no Owner impersonation | Report impacts | Owner approves eligible exact revision | No |
| Handover | Prepare and publish exact package version | Support evidence | Review, acknowledge or return | Metadata only |

## 3. Contractor registration, Google OIDC and staff authentication — MUST

`CON-SCR-002` and `CON-SCR-003` already display Google login/sign-up entry points. The delivered Contractor web must authenticate using **genuine Google OpenID Connect**, not a fixed list of test Google accounts, hardcoded passwords, local-storage session impersonation, one-click demo access or test OTP `123456`. Email/password, registration OTP, recovery and forced password change also require real backend integrations.

| Requirement ID | Normative behavior and measurable outcome | UI/Actor |
| --- | --- | --- |
| CON-AUTH-01 | Enable real Continue with Google on sign-in, with consent cancellation, revoked consent, blocked pop-up and network failure handling. Verify provider identity server-side and issue separate BuildZync session. | CON-SCR-002 / PM |
| CON-AUTH-02 | Enable real Google Sign-up for firm registration. First-time Google user completes required Contractor org details, email identity and business verification; Google success is not Admin verification. | CON-SCR-003 / PM |
| CON-AUTH-03 | Provider subject ID is stable linkage; user emails alone must not auto-link accounts or elevate organisations/roles; explicit safe linking and duplicate conflict recovery are required. | CON-SCR-002..003 / Backend |
| CON-AUTH-04 | Support password sign-in, email registration verification, resend cooldown and secure OTP expiry/retry limits, password recovery and session revocation via backend. | CON-SCR-002..005 |
| CON-AUTH-05 | Invited Site Supervisor can activate only valid one-time invitation, set password and receive project-scoped authorisation; expired/revoked/wrong-recipient links deny access. | CON-SCR-006..007 / Supervisor |
| CON-AUTH-06 | If shared login renders Google to field staff, sign-in can only resolve an existing deliberately linked staff identity; never create Supervisor or Engineer role from Google claim alone. | CON-SCR-002 / Supervisor |
| CON-AUTH-07 | Suspension, company-verification denial, revoked staff membership and project denial are separate server-controlled states. New login cannot bypass restricted routes. | CON-SCR-008 |
| CON-AUTH-08 | Complete logout, token expiry, concurrent refresh and account-switch handling must purge private cached data and stop replay under a different session. | CON-SCR-016 / All |

**Required authentication user journey:** Contractor chooses email/password or Google → actual identity provider/backend validation → existing linked user or secure first-time firm onboarding → company business verification reviewed by Admin → permitted Contractor dashboard. A staff member instead follows invite identity activation and explicit project assignments. Google login and Admin business approval are different events; neither can silently sign a project agreement.

**External dependency:** API v2.3 and DB v3.1 are **not yet frozen for Google identity account mapping**. OIDC code exchange, token verification, external-subject uniqueness, linking and session APIs must be reconciled in their successor versions. The URS declares product behavior, not an invented endpoint/table already present.

## 4. Complete Contractor end-to-end journeys — 15 final UI workflows

The existing corrected UI has 15 named flows `WF-01..WF-15`. The table retains their source descriptions and records v2.2 guardrails. Flow sequences are **requirements**, not a statement that the mock frontend has actually transferred data to a backend.

### WF-01: Registration & Business Verification

**Start:** CON-SCR-003 (/auth?mode=register). **Actors / ordered steps:** 1. ContractorPM fills firm registration (CON-SCR-003); 2. ContractorPM enters 6-digit OTP (CON-SCR-004); 3. ContractorPM completes public profile & uploads BRN/CIDA PDFs (CON-SCR-010); 4. Platform Admin reviews & approves (Admin Portal)

**Data recorded:** regName, regEmail, regLegalName, otpDigits, tradingName, headOfficeAddress, documents[], appealStatement. **Status transitions:** Unverified → UnderVerificationReview → Verified (or Rejected / Suspended → AppealSubmitted).

**Preconditions:** Valid unique email, matching 6-digit OTP, at least 1 compliance document uploaded. **Alternative / rejection handling:** Rejection/Suspension Path: Admin sets Rejected or Suspended with suspensionReason; contractorShellGuard redirects PM to /restricted/suspended (CON-SCR-008); PM navigates to CON-SCR-010, enters appealStatement, and clicks Submit Formal Appeal & Re-Verify.

**Source expected outcome:** CON-SCR-009 (/contractor/dashboard) unlocked with Verified badge and public directory visibility.. **v2.2 correction:** Google sign-up/login now mandatory in addition to email; Admin verification distinct from login and suspension.

### WF-02: Tender Invitation & Response

**Start:** CON-SCR-012 (/contractor/tenders). **Actors / ordered steps:** 1. Project Owner invites contractor from Mobile App; 2. ContractorPM selects invitation in Inbox (CON-SCR-012); 3. If addendumVersion exists, ContractorPM clicks Acknowledge Addendum; 4. ContractorPM clicks Accept Invitation & Prepare Quote (or Decline)

**Data recorded:** addendumAcknowledged = true or declineReasonText. **Status transitions:** Invitation: Pending → Accepted (or Declined).

**Preconditions:** Contractor organization must be Verified; decline requires non-empty declineReasonText. **Alternative / rejection handling:** Decline Path: Clicking Decline opens inline reason box; confirming sets status = 'Declined' and closes composer.; Addendum Block: Unacknowledged addendum blocks quotation submission.

**Source expected outcome:** CON-SCR-012 Step 2 (Structured BOQ Quotation Composer) unlocked.. **v2.2 correction:** Owner-originated private RFQ mode must be 1 or 2–3 firms; PM never sees competitor pricing.

### WF-03: Quotation Preparation & Submission

**Start:** CON-SCR-012 (/contractor/tenders, Step 2). **Actors / ordered steps:** 1. ContractorPM sets duration, start/end dates, validity date; 2. ContractorPM edits BOQ stage lines, toggles Unpriced items, adds inclusions/exclusions; 3. ContractorPM clicks Save Draft or Submit Quotation to Owner; 4. ContractorPM & Owner exchange clarifications

**Data recorded:** quoteDurationMonths, quoteStart, quoteEndDate, quoteValidity, draftLines[], inclusions[], exclusions[], clarificationText. **Status transitions:** Quotation: None → Draft → Submitted → RevisionRequested → Submitted (vN+1) → Awarded (or Rejected).

**Preconditions:** At least 1 priced line (totalQuoted > 0); quoteValidity >= today; quoteEndDate > quoteStart; addendum acknowledged. **Alternative / rejection handling:** Revision Path: Owner requests revision on Mobile App (RevisionRequested); PM updates BOQ lines and clicks Submit Revision v{{ version + 1 }}.; Draft Path: Save Draft persists without alerting Owner.

**Source expected outcome:** CON-SCR-012 Step 3 (Agreement Review & Dual Confirmation) unlocked upon Owner award.. **v2.2 correction:** BOQ revisions are versioned and only PM submits; AI-generated draft stays editable and unsubmitted until explicit action.

### WF-04: Agreement Confirmation

**Start:** CON-SCR-012 (/contractor/tenders, Step 3). **Actors / ordered steps:** 1. System generates ProjectAgreement from awarded quotation; 2. ContractorPM previews Agreement PDF (DocumentPreviewModalComponent); 3. ContractorPM clicks Confirm & Activate Project; 4. Project Owner confirms on Mobile App

**Data recorded:** contractorConfirmed = true, ownerConfirmed = true, or agreementReturnReason. **Status transitions:** Agreement: Draft → ContractorConfirmed / OwnerConfirmed → DualConfirmed; Project: Draft → Active.

**Preconditions:** Both Contractor PM and Project Owner must confirm before project activates. **Alternative / rejection handling:** Return for Amendment Path: Either party clicks Return for Amendment with mandatory agreementReturnReason; status becomes ReturnedForAmendment and confirmations reset until amended.

**Source expected outcome:** CON-SCR-017 (/contractor/projects/:projectId) active workspace unlocked.. **v2.2 correction:** Activation only after exact-version two-party confirmations; no simulation.

### WF-05: Private Project Creation & Owner Invitation

**Start:** CON-SCR-011 (/contractor/projects). **Actors / ordered steps:** 1. ContractorPM clicks + Create Private Project & fills Drawer 1; 2. System opens Drawer 2 (Invite Project Owner via Mobile App); 3. ContractorPM enters Owner Name & Email and sends invite; 4. Project Owner accepts link on Mobile App

**Data recorded:** newTitle, newCategory, newDistrict, newEstimateLkr, ownerInviteName, ownerInviteEmail. **Status transitions:** Project: DraftPrivate (ownerLinked = false) → OwnerInvitationSent → Active (ownerLinked = true).

**Preconditions:** Contractor org must be Verified; execution tabs remain locked while ownerLinked === false. **Alternative / rejection handling:** Delayed Link Path: If PM opens /contractor/projects/:id before Owner accepts, CON-SCR-017 shows the amber Workspace Locked gate and hides execution tabs until Owner links account.

**Source expected outcome:** CON-SCR-017 unlocked with Linked (Sync Active) badge.. **v2.2 correction:** FEATURE-GATED: Owner final UI has no accepted secure inbound-link flow. Keep locked and do not simulate acceptance/activation.

### WF-06: Project Planning & Task Assignment

**Start:** CON-SCR-018 (?tab=planning). **Actors / ordered steps:** 1. ContractorPM adds Baseline WBS Milestone (Save Milestone); 2. ContractorPM / SiteEngineer adds child WorkTask (Assign Task to Supervisor); 3. SiteSupervisor opens CON-SCR-028 (/supervisor/tasks) and clicks Acknowledge Instruction

**Data recorded:** msTitle, msPhase, msDate, inlineTaskTitle, inlineTaskAssignee, inlineTaskDue, inlineTaskInstruction. **Status transitions:** Milestone: Pending → InProgress; Task: NotStarted → InProgress.

**Preconditions:** Valid milestone & task titles; DAG check prevents circular task dependencies. **Alternative / rejection handling:** Blocker Path: Supervisor clicks Flag Blocker (CON-SCR-028), selects blockerType (Material Delay, Weather, etc.) & blockerReason; task transitions to Blocked and notifies PM.

**Source expected outcome:** Task active on Supervisor's field queue (CON-SCR-028).. **v2.2 correction:** Engineer task-writing UI is gated pending role approval; Supervisor assignment/project-scoping enforced.

### WF-07: Worker Attendance & Daily Reports

**Start:** CON-SCR-029 & CON-SCR-019 (?tab=siteops). **Actors / ordered steps:** 1. SiteSupervisor uploads Morning Crew Muster Photo (CON-SCR-029); 2. SiteSupervisor marks workers Present (8h), Half Day (4h), or Absent; 3. ContractorPM inspects muster photo on CON-SCR-019 and clicks Verify & Lock Attendance (Auto-Delete Photo); 4. SiteSupervisor submits Daily Site Report (CON-SCR-030)

**Data recorded:** groupPhotoUrl, musterNote, AttendanceRecord.status, correctionReason, DailyReport (weather, summary, photos). **Status transitions:** Muster: PendingPMReview → Verified (photoPurged = true) or Flagged; Attendance: Saved (salaryPaid = false).

**Preconditions:** Retroactive edits to saved attendance require a non-empty correctionReason (Audit Note). **Alternative / rejection handling:** Discrepancy Path: PM clicks Flag Discrepancy with flagReason; muster status becomes Flagged and alerts Supervisor.; Privacy Auto-Purge: Verifying muster permanently deletes groupPhotoUrl from state.

**Source expected outcome:** Verified attendance feeds Accrued Workforce Salary Pool (CON-SCR-021); daily report visible on CON-SCR-019.. **v2.2 correction:** Actual attendance correction attributable; muster-photo purge is server-backed and retention policy is OPEN.

### WF-08: Material Requests & Procurement

**Start:** CON-SCR-020 (?tab=materials) & CON-SCR-030. **Actors / ordered steps:** 1. SiteSupervisor / Engineer / PM creates MaterialRequisition; 2a. If isFinishMaterial: ContractorPM curates 2–4 options (Curate Options Drawer) → Owner selects option on Mobile App → PM requests Material Advance Claim (or orders on Contractor Credit) & verifies bank receipt; 2b. If standard material: PM submits spec to Owner (Submit Spec to Owner); 3. ContractorPM issues Vendor PO (Issue PO Drawer)

**Data recorded:** mrItem, mrQty, isFinishMaterial, curateOptions[], advancePaymentStatus, poVendorId, poUnitPrice. **Status transitions:** Requisition: Pending → OptionsCurated / SpecSubmittedToOwner → OwnerSelected / Approved → POIssued; PO: Issued.

**Preconditions:** Finish items require Owner option selection and either PaymentVerified advance or ContractorCredit before PO issuance. **Alternative / rejection handling:** Contractor Credit Alternative: PM clicks Order on Contractor Credit (Claim Later) to bypass waiting for Owner advance transfer and unlock immediate PO creation.

**Source expected outcome:** Active PurchaseOrder queued for site gate delivery (Stage 3).. **v2.2 correction:** PM alone purchases; finish selection and advance/credit policy cannot bypass Owner consent or record-only payment rules.

### WF-09: Delivery & Goods Receipt (GRN)

**Start:** CON-SCR-020 (Stage 4) & CON-SCR-030 (/supervisor/receipts). **Actors / ordered steps:** 1. Supplier delivers material to site gate; 2. assigned SiteSupervisor selects PO, enters grnNoteRef, grnReceivedQty, grnCondition (Good / Damaged / ShortDelivery), and uploads delivery photo (Confirm Gate Receipt); 3. ContractorPM disburses supplier payment in CON-SCR-021 (SITE_EXPENSES)

**Data recorded:** grnNoteRef, grnReceivedQty, grnCondition, grnNotes, photoUrls. **Status transitions:** PO: Issued → PartiallyDelivered / Delivered / Discrepancy; GRN: Logged → SupplierPaid.

**Preconditions:** grnNoteRef non-empty and grnReceivedQty > 0. **Alternative / rejection handling:** Damaged / Short Delivery Path: Selecting Damaged or ShortDelivery flags PO as Discrepancy, increments Discrepancy KPI, and displays Resolve Discrepancy action for ContractorPM.

**Source expected outcome:** GRN recorded and queued in Gate-Received Deliveries Awaiting Supplier Payment (CON-SCR-021).. **v2.2 correction:** Physical GRN original attested only by assigned Supervisor; PM handles discrepancies not impersonation.

### WF-10: Progress Reporting & Publication

**Start:** CON-SCR-028 & CON-SCR-018 (?tab=planning). **Actors / ordered steps:** 1. SiteSupervisor uploads verification photos & completion note on CON-SCR-028 (Complete & Attach Photos); 2. Task appears on CON-SCR-018 with AWAITING PM REVIEW badge (publishedToOwner = false); 3. ContractorPM inspects photos in Lightbox and clicks Approve & Make Visible to Owner

**Data recorded:** verificationPhotos[], completionNote, publishedToOwner. **Status transitions:** Task: InProgress → Completed (Internal Review) → Completed (Published to Owner).

**Preconditions:** Supervisor must attach >= 1 verification photo; only ContractorPM can publish to Owner Mobile App. **Alternative / rejection handling:** Rectification Return Path: If photo evidence is substandard, PM clicks Rectify & Resubmit to Owner, returning task to InProgress (publishedToOwner = false).

**Source expected outcome:** Milestone & Project physicalProgressPercent updated and synced to Project Owner Mobile App.. **v2.2 correction:** Complete photo evidence → PM review/publish → Owner separately accepts or flags; no Owner access before publication.

### WF-11: Claims & Payment Reconciliation

**Start:** CON-SCR-021 (?tab=finance). **Actors / ordered steps:** 1. ContractorPM selects claim category (MilestoneStage, MaterialAdvance, or WorkforceSalary) and submits claim (Submit Claim to Owner Mobile App); 2. Project Owner pays via bank transfer & uploads slip on Mobile App (PaidByOwner); 3. ContractorPM previews slip, verifies bank credit, and clicks Verify Bank Credit & Issue Official Receipt

**Data recorded:** claimCategory, claimStage, claimTitle, claimAmount, ownerTransferRef, receiptNumber. **Status transitions:** Claim: Submitted → PaidByOwner → PaymentVerified (or Disputed / Rejected).

**Preconditions:** Positive claim amount; PM must explicitly verify bank credit before receipt is issued and financial progress updates. **Alternative / rejection handling:** Internal Crew Salary Payout: In CLAIMS_PENDING, PM selects unpaid attendance rows and clicks Mark Paid to Crew Internally & Post to Ledger (salaryPaid = true).

**Source expected outcome:** Claim moves to Owner Payment History (PAYMENT_HISTORY), Official Receipt generated, and financialProgressPercent updated.. **v2.2 correction:** Paid-by-Owner is not received: PM must verify real bank credit, support partial payments and keep claims and cash state separate.

### WF-12: Variation & Owner Approval

**Start:** CON-SCR-023 (?tab=variations). **Actors / ordered steps:** 1. ContractorPM enters varTitle, varCost (LKR), varDays, varNotes and clicks Submit Variation for Owner Approval; 2. Project Owner approves or rejects variation on Mobile App; 3. Upon approval, system applies cost & schedule delta to baseline (appliedToBaseline = true)

**Data recorded:** varTitle, assessedCostImpactLkr, assessedScheduleDays, contractorNotes, appliedToBaseline. **Status transitions:** Variation: Proposed → Assessed → Approved (or Rejected).

**Preconditions:** varTitle non-empty; appliedToBaseline guard ensures approved variation updates contract sum & duration exactly once. **Alternative / rejection handling:** Rejection Path: Owner rejects variation on Mobile App (status = 'Rejected'); baseline contract sum remains unchanged.

**Source expected outcome:** REVISED CONTRACT VALUE on CON-SCR-021 reflects approved variation sum.. **v2.2 correction:** Owner-approved exact variation version posted once, not a chat or draft instruction.

### WF-13: Document Revision & Publication

**Start:** CON-SCR-022 (?tab=documents). **Actors / ordered steps:** 1. ContractorPM / SiteEngineer opens Upload Panel, enters docTitle, docCategory, docRev, attaches file, and clicks Upload & Register Revision; 2. SiteEngineer / PM clicks Tech Check; 3. ContractorPM clicks Publish to Owner; 4. Project Owner acknowledges on Mobile App (if requiresAcknowledgement)

**Data recorded:** docTitle, docCategory, docRev, file, technicallyVerified, status, docCommentText. **Status transitions:** Document: Draft → Verified (technicallyVerified = true) → Published → Acknowledged (or Withdrawn).

**Preconditions:** Uploading a sheet with an existing title appends a new DocumentRevision to versions[]. **Alternative / rejection handling:** Withdrawal Path: PM clicks Withdraw on a published drawing (status = 'Withdrawn'), removing it from active field/Owner circulation.

**Source expected outcome:** Latest revision visible on Owner Mobile App and Supervisor Read-Only Drawings (CON-SCR-030).. **v2.2 correction:** Publishing a drawing is not professional/structural certification; retain source/version and private previews.

### WF-14: Quality Inspection & Issue Resolution

**Start:** CON-SCR-018 (?tab=planning). **Actors / ordered steps:** 1. Project Owner flags a defect/issue on a published task from Mobile App (ownerIssueNote, ownerIssueStatus = 'Open'); 2. ContractorPM inspects red Owner Issue alert on CON-SCR-018 and clicks + Create Rectification Sub-Task; 3. SiteSupervisor completes rectification sub-task with photo proof; 4. ContractorPM clicks Mark Issue Resolved

**Data recorded:** ownerIssueNote, rectTaskTitle, rectTaskAssignee, rectTaskInstruction, ownerIssueStatus. **Status transitions:** Owner Issue: Open → RectificationAssigned → Resolved.

**Preconditions:** Rectification sub-task links via parentTaskId = parentTask.id. **Alternative / rejection handling:** Direct Clarification Path: PM opens Task Client Communication & Clarification Chat on the task card to message Owner directly.

**Source expected outcome:** Issue marked Resolved and rectified task photo published to Owner Mobile App.. **v2.2 correction:** No standalone Snag List. Quality defects are task-linked, with rectification and Owner reinspection.

### WF-15: Project Completion & Handover

**Start:** CON-SCR-024 (?tab=quality). **Actors / ordered steps:** 1. ContractorPM reviews staged Digital Handover Package (checklistItems, warrantyDocuments, asBuiltDocuments); 2. ContractorPM clicks Publish Handover to Owner; 3. Project Owner reviews & acknowledges on Mobile App

**Data recorded:** handoverId, status, returnReason. **Status transitions:** Handover: Draft → Submitted → Acknowledged (or Returned); Project: Active → HandoverReady → Completed.

**Preconditions:** Superstructure & finishing milestones completed; closeout documents attached. **Alternative / rejection handling:** Return Path: Owner returns handover package with returnReason; danger banner displays Returned Reason: {{ ho.returnReason }} on CON-SCR-024 and PM can re-publish after rectification.

**Source expected outcome:** Project transitions to Completed / Acknowledged across portfolio and client directory.. **v2.2 correction:** Owner acknowledgement or return is independent from statutory certification; versions/attachments retained.

## 5. Functional requirements grouped by domain

The following v2.2 normative requirements supplement the original 192 `UR-MC` entries. They are grouped by working feature and mapped to source screens and use cases; this section does not assert new screen design beyond the corrected UI.

### 5.1 Public directory, company and verification

**Source coverage:** CON-SCR-001, 009, 010; CON-UC-001, 009..014.

1. Only Admin-verified eligible companies appear in public searchable portfolios; category, district, rating and CIDA indicators must be based on authorised, server-held profile data.

2. PM edits company profile, services, gallery, business registration and evidence; status Submitted/UnderReview/Rejected/Verified/Suspended/AppealSubmitted is explicit and distinct from user login state.

3. Verification rejected/correction decisions are attributable to Admin and may be appealed through the approved Contractor UI; an appeal does not auto-verify a company.

### 5.2 Tender requests and structured quotations

**Source coverage:** CON-SCR-012; CON-UC-018..023, 057.

1. PM sees only private invitations addressed to own organisation. A direct Owner request targets one firm; competitive private tender targets two or three, with no public bids or competitor quote leakage.

2. PM acknowledges all current addenda, accepts/declines invitation with required reason, saves BOQ draft, marks unpriced lines distinct from zero, supplies quantity, unit, rate, exclusions, duration, validity and proposed start/end dates.

3. Submitted quotation revision must be immutable with version stamp; revisions only under allowed trigger/window; clarify in auditable thread and require exact award/scope version.

4. Company AI BOQ assistant may draft from private firm vault; human PM explicitly reviews/edits before submitting, and no company-specific pricing leaks to competitors.

### 5.3 Dual agreement and project governance

**Source coverage:** CON-SCR-011, 012, 017; CON-UC-015..024, 031.

1. Owner selection ≠ PM agreement confirmation ≠ Owner agreement confirmation ≠ Active project. Each party confirms same immutable revision; returned amended version invalidates stale confirmations.

2. PM portfolio lists authorised awarded/draft/active/handover records and shows projects in context. Private Contractor-created project UI must stay feature-gated until correct Owner identity-binding and secure accept/decline UX exists.

3. No unlinked private draft, prototype fake Owner acceptance or direct route manipulation can unlock execution/Owner-readable project data.

### 5.4 Staff identity and permissions

**Source coverage:** CON-SCR-006, 007, 013, 025..030; CON-UC-006, 007, 025..027.

1. PM sends secure one-time Supervisor invitations and explicitly assigns/revokes per-project roles; support token expiry, resend, conflict and audit history.

2. Assigned Supervisor can see task/site details only within active assignments. Revocation must block direct APIs, cached routes, notifications and file links.

3. Legacy five-role company staff system is not active. Current prototype Engineer UI remains gated until separate creation, assignment and precise permissions receive sign-off.

### 5.5 WBS, progress, blockers and task inspection

**Source coverage:** CON-SCR-017, 018, 027, 028; CON-UC-032..036, 052, 053.

1. PM builds WBS stages, milestones, tasks, dependencies, dates, responsible assignments, drawing instructions and task progress in a single project baseline, rejecting invalid dates/cycles.

2. Assigned Supervisor acknowledges instructions, reports progress 0–100 and blockers and submits completion with required verification photos. Completed remains internal pending PM review.

3. PM reviews/returns or explicitly publishes authorised task evidence; Owner only then sees task photos and can Accept or Flag Issue. PM rectification subtask and new evidence are versioned for Owner reinspection.

4. Contractor reported physical progress, published view, Owner-accepted progress and paid/verified finance percentages must not be substituted for one another; milestone sign-off requires all eligible published tasks accepted.

### 5.6 Worker attendance, muster and site reports

**Source coverage:** CON-SCR-019, 029, 030; CON-UC-037..039.

1. Worker is a project labour record, not a login. Site Supervisor records daily crew attendance, shift types and corrected historical entries with reason/actor/time; PM reviews.

2. Morning muster photos are used for per-day verification subject to minimum-retention and deletion controls; client-visible views exclude identifiable private worker records by default.

3. Supervisor creates structured daily log including weather, crew count, stage/material usage and photos; PM returns/reviews/publishes versioned snapshot. Owner never sees an unreviewed draft.

### 5.7 Material choices, orders and physical goods receipts

**Source coverage:** CON-SCR-020, 030; CON-UC-040..043.

1. Material requisition is a request, not buying authority. PM reviews actual usable stock and supplier external references; only PM chooses vendor and issues POs.

2. Finish-material branch curates 2–4 Owner choices, records Owner selection and an explicit advance/Contractor-credit policy; no auto-increase to contract value for an unapproved upgrade.

3. Assigned Supervisor attests actual gate arrival, quantity and condition with delivery note and photo. PM views discrepancies and may coordinate supplier replacement/return outside the app; no supplier accounts.

4. Expected/ordered/delivered goods do not become usable stock until physical accepted quantity; rejected/damaged/outstanding remain separate. The Supervisor view redacts procurement price and private supplier finance.

### 5.8 Contractor finances, claims and external payments

**Source coverage:** CON-SCR-021; CON-UC-044..047.

1. PM alone sees baseline versus revised contract, stage costs, margins, internal wage accrual, private supplier invoices, project expense ledger and machinery/rental records.

2. Owner-facing progress claims distinguish base, approved variation, approved unforeseen, stage/material advance and workforce claim treatment as documented; exact claim-category reconciliation is OPEN where sources differ.

3. Owner may record external payment sent and attach bank slip; PM verifies actual bank receipt and issues attributable receipt. Support partial payments, multiple proofs, duplicate rejection and discrepancy recording.

4. Words such as Pay Crew, Disburse Supplier, Pay Machinery represent **recording a real external transaction after it occurs**, not initiating funds transfer via BuildZync.

5. Contract financial progress updates only after qualifying externally confirmed credits, and never from uploaded Owner proof alone; all monetary calculation uses a single precision policy still OPEN in API/DB.

### 5.9 Versioned documents, RFI and project communication

**Source coverage:** CON-SCR-017, 022, 030; CON-UC-036, 048..050.

1. Keep drawings/BOQ/specifications with original and revision references; only published, current PM-authorised revision is Owner-readable. Withdrawn/superseded versions remain historical.

2. Technical check and professional engineering certification are separate; a UI Tech Check cannot be equated to licensed external sign-off without evidence.

3. PM Owner chat and Supervisor internal chat are separate membership-controlled channels; direct message, attachment, translated version and notification must not turn into a formal contract decision.

4. Task RFIs/clarifications and document comments have author/time/status and relevant project, without permitting another tenant or unassigned role to query them.

### 5.10 Owner decisions, variations and corrective quality

**Source coverage:** CON-SCR-018, 020, 023, 024; CON-UC-035, 041, 051..053.

1. PM assesses each proposed scope variation with exact version, cost in LKR, schedule impact and reference tasks; eligible changes require Owner approval before a one-time contract/schedule baseline posting.

2. An Owner task Flag Issue is task-linked, not an independent Snag List. PM creates rectification subtask, assigned Supervisor submits new photo proof, PM republishes and Owner reinspects.

3. Owner selection or reply may be formalised only through dedicated approved action; no chat approval or AI judgment automatically authorises contract/value/progress changes.

### 5.11 Digital handover, closeout and notifications

**Source coverage:** CON-SCR-014, 015, 024; CON-UC-028, 029, 054, 055.

1. PM compiles and publishes versioned handover with required checklist items, as-built drawings, documents and warranty attachments; Owner can acknowledge exact version or return with reason.

2. Project Completed requires correct Owner acknowledgement and recorded closeout; do not claim statutory certification, site engineering approval or automatic defect-free warranty.

3. Owner-visible and internal notifications use allowed deep links and re-authorise underlying resources; read notification != formal acknowledgement.

### 5.12 Account settings, localization and audit

**Source coverage:** CON-SCR-016 and shared shell; CON-UC-030.

1. Own account profile, English/Tamil/Sinhala preference, protected session actions, basic settings and policy/help links are role-scoped and persisted as authorised.

2. Critical registration, invite, publishing, variation, PO, receipt, financial verification, handover and security actions record actor, organisation, project, exact version, timestamp, outcome and required reason.

3. Server-side validation covers 401/403/404/409/422/429, stale/version conflicts, missing uploads and complete retry/unknown outcome states.

## 6. Contractor & field AI — required product integrations

All **14 AI capabilities** remain in overall BuildZync product scope. Contractor/field UI provides direct interaction with the six relevant current UI integrations listed below; Owner-only AI appears in Owner URS. The last three planned workflows must be developed as documented system capabilities, but their own UI, role/alert behaviour and human-review process require sign-off before live enablement. No arbitrary Phase 1/2 exclusion is inferred from prototype labels.

| AI feature | UI / requirement | Required contract and human gate |
| --- | --- | --- |
| Company AI Pricing & Knowledge Vault | CON-SCR-031 / CON-UC-056 | PM edits private rates, margins/inclusions and indexes authorised firm documents. Tenant-isolated storage and retrieval; no Owner, Supervisor, other-firm or default Admin access. |
| Personalized AI BOQ Drafter | CON-SCR-012 / CON-UC-057 | Firm-specific editable BOQ version drafted from scope, published firm AI knowledge and strategy; never automatically submitted. |
| Trilingual Voice-to-Daily-Log | CON-SCR-030 / CON-UC-058 | Supervisor voice EN/TA/SI → transcription/translation → structured editable draft; user verifies workforce/material facts before submission; do not expose monetary fields. |
| AI Chat Translation & Formalisation | CON-SCR-017,030 / CON-UC-058 | Owner/PM vs internal site channels isolated; source and translated/formalized drafts distinct; explicit Send required. |
| AI Visual Milestone Pre-Check | CON-SCR-018 / CON-UC-058 | Four advisory checks and confidence/readiness signal from permitted images; not licensed quality certification, publication or Owner acceptance. |
| Silent Scope-Creep → Auto Variation Draft | Project chat/daily reports → PM candidate-review; UI OPEN | Detect possible changed instruction; generate version-bound **draft**, PM chooses whether to propose, Owner alone approves. |
| AI Cost-Overrun Prediction | Contractor finance; forecast UI OPEN | Private internal costs/commitments; confidence/source/explanation, no unauthorized exposure or auto-payment. |
| AI Schedule-Slippage Prediction | Contractor milestones/tasks; forecast UI OPEN | Estimate slippage and dependency uncertainty; advisory alerts only, no automatic schedule or contract alteration. |

**Shared AI requirements:** AI may not impersonate human approvals, silently change a submitted quotation, certify a photo, adjust contract price, settle bank receipts or leak company vault data. Retain input origin, document version, model/prompt version, processing status, user edits, feedback and audit as appropriate. Audio/image processing needs consent, error handling, authorized storage, retention limits and human review. Model/provider, embedding dimensions, inference budgets and alert thresholds are OPEN technical choices.

## 7. Screen inventory — final `CON-SCR-001..031`

The table below copies the final corrected Contractor UI screen names, source routes and role constraints. Screen = designed screen or workspace tab/view; it is **not** proof of an implemented backend. For Site Engineer-labelled shared screens, unapproved protected write routes remain feature-gated.

| Screen ID | Final UI Screen / View | Permitted UI roles (source) | UI route / parent | Related UC(s) |
| --- | --- | --- | --- | --- |
| CON-SCR-001 | Public Landing & Verified Contractor Directory | Public / Guest, All Authenticated Roles | Root / (LandingPageComponent) | CON-UC-001 |
| CON-SCR-002 | Contractor & Staff Sign-In | Public / Unauthenticated | /auth?mode=signin (AuthWorkspaceComponent) | CON-UC-002 |
| CON-SCR-003 | Contracting Firm Registration | Public / Unauthenticated | /auth?mode=register (AuthWorkspaceComponent) | CON-UC-003 |
| CON-SCR-004 | Email OTP Verification | Newly Registered ContractorPM | /auth?mode=otp (AuthWorkspaceComponent) | CON-UC-004 |
| CON-SCR-005 | Password Recovery & Reset | Public / Unauthenticated | /auth?mode=reset (AuthWorkspaceComponent) | CON-UC-005 |
| CON-SCR-006 | First-Time Mandatory Password Change | SiteSupervisor, SiteEngineer | /auth (mode=forcePasswordChange in AuthWorkspaceComponent) | CON-UC-006 |
| CON-SCR-007 | Staff Invitation Token Onboarding | Invited Staff (SiteEngineer, SiteSupervisor) | /staff-invite/:token (AuthWorkspaceComponent) | CON-UC-007 |
| CON-SCR-008 | Restricted & Access Denied States | All Authenticated Roles | /restricted/suspended, /restricted/access-denied, /restricted/project/:projectId (RestrictedStates | CON-UC-008 |
| CON-SCR-009 | Contractor Command Dashboard | ContractorPM | ContractorShellComponent → /contractor/dashboard (ContractorDashboardComponent) | CON-UC-009, CON-UC-010 |
| CON-SCR-010 | Company Profile & Business Verification | ContractorPM | ContractorShellComponent → /contractor/verification (CompanyVerificationComponent) | CON-UC-011, CON-UC-012, CON-UC-013, CON-UC-014 |
| CON-SCR-011 | Projects Portfolio | ContractorPM, SiteEngineer (Read/Open), SiteSupervisor (Read/Open) | ContractorShellComponent → /contractor/projects (ProjectsPortfolioComponent) | CON-UC-015, CON-UC-016, CON-UC-017 |
| CON-SCR-012 | Tenders, Direct Requests & Agreements | ContractorPM | ContractorShellComponent → /contractor/tenders (TendersQuotationsComponent) | CON-UC-018, CON-UC-019, CON-UC-020, CON-UC-021, CON-UC-022, CON-UC-023, CON-UC-024 |
| CON-SCR-013 | Site Staff & Team Access | ContractorPM | ContractorShellComponent → /contractor/staff (StaffManagementComponent) | CON-UC-025, CON-UC-026, CON-UC-027 |
| CON-SCR-014 | Clients & Project Owners Directory | ContractorPM | ContractorShellComponent → /contractor/clients (ClientDirectoryComponent) | CON-UC-028 |
| CON-SCR-015 | Notifications Center & Slide-Over Inbox | ContractorPM, SiteEngineer, SiteSupervisor | ContractorShellComponent → /contractor/notifications (ContractorNotificationsComponent) & Topbar B | CON-UC-029 |
| CON-SCR-016 | Account Settings, Language & Policies | ContractorPM, SiteEngineer, SiteSupervisor | ContractorShellComponent → /contractor/settings (ContractorSettingsComponent) | CON-UC-030 |
| CON-SCR-017 | Project Workspace Shell & Project Chat Drawer | ContractorPM, SiteEngineer, SiteSupervisor (Assigned Projects Only) | ContractorShellComponent → /contractor/projects/:projectId (ProjectWorkspaceComponent) | CON-UC-031, CON-UC-050 |
| CON-SCR-018 | Workspace Tab 1: WBS & Milestones (and Tasks & RFIs) | ContractorPM, SiteEngineer, SiteSupervisor | /contractor/projects/:projectId?tab=planning (WbsPlanningTabComponent + TasksRfisTabComponent) | CON-UC-032, CON-UC-033, CON-UC-034, CON-UC-035, CON-UC-036 |
| CON-SCR-019 | Workspace Tab 2: Workforce & Reports | ContractorPM, SiteEngineer, SiteSupervisor | /contractor/projects/:projectId?tab=siteops (SiteOpsWorkforceTabComponent) | CON-UC-037, CON-UC-038, CON-UC-039 |
| CON-SCR-020 | Workspace Tab 3: Materials & Receipts | ContractorPM, SiteEngineer, SiteSupervisor | /contractor/projects/:projectId?tab=materials (MaterialsPurchasingTabComponent) | CON-UC-040, CON-UC-041, CON-UC-042, CON-UC-043 |
| CON-SCR-021 | Workspace Tab 4: Finance & Claims | ContractorPM Only (Hidden from SiteEngineer & SiteSupervisor) | /contractor/projects/:projectId?tab=finance (FinanceClaimsTabComponent) | CON-UC-044, CON-UC-045, CON-UC-046, CON-UC-047 |
| CON-SCR-022 | Workspace Tab 5: Drawings & Docs | ContractorPM, SiteEngineer, SiteSupervisor | /contractor/projects/:projectId?tab=documents (DocumentsDrawingsTabComponent) | CON-UC-048, CON-UC-049 |
| CON-SCR-023 | Workspace Tab 6: Scope Variations | ContractorPM Only (Hidden from SiteEngineer & SiteSupervisor) | /contractor/projects/:projectId?tab=variations (VariationsDecisionsTabComponent) | CON-UC-051 |
| CON-SCR-024 | Workspace Tab 7: Digital Handover (and Quality & Issues) | ContractorPM, SiteEngineer (Read), SiteSupervisor (Read) | /contractor/projects/:projectId?tab=quality (QualityIssuesHandoverChatTabComponent) | CON-UC-052, CON-UC-053, CON-UC-054, CON-UC-055 |
| CON-SCR-025 | Field Operations Dashboard (Supervisor Portal) | SiteSupervisor, SiteEngineer | ContractorShellComponent → /supervisor/dashboard (SupervisorDashboardComponent) | CON-UC-009, CON-UC-031 |
| CON-SCR-026 | Assigned Construction Sites | SiteSupervisor, SiteEngineer | ContractorShellComponent → /supervisor/sites (SupervisorSitesComponent) | CON-UC-015, CON-UC-031 |
| CON-SCR-027 | Scoped Project Execution Workspace | SiteSupervisor, SiteEngineer (Assigned Projects Only) | ContractorShellComponent → /supervisor/sites/:projectId (SupervisorProjectWorkspaceComponent) | CON-UC-031, CON-UC-033, CON-UC-037, CON-UC-039, CON-UC-040, CON-UC-043 |
| CON-SCR-028 | Field Work Tasks | SiteSupervisor, SiteEngineer | ContractorShellComponent → /supervisor/tasks (SupervisorTasksComponent) | CON-UC-033, CON-UC-034 |
| CON-SCR-029 | Workforce Roll Call & Morning Muster | SiteSupervisor, SiteEngineer | ContractorShellComponent → /supervisor/attendance (SupervisorAttendanceComponent) | CON-UC-037, CON-UC-038 |
| CON-SCR-030 | Daily Site Reports, Gate Material Receipts, Read-Only Drawings & Internal Team Chat | SiteSupervisor, SiteEngineer | /supervisor/reports (SupervisorDailyReportsComponent), /supervisor/receipts (SupervisorGateReceipt | CON-UC-039, CON-UC-040, CON-UC-043, CON-UC-048, CON-UC-050, CON-UC-058 |
| CON-SCR-031 | Company AI Pricing & Knowledge Vault | ContractorPM Only (Strictly hidden from SiteSupervisor & SiteEngineer) | ContractorShellComponent → /contractor/ai-vault (CompanyAiVaultComponent) | CON-UC-056, CON-UC-057 |

## 8. Source use-case traceability — all 58 `CON-UC-001..058`

Each row is taken from the final handover's source use-case matrix. **Acceptance is strengthened** by the universal controls at Section 10: real persistence, actor/project authorization, state/version checks, safe errors and no demo-only bypasses. `CON-UC-016/017` remain feature-gated until secure Owner link acceptance; Site Engineer rights remain conditional.

| Use case | Screen(s) | Actor | User action | Expected outcome / v2.2 gate |
| --- | --- | --- | --- | --- |
| CON-UC-001 | CON-SCR-001 | Public / All | Filter category, Click View Portfolio & Reviews | Opens Portfolio & Reviews modal; filters directory grid |
| CON-UC-002 | CON-SCR-002 | Public / Unauthenticated | Enter loginEmail & loginPassword, Click Sign In (or Google account) | Authenticates user and redirects to role landing screen (or CON-SCR-006) |
| CON-UC-003 | CON-SCR-003 | Public / Unauthenticated | Fill firm details & submit Register & Send OTP | Creates Unverified org & user, transitions to mode=otp (CON-SCR-004) |
| CON-UC-004 | CON-SCR-004 | Newly Registered ContractorPM | Enter 6 digits (123456), Click Verify Email & Enter Workspace | Marks email verified and routes to /contractor/verification (CON-SCR-010) |
| CON-UC-005 | CON-SCR-005 | Public / Unauthenticated | Enter email, 6-digit recovery OTP, and new password | Updates password, increments tokenVersion, returns to mode=signin |
| CON-UC-006 | CON-SCR-006 | SiteSupervisor, SiteEngineer | Enter new private password (>=8 chars) & confirm | Sets mustChangePassword = false, rotates tokenVersion, routes to /supervisor/dashboard |
| CON-UC-007 | CON-SCR-007 | Invited SiteSupervisor / SiteEngineer | Open /staff-invite/:token, enter name/phone/password, click Activate Account | Marks invite Accepted, provisions user with assigned projects, signs in |
| CON-UC-008 | CON-SCR-008 | All Authenticated Roles | Attempt to open restricted route or suspended workspace | Renders suspended, project, or denied guard screen with recovery button |
| CON-UC-009 | CON-SCR-009, CON-SCR-025 | ContractorPM (009), SiteSupervisor/Engineer (025 | View dashboard, Click project card or quick action | Displays live computed KPIs and project cards |
| CON-UC-010 | CON-SCR-009, CON-SCR-017 | ContractorPM | Inspect Physical vs Financial progress; Click Action Queue item | Deep-links directly to pending agreement, bank verification, or tender |
| CON-UC-011 | CON-SCR-010 | ContractorPM | Upload cover image (<=5MB), edit profile fields, click Save Public Profile | Updates ContractorOrganization and live public card on CON-SCR-001 |
| CON-UC-012 | CON-SCR-010 | ContractorPM | Select category, upload BRN/CIDA/TIN PDFs (<=10MB), click Submit Verification Package | Transitions org.status to UnderVerificationReview |
| CON-UC-013 | CON-SCR-010 | ContractorPM | Enter appeal rationale, attach rectified evidence, click Submit Formal Appeal & Re-Verify | Transitions org.status to AppealSubmitted and notifies Platform Admin |
| CON-UC-014 | CON-SCR-010 | ContractorPM | Add/remove completed showcase project (Save to Public Profile); inspect verified Owner reviews | Appends/removes ContractorPortfolioItem and syncs to CON-SCR-001 modal |
| CON-UC-015 | CON-SCR-011, CON-SCR-026 | ContractorPM (011), SiteSupervisor/Engineer (026 | Filter by tab or search query; click Open Workspace → | Filters grid in real time and navigates to /contractor/projects/:id or /supervisor/sites/:id |
| CON-UC-016 | CON-SCR-011 | ContractorPM (Verified) | Click + Create Private Project, fill form & cover photo, click Create Project & Proceed to Owner Link | FEATURE-GATED — Creates ContractorInitiated project (status = 'DraftPrivate', ownerLinked = false) and opens Drawer 2 |
| CON-UC-017 | CON-SCR-011, CON-SCR-017 | ContractorPM | Enter Owner Name & Email, click Send Invitation Email; Owner links account | FEATURE-GATED — Transitions project to OwnerInvitationSent → Active (ownerLinked = true), unlocking CON-SCR-017 tabs |
| CON-UC-018 | CON-SCR-012 | ContractorPM | Filter inbox, select invitation, inspect scope/budget/duration, preview attached tender PDFs | Displays 4-step lifecycle stepper and full tender brief |
| CON-UC-019 | CON-SCR-012 | ContractorPM | Click Acknowledge Addendum vN; Click Accept Invitation or Decline (with declineReasonText *) | Accepted unlocks Step 2 BOQ Composer; Declined closes invitation and notifies Owner |
| CON-UC-020 | CON-SCR-012 | ContractorPM | Add/edit BOQ lines, toggle Unpriced (amountLkr = null), add inclusions/exclusions, click Save Draft | Saves Quotation in Draft state and calculates TOTAL QUOTED SUM dynamically |
| CON-UC-021 | CON-SCR-012 | ContractorPM | Validate dates & priced lines, click Submit Quotation to Owner | Transitions Quotation.status to Submitted (v1) and notifies Owner Mobile App |
| CON-UC-022 | CON-SCR-012 | ContractorPM | Adjust BOQ line rates/scope after Owner feedback, click Submit Revision v{{ version + 1 }} | Increments quotation version (v2, v3), sets status = 'Submitted', notifies Owner |
| CON-UC-023 | CON-SCR-012 | ContractorPM | Type technical/commercial query and click Send Query | Appends version-tagged message ([Quote vN]) visible on Owner Mobile App |
| CON-UC-024 | CON-SCR-012 | ContractorPM | Preview contract PDF, click Confirm & Activate Project (or Return for Amendment with reason) | When both Contractor and Owner confirm, sets DualConfirmed and activates Project (status = 'Active') |
| CON-UC-025 | CON-SCR-013 | ContractorPM | Fill supervisor details, generate temp password, select assigned projects, click Create Supervisor & Send Login Email | Creates SiteSupervisor account (mustChangePassword = true), assigns selected sites, shows credential banner |
| CON-UC-026 | CON-SCR-013 | ContractorPM | Inspect assigned sites per supervisor; click Resend Temp Password | Re-displays temporary credential banner and resets mustChangePassword = true |
| CON-UC-027 | CON-SCR-013 | ContractorPM | Click Revoke Access, enter mandatory audit reason (>=5 chars), confirm | Removes user from project.assignedUserIds, increments user.tokenVersion, logs audit event |
| CON-UC-028 | CON-SCR-014 | ContractorPM | Filter/search clients, select client, preview Signed Agreement PDF or jump to Finance / Chat / Workspace | Updates right-hand inspector with client's cumulative financials and project links |
| CON-UC-029 | CON-SCR-015 | All Authenticated Roles | Open notification drawer/page, click Open → on alert, or click Mark All Read | Marks notification read, decrements unread counter badge, navigates to exact target route & tab |
| CON-UC-030 | CON-SCR-016 | All Authenticated Roles | Switch Preferred UI Language; inspect tokenVersion and governance policies | Updates user.preferredLanguage in store and emits confirmation toast |
| CON-UC-031 | CON-SCR-017, CON-SCR-027 | ContractorPM, SiteEngineer, SiteSupervisor (Assi | Open project workspace, switch between permitted operational/commercial tabs | Renders 7 tabs for ContractorPM vs 5 non-financial tabs for SiteEngineer/SiteSupervisor |
| CON-UC-032 | CON-SCR-018 | ContractorPM | Click + Add Milestone, enter msTitle *, msPhase, msDate *, click Save Milestone | Appends new ProjectMilestone card to WBS list and selects it |
| CON-UC-033 | CON-SCR-018, CON-SCR-028 | ContractorPM, SiteEngineer (Assign); SiteSupervi | PM/Engineer assigns child task; Supervisor clicks Acknowledge Instruction or Flag Blocker (blockerType, blockerReason) | Transitions task NotStarted → InProgress (or Blocked with red alert banner on CON-SCR-018) |
| CON-UC-034 | CON-SCR-028, CON-SCR-018 | SiteSupervisor (Complete), ContractorPM (Approve | Supervisor uploads verification photos & completes task; PM inspects photos in Lightbox and approves or returns | Supervisor completion sets Completed (Awaiting PM Review); PM approval sets publishedToOwner = true and updates Physical Progress % |
| CON-UC-035 | CON-SCR-018 | ContractorPM | Click + Create Rectification Sub-Task & dispatch to Supervisor; reply in Task Client Chat; click Mark Issue Resolved | Creates child WorkTask (RECTIFICATION TASK badge), sets ownerIssueStatus = 'RectificationAssigned' → 'Resolved' |
| CON-UC-036 | CON-SCR-018 (app-tasks-rfis-tab) | ContractorPM, SiteEngineer | Log new Technical RFI (rfiSubject *, rfiQuestion *), post engineering answer, or Escalate to Owner | Updates RFI status (Open → Answered / EscalatedToOwner) and blocks circular task dependencies |
| CON-UC-037 | CON-SCR-029, CON-SCR-019 | SiteSupervisor (Upload), ContractorPM (Verify &  | Supervisor uploads morning group photo; PM inspects photo in Lightbox and clicks Verify & Lock Attendance (Auto-Delete P | Verifying sets status = 'Verified', deletes groupPhotoUrl = undefined, and sets photoPurged = true |
| CON-UC-038 | CON-SCR-019, CON-SCR-029 | ContractorPM (review/rates), SiteEngineer (assig | Register labourer; mark daily attendance (8h/4h/Absent); enter mandatory Audit Note when amending saved attendance | Records daily attendance, calculates accrued shift wage (hidden from non-PM), feeds Finance Salary Pool (CON-SCR-021) |
| CON-UC-039 | CON-SCR-030, CON-SCR-019 | SiteSupervisor, SiteEngineer (Submit); Contracto | Select date & weather, enter workforceCount, summary *, safetyNotes, attach up to 4 photos, click Submit Daily Site Repo | Appends DailyReport card to project feed with clickable Lightbox photos |
| CON-UC-040 | CON-SCR-020, CON-SCR-030 | ContractorPM, SiteEngineer, SiteSupervisor | Fill mrItem *, mrCategory, mrStage, mrQty *, mrUnit, mrIsFinish, click Submit; PM clicks Submit Spec to Owner (for stand | Creates MaterialRequisition in Stage 1 (Pending → SpecSubmittedToOwner) |
| CON-UC-041 | CON-SCR-020 | ContractorPM | Click Curate Options, enter 2–4 catalog options (label *, brand *, unitPriceLkr *, photo, recommended toggle), click Pub | Sets mr.status = 'OptionsCurated'; displays OWNER SELECTED ON MOBILE APP badge once Owner chooses |
| CON-UC-042 | CON-SCR-020 | ContractorPM | Click Request Material Advance Claim (or Order on Contractor Credit), click Verify Bank Credit & Acknowledge Payment, th | Issues official receipt (REC-...) on bank verification and generates PurchaseOrder (status = 'Issued') |
| CON-UC-043 | CON-SCR-020, CON-SCR-030 | SiteSupervisor (create physical GRN), Contractor | Enter grnNoteRef *, grnReceivedQty *, grnCondition (Good/Damaged/ShortDelivery), upload delivery photo, click Confirm Ga | Logs GoodsReceiptNote, updates PO delivery status, queues for supplier payment in CON-SCR-021 |
| CON-UC-044 | CON-SCR-021 | ContractorPM Only | Inspect Revised Contract Value, Verified Cash, Actual Cost + Accrued, Net Margin, and Stage-by-Stage Budget utilization  | Displays live calculated stage spend vs baseline budget across all 4 construction stages |
| CON-UC-045 | CON-SCR-021 | ContractorPM Only | Select unpaid worker shifts, click Request Labour Draw from Owner or Mark Paid to Crew Internally & Post to Ledger | Marks shifts salaryPaid = true (paidBatchRef), posts Labour entry to Expense Ledger (or creates WorkforceSalary Owner claim) |
| CON-UC-046 | CON-SCR-021 | ContractorPM Only | Compose & submit claim (MilestoneStage/MaterialAdvance/WorkforceSalary); inspect Owner bank slip on PaidByOwner claim an | Transitions Submitted → PaidByOwner → PaymentVerified, generates REC-... receipt, moves to PAYMENT_HISTORY, updates financialProgressPe |
| CON-UC-047 | CON-SCR-021 | ContractorPM Only | Log machinery hire (+1 Day, Pay & Close Rental), disburse supplier GRN payment (Disburse Payment drawer), or record manu | Marks machinery/GRN paid and appends chronological ProjectExpenseEntry to ledger, updating ACTUAL COST + ACCRUED |
| CON-UC-048 | CON-SCR-022, CON-SCR-030 | ContractorPM, SiteEngineer (Upload/Tech Check);  | Upload new sheet or revision (v1.0, v2.0), click Tech Check, click Publish to Owner (or Withdraw), preview/download shee | Registers revision in versions[], transitions Draft → Verified → Published (or Withdrawn) |
| CON-UC-049 | CON-SCR-022 | ContractorPM, SiteEngineer, SiteSupervisor | Select document row, inspect revision history, type markup note (docCommentText), click Post Note | Appends timestamped note to the selected drawing's clarification thread |
| CON-UC-050 | CON-SCR-017, CON-SCR-030 | ContractorPM (Both Channels); SiteEngineer, Site | Open chat drawer, select channel, type message (chatInput), press Enter or click Send | Appends message bubble to active channel and notifies recipients |
| CON-UC-051 | CON-SCR-023 | ContractorPM Only | Enter varTitle *, varCost * (LKR), varDays *, varNotes, click Submit Variation for Owner Approval | Creates VariationOrder (Assessed); upon Owner approval (Approved), adds cost & days to baseline once (appliedToBaseline = true) |
| CON-UC-052 | CON-SCR-018, CON-SCR-024 | ContractorPM, SiteEngineer | Inspect supervisor verification photos and quality checklist completion metrics | Unlocks Owner publication (018) and closeout readiness (024) |
| CON-UC-053 | CON-SCR-018 | ContractorPM, SiteSupervisor | Complete rectification sub-task with photo proof (028), click Mark Issue Resolved (018) | Transitions ownerIssueStatus from RectificationAssigned to Resolved |
| CON-UC-054 | CON-SCR-024 | ContractorPM | Review completed checklist count, warranty certificates, and as-built drawing sets; click Publish Handover to Owner | Transitions HandoverPackage.status to Submitted and notifies Project Owner Mobile App |
| CON-UC-055 | CON-SCR-024 | ContractorPM | Inspect Owner acceptance (Acknowledged) or return reason (Returned), rectify defects, and re-publish | On Acknowledged, transitions Project to Completed; on Returned, displays danger banner and re-enables Publish Handover to Owner |
| CON-UC-056 | CON-SCR-031 | ContractorPM Only | Calibrate base rate (LKR/sq.ft), overhead/margin %, mason/helper daily rates, upload/index past BOQ or Supplier Rate Car | Persists company vault profile & indexed docs without exposing pricing data to rival firms or site staff |
| CON-UC-057 | CON-SCR-012 | ContractorPM Only | Select Bid Strategy (CompetitiveWin / StandardVault / Conservative), toggle Unpriced fixture guard, click Generate Perso | Auto-fills editable BOQ lines, duration, inclusions/exclusions & cost/margin breakdown tailored to firm DNA |
| CON-UC-058 | CON-SCR-017, CON-SCR-018, CON-SCR-030 | ContractorPM, SiteEngineer, SiteSupervisor | Dictate/convert trilingual voice log (தமிழ்/සිංහල/EN), translate/formalize chat drafts, run AI Visual Pre-Check on task  | Populates editable report/chat text; displays Milestone Readiness %, 4 visual checks & disclaimer (links directly to existing Rectifica |

## 9. Mandatory workflow state boundaries

| Record | Strict transition / meaning | Must reject |
| --- | --- | --- |
| Contractor organisation | Account active and company Verified are distinct. Admin review is authoritative. | Google sign-in or an appeal automatically asserting Verified. |
| Invitation and quote | Owner private issue → PM accept/decline → PM draft/submit immutable quote version → Owner selects. | Uninvited firm reading, modifying competitor quote or submitting stale addendum. |
| Agreement | Exact quote/version selected → Owner and PM distinct confirmations → Active. | PM click alone sets Active; old agreement version used after amendment. |
| Task & field evidence | Assigned Supervisor NotStarted/InProgress/Blocked → CompletedAwaitingPMReview → PM review/publish → Owner decision. | Owner seeing unpublished photo; PM silent attestation; progress equated to acceptance. |
| Muster / attendance | Supervisor saves records/corrections; PM reviews/locks; evidence retention audited. | Worker logins, silent edits, unjustified wage leakage. |
| Material / GRN | Request → PM PO decision → Supervisor physical accepted/rejected/damaged receipt → PM discrepancy follow-up. | PO treated as stock; PM or unapproved Engineer submits receipt. |
| Claim / bank | PM claim → Owner claim decision → Owner payment-sent record → PM bank-verified receipt → partial/full reconciliation. | PaidByOwner proof treated as bank credit; duplicate external disbursement. |
| Variation | PM/Owner request → impact assessment → Owner exact-version decision → one baseline application. | Unapproved variation applied; chat/AI decision substitutes for Owner. |
| Document | Private upload/revision → tech-check if needed → PM publish selected snapshot → Owner read/ack. | Draft or old revision leaked; tech check asserted as engineering certificate. |
| Handover | PM draft/package/publish → Owner acknowledge or return → PM correct/resubmit → Completed on valid acknowledgement. | Completed on simple publication or statutory completion inferred. |

## 10. Non-functional, security and data constraints

| Area | Contractor / Field non-functional requirement |
| --- | --- |
| Identity / access | Backend must validate actor identity, organisation, project assignment, role, operation, status and exact record version; guards alone not sufficient. |
| Google identity | Real OIDC with server token verification, anti-forgery/nonce/state protections appropriate to browser flow, safe account linking and BuildZync session issuance; no arbitrary org/role mapping by email. |
| Availability & state | Every query displays loading, empty, error and saved states; unauthorized/unknown network outcomes never show false formal completion. |
| Sensitive data | Enforce tenant/role-specific DTO projections, direct-download ACLs, no PM internal margin/wage/Vault leakage; Admin metadata-only by default. |
| Evidence & files | Private storage, versioning, content-type/size checks, malware scanning policy, signed short-lived access and durable publication references. |
| Consistency | Idempotency for consequential commands, optimistic concurrency on revisions, transactionally persisted audit/outbox, duplicates and stale writes rejected. |
| Money | LKR representation consistent across Angular, Owner Flutter, Backend API and PostgreSQL. Existing whole-LKR vs minor-unit conflict is OPEN; never use floating-point for authoritative costs. |
| Privacy | Muster photos, staff records, location/media data retention/deletion periods, lawful bases and accessible audit records need approval; do not claim browser-state deletion equals actual object purge. |
| Localization | English, Tamil and Sinhala labels/validation/readable AI output as designed; semantic status/amount/timezone consistent among apps. |
| Performance / operations | Pagination/search bounds, upload timeout/recovery, monitoring, backups, alert delivery and recovery objectives are policy decisions for the backend/infrastructure architecture. |
| Testing | Unit, role-negative, API contract, project-cross-scope, multi-client workflow and end-to-end browser/device tests must demonstrate real server interactions. |

## 11. Required cross-application & role acceptance test register

The following tests are a **minimum**. Each test must run on real backend state in a test environment; a mock UI test alone is insufficient.

| Test ID | Scenario | Pass criterion |
| --- | --- | --- |
| CON-AT-01 | Contractor Google sign-in | Genuine Google account completes OIDC; a BuildZync session belongs to matching account and correct org only. |
| CON-AT-02 | Contractor Google first-time sign-up | Firm onboarding and Admin verification remain necessary; Google sign-in cannot create a verified business. |
| CON-AT-03 | Account collision/linking | Matching email with unlinked identity does not hijack existing org; secure verification or recovery required. |
| CON-AT-04 | Google cancellation/offline | Cancelled consent/timeout displays recoverable error; no false active session or duplicate company. |
| CON-AT-05 | Field staff Google privilege | Google sign-in cannot create uninvited Supervisor/Engineer accounts or add project assignments. |
| CON-AT-06 | OTP and demo access | Fixed 123456 and one-click demo credentials fail in production; OTP expiry, rate limits and session revocation work. |
| CON-AT-07 | Company verification/suspension | Verified status and account suspension are independent; Admin decision audited; suspended session cannot use protected APIs. |
| CON-AT-08 | Direct vs competitive invitation | Direct one firm, competitive 2–3, no fourth bidder, no open marketplace. |
| CON-AT-09 | Tender bidder isolation | Firm A cannot access Firm B draft/quote/Vault through search, URL or API. |
| CON-AT-10 | Quotation immutable version | Submitted v1 retained; permitted change produces v2; stale old award blocked; unpriced line is not 0. |
| CON-AT-11 | Agreement dual confirmation | Owner only or PM only does not activate; exact-version mutual confirmations required. |
| CON-AT-12 | Private Project Owner link | No simulate-Owner-accept; wrong-recipient/expired link denied; project locked until approved real Owner workflow. |
| CON-AT-13 | Supervisor invitation/revocation | Valid token creates assignment; revoked staff loses API, file and bookmarked route permissions. |
| CON-AT-14 | Site Engineer gated permission | Engineer cannot invite themselves, order, view finance or record GRN without an approved capability model. |
| CON-AT-15 | WBS task dependency | Reject cross-project and cyclic dependencies; assignment and updated due dates audited. |
| CON-AT-16 | Supervisor completion photo | Supervisor completes task with required site evidence; Owner cannot access before PM publish. |
| CON-AT-17 | PM return/publish | PM review/return and publish are separate events; only published snapshot reaches Owner. |
| CON-AT-18 | Owner Flag Issue | Task-linked defect creates rectification subtask; Supervisor resubmits evidence; PM republishes; Owner reinspects. |
| CON-AT-19 | Milestone acceptance | Milestone remains locked if any applicable task is not complete, PM-published and Owner accepted. |
| CON-AT-20 | Muster and wage privacy | Supervisor enters attendance, PM verifies; wage/rates not exposed to Supervisor/Owner/Admin; photo purge backend verifiable. |
| CON-AT-21 | Daily log/voice AI | EN/Tamil/Sinhala audio populates editable log; human correction saved; AI does not certify or publish automatically. |
| CON-AT-22 | Material price redaction | Supervisor can request/read expected delivery but not vendor PO unit price or company supplier costs. |
| CON-AT-23 | GRN actor attestation | Only assigned Supervisor creates original actual quantity/condition receipt; damaged/rejected do not add usable stock. |
| CON-AT-24 | PO vs usable inventory | PO Issued and supplier ETA do not change accepted stock until attested receipt. |
| CON-AT-25 | Finish selection and advance | Owner selection links to correct decision, and credit/advance branch does not silently change contract or move funds. |
| CON-AT-26 | Bank proof and partial payment | Owner proof leaves PaidByOwner pending; PM verifies actual bank credit and supports multiple remittances. |
| CON-AT-27 | Recorded external disbursement | Crew, supplier and machinery payment UI saves ledger record only, never executes bank or gateway transfer. |
| CON-AT-28 | Variation version and duplicate | Only approved exact variation version applies once to contract and dates; stale/repeated commands fail. |
| CON-AT-29 | Document publication/privacy | Owner sees published revision only; withdrawn/superseded, draft files and private QS rates remain inaccessible. |
| CON-AT-30 | Chat authority | Internal site chat cannot access Owner channel; translated draft not sent or approved without human action. |
| CON-AT-31 | Company AI Vault tenant isolation | Firm A generated BOQ cannot retrieve Firm B rates; no Owner/Supervisor/ordinary Admin access. |
| CON-AT-32 | Visual AI advisory | Readiness score displays source/confidence/disclaimer; does not auto-PM-publish or Owner-accept. |
| CON-AT-33 | Handover Owner decision | Owner Acknowledged and Returned responses tied to exact package; completion occurs only after valid acknowledgement. |
| CON-AT-34 | Audit/idempotency | Repeated publication, GRN or payment verification request yields one authoritative event; conflicts explain stale state. |
| CON-AT-35 | Notifications / route security | Deep links and email notifications do not bypass revoked project access or leak private data. |
| CON-AT-36 | AI gated candidates | Scope-creep, cost and schedule AI remain non-authoritative with approved private alert UX and human draft review before enablement. |

## 12. Historical requirement reconciliation policy

Original Contractor URS v2.1 contains **192 explicit `UR-MC` entries** within the numeric range `UR-MC-001..UR-MC-203`. The following **11 IDs were absent from the historical source**: `UR-MC-005, 007, 060, 112, 127, 172, 174, 176, 177, 178, 189`. Do not invent missing IDs or claim a continuous 203-requirement register. Historical text appears verbatim in Appendix A; each record is given a current disposition. For every `RETAINED / SCOPED` row, newer business rules still prevail over incidental legacy words. For each `REINTERPRETED` or `SUPERSEDED LITERAL` row, see BRD v2.2, the corrected UI role matrix and the present v2.2 functional clauses; do not create a Supplier portal, workers' logins or unapproved Engineer authority simply because an old source named them.

**Reconciliation distribution:** RETAINED / SCOPED: 114; REINTERPRETED: 56; FEATURE-GATED: 12; SUPERSEDED LITERAL: 10.

## 13. Outstanding decisions, change dependencies and sign-off

| Decision / dependency | Current safe status | Required action before dependent production release |
| --- | --- | --- |
| CON-DEC-01 — Google identity | MUST function; implementation contracts OPEN | Update shared Auth API and Database external-provider identity mapping; approve account linking and session/recovery rules. |
| CON-DEC-02 — Site Engineer | FEATURE-GATED | Approve Engineer invitation, assigned site scopes, exact read/write matrix, audit and suspension, then update UI/DB/API. |
| CON-DEC-03 — Private Contractor project Owner linking | FEATURE-GATED | Create/approve correct Owner inbound invitation UX with accept/decline, link evidence, expiry and dual agreement. |
| CON-DEC-04 — Money representation | OPEN | Choose whole LKR integer or minor-unit cent convention consistently in Owner, Contractor, API/DB, taxes, discounts and partial payment. |
| CON-DEC-05 — Material advances and finishing upgrade delta | OPEN finance policy | Approve allowance/upgrade tax and contract-delta ledger; map Owner option selection, credit and advance branches. |
| CON-DEC-06 — Agreement identity/evidence | OPEN legal policy | Approve signing proof, agreement expiry, attribution and revision invalidation. |
| CON-DEC-07 — Data retention and evidence purge | OPEN security/privacy | Approve muster/GPS/audio/photo retention, erasure and backup restoration evidence. |
| CON-DEC-08 — AI providers/3 candidate workflows | OPEN architecture/UX | Select provider, prompt and RAG privacy, model metrics; approve new alert/review UI and safeguards for three forecasts/drafters. |
| CON-DEC-09 — Supplier payment/claim categories | OPEN detailed finance contract | Normalize UI credit/advance/labour/source components with ledger and Owner URS claims, avoid double counting. |
| CON-DEC-10 — Deployment / NFR targets | OPEN engineering | Approve hosting region/provider, SLOs, upload limits, backup/recovery targets and integration monitoring. |

### 13.1 Downstream files to update after this URS

1. **Master BRD v2.2** remains the governing product-level source; do not silently rewrite it.
2. **Site Supervisor URS v2.1** should receive its own final corrected edition aligned with this document and updated role boundaries.
3. **Shared API Contract v2.3** successor: real Google OAuth/OIDC, secure Owner project linking, fully typed DTOs, physical GRN and monetary contract consistency, 14 AI features.
4. **Database & ER v3.1** successor: Google external identities, stable money precision, Engineer/Owner-link state if approved, cross-project constraints, AI privacy/retention.
5. **Four architecture specifications** (Owner Flutter, Contractor Angular, Admin Angular, ASP.NET Core backend) to follow finalized common requirements. Architecture is not substituted by this URS.
6. **UI/UX handovers** preserve visual layout; production demo wording and authenticated route behavior must be replaced as approved.

**Governance:** Treat this as the corrected final **requirements** version. Technical implementation completeness and user acceptance cannot be guaranteed until real end-to-end, contract, migration and security tests pass. OPEN decisions are transparent instead of falsely described as settled.

---

## Appendix A — Historical `UR-MC` requirement register with v2.2 dispositions

**Historical text is quoted from** `03_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.1.docx` (the preserved original source requirements). It documents earlier intentions, not permission to implement superseded actors/modules. Statuses in the final column are the assessment of the CURRENT revision; preserving text is for audit trail and traceability.

| Historical ID | Original source wording (preserved) | v2.2 disposition |
| --- | --- | --- |
| UR-MC-001 | Create or sign in to a secure Main Contractor account and recover access. | RETAINED / SCOPED |
| UR-MC-002 | Create and edit company profile, business contact details, services and work areas. | RETAINED / SCOPED |
| UR-MC-003 | Upload company registration/credential evidence and view review status. | RETAINED / SCOPED |
| UR-MC-004 | View a company dashboard containing the managed project portfolio. | RETAINED / SCOPED |
| UR-MC-006 | Create or invite Site Supervisor accounts with secure first-time access. | RETAINED / SCOPED |
| UR-MC-008 | Assign one of the five defined internal roles to each user. | REINTERPRETED |
| UR-MC-009 | Assign, change or remove a user from one or more specific projects. | RETAINED / SCOPED |
| UR-MC-010 | Control role-based access to project records, functions and approved work packages. | RETAINED / SCOPED |
| UR-MC-011 | Edit permissible staff contact/role records and maintain account status. | RETAINED / SCOPED |
| UR-MC-012 | Suspend, reactivate or revoke a staff account without deleting past actions. | RETAINED / SCOPED |
| UR-MC-013 | See staff invitations, acceptance, expiry and access-error status. | RETAINED / SCOPED |
| UR-MC-014 | View historical user activities, role changes and project membership changes. | RETAINED / SCOPED |
| UR-MC-015 | Keep Project Owner and Supplier accounts outside the contractor staff register. | REINTERPRETED |
| UR-MC-016 | View active, planned, on-hold and completed projects in one dashboard. | RETAINED / SCOPED |
| UR-MC-017 | Search, filter and sort company projects by name, location, status or priority. | REINTERPRETED |
| UR-MC-018 | Switch between projects while retaining each project’s access restrictions. | RETAINED / SCOPED |
| UR-MC-019 | See project overview with owner, manager, phase and important planned dates. | RETAINED / SCOPED |
| UR-MC-020 | See outstanding decisions, delayed tasks, material shortages and urgent issues. | RETAINED / SCOPED |
| UR-MC-021 | See each project’s budget summary, expenses and commitment exposure. | RETAINED / SCOPED |
| UR-MC-022 | Compare planned versus reported and accepted progress across projects. | RETAINED / SCOPED |
| UR-MC-023 | Detect staff scheduling conflicts across assigned projects. | RETAINED / SCOPED |
| UR-MC-024 | View recent project activity and responsible user for next action. | RETAINED / SCOPED |
| UR-MC-025 | Open project-specific task, staff, material, finance and document modules. | RETAINED / SCOPED |
| UR-MC-026 | Receive project-owner tender invitations through the shared platform. | RETAINED / SCOPED |
| UR-MC-027 | View tender requirements, location visibility, scope and requested start date. | RETAINED / SCOPED |
| UR-MC-028 | View owner-provided budget as permitted, without editing the owner’s amount. | RETAINED / SCOPED |
| UR-MC-029 | View associated drawings, quantities, specifications and tender attachments. | RETAINED / SCOPED |
| UR-MC-030 | Accept or decline participation in a tender invitation with an optional reason. | RETAINED / SCOPED |
| UR-MC-031 | Send a clarification question to the owner before preparing a quotation. | RETAINED / SCOPED |
| UR-MC-032 | Prepare itemised tender quotation with labour, materials, equipment and other prices. | RETAINED / SCOPED |
| UR-MC-033 | Include unit rates, totals, taxes if applicable, allowances and exclusions. | RETAINED / SCOPED |
| UR-MC-034 | Provide contractor-proposed duration, start date and estimated completion date. | RETAINED / SCOPED |
| UR-MC-035 | Include proposed payment milestones, quality commitments and conditions. | RETAINED / SCOPED |
| UR-MC-036 | Save a draft tender quotation and preview it before submission. | RETAINED / SCOPED |
| UR-MC-037 | Submit the quotation before its applicable closing time and receive confirmation. | RETAINED / SCOPED |
| UR-MC-038 | View quotation status, clarification responses and permitted revision requests. | RETAINED / SCOPED |
| UR-MC-039 | Revise or withdraw a quotation only where the tender process permits, preserving prior versions. | RETAINED / SCOPED |
| UR-MC-040 | View owner selection/award and confirm the exact accepted quotation and project scope. | RETAINED / SCOPED |
| UR-MC-041 | Generate or activate the project workspace only after the required agreement/award confirmation. | RETAINED / SCOPED |
| UR-MC-042 | Create a new private project without any preceding mobile-app tender. | FEATURE-GATED |
| UR-MC-043 | Capture project name, type, location, description and current project stage. | FEATURE-GATED |
| UR-MC-044 | Create or select a client/contact for the private project. | FEATURE-GATED |
| UR-MC-045 | Specify who hires, pays, reviews and approves each engagement or package. | FEATURE-GATED |
| UR-MC-046 | Upload initial drawings, BOQ, photos, technical notes and agreements. | FEATURE-GATED |
| UR-MC-047 | Create work items with room/location, unit, quantity and specification. | FEATURE-GATED |
| UR-MC-048 | Record project budget, cost categories and agreed funding assumptions. | FEATURE-GATED |
| UR-MC-049 | Record the planned start date, proposed duration and project milestones. | FEATURE-GATED |
| UR-MC-050 | Record client agreement and preserve the initial contract/scope baseline. | FEATURE-GATED |
| UR-MC-051 | Invite or connect the Project Owner to their own mobile-app account if applicable. | FEATURE-GATED |
| UR-MC-052 | Allow contractor-only internal management when the owner is not an app user. | FEATURE-GATED |
| UR-MC-053 | Show readiness checklist for essential scope, documents and applicable approvals. | FEATURE-GATED |
| UR-MC-054 | Break a project into phases, milestones, work packages and individual tasks. | RETAINED / SCOPED |
| UR-MC-055 | Create tasks for foundation, structure, roofing, electrical, plumbing and finishing activities as relevant. | RETAINED / SCOPED |
| UR-MC-056 | Assign a location, task description, planned dates and expected quantities. | RETAINED / SCOPED |
| UR-MC-057 | Specify prerequisite tasks, drawings, materials, crew and inspection conditions. | RETAINED / SCOPED |
| UR-MC-058 | Set schedule baselines and display planned versus actual milestone progress. | RETAINED / SCOPED |
| UR-MC-059 | Provide calendar and chronological task-list views of the project plan. | RETAINED / SCOPED |
| UR-MC-061 | Identify blocked work and clearly display blocker reasons and owners. | REINTERPRETED |
| UR-MC-062 | Differentiate a supplier promise from accepted usable site stock for task readiness. | REINTERPRETED |
| UR-MC-063 | Reschedule tasks with a recorded reason and notify affected assigned staff. | RETAINED / SCOPED |
| UR-MC-064 | View schedule impact of approved scope changes and outstanding owner decisions. | RETAINED / SCOPED |
| UR-MC-065 | Maintain a project worker/labourer register without creating worker login accounts. | RETAINED / SCOPED |
| UR-MC-066 | Assign a Site Supervisor to each project requiring site workforce administration. | RETAINED / SCOPED |
| UR-MC-067 | Allow Site Supervisor to allocate workers/crews to daily tasks. | RETAINED / SCOPED |
| UR-MC-068 | Allow Site Supervisor to record attendance, absence, start/end time or workday as configured. | RETAINED / SCOPED |
| UR-MC-069 | Allow Site Supervisor to correct attendance with a traceable reason and history. | RETAINED / SCOPED |
| UR-MC-070 | Allow Site Supervisor to communicate and record daily work instructions. | RETAINED / SCOPED |
| UR-MC-071 | Allow Site Supervisor to report completed quantities, photos, notes and blockers. | RETAINED / SCOPED |
| UR-MC-072 | Allow Site Supervisor to record site-received materials and delivery exceptions. | RETAINED / SCOPED |
| UR-MC-073 | Allow Main Contractor to review daily reports and labour utilisation by project. | RETAINED / SCOPED |
| UR-MC-074 | Allow Main Contractor to change daily task priorities or assignments. | RETAINED / SCOPED |
| UR-MC-075 | Allow subcontractors to update progress and issues for their assigned trade packages. | SUPERSEDED LITERAL |
| UR-MC-076 | Allow Main Contractor to request clarification or correction of site-submitted reports. | RETAINED / SCOPED |
| UR-MC-077 | Keep workers’ private and attendance records hidden from unrelated roles and owners. | RETAINED / SCOPED |
| UR-MC-078 | Create material requests or receive material needs submitted by any of the five assigned internal roles; link each request to project, work item, requester, specification, quantity, unit and need-by date. Submission is not purchase authorisation. | REINTERPRETED |
| UR-MC-079 | As the sole purchasing authority, review accepted usable site material quantities and outstanding purchase orders before authorising any new procurement. | RETAINED / SCOPED |
| UR-MC-080 | Exclusively access the Supplier Marketplace to search, evaluate and select suppliers for contractor-company purchases. | SUPERSEDED LITERAL |
| UR-MC-081 | Exclusively prepare and send material quotation requests (RFQs) to independent supplier accounts; internal staff cannot send supplier RFQs. | SUPERSEDED LITERAL |
| UR-MC-082 | Exclusively access and compare supplier quotations by specification, unit, quantity, price, delivery and lead time; prevent viewing by the five internal roles. | SUPERSEDED LITERAL |
| UR-MC-083 | Personally approve, reject or return material purchase requests, with budget checks and attributable decision history; an approved request does not automatically create a purchase order. | REINTERPRETED |
| UR-MC-084 | Exclusively create, approve and issue versioned Purchase Orders to suppliers with accurate scope, prices, quantities, terms and delivery address. | REINTERPRETED |
| UR-MC-085 | Exclusively review supplier acknowledgement, requested deviations and purchase order confirmation; internal roles only see necessary delivery/readiness status. | SUPERSEDED LITERAL |
| UR-MC-086 | Exclusively approve or reject supplier substitutions, PO amendments and cancellations, preserving original quotation and order versions and relevant owner/technical approvals. | REINTERPRETED |
| UR-MC-087 | Track supplier-provided dispatch/ETA information; expose necessary delivery details to assigned Site Supervisor without giving purchasing authority. | REINTERPRETED |
| UR-MC-088 | Permit ONLY the assigned Site Supervisor for that project to record physical goods receipts, received, accepted, rejected, damaged, returned and outstanding quantities with evidence and correction audit history. | RETAINED / SCOPED |
| UR-MC-089 | Exclusively coordinate supplier shortage, return, replacement, credit and cancelled balance decisions, using receipt evidence supplied by Site Supervisor. | REINTERPRETED |
| UR-MC-090 | Calculate available project materials from accepted usable receipt quantities, not from ordered, promised, dispatched or damaged goods. | RETAINED / SCOPED |
| UR-MC-091 | Exclusively review supplier invoices and match them to approved Purchase Orders and Site Supervisor accepted receipts; do not grant internal staff invoice/payment management. | REINTERPRETED |
| UR-MC-092 | Set and view project baseline budget and approved budget changes. | RETAINED / SCOPED |
| UR-MC-093 | View cost breakdown for labour, materials, subcontractors, equipment and overhead. | REINTERPRETED |
| UR-MC-094 | See original budget, commitments, actual costs and remaining estimated work. | RETAINED / SCOPED |
| UR-MC-095 | Record and classify receipts, expenses and small purchases with supporting evidence. | RETAINED / SCOPED |
| UR-MC-096 | Review supplier invoices against approved order and accepted receipt quantities. | RETAINED / SCOPED |
| UR-MC-097 | Flag invoice quantity, price, tax and duplicate-document mismatches for review. | RETAINED / SCOPED |
| UR-MC-098 | Approve or reject company expenses, purchase requests and supplier invoices only in the Main Contractor / Project Manager account; no other five internal roles have purchase or supplier invoice approval authority. | SUPERSEDED LITERAL |
| UR-MC-099 | Keep approval decisions linked to exact versions, amounts and dates. | RETAINED / SCOPED |
| UR-MC-100 | Exclusively manage and record supplier payments (made outside platform); separately manage authorised labour and subcontractor payment records without moving money. | REINTERPRETED |
| UR-MC-101 | Record partial payments, outstanding balances and payment references. | RETAINED / SCOPED |
| UR-MC-102 | Prepare and track client progress claims or milestone invoices where agreed. | RETAINED / SCOPED |
| UR-MC-103 | See owner recorded receipts, outstanding client balances and cash-flow expectations. | REINTERPRETED |
| UR-MC-104 | Avoid double counting committed costs already recognised as actual costs. | RETAINED / SCOPED |
| UR-MC-105 | View project cost variance, projected final cost and margin/profitability estimates. | REINTERPRETED |
| UR-MC-106 | Export project financial activity and supporting references to permitted users. | RETAINED / SCOPED |
| UR-MC-107 | Upload, categorise, search and download authorised project documents. | RETAINED / SCOPED |
| UR-MC-108 | Store each drawing, BOQ, specification and instruction with version and author. | RETAINED / SCOPED |
| UR-MC-109 | Clearly identify current versus superseded documents to site users. | REINTERPRETED |
| UR-MC-110 | Link documents and revisions to work items, rooms, tasks and material orders. | RETAINED / SCOPED |
| UR-MC-111 | Assign permitted document access to project engineers, supervisors and subcontractors. | SUPERSEDED LITERAL |
| UR-MC-113 | Track technical queries through open, answered and closed states with timestamps. | RETAINED / SCOPED |
| UR-MC-114 | Require acknowledgement of relevant revised instructions from affected staff. | REINTERPRETED |
| UR-MC-115 | Communicate directly with linked Project Owner through project-specific messaging. | RETAINED / SCOPED |
| UR-MC-116 | Publish permitted project progress, photographs and agreed milestones to the owner app. | RETAINED / SCOPED |
| UR-MC-117 | Send owner-facing decisions and material/finish selections for review. | RETAINED / SCOPED |
| UR-MC-118 | Create scope/variation requests with old and proposed work descriptions. | RETAINED / SCOPED |
| UR-MC-119 | Identify affected drawings, work tasks, materials, purchase orders and cost commitments. | RETAINED / SCOPED |
| UR-MC-120 | Assess additional cost, savings, delay and rework consequence before approval. | RETAINED / SCOPED |
| UR-MC-121 | Request specific Project Owner approval where scope, price or owner choices require it. | RETAINED / SCOPED |
| UR-MC-122 | Collect distinct internal spending and technical approvals where required. | REINTERPRETED |
| UR-MC-123 | Prevent proposed or rejected changes from automatically changing site instructions. | RETAINED / SCOPED |
| UR-MC-124 | Apply approved change revisions to affected records and alert responsible project staff. | RETAINED / SCOPED |
| UR-MC-125 | Retain rejected and superseded change history, comments and approval evidence. | RETAINED / SCOPED |
| UR-MC-126 | Raise and monitor client complaints or unresolved decision delays. | REINTERPRETED |
| UR-MC-128 | Request inspections before work is concealed or dependent activities begin. | REINTERPRETED |
| UR-MC-129 | Distinguish site progress submitted from formally reviewed and accepted work. | RETAINED / SCOPED |
| UR-MC-130 | Create defects or nonconformance records by location, task and responsible party. | RETAINED / SCOPED |
| UR-MC-131 | Assign corrective actions, deadlines and required completion evidence. | REINTERPRETED |
| UR-MC-132 | Request reinspection before marking rejected work accepted. | RETAINED / SCOPED |
| UR-MC-133 | Log work delays, supplier problems, site access blockers and safety observations. | RETAINED / SCOPED |
| UR-MC-134 | Assign an issue owner and track investigation, response and closure. | RETAINED / SCOPED |
| UR-MC-135 | View project progress reports with reported versus accepted milestones. | REINTERPRETED |
| UR-MC-136 | Escalate urgent safety or technical matters to an authorised competent person. | RETAINED / SCOPED |
| UR-MC-137 | Check milestone completion, pending inspections and unresolved defects. | RETAINED / SCOPED |
| UR-MC-138 | Compile final drawings, certificates, manuals, warranties and concealed-services evidence. | RETAINED / SCOPED |
| UR-MC-139 | Prepare a location/work-item-indexed handover record for the owner. | REINTERPRETED |
| UR-MC-140 | Reconcile contractor costs, changes, invoices and recorded payments at closure. | RETAINED / SCOPED |
| UR-MC-141 | Submit handover package and final completion documents to the Project Owner app. | RETAINED / SCOPED |
| UR-MC-142 | Record owner handover acknowledgement and outstanding obligations. | RETAINED / SCOPED |
| UR-MC-143 | Archive completed projects without deleting historical approval and audit records. | RETAINED / SCOPED |
| UR-MC-144 | Allow authorised retrieval of the final specification, warranty and project history. | RETAINED / SCOPED |
| UR-MC-145 | Use a role- and project-specific dashboard showing pending actions and last update time. | REINTERPRETED |
| UR-MC-146 | Notify responsible users about assigned tasks, changed instructions and blocked work. | RETAINED / SCOPED |
| UR-MC-147 | Notify about tender invitations, tender quotation deadlines and owner decisions. | RETAINED / SCOPED |
| UR-MC-148 | Notify about supplier delays, material shortages and invoice exceptions. | RETAINED / SCOPED |
| UR-MC-149 | Search authorised projects, records, documents, tasks and transactions. | REINTERPRETED |
| UR-MC-150 | Export permitted project, attendance, procurement, financial and handover reports. | REINTERPRETED |
| UR-MC-151 | Show audit history for important approvals, access changes and record revisions. | REINTERPRETED |
| UR-MC-152 | Show upload/save failures and support retry without duplicate high-impact transactions. | REINTERPRETED |
| UR-MC-153 | Enforce access checks for web screens, APIs, exports and protected file downloads. | RETAINED / SCOPED |
| UR-MC-154 | Provide clear validation, units and currency labels for operational forms. | RETAINED / SCOPED |
| UR-MC-155 | Maintain separate Architectural, Structural and QS document categories in every project library. | REINTERPRETED |
| UR-MC-156 | Register each document with title, discipline, document type, originating professional/name, reference code, issue date, revision, project and linked work items. | RETAINED / SCOPED |
| UR-MC-157 | Upload and preview architectural plans, elevations, sections, room layouts, finishes schedules and design notes supplied by the architect/designer. | RETAINED / SCOPED |
| UR-MC-158 | Upload and preview structural drawings, structural calculation/review reports where supplied, reinforcement details and related technical notes. | RETAINED / SCOPED |
| UR-MC-159 | Upload and preview QS BOQs, quantity take-offs, estimates, cost summaries, valuations and approved variation assessments as appropriate to access rights. | REINTERPRETED |
| UR-MC-160 | Distinguish Draft, Under Review, Approved for Sharing, Published, Superseded and Withdrawn document states; retain immutable history of prior versions. | RETAINED / SCOPED |
| UR-MC-161 | Record design review responsibility, external professional review/approval evidence and relevant date without automatically asserting technical approval. | REINTERPRETED |
| UR-MC-162 | Choose explicitly which document/version is visible to the Project Owner mobile app, with audience and permission controls. | REINTERPRETED |
| UR-MC-163 | Publish approved-for-sharing documents to the linked owner project in a timely server-backed update and show publication timestamp and latest-version badge. | RETAINED / SCOPED |
| UR-MC-164 | Notify the Project Owner when a new authorised drawing, BOQ or revision is published; provide mobile preview/download according to access rights. | REINTERPRETED |
| UR-MC-165 | Allow the Project Owner to view version, category, issue date, document description and responsible originator, and raise project-linked questions or acknowledgement. | RETAINED / SCOPED |
| UR-MC-166 | Capture owner comments/acknowledgements separately from formal owner approvals of selections, costs or changes; prevent comments from being mislabelled as design approval. | REINTERPRETED |
| UR-MC-167 | On revision, clearly flag superseded owner documents, preserve prior versions, notify affected internal users and record required acknowledgements. | RETAINED / SCOPED |
| UR-MC-168 | Restrict private QS working files, contractor margins, internal cost sheets and non-shareable design drafts from owner access unless explicitly authorised. | REINTERPRETED |
| UR-MC-169 | Provide search/filter by discipline, document status, revision, author, date and related work item; log viewing, downloading, publishing and withdrawal events. | RETAINED / SCOPED |
| UR-MC-170 | When a document changes agreed scope, route it through change-impact assessment and necessary client/technical/internal approvals before site implementation. | REINTERPRETED |
| UR-MC-171 | Support owner-facing document access errors, missing file recovery and explicit unpublished status rather than showing an obsolete file as current. | REINTERPRETED |
| UR-MC-173 | Create role-targeted instructions, announcements, task comments and document clarification requests; show sender, recipient, time and linked record. | REINTERPRETED |
| UR-MC-175 | Allow Site Supervisor to submit daily plans, worker attendance, daily site reports, material requests, goods receipt and damage/shortage evidence, and blocker escalations; only PM can convert a material request into procurement. | REINTERPRETED |
| UR-MC-179 | Show one Main Contractor approval inbox containing internal requests grouped by assigned project, origin role, type, urgency and pending time. | REINTERPRETED |
| UR-MC-180 | For each internal approval request show exact scope, version, reason, photos/attachments, requested quantity or cost, impact, requester and permitted approver. | REINTERPRETED |
| UR-MC-181 | Enable approve, reject, return for clarification and request revision actions with mandatory reason where appropriate and immutable decision history. | REINTERPRETED |
| UR-MC-182 | Require internal approval of material purchase, extra work and project expenditure before the consequential order or authorised instruction is issued. | REINTERPRETED |
| UR-MC-183 | Route changes affecting agreed client scope, price, selection or owner commitments to the Project Owner mobile approval workflow in addition to internal review. | REINTERPRETED |
| UR-MC-184 | Record qualified technical approval/review separately for relevant structural or specialist work; a Main Contractor internal approval must not substitute for certification. | REINTERPRETED |
| UR-MC-185 | Notify affected internal users of assignment, response, approval, rejection, changed instruction, due date and blocked work; track read versus acknowledged states. | REINTERPRETED |
| UR-MC-186 | Block stale-version approvals and prevent completion or procurement actions from using withdrawn or unapproved instructions. | RETAINED / SCOPED |
| UR-MC-187 | Record communication and approval audit trails with sender/actor, project, item, action, timestamp, decision version and any supporting evidence. | RETAINED / SCOPED |
| UR-MC-188 | Provide an escalation and overdue-action view for unanswered internal requests, unresolved technical questions and approval-dependent tasks. | REINTERPRETED |
| UR-MC-190 | Review, clarify, approve or reject staff material requests with a reason and notify their original requester. | REINTERPRETED |
| UR-MC-191 | Keep supplier marketplace browsing and supplier identity/quote commercial details accessible only to the Main Contractor / Project Manager. | SUPERSEDED LITERAL |
| UR-MC-192 | Ensure only Main Contractor may create and send a supplier RFQ from an approved material request; staff cannot initiate supplier-side transactions. | SUPERSEDED LITERAL |
| UR-MC-193 | Ensure only Main Contractor may compare supplier quotations, choose the supplier and confirm exact quote version, specification and amount. | SUPERSEDED LITERAL |
| UR-MC-194 | Ensure only Main Contractor may create, sign off, issue, revise or cancel purchase orders, including handling supplier-proposed changes. | REINTERPRETED |
| UR-MC-195 | Automatically notify the assigned Site Supervisor of permitted incoming delivery information without exposing supplier quote prices or payment details. | REINTERPRETED |
| UR-MC-196 | Allow only the assigned Site Supervisor to record arrival and inspect receipts by PO line, with accepted/rejected/damaged/outstanding quantities and photos. | RETAINED / SCOPED |
| UR-MC-197 | Expose submitted receipt records to PM for review and exception follow-up, with controlled corrections requiring audit history rather than silent edits. | RETAINED / SCOPED |
| UR-MC-198 | Allow only Main Contractor to authorise supplier replacements, returns, substitutions, credits and PO amendments after inspecting site receipt evidence. | REINTERPRETED |
| UR-MC-199 | Allow only Main Contractor to review invoice-to-PO-to-accepted-receipt matching, resolve discrepancies and record supplier payment references. | REINTERPRETED |
| UR-MC-200 | Make staff material request lifecycle visible to its submitter (Submitted, Clarification Required, Approved, Rejected, Ordered, Partially Received, Fulfilled) without exposing restricted supplier financial data. | REINTERPRETED |
| UR-MC-201 | Enforce purchasing and receiving permissions server-side for all endpoints, file downloads, dashboard counts, search results and exports. | RETAINED / SCOPED |
| UR-MC-202 | Preserve full links from originating staff material request to PM approval, supplier quotation, PO, Supervisor receipt, invoice and payment record. | REINTERPRETED |
| UR-MC-203 | Show PM a consolidated view of pending staff material needs, awaiting approval, order status, receipt exceptions and supplier invoices across company projects. | REINTERPRETED |

## Appendix B — Evidence, source boundary and version checks

| Evidence | Verified use in this document / limit |
| --- | --- |
| 03_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.1.docx | Original 192 UR-MC numbered entries and role/source journey intent. |
| 04_Site_Supervisor_URS_User_Journeys_Restricted_Web_v2.1.docx | Invitation-based Supervisor role; assigned projects; attendance/reports; physical receipt authority. |
| BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md | Mandatory Google Owner/Contractor; full UI delivery scope; tender, payment, AI, quality and exclusions. |
| BuildZync_Project_Owner_URS_User_Journeys_Mobile_UX_v2.2_Final_Corrected.md | Owner-side dual sign, claim, publication, defect, handover, Google and private link gap. |
| BuildZync_Contractor_UI_UX_Architecture_Handover_CORRECTED_v2.1.md | All 31 final CON-SCR and 58 CON-UC, 15 current workflows and source-named UI controls. |
| 06_Master_End_to_End_Journeys_Workflows_Statuses_v2.1.docx | Cross-role state distinctions not superseded by final corrected UI/BRD. |
| 07_IA_Permissions_Conceptual_Data_Traceability_v2.1.docx | Role and project isolation; old conceptual tables not final physical schema. |
| BuildZync_Final_Corrected_Shared_API_Contract_Developer_Guide_v2.3.md | 264 current route operations and AI mapping; no claim Google endpoints are already complete. |
| BuildZync_Final_Corrected_Database_Tables_and_ER_v3.1_AI_Ready.md | 94 candidate physical tables/AI additions; pending Google identity and monetary alignment. |

## Appendix C — Review and acceptance sign-off register

| Reviewer / team | Review decision | Evidence required |
| --- | --- | --- |
| Product Owner / Product Lead | Pending sign-off | Mandatory UI scope and feature-gate decisions confirmed. |
| Contractor PM business reviewer | Pending sign-off | Tender, BOQ, planning, procurement, site operations and accounting flow validated. |
| Site Supervisor / Field operations | Pending sign-off | Assignment, receipts/GRN, crew privacy and daily-report evidence validated. |
| Owner App / Admin representatives | Pending sign-off | Cross-client publication, sign, selections, payments, verification and privacy mapping validated. |
| Backend/DB/Auth/AI Engineering | Pending sign-off | API/DB auth/money/roles, model privacy, tests and deployment decisions recorded. |
| QA / Security / Legal | Pending sign-off | Role-negative, tenant isolation, Google linking, evidence handling and legal terms accepted. |

## Appendix D — Complete 58 UI use-case source action, expected result and acceptance details

The compact matrix in Section 8 is for navigation. This appendix retains the corrected UI handover's **complete source action/data/expected outcome/acceptance text**, without abbreviating acceptance conditions. As with every source UI row, any historical demo-state transition is interpreted as a server-authorised operation subject to the corrections in this document.

| Use-case ID | Source screens / actor | Full source action / data / goal | Source expected state and acceptance condition |
| --- | --- | --- | --- |
| CON-UC-001 | CON-SCR-001; Public / All | Action: Filter category, Click View Portfolio & Reviews; Data: Verified ContractorOrganization list, portfolioItems, reviews; Purpose: Public discovery of CIDA-verified contractors | Expected: Opens Portfolio & Reviews modal; filters directory grid; Acceptance: Only Verified firms shown; modal renders portfolio & reviews accurately. |
| CON-UC-002 | CON-SCR-002; Public / Unauthenticated | Action: Enter loginEmail & loginPassword, Click Sign In (or Google account); Data: loginEmail, loginPassword, rememberDevice; Purpose: Multi-role authentication (WF-01) | Expected: Authenticates user and redirects to role landing screen (or CON-SCR-006); Acceptance: Valid credentials route ContractorPM → /contractor/dashboard, SiteSupervisor → /supervisor/dashboard. |
| CON-UC-003 | CON-SCR-003; Public / Unauthenticated | Action: Fill firm details & submit Register & Send OTP; Data: regName *, regEmail *, regLegalName *, regPhone, regDistrict, regPassword *; Purpose: New contracting firm registration (WF-01) | Expected: Creates Unverified org & user, transitions to mode=otp (CON-SCR-004); Acceptance: Rejects duplicate email or mismatched passwords; dispatches 6-digit OTP. |
| CON-UC-004 | CON-SCR-004; Newly Registered ContractorPM | Action: Enter 6 digits (123456), Click Verify Email & Enter Workspace; Data: otpDigits[0..5], correctedOtpEmail; Purpose: Email ownership verification (WF-01) | Expected: Marks email verified and routes to /contractor/verification (CON-SCR-010); Acceptance: 45s resend cooldown enforced; valid code unlocks workspace. |
| CON-UC-005 | CON-SCR-005; Public / Unauthenticated | Action: Enter email, 6-digit recovery OTP, and new password; Data: resetEmail *, resetOtp *, resetNewPw *, resetConfirmPw *; Purpose: Self-service password recovery | Expected: Updates password, increments tokenVersion, returns to mode=signin; Acceptance: Requires matching password (>=6 chars) and valid recovery code. |
| CON-UC-006 | CON-SCR-006; SiteSupervisor, SiteEngineer | Action: Enter new private password (>=8 chars) & confirm; Data: forceNewPw *, forceConfirmPw *; Purpose: Mandatory 1st-login credential hardening | Expected: Sets mustChangePassword = false, rotates tokenVersion, routes to /supervisor/dashboard; Acceptance: Blocks workspace access until temporary password is replaced. |
| CON-UC-007 | CON-SCR-007; Invited SiteSupervisor / SiteEngineer | Action: Open /staff-invite/:token, enter name/phone/password, click Activate Account; Data: token, inviteFullName *, invitePhone, invitePassword *; Purpose: Tokenised staff onboarding | Expected: Marks invite Accepted, provisions user with assigned projects, signs in; Acceptance: Displays error banner if token is invalid, expired, or already accepted. |
| CON-UC-008 | CON-SCR-008; All Authenticated Roles | Action: Attempt to open restricted route or suspended workspace; Data: org.status, org.suspensionReason, currentRole, :projectId; Purpose: Guard enforcement (contractorShellGuard, projectScopeGuard, contractorPmOnlyGuard) | Expected: Renders suspended, project, or denied guard screen with recovery button; Acceptance: Suspended orgs can only open Verification, Settings, or Notifications. |
| CON-UC-009 | CON-SCR-009, CON-SCR-025; ContractorPM (009), SiteSupervisor/Engineer (025) | Action: View dashboard, Click project card or quick action; Data: Active projects, open tenders, staff/issues counts, assigned sites; Purpose: Role-tailored operational & commercial situational awareness | Expected: Displays live computed KPIs and project cards; Acceptance: CON-SCR-009 shows contract values to PM; CON-SCR-025 shows zero commercial data to Supervisor. |
| CON-UC-010 | CON-SCR-009, CON-SCR-017; ContractorPM | Action: Inspect Physical vs Financial progress; Click Action Queue item; Data: physicalProgressPercent, financialProgressPercent, pending agreements/claims/tenders; Purpose: Executive exception management | Expected: Deep-links directly to pending agreement, bank verification, or tender; Acceptance: Action queue item disappears immediately once underlying action is completed. |
| CON-UC-011 | CON-SCR-010; ContractorPM | Action: Upload cover image (<=5MB), edit profile fields, click Save Public Profile; Data: coverImageUrl, tradingName *, experienceYears, locationSummary, bio, selectedCats, headOfficeAddress *; Purpose: Public directory branding management (WF-01) | Expected: Updates ContractorOrganization and live public card on CON-SCR-001; Acceptance: Validates image MIME/size (<=5MB) and required trading name / address. |
| CON-UC-012 | CON-SCR-010; ContractorPM | Action: Select category, upload BRN/CIDA/TIN PDFs (<=10MB), click Submit Verification Package; Data: uploadDocType, documents[] (1–3 files), caseNumber; Purpose: CIDA & BRN business compliance submission (WF-01) | Expected: Transitions org.status to UnderVerificationReview; Acceptance: Requires at least 1 uploaded document; previews via DocumentPreviewModalComponent. |
| CON-UC-013 | CON-SCR-010; ContractorPM | Action: Enter appeal rationale, attach rectified evidence, click Submit Formal Appeal & Re-Verify; Data: appealStatement *, documents[]; Purpose: Suspension / Rejection appeal workflow (WF-01) | Expected: Transitions org.status to AppealSubmitted and notifies Platform Admin; Acceptance: Appeal textarea appears & is required when status is Rejected, Suspended, or VerificationRevoked. |
| CON-UC-014 | CON-SCR-010; ContractorPM | Action: Add/remove completed showcase project (Save to Public Profile); inspect verified Owner reviews; Data: pfTitle *, pfCategory, pfYear, pfSize, pfDesc, pfImage, reviews[]; Purpose: Contractor credibility showcase | Expected: Appends/removes ContractorPortfolioItem and syncs to CON-SCR-001 modal; Acceptance: Reviews are read-only verified records; portfolio items require title & photo <=5MB. |
| CON-UC-015 | CON-SCR-011, CON-SCR-026; ContractorPM (011), SiteSupervisor/Engineer (026) | Action: Filter by tab or search query; click Open Workspace →; Data: Project cards, origin badges, ownerLinked status, progress bars; Purpose: Multi-project portfolio navigation | Expected: Filters grid in real time and navigates to /contractor/projects/:id or /supervisor/sites/:id; Acceptance: Non-PM sees only assigned projects. |
| CON-UC-016 | CON-SCR-011; ContractorPM (Verified) | Action: Click + Create Private Project, fill form & cover photo, click Create Project & Proceed to Owner Link; Data: newTitle *, newCategory, newDistrict *, newAddress, newEstimateLkr, newSize, newScope, newCoverDataUrl; Purpose: Contractor-initiated private project setup (WF-05) | Expected: Creates ContractorInitiated project (status = 'DraftPrivate', ownerLinked = false) and opens Drawer 2; Acceptance: Blocked if contractor is not Verified; requires title and district. FEATURE-GATED: verified Owner-side linking not yet approved. |
| CON-UC-017 | CON-SCR-011, CON-SCR-017; ContractorPM | Action: Enter Owner Name & Email, click Send Invitation Email; Owner links account; Data: ownerInviteName *, ownerInviteEmail *, ownerInviteNote, ownerLinked; Purpose: Cross-app Project Owner linking (WF-05, XAPP-05) | Expected: Transitions project to OwnerInvitationSent → Active (ownerLinked = true), unlocking CON-SCR-017 tabs; Acceptance: Execution tabs on CON-SCR-017 remain locked while ownerLinked === false. FEATURE-GATED: verified Owner-side linking not yet approved. |
| CON-UC-018 | CON-SCR-012; ContractorPM | Action: Filter inbox, select invitation, inspect scope/budget/duration, preview attached tender PDFs; Data: TenderInvitation (origin, targetBudgetLkr, preferredDurationMonths, attachments[]); Purpose: Tender & direct request evaluation (WF-02, XAPP-02) | Expected: Displays 4-step lifecycle stepper and full tender brief; Acceptance: Undisclosed budgets render Blind Tender (Undisclosed). |
| CON-UC-019 | CON-SCR-012; ContractorPM | Action: Click Acknowledge Addendum vN; Click Accept Invitation or Decline (with declineReasonText *); Data: addendumAcknowledged, declineReasonText *; Purpose: Tender response & addendum governance (WF-02) | Expected: Accepted unlocks Step 2 BOQ Composer; Declined closes invitation and notifies Owner; Acceptance: Cannot submit quote while addendumVersion && !addendumAcknowledged; decline requires reason. |
| CON-UC-020 | CON-SCR-012; ContractorPM | Action: Add/edit BOQ lines, toggle Unpriced (amountLkr = null), add inclusions/exclusions, click Save Draft; Data: quoteDurationMonths, quoteStart, quoteEndDate, quoteValidity, draftLines[], inclusions[], exclusions[]; Purpose: BOQ quotation drafting (WF-03) | Expected: Saves Quotation in Draft state and calculates TOTAL QUOTED SUM dynamically; Acceptance: Unpriced lines show amber warning badge and exclude amount from sum. |
| CON-UC-021 | CON-SCR-012; ContractorPM | Action: Validate dates & priced lines, click Submit Quotation to Owner; Data: Priced draftLines, valid quoteValidity >= today & quoteEndDate > quoteStart; Purpose: Formal BOQ quotation submission (WF-03, XAPP-03) | Expected: Transitions Quotation.status to Submitted (v1) and notifies Owner Mobile App; Acceptance: Blocks submission if total sum is 0, validity date is past, or addendum is unacknowledged. |
| CON-UC-022 | CON-SCR-012; ContractorPM | Action: Adjust BOQ line rates/scope after Owner feedback, click Submit Revision v{{ version + 1 }}; Data: Updated draftLines[], incremented version; Purpose: Commercial negotiation & quote revisioning (WF-03) | Expected: Increments quotation version (v2, v3), sets status = 'Submitted', notifies Owner; Acceptance: Preserves clarification history tagged by quote version. |
| CON-UC-023 | CON-SCR-012; ContractorPM | Action: Type technical/commercial query and click Send Query; Data: invitationId, clarificationText *, quoteVersion; Purpose: Pre-contract tender clarification (WF-03) | Expected: Appends version-tagged message ([Quote vN]) visible on Owner Mobile App; Acceptance: Requires non-empty message text. |
| CON-UC-024 | CON-SCR-012; ContractorPM | Action: Preview contract PDF, click Confirm & Activate Project (or Return for Amendment with reason); Data: agreementId, contractorConfirmed, ownerConfirmed, agreementReturnReason *; Purpose: Dual-confirmation digital contract execution (WF-04, XAPP-04) | Expected: When both Contractor and Owner confirm, sets DualConfirmed and activates Project (status = 'Active'); Acceptance: Project only activates when both contractorConfirmed and ownerConfirmed are true. |
| CON-UC-025 | CON-SCR-013; ContractorPM | Action: Fill supervisor details, generate temp password, select assigned projects, click Create Supervisor & Send Login Email; Data: supName *, supEmail *, supPhone, supTempPassword *, supScope, selectedProjIds *; Purpose: Field staff credential provisioning | Expected: Creates SiteSupervisor account (mustChangePassword = true), assigns selected sites, shows credential banner; Acceptance: Requires at least 1 assigned project; enforces password change on 1st login (CON-UC-006). Engineer role enrollment/privileges not inferred. |
| CON-UC-026 | CON-SCR-013; ContractorPM | Action: Inspect assigned sites per supervisor; click Resend Temp Password; Data: userId, assignedUserIds; Purpose: Field team access administration | Expected: Re-displays temporary credential banner and resets mustChangePassword = true; Acceptance: Matrix accurately reflects all active user-to-project bindings. Engineer role enrollment/privileges not inferred. |
| CON-UC-027 | CON-SCR-013; ContractorPM | Action: Click Revoke Access, enter mandatory audit reason (>=5 chars), confirm; Data: userId, projectId, auditReason *; Purpose: Audited access revocation & session invalidation | Expected: Removes user from project.assignedUserIds, increments user.tokenVersion, logs audit event; Acceptance: Modal Confirm button remains disabled until audit reason is >= 5 characters. Engineer role enrollment/privileges not inferred. |
| CON-UC-028 | CON-SCR-014; ContractorPM | Action: Filter/search clients, select client, preview Signed Agreement PDF or jump to Finance / Chat / Workspace; Data: Aggregated client contract value, verified cash received, pending claims, client projects; Purpose: Client relationship & multi-project portfolio inspection | Expected: Updates right-hand inspector with client's cumulative financials and project links; Acceptance: Strictly restricted to ContractorPM. |
| CON-UC-029 | CON-SCR-015; All Authenticated Roles | Action: Open notification drawer/page, click Open → on alert, or click Mark All Read; Data: Role-filtered AppNotification list, read boolean, resolveNotificationRoute; Purpose: Context-aware alert triage & deep-linking | Expected: Marks notification read, decrements unread counter badge, navigates to exact target route & tab; Acceptance: Non-PM users never receive commercial/financial notifications. |
| CON-UC-030 | CON-SCR-016; All Authenticated Roles | Action: Switch Preferred UI Language; inspect tokenVersion and governance policies; Data: preferredLanguage, tokenVersion, AuditLogEntry[]; Purpose: Account localization & security governance | Expected: Updates user.preferredLanguage in store and emits confirmation toast; Acceptance: Displays current security tokenVersion accurately. |
| CON-UC-031 | CON-SCR-017, CON-SCR-027; ContractorPM, SiteEngineer, SiteSupervisor (Assigned) | Action: Open project workspace, switch between permitted operational/commercial tabs; Data: ConstructionProject, visibleTabs(), canAccessProject(); Purpose: Role-scoped single-project command center | Expected: Renders 7 tabs for ContractorPM vs 5 non-financial tabs for SiteEngineer/SiteSupervisor; Acceptance: Unassigned project IDs redirect immediately to /restricted/project/:projectId. |
| CON-UC-032 | CON-SCR-018; ContractorPM | Action: Click + Add Milestone, enter msTitle *, msPhase, msDate *, click Save Milestone; Data: projectId, msTitle *, msPhase, msDate *; Purpose: WBS baseline planning (WF-06) | Expected: Appends new ProjectMilestone card to WBS list and selects it; Acceptance: Restricted to ContractorPM; requires title and target date. |
| CON-UC-033 | CON-SCR-018, CON-SCR-028; ContractorPM, SiteEngineer (Assign); SiteSupervisor (Ack/Block) | Action: PM/Engineer assigns child task; Supervisor clicks Acknowledge Instruction or Flag Blocker (blockerType, blockerReason); Data: inlineTaskTitle *, inlineTaskAssignee, inlineTaskDue, inlineTaskInstruction, blockerType, blockerReason; Purpose: Field task dispatch, acknowledgment & blocker escalation (WF-06) | Expected: Transitions task NotStarted → InProgress (or Blocked with red alert banner on CON-SCR-018); Acceptance: Blocked task displays blocker category & reason on PM's WBS view. |
| CON-UC-034 | CON-SCR-028, CON-SCR-018; SiteSupervisor (Complete), ContractorPM (Approve Gate) | Action: Supervisor uploads verification photos & completes task; PM inspects photos in Lightbox and approves or returns; Data: verificationPhotos[] * (>=1), completionNote, publishedToOwner; Purpose: Two-tier photo-backed progress verification & Owner publication (WF-10, XAPP-06) | Expected: Supervisor completion sets Completed (Awaiting PM Review); PM approval sets publishedToOwner = true and updates Physical Progress %; Acceptance: Supervisor cannot complete task without >=1 photo; Owner Mobile App only sees tasks where publishedToOwner === true. |
| CON-UC-035 | CON-SCR-018; ContractorPM | Action: Click + Create Rectification Sub-Task & dispatch to Supervisor; reply in Task Client Chat; click Mark Issue Resolved; Data: ownerIssueNote, rectTaskTitle *, rectTaskAssignee, rectTaskInstruction *, taskChatDraft; Purpose: Owner-reported defect triage & rectification workflow (WF-14, XAPP-06) | Expected: Creates child WorkTask (RECTIFICATION TASK badge), sets ownerIssueStatus = 'RectificationAssigned' → 'Resolved'; Acceptance: Rectification task links to parent task and routes to Supervisor's task queue. |
| CON-UC-036 | CON-SCR-018 (app-tasks-rfis-tab); ContractorPM, SiteEngineer | Action: Log new Technical RFI (rfiSubject *, rfiQuestion *), post engineering answer, or Escalate to Owner; Data: rfiSubject *, rfiQuestion *, rfiAnswer, dependencies[]; Purpose: Technical query resolution & schedule dependency validation | Expected: Updates RFI status (Open → Answered / EscalatedToOwner) and blocks circular task dependencies; Acceptance: Rejects circular task dependency chains. |
| CON-UC-037 | CON-SCR-029, CON-SCR-019; SiteSupervisor (Upload), ContractorPM (Verify & Purge) | Action: Supervisor uploads morning group photo; PM inspects photo in Lightbox and clicks Verify & Lock Attendance (Auto-Delete Photo) or Flag Discrepancy; Data: groupPhotoUrl *, musterNote, status, photoPurged, flagReason; Purpose: Remote morning muster verification with privacy auto-purge (WF-07) | Expected: Verifying sets status = 'Verified', deletes groupPhotoUrl = undefined, and sets photoPurged = true; Acceptance: Group photo is permanently purged from state immediately upon PM verification. |
| CON-UC-038 | CON-SCR-019, CON-SCR-029; ContractorPM (review/rates), SiteEngineer (assigned read-only), SiteSupervisor (worker register and attendance entry) | Action: Register labourer; mark daily attendance (8h/4h/Absent); enter mandatory Audit Note when amending saved attendance; Data: workerName *, workerTrade, workerRate [PM Only], AttendanceRecord.status, correctionReason * (on edit); Purpose: Daily site labour muster & wage accrual (WF-07) | Expected: Records daily attendance, calculates accrued shift wage (hidden from non-PM), feeds Finance Salary Pool (CON-SCR-021); Acceptance: Wage rates (LKR) and Est. Day Wages KPI strictly hidden from non-PM; retroactive edits blocked without Audit Note. |
| CON-UC-039 | CON-SCR-030, CON-SCR-019; SiteSupervisor, SiteEngineer (Submit); ContractorPM (Inspect) | Action: Select date & weather, enter workforceCount, summary *, safetyNotes, attach up to 4 photos, click Submit Daily Site Report; Data: reportDate, weather, workforceCount, summary *, safetyNotes, photoUrls[]; Purpose: Chronological site diary & weather/safety logging (WF-07) | Expected: Appends DailyReport card to project feed with clickable Lightbox photos; Acceptance: Requires non-empty work summary; photos open in Lightbox on CON-SCR-019. |
| CON-UC-040 | CON-SCR-020, CON-SCR-030; ContractorPM, SiteEngineer, SiteSupervisor | Action: Fill mrItem *, mrCategory, mrStage, mrQty *, mrUnit, mrIsFinish, click Submit; PM clicks Submit Spec to Owner (for standard items); Data: mrItem *, mrCategory, mrStage, mrQty *, mrUnit, isFinishMaterial; Purpose: Field material requisition & standard specification sign-off (WF-08) | Expected: Creates MaterialRequisition in Stage 1 (Pending → SpecSubmittedToOwner); Acceptance: Separates FINISH / OWNER CHOICE items from STANDARD MATERIAL items. |
| CON-UC-041 | CON-SCR-020; ContractorPM | Action: Click Curate Options, enter 2–4 catalog options (label *, brand *, unitPriceLkr *, photo, recommended toggle), click Publish Options to Owner Mobile App; Data: curateOptions[] (2–4 items), selectedOptionId; Purpose: Finish material catalog curation & Owner Mobile App selection (WF-08, XAPP-07) | Expected: Sets mr.status = 'OptionsCurated'; displays OWNER SELECTED ON MOBILE APP badge once Owner chooses; Acceptance: Requires at least 2 valid options; non-PM roles cannot curate options. |
| CON-UC-042 | CON-SCR-020; ContractorPM | Action: Click Request Material Advance Claim (or Order on Contractor Credit), click Verify Bank Credit & Acknowledge Payment, then click Create Vendor PO; Data: advancePaymentStatus, ownerTransferRef, receiptNumber, poVendorId *, poUnitPrice *; Purpose: Material advance settlement & supplier PO dispatch (WF-08, XAPP-07) | Expected: Issues official receipt (REC-...) on bank verification and generates PurchaseOrder (status = 'Issued'); Acceptance: PO unit prices and totals (Total (PM Only)) are strictly hidden from SiteEngineer & SiteSupervisor. |
| CON-UC-043 | CON-SCR-020, CON-SCR-030; SiteSupervisor (create physical GRN), ContractorPM (review/resolve), SiteEngineer (read only if assigned) | Action: Enter grnNoteRef *, grnReceivedQty *, grnCondition (Good/Damaged/ShortDelivery), upload delivery photo, click Confirm Gate Receipt (GRN); Data: poId, grnNoteRef *, grnReceivedQty *, grnCondition, photoUrls[], discrepancyResolved; Purpose: Site gate delivery inspection & discrepancy governance (WF-09) | Expected: Logs GoodsReceiptNote, updates PO delivery status, queues for supplier payment in CON-SCR-021; Acceptance: Damaged or ShortDelivery flags PO as Discrepancy and exposes Resolve Discrepancy to ContractorPM. |
| CON-UC-044 | CON-SCR-021; ContractorPM Only | Action: Inspect Revised Contract Value, Verified Cash, Actual Cost + Accrued, Net Margin, and Stage-by-Stage Budget utilization bars; Data: revisedContractValue, paidClaimsTotal, totalCommittedAndSpentLkr, projectedMarginLkr, stageCostSummary(); Purpose: Real-time project commercial & margin control | Expected: Displays live calculated stage spend vs baseline budget across all 4 construction stages; Acceptance: Entire CON-SCR-021 tab is strictly hidden from SiteEngineer & SiteSupervisor. |
| CON-UC-045 | CON-SCR-021; ContractorPM Only | Action: Select unpaid worker shifts, click Request Labour Draw from Owner or Mark Paid to Crew Internally & Post to Ledger; Data: selectedAttendanceIds[], unpaidSalaryPoolTotalLkr; Purpose: Accrued workforce wage settlement (WF-11) | Expected: Marks shifts salaryPaid = true (paidBatchRef), posts Labour entry to Expense Ledger (or creates WorkforceSalary Owner claim); Acceptance: Prevents double-paying shifts already marked Paid. |
| CON-UC-046 | CON-SCR-021; ContractorPM Only | Action: Compose & submit claim (MilestoneStage/MaterialAdvance/WorkforceSalary); inspect Owner bank slip on PaidByOwner claim and click Verify Bank Credit & Issue Official Receipt; Data: claimCategory, claimStage, claimTitle *, claimAmount *, ownerTransferRef, receiptNumber; Purpose: Owner payment claim lifecycle & bank reconciliation (WF-11, XAPP-08) | Expected: Transitions Submitted → PaidByOwner → PaymentVerified, generates REC-... receipt, moves to PAYMENT_HISTORY, updates financialProgressPercent; Acceptance: Financial progress & Verified Cash KPI only increment after PM clicks Verify Bank Credit. |
| CON-UC-047 | CON-SCR-021; ContractorPM Only | Action: Log machinery hire (+1 Day, Pay & Close Rental), disburse supplier GRN payment (Disburse Payment drawer), or record manual disbursement; Data: machName *, machDailyRate *, machDays *, grnId, expCategory, expPayee *, expDesc *, expAmount *; Purpose: Site machinery, supplier GRN, and overhead disbursement accounting | Expected: Marks machinery/GRN paid and appends chronological ProjectExpenseEntry to ledger, updating ACTUAL COST + ACCRUED; Acceptance: Category filter pills filter the expense ledger instantaneously. |
| CON-UC-048 | CON-SCR-022, CON-SCR-030; ContractorPM, SiteEngineer (Upload/Tech Check); ContractorPM (Publish/Withdraw); SiteSupervisor (Read-Only 030) | Action: Upload new sheet or revision (v1.0, v2.0), click Tech Check, click Publish to Owner (or Withdraw), preview/download sheet; Data: docTitle *, docCategory, docRev *, file, technicallyVerified, status, versions[]; Purpose: Controlled engineering document & revision governance (WF-13, XAPP-09) | Expected: Registers revision in versions[], transitions Draft → Verified → Published (or Withdrawn); Acceptance: Only ContractorPM can Publish to Owner or Withdraw; SiteSupervisor sees only published active sheets on CON-SCR-030. |
| CON-UC-049 | CON-SCR-022; ContractorPM, SiteEngineer, SiteSupervisor | Action: Select document row, inspect revision history, type markup note (docCommentText), click Post Note; Data: selectedDocId, docCommentText *; Purpose: Sheet-specific technical markup & clarification logging (WF-13) | Expected: Appends timestamped note to the selected drawing's clarification thread; Acceptance: Preserves full revision history preview links (v1.0, v2.0). |
| CON-UC-050 | CON-SCR-017, CON-SCR-030; ContractorPM (Both Channels); SiteEngineer, SiteSupervisor (InternalTeam Only) | Action: Open chat drawer, select channel, type message (chatInput), press Enter or click Send; Data: projectId, chatChannel, chatInput *; Purpose: Role-segregated project communication | Expected: Appends message bubble to active channel and notifies recipients; Acceptance: Owner – Contractor (Mobile App) channel is strictly hidden from SiteEngineer & SiteSupervisor. |
| CON-UC-051 | CON-SCR-023; ContractorPM Only | Action: Enter varTitle *, varCost * (LKR), varDays *, varNotes, click Submit Variation for Owner Approval; Data: varTitle *, assessedCostImpactLkr, assessedScheduleDays, status, appliedToBaseline; Purpose: Scope variation proposal, Owner approval & single baseline adjustment (WF-12, XAPP-10) | Expected: Creates VariationOrder (Assessed); upon Owner approval (Approved), adds cost & days to baseline once (appliedToBaseline = true); Acceptance: Entire CON-SCR-023 tab hidden from non-PM; appliedToBaseline prevents double-counting. |
| CON-UC-052 | CON-SCR-018, CON-SCR-024; ContractorPM, SiteEngineer | Action: Inspect supervisor verification photos and quality checklist completion metrics; Data: verificationPhotos[], completedChecklist, checklistItems; Purpose: Quality assurance inspection prior to Owner publication & closeout (WF-10, WF-14) | Expected: Unlocks Owner publication (018) and closeout readiness (024); Acceptance: Substandard task work can be returned via Rectify & Resubmit. |
| CON-UC-053 | CON-SCR-018; ContractorPM, SiteSupervisor | Action: Complete rectification sub-task with photo proof (028), click Mark Issue Resolved (018); Data: parentTaskId, ownerIssueStatus, verificationPhotos[]; Purpose: Defect rectification closure (WF-14) | Expected: Transitions ownerIssueStatus from RectificationAssigned to Resolved; Acceptance: Resolves open issue counter on CON-SCR-009. |
| CON-UC-054 | CON-SCR-024; ContractorPM | Action: Review completed checklist count, warranty certificates, and as-built drawing sets; click Publish Handover to Owner; Data: handoverId, version, completedChecklist, warrantyDocuments, asBuiltDocuments; Purpose: Digital Handover Package publication (WF-15, XAPP-11) | Expected: Transitions HandoverPackage.status to Submitted and notifies Project Owner Mobile App; Acceptance: Button visible only to ContractorPM when status !== 'Acknowledged'. |
| CON-UC-055 | CON-SCR-024; ContractorPM | Action: Inspect Owner acceptance (Acknowledged) or return reason (Returned), rectify defects, and re-publish; Data: ho.status, ho.returnReason, project.status; Purpose: Formal closeout sign-off or defect return handling (WF-15, XAPP-11) | Expected: On Acknowledged, transitions Project to Completed; on Returned, displays danger banner and re-enables Publish Handover to Owner; Acceptance: Accurately reflects final closeout state across Portfolio (CON-SCR-011) and Client Directory (CON-SCR-014). |
| CON-UC-056 | CON-SCR-031; ContractorPM Only | Action: Calibrate base rate (LKR/sq.ft), overhead/margin %, mason/helper daily rates, upload/index past BOQ or Supplier Rate Card files (); Data: CompanyAiProfile, CompanyAiDocument[], strictly scoped to orgId; Purpose: Private firm AI calibration (Phase 1) | Expected: Persists company vault profile & indexed docs without exposing pricing data to rival firms or site staff; Acceptance: Rejects non-PM mutations (uploadTrainingDocument returns ok: false); Apex vault isolated from Ceylon vault. |
| CON-UC-057 | CON-SCR-012; ContractorPM Only | Action: Select Bid Strategy (CompetitiveWin / StandardVault / Conservative), toggle Unpriced fixture guard, click Generate Personalized BOQ Draft; Data: CompanyAiProfile, TenderInvitation, Project, GeneratedCompanyQuoteDraft; Purpose: Personalized multi-bidder BOQ drafting (Phase 1) | Expected: Auto-fills editable BOQ lines, duration, inclusions/exclusions & cost/margin breakdown tailored to firm DNA; Acceptance: Two firms (org_apex vs org_ceylon) bidding on same tender generate distinct totals & specs. |
| CON-UC-058 | CON-SCR-017, CON-SCR-018, CON-SCR-030; ContractorPM, SiteEngineer, SiteSupervisor | Action: Dictate/convert trilingual voice log (தமிழ்/සිංහල/EN), translate/formalize chat drafts, run AI Visual Pre-Check on task photos; Data: ParsedVoiceDailyLog, TranslatedChatResult, VisualMilestoneAssessment; Purpose: Post-Award Trilingual & Milestone Photo Readiness Co-Pilots (Phase 2) | Expected: Populates editable report/chat text; displays Milestone Readiness %, 4 visual checks & disclaimer (links directly to existing Rectification flow if < 80%); Acceptance: Zero LKR values emitted in Supervisor voice logs; zero separate Snag module created. |

---

*End of Contractor / PM URS v2.2 Final Corrected. This is a source-reconciled requirements document, not a finished software implementation.*