# Dev4 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Contractor PM Active Projects மற்றும் Site Supervisor workspace பணிகளின் தற்போதைய நிலை:

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M4–M8 Active Projects, Supervisor & Live Integration** (`#25`, `#27`, `#28`, `#36`, `#45`, `#53`) | **COMPLETED (Merged to `develop`)** | `buildzync-web-contractor` `develop` (`ba21593` / `#25`–`#36`, `a57b89b` / `#45`, `bb21ae6` / `#53`) | None | Clean `ng build` (`0` errors) on `develop` & post-active live fixes (`#45` `a57b89b`) | All Dev4 Active Projects (`CON-SCR-011..024`), Site Supervisor (`CON-SCR-025..030`), Staff Governance (`CON-SCR-013`), Live Render API integration (`#45`), and off-screen polling / document upload optimizations (`#53`) merged into `develop`; no active Dev4 tasks remain. |
| **CON-SCR-013** — Contractor Staff Management & Site Supervisor Access Governance (`CON-SCR-013`) | **COMPLETED** | `dev4` | Dev2 M4-03 / M4-09 Staff & Supervisor Scope Contracts | **670/670 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Fixed blank `/contractor/staff` route via `STAFF_ROUTES`. Full prototype fidelity matching `CON-SCR-013` ("Site Staff & Team Access"). Built reusable `ConfirmModalComponent` with mandatory reason validation ($\ge 5$ chars). Built `StaffService` with Angular Signals. Implemented `CON-UC-025` (Register Supervisor with single-use activation invitation, NO plaintext passwords, password setup note), `CON-UC-026` (Inspect assigned sites, resend invitation protected against active accounts), `CON-UC-027` (Audited project access revocation preserving unrelated project assignments), Project & Gate Access Matrix (`Attest Authorized` vs `Read Only`), and 403 Forbidden for Site Supervisor / non-PM roles. |
| **M8-02** — Contractor Handover Package Assembly, Completion Evidence, Owner Return/Correction & Publication UI (`CON-SCR-024`) | **COMPLETED** | `dev4` | Dev2 M8-01 Package Backend & Dev6 M8-03 Owner Review (contracts) | **630/630 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Digital Handover & Closeout Workspace (`CON-SCR-024`), 4 Executive KPI Cards (Version, Checklist Progress, Warranties, As-Built Drawings), Prototype-Exact Returned Reason Danger Banner (`ho.returnReason`), "Start Package Correction" CTA (v1.0 -> v2.0 Draft), Missing Required Items Blocking Alerts, Categorized Closeout Checklist (`Drawings`, `Statutory`, `Warranties`, `Manuals`, `Signoffs`), Stamped As-Built Drawings Register with Discipline Badges, Manufacturer Warranty Certificates Register with Coverage Durations, Construction Completion Evidence & Rectification Sign-offs, Exact-Version Publish to Owner Modal with Mandatory Confirmation Checkbox, Immutable Version History Timeline (v1.0 -> v2.0), Role-Scoped Security (Site Supervisor Read-Only with Zero Commercial Data), Project Completion Invariant (Frontend NEVER directly mutates Project to COMPLETED; Dev2 M8-04 gate) |
| **M6-17** — Contractor PM Project Chat & Role-Scoped Notification Inbox (`CON-SCR-017` & `CON-SCR-015`) | **COMPLETED** | `dev4` | Dev2 Chat/Notification APIs & Dev6 Owner Flutter (contracts) | **590/590 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Slide-over Project Chat Drawer (`CON-SCR-017`), Strict Channel Isolation (OwnerContractor PM-only vs InternalTeam), Trilingual Reading & Inline Translation Preview (Original, EN, தமிழ், සිංහල), Authoritative Original Message Preservation, AI Formalize EN / Translate EN with Human Review (No Auto-Send Invariant), Voice Draft Simulation (`Stop & Capture`), Notifications Center (`CON-SCR-015` at `/contractor/notifications`), Role-Scoped Notification Inbox (Contractor PM vs Site Supervisor), Shell Topbar Drawer Bell Integration, Mark All Read & Individual Read, RBAC Protected Deep Links (Zero Commercial Exposure for Supervisor) |
| **M6-13** — Contractor Variation Cost/Schedule Preparation, Version Submission & Accepted-Baseline View (`CON-SCR-023`) | **COMPLETED** | `dev4` | Dev2 Variation Lifecycle APIs (contracts) | **542/542 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Scope Variations Workspace (`CON-SCR-023`), 4 Executive Baseline Ribbon Cards, Invariant Safeguard Alert (No auto-apply on proposal), Two-Column Layout (`bz-grid-2`), Propose Variation Form with Cost/Schedule/Engineering Justification, Draft vs Submitted Separation, Formal Submission Confirmation Modal with Acknowledgement, Owner-Initiated Variation Assessment, Returned Variation Revision Flow (v1 -> v2), Variation Register with Status Badges, Accepted-Baseline View (Once-Only Application), Version Audit Timeline Modal, Strict Contractor PM Permissions |
| **M6-10** — PM Claims, External Incoming Transfer Verification, Payment Status & Exception UI (`CON-SCR-021`) | **COMPLETED** | `dev4` | Dev2 Finance & Claim APIs (contracts) | **499/499 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Contractor PM Finance & Claims Workspace (`CON-SCR-021`), 4 Executive KPI Cards, 4 Accounting Sub-Tabs (`stages`, `claims`, `history`, `expenses`), 3-Category Cost Breakdown (Base, Variation, Unforeseen), Accrued Salary Pool Draw, Active Claims Pipeline, Owner Remittance Inspector, PM-Only Bank Credit Verification Modal, Receipt Generator (`REC-2026-XXX`), Partial Payment & Remaining Balance Tracking, Discrepancy & Dispute Notes Modal, Chronological Owner Receipt Ledger, Site Expenses Logger, In-App Money Transfer Prohibition Safeguard, Zero Commercial Access for Supervisor/Engineer |
| **M6-06** — Contractor Document Library, Drawing Revisions, Publication Approval & Attachment Errors (`CON-SCR-022`, `CON-SCR-030` & `CON-SCR-027`) | **COMPLETED** | `dev4` | Dev2 Document Storage & Review APIs (contracts) | **433/433 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Contractor Document Library (`CON-SCR-022`), 4 KPI Cards, Discipline Filter Pills (`ALL`, `Architectural`, `Structural`, `MEP`, `QS / BOQ`, `Contracts`), File Format & 25 MB Size Validation, Immutable Revision Timeline, Technical Check Gate, PM Publication Confirmation Modal, Withdrawal Workflow with Reason, Revision Inspector & Clarification Thread, Supervisor Read-Only Technical Drawings (`CON-SCR-030`), Zero Commercial Data Redaction, Strict Role Controls |
| **M6-03** — PM Procurement Request/PO/Receiving Exception UI & Supervisor Actual Receipt Screen (`CON-SCR-020` & `CON-SCR-030`) | **COMPLETED** | `dev4` | Dev2 Material/Procurement APIs (contracts) | **390/390 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Materials & Procurement Tab (`CON-SCR-020`), 4 Pipeline Navigation Pills, 5 KPI Summary Cards, PO Generation Drawer with minor-unit safe money formatting, Supervisor Gate Receipts Workspace (`CON-SCR-030`), Physical GRN Attestation, Mandatory Delivery Note # & Photo Uploads, Discrepancy Flagging & Resolution Modal, Zero Commercial Data omission for supervisor views, Site Engineer write-guarding |
| **M5-08** — Supervisor Task Evidence/Completion Forms & Published State Indications (`CON-SCR-028` & `CON-SCR-027`) | **COMPLETED** | `dev4` | Dev2 Task & Execution APIs (contracts) | **291/291 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Task Evidence & Completion Modal, Mandatory 1–4 Photo Uploads (5 MB max), Completion Notes, Resilient Retries, Supervisor Reported Complete vs PM Awaiting Review vs PM Published vs Owner Accepted State Separation, Returned-for-Correction UI with PM rework directives and revision increment (v2), Evidence History Timeline, Zero Commercial Figures, Site Engineer write-guarding |
| **M5-07** — PM Daily-Log Review, Return & Publish UI with Version/Evidence History (`CON-SCR-019`) | **COMPLETED** | `dev4` | Dev2 Review & Publish APIs (contracts) | **268/268 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Contractor PM Daily Report Review Queue, Status Filter Tabs (`ALL`, `Submitted`, `InReview`, `Returned`, `Published`), Photo Lightbox, Return with Mandatory Reason Modal, Explicit Publish to Owner Confirmation Gate, Revision Audit Event Timeline, Remote Morning Muster Verification & Purge, Role-Scoped Wage Visibility |
| **M5-06** — Supervisor Daily Logs, Photo Uploads, Crew/Attendance UI & Offline/Error Recovery (`CON-SCR-029` & `CON-SCR-030`) | **COMPLETED** | `dev4` | Dev2 Execution APIs (contracts) | **206/206 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Workforce Roll Call & Morning Muster (`CON-SCR-029`), Daily Site Reports & Diary (`CON-SCR-030`), Reusable Image Upload Dropzone, Trilingual Voice Bridge (தமிழ்/සිංහල/EN), 24h Privacy Auto-Purge, Zero Wage Exposure |
| **M4-06** — Restricted Supervisor Workspace, Assigned Site Selector & Field Tasks UI (`CON-SCR-025` to `CON-SCR-028`) | **COMPLETED** | `dev4` | Dev2/Dev3 Shell & Role Guards | **125/125 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Field Command Dashboard (`CON-SCR-025`), Assigned Sites Selector (`CON-SCR-026`), Scoped Project Workspace with 4 Action Cards & 6 Operational Tabs (`CON-SCR-027`), Field Tasks & Blocker Escalation (`CON-SCR-028`), 403 Unassigned Scope Guard, Zero Commercial Privacy Guarantee |
| **M4-05** — PM WBS Milestone & Task Management Full UI (`CON-SCR-018`) | **COMPLETED** | `dev4` | Dev2 Active Project APIs (contracts) | **61/61 Tests Passed (100%)** & Clean Build (0 Errors / 0 Warnings) | 2-Column WBS Baseline timeline, PM Child Task Assignment, Photo Evidence Lightbox, Linked Rectification Workflow, AI Visual Pre-Check Box |
| **M0-12** — Active PM & Site Supervisor Feature Routes & Components Scaffold | **COMPLETED** | `dev4` | Dev3 Shell & Foundation | **49/49 Tests Passed (100%)** & Clean Build (0 Errors / 0 Warnings) | Portfolio (`CON-SCR-011`), Workspace Shell & 7 Tabs (`CON-SCR-017`–`CON-SCR-024`), Supervisor Role Guard |

---

## 📢 Contractor Staff Management & Site Supervisor Access Governance (CON-SCR-013)

### 1. Blank Screen Root Cause & Diagnostic Fix
- **Root Cause:** In `src/app/features/staff/staff.routes.ts`, `STAFF_ROUTES` was defined as `export const STAFF_ROUTES: Routes = [];`. When the user navigated to `/contractor/staff`, Angular resolved no route component inside the `<router-outlet>`, resulting in a completely blank main-content canvas while the shared shell header and sidebar rendered.
- **Architectural Fix:** Mounted `StaffManagementComponent` at route `path: ''` inside `STAFF_ROUTES`.

### 2. Prototype Fidelity & Screen Layout (CON-SCR-013)
- **Top Header & Prototype Alignment:**
  - Prototype Title: `Site Staff & Team Access`
  - Prototype Subtitle: `Register site supervisors, generate login credentials, and control which construction sites they can access.`
  - CTA Button: `+ Register Site Supervisor` (opens slide-over registration drawer).
- **Table 1: Registered Site Supervisors (CON-UC-025, CON-UC-026):**
  - Columns: `Supervisor Name & Contact`, `Assigned Sites`, `Account Status`, `Actions`.
  - Supervisor Avatar chip with 2-letter uppercase initials, full name, email, and phone.
  - Assigned projects rendered as distinct `.project-pill` badges with active status indicator.
  - Account status badges: `Active & Password Set` (green), `Pending First Login (Invite)` (amber), `Invite Expired` (gray), `Access Revoked` (red).
  - Resend Invitation action button with guard against already active accounts.
- **Table 2: Project & Gate Access Matrix (CON-UC-026, CON-UC-027):**
  - Columns: `Project`, `Site Supervisor`, `Operational Scope & Preset`, `Gate Access & Attestation`, `Status`, `Action`.
  - Operational Scope Presets (`Full Site Supervisor`, `Structural & Finishes`, `MEP & Finishes`, `Quality & Snagging`) with corresponding permitted modules.
  - Gate Goods Attestation badge (`Attest Authorized` in green vs `Read Only` in gray).
  - Audited Revoke Access button triggering confirmation dialog.

### 3. Slide-over Registration Drawer & Secure Invitation Invariants (CON-UC-025)
- **Drawer Fields:** Full Name, Work Email, Mobile Phone, Operational Scope Preset selection with auto-filled modules, and Project Assignment checkboxes (minimum 1 required).
- **Security Invariant (NO Plaintext Passwords):**
  - Unlike insecure prototype simulations that exposed mock passwords (`BzSup#4821`), the production system generates a cryptographically secure, single-use activation token (`inv_sec_...`).
  - Dispatches an email invitation notice banner stating: *"A secure one-time activation invitation has been dispatched to [email]. Supervisor must activate their account and set a personal password upon first login."*
  - Badge note explicitly enforces: *"Password setup required on first login"*.

### 4. Audited Project Access Revocation & Scope Preservation (CON-UC-027)
- **Mandatory Audit Reason:** Uses reusable `ConfirmModalComponent` requiring a non-whitespace justification of at least 5 characters.
- **Assignment Scope Preservation:** Revoking a supervisor's access from one specific project (e.g. `usr-sup-002` from `proj-active-002`) marks only that project assignment as `Revoked` while preserving their other active project assignments (e.g. `proj-handover-001`). The supervisor's account is NOT deleted.

### 5. Role-Based Access Control (RBAC)
- **Contractor PM:** Full administrative access to register supervisors, assign projects, resend invitations, and revoke access.
- **Site Supervisor / Site Engineer / Non-PM:** Denied access with a 403 Forbidden alert card: *"Site staff administration and project access governance are restricted to authorized Contractor Project Managers."*

---

## 📢 M8-02 முடிவடைந்த பணிகளின் விரிவான விபரம் (Contractor Handover Package Assembly, Completion Evidence, Owner Return/Correction & Publication UI — CON-SCR-024)

### 1. Digital Handover & Closeout Workspace (`CON-SCR-024`)
- **Route / Location:** Accessible at `/contractor/projects/:projectId?tab=quality` embedded inside `ProjectWorkspaceComponent`.
- **Top Header & Prototype Alignment:**
  - Prototype Title: `Digital Handover & Closeout`
  - Subtitle: `Closeout checklist, as-built drawings, warranties, and formal Owner acceptance package.`
  - Package Version Switcher: Allows seamless navigation between historical revisions (`v1.0 [Returned]`) and current working revision (`v2.0 [Draft]`).
  - Action Controls:
    - `Publish Handover to Owner` CTA button (Contractor PM only, active when all readiness criteria are met).
    - `Simulate Owner` button for local testing / QA verification of Owner review and return-for-correction flows.

### 2. Executive KPI Ribbon & Metric Cards
- **4 Real-Time Operational KPI Cards:**
  1. **Handover Package:** Displays current version (e.g. `v2.0`), status badge (`Draft`, `Submitted`, `ReturnedForCompletion`, `Acknowledged`, `Completed`), and revision mode (`Active Working Revision` vs `Historical Audit Record`).
  2. **Closeout Checklist:** Displays completed vs total checklist items (e.g. `6 / 6`), percentage badge with visual progress bar (`100%`), and required items progress (`Required: 5 / 5`).
  3. **Warranty Certificates:** Displays total manufacturer warranty documents attached (e.g. `2 Documents`).
  4. **As-Built Drawing Sets:** Displays published and stamped technical drawing count (e.g. `3 Published`).

### 3. Owner Return Reason Danger Banner & Package Correction Workflow (Prototype Fidelity)
- **Danger Alert Banner:** Directly matches approved prototype (`ho.returnReason`):
  `Returned Reason: {{ ho.returnReason }}`
  - Includes returned date and Owner name attribution (`Returned by Dr. Priyantha Silva on 19 Nov 2026`).
- **"Start Package Correction" CTA:**
  - Appears for Contractor PM when viewing a returned package (`ReturnedForCompletion`).
  - Implements immutable versioning: `v1.0` is permanently locked in historical audit status (`isCurrentVersion: false`).
  - Spawns a new revision `v2.0` in `Draft` status (`isCurrentVersion: true`), copying over existing checklist items, warranties, and drawings so the PM can add missing items without losing work.

### 4. Closeout Readiness & Missing Required Items Blocking UI
- **Readiness Invariant Enforcement:**
  - Validates:
    1. All required checklist items completed (`isRequired && !isCompleted`).
    2. At least 1 manufacturer warranty certificate attached.
    3. At least 1 approved as-built drawing attached.
    4. Zero unresolved completion rectifications.
- **Blocking Alert Banner:**
  - If any required item is missing, renders warning banner:
    `Publish Blocked — X missing requirement(s) before Owner publication:`
    Lists every blocking item specifically (e.g. `Required Checklist: MEP Electrical and Plumbing Schematics`).
  - Disables the "Publish Handover to Owner" button with tooltip until all requirements are satisfied.

### 5. Categorized Closeout Checklist Register
- **Category Filter Pills:** `All Categories`, `Drawings`, `Statutory Clearance`, `Warranties`, `Manuals`, `Signoffs`.
- **Checklist Item Row Details:**
  - Interactive checkbox for PM in Draft mode; read-only for Site Supervisor and locked states.
  - Title, description, category tag, requirement badge (`REQUIRED` / `OPTIONAL`).
  - Completed status with actor attribution and timestamp: `✓ Completed by Kasun Perera on 21 Nov 2026, 09:30`.
  - Linked document reference badge with one-click document preview trigger.

### 6. As-Built Drawing Sets & Warranty Certificates Registers
- **As-Built Drawings Table:**
  - Drawing number, title, discipline badge (`Architectural`, `Structural`, `MEP`), revision tag, published date, status (`AS_BUILT_FINAL`), document filename.
  - PM actions in Draft mode: "Attach As-Built Drawing" modal and drawing removal.
  - Document Preview: opens preview dialog with verified file metadata.
- **Manufacturer Warranty Certificates Table:**
  - Certificate title, provider/applicator company, duration badge (e.g. `10 Years`), issue date, expiry date, file reference.
  - PM actions in Draft mode: "Add Warranty Certificate" modal and warranty removal.

### 7. Exact-Version Publish to Owner Modal (OWN-SCR-031 Boundary)
- **Mandatory Confirmation Gate:**
  - Modal displays summary of all package assets: exact version, checklist count (100%), warranty count, and as-built drawing count.
  - Mandatory Certification Checkbox: *"I formally certify that all statutory clearance certificates, municipal COC, chartered engineer compliance reports, manufacturer warranties, and as-built drawings included in this package are technically verified, complete, and authentic."*
  - Optional PM Submission Notes textarea.
  - Publish button is disabled until checkbox is checked.
  - Upon submission, transitions status to `Submitted`, sets `submissionDate` and `submittedByName`, and renders info banner: `Awaiting Owner formal acceptance via Mobile App.`

### 8. Immutable Version History Audit Trail & Completion Boundary Invariant
- **Version History Timeline:**
  - Chronological list of all package revisions (`v1.0`, `v2.0`).
  - Shows creation dates, publication dates, return reasons, and owner acknowledgments.
  - Allows clicking "View Revision v1.0" to inspect read-only historical states with notice: `Historical Revision v1.0: This package version is immutable for audit purposes.`
- **Strict Invariant: Owner Acknowledged ≠ Automatic Project Completed:**
  - When Owner acknowledges package, status transitions to `Acknowledged` with owner sign-off details.
  - Prominent banner explicitly informs: *"Authoritative project completion is governed by Dev2 M8-04 closeout validation."*
  - The frontend NEVER directly mutates the project status to `COMPLETED`.

### 9. Role-Scoped Permissions & Zero Commercial Privacy
- **Contractor PM:** Full access to manage checklist items, attach warranties and as-built drawings, start package corrections, and publish handover packages to the Owner.
- **Site Supervisor / Engineer:** Strict read-only access. Checkboxes are disabled, publication buttons and attachment buttons are hidden. Zero commercial data exposed.

---

## 📢 M6-17 முடிவடைந்த பணிகளின் விரிவான விபரம் (Contractor PM Project Chat & Role-Scoped Notification Inbox — CON-SCR-017 & CON-SCR-015)

### 1. Slide-over Project Communication Drawer (`CON-SCR-017`)
- **Location:** Embedded in `ProjectWorkspaceComponent` (`/contractor/projects/:projectId`), accessible via top header "Project Chat" CTA button with unread message pill.
- **Drawer Architecture & Dimensions:**
  - 460px width (max 92vw responsive), right fixed slide-over with dark backdrop overlay.
  - Header with orange-tinted chat icon, "Project Communication" title, project title / ID, and close button.
  - Keyboard accessible: Enter sends message, Shift+Enter inserts newline, Escape closes drawer.
- **Strict Channel Isolation (`OwnerContractor` vs `InternalTeam`):**
  - **`OwnerContractor` Channel:** Restricted exclusively to Contractor PM and Project Owner. Site Supervisors and Engineers are strictly forbidden from viewing or participating (Zero Commercial / Direct Client dialogue boundary).
  - **`InternalTeam` Channel:** Internal site team coordination channel between Contractor PM, Site Supervisor, and Site Engineer (Project Owner excluded).
  - Site Supervisor viewing the project workspace only sees the `InternalTeam` channel; `OwnerContractor` tab is completely hidden and guarded.

### 2. Trilingual Reading & Inline Translation Preview (Core Invariant)
- **Trilingual Language Selector:** "Read in: `Original` / `EN` / `தமிழ்` / `සිංහල`" pill buttons in the channel info bar.
- **Authoritative Original Message Preservation:**
  - Changing the reading language dynamically renders an inline translation preview block (`border-left: 2px solid #4338CA`, background `#EEF2FF`, color `#3730A3`).
  - The sender's original raw text (`Original`) is always preserved as the permanent, authoritative project record.
  - Translation previews never modify the underlying message record or trigger auto-send.

### 3. AI Formalize EN & Translate EN (Human Review Safeguard)
- **Controls:**
  - `OwnerContractor` Channel: "Formalize EN" converts informal notes into professional, contract-safe executive English suitable for the client.
  - `InternalTeam` Channel: "Translate EN" standardizes Tamil/Sinhala site notes into English.
- **Human Review Safeguard (Strict Invariant):**
  - Clicking "Formalize EN" or "Translate EN" ONLY updates the composer draft text for review.
  - It NEVER sends the message automatically. The user must review, optionally edit, and explicitly click "Send" (or press Enter).
- **Voice Draft Integration:**
  - "Voice" / "Stop & Capture" button toggles recording state with visual indicator (`#DC2626`).
  - Stopping capture converts voice recording into draft text for PM review.

### 4. Contractor Notifications Center (`CON-SCR-015`)
- **Route:** `/contractor/notifications` (via `ContractorNotificationsComponent`)
- **Header & Action Bar:**
  - Title: "Notifications Center" with active unread counter badge.
  - "Mark All Read" action button (marks all role-scoped notifications as read).
- **Role Scope Notice Banner:**
  - Contractor PM: "Contractor PM Commercial & Site Operations Inbox".
  - Site Supervisor: "Site Supervisor Feed · Zero Commercial / Financial Alerts".
- **Category Filter Pills:**
  - Dynamically role-scoped: Supervisor sees `ALL`, `SiteOperations`, `Drawings`, `Chat`, `System`. Commercial categories (`Finance`, `Variations`, `Tenders`) are completely hidden.
  - PM sees full portfolio: `ALL`, `Finance`, `Variations`, `Tenders`, `SiteOperations`, `Drawings`, `Chat`, `System`.
- **Notification Feed Cards:**
  - Category badge, timestamp/relative time, title, message summary, and unread indicator dot.
  - Unread notifications highlighted with orange left border (`4px solid var(--bz-orange)`).
  - "Open &rarr;" action button marks individual notification as read and securely routes to the target screen.

### 5. Secure Context-Aware Deep Link Routing & Shell Integration
- **RBAC-Safe Deep Link Resolution (`resolveNotificationRoute`):**
  - Prevents unauthorized navigation: if a Site Supervisor clicks a notification originating from a commercial context, they are sanitized and redirected to `/supervisor/sites/:id?tab=tasks` instead of finance/variations.
  - Contractor PMs route directly to deep target query tabs (`?tab=finance`, `?tab=variations`, etc.).
- **ContractorShell Synchronization:**
  - Topbar bell icon dynamically reflects `unreadCount()` from `CommunicationService`.
  - Slide-over notifications drawer displays real-time role-filtered alerts with quick "Mark All Read" and "Open Related Screen".
  - Link to "Open Full Notifications Center &rarr;" navigates directly to `/contractor/notifications`.

### 6. Supervisor Directives Compatibility (`CON-SCR-030` & `CON-SCR-027`)
- Tab 6 ("Site-to-PM Directives") in `SupervisorProjectWorkspaceComponent` is wired directly to `CommunicationService`.
- Sending a field directive from the site posts directly to `InternalTeam` channel, making it immediately visible to the PM in the Project Chat Drawer.

---

## 📢 M6-13 முடிவடைந்த பணிகளின் விரிவான விபரம் (Contractor Variation Cost/Schedule Preparation, Version Submission & Accepted-Baseline View — CON-SCR-023)

### 1. Contractor PM Scope Variations Workspace (`CON-SCR-023`)
- **Route:** `/contractor/projects/:projectId?tab=variations` (via `VariationsDecisionsTabComponent`)
- **Command Header & 4 Executive Baseline Ribbon Cards:**
  - `ORIGINAL BASELINE`: `LKR 14,100,000` (180 Days · Target: 15 Dec 2026).
  - `APPROVED VARIATIONS`: `+LKR 300,000` (`1 Applied Once` badge · +5 Days approved schedule extension).
  - `REVISED CONTRACT VALUE`: `LKR 14,400,000` (`Live Baseline` badge · 185 Days · Rev Target: 20 Dec 2026).
  - `PENDING OWNER DECISIONS`: `2 Proposals` (`1 In Draft · Not Visible to Owner`).
- **Contract & Baseline Governance Invariant Banner:**
  - Prominent alert stating: *"Submitting a variation creates a formal proposal for Project Owner mobile authorization. Proposals do NOT automatically update the contract value or schedule baseline. A variation adjusts project commercial baselines once and only once upon formal Project Owner sign-off."*
- **Two-Column Responsive Layout (`bz-grid-2`):**
  - Left Card: `Propose Contractor Variation` (Composer).
  - Right Card: `Project Variations & Owner Decisions` (Register).

### 2. Propose Contractor Variation Composer & Draft Workflows
- **Form Fields matching Prototype:**
  - `varTitle`: Work Item / Variation Title (required, whitespace-only blocked).
  - `varCategory`: Scope Reason / Category (`ClientUpgrade`, `SiteCondition`, `DesignOmission`, `RegulatoryCompliance`, `ValueEngineering`).
  - `varCost`: Cost Impact in LKR (required, supports zero, positive, or approved savings).
  - `varDays`: Schedule Impact in Days (required, valid integer days).
  - `varNotes`: Reason & Assessment Note / Engineering Justification & Breakdown.
  - Related Milestone / Stage selector (`ms-001`, `ms-002`, `ms-general`).
  - Supporting Document / Drawing reference.
  - Optional Structured Cost Breakdown toggle (Materials, Labour, Machinery, Preliminaries).
- **Draft vs Submitted Status Separation (Core Invariant):**
  - "Save as Draft": Saves proposal as private contractor draft (`status: 'Draft'`).
  - Drafts NEVER modify contract value or schedule duration and are strictly hidden from Owner.
  - Supports editing existing drafts (`editingVariationId`) and discarding drafts.

### 3. Formal Versioned Submission & Invariant Confirmation Modal
- **Primary Submission Trigger:** "Submit Variation for Owner Approval".
- **Confirmation Modal Safeguard:**
  - Displays Variation title, exact proposed version (`v1` or `v2`), proposed cost delta (`+LKR X`), proposed schedule impact (`+Y Days`), justification summary.
  - Explicit Invariant Warning: *"Submitting this variation requests formal Project Owner authorization on the Mobile App. It does NOT automatically approve the variation, modify the contract baseline, or amend project dates."*
  - Mandatory confirmation checkbox: *"I confirm this variation scope and impact assessment is finalized for Owner authorization."*
- **Submission Transition:**
  - Status updates to `Submitted`, stamps `submittedAt`, records `SubmittedForApproval` history event.
  - **CRITICAL INVARIANT:** `appliedToBaseline` remains `false`. Baseline is untouched upon submission.

### 4. Owner-Initiated Variation Assessment & Returned Rework Flow (v1 -> v2)
- **Owner-Initiated Requests:**
  - Displays "Owner Requested" badge with request date and stated scope.
  - PM assesses cost impact (LKR) and schedule extension (Days) and submits assessment version.
- **Returned for Rework Flow:**
  - Displays Owner's return directive / comments.
  - "Revise Proposal (v2)" opens Rework Modal.
  - Requires revised engineering justification notes.
  - Automatically bumps version to `v2` (immutable versioning).

### 5. Project Variations Register & Accepted-Baseline View
- **Status Filter Pills:** `ALL`, `Draft`, `Awaiting Owner`, `Approved`, `Returned`, `Rejected`, `Applied to Baseline`.
- **Card Indicators:**
  - Status badges: `Draft`, `Submitted`, `Approved`, `Returned`, `Rejected`.
  - Impact strip: Assessed Cost Impact (LKR) and Schedule Impact (Days).
  - Baseline Applied Badge: `✓ Baseline Applied: Yes (Once)` vs `Baseline Applied: Pending Approval`.
- **Once-Only Baseline Application:**
  - Approved variations are recorded as applied once.
  - Authoritative calculation prevents duplicate addition on reload, refetch, or duplicate events.
- **Audit History & Timeline Modal:**
  - Complete chronological timeline of all events (`DraftCreated`, `DraftUpdated`, `SubmittedForApproval`, `OwnerApproved`, `OwnerRejected`, `OwnerReturned`, `BaselineApplied`) with actor names, roles, timestamps, and authorization references.

### 6. Role Governance & Commercial Isolation
- **Contractor PM:** Exclusive permission to prepare variations, submit proposals, assess owner requests, and revise proposals.
- **Site Supervisor & Site Engineer:** Strictly forbidden from accessing the Scope Variations tab or commercial cost impact figures (Zero Commercial Data).
- **Project Owner:** Owns formal approval/rejection on Mobile App; Contractor PM cannot impersonate Owner decisions.

### 7. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Full Unit Test Suite:** `npm test -- --watch=false` → **542/542 Tests Passed (100%)** across 51 test files.
- **Dedicated M6-13 Tests:** 42 tests passing (25 tests in `variation.service.spec.ts` + 17 tests in `variations-decisions-tab.spec.ts`).
- **Workspace Navigation Tests:** 7 tests passing in `project-workspace.spec.ts`.
- **TypeScript Strict Compilation:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Bundle generated cleanly, all styles strictly within 8.00 kB budget; `variations-decisions-tab.scss` = 4.8 kB).

---

## 📢 M6-10 முடிவடைந்த பணிகளின் விரிவான விபரம் (Contractor PM Claims, External Bank Verification, Payment Status & Exception UI — CON-SCR-021)

### 1. Contractor PM Commercial Finance & Claims Workspace (`CON-SCR-021`)
- **Route:** `/contractor/projects/:projectId?tab=finance` (via `FinanceClaimsTabComponent`)
- **Command Header & 4 Executive KPI Cards:**
  - `REVISED CONTRACT VALUE`: `LKR 14,400,000` (Base: `LKR 14,100,000` · Approved Variations: `+LKR 300,000`).
  - `OWNER CASH VERIFIED`: `LKR 4,400,000` (`3 To Verify` badge · In-Transit: `LKR 3,300,000` · Balance Due: `LKR 10,000,000`).
  - `ACTUAL COST + ACCRUED`: `LKR 4,776,100` (`34% of Base` · Spent: `LKR 3,310,000` · Accrued: `LKR 1,466,100`).
  - `PROJECTED NET MARGIN`: `LKR 9,623,900` (`67%` projected margin · Accrued Salary Pool: `4 shifts`).
- **Payment Invariant Safeguard Banner:**
  - Prominent alert stating: *"Payment Invariant: BuildZync records external bank transfer verification and receipts only. No automated wallet or in-app money transfer gateway is executed inside the application. PM Verification Authority"*.
- **4 Accounting Sub-Tabs:**
  1. `1. Stage Budget & Cost Control` (`stages`): Agreed stage budget vs actual cost burn, agreed stage caps, burn percentages, and 4 cost-category breakdown tiles (Materials, Worker Salaries, Machinery & Plant Hire, Overheads & Misc).
  2. `2. Pending Claims & Salary Pool` (`claims`): Accrued workforce salary pool batch drawer, issue new owner claim composer, active claims pipeline with filter pills, and remittance inspection/verification controls.
  3. `3. Owner Payment History` (`history`): Cumulative collection progress bar (% verified), and chronological owner receipt ledger table with PM verification references.
  4. `4. Machinery & Site Expenses` (`expenses`): Heavy plant rental logs, engine hours/fuel logging, direct site disbursements, and inline expense logger.

### 2. Issue New Owner Claim & Salary Pool Draw Workflows
- **Accrued Workforce Salary Pool:**
  - Displays approved muster shifts awaiting disbursement.
  - Checkbox selection with "Select All Shifts" and "Request Labour Draw from Owner" button.
  - Automatically composes a dedicated `LabourDraw` claim pre-filled with worker shifts breakdown.
- **Issue New Owner Claim Composer:**
  - Target Milestone / Stage selector (`ms-001`, `ms-002`, `General Project Advance`).
  - Claim Category selector: `MilestoneProgress`, `LabourDraw`, `MaterialsAdvance`, `VariationExtra`, `MachineryExtra`, `RetentionRelease`.
  - 3-Category Cost Breakdown inputs:
    - Planned Base (`plannedBaseLkr`)
    - Variation Extra (`variationExtraLkr`)
    - Unforeseen Extra (`unforeseenExtraLkr`)
    - Computed Gross Claim Amount in real-time.
  - Mandatory Justification textarea enforced when `variationExtraLkr > 0` or `unforeseenExtraLkr > 0`.
  - Supporting Evidence title input with validation.
  - Dual actions: "Save as Draft" vs "Submit Claim to Owner".

### 3. External Remittance Inspection, Verification & Receipt Issuance
- **Owner-Recorded External Payment Inspector:**
  - Clear label: *"Owner-Recorded External Payment — Awaiting PM Bank Verification"*.
  - Displays sending bank, transfer reference number, transfer date, and sent amount.
  - "View Bank Slip" preview action opening bank deposit slip image modal.
- **PM-Only Bank Credit Verification Modal:**
  - Gated strictly to Contractor PM role.
  - Displays Project, Claim ID, Bank Remittance Details, Verified Amount, and Remaining Claim Balance.
  - Explicit Invariant Warning: *"By verifying, you confirm actual funds have credited the contractor company bank account. An immutable official receipt reference will be generated and issued to the owner."*
  - Automatically issues synthetic official receipt number formatted as `REC-2026-XXX`.
  - Updates verified amount and reduces outstanding balance.
- **Partial Payments & Multi-Remittance Tracking:**
  - Accumulates multiple remittances under a single claim.
  - When verified amount $<$ claim amount, claim status transitions to `PartiallyPaid`.
  - When verified amount $\ge$ claim amount, claim status transitions to `PaidAcknowledged`.
- **Payment Exceptions & Short Payment Discrepancies:**
  - Short payment discrepancy alert displayed when Owner sent amount is less than expected milestone amount.
  - "Flag Discrepancy" action opens Dispute Notes Modal requiring mandatory dispute reason.
  - Transitions claim to `Disputed` and records discrepancy details on remittance.

### 4. Owner Payment History & Receipt Ledger
- **Collection Progress Tracker:**
  - Visual progress bar showing verified collection vs revised contract total.
  - Summary stats: Verified Received, Awaiting In-Transit, and Outstanding Balance.
- **Chronological Owner Receipt Ledger Table:**
  - Columns: Payment Date, Purpose / Description, Type & Stage, Bank & Ref #, Owner Sent, PM Verified, Status Badge, Receipt Document.
  - "Official Receipt Sheet" preview modal with company header, receipt #, tax breakdown, and PM sign-off stamp.

### 5. Architectural Invariants & Role Governance
1. **No In-App Money Transfers:** BuildZync does not operate a payment gateway, escrow wallet, or direct debit integration. All financial transactions occur externally via licensed banking channels, and BuildZync acts solely as the verified commercial ledger and documentary audit system.
2. **Unverified Slips $\ne$ Verified Cash:** Slips uploaded by the Owner (`contractorAcknowledged: false`) never increase `totalVerifiedReceived` or `paidAmountLkr` in project financial metrics until the Contractor PM explicitly verifies actual credit arrival in the bank account.
3. **PM-Only Commercial Receipt Authority:** Site Supervisors and Site Engineers are strictly barred from creating claims, verifying bank credits, or accessing commercial financial margins. Supervisor views redact 100% of financial figures.

### 6. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Full Unit Test Suite:** `npm test -- --watch=false` → **499/499 Tests Passed (100%)** across 49 test files.
- **Dedicated M6-10 Tests:** 39 tests passing (22 tests in `finance.service.spec.ts` + 17 tests in `finance-claims-tab.spec.ts`).
- **TypeScript Strict Compilation:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Bundle generated cleanly, all styles strictly within 8.00 kB budget; `finance-claims-tab.scss` 4.5 kB).

---

## 📢 M6-06 முடிவடைந்த பணிகளின் விரிவான விபரம் (Document Library, Drawing Revisions & Publication Approval — CON-SCR-022, CON-SCR-030 & CON-SCR-027)

### 1. Contractor PM Document Library & Controlled Drawing Register (`CON-SCR-022`)
- **Route:** `/contractor/projects/:projectId?tab=documents` (via `DocumentsDrawingsTabComponent`)
- **Command Header & 4 KPI Metrics:**
  - `CONTROLLED DOC SETS`: Total registered drawing and document sets (`totalDocSets()`) along with total revision files tracked.
  - `PUBLISHED TO OWNER`: Active sheets visible to the Project Owner on the client mobile app.
  - `INTERNAL / TECH REVIEW`: Draft sheets undergoing engineering review prior to client publication.
  - `OWNER SIGN-OFFS`: Official drawing sign-offs formally acknowledged by the Project Owner.
- **Discipline Filter Pills & Text Search:**
  - Filter pills: `All`, `Architectural`, `Structural`, `MEP`, `QS / BOQ`, `Contracts & Legal`.
  - Real-time search across document titles, discipline names, and revision file names.
- **Collapsible Document Upload & Revision Panel:**
  - Register new drawing sets or upload next revisions for existing sets.
  - File format validation: strictly allows `.pdf`, `.dwg`, `.dxf`, `.png`, `.jpg`, `.jpeg`, `.webp`. Rejects unsupported types with descriptive alerts.
  - File size validation: enforced $\le$ 25 MB limit with immediate user feedback.
  - Duplicate revision prevention: blocks duplicate revision tags on the same document set.
  - Optional Owner Sign-Off checkbox (`requiresAcknowledgement`) and Immediate Publish toggle (`publishImmediately`).
- **Master-Detail Inspector & Revision Timeline:**
  - Left pane: Interactive document register with discipline badges, latest revision tag, circulation status, and note counts.
  - Right pane: Selected document inspector, full revision timeline, and drawing clarification notes.
  - Technical verification sign-off strip: displays `✓ Technical Review: [Engineer Name] ([Outcome])` or `Pending Technical Review`.
  - PM Technical Check Action: PM-only one-click sign-off marking revision as verified.
  - PM Publication Confirmation Modal: displays document title, discipline, revision code, technical verification state, and client visibility notice. Automatically marks previous active revisions as `Superseded`.
  - PM Document Withdrawal Modal: requires mandatory withdrawal reason for audit tracking, retracting drawing from active circulation without deleting historical audit records.
  - Drawing Clarification & Markup Notes Thread: revision-linked technical discussion between PM, Site Supervisors, and Owners.
  - Document Preview & Secure Download: integrated with `DocumentPreviewModalComponent` supporting PDF/image viewing and CAD file download.

### 2. Supervisor Read-Only Site Drawings Viewer (`CON-SCR-030` & `CON-SCR-027`)
- **Route:** `/supervisor/drawings` (standalone) and embedded under `activeTab() === 'drawings'` in `SupervisorProjectWorkspaceComponent`.
- **Zero Commercial Data Invariant:**
  - All commercial documents (QS / BOQ, Contracts, Agreements) are completely filtered out and redacted.
  - Confidentiality safeguard banner: "READ-ONLY TECHNICAL VIEWER · ZERO COMMERCIAL DATA · RATES, BUDGETS & QS/BOQ CONTRACTS REDACTED".
- **Approved Construction Drawings Feed:**
  - Displays only technical disciplines (`Architectural`, `Structural`, `MEP`).
  - Displays only active published, non-withdrawn revisions marked `✓ APPROVED FOR CONSTRUCTION`.
  - "View Sheet" action opens full document preview.
  - Strictly zero upload, technical check, publish, or withdrawal controls exposed to supervisors.

### 3. பாதுகாப்பு மற்றும் வணிக எல்லைகள் (Security Invariants Enforced)
- **Role Authority:** Only Contractor PM holds document creation, technical verification, publication, and withdrawal authority.
- **Forbidden Supervisor Controls:** Site Supervisor and Site Engineer views contain zero upload buttons, zero publish controls, zero technical check actions, and zero withdrawal options.
- **Feature-Gated Site Engineer:** Site Engineer write access is strictly forbidden (read-only access).
- **Immutable Revision History:** Adding a revision never mutates or deletes historical revisions. Older active revisions are automatically transitioned to `isSuperseded: true`.
- **Distinct Lifecycle States:** Document Uploaded $\ne$ Technically Verified $\ne$ Published to Owner $\ne$ Owner Acknowledged $\ne$ Withdrawn $\ne$ Superseded.

### 4. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --no-watch` → **433/433 Tests Passed (100%)** across 44 test files.
- **TypeScript:** `npx tsc --noEmit` → **0 Errors (Clean)**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors (All SCSS within < 8.00 kB budget)**.

---

## 📢 M6-03 முடிவடைந்த பணிகளின் விரிவான விபரம் (Procurement & Physical Gate Receipts UI — CON-SCR-020 & CON-SCR-030)

### 1. Contractor PM Materials & Procurement Workspace (`CON-SCR-020`)
- **Route:** `/contractor/projects/:projectId?tab=materials` (via `MaterialsPurchasingTabComponent`)
- **Pipeline Navigation Pills:** 4 stage-focused navigation pills (`1. Field Requisitions`, `2. Owner Selections`, `3. Vendor POs`, `4. Gate Receipts`).
- **5 KPI Summary Ribbon Cards:**
  - `Site Requisitions`: Total requisitions and Pending PM review count.
  - `Owner Selections`: Client finish choices and confirmed selections.
  - `Purchase Orders`: Active commercial POs count.
  - `Attested Receipts`: Gate goods receipts (GRNs) count.
  - `Damaged / Disputed`: High-priority alert card dynamically displayed when discrepancy receipts exist.
- **PO Issuance Drawer (PM Commercial Authority Only):**
  - Allows PM to select approved external vendor (`Tokyo Super Cement`, `Lanwa Steel`, `Kandy Building Depot`, `Colombo Hardware Hub`, `Rocell Lanka`).
  - Unit rate entry in LKR with live calculated total commitment using minor-unit safe money formatting.
  - Expected gate delivery date and target specification.
  - Automatically transitions linked requisition to `Ordered` and sets status `IssuedExternal`.
- **Receipt Exception Resolution Modal:**
  - Allows PM to inspect damaged/short shipments attested by Site Supervisor.
  - Logs resolution audit notes (e.g. credit notes, vendor replacements) and clears discrepancy flag.

### 2. Supervisor Gate Receipts & Actual Goods Inward Hub (`CON-SCR-030` & `CON-SCR-027`)
- **Route:** `/supervisor/receipts` (standalone) and embedded under `activeTab() === 'receipts'` in `SupervisorProjectWorkspaceComponent`.
- **Zero Commercial Data Invariant:**
  - All LKR amounts, rates, supplier invoice sums, and purchase totals are 100% omitted and redacted.
  - Confidentiality shield banner explicitly warns of commercial redaction.
- **2-Tab Sub-Navigation:**
  - `Gate Deliveries`: Lists expected active POs with remaining quantity to deliver (`orderedQty - receivedQty`).
  - `Material Requisitions`: Form for supervisor to raise site material requisitions directly to Contractor PM with linked work task, need by date, and specifications.
- **Physical Gate Delivery (GRN) Attestation:**
  - Mandatory delivery note / docket number (`deliveryNoteNo`).
  - Positive accepted and damaged quantity tracking.
  - Mandatory photographic proof upload via `ImageUploadDropzoneComponent` (1–4 photos, 5 MB limit, JPEG/PNG/WEBP).
  - Automatically updates PO `receivedQty` and transitions PO to `PartiallyDelivered` or `Delivered`.
  - Flags `pmDisputed: true` when damaged or short deliveries occur.

### 3. பாதுகாப்பு மற்றும் வணிக எல்லைகள் (Security Invariants Enforced)
- **Invariant AT-05 / QA-04:** Contractor PM cannot self-attest physical gate receipts when an active Site Supervisor is assigned.
- **Zero Commercial Exposure:** Site Supervisor and Site Engineer views contain zero pricing or financial numbers.
- **Role-Based Gating:** Only Contractor PM can issue POs and resolve delivery discrepancies. Site Engineer is strictly read-only.
- **Distinct State Progression:** PO Issued $\ne$ Material Delivered $\ne$ Material Received $\ne$ Material Accepted $\ne$ Discrepancy Resolved.

### 4. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --no-watch` → **390/390 Tests Passed (100%)** across 41 test files.
- **TypeScript Check:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors**, all component SCSS files strictly under 8.00 kB budget.

---

## 📢 M0-12 முடிவடைந்த பணிகளின் விரிவான விபரம் (Detailed Completion Summary)

### 1. Level 1 — Projects Portfolio (`CON-SCR-011`)
- **Route:** `/contractor/projects` (Lazy loaded under `active-projects.routes.ts`)
- **அம்சங்கள்:**
  - 4 Filter Pills: `ALL`, `ACTIVE`, `HANDOVER`, `PRIVATE` (Reactive Signal state)
  - Search Box: திட்டப் பெயர், வாடிக்கையாளர் பெயர், மாவட்டம், மற்றும் இருப்பிடத்தை உடனுக்குடன் வடிகட்டும் வசதி.
  - 3-Column Project Grid:
    - Cover Image / Blueprint Overlay
    - Status Badge (`<app-status-badge>`)
    - LKR Minor Units Formatted Contract Value (`formatLkr` / `formatLkrCompact`)
    - Dual Progress Bar (Reported Progress vs Accepted Progress)
    - கிளிக் செய்தால் நேரடியாக குறிப்பிட்ட திட்டத்தின் workspace-க்கு அழைத்துச் செல்லும் வழிசெலுத்தல் (`/contractor/projects/:projectId`).

### 2. Level 2 — Active Project Execution Workspace (`CON-SCR-017` to `CON-SCR-024`)
- **Route:** `/contractor/projects/:projectId`
- **Hero Context Bar (`CON-SCR-017`):**
  - Sticky Header with Project ID, Name, District, Client Info, Target Handover Date.
  - LKR Contract Sum (`45,000,000.00`).
  - Dual Progress Bar.
  - Role Indicator: "Project Manager Command" vs "Site Supervisor Hub · Zero Commercial Data".
- **7 Execution Workflow Tabs:**
  1. **Tab 1: WBS & Milestones (`CON-SCR-018`):** Baseline Phases, Supervisor Reported % vs PM Published % vs Owner Accepted %, PM Publish Gate button.
  2. **Tab 2: Workforce & Muster Roll (`CON-SCR-019`):** 18/20 Attendance Turnout, Morning Muster Photo verification with 24h Privacy Auto-Purge compliance notice.
  3. **Tab 3: Materials & Physical GRN (`CON-SCR-020`):** 4-stage pipeline (Requisitions, Finish Curation, Vendor POs, Gate Delivery Receipts) with **Supervisor-Only Physical GRN Attestation** safeguard.
  4. **Tab 4: Finance & Claims (`CON-SCR-021` - PM Only):** 3-component claim tracking (Base, Variations, Unforeseen), Reconciled Cash Inflow, External Bank Transfer Evidence safeguard.
  5. **Tab 5: Drawings & Docs (`CON-SCR-022`):** Controlled drawings register, sheet revisions, and Owner mobile app publication badges.
  6. **Tab 6: Scope Variations (`CON-SCR-023` - PM Only):** Propose contractor variation, cost (`LKR`) and time (`+days`) impact, Owner mobile approval, Baseline Applied Once rule.
  7. **Tab 7: Digital Handover (`CON-SCR-024`):** Closeout Checklist, Warranties, As-Built drawings, and Publish Handover action.

### 3. பாதுகாப்பு மற்றும் வணிக எல்லைகள் (Security Invariants Enforced)
- **Zero Commercial Data:** Site Supervisor உள்நுழைந்திருக்கும் போது நிதி (`finance`) மற்றும் மாறுபாடுகள் (`variations`) tabs முற்றிலும் மறைக்கப்படுகின்றன.
- **Unassigned Scope Protection:** Supervisor தனக்கு ஒதுக்கப்படாத திட்ட ஐடியை (`proj-unassigned-999`) அணுகினால், முழு திட்ட விவரங்களும் தடுக்கப்பட்டு `403 · Unassigned Project Scope` கார்டு மட்டுமே காட்டப்படும்.
- **Root Router Protection:** Dev3 உருவாக்கிய முதன்மை `app.routes.ts` மாற்றப்படாமல், Dev4-ன் சொந்த `active-projects.routes.ts` கோப்பிற்குள் மட்டுமே மாற்றங்கள் இணைக்கப்பட்டுள்ளன.
- **Multi-File MVVM Architecture:** அனைத்து Component-களும் தனித்தனி `.html`, `.scss`, `.ts`, மற்றும் `.spec.ts` கோப்புகளாக உருவாக்கப்பட்டுள்ளன.

### 4. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --watch=false` → **49/49 Tests Passed (100%)** (13 test files).
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors**.

---

## 📢 M4-05 முடிவடைந்த பணிகளின் விரிவான விபரம் (WBS Milestone & Task Management UI — CON-SCR-018)

### 1. WBS Baseline & Field Execution Component
- **Component:** `WbsPlanningTabComponent` (`<app-wbs-planning-tab>`)
- **Location:** `src/app/features/active-projects/components/wbs-planning-tab/`
- **அம்சங்கள்:**
  - **2-Column Split Workspace Layout:**
    - **இடது நெடுவரிசை (Milestones Explorer):** Baseline Phases, Order Index, Dual Progress Bar (`reported` vs `accepted`), Status Badge, Task count, மற்றும் PM-க்கான "+ Add Milestone" Drawer.
    - **வலது நெடுவரிசை (Selected Milestone Task Grid):** செயலில் உள்ள milestone-ன் சுருக்கம், PM-க்கான "+ Add Task" Drawer (Assignee, Due Date, Directive text), மற்றும் விரிவான Work Orders Stack.
  - **Task Review Card & Quality Controls:**
    - Supervisor Reported % vs Published to Owner % vs Owner Acceptance % ஒப்பீட்டு மேட்ரிக்ஸ்.
    - Supervisor Directives & Compliance Notes காட்சிப்படுத்தல்.
    - Supervisor Evidence Photos Thumbnail Grid with Click-to-Inspect **Photo Lightbox Modal**.
    - **Defect Remediation Flow:** Client Owner குறைபாடுகளைக் கொடியிட்டால் (`ownerIssueNote`), உடனடி எச்சரிக்கை மற்றும் "+ Create Rectification Task" Modal மூலம் Supervisor-க்கு நேரடி Rectification Work Order ஒதுக்கும் வசதி.
    - **AI Visual Pre-Check Box:** 88% Readiness Score, 4-அம்ச சரிபார்ப்புப் பட்டியல் (Structural Dimensions, Material Mortar, MEP Conduits, Safety), பரிந்துரைக்கப்பட்ட குறிப்புகள், மற்றும் சட்டரீதியான ஆய்வை மாற்றாது என்ற எச்சரிக்கை அறிவிப்பு (Advisory disclaimer).
    - **PM Quality Gate Approval:** Supervisor சமர்ப்பித்த முன்னேற்றத்தை சரிபார்த்து "Approve & Publish to Owner" அல்லது "Return for Revision" செய்யும் அதிகாரக் கட்டுப்பாடு.

### 2. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --watch=false` → **61/61 Tests Passed (100%)** across 14 test files (`wbs-planning-tab.spec.ts` 12 tests passed cleanly).
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Bundle budgets strictly respected).

---

## 📢 M4-06 முடிவடைந்த பணிகளின் விரிவான விபரம் (Restricted Supervisor Workspace, Assigned Sites & Task Access UI)

### 1. Supervisor Dashboard (`CON-SCR-025`)
- **Route:** `/supervisor/dashboard` (Lazy loaded via `supervisor.routes.ts`)
- **Component:** `SupervisorDashboardComponent`
- **அம்சங்கள்:**
  - Field Execution Command Banner with `ZERO COMMERCIAL DATA` badge.
  - 4 Field Operations KPIs: Assigned Sites, Open Field Tasks, Today's Attendance, Gate Deliveries Logged.
  - Assigned Construction Sites responsive card grid with quick navigation.
  - Priority Field Work Tasks & Directives with immediate "Acknowledge Instruction" action.

### 2. Assigned Construction Sites / Project Selector (`CON-SCR-026`)
- **Route:** `/supervisor/sites`
- **Component:** `SupervisorSitesComponent`
- **அம்சங்கள்:**
  - Scoped project selector displaying strictly the projects assigned to the current Site Supervisor.
  - District filter dropdown & live keyword search.
  - Site execution cards showing progress %, target handover date, client name, and "Open Site Execution Hub" action.
  - Zero commercial figures (all contract sums, margins, and rates redacted).

### 3. Scoped Project Execution Workspace (`CON-SCR-027`)
- **Route:** `/supervisor/sites/:projectId`
- **Component:** `SupervisorProjectWorkspaceComponent`
- **அம்சங்கள்:**
  - **403 Access Denied Enforcement:** மேற்பார்வையாளருக்கு ஒதுக்கப்படாத திட்டங்களை (`proj-unassigned-999`) அணுகினால், முழு திட்ட தகவல்களும் மறைக்கப்பட்டு `403 · Access Denied` கார்டு மட்டுமே காண்பிக்கப்படும்.
  - **4 Daily Priority Action Cards:** Morning Crew Roll Call, Field Tasks, Daily Site Diary, Material Gate Receipts.
  - **6 Scoped Operational Tabs:**
    1. `tasks`: Project-specific task directives with Acknowledge, Mark Complete, and Flag Blocker controls.
    2. `attendance`: Shift crew headcount roll call with "Commercial payroll & wage rates omitted" disclaimer.
    3. `reports`: Daily Site Diary tracking weather, heavy plant machinery, and supervisor observations.
    4. `receipts`: Material Gate Inward Receipts (GRN) tracking physical delivery dockets without invoice pricing.
    5. `drawings`: Approved Construction Drawings register ("APPROVED FOR CONSTRUCTION" revisions).
    6. `chat`: Direct Site-to-PM field coordination directives channel.

### 4. Field Work Tasks & Blocker Escalation UI (`CON-SCR-028`)
- **Route:** `/supervisor/tasks`
- **Component:** `SupervisorTasksComponent`
- **அம்சங்கள்:**
  - Assigned site filter & status filter pills (`ALL`, `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`).
  - Summary metrics: Total Tasks, In Progress, Blocked, Completed.
  - Task cards displaying PM directives, due dates, and acknowledgment tags.
  - **Inline Blocker Modal:** `Material Delay`, `Weather Interruption`, `Drawing Clarification`, `Labour Shortage`, `Safety Concern` போன்ற காரணங்களைத் தேர்ந்தெடுத்து Project Manager-க்கு உடனடியாக களத் தடைகளை (Field Blockers) escalate செய்யும் வசதி.
  - "Resolve & Resume Work" action to clear blockers once resolved.

### 5. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --watch=false` → **125/125 Tests Passed (100%)** across 22 test files (Zero failures).
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Bundle budgets strictly respected, all stylesheets < 8 kB).


---

## 📢 M5-06 முடிவடைந்த பணிகளின் விரிவான விபரம் (Supervisor Daily Logs, Photo Uploads, Attendance UI & Offline Recovery)

### 1. Reusable Image Upload Dropzone Component
- **Location:** `src/app/shared/components/image-upload-dropzone/` (`image-upload-dropzone.ts`, `.html`, `.scss`, `.spec.ts`)
- **அம்சங்கள்:**
  - Drag-and-drop மற்றும் Native file picker ஆதரவு.
  - MIME வகை சரிபார்ப்பு: JPEG, PNG, WEBP மட்டுமே அனுமதிக்கப்படும் (PDF/Text தடுக்கப்படும்).
  - அளவு வரம்பு: அதிகபட்சம் 5 MB வரை (கோப்பு அளவு தாண்டினால் தெளிவான பிழை எச்சரிக்கை).
  - கோப்புகளின் எண்ணிக்கை வரம்பு: Morning Muster-க்கு 1 படம், Daily Reports-க்கு 4 படங்கள் வரை.
  - Thumbnail Previews, Remove action, மற்றும் Accessible keyboard navigation.
  - Unit Tests: 8/8 Passed (100%).

### 2. Workforce Roll Call & Morning Muster (`CON-SCR-029`)
- **Route:** `/supervisor/attendance` மற்றும் Scoped Workspace tab (`[lockedProjectId]="projectId()"`)
- **Component:** `SupervisorAttendanceComponent` (`src/app/features/supervisor/pages/supervisor-attendance/`)
- **அம்சங்கள்:**
  - **Morning Crew Muster Proof Workflow:**
    - Single photo uploader with status badges (`NotSubmitted`, `PendingVerification`, `VerifiedLocked`, `FlaggedDiscrepancy`).
    - **24h Privacy Auto-Purge Notice:** Contractor PM சரிபார்த்த பிறகு muster புகைப்படம் தானாக அழிக்கப்படும்; வாடிக்கையாளர் Owner portal-க்கு இந்த muster புகைப்படம் ஒருபோதும் பகிரப்படாது.
    - **PM Discrepancy Flag:** PM மறுத்திருந்தால் (`FlaggedDiscrepancy`), காரணம் காண்பிக்கப்பட்டு புதிய புகைப்படம் பதிவேற்ற அனுமதிக்கும்.
    - **Locked State:** PM சரிபார்த்து பூட்டியவுடன் (`VerifiedLocked`), வருகைப் பதிவு மாற்றங்கள் முடக்கப்பட்டு வாசிப்பு முறைக்கு (read-only) மாறும்.
  - **Crew Attendance Grid (Zero Wage Exposure):**
    - Present (8h), Half Day (4h), Absent நிலைகள்.
    - "Mark All Present" ஒரே கிளிக்கில் முழு குழுவையும் பதிவு செய்யும் வசதி.
    - **Mandatory Audit Note Reason:** ஏற்கனவே பதிவு செய்யப்பட்ட நிலையை மாற்றும்போது திருத்தத்திற்கான காரணம் (Correction Audit Note) கட்டாயமாக்கப்பட்டுள்ளது.
  - **Non-Login Worker Registration Drawer:**
    - Full Name, Trade/Skill dropdown, Phone (optional).
    - தொழிலாளர்களுக்கு login credentials அல்லது wage/payroll தரவு முற்றிலும் சேர்க்கப்படாது (Zero Wage Rates Invariant).
  - Unit Tests: 11/11 Passed (100%).

### 3. Daily Site Reports & Field Diary (`CON-SCR-030`)
- **Route:** `/supervisor/reports` மற்றும் Scoped Workspace tab (`[lockedProjectId]="projectId()"`)
- **Component:** `SupervisorDailyReportsComponent` (`src/app/features/supervisor/pages/supervisor-daily-reports/`)
- **அம்சங்கள்:**
  - **Field Report Submission Form:**
    - Report Date, Weather (Clear, Cloudy, Intermittent Rain, Heavy Rain, Stormy), Weather Delay Hours.
    - Work Executed Summary (Required), Quantities Completed, Blocker Notes, Safety Notes.
    - Field Progress Photos Dropzone (Up to 4 images, 5 MB limit).
  - **Trilingual Voice-to-Log UI Bridge:**
    - தமிழ் / සිංහල / EN மொழித் தேர்வுகள்.
    - Voice Recording simulation toggle & Transcript input with language-specific placeholders.
    - "Convert to Structured Log" செயல்பாடு: குரல் குறிப்பிலிருந்து பணி விவரம், அளவீடுகள், வானிலை, மற்றும் தாமத நேரங்களை தானாகப் பிரித்தெடுத்து படிவத்தில் நிரப்பும் (Dev2 AI backend-உடன் cleanly decoupled).
  - **Submitted Site Logs Feed & PM Rework Loop:**
    - கடந்த கால அறிக்கைகளின் வரலாறு, Status Badges (`Draft`, `Submitted`, `InReview`, `Returned`, `Published`).
    - PM அறிக்கையைத் திருப்பியனுப்பினால் (`Returned`), PM Review Note தனித்துக் காட்டப்பட்டு "Edit / Resubmit" பொத்தான் மூலம் பழைய அறிக்கையை மீண்டும் படிவத்தில் ஏற்றி திருத்தி சமர்ப்பிக்கும் வசதி.
  - **Offline & Error Recovery:**
    - ஆஃப்லைனில் இருக்கும் போது தானாக சேமிக்கப்படும் LocalStorage Draft preservation.
    - மறு இணைப்பு கிடைக்கும் போது சமர்ப்பிக்கும் retry பொறிமுறை.
  - Unit Tests: 10/10 Passed (100%).

### 4. Workspace Tab Integration (`CON-SCR-027`)
- `SupervisorProjectWorkspaceComponent`-ல் உள்ள `attendance` மற்றும் `reports` தாவல்களில் புதிய Standalone components (`<app-supervisor-attendance [lockedProjectId]="projectId()">` மற்றும் `<app-supervisor-daily-reports [lockedProjectId]="projectId()">`) முழுமையாக இணைக்கப்பட்டு சோதிக்கப்பட்டுள்ளன.

### 5. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --watch=false` → **206/206 Tests Passed (100%)** across 28 test files.
- **TypeScript Check:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Bundle budgets strictly respected, all stylesheets < 8 kB).

---

## 📢 M5-07 முடிவடைந்த பணிகளின் விரிவான விபரம் (PM Daily-Log Review/Return/Publish UI & Version/Evidence History)

### 1. Contractor PM Daily Operations & Workforce Review Workspace (`CON-SCR-019`)
- **Location:** `src/app/features/active-projects/components/site-ops-workforce-tab/` (`site-ops-workforce-tab.ts`, `.html`, `.scss`, `.spec.ts`)
- **Component:** `SiteOpsWorkforceTabComponent` (`<app-site-ops-workforce-tab [projectId]="projectId()">`)
- **Integrated Under:** `ProjectWorkspaceComponent` (`CON-SCR-017` / `/contractor/projects/:projectId?tab=siteops`)
- **அம்சங்கள்:**
  - **Executive KPI Metrics:**
    - Awaiting PM Review count (`Submitted`), In-Review count, Returned for Rework count, Published to Owner count.
    - Site Attendance: Total man-hours, Present workers, Half-day, Absent.
    - **Commercial Wages Invariant:** PM-க்கு மட்டுமே `Est. Day Wages (LKR)` கணக்கிடப்பட்டு காட்டப்படும்; Site Supervisor பார்வையில் இந்த மதிப்பீடு முற்றிலும் மறைக்கப்பட்டு `0` ஆக மாறும்.
  - **2-Column Prototype-Aligned Split Workspace:**
    - **இடது நெடுவரிசை (Site Labour Muster & PM Verification Gate):**
      - Morning muster photo thumbnail with click-to-zoom Lightbox.
      - **Remote PM Muster Verification Gate:** "Verify & Lock Muster" (locks attendance & triggers 24h privacy purge) vs "Flag Headcount Discrepancy" (requires mandatory reason and prompts supervisor recount).
      - Labour Roster list with trade chips, attendance segmented buttons (`P`, `H`, `A`), and non-login worker registration drawer.
    - **வலது நெடுவரிசை (Submitted Reports Review Feed & Evidence Inspector):**
      - 5 Status Filter Pills: `ALL`, `Submitted`, `InReview`, `Returned`, `Published` with reactive counts.
      - Weather conditions, work summary, delay hours, physical quantities completed, safety notes, and blockers.
      - Field Evidence Photo Gallery with click-to-zoom Lightbox modal and captions.
      - PM return warning box displaying supervisor rework directions when status is `Returned`.
      - Published to Owner confirmation banner showing publisher name and timestamp when status is `Published`.

### 2. PM Daily Report Review Actions & Rework Loops
- **Start PM Review (`InReview`):**
  - PM சமர்ப்பிக்கப்பட்ட அறிக்கையை மதிப்பாய்வு செய்யத் தொடங்கும் போது நிலையை `InReview` ஆக மாற்றுகிறது.
  - காலவரிசையில் (History Event Timeline) "InReview" நடவடிக்கை பதிவு செய்யப்படுகிறது.
  - Role-scoped: Contractor PM மட்டுமே இந்த நடவடிக்கையைத் தூண்ட முடியும்.
- **Return for Correction Workflow (`Returned`):**
  - "Return for Correction" பொத்தானை அழுத்தினால் மாடல் திறக்கும்.
  - **Mandatory Correction Reason:** திருத்தத்திற்கான காரணம் இல்லாமல் அறிக்கையைத் திருப்பியனுப்ப முடியாது (Validation error displayed).
  - உறுதிப்படுத்தியவுடன் நிலை `Returned` ஆக மாறி, மேற்பார்வையாளருக்கு (`SupervisorDailyReportsComponent`) அறிவிப்பு அனுப்பப்பட்டு, அவர்கள் அறிக்கையைத் திருத்தி புதிய பதிப்பாக (Revision v2) சமர்ப்பிக்க வழிவகுக்கும்.
- **Explicit Publish to Owner Confirmation Gate (`Published`):**
  - "Publish to Owner" பொத்தானை அழுத்தினால் சட்டரீதியான உறுதிப்படுத்தல் மாடல் (Modal) தோன்றும்.
  - **Explicit Warning:** "Only after PM publication does this daily report and verified photos become visible to Client Owner in their mobile app."
  - உறுதிப்படுத்தியவுடன் நிலை `Published` ஆக மாறி, பதிப்பாளர் பெயர் (`publishedByName`), நேரம் (`publishedAt`), மற்றும் பதிப்பு எண் (`version`) முத்திரையிடப்படும்.
  - **Owner Visibility Invariant:** PM வெளியிடாத வரை எந்தவொரு வரைவு (Draft), சமர்ப்பிக்கப்பட்ட (Submitted), அல்லது திருப்பி அனுப்பப்பட்ட (Returned) அறிக்கைகளும் Client Owner-க்கு தெரியாது.
  - **Invariants Enforced:** PM Published $\ne$ Owner Viewed $\ne$ Owner Accepted $\ne$ Milestone Signed Off.

### 3. Version History & Chronological Audit Timeline
- ஒவ்வொரு அறிக்கையிலும் பதிப்பு வரலாறு அக்கார்டியன் (`toggleHistory(reportId)`).
- காலவரிசை நிகழ்வுகள் (`DailyReportHistoryEvent`):
  - `Submitted` (v1) $\rightarrow$ `Returned` (PM reason noted) $\rightarrow$ `Resubmitted` (v2) $\rightarrow$ `InReview` $\rightarrow$ `Published`.
  - நிகழ்வு ஒவ்வொன்றிலும் நடவடிக்கை, பயனர் பெயர், பங்கு (`Contractor PM` / `Site Supervisor`), நேரம், மற்றும் புகைப்பட எண்ணிக்கை துல்லியமாக ஆவணப்படுத்தப்படும்.

### 4. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Unit Tests:** `npm test -- --watch=false` → **268/268 Tests Passed (100%)** across 32 test files (`site-ops-workforce-tab.spec.ts` 22 tests cleanly passed).
- **TypeScript Check:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (Component SCSS strictly within 8.00 kB budget).

---

## 📢 M5-08 முடிவடைந்த பணிகளின் விரிவான விபரம் (Supervisor Task Evidence/Completion Forms & Published State Indications)

### 1. Task Evidence & Completion Modal Component
- **Component:** `TaskEvidenceModalComponent` (`<app-task-evidence-modal>`)
- **Location:** `src/app/features/supervisor/components/task-evidence-modal/` (`task-evidence-modal.ts`, `.html`, `.scss`, `.spec.ts`)
- **அம்சங்கள்:**
  - **Site Supervisor Completion Submission Workflow:**
    - மேற்பார்வையாளர் பணியை முடித்ததற்கான சான்றுகளை சமர்ப்பிக்கும் பிரத்யேக மாடல்.
    - **Verification Photo Uploads:** Reusable `ImageUploadDropzoneComponent` மூலம் 1 முதல் 4 சரிபார்ப்புப் புகைப்படங்கள் கட்டாயம் (JPEG/PNG/WEBP, அதிகபட்சம் 5 MB). புகைப்படம் இணைக்கப்படாவிடில் சமர்ப்பிக்கும் பொத்தான் முடக்கப்படும்.
    - **Completion Notes & Measurements:** முடித்த வேலை விவரங்கள், அளவீடுகள், மற்றும் சிறப்புக் குறிப்புகளை உள்ளிடும் வசதி.
    - **Returned for Rework Banner:** PM பணியைத் திருப்பி அனுப்பியிருந்தால் (`Returned`), PM-ன் மறுசீரமைப்பு குறிப்பு (Directive note) தெளிவாகக் காட்டப்படும்.
    - **Resilient Upload & Form Preservation:** பதிவேற்றம் தோல்வியுற்றாலும் பயனர் தட்டச்சு செய்த குறிப்புகள் (notes) அழியாமல் பாதுகாக்கப்படும்.
    - **Site Engineer Feature-Gating:** Site Engineer-க்கு எழுதும் அதிகாரம் (write access) முடக்கப்பட்டுள்ளது (Disabled submit button with tooltip).
  - **Unit Tests:** 7/7 Tests Passed (100%).

### 2. Field Tasks & Blocker Escalation UI Updates (`CON-SCR-028`)
- **Component:** `SupervisorTasksComponent`
- **Location:** `src/app/features/supervisor/pages/supervisor-tasks/`
- **அம்சங்கள்:**
  - **Distinct Lifecycle State Indications:**
    - `Returned for Rework` (சிவப்பு எச்சரிக்கை பேட்ஜ் & PM உத்தரவு பேனர், v2 திருத்த அறிவிப்பு).
    - `Awaiting PM Review` (மஞ்சள் பேட்ஜ், "Reported Complete · Pending PM Review", மேற்பார்வையாளர் சமர்ப்பித்த புகைப்படம் மற்றும் குறிப்புகள்).
    - `Published to Owner` (பச்சை பேட்ஜ், "Published to Owner · Visible on Client Portal", பதிப்பித்த PM பெயர் மற்றும் நேர முத்திரை).
  - **Interactive Action Buttons:**
    - "Acknowledge Instruction" (பணி தொடங்குவதற்கு முன் உறுதிப்படுத்தல்).
    - "Flag Blocker" (5 வகையான களத் தடைகளை escalate செய்யும் மாடல்).
    - "Resolve Blocker" (தடை நீங்கிய பின் மீண்டும் InProgress நிலைக்கு மாற்றுதல்).
    - "Submit Completion Evidence" (`ReportedComplete` நிலைக்கு சான்றுகளுடன் சமர்ப்பித்தல்).
    - "Edit & Resubmit" (PM திருப்பியனுப்பிய பணிக்கான திருத்தப்பட்ட சான்றுகளை சமர்ப்பித்தல்).
    - "View Evidence" (ஏற்கனவே சமர்ப்பிக்கப்பட்ட புகைப்படங்கள் மற்றும் வரலாற்று நிகழ்வுகளை ஆய்வு செய்தல்).
  - **Zero PM Controls Invariant:** "Approve & Publish to Owner", "Make Visible to Owner", "Publish to Owner" போன்ற PM-க்குரிய வெளியீட்டுக் கட்டுப்பாடுகள் மேற்பார்வையாளர் இடைமுகத்தில் முற்றிலும் மறைக்கப்பட்டுள்ளன.
  - **Zero Commercial Data Invariant:** ஒப்பந்த மதிப்பு, சம்பள விகிதங்கள், விலைப்புள்ளி விவரங்கள் 100% தவிர்க்கப்பட்டுள்ளன.
  - **Unit Tests:** 12/12 Tests Passed (100%).

### 3. Scoped Project Execution Workspace Updates (`CON-SCR-027`)
- **Component:** `SupervisorProjectWorkspaceComponent`
- **Location:** `src/app/features/supervisor/pages/supervisor-project-workspace/`
- **அம்சங்கள்:**
  - Tasks தாவலில் (`activeTab() === 'tasks'`) அனைத்து பணி நிலைகளின் துல்லியமான காட்சிப்படுத்தல்.
  - பணி அட்டைகளில் சிறு புகைப்பட கேலரி (Thumbnail Gallery) மற்றும் பெரிதாக்கிப் பார்க்கும் **Photo Lightbox Modal**.
  - Blocker flagging மற்றும் Resolution பொறிமுறை.
  - `TaskEvidenceModalComponent` ஒருங்கிணைப்பு மற்றும் சமர்ப்பித்த பின் தோன்றும் உறுதிப்படுத்தல் பேனர் (Feedback banner).
  - **Unit Tests:** 12/12 Tests Passed (100%).

### 4. Reactive State Management & Invariants Enforced
- **Service:** `SupervisorOperationsService` (`supervisor-operations.service.ts`)
- **Reactive State:** Angular Signals (`tasks = signal<ProjectTask[]>([...MOCK_TASKS])`).
- **Core Operations:**
  - `submitTaskCompletion(taskId, payload)`: குறைந்தபட்சம் 1 புகைப்படம் கட்டாயம், Site Engineer-க்கு அனுமதி மறுப்பு, நிலையை `ReportedComplete` ஆகவும் `pmReviewStatus` ஐ `AwaitingReview` ஆகவும் மாற்றுகிறது.
  - `returnTaskForCorrection(taskId, reason)`: கட்டாயக் காரணம் தேவை, பதிப்பு எண்ணை ($v2$) உயர்த்துகிறது, நிலையை `Returned` ஆக மாற்றுகிறது.
  - `publishTaskToOwner(taskId, publisherName)`: PM வெளியீடு உறுதிப்படுத்தப்பட்ட பின் மட்டுமே `publishedToOwner: true` மற்றும் `pmReviewStatus: 'Published'` ஆக மாறும்.
- **Invariants Strictly Enforced:**
  1. Supervisor Submission $\ne$ PM Review $\ne$ PM Publication $\ne$ Owner Acceptance.
  2. Supervisor-சமர்ப்பித்த வேலை தானாக Owner-க்கு போகாது; PM ஆய்வு செய்து வெளியிட்ட பிறகே Owner portal-ல் தோன்றும்.
  3. Site Engineer write actions strictly forbidden.
  4. Zero Commercial Data across all supervisor task interfaces.
- **Unit Tests:** 28/28 Tests Passed (100%).

### 5. சோதனைகள் & Build சான்றுகள் (Test & Build Verification)
- **Full Unit Test Suite:** `npm test -- --watch=false` → **291/291 Tests Passed (100%)** across 33 test files.
- **TypeScript Strict Check:** `npx tsc --noEmit` → **0 Errors**.
- **Production Build:** `npm run build` → **0 Warnings, 0 Errors** (All styles strictly within 8.00 kB budget; `supervisor-project-workspace.scss` 7.95 kB).
