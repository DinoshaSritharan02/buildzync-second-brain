# BuildZync – Platform Administration & Governance Portal UI/UX Architecture Handover Specification

**Document ID:** `BZ-HANDOVER-ADM-WEB-2026-V1.1-CORRECTED`  
**Target Application:** BuildZync Platform Administration & Compliance Web Portal (`buildzync-admin-web` / `buildzync-web/src/app/features/admin`)  
**Target Engineering Architecture:** Feature-First Clean Architecture + MVVM (Angular 22.1 Standalone Signal-Based State)  
**Design Source Baseline:** Implemented Angular 22.1 Standalone Prototype (`buildzync-web/src/app/features/admin/`, `admin-auth.component.ts`, `admin-shell.component.ts`, `admin-shared.ts`, `mock-commercial-governance.service.ts`)  
**Security Baseline:** Mandatory Multi-Factor Authentication (`adminMfaGuard`), Tenant Boundary Isolation, Zero Direct Commercial Access, and Chronological Audit Trail Logging  
**Currency & Regional Format:** Sri Lankan Rupees (`LKR #,###`), `DD MMM YYYY` dates, Sri Lankan Districts & CIDA Grading (`C1`–`C3`, `SP`)  

---

## Document Control & Epistemic Status Legend

In strict accordance with handover governance, this document describes **only what has actually been designed and implemented in the prototype UI** and explicitly distinguishes confirmed governance rules from unconfirmed backend/infrastructure details without inventing APIs or database schemas:

| Status Tag | Meaning |
| :--- | :--- |
| **[Implemented in design]** | Fully built, styled, and interactive in the `buildzync-web` Platform Admin prototype (`features/admin/`, `admin-auth.component.ts`, `admin-shell.component.ts`) with reactive state transitions. |
| **[Confirmed requirement]** | Business invariant or governance security validation explicitly enforced in prototype guards (`guards.ts`), stores (`buildzync-store.service.ts`), or governance handlers (`mock-commercial-governance.service.ts`). |
| **[Proposed]** | UI hook, CSV exporter, or visual placeholder present in the prototype where production backend/storage/notification infrastructure is recommended. |
| **[TBD]** | Detail not defined in the UI prototype (e.g., server-side pagination cursor, TOTP authenticator RFC 6238 key generation, enterprise SIEM syslog transport); requires product/security sign-off. |

> **Privacy & Tenant Isolation Invariant:** In strict accordance with platform privacy governance, Platform Administrators have **zero direct access to live site chat conversations, private contractor bank accounts, worker wage rates, or commercial markup negotiations**. Access to private project records is disabled by default (`ADM-SCR-005` & `ADM-SCR-009`); exceptional access requires explicit recorded authorization.

> **Correction — ADM-PRIV-01 (production field-level redaction):** The prototype `ADM-SCR-005` visibly includes individual contract values, financial-progress gauges, site plot addresses and Owner contacts while the stated privacy boundary provides metadata-only oversight. These are **observed prototype fields, not an approved production entitlement**. Default server projection must omit those sensitive financial/contact/address fields unless an explicit, narrowly scoped, audited policy separately authorises each field. Admin visibility of a project is not authority to see Contractor-private commercial details. Production masking/sanitisation is **required; policy is OPEN**.

---

> **FINAL-SYSTEM CORRECTION STATUS — 17 Nov 2026:** This corrected handover preserves the original screen catalogue, user-case traceability, documented prototype observations, and UI/UX detail. The three uploaded handovers are the *user-designated final UI scope* and take precedence over older v2.1 scope documents **for explicitly documented differences** (not for silently invented capabilities). The original v2.1 architecture pack remains a reference for cross-app privacy and data-integrity constraints where nonconflicting. A prototype screenshot, local-state simulation, demo credential or mock gateway is **not** evidence of production backend implementation. Where a necessary backend/API/permission/UX decision is missing, it is marked **OPEN — decision required** rather than claimed fixed in code. See the companion *Cross-Application Contracts & Open Decisions* and *Corrections & Validation Report*.

## Deliverable Package Index (All 16 Required Handover Deliverables)

1. **Deliverable 1 — Complete Screen Inventory Table** → [Section 1](#1-complete-screen-inventory)
2. **Deliverable 2 — Detailed Screen-by-Screen UI Specifications** → [Section 2](#2-screen-by-screen-ui-specification)
3. **Deliverable 3 — Complete UI Action Matrix** → [Section 3](#3-button-and-user-action-details)
4. **Deliverable 4 — Form and Field Data Dictionary** → [Section 4](#4-form-and-field-specifications)
5. **Deliverable 5 — Navigation Tree and User Flow Diagram** → [Section 5](#5-navigation-and-routing)
6. **Deliverable 6 — Feature-to-Screen Mapping Matrix** → [Section 6](#6-feature-and-module-mapping)
7. **Deliverable 7 — Role-Based Screen and Action Permission Matrix** → [Section 7](#7-user-roles-and-permissions)
8. **Deliverable 8 — Workflow Diagrams and State Transition Matrix** → [Section 8](#8-workflow-and-status-details)
9. **Deliverable 9 — Screen Data Requirements Matrix** → [Section 9](#9-ui-data-requirements)
10. **Deliverable 10 — UI State and Interaction Matrix** → [Section 10](#10-ui-state-management-details)
11. **Deliverable 11 — Reusable Component Inventory** → [Section 11](#11-component-reusability)
12. **Deliverable 12 — File Interaction Specification** → [Section 12](#12-document-and-file-management)
13. **Deliverable 13 — Cross-Application Integration Matrix** → [Section 13](#13-cross-application-integration)
14. **Deliverable 14 — Responsive Behaviour Specification** → [Section 14](#14-responsive-ui-behaviour)
15. **Deliverable 15 — Design Tokens and Component Guidelines** → [Section 15](#15-design-system-details)
16. **Deliverable 16 — Error and Edge Case Matrix, Acceptance Checklist, Open Decisions & End-to-End Traceability (`ADM-UC-001` to `ADM-UC-035`)** → [Sections 16](#16-error-handling-and-edge-cases), [17](#17-ui-acceptance-criteria), [18](#18-open-questions-and-design-decisions), and [19](#19-mandatory-end-to-end-traceability-matrix-adm-uc-001-to-adm-uc-035)

---

## 1. Complete Screen Inventory

**Deliverable 1:** Every designed screen, sub-view, modal, and drawer in the Platform Administration Portal (`ADM-SCR-001` through `ADM-SCR-009`).

| Screen ID | Screen Name | Module / Feature Name | Screen Purpose | Allowed Roles | Parent Shell & Route Path | Sub-Views, Tabs, Modals & Drawers | Type | Responsive Versions | Related Use-Case IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ADM-SCR-001` | Platform Admin Sign-In & MFA Gateway | 1. Security & Admin Authentication | Secure gateway for invited administrators enforcing 2-step credentials and mandatory 6-digit MFA authenticator code. | Unauthenticated / Invited Admin | Standalone `/admin/auth` (`AdminAuthComponent`) | 5 Step Views (`credentials`, `mfa`, `forgot`, `reset-password`, `reset-success`); 1-Click Demo Fill (`123456`). | Standalone Screen | Desktop Split (`1440px`), Tablet/Mobile Stack (`<=960px`) | `ADM-UC-001`, `ADM-UC-002`, `ADM-UC-003` |
| `ADM-SCR-002` | Platform Administration Shell | 1. Security & Admin Authentication | Persistent command chrome hosting deep-navy governance sidebar, architectural skyline artwork, and session user controls. | Authenticated `PlatformAdmin` (MFA-verified) | Layout Container `/admin/*` (`AdminShellComponent`) | Left Deep-Navy Sidebar; Top Mobile Bar; Off-Canvas Backdrop (`mobileOpen`); Sign-Out Confirmation Modal (`signOutModalOpen`). | Shell Layout Container | Desktop Fixed Sidebar (`248px`), Tablet/Mobile Drawer | `ADM-UC-002`, `ADM-UC-004` |
| `ADM-SCR-003` | Platform Command Dashboard | 2. Platform Analytics & Executive KPI Horizon | Executive macro overview of platform health, registrations trend line charts, user distribution donut charts, and verification backlog. | Authenticated `PlatformAdmin` | `/admin/dashboard` (`AdminDashboardComponent`) | Timeframe Selector (`30d`, `90d`, `all`); 3-KPI Horizon Strip; Multi-Series Registrations Line SVG; User Distribution Donut SVG. | Standalone Shell Screen | Desktop 2-Col Grid, Tablet/Mobile 1-Col Stack | `ADM-UC-005`, `ADM-UC-006` |
| `ADM-SCR-004` | Users & Organizations Directory | 3. User & Organization Management | Audit, filter, search, suspend, or reactivate all Project Owners, Main Contractors, and Site Staff across the platform. | Authenticated `PlatformAdmin` | `/admin/users` (`AdminUsersComponent`) | Filter Popover (`Role`, `Account State`); User Detail Slide-Out Panel (`selectedUser`); Suspend User Modal (`confirmSuspend`); Reactivate Modal; CSV Export. | Standalone Shell Screen | Desktop Master-Detail (`1.2fr` + `0.8fr`), Mobile Stack | `ADM-UC-007` to `ADM-UC-011` |
| `ADM-SCR-005` | Projects & Construction Oversight | 4. Project Portfolio Oversight | Non-invasive platform-wide construction project monitor enforcing default privacy locks on private operational site ledgers. | Authenticated `PlatformAdmin` | `/admin/projects` (`AdminProjectsComponent`) | Lifecycle Tabs (`ALL`, `Draft`, `Active`, `OnHold`, `Completed`); District Popover; Project Detail Panel (`Overview`, `Participants`, `History`); Privacy Lock Banner. | Standalone Shell Screen | Desktop Master-Detail Split, Mobile Stack | `ADM-UC-012`, `ADM-UC-013`, `ADM-UC-014` |
| `ADM-SCR-006` | Business Verification & Compliance Queue | 5. Business Verification & Compliance | Adjudicate CIDA grades and Business Registration Numbers (BRN) for contracting firms; evaluate evidence documents and appeals. | Authenticated `PlatformAdmin` | `/admin/verification` (`AdminVerificationComponent`) | 7 Status KPIs; Multi-criteria Filter Menu; Verification Review Panel (`Overview`, `Evidence History`, `Checklist`, `Audit`); Decision Modal (`Approve`, `Needs Info`, `Reject`, `Revoke`); CSV Export. | Standalone Shell Screen | Desktop 2-Col Split, Tablet/Mobile Stack | `ADM-UC-015` to `ADM-UC-020` |
| `ADM-SCR-007` | Platform Notifications & Announcements | 6. Communications & Announcements | Monitor transactional alert delivery health and compose platform-wide broadcast announcements to targeted user groups. | Authenticated `PlatformAdmin` | `/admin/notifications` (`AdminNotificationsComponent`) | 3 Navigation Tabs: `Inbox` (with read/category filters), `Announcements` (Composer + Broadcast History), and `Delivery Health` (retry queue). | Standalone Shell Screen | Desktop Multi-Tab View, Mobile Stack | `ADM-UC-021`, `ADM-UC-022`, `ADM-UC-023` |
| `ADM-SCR-008` | Platform Audit & Governance Log | 7. Audit Logging & Security Forensics | Comprehensive, immutable chronological audit trail tracking administrative actions, MFA logins, and security violations. | Authenticated `PlatformAdmin` | `/admin/audit` (`AdminAuditComponent`) | 3 Audit Filter Tabs (`Activity Log`, `Sign-In & MFA`, `Access Denied / Security`); Outcome Filter (`Success`/`Failed`); Entity Filter; Detail Modal; CSV Export. | Standalone Shell Screen | Desktop Full Table, Tablet/Mobile Scrollable Table | `ADM-UC-024`, `ADM-UC-025`, `ADM-UC-026` |
| `ADM-SCR-009` | Platform Configuration & Settings Hub | 8. Platform Configuration & Settings | Centralized control center managing notification templates, policy documents, administrator profiles, and trade taxonomies. | Authenticated `PlatformAdmin` | `/admin/settings` (`AdminSettingsComponent`) | 5 Sub-Views: `Settings Hub`, `Notification Templates` (Editor), `Policy & Help Records` (Editor), `My Profile & Sessions` (Revoke sessions), `Service Categories & Privacy`. | Standalone Multi-Section Screen | Desktop Split Layout, Mobile Stack | `ADM-UC-027` to `ADM-UC-035` |

---

## 2. Screen-by-Screen UI Specification

**Deliverable 2:** Detailed layout, visual hierarchy, interactive controls, conditional states, modals, and validation rules for every screen in `ADM-SCR-001` through `ADM-SCR-009`.

---

### `ADM-SCR-001`: Platform Admin Sign-In & MFA Gateway (`/admin/auth`) `[Implemented in design]`
- **Layout & Visual Hierarchy:**
  - **Desktop Split (`1440px`):** Left dark governance branding column (`adm-auth-left`, `#0B132B` to `#0F172A` gradient with blueprint arc SVG, orange bottom accent `#FF7A00`, and trust badges) + Right light workspace column (`adm-auth-right`, clean `#F8FAFC` surface with centered card `max-width: 440px`).
  - **Tablet & Mobile (`<=960px`):** Left marketing column collapses; single-column light card with top logo and home link.
- **5 Progressive Authentication Steps:**
  1. **Step 1 — Credentials (`step === 'credentials'`):**
     - Fields: Email address (`email`, `type="email"`, hint `admin@company.com`) and Password (`password`, toggleable obscured/visible `showPw`).
     - Actions: `Sign In to Console` primary button (`submitCredentials()`), `Forgot password?` link (`step.set('forgot')`).
     - Validation: Email must be valid non-empty string; password non-empty; rejects non-admin credentials with red banner `"Platform Admin access required."`
  2. **Step 2 — Mandatory MFA Verification (`step === 'mfa'`):**
     - Prompt: Security banner `"Enter the 6-digit verification code from your authenticator app (Google Authenticator, Microsoft Authenticator, or 1Password)."`
     - Input: 6 individual numeric inputs (`mfaDigits[0..5]`, `maxlength="1"`, auto-advancing focus) or single paste handler.
     - Controls: `Verify & Enter Console` primary button (`submitMfa()`), `Resend Code` link (with 30-second cooldown timer), and **Demo 1-Click Fill** button (`fillDemoMfa()` sets `'123456'`).
     - Success: Sets `store.adminMfaVerified() = true`, logs `MFA_CHALLENGE_SUCCEEDED` in audit log, and routes to `/admin/dashboard`.
  3. **Step 3 — Forgot Password (`step === 'forgot'`):**
     - Input: Email address (`resetEmail`); `Send Recovery Instructions` CTA.
  4. **Step 4 — Reset Password (`step === 'reset-password'`):**
     - Inputs: 6-digit recovery code, New Password (`>=8` chars, letters + numbers), Confirm Password.
  5. **Step 5 — Reset Success (`step === 'reset-success'`):**
     - Confirmation checkmark and `Return to Sign In` CTA.

---

### `ADM-SCR-002`: Platform Administration Shell (`AdminShellComponent` — `/admin/*`) `[Implemented in design]`
- **Persistent Chrome Structure:**
  - **Left Deep-Navy Sidebar (`248px` width, fixed):**
    - Brand emblem: BuildZync logo pill + `BuildZync` title + `PLATFORM ADMINISTRATION` uppercase sub-caption.
    - Navigation menu: 7 primary routes with crisp stroke icons:
      1. `Dashboard` (`/admin/dashboard`, icon `dashboard`)
      2. `Users` (`/admin/users`, icon `users`)
      3. `Projects` (`/admin/projects`, icon `briefcase`)
      4. `Verification` (`/admin/verification`, icon `shield`, with dynamic orange badge counter `pendingVerifications()`)
      5. `Notifications` (`/admin/notifications`, icon `bell`, with unread orange indicator dot)
      6. `Audit Log` (`/admin/audit`, icon `file`)
      7. `Settings` (`/admin/settings`, icon `settings`)
    - Bottom Area: Architectural building skyline SVG artwork (`adm-skyline`) with subtle blue/slate towers + Outlined `Sign Out` button (`signOutModalOpen.set(true)`).
  - **Top Navigation Bar (Mobile / Responsive `<=1080px`):**
    - Hamburger button toggling mobile off-canvas drawer (`mobileOpen`), active breadcrumb path, and Administrator Avatar dropdown menu.
  - **Sign-Out Confirmation Modal:**
    - Title: `"Confirm Sign Out"`
    - Message: `"Are you sure you want to terminate your administrative console session? Active MFA verification will be cleared."`
    - Actions: Red `Sign Out` button (`confirmSignOut()` -> clears session -> routes `/admin/auth`) and Outlined `Cancel` button.

---

### `ADM-SCR-003`: Platform Command Dashboard (`AdminDashboardComponent` — `/admin/dashboard`) `[Implemented in design]`
- **Header & Controls:** Breadcrumb (`Platform Admin > Dashboard`), Title (`Platform Dashboard`), Subtitle (`Here’s what’s happening across the BuildZync platform today.`), and Timeframe Dropdown (`Last 30 Days` [default], `Last 90 Days`, `All Time`).
- **3-KPI Horizon Strip:**
  1. **Total Users (`/admin/users` clickable):** Blue user icon box, live count (excluding admin users), and growth indicator pill (`↑ +12%`).
  2. **Projects (`/admin/projects` clickable):** Blue briefcase icon box, total projects count, and growth pill (`↑ +15%`).
  3. **Pending Verification (`/admin/verification` clickable):** Orange shield icon box, count of applications in `Pending Review` / `Needs Information` / `Appealed`, and subtitle `Needs admin review`.
- **Dual Visual Analytics Charts:**
  1. **Left: Account Registrations Multi-Series SVG Trend Chart (`dash-line-svg`):**
     - Renders smooth vector curves with gradient area fills for:
       - Project Owners (Orange line `#FF7A00`)
       - Main Contractors (Cyan line `#00A8FF`)
       - Contractor Site Staff (Purple line `#8B5CF6`)
     - Monthly axis points with white indicator circles, horizontal reference gridlines (`30`, `20`, `15`, `10`, `5`), and inline legend.
  2. **Right: User Distribution SVG Donut Chart (`dash-donut-svg`):**
     - Centered circular donut chart (`180x180px`, `stroke-width: 24px`) displaying total user count in center.
     - Interactive legend rows displaying dot color, role label, absolute count, and percentage share (`%`).

---

### `ADM-SCR-004`: Users & Organizations Directory (`AdminUsersComponent` — `/admin/users`) `[Implemented in design]`
- **Header & Controls:**
  - Breadcrumb (`Platform Admin > Users`), Title (`User Management`), Subtitle (`Audit, monitor and govern all platform accounts across Sri Lanka.`).
  - Search input (live query filtering by full name, email, company trading name, or User ID).
  - Multi-select Filter Popover:
    - Account Role Filter: `ALL`, `Project Owner`, `Main Contractor`, `Contractor Staff`.
    - Account State Filter: `ALL`, `Active`, `Pending`, `Suspended`.
  - `Export Directory` CTA: Triggers client-side CSV download (`buildzync-users-directory.csv`) and success toast.
- **User Directory Table:**
  - Columns: User (`avatarToneClass` initial avatar + Full Name), Email Address, Category (Role badge: `Project Owner` blue, `Main Contractor` orange, `Contractor Staff` purple), Organization / Business Name, Account State (`Active` green, `Suspended` red, `Pending` amber), Registered Date, Action (`View Details →`).
  - Hover row highlight; clicking anywhere on row opens User Detail Slide-Out.
- **User Detail Slide-Out Panel (`selectedUser`):**
  - Displays user avatar, full name, role badge, account state capsule, and User ID (`USR-...`).
  - Account Metadata: Email, Phone, Linked Organization, Token Security Version (`vN`), Failed Login Attempts count, Registration Date.
  - Active Project Associations: Pill list of assigned construction sites.
  - Governance Action Buttons:
    - **`Suspend User Account`** (visible when `accountState === 'Active'`): Opens Suspend Modal requiring Policy Reference (`policyRef`, default `SEC-2026-001`) and Mandatory Suspension Rationale (`actionReason *`). Enforces self-suspension guard (admin cannot suspend their own account). Calls `gov.adminRestrictUser(id, reason)` -> sets `accountState = 'Suspended'`, increments `tokenVersion`, and logs `USER_ACCOUNT_SUSPENDED`.
    - **`Reactivate Account`** (visible when `accountState === 'Suspended'`): Opens Reactivate Modal requiring reactivation notes -> calls `gov.adminReactivateUser(id, reason)` -> restores `Active` status.

---

### `ADM-SCR-005`: Projects & Construction Oversight (`AdminProjectsComponent` — `/admin/projects`) `[Implemented in design]`
- **Header & Controls:** Breadcrumb (`Platform Admin > Projects`), Title (`Projects Oversight`), Subtitle (`Macro governance and compliance monitoring across Sri Lankan construction builds.`).
- **Privacy Lock Banner (`ap-banner--amber`):** `"Access to private project records (site diaries, worker wage sheets, commercial markup negotiations) is disabled by default. Administrators can inspect project metadata, contract value, district, and compliance status."`
- **Filter Bar & Lifecycle Tabs:**
  - Lifecycle Tabs: `All Projects`, `Draft`, `Active`, `On Hold`, `Completed`.
  - District Filter Popover: Multi-select dropdown filtering by Sri Lankan district (`Colombo`, `Kandy`, `Galle`, `Gampaha`, `Kurunegala`, etc.).
  - Search input (filters by project title, address, owner name, or contractor name).
- **Projects Oversight Grid:**
  - Project Cards displaying Cover thumbnail, Project Title, District badge, Origin badge (`Owner Tender` vs `Contractor Initiated`), Status capsule, Physical Progress bar, Financial Progress bar, Approved Contract Sum (`LKR`), and `Inspect Project →` button.
- **Project Detail Slide-Out Panel (`selectedProject`):

    - **Production redaction gate (not prototype behaviour):** Do not send the individual project contract amount, financial progress, full site address or Owner contact through the Admin Projects API by default; suppress/mask corresponding cards and fields until an approved disclosure matrix grants them. Prototype items listed below remain for UI correction tracking only.**
  - **Tab 1 — Overview:** Displays Project Title, District, Site Plot Address, Estimated Size (`sq.ft`), Target Handover Date, Baseline Contract Sum (`LKR`), and Dual Progress gauges (`Physical Verified %` vs `Financial Verified %`).
  - **Tab 2 — Participants:** Linked Project Owner details (Name, Contact, CIDA ID) and Main Contractor Organization details (Company Name, CIDA Grade, Assigned Staff count).
  - **Tab 3 — History & Compliance:** Chronological milestone completion timestamps and compliance audit notes.

---

### `ADM-SCR-006`: Business Verification & Compliance Queue (`AdminVerificationComponent` — `/admin/verification`) `[Implemented in design]`
- **Header & Controls:** Breadcrumb (`Platform Admin > Verification`), Title (`Business Verification Queue`), Subtitle (`Review CIDA registrations and legal business compliance submissions for contracting firms.`).
- **7 Status KPI Badges Bar:**
  1. `Pending Review` (Orange clock, count)
  2. `Needs Information` (Blue file, count)
  3. `Verified` (Green check, count)
  4. `Rejected` (Red cross, count)
  5. `Expired` (Purple clock, count)
  6. `Revoked` (Red alert, count)
  7. `Appealed` (Purple shield, count)
  - Clicking any KPI badge live-toggles `stateFilter` to that state.
- **Filter & Search Controls:** Search by Company Name, Applicant Name, BRN, or Case ID (`VER-...`); Account State filter (`Active`, `Pending`, `Suspended`). `Export Queue` CTA (downloads `buildzync-verification-queue.csv`).
- **Master Queue Table:**
  - Columns: Case ID, Company Name (with initial avatar), Business Reg No (`BRN`), CIDA Grade (`C1`–`C3`, `SP`), Verification State badge, Account State capsule, Evidence Version (`v1`, `v2`), Submitted Date, Action (`Review Case →`).
- **Verification Case Review Panel (`selectedReq`):**
  - **Header:** Company Name, BRN, CIDA Grade, Current State pill, and Sticky Action Bar (`Approve Verification`, `Request More Info`, `Reject Application`, `Revoke Verification`).
  - **Sub-Tab 1 — Overview & Company Profile:** Displays trading name, legal name, registered head office address, applicant contact, years in business, and platform account standing.
  - **Sub-Tab 2 — Evidence Documents (`evidenceHistory`):** Lists every document uploaded by the contractor (`BRN Certificate`, `CIDA Registration Book`, `Tax Clearance TIN`, `Past Completion Certificates`) with upload version (`v1`, `v2`), file format (`PDF`/`PNG`), file size, and tap-to-inspect viewer.
  - **Sub-Tab 3 — Compliance Checklist:** Interactive administrative verification checklist:
    - `CHK-BRN`: Business Registration verified against Department of Registrar of Companies Sri Lanka.
    - `CHK-CIDA`: CIDA contractor grading actively verified on Construction Industry Development Authority register.
    - `CHK-TAX`: Taxpayer Identification Number (TIN) validity check.
    - `CHK-ID`: Primary contractor authorized signatory identification verified.
  - **Sub-Tab 4 — Audit History:** Chronological log of past submissions, appeals (`appealStatement`), and administrative decision notes.
- **Administrative Decision Modals (`submitDecision`):**
  - **Approve Modal (`mode === 'Approve'`):** Pre-fills standard scope: `"Business Registration & CIDA Grade Documented (Not Workmanship Guarantee)"`, requires Certificate Expiry Date (`expiryInput`, e.g. `2027-11-30`), and decision note. Blocks approval if any mandatory checklist item is unchecked (`adminDecideVerification`).
  - **Request More Info Modal (`mode === 'Needs Information'`):** Requires specific information requested from applicant.
  - **Reject Modal (`mode === 'Rejected'`):** Requires mandatory rejection rationale.
  - **Revoke Modal (`mode === 'Revoked'`):** Requires formal revocation grounds.

---

### `ADM-SCR-007`: Platform Notifications & Announcements (`AdminNotificationsComponent` — `/admin/notifications`) `[Implemented in design]`
- **Header:** Breadcrumb (`Platform Admin > Notifications`), Title (`Platform Communications`), Subtitle (`Manage system-wide alerts, operational broadcast announcements, and delivery status.`).
- **3 Main Navigation Tabs:**
  1. **Tab 1 — Platform Inbox (`inbox`):**
     - Real-time stream of all platform-generated notifications.
     - Filters: Read State (`ALL`, `UNREAD`, `READ`), Category Dropdown (`Finance`, `Verification`, `Tender`, `Governance`, `System`), Search input.
     - Notification Cards: Icon box, Title, Message body, timestamp, unread indicator dot, and `Inspect Related →` deep-link button.
  2. **Tab 2 — Announcements (`announcements`):**
     - **Broadcast Announcement Composer:**
       - Announcement Title (`annTitle *`, input)
       - Target Audience Dropdown (`annAudience *`: `All Users`, `Project Owners`, `Contractors`)
       - Message Body (`annBody *`, multi-line textarea)
       - Optional Schedule Date (`annSchedule`)
       - `Publish Announcement` CTA: Calls `gov.adminPublishAnnouncement(...)` -> dispatches notification to all users matching target audience -> appends to announcement history.
     - **Announcement History Table:** Title, Target Audience badge, Published At timestamp, Created By Administrator, Status (`Dispatched`).
  3. **Tab 3 — Delivery Diagnostics (`delivery`):**
     - Outbox delivery health table tracking transactional email and SMS dispatches.
     - Columns: Message ID, Recipient Email, Channel (`Email`/`SMS`), Status (`Delivered` green, `Failed` red, `Queued` amber), Retry Count, Last Attempt.
     - Action: `Retry Delivery` button (`adminRetryDeliveryRecord`).

---

### `ADM-SCR-008`: Platform Audit & Governance Log (`AdminAuditComponent` — `/admin/audit`) `[Implemented in design]`
- **Header & Controls:**
  - Breadcrumb (`Platform Admin > Audit Log`), Title (`Platform Audit & Security Forensics`), Subtitle (`Immutable, chronological ledger of all platform administrative, security, and verification actions.`).
  - `Export Audit Log` CTA: Downloads `buildzync-audit-log.csv` and logs `AUDIT_LOG_EXPORTED` in store.
- **3 Forensic Log Tabs:**
  1. **Activity Log (`activity`):** All administrative events (verification decisions, user suspensions, policy updates, template edits, announcements).
  2. **Sign-In & MFA (`signin`):** All authentication attempts (successful console logins, failed password attempts, MFA challenge successes/failures).
  3. **Access Denied / Security (`access`):** Role guard denials (`UNAUTHORIZED_ROLE_ROUTE_DENIED`), unassigned project access attempts, and suspension intercepts.
- **Filter Controls:**
  - Search input (filters by actor name, action type, target ID, or event details).
  - Outcome Filter: `ALL`, `Succeeded` (`Success`), `Failed / Denied` (`Failed`).
  - Entity Filter Dropdown: Filters by target record type (`ContractorOrganization`, `UserAccount`, `VerificationRequest`, `Project`, `PolicyRecord`).
- **Forensic Audit Table:**
  - Columns: Timestamp (`DD MMM YYYY, HH:mm`), Actor (Admin Name / System / User), Action Type (Monospace tag: `VERIFICATION_APPROVED`, `USER_SUSPENDED`, `MFA_CHALLENGE_SUCCEEDED`, `ROLE_DENIED`), Target Entity & ID, Outcome badge (`Success` green, `Failed` red), Event Details summary, `Inspect →` button.
- **Event Detail Modal (`selectedEvent`):**
  - Full-screen backdrop showing raw JSON metadata, IP address, user agent, before/after values, and associated policy reference.

---

### `ADM-SCR-009`: Platform Configuration & Settings Hub (`AdminSettingsComponent` — `/admin/settings`) `[Implemented in design]`
- **Structure:** Multi-view settings module navigated via breadcrumb (`section` signal):
  1. **Section 1 — Settings Hub (`section === 'hub'`):**
     - Overview navigation cards:
       - **Notification Templates Card:** Displays published/draft template count, click -> opens `templates`.
       - **Policy & Help Records Card:** Displays legal doc counts, click -> opens `policies`.
       - **Trade Taxonomies & Privacy Card:** Displays CIDA trade categories and privacy controls, click -> opens `taxonomy`.
       - **My Profile & Sessions Card:** Displays admin contact details and active sessions, click -> opens `profile`.
     - Privacy Isolation Notice: Prominent blue security banner explaining zero-access boundaries.
  2. **Section 2 — Notification Templates Editor (`section === 'templates'`):**
     - Master-Detail view: Left table of platform email/SMS templates (`t.id`, `t.name`, `t.channel`, `t.status`); Right editor card.
     - Editor Fields: Template Name, Subject line, Message Body (supporting dynamic tokens `{{ name }}`, `{{ projectTitle }}`, `{{ verificationState }}`), Status (`Published` / `Draft`).
     - Actions: `Save Template` (`adminSaveNotificationTemplate`), `+ Create Template`.
  3. **Section 3 — Policy & Help Records Editor (`section === 'policies'`):**
     - Master-Detail view of platform legal documents (`Terms of Service`, `Privacy Policy`, `Verification Disclaimer`, `Field Operations FAQ`).
     - Editor Fields: Document Title, Document Type dropdown, Version tag (`v1.0`), Legal Summary / Markdown content textarea.
     - Actions: `Save Draft` or `Publish Record` (`adminSavePolicyDoc`).
  4. **Section 4 — My Profile & Sessions (`section === 'profile'`):**
     - Displays Admin Avatar, Full Name, Email, Phone, Role badge (`Platform Admin`).
     - Underline Tabs: `Personal information` (with inline `Edit Profile` form), `Security` (MFA status, Token Version `vN`, failed login count), `Sessions`.
     - Sessions Tab: Lists active console sessions with IP and last login; exposes **`Revoke Other Active Sessions`** CTA (`adminRevokeSessions` increments `tokenVersion`, invalidating stale sessions while keeping active verified console).
  5. **Section 5 — Service Categories & Privacy Controls (`section === 'taxonomy'`):**
     - Left: Platform Service Categories list (`Residential`, `Eco Villas`, `Renovations`, `Commercial`) with trilingual names (`nameEn`, `nameTa`, `nameSi`) and active toggle.
     - Right: Privacy Isolation Rules box listing strict role boundaries and data retention rules (e.g. `MUSTER_PHOTO_PURGE: 0 days retention upon PM verification`).

---

## 3. Button and User Action Details

**Deliverable 3:** Complete UI Action Matrix covering every button, action, and modal trigger in the Platform Admin Portal (`ACT-ADM-01` through `ACT-ADM-28`).

| Action ID | Screen ID(s) | Button / Control Label | Visual Style & Location | Pre-Conditions / Enablement Rule | State Mutation (`BuildZyncStoreService` / `gov`) | UI Outcome / Navigation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ACT-ADM-01` | `ADM-SCR-001` | `Sign In to Console` | Primary Safety Orange `#EA580C` | Valid email & non-empty password | Calls `MockAuthService.validateAdminCredentials` | Moves to Step 2 (`step = 'mfa'`) |
| `ACT-ADM-02` | `ADM-SCR-001` | `Verify & Enter Console` | Primary Safety Orange `#EA580C` | 6 digits entered in `mfaDigits` | Calls `validateMfa(code)` -> sets `adminMfaVerified = true` | Logs audit event; routes to `/admin/dashboard` |
| `ACT-ADM-03` | `ADM-SCR-001` | `1-Click Demo Fill (123456)` | Soft grey outlined button | Visible on MFA step | Sets `mfaDigits = ['1','2','3','4','5','6']` | Auto-submits MFA challenge |
| `ACT-ADM-04` | `ADM-SCR-002` | `Sign Out` | Outlined button in sidebar bottom | Always enabled | Opens `signOutModalOpen = true` | Displays confirmation dialog |
| `ACT-ADM-05` | `ADM-SCR-002` | Confirm `Sign Out` | Red primary button in modal | Modal open | Clears `adminMfaVerified`, resets user | Closes modal; routes `/admin/auth` |
| `ACT-ADM-06` | `ADM-SCR-003` | Timeframe Selector | Dropdown in dashboard header | Always enabled | Sets `period` signal (`30d`, `90d`, `all`) | Recalculates metrics and chart curves |
| `ACT-ADM-07` | `ADM-SCR-004` | Search Users (`searchQuery`) | Search input with icon | Text input | Filters computed `filteredUsers` | Live updates directory table |
| `ACT-ADM-08` | `ADM-SCR-004` | Filter Users (`Role` / `State`) | Filter popover dropdown | Filter options clicked | Sets `roleFilter` / `stateFilter` | Updates active filter badge & table |
| `ACT-ADM-09` | `ADM-SCR-004` | `View Details →` | Table row or text button | Always enabled | Sets `selectedUserId = id` | Slides open User Detail panel |
| `ACT-ADM-10` | `ADM-SCR-004` | `Suspend User Account` | Red outlined button in detail | Target user `accountState === 'Active'` & `id !== admin.id` | Opens `modalMode = 'suspend'` | Displays Suspend Account modal |
| `ACT-ADM-11` | `ADM-SCR-004` | Confirm `Suspend Account` | Red primary button in modal | `actionReason.trim().length >= 3` | Calls `gov.adminRestrictUser(id, reason)` -> `Suspended` | Increments `tokenVersion`; updates user status |
| `ACT-ADM-12` | `ADM-SCR-004` | `Reactivate Account` | Green primary button in detail | Target user `accountState === 'Suspended'` | Opens `modalMode = 'reactivate'` | Displays Reactivate modal |
| `ACT-ADM-13` | `ADM-SCR-004` | Confirm `Reactivate Account` | Green primary button in modal | Always enabled | Calls `gov.adminReactivateUser(id, reason)` -> `Active` | Restores user active status |
| `ACT-ADM-14` | `ADM-SCR-004` | `Export Directory` | Secondary button with icon | Always enabled | Generates CSV blob -> triggers download | Emits success toast notification |
| `ACT-ADM-15` | `ADM-SCR-005` | Inspect Project (`selectedProject`) | Card click or `Inspect →` | Always enabled | Sets `selectedProjectId = id` | Slides open Project Detail panel |
| `ACT-ADM-16` | `ADM-SCR-006` | KPI Badge Filter Toggle | 7 Status KPI tiles | Always enabled | Sets `stateFilter = st` (or `ALL`) | Filters verification queue table |
| `ACT-ADM-17` | `ADM-SCR-006` | `Review Case →` | Table row or action button | Always enabled | Sets `selectedId = id`, `reviewTab = 'overview'` | Opens Verification Case Review panel |
| `ACT-ADM-18` | `ADM-SCR-006` | Toggle Checklist Item | Checkbox in Checklist sub-tab | Case open | Calls `gov.adminUpdateVerificationChecklist(...)` | Updates verification checklist item state |
| `ACT-ADM-19` | `ADM-SCR-006` | `Approve Verification` | Green primary button in case bar | Case open; requires all checklist items `true` | Opens `decisionModal = 'Approve'` | Prompts expiry date & approved scope |
| `ACT-ADM-20` | `ADM-SCR-006` | Submit `Approve` Decision | Green primary button in modal | Mandatory reason & expiry date | Calls `gov.adminDecideVerification(..., 'Verified')` | Updates org to `Verified`; notifies PM |
| `ACT-ADM-21` | `ADM-SCR-006` | Submit `Needs Info` Decision | Amber button in modal | Mandatory information request note | Calls `gov.adminDecideVerification(..., 'Needs Information')` | Sets `Needs Information`; alerts contractor |
| `ACT-ADM-22` | `ADM-SCR-006` | Submit `Reject` / `Revoke` | Red button in modal | Mandatory rejection/revocation rationale | Calls `gov.adminDecideVerification(..., 'Rejected'|'Revoked')` | Sets `Rejected`/`Revoked`; blocks commercial routes |
| `ACT-ADM-23` | `ADM-SCR-006` | `Export Queue` | Secondary button with icon | Always enabled | Generates CSV blob -> triggers download | Downloads `buildzync-verification-queue.csv` |
| `ACT-ADM-24` | `ADM-SCR-007` | `Publish Announcement` | Primary Safety Orange button | `annTitle.trim() && annBody.trim()` | Calls `gov.adminPublishAnnouncement(...)` | Broadcasts alerts; logs audit record |
| `ACT-ADM-25` | `ADM-SCR-008` | `Export Audit Log` | Secondary button with icon | Always enabled | Calls `gov.adminRecordAuditExport('CSV', count)` | Downloads `buildzync-audit-log.csv` |
| `ACT-ADM-26` | `ADM-SCR-009` | `Save Template` | Primary Safety Orange button | `name` & `subject` non-empty | Calls `gov.adminSaveNotificationTemplate(tpl)` | Updates template in store |
| `ACT-ADM-27` | `ADM-SCR-009` | `Publish Record` (Policy) | Primary Safety Orange button | `title` & `content` non-empty | Calls `gov.adminSavePolicyDoc(doc)` | Updates public policy record |
| `ACT-ADM-28` | `ADM-SCR-009` | `Revoke Other Active Sessions` | Red outlined button in profile | Admin logged in | Calls `gov.adminRevokeSessions()` -> increments `tokenVersion` | Invalidates secondary sessions; shows toast |

---

## 4. Form and Field Specifications

**Deliverable 4:** Complete Data Dictionary across all 12 forms and modal inputs in the Platform Administration Portal.

| Form ID | Screen / Modal | Field Name & Key | Control Type | Mandatory | Validation / Constraints | Default / Hint |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F-ADM-01` | `ADM-SCR-001` Sign In | Admin Email (`email`), Password (`password`) | `input[type="email"]`, `input[type="password"]` | Yes (`*`) | Valid email; non-empty password; must belong to `PlatformAdmin` | Hint: `admin@company.com` |
| `F-ADM-02` | `ADM-SCR-001` MFA | 6-Digit Authenticator Code (`mfaDigits[0..5]`) | 6 separate numeric inputs | Yes (`*`) | Exactly 6 numeric digits `0-9`; auto-advances on keyup | Hint: `● ● ● ● ● ●` (Demo `123456`) |
| `F-ADM-03` | `ADM-SCR-001` Forgot / Reset | Recovery Email, Code, New Password, Confirm Password | Text & password inputs | Yes (`*`) | Matching passwords; minimum 8 characters | Hint: `Min 8 characters` |
| `F-ADM-04` | `ADM-SCR-004` Suspend User | Policy Reference (`policyRef`), Suspension Rationale (`actionReason`) | `input[type="text"]`, `textarea` | Yes (`*`) | Policy ref non-empty; reason `>= 5` characters; cannot suspend self | Default `SEC-2026-001`; Hint: `Reason for suspension...` |
| `F-ADM-05` | `ADM-SCR-004` Reactivate User | Reactivation Rationale (`actionReason`) | `textarea` | Optional | Optional confirmation note | Hint: `Reason for restoring account...` |
| `F-ADM-06` | `ADM-SCR-006` Verification Decision | Decision Type (`mode`), Reason (`decisionReason`), Scope (`verifiedScopeInput`), Expiry (`expiryInput`) | Radio/button select, `textarea`, `input[type="text"]`, `input[type="date"]` | Reason & Expiry (`*`) on Approve | Approval requires all checklist items checked; non-empty reason; valid future date | Scope: `Business Registration & CIDA Grade Documented...` |
| `F-ADM-07` | `ADM-SCR-006` Checklist Item | Checklist Code (`code`), Verified Status (`checked`), Audit Notes (`notes`) | Checkbox + inline text input | Mandatory for Approve | All 4 items must be verified before approval unlocks | Codes: `CHK-BRN`, `CHK-CIDA`, `CHK-TAX`, `CHK-ID` |
| `F-ADM-08` | `ADM-SCR-007` Announcement | Title (`annTitle`), Target Audience (`annAudience`), Message Body (`annBody`), Schedule (`annSchedule`) | `input[type="text"]`, Dropdown select, `textarea`, `input[type="datetime-local"]` | Title, Audience, Body (`*`) | Title and body non-empty; Audience in `{'All Users', 'Project Owners', 'Contractors'}` | Default audience: `All Users` |
| `F-ADM-09` | `ADM-SCR-009` Notification Template | Template Name (`name`), Channel (`channel`), Subject (`subject`), Message Body (`body`), Status (`status`) | `input[type="text"]`, Select, `input[type="text"]`, `textarea`, Select | Name & Subject (`*`) | Non-empty name and subject; supports token syntax `{{ ... }}` | Status: `Published` or `Draft` |
| `F-ADM-10` | `ADM-SCR-009` Policy Record | Record Title (`title`), Document Type (`docType`), Version (`version`), Summary Content (`content`) | `input[type="text"]`, Select, `input[type="text"]`, `textarea` | Title & Content (`*`) | Non-empty title and markdown content; version string formatted | Types: `Terms of Service`, `Privacy Policy`, etc. |
| `F-ADM-11` | `ADM-SCR-009` Admin Profile | Full Name (`profName`), Contact Email (`profEmail`), Contact Phone (`profPhone`) | Text inputs inside Edit Profile panel | Name & Email (`*`) | Valid email format; non-empty full name | Pre-filled from `store.currentUser()` |
| `F-ADM-12` | `ADM-SCR-009` Service Category | Category Name EN (`nameEn`), Name TA (`nameTa`), Name SI (`nameSi`), Status (`status`) | Text inputs + Toggle button | Name EN (`*`) | English name non-empty; Sinhala & Tamil recommended | Status: `Active` or `Inactive` |

---

## 5. Navigation and Routing

**Deliverable 5:** Complete Angular Router configuration, `adminMfaGuard` gate, and role redirect rules.

### 5.1 Route Hierarchy
- **Public Gateway:**
  - `/admin/auth` (`AdminAuthComponent`) — Multi-step credential & MFA authentication.
- **Protected Console (`AdminShellComponent`, guarded by `adminMfaGuard`):**
  - `/admin` → Redirects `/admin/dashboard`
  - `/admin/dashboard` (`AdminDashboardComponent`) — Executive KPI horizon & SVG trend charts.
  - `/admin/users` (`AdminUsersComponent`) — User and organization directory & suspension governance.
  - `/admin/projects` (`AdminProjectsComponent`) — Macro construction projects oversight with privacy locks.
  - `/admin/verification` (`AdminVerificationComponent`) — CIDA/BRN business verification queue & appeal adjudication.
  - `/admin/notifications` (`AdminNotificationsComponent`) — Platform inbox, broadcast composer & delivery diagnostics.
  - `/admin/audit` (`AdminAuditComponent`) — Immutable administrative audit ledger & forensic event inspector.
  - `/admin/settings` (`AdminSettingsComponent`) — Settings Hub, Notification Templates, Policies, Profile & Taxonomies.

### 5.2 Navigation User Flow Diagram (Mermaid)

```mermaid
flowchart TD
    START["/admin/auth (AdminAuthComponent)"] --> CRED{"Valid Admin Credentials?"}
    CRED -->|No| ERR["Display 'Platform Admin Access Required'"]
    CRED -->|Yes| MFA{"MFA 6-Digit Code Verified?"}
    MFA -->|No / Expired| MFA_WAIT["Prompt Authenticator Code (Resend Cooldown)"]
    MFA -->|Yes| SHELL["/admin (AdminShellComponent)"]

    subgraph AdminPortal ["Platform Administration Console"]
        SHELL --> DASH["/admin/dashboard"]
        SHELL --> USERS["/admin/users"]
        SHELL --> PROJ["/admin/projects"]
        SHELL --> VER["/admin/verification"]
        SHELL --> NOTIF["/admin/notifications"]
        SHELL --> AUDIT["/admin/audit"]
        SHELL --> SETTINGS["/admin/settings"]
    end

    USERS -->|Suspend / Reactivate| USER_ACT["Mutate Account State + Rotate tokenVersion"]
    VER -->|Approve / Needs Info / Reject / Revoke| VER_ACT["Update Organization Verification + Notify PM"]
    NOTIF -->|Broadcast| BROADCAST["Dispatch System Announcement to Target Audience"]
    SETTINGS -->|Revoke Other Sessions| SESS_ACT["Invalidate Stale Admin Sessions"]

    SHELL -->|Sign Out| SIGNOUT_MODAL{"Confirm Sign Out?"}
    SIGNOUT_MODAL -->|Confirm| START
```

---

## 6. Feature and Module Mapping

**Deliverable 6:** Feature-to-Screen Mapping Matrix across the 8 administrative modules.

| Module # & Agreed Name | Related Screens | Main Functionality | Key Administrative Actions | Shared Components & Helpers Used | Related Use Cases |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Security & Admin Authentication** | `ADM-SCR-001`, `ADM-SCR-002` | Multi-step sign-in, mandatory 6-digit MFA, password reset, session termination, and shell navigation. | Submit credentials, Verify MFA, Reset password, Toggle mobile nav, Sign out. | `BzIconComponent`, `AdminShellComponent`, `adminMfaGuard` | `ADM-UC-001` to `ADM-UC-004` |
| **2. Platform Analytics & KPIs** | `ADM-SCR-003` | Macro platform health metrics, 30d/90d/all timeframe filtering, multi-series registration trend lines, and user distribution donut. | Filter timeframe, Navigate from KPI to Users / Projects / Verification. | `AdminDashboardComponent`, SVG Charts | `ADM-UC-005`, `ADM-UC-006` |
| **3. User & Organization Management** | `ADM-SCR-004` | Universal directory of all Project Owners, Main Contractors, and Staff; suspension governance; token invalidation; CSV export. | Search directory, Filter role/state, Inspect user slide-out, Suspend user (with policy ref), Reactivate user, Export CSV. | `avatarToneClass`, `nameInitials`, `accountBadgeClass`, `triggerCsvDownload` | `ADM-UC-007` to `ADM-UC-011` |
| **4. Project Portfolio Oversight** | `ADM-SCR-005` | Macro oversight across all construction builds with default privacy locks protecting private site operations and commercial negotiations. | Filter lifecycle/district, Search projects, Inspect overview/participants/history slide-out. | `AdminProjectsComponent`, Status badges | `ADM-UC-012` to `ADM-UC-014` |
| **5. Business Verification & Compliance** | `ADM-SCR-006` | Adjudicate CIDA grades and BRNs; verify evidence PDFs; manage administrative checklist; decide Approve / Needs Info / Reject / Revoke; process appeals. | Filter queue by 7 status KPIs, Inspect evidence files, Toggle checklist items, Submit decision, Export CSV queue. | `verificationBadgeClass`, `triggerCsvDownload` | `ADM-UC-015` to `ADM-UC-020` |
| **6. Communications & Announcements** | `ADM-SCR-007` | Monitor transactional notification delivery outbox, inspect platform inbox alerts, and compose targeted broadcast announcements. | Filter notifications, Compose announcement (to All / Owners / Contractors), Retry failed delivery records. | `AdminNotificationsComponent`, `BzIconComponent` | `ADM-UC-021` to `ADM-UC-023` |
| **7. Audit Logging & Security Forensics** | `ADM-SCR-008` | Comprehensive forensic audit trail tracking administrative actions, MFA events, and unauthorized access denials. | Filter audit log by activity/signin/access, Filter outcome and entity, Inspect event JSON detail, Export CSV audit log. | `AdminAuditComponent`, `triggerCsvDownload` | `ADM-UC-024` to `ADM-UC-026` |
| **8. Platform Configuration & Settings** | `ADM-SCR-009` | Manage platform notification wording templates, legal policy/help documents, administrator contact details, session security, and trade taxonomy. | Edit/publish notification templates, Edit/publish policy docs, Update admin profile, Revoke secondary sessions, Toggle trade categories. | `AdminSettingsComponent`, `BzIconComponent` | `ADM-UC-027` to `ADM-UC-035` |

---

## 7. User Roles and Permissions

**Deliverable 7:** Role-Based Access Control and Governance Boundaries.

### 7.1 Platform Admin Authority vs Tenant Redaction Boundaries `[Confirmed requirement]`
1. **Platform Administrator (`PlatformAdmin`):**
   - **Allowed Actions:** Verify contracting firms (CIDA/BRN approval, rejection, revocation); suspend and reactivate user accounts with mandatory audit rationale; broadcast platform-wide announcements; configure legal policies and notification templates; inspect macro portfolio metrics; export directory and audit CSVs.
   - **Strictly Barred Actions (`Privacy Isolation Invariant`):** Cannot view live site chat messages (`Owner – Contractor` or `Internal Site Team`), worker daily wage rates, contractor stage cost ledgers, private supplier invoices, or commercial markup percentages. Attempting to activate contractor tenant routes triggers redirect to `/restricted/access-denied` with explicit message `"Platform Admin cannot open Contractor tenant workflows."`
2. **Self-Suspension Guard (`gov.adminRestrictUser`):**
   - An administrator is **strictly blocked** from suspending their own active account (`if (target.id === admin.id) return { ok: false, error: 'Administrators cannot suspend their own active session.' }`).
3. **MFA Session Security:**
   - Platform Admin routes are protected by `adminMfaGuard`. Any unverified or expired session is immediately redirected to `/admin/auth?mfa=required`.

---

## 8. Workflow and Status Details

**Deliverable 8:** End-to-End Governance Workflows and State Transition Diagrams.

### 8.1 State Transition Diagram (Mermaid)

```mermaid
stateDiagram-v2
    direction LR

    state "Contractor Business Verification" as VerState {
        Unverified --> PendingReview: Contractor Submits BRN/CIDA
        PendingReview --> NeedsInformation: Admin Requests Info
        NeedsInformation --> PendingReview: Contractor Uploads Info
        PendingReview --> Verified: Admin Approves (All Checks OK)
        PendingReview --> Rejected: Admin Rejects (Reason)
        Verified --> Suspended: Admin Suspends Firm
        Verified --> Revoked: Admin Revokes CIDA Grade
        Rejected --> Appealed: Contractor Submits Formal Appeal
        Suspended --> Appealed: Contractor Submits Formal Appeal
        Appealed --> Verified: Admin Upholds Appeal
    }

    state "User Account Governance" as UserState {
        Active --> Suspended: Admin Suspends (Policy Ref + Reason)
        Suspended --> Active: Admin Reactivates
    }
```

### 8.2 Detailed Specification of Key Governance Workflows

1. **WF-ADM-01: Contractor Business Verification Adjudication (`ADM-SCR-006`):**
   - Step 1: Contractor PM uploads BRN and CIDA registration certificates (`CON-SCR-010`).
   - Step 2: Request enters Admin queue with state `Pending Review` (`ADM-SCR-006`).
   - Step 3: Admin reviews evidence documents (`evidenceHistory`) and ticks all 4 mandatory checklist items (`CHK-BRN`, `CHK-CIDA`, `CHK-TAX`, `CHK-ID`).
   - Step 4: Admin clicks `Approve Verification`, enters certificate expiry date (`expiryInput`) and decision note.
   - Step 5: System sets `verificationState = 'Verified'`, records audit trail, and unlocks public directory visibility on Owner Mobile App and Contractor Web.
2. **WF-ADM-02: Suspicious Activity Account Suspension (`ADM-SCR-004`):**
   - Step 1: Admin identifies suspicious account or receives formal complaint.
   - Step 2: Admin locates user in Directory (`ADM-SCR-004`) and clicks `Suspend User Account`.
   - Step 3: Admin enters Policy Reference (`policyRef`, e.g. `SEC-2026-001`) and mandatory reason (`actionReason`).
   - Step 4: System sets `accountState = 'Suspended'`, increments `tokenVersion` (invalidating existing session tokens), and redirects user on their next action to `/restricted/suspended`.
3. **WF-ADM-03: System Announcement Broadcast (`ADM-SCR-007`):**
   - Step 1: Admin opens Announcements tab, fills title, selects target audience (`All Users`, `Project Owners`, or `Contractors`), and types message body.
   - Step 2: Admin clicks `Publish Announcement`.
   - Step 3: System dispatches notifications to all matching users and logs `ANNOUNCEMENT_PUBLISHED` in the audit ledger.

---

## 9. UI Data Requirements

**Deliverable 9:** Screen Data Requirements Matrix.

| Screen ID | Displayed UI Data Fields | Data Type | Data Source | Editability | Sorting, Filtering & Search | Visibility Restrictions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ADM-SCR-001` | Email, Password, 6-Digit MFA digits | Strings, Numbers | User Input | **Editable** | N/A | Restricted to invited `PlatformAdmin` accounts |
| `ADM-SCR-003` | Total Users, Projects Count, Pending Verifications Count, Timeframe, Trend Lines (`month`, `ownerY`, `contractorY`, `staffY`), Donut Segments (`label`, `count`, `pct`, `color`) | Numbers, Strings, SVG path strings | System Store / **Calculated** | **Read-Only** | Filter by `period` (`30d`, `90d`, `all`) | Strictly `PlatformAdmin` |
| `ADM-SCR-004` | Full Name, Email, Role Category, Linked Organization, Account State (`Active`/`Suspended`/`Pending`), Registration Date, Token Version, Policy Ref, Suspension Reason | Strings, Enums, Numbers, Dates | System Store & User Input | Reason & Policy Ref: **Editable**; Directory data: **Read-Only** | Filter by Role, Account State; Search by name, email, org | Strictly `PlatformAdmin` (Self-suspension blocked) |
| `ADM-SCR-005` | Project Title, District, Status, Physical Progress %, Financial Progress %, Baseline Contract Value (`LKR`), Owner Name, Contractor Name | Strings, Currency, Percentages, Enums | System Store | **Read-Only** | Filter by Lifecycle Status, District; Search by title, name | Strictly `PlatformAdmin` (Private site diaries/wages locked) |
| `ADM-SCR-006` | Case ID, Company Name, BRN, CIDA Grade, Verification State, Evidence Docs (`title`, `version`, `url`), Checklist (`CHK-*`), Expiry Date, Decision Reason | Strings, Dates, File URLs, Enums, Booleans | System Store & Admin Input | Checklist, Decision Reason, Expiry: **Editable**; Evidence docs: **Read-Only** | Filter by 7 Verification States, Account State; Search | Strictly `PlatformAdmin` |
| `ADM-SCR-007` | Notification Items (`title`, `body`, `category`, `isRead`, `timestamp`), Announcement (`title`, `targetAudience`, `body`, `schedule`), Outbox (`status`, `retries`) | Strings, Dates, Booleans, Enums | System Store & Admin Input | Announcement fields: **Editable**; Inbox/Delivery: **Read-Only** | Filter by Read State, Category; Search | Strictly `PlatformAdmin` |
| `ADM-SCR-008` | Event ID, Timestamp, Actor Name, Action Type, Target Entity, Target Record ID, Outcome (`Success`/`Failed`), Event Details | Strings, Timestamps, Enums | System Audit Ledger | **Immutable / Read-Only** | Filter by tab (`activity`/`signin`/`access`), Outcome, Entity; Search | Strictly `PlatformAdmin` |
| `ADM-SCR-009` | Notification Templates (`id`, `name`, `subject`, `body`, `status`), Policy Docs (`id`, `title`, `docType`, `version`, `content`), Admin Profile (`name`, `email`, `phone`), Sessions | Strings, Enums, Dates, Numbers | System Store & Admin Input | Templates, Policies, Profile: **Editable**; Security metadata: **Read-Only** | Master-Detail selection | Strictly `PlatformAdmin` |

> **`ADM-SCR-005` production projection correction:** The `ADM-SCR-005` data row in the matrix above documents what the prototype presently renders. Production defaults to **project identifier/title (policy-limited), district, lifecycle status, permitted organisation references, high-level audit/compliance status** only. Physical and financial percentages, individual contract sums, precise site addresses and private Owner contact information require field-by-field authorization and audit approval. If not approved, omit them from API responses and the rendered dashboard—not simply hide them with CSS.

---

## 10. UI State Management Details

**Deliverable 10:** UI State and Interaction Matrix across the 12 platform states.

| UI State Category | Visual & Interactive Representation in Design | Screens Exhibiting State | Form Input Preservation Behaviour |
| :--- | :--- | :--- | :--- |
| **1. Default State** | Pre-populated realistic Sri Lankan admin dataset (Pending CIDA applications, platform audit events, policy templates) with default filter `ALL`. | `ADM-SCR-003` to `ADM-SCR-009` | Initial selection defaults to first available record or overview hub. |
| **2. Loading State** | Synchronous signal reads in prototype; production API calls display skeleton shimmer and disable action buttons during in-flight mutations. | All data tables & CSV exports | Input fields remain disabled during submission and retain entered data on failure. |
| **3. Empty State** | Centered muted icon box, bold title (e.g. `"No matching users found"`, `"No pending verifications"`, `"All Caught Up"`), and subtitle. | `ADM-SCR-004`, `ADM-SCR-005`, `ADM-SCR-006`, `ADM-SCR-007`, `ADM-SCR-008` | Automatically clears when search query is emptied or filter is reset. |
| **4. Error State** | Inline `.ap-alert.ap-alert--err` (red border `#FCA5A5`, soft red background) or `.ap-banner.ap-banner--red` displaying explicit security/validation error. | `ADM-SCR-001`, `ADM-SCR-004`, `ADM-SCR-006`, `ADM-SCR-009` | Preserves all typed text (`actionReason`, `decisionReason`, `annBody`) so user does not re-type. |
| **5. Success State** | Inline `.ap-banner.ap-banner--green` feedback banner + top-right `ToastContainerComponent` (`toast--success`). | `ADM-SCR-004`, `ADM-SCR-006`, `ADM-SCR-007`, `ADM-SCR-009` | Closes modal, clears transient input, and live-updates table status pills. |
| **6. Validation-Error State** | Submit buttons bind `[disabled]` when required fields are blank (e.g. `!actionReason.trim()`), displaying red inline helper text. | `ADM-SCR-001`, `ADM-SCR-004`, `ADM-SCR-006`, `ADM-SCR-007` | Blocks state mutation while retaining form fields intact. |
| **7. MFA Challenge State** | 6-box digit input with auto-advancing focus, countdown resend cooldown timer, and 1-click demo auto-fill (`123456`). | `ADM-SCR-001` (`step === 'mfa'`) | Re-prompts on incorrect code without clearing user email. |
| **8. Pending Review State** | Prominent amber status capsules (`ap-badge--amber`: `Pending Review`, `Needs Information`, `Pending`) and orange sidebar nav count. | `ADM-SCR-002`, `ADM-SCR-003`, `ADM-SCR-006` | Indicates pending administrative action required to advance state. |
| **9. Privacy-Locked State** | Amber banner `"Access to private project records is disabled by default..."` and absence of site-level chat/wage tools. | `ADM-SCR-005`, `ADM-SCR-009` | Enforces tenant privacy boundary by design. |
| **10. Suspended Account State** | Red badge (`ap-badge--red`: `Suspended`), restriction audit reference banner, and `Reactivate Account` CTA. | `ADM-SCR-004`, `ADM-SCR-006` | Triggers `/restricted/suspended` intercept for targeted user across apps. |
| **11. Session Revocation State** | Rotating `tokenVersion` on active user records invalidates stale sessions immediately. | `ADM-SCR-004`, `ADM-SCR-009` | Forces stale sessions to re-authenticate on next request. |
| **12. Real-Time Reactive Sync** | Signal-based computed state propagates verification decisions and user status changes instantaneously across all open components. | Global across all screens | Immediate DOM re-render without full page reload. |

---

## 11. Component Reusability

**Deliverable 11:** Reusable Component Inventory detailing properties, variants, and screen usage.

| Component / Selector | Source File / CSS Class | Inputs / Parameters | Visual Variants | Screens Used |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Shell** (`app-admin-shell`) | `layouts/admin-shell.component.ts` | Nav links, pending count, unread dot | Desktop fixed sidebar (`248px`) vs Mobile off-canvas drawer | Shell container for `ADM-SCR-003`..`009` |
| **Status Badge** (`ap-badge`) | `admin-shared.ts` | `state: string` | `ap-badge--green` (`Verified`, `Active`), `ap-badge--amber` (`Pending`), `ap-badge--red` (`Suspended`, `Rejected`), `ap-badge--purple` (`Appealed`), `ap-badge--blue`, `ap-badge--slate` | All Admin screens (`ADM-SCR-003`..`009`) |
| **Initial Avatar Box** (`ap-avatar`) | `admin-shared.ts` | `fullName: string` | 5 Seed Tones: `ap-avatar--blue`, `--red`, `--green`, `--purple`, `--orange` | Users Directory (`004`), Verification (`006`), Profile (`009`) |
| **Horizon KPI Cell** (`ap-kpi-cell`) | `admin-shared.ts` / `styles.scss` | `label`, `value`, `icon`, `growth` | Clickable tile vs Static tile; Blue icon box vs Orange icon box | Dashboard (`003`), Verification (`006`), Settings (`009`) |
| **Glassmorphic Surface Card** (`ap-card`) | `styles.scss` (`.ap-card`) | HTML content, padding | Clean white surface (`rgba(255,255,255,0.95)`), subtle border `#E2E8F0`, shadow | All Admin screens |
| **SVG Icon System** (`app-bz-icon`) | `shared/bz-icon.component.ts` | `name: string`, `size: number` | 25 scalable stroke icons (`dashboard`, `users`, `briefcase`, `shield`, `bell`, `file`, `settings`, `lock`, `logout`, etc.) | All screens |
| **SVG Line Trend Chart** (`dash-line-svg`) | `admin-dashboard.component.ts` | Dynamic points, grid lines | Multi-series curves with gradient area fills (`#FF7A00`, `#00A8FF`, `#8B5CF6`) | Dashboard (`ADM-SCR-003`) |
| **SVG Donut Chart** (`dash-donut-svg`) | `admin-dashboard.component.ts` | Segment angles, colors, counts | Vector donut (`180x180px`, `stroke-width: 24px`) with center text | Dashboard (`ADM-SCR-003`) |
| **CSV Downloader Helper** | `admin-shared.ts` (`triggerCsvDownload`) | `filename`, `headers[]`, `rows[][]` | Client-side blob generation (`text/csv;charset=utf-8;`) | Users (`004`), Verification (`006`), Audit (`008`) |

---

## 12. Document and File Management

**Deliverable 12:** File Inspection, CSV Export & Evidence Management Rules.

| Document / File Category | Originating Screen(s) | Supported Types | Access & Inspection Flow | Governance & Security Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Contractor BRN Certificate** | `ADM-SCR-006` | PDF, JPG, PNG | Uploaded by Contractor PM -> Inspected in Evidence tab | Verified against Sri Lanka Registrar of Companies; immutable once submitted. |
| **CIDA Registration Book** | `ADM-SCR-006` | PDF, JPG, PNG | Uploaded by Contractor PM -> Inspected in Evidence tab | CIDA grade (`C1`–`C3`, `SP`) verified against national contractor register. |
| **Tax Clearance / TIN Document** | `ADM-SCR-006` | PDF, JPG, PNG | Uploaded by Contractor PM -> Inspected in Evidence tab | Mandatory compliance check prior to approval. |
| **Contractor Suspension Appeal PDF** | `ADM-SCR-006` | PDF, Image | Uploaded by Contractor PM with `appealStatement` | Adjudicated under `Appealed` status queue. |
| **Users Directory CSV Export** | `ADM-SCR-004` | `.csv` | Click `Export Directory` -> downloads `buildzync-users-directory.csv` | Logs export event in audit ledger; client-side generated. |
| **Verification Queue CSV Export** | `ADM-SCR-006` | `.csv` | Click `Export Queue` -> downloads `buildzync-verification-queue.csv` | Contains case ID, BRN, CIDA grade, and standing. |
| **Platform Forensic Audit CSV Export** | `ADM-SCR-008` | `.csv` | Click `Export Audit Log` -> downloads `buildzync-audit-log.csv` | Mandatory audit export record logged in store (`gov.adminRecordAuditExport`). |

---

## 13. Cross-Application Integration

**Deliverable 13:** Handshake points between the **Platform Admin Portal**, the **Main Contractor Web Portal**, and the **Project Owner Mobile App**.

| Interaction ID & Touchpoint | Admin Portal Screen & Trigger | Counterpart in Contractor Web (`buildzync-web`) | Counterpart in Owner Mobile (`owner-mobile`) | Shared Payload & Resulting State |
| :--- | :--- | :--- | :--- | :--- |
| **`XAPP-01` Contractor Verification Approval** | `ADM-SCR-006`: Admin clicks `Approve Verification` | `CON-SCR-010`: Status becomes `Verified`; unblocks tenders & private project creation | `OWN-SCR-006`: Contractor immediately appears in public directory with CIDA badge | `businessVerificationState = 'Verified'` with scope/expiry; `accountState` remains separate and is not automatically changed. |
| **`XAPP-02` Contractor Verification Rejection** | `ADM-SCR-006`: Admin clicks `Reject Application` with reason | `CON-SCR-010`: Displays rejection note; unlocks Formal Appeal statement form | Contractor remains hidden from public search | `businessVerificationState = 'Rejected'`; `rejectionReason`; `accountState` unchanged. |
| **`XAPP-03` Contractor Account Suspension** | `ADM-SCR-004` or `006`: Admin suspends an authorised account; any organisation-wide restriction requires its own action/policy | `CON-SCR-008`: `contractorShellGuard` intercepts all routes -> `/restricted/suspended` | Contractor hidden from Owner Directory; active bids frozen | `accountState = 'Suspended'`; reason + `tokenVersion++`; does **not** mutate `businessVerificationState` by implication. |
| **`XAPP-04` Suspension Formal Appeal Adjudication** | `ADM-SCR-006`: Contractor submits appeal; Admin records appeal decision; separately authorises any account reactivation and/or verification restoration | `CON-SCR-010`: Clears suspension only after server confirms account reactivation and required verification/access predicates | Contractor visibility/eligibility recomputed from separate account and verification dimensions | Separate, audited `accountState` and `businessVerificationState` transitions as applicable; appeal decision alone does not imply either is granted. |
| **`XAPP-05` Suspicious User Account Restriction** | `ADM-SCR-004`: Admin suspends User Account | Any user action triggers auth guard redirect to `/restricted/suspended` | App resets session to `/welcome` or blocked state | `accountState = 'Suspended'`; `tokenVersion` incremented. |
| **`XAPP-06` Platform-Wide Broadcast Announcement** | `ADM-SCR-007`: Admin dispatches announcement | Topbar notification bell badge increments; toast appears | Notification Centre (`OWN-SCR-032`) receives targeted alert | `PlatformAnnouncement`; audience filter (`All`/`Owners`/`Contractors`). |
| **`XAPP-07` Trade Taxonomy Updates** | `ADM-SCR-009`: Admin toggles service categories | `CON-SCR-010`: Updates selectable specialization chips | `OWN-SCR-006`: Updates directory category filter pills | `serviceCategories[]` (`nameEn`, `nameTa`, `nameSi`, `status`). |
| **`XAPP-08` Legal Policy / Disclaimer Updates** | `ADM-SCR-009`: Admin publishes updated Terms / Disclaimer | `CON-SCR-016`: Terms list reflects new revision | `OWN-SCR-033`: Help & policies reflect published version | `PolicyHelpDoc` (`version`, `content`, `publishedAt`). |

---

## 14. Responsive UI Behaviour

**Deliverable 14:** Responsive layout breakpoints across Desktop (`1440px`), Tablet (`1020px` / `768px`), and Mobile (`360px`–`430px`).

| Viewport Breakpoint | Shell & Sidebar Behaviour | Dashboard & Charts | Directory & Queue Tables | Detail Panels & Modals |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop (`>=1200px`)** | Fixed left sidebar (`248px`); sticky content container; max-width `1600px`. | 3-KPI horizon strip; 2-column split (Registrations line chart `1.55fr` + Donut chart `1fr`). | Master-Detail 2-column split (`1.2fr` + `0.8fr`) with full multi-column tables. | Slide-out panels dock to the right; modals centered with backdrop blur. |
| **Tablet (`768px`–`1199px`)** | Sidebar collapses off-canvas; topbar displays hamburger menu button (`mobileOpen`). | 3-KPI horizon strip stacks into 2 columns; trend line chart stacks above donut chart. | Tables scroll horizontally with sticky first column; detail panel slides in as overlay. | Modals scale to `90vw` (`max-width: 580px`). |
| **Mobile (`360px`–`767px`)** | Topbar navigation with hamburger; full-screen off-canvas navigation drawer with backdrop. | KPI tiles stack into single column; line chart renders with touch scroll; legend stacks below. | Tables convert to compact card stacks or horizontal touch scroll with sticky action button. | Slide-out panels scale to `100vw`; action bars dock to bottom of viewport. |

---

## 15. Design System Details

**Deliverable 15:** Design Tokens, Typography, and Glassmorphic Styling (`admin-shared.ts`, `src/styles.scss`).

### 15.1 Color Palette & Semantic Tokens
- **Brand Primary Accent:** BuildZync Safety Orange (`--bz-orange: #FF7A00`, hover `#EA6C00`, soft `#FFF4E8`).
- **Deep Navy Governance Chrome:** `--bz-navy: #0B132B`, `--bz-navy-dark: #070D1E`, `--bz-sidebar: #091124`.
- **Administrative Surface Canvas:** Pure White `#FFFFFF` with glassmorphic backdrop filter (`rgba(255, 255, 255, 0.94)`, `backdrop-filter: blur(20px)`).
- **Semantic Accents:**
  - Success / Verified: Emerald (`--bz-emerald: #10B981`, soft `#ECFDF5`, border `#A7F3D0`)
  - Warning / Pending: Amber (`--bz-amber: #F59E0B`, soft `#FFFBEB`, border `#FDE68A`)
  - Danger / Suspended: Crimson Red (`--bz-red: #EF4444`, soft `#FEF2F2`, border `#FCA5A5`)
  - Information: Sky Blue (`--bz-blue: #00A8FF`, soft `#F0F9FF`, border `#BAE6FD`)
  - Governance / Appeal: Purple (`--bz-purple: #8B5CF6`, soft `#F5F3FF`, border `#DDD6FE`)
  - Neutral: Slate Slate (`--bz-slate: #64748B`, soft `#F8FAFC`, border `#E2E8F0`)

### 15.2 Typography & Elevation
- **Font Family:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif.
- **Scale:** Page Titles `24px` (`800`), Section Headers `16.5px` (`800`), Body Text `13px` (`400`/`500`), Captions `11px` (`600` uppercase).
- **Glassmorphic Shadows:**
  - `--bz-shadow-sm`: `0 1px 3px rgba(15, 23, 42, 0.05)`
  - `--bz-shadow-md`: `0 4px 14px rgba(15, 23, 42, 0.06)`
  - `--bz-shadow-lg`: `0 14px 32px rgba(15, 23, 42, 0.09)`

---

## 16. Error Handling and Edge Cases

**Deliverable 16A:** Error and Edge Case Matrix across administrative operations.

| Scenario / Edge Case | Affected Screens | Trigger Condition | Designed UI Response & Safeguard | Recovery / Resolution Path |
| :--- | :--- | :--- | :--- | :--- |
| **1. Self-Suspension Attempt** | `ADM-SCR-004` | Logged-in admin attempts to suspend their own account ID. | Button disabled or server guard returns error: `"Administrators cannot suspend their own active session."` Displays red banner. | Action blocked; session remains secure. |
| **2. Unchecked Verification Checklist Approval** | `ADM-SCR-006` | Admin attempts to click `Approve` while `1..4` checklist items are unchecked. | Submit button blocks mutation; displays error: `"Complete all N remaining Admin verification checklist item(s) before approving."` | Admin verifies evidence and checks all items. |
| **3. Empty Reason on Suspension or Rejection** | `ADM-SCR-004`, `ADM-SCR-006` | Admin leaves rationale text blank when suspending or rejecting. | Submit button is disabled (`[disabled]="!actionReason.trim()"`). | Admin enters mandatory audit explanation. |
| **4. Expired MFA Challenge Token** | `ADM-SCR-001` | User enters MFA code after expiration window. | Displays inline alert: `"Authentication challenge expired. Request a new code."` Re-enables Resend button. | User taps Resend or re-authenticates. |
| **5. Non-Admin User Attempting Admin URL** | `/admin/*` | Logged-in user with role other than `PlatformAdmin` types `/admin/dashboard`. | `adminMfaGuard` intercepts and redirects to `/admin/auth`. | User must log in with authorized admin account. |
| **6. Admin Accessing Tenant Operational Route** | `/contractor/*`, `/supervisor/*` | Admin manually navigates to contractor site workspace. | `contractorShellGuard` intercepts and redirects to `/restricted/access-denied` with explicit tenant boundary message. | Admin returns to `/admin/dashboard`. |
| **7. Duplicate Category Name Submission** | `ADM-SCR-009` | Admin adds trade category with existing English name. | Error banner: `"Service category already exists."` Preserves input. | Admin corrects name. |

---

## 17. UI Acceptance Criteria

**Deliverable 16B:** Screen-Level Acceptance Checklist for QA and Engineering sign-off (`BZ-HANDOVER-ADM-WEB-2026-V1`).

1. **Multi-Factor Security Gate:** Unauthenticated users or non-admin accounts cannot access any `/admin/*` route without completing both credential verification and 6-digit MFA challenge on `ADM-SCR-001`.
2. **Dashboard Visualizations:** `ADM-SCR-003` renders 3-KPI horizon strip with live counts, SVG registration curves, and SVG user distribution donut with interactive legends matching active timeframe.
3. **User Suspension Enforcement:** Suspending a user on `ADM-SCR-004` requires a mandatory Policy Reference and Rationale, updates status to `Suspended`, rotates `tokenVersion`, and immediately blocks the target user across all apps. Self-suspension is strictly blocked.
4. **CIDA/BRN Verification Gating:** Approving a contractor on `ADM-SCR-006` strictly requires all 4 checklist items (`CHK-BRN`, `CHK-CIDA`, `CHK-TAX`, `CHK-ID`), certificate expiry date, and decision note. Approval immediately unlocks directory visibility across platform apps.
5. **Privacy Isolation Guarantee:** `ADM-SCR-005` displays the prominent privacy isolation banner; administrators cannot view live site chat messages, worker wages, or commercial markups.
6. **Platform Broadcasts:** Publishing an announcement on `ADM-SCR-007` dispatches alerts to targeted user groups and logs the event in the announcement history.
7. **Forensic Audit Logging:** Every administrative mutation (suspension, reactivation, verification decision, template edit, CSV export) appends an immutable record in `ADM-SCR-008` with actor name, timestamp, and target entity.
8. **Session Management:** Tapping `Revoke Other Active Sessions` on `ADM-SCR-009` increments `tokenVersion` and invalidates secondary sessions while maintaining the active verified console session.
9. **CSV Export Integrity:** Users, Verification Queue, and Audit Log CSV downloads generate formatted UTF-8 CSV files with complete column headers.

---

## 18. Open Questions and Design Decisions

**Deliverable 16C:** Open Decisions and Architectural Register.

| Item ID | Area / Module | Current Prototype Status | Epistemic Classification | Architectural Decision Required Before Production Release |
| :--- | :--- | :--- | :--- | :--- |
| `GAP-ADM-01` | **Production TOTP Authenticator Integration (RFC 6238)** | Prototype validates 6-digit array with 1-click demo auto-fill (`123456`) in `AdminAuthComponent`. | **[Confirmed requirement / TBD Backend]** | Connect `.NET 9` backend with standard TOTP RFC 6238 shared secret (Google Authenticator / Microsoft Authenticator QR code enrollment) and rate limiting (max 5 failed attempts per 15 minutes). |
| `GAP-ADM-02` | **Standalone Admin Repository Separation (`buildzync-admin-web`)** | Currently lives in `buildzync-web/src/app/features/admin/` sharing root router with Contractor Web. | **[Confirmed Dev Action — Day 1 Sprint]** | Extract `/admin` module cleanly into a standalone Angular repository (`buildzync-admin-web`) inside the 5-repo team topology (per `buildzync-second-brain` repo map). |
| `GAP-ADM-03` | **Server-Side Cursor Pagination for High-Volume Audit Logs** | Prototype renders client-side computed arrays for users, projects, and audit events. | **[TBD]** | Implement server-side cursor/keyset pagination (`50` rows per page) for `ADM-SCR-008` Audit Log and `ADM-SCR-004` User Directory when record count exceeds `500`. |
| `GAP-ADM-04` | **External Cloud SIEM / Syslog Forwarding** | Audit events log in-memory in `BuildZyncStoreService.auditEvents[]`. | **[Proposed]** | Forward all administrative audit events to cloud logging infrastructure (e.g. AWS CloudWatch, Datadog, or Azure Log Analytics) for compliance retention. |
| `GAP-ADM-05` | **Automated CIDA & ROC Sri Lanka Registry Lookup API** | Administrative checklist items (`CHK-BRN`, `CHK-CIDA`) are evaluated manually by human administrator in `ADM-SCR-006`. | **[Proposed Future Enhancement]** | Explore whether Sri Lankan Department of Registrar of Companies or CIDA provides live verification APIs for automated background checks. |

**Additional production correction gates (prototype features remain documented above):**

- **`ADM-PRIV-01` — Financial and personal field visibility:** Mark contract values, financial progress, detailed site addresses and Owner contacts as prototype observations only. Default Admin project APIs and exports must not include them without approved per-field policy and audited exceptional access.
- **`ADM-STATE-01` — Independent status domains:** `accountState` and `businessVerificationState` are independent; appeals do not automatically reactivate users or re-verify businesses. Account suspension may block access without overwriting verification history.
- **`ADM-SEC-01` — Live MFA / demo access:** `123456` demo auto-fill cannot authenticate a production privileged session. Real MFA enrollment/verification/recovery, rate limits and session invalidation must be server-authoritative.
- **`ADM-EXP-01` — CSV and audit minimisation:** Export must apply the same projection restrictions as list/detail; permission/reason/export event must be logged on the server. Immutable audit requirements are not satisfied by local arrays alone.

---

## 19. Mandatory End-to-End Traceability Matrix (`ADM-UC-001` to `ADM-UC-035`)

**Deliverable 16D:** Complete traceability mapping every administrative use case (`ADM-UC-001` through `ADM-UC-035`) through:  
**Use Case ID → Screen ID → Feature Module → Allowed Role → UI Elements → User Actions → Data Requirements → Business Workflow → Resulting UI State → Acceptance Criteria**.

| Use Case ID | Screen ID(s) | Feature / Module | Allowed Role(s) | UI Elements Involved | User Action(s) | Data Requirements | Business Workflow | Resulting UI State | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ADM-UC-001` | `ADM-SCR-001` | 1. Security & Auth | Invited Admin | Email/Password inputs (`F-ADM-01`), `Sign In to Console` | Enter credentials and submit | `email *`, `password *` | Admin login | Advances to Step 2 (`step = 'mfa'`) | Non-admin email rejected cleanly |
| `ADM-UC-002` | `ADM-SCR-001` | 1. Security & Auth | Invited Admin | 6-box MFA array (`F-ADM-02`), `Verify & Enter Console`, Demo Fill | Enter 6 digits or tap demo fill | `mfaDigits[0..5]` | MFA challenge | Authenticates `PlatformAdmin` & routes `/admin/dashboard` | Sets `adminMfaVerified = true`; logs audit |
| `ADM-UC-003` | `ADM-SCR-001` | 1. Security & Auth | Invited Admin | Forgot Password inputs (`F-ADM-03`), `Send Instructions` | Enter email & reset password | `resetEmail *`, `newPw *` | Password reset | Displays success step; returns to login | Requires matching passwords >=8 chars |
| `ADM-UC-004` | `ADM-SCR-002` | 1. Security & Auth | Platform Admin | Sidebar Sign Out button, Confirmation modal | Click Sign Out & confirm | `adminMfaVerified` | Session termination | Clears MFA session; routes `/admin/auth` | Navigating back blocks console access |
| `ADM-UC-005` | `ADM-SCR-003` | 2. Dashboard | Platform Admin | Timeframe Dropdown (`30d`/`90d`/`all`), 3-KPI horizon tiles | Change timeframe; tap KPI tile | `period`, `metrics` | Analytics triage | Recalculates metrics; deep-links to Users/Projects/Verification | KPIs match underlying store counts |
| `ADM-UC-006` | `ADM-SCR-003` | 2. Dashboard | Platform Admin | Registrations Line SVG, User Distribution Donut SVG | Inspect chart lines and donut hover segments | `chartPoints`, `donutSegments` | Platform growth review | Displays vector curves and role percentages accurately | SVG paths render cleanly without errors |
| `ADM-UC-007` | `ADM-SCR-004` | 3. User Directory | Platform Admin | Search input, Role filter, Account State filter | Type query or toggle role/state filter | `users[]`, search string | User directory triage | Live-filters table rows; updates active filter count | Instant client-side filtering |
| `ADM-UC-008` | `ADM-SCR-004` | 3. User Directory | Platform Admin | Table row, `View Details →` button | Click user row | `userId`, `UserAccount` | User inspection | Slides open User Detail panel with project pills | Displays token version & login history |
| `ADM-UC-009` | `ADM-SCR-004` | 3. User Directory | Platform Admin | `Suspend User Account` button, Suspend Modal (`F-ADM-04`) | Enter Policy Ref & Rationale; submit | `policyRef *`, `actionReason *`, target ID | Account suspension (`WF-ADM-02`) | Sets `accountState = 'Suspended'`, increments `tokenVersion` | Self-suspension blocked; logs audit |
| `ADM-UC-010` | `ADM-SCR-004` | 3. User Directory | Platform Admin | `Reactivate Account` button, Reactivate Modal (`F-ADM-05`) | Enter notes & submit | `actionReason`, target ID | Account restoration | Restores `Active` status; emits toast | Target user can log in again |
| `ADM-UC-011` | `ADM-SCR-004` | 3. User Directory | Platform Admin | `Export Directory` button with icon | Click export | `filteredUsers` array | Directory data export | Triggers `buildzync-users-directory.csv` download | Contains all columns and matching rows |
| `ADM-UC-012` | `ADM-SCR-005` | 4. Projects Oversight | Platform Admin | Privacy Lock Banner (`ap-banner--amber`) | Review privacy notice | Privacy isolation policy | Privacy governance | Confirms site chat/wages are locked | Reinforces tenant privacy boundary |
| `ADM-UC-013` | `ADM-SCR-005` | 4. Projects Oversight | Platform Admin | Lifecycle Tabs (`ALL`/`Active`/`Draft`/etc.), District Popover | Filter projects by status or district | `projects[]`, `districtFilter` | Macro oversight | Filters project card grid in real time | Multi-district filtering works cleanly |
| `ADM-UC-014` | `ADM-SCR-005` | 4. Projects Oversight | Platform Admin | Project Card, `Inspect Project →`, Overview/Participants tabs | Inspect project details and linked actors | `ConstructionProject` | Compliance inspection | Displays contract sum, dual progress, and participants | Private site operational ledgers hidden |
| `ADM-UC-015` | `ADM-SCR-006` | 5. Verification | Platform Admin | 7 Status KPI tiles (`Pending Review`, `Verified`, etc.) | Tap KPI tile | `queue[]`, `stateFilter` | Verification queue triage | Live-toggles queue filter to matching status | Badge counts match table rows |
| `ADM-UC-016` | `ADM-SCR-006` | 5. Verification | Platform Admin | Queue Table, `Review Case →` button | Click case row | `selectedId`, `VerificationRequest` | Case evaluation | Opens Verification Review panel with 4 tabs | Previews applicant BRN and CIDA grade |
| `ADM-UC-017` | `ADM-SCR-006` | 5. Verification | Platform Admin | Evidence History tab, Document links | Inspect contractor BRN/CIDA PDFs | `evidenceHistory.files[]` | Document verification | Displays uploaded file versions and metadata | Documents open in zoomable preview |
| `ADM-UC-018` | `ADM-SCR-006` | 5. Verification | Platform Admin | Checklist tab, Checkbox controls (`CHK-BRN`..`CHK-ID`) | Toggle verification checklist items | Checklist codes, booleans | Compliance checking | Updates checklist state in store | Mandatory check before approval |
| `ADM-UC-019` | `ADM-SCR-006` | 5. Verification | Platform Admin | `Approve Verification` CTA, Decision Modal (`F-ADM-06`) | Fill expiry date & decision note; submit | `expiryInput *`, `decisionReason *` | Approval workflow (`WF-ADM-01`) | Updates org to `Verified`; unlocks public directory | Blocked if any checklist item unchecked |
| `ADM-UC-020` | `ADM-SCR-006` | 5. Verification | Platform Admin | `Request More Info` / `Reject` / `Revoke` buttons | Select action, fill mandatory rationale; submit | Decision type, `decisionReason *` | Rejection/Revocation | Sets state to `Needs Information`/`Rejected`/`Revoked` | Blocks contractor commercial operations |
| `ADM-UC-021` | `ADM-SCR-007` | 6. Communications | Platform Admin | Platform Inbox stream, Read State & Category filters | Filter alerts; click `Inspect Related →` | `notifications[]` | Communications audit | Filters stream; deep-links to target module | Unread dot updates dynamically |
| `ADM-UC-022` | `ADM-SCR-007` | 6. Communications | Platform Admin | Announcement Composer (`F-ADM-08`), `Publish Announcement` | Fill title, pick audience, type body; submit | `annTitle *`, `annAudience *`, `annBody *` | System announcement (`WF-ADM-03`) | Broadcasts alert to selected audience; logs audit | Appends to Announcement History |
| `ADM-UC-023` | `ADM-SCR-007` | 6. Communications | Platform Admin | Delivery Health tab, `Retry Delivery` button | Inspect failed dispatches & click Retry | Outbox delivery record ID | Outbox retry | Retries message delivery; updates status | Handles email/SMS failure states |
| `ADM-UC-024` | `ADM-SCR-008` | 7. Audit Log | Platform Admin | Activity / Sign-In / Access Denied tabs, Outcome filter | Switch audit category; filter by Success/Failed | `auditEvents[]`, `outcomeFilter` | Security forensics | Displays chronological forensic log table | Forensics distinguish auth from access |
| `ADM-UC-025` | `ADM-SCR-008` | 7. Audit Log | Platform Admin | Forensic table row, `Inspect →` button | Click audit row | `selectedEventId`, `AuditEvent` | Forensic event inspection | Opens Event Detail Modal with raw JSON payload | Displays actor, IP, and policy reference |
| `ADM-UC-026` | `ADM-SCR-008` | 7. Audit Log | Platform Admin | `Export Audit Log` button with icon | Click export | `filteredEvents` array | Audit compliance export | Downloads `buildzync-audit-log.csv`; logs export event | Contains complete audit parameters |
| `ADM-UC-027` | `ADM-SCR-009` | 8. Settings Hub | Platform Admin | Settings Hub Navigation Cards (`templates`, `policies`, etc.) | Tap card | `section` signal | Settings navigation | Navigates to selected configuration sub-view | Updates breadcrumb path |
| `ADM-UC-028` | `ADM-SCR-009` | 8. Settings | Platform Admin | Template Library table, Template Editor (`F-ADM-09`) | Select template; edit name/subject/body; save | `name *`, `subject *`, `body` | Notification templating | Updates template in store; emits toast | Supports token placeholders |
| `ADM-UC-029` | `ADM-SCR-009` | 8. Settings | Platform Admin | Policy & Help table, Policy Editor (`F-ADM-10`) | Select policy doc; edit markdown content; publish | `title *`, `docType`, `content *` | Legal documentation | Updates published policy record | Versions increment cleanly |
| `ADM-UC-030` | `ADM-SCR-009` | 8. Settings | Platform Admin | My Profile tab, `Edit profile` CTA, Profile Form (`F-ADM-11`) | Edit full name, email, phone; click Save | `profName *`, `profEmail *`, `profPhone` | Administrator profile edit | Updates admin profile details in store | Validates non-empty name and email |
| `ADM-UC-031` | `ADM-SCR-009` | 8. Settings | Platform Admin | Security tab, Token Version & Failed Logins display | Inspect MFA enforcement and token version | `tokenVersion`, `failedLoginAttempts` | Security audit | Displays active security credentials | Displays current `tokenVersion` |
| `ADM-UC-032` | `ADM-SCR-009` | 8. Settings | Platform Admin | Sessions tab, `Revoke Other Active Sessions` CTA | Click revoke sessions button | Admin ID, `tokenVersion` | Session cleanup | Invalidates secondary sessions; shows toast | Increments `tokenVersion` |
| `ADM-UC-033` | `ADM-SCR-009` | 8. Settings | Platform Admin | Service Categories list, Status toggle button | Tap status button (`Active`/`Inactive`) | `ServiceCategory` | Trade taxonomy governance | Toggles category status; updates contractor forms | Syncs to contractor directory chips |
| `ADM-UC-034` | `ADM-SCR-009` | 8. Settings | Platform Admin | Privacy Isolation Rules box | Inspect role isolation and retention rules | `privacyControls[]` | Privacy governance review | Displays strict data boundaries | Reaffirms zero-access rules |
| `ADM-UC-035` | `ADM-SCR-006` | 5. Verification | Platform Admin | Contractor Appeal Case (`status === 'Appealed'`) | Inspect `appealStatement` & click `Approve Verification` | `appealStatement`, evidence files | Suspension appeal adjudication | Reinstates firm to `Verified`; clears suspension | Restores contractor commercial access |

---

*End of BuildZync Platform Administration & Governance Portal UI/UX Architecture Handover Specification (`BZ-HANDOVER-ADM-WEB-2026-V1`).*
