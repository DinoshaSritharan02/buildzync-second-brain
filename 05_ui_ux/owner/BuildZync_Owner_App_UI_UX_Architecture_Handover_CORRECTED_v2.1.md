# BuildZync – Project Owner Mobile Application UI/UX Architecture Handover Specification

**Document ID:** `BZ-HANDOVER-OWN-MOB-2026-V2.1-CORRECTED`  
**Updated:** `17 Nov 2026` (corrected-document edition; source handover: 16 Nov 2026)  
**Target Application:** BuildZync Project Owner Mobile Application (`Project_owner_prototype`)  
**Target Engineering Architecture:** Feature-First Clean Architecture + MVVM (Provider / ChangeNotifier Repository-Backed State)  
**Design Source Baseline:** Implemented Flutter Material 3 Mobile Prototype (`lib/` — 47 Dart modules across 17 feature directories, including Phase-1 Pre-Award AI & Phase-2 Execution AI Co-Pilots)  
**Currency & Regional Format:** Sri Lankan Rupees (`LKR #,##0` / `LKR XX.XXM`), `dd MMM yyyy` dates, Sri Lankan Districts & CIDA Grading (`C1`–`C3`, `SP`)  

---

## Document Control & Epistemic Status Legend

In strict accordance with handover governance, this document describes **only what has actually been designed and implemented in the prototype UI** (`lib/`) and explicitly distinguishes confirmed design rules from unconfirmed backend/infrastructure details without inventing unimplemented APIs or database schemas:

| Status Tag | Meaning |
| :--- | :--- |
| **[Implemented in design]** | Fully built, styled, and interactive in the `Project_owner_prototype` Flutter UI (`lib/`) with reactive `AppState` (`ChangeNotifier`) transitions. |
| **[Confirmed requirement]** | Business invariant or validation explicitly enforced in the prototype UI screens or `AppState` (`lib/state/app_state.dart`). |
| **[Proposed]** | UI hook, demo simulation helper, or visual modal present in the prototype where production backend/storage/notification infrastructure is recommended. |
| **[TBD]** | Detail not defined in the UI prototype (e.g., server pagination limits, FCM push transport, cloud object storage bucket rules, REST/GraphQL payloads); requires product/engineering sign-off. |

> **Scope Baseline Note:** Standalone workspace `Site Concerns & Snag List` (`/issues`, `SiteIssue`, `IssueStatus`) has been formally **removed** from the Owner Mobile App design. Defect reporting and quality rectification are handled directly inside Milestone Tasks (`MilestoneDetailScreen` task acceptance, `flagMilestoneTaskIssue`, and task-level `clarificationThread`), alongside `DigitalHandoverScreen` closeout return (`returnHandoverForCompletion`).

> **Cross-app route exception — OPEN (OWN-XAPP-01):** The Contractor Web prototype describes a *Contractor-initiated Private Project Owner-link invitation*. The Owner handover does **not** define an authenticated inbound invite-review/acceptance route, exact recipient binding, or owner-side explicit acceptance control. Do **not** treat the Contractor Web `Simulate: Owner Accepts ...` button as actual Owner Mobile functionality. A real mobile acceptance journey, replay-safe invitation token, access denial states, mutual confirmation/activation boundary, and end-to-end tests are required before that flow is production-ready. This is distinct from the implemented Owner-initiated *Direct Contractor Quotation Request* (`OWN-SCR-008`).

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
16. **Deliverable 16 — Error and Edge Case Matrix, Acceptance Checklist, Open Decisions & End-to-End Traceability (`OWN-UC-001` to `OWN-UC-048`)** → [Sections 16](#16-error-handling-and-edge-cases), [17](#17-ui-acceptance-criteria), [18](#18-open-questions-and-design-decisions), and [19](#19-mandatory-end-to-end-traceability-matrix-own-uc-001-to-own-uc-048)

---

## 1. Complete Screen Inventory

**Deliverable 1:** Every designed screen, workspace tab view, and major interactive modal in the Project Owner Mobile Application (`OWN-SCR-001` through `OWN-SCR-033`).

| Screen ID | Screen Name | Module / Feature Name | Screen Purpose | Allowed Roles | Parent Shell & Route Path (`GoRouter`) | Tabs, Subviews, Pop-ups, Bottom Sheets & Modals | Type | Responsive Versions | Related Use-Case IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `OWN-SCR-001` | Brand Splash & Start Screen | 1. Onboarding & Authentication | Branded splash entry routing users cleanly into initial language onboarding. | Public / Guest / Authenticated | Standalone `/start` (`StartScreen`) | Language transition CTA / auto-entry to `/language`. | Standalone Screen | Mobile Portrait (`360px`–`430px`), Tablet Centered | `OWN-UC-001` |
| `OWN-SCR-002` | Language Selection Screen | 1. Onboarding & Authentication | Choose active UI language (`English`, `தமிழ்`, `සිංහල`) with persistent preference storage. | Public / Guest / Authenticated | Standalone `/language` (`LanguageSelectionScreen`) | Language Option Tiles (`en`, `ta`, `si`); Continue CTA → `/welcome`. | Standalone Screen | Mobile Portrait, Tablet Centered | `OWN-UC-002` |
| `OWN-SCR-003` | Welcome & Guest Entry Gate | 1. Onboarding & Authentication | Introduce BuildZync value proposition and allow Guest contractor browsing or Sign In / Register. | Public / Unauthenticated | Standalone `/welcome` (`WelcomeScreen`) | `Explore Contractors` (starts guest session → `/explore`), `Sign In`, `Create an account`, Language / Settings shortcut. | Standalone Screen | Mobile Portrait, Tablet Centered | `OWN-UC-001`, `OWN-UC-003` |
| `OWN-SCR-004` | Auth Workspace (Sign In, Register, OTP, Recovery) | 1. Onboarding & Authentication | Unified multi-mode authentication supporting Owner Login, Registration, OTP Verification, Password Recovery, and Google Sign-In. | Public / Unauthenticated | Standalone `/auth?mode=login` (`register`, `otp`, `recovery`) (`AuthWorkspaceScreen`) | 4 Mode Views (`login`, `register`, `otp`, `recovery`); `GoogleSignInButton`; Post-auth intended-route replay (`intendedRoute`). | Standalone Screen (4 Modes) | Mobile Portrait, Keyboard-Safe Scroll | `OWN-UC-003`, `OWN-UC-004`, `OWN-UC-005` |
| `OWN-SCR-005` | Owner Home Dashboard | 2. Owner Dashboard & Portfolio | Executive mobile home showing portfolio KPIs, pending owner approvals, active build shortcuts, and guest sign-in prompt when unauthenticated. | Project Owner (`Guest` sees Guest Gate) | `GlobalShellScaffold` (Tab 0) → `/home` (`HomeScreen`) | Guest CTA card (when `isGuest`), Portfolio KPI tiles, Pending Owner Actions cards, Recent Active Projects list, Create Project CTA. | Shell Tab Screen | Mobile Portrait, Tablet Max-Width Container | `OWN-UC-006`, `OWN-UC-007` |
| `OWN-SCR-006` | Contractor Directory | 3. Contractor Discovery & Direct Request | Search, filter, bookmark, and AI-match CIDA-verified residential contractors (`All`, specialty, saved filter, AI recommendation mode). | Guest & Authenticated Owner | `GlobalShellScaffold` (Tab 1) → `/explore` (`ContractorDirectoryScreen`) | Search bar, Category/Specialty Filter Chips, `Saved` bookmark toggle on cards, `AiMatchmakerBanner` toggle, `AiMatchReasonStrip` match rationale cards, Contractor Profile navigation. | Shell Tab Screen | Mobile Single-Col List, Tablet Grid | `OWN-UC-008`, `OWN-UC-009`, `OWN-UC-045` |
| `OWN-SCR-007` | Contractor Public Profile | 3. Contractor Discovery & Direct Request | Inspect contractor credentials, CIDA grade, specializations, portfolio showcase, verified owner reviews, and start a Direct Quote Request or Add to Tender. | Guest & Authenticated Owner | Standalone `/contractor/:id` (`ContractorProfileScreen`) | Hero Cover Photo banner, `Portfolio` & `Reviews` sections, `Save Contractor` toggle, `Request Direct Quotation` CTA (Auth-gated), Portfolio photo viewer. | Standalone Screen | Mobile Portrait, Sliver/Scroll Layout | `OWN-UC-009`, `OWN-UC-010` |
| `OWN-SCR-008` | Direct Contractor Quote Request & Draft Resume | 3. Contractor Discovery & Direct Request | Either create a new direct quote request or resume/edit a saved draft project (with AI scope drafting, trilingual voice intake, budget sanity check, and expandable inline brief editor) and dispatch directly to the selected contractor. | Authenticated Owner | Standalone `/contractor/:id/direct-intake` (`DirectContractorIntakeScreen`) | Saved Draft Selector Card + Expandable Inline Draft Editor (`Save Draft Changes`), OR Full Direct Intake Form (`Basic`, `Budget` w/ disclosure switch, `Cover Photo`, `Supporting Docs`), `AiScopeWriterButton` (w/ `EN`/`தமிழ்`/`සිංහල` voice intake modal), `AiBudgetSanityCard`, Auth redirect if Guest. | Standalone Screen | Mobile Portrait, Keyboard-Safe Form | `OWN-UC-011`, `OWN-UC-012`, `OWN-UC-043`, `OWN-UC-044` |
| `OWN-SCR-009` | My Projects Portfolio | 2. Owner Dashboard & Portfolio | View, filter, search, and resume Draft, Tendering, Active, and Completed projects; entry point to New Project Wizard. | Authenticated Owner (`Guest` sees Gate) | `GlobalShellScaffold` (Tab 2) → `/my-projects` (alias `/projects`) (`MyProjectsScreen`) | Status Filter Tabs/Chips (`All`, `Draft`, `Tendering`, `Active`, `Completed`), `+ Create Project` FAB/Header CTA, Contextual Project Cards routing to Draft Readiness, Tender Tracking, or Workspace. | Shell Tab Screen | Mobile Portrait Card Stack | `OWN-UC-007`, `OWN-UC-013` |
| `OWN-SCR-010` | Project Intake — Step 1: Basic Scope & Media | 4. Project Creation & Tender Sourcing | Capture/edit project title, district, location, size/scale, AI-assisted/voice-drafted structured scope requirements, project cover photo, and supporting PDF/DWG attachments. | Authenticated Owner | Standalone `/project/:id/create/basic` (`CreateProjectBasicScreen`) | `AiScopeWriterButton` (voice + structured scope drafter modal), Project Cover Photo picker/preview (`BuildZyncAttachmentPickerSheet`), Supporting Docs list + `ModernDocumentViewerModal`, `Save Draft`, `Continue to Budget & Timeline`. | Standalone Screen (Wizard Step 1) | Mobile Portrait Scroll Form | `OWN-UC-013`, `OWN-UC-014`, `OWN-UC-043` |
| `OWN-SCR-011` | Project Intake — Step 2: Budget & Timeline | 4. Project Creation & Tender Sourcing | Configure target budget (`LKR`), benchmark target against AI regional estimates, toggle budget disclosure (`targetBudgetDisclosed`), and set completion duration with live handover date projection. | Authenticated Owner | Standalone `/project/:id/create/finance` (`CreateProjectFinanceScreen`) | Quick duration chips (`6 mo`..`24 mo`), Duration stepper/input + live `Target Handover` date badge, Budget disclosure switch, `AiBudgetSanityCard`, `Save Draft`, `Review Draft Readiness`. | Standalone Screen (Wizard Step 2) | Mobile Portrait Scroll Form | `OWN-UC-014`, `OWN-UC-044` |
| `OWN-SCR-012` | Project Draft Readiness & Sourcing Gate | 4. Project Creation & Tender Sourcing | Validate draft completeness before launching multi-contractor competitive tendering or choosing a single contractor for direct quotation. | Authenticated Owner | Standalone `/project/:id/draft-readiness` (`ProjectDraftReadinessScreen`) | Readiness Checklist Card (Scope, District, Budget, Duration, Docs), `Invite 2–3 Contractors (Tender)`, `Direct Request (1 Contractor)`, `Edit Draft`. | Standalone Screen | Mobile Portrait | `OWN-UC-015` |
| `OWN-SCR-013` | Tender Composer & Selective Document Sharing | 4. Project Creation & Tender Sourcing | Select **2 to 3** verified contractors (`min 2, max 3`), select which project attachments are selectively shared per tender batch, and dispatch tender invitations. | Authenticated Owner | Standalone `/project/:id/tenders/composer` (`TenderComposerScreen`) | Contractor multi-select checklist (`2..3` counter badge), Selective Attachment checkboxes (`sharedDocumentNames`), Dispatch Confirmation & `Send Tender Invitations` CTA. | Standalone Screen | Mobile Portrait | `OWN-UC-016` |
| `OWN-SCR-014` | Tender & Direct Request Tracking | 4. Project Creation & Tender Sourcing | Real-time status board tracking invitations (`Invited / Pending Response`, `Accepted (Preparing Quote)`, `Quote Submitted`, `Declined`, `Cancelled`), Scope Addenda, and Direct Request live lifecycle. | Authenticated Owner | Standalone `/project/:id/tenders` & `/project/:id/tenders/tracking` (`TenderTrackingScreen`) | Lifecycle Status Cards, Shared Document Badges, Modal 1: `Issue Scope Addendum` (`issueTenderAddendum`), Modal 2: `Cancel Request / Invitation`, Direct Actions (`Open Quote` / `Cancel Request`), `Compare Bids` shortcut. | Standalone Screen | Mobile Portrait | `OWN-UC-017`, `OWN-UC-018` |
| `OWN-SCR-015` | Quotation Inbox & Comparison | 4. Project Creation & Tender Sourcing | Inspect all contractor-submitted quotations for a project with card view, AI comparison synthesis, or side-by-side comparison mode highlighting unpriced BOQ items and attached quote documents. | Authenticated Owner | Standalone `/project/:id/tenders/quotes` (`QuotationInboxScreen`) | Mode Toggle (`Card View` ↔ `Compare N Bids`), `AiQuotationComparatorCard`, Unpriced BOQ Warning Banner, Attachment Count Badge (`N Docs`), `Inspect BOQ & Clarify`, `Select Bid`. | Standalone Screen | Mobile Portrait + Horizontal Compare Scroll | `OWN-UC-019`, `OWN-UC-046` |
| `OWN-SCR-016` | Quotation BOQ Detail, Attachments & Clarification | 4. Project Creation & Tender Sourcing | Inspect full itemized BOQ pricing breakdown, AI risk checks, unpriced exclusions, contractor-uploaded quotation PDFs/documents, post versioned clarification messages with AI prompt chips, and Accept or Reject the quotation. | Authenticated Owner | Standalone `/project/:id/tenders/quotes/:quoteId` & `/quotation/:quoteId` (`QuotationDetailScreen`) | Quote Summary & Validity Card, `AiQuotationRiskCard`, BOQ Line Items Table (`amountLkr == null` shows Unpriced badge), **Uploaded Quotation Documents** list (`ModernDocumentViewerModal`), `AiClarificationSuggestionsBar` + Clarification Thread + inline send box, `Accept & Proceed`, `Reject Quotation` Dialog. | Standalone Screen | Mobile Portrait | `OWN-UC-019`, `OWN-UC-020`, `OWN-UC-021`, `OWN-UC-046` |
| `OWN-SCR-017` | Contract Agreement Review & Dual Confirmation | 4. Project Creation & Tender Sourcing | Execute the 4-step formal contract review (with plain-language AI clause explainer) and digital owner sign-off, locking project terms until contractor counter-confirms to activate the live workspace. | Authenticated Owner | Standalone `/project/:id/agreement/select/:quoteId` & `/project/:id/agreement/direct` (`AgreementReviewScreen`) | 4-Step Stepper (`1. Scope`, `2. Docs`, `3. Agreement`, `4. Mutual Confirmation`), `Preview Agreement` & `Download PDF` (`ModernDocumentViewerModal`), `AiAgreementExplainerCard`, `Confirm Agreement as Owner`, Pending Contractor Counter-Signature banner, `Open Active Project Workspace`. | Standalone Screen (4-Step Flow) | Mobile Portrait | `OWN-UC-022`, `OWN-UC-023`, `OWN-UC-046` |
| `OWN-SCR-018` | Project Workspace Shell & Tab 0 — Overview | 5. Active Project Workspace | Unified command container hosting the 5-tab `ProjectContextTabBar` (`Overview`, `Progress`, `Documents`, `Finance`, `Actions`) and rendering executive project health on Tab 0. | Authenticated Owner | Standalone `/project/:id/workspace?tab=0..4` (`ProjectWorkspaceOverviewScreen`) | `ProjectContextHeader` + `ProjectContextTabBar` (5 tabs), Tab 0 Overview Cards: Dual Progress Bar (`Reported` vs `Accepted`), Approved Contract vs Spent KPI, Active Stage, Quick Jump Actions. | Workspace Shell + Tab 0 View | Mobile Portrait + Persistent 5-Tab Bar | `OWN-UC-024`, `OWN-UC-025` |
| `OWN-SCR-019` | Workspace Tab 1 — Construction Progress | 6. Progress & Milestone Sign-Off | Track construction stages (`Foundation & Earthworks`, `Superstructure`, `Finishing`, etc.), stage completion percentages, AI photo readiness badge, site photo counts, and global progress clarification shortcut. | Authenticated Owner | `/project/:id/workspace?tab=1` (`ProgressTabView`) | Milestone Cards (`status`, phase tag, Planned Stage Date, animated green/amber bar, `Wrap` chips w/ `N Site Photos >` + `AI Photo Check: XX% Readiness` pill when photos exist), `Ask Contractor Progress Clarification` CTA → Messages. | Embedded Workspace Tab View | Mobile Portrait Card Stack | `OWN-UC-025`, `OWN-UC-048` |
| `OWN-SCR-020` | Milestone & Task Photo Verification Screen | 6. Progress & Milestone Sign-Off | Inspect contractor-completed & PM-published tasks (`publishedToOwner == true`) with verification site photos and advisory AI visual milestone pre-check; accept or flag issues per task and sign off the milestone once 100% of tasks are accepted. | Authenticated Owner | Standalone `/project/:id/progress/:msId` & `/project/:id/progress/milestone/:msId` (`MilestoneDetailScreen`) | `AiVisualMilestoneCard` (`Stage Context Alignment`, Readiness `%`, 4 visual checks, advisory disclaimer), Published Task Cards (`photo` grid opening `ModernPhotoViewerModal`), Per-Task Actions: `Accept Work` (`acceptMilestoneTask`) & `Flag Issue` Bottom Sheet (`flagMilestoneTaskIssue`), Expandable Task Clarification Thread, Milestone Sign-Off Gate (`Accept Milestone Quality` disabled until `areAllMilestoneTasksAccepted`, or `Reject Milestone` Dialog). | Standalone Screen | Mobile Portrait | `OWN-UC-026`, `OWN-UC-027`, `OWN-UC-028`, `OWN-UC-048` |
| `OWN-SCR-021` | Workspace Tab 2 — Drawings & Documents | 7. Controlled Documents & Drawings | Browse contractor-published drawings, lab QA reports, approvals, and contracts with category filtering and revision/acknowledgment status badges. | Authenticated Owner | `/project/:id/workspace?tab=2` (`DocumentsTabView`) | Category Filter Chips (`All`, `Drawings`, `Lab Reports`, `Contracts`, etc.), Controlled Document Cards (`v1.0`, `Requires Acknowledgment` badge), tap → `DocumentDetailScreen`. | Embedded Workspace Tab View | Mobile Portrait List | `OWN-UC-029` |
| `OWN-SCR-022` | Document Detail, Preview & Revision Acknowledgment | 7. Controlled Documents & Drawings | View full engineering/QA sheet metadata, open interactive A4/Zoom preview modal, formally acknowledge received revisions, and post drawing clarification comments. | Authenticated Owner | Standalone `/project/:id/documents/:docId` (`DocumentDetailScreen`) | Metadata & Version History Card, `Open Preview / Download` (`ModernDocumentViewerModal`), `Acknowledge Revision` CTA (`acknowledgeDocumentRevision`), Drawing Comment Thread + input (`addDocumentComment`). | Standalone Screen | Mobile Portrait | `OWN-UC-029`, `OWN-UC-030` |
| `OWN-SCR-023` | Workspace Tab 3 — Finance & Claims | 8. Financial Control & External Payments | Monitor Approved Contract Total, Paid vs Pending amounts, 3-category cost breakdown (`Planned`, `Variation`, `Unforeseen`), Material Advance status, and Milestone Claim queue. | Authenticated Owner | `/project/:id/workspace?tab=3` (`FinanceTabView`) | Contract Financial Summary Card, 3-Category Cost Pills, Pending & Verified Claims List, Payment History Ledger, tap claim → `MilestoneClaimDetailScreen`. | Embedded Workspace Tab View | Mobile Portrait | `OWN-UC-031` |
| `OWN-SCR-024` | Milestone Claim Detail & External Bank Receipt Upload | 8. Financial Control & External Payments | Inspect itemized milestone claim invoice, approve or reject a submitted claim, record an external bank transfer reference + receipt attachment, and track contractor bank verification status. | Authenticated Owner | Standalone `/project/:id/finance/claim/:claimId` (`MilestoneClaimDetailScreen`) | Claim Cost Breakdown (`Planned` + `Variation` + `Unforeseen`), Contractor Claim Proof Docs, `Approve Claim`, `Reject Claim` Dialog, Bottom Sheet/Form: `Record External Payment Sent` (Ref `#`, Amount, Date, Receipt Upload), Pending/Verified Contractor Receipt Banner. | Standalone Screen | Mobile Portrait | `OWN-UC-032`, `OWN-UC-033`, `OWN-UC-034` |
| `OWN-SCR-025` | Workspace Tab 4 — Actions Hub | 9. Decisions, Variations & Closeout | Centralized hub for all owner-actionable workflows: Curated Finish & Material Decisions, Scope Variations, Project Messages, and Digital Handover Closeout (with live badge counts). | Authenticated Owner | `/project/:id/workspace?tab=4` (`ActionsTabView`) | 4 Feature Action Cards: `Owner Material & Finish Decisions`, `Variation Requests`, `Project Messages`, `Digital Handover Review` (NO `Site Concerns & Snag List` card). | Embedded Workspace Tab View | Mobile Portrait Hub | `OWN-UC-035`..`OWN-UC-041` |
| `OWN-SCR-026` | Owner Decision Centre (Finishes & Materials) | 9. Decisions, Variations & Closeout | View pending and resolved contractor-curated finish packages (tiles, fittings, paint, fixtures) and standard material specifications requiring owner sign-off or advance settlement. | Authenticated Owner | Standalone `/project/:id/actions/decisions` (`OwnerDecisionCentreScreen`) | Status Filter Chips (`Pending`, `Approved`, `Payment Sent`, `All`), Decision Cards (`Curated Options` vs `Standard Spec`), Due Date countdown, tap → `FinishDecisionDetailScreen`. | Standalone Screen | Mobile Portrait | `OWN-UC-035`, `OWN-UC-036` |
| `OWN-SCR-027` | Finish / Material Decision Detail & Advance Settlement | 9. Decisions, Variations & Closeout | Compare 2–4 curated finish options (brand, unit price, recommended badge, visual preview), select option, reject all with rationale, approve standard material specs, and record material advance bank payment if required. | Authenticated Owner | Standalone `/project/:id/actions/decisions/:decId` (`FinishDecisionDetailScreen`) | Curated Option Radio Cards (w/ price delta & `ModernPhotoViewerModal`), Standard Material Spec Card, Optional Notes input, `Confirm Selection`, `Reject Options` Dialog, Conditional `Record Material Advance Payment` form (`recordMaterialAdvancePaymentSent`). | Standalone Screen | Mobile Portrait | `OWN-UC-035`, `OWN-UC-036` |
| `OWN-SCR-028` | Scope Variations List | 9. Decisions, Variations & Closeout | Track all Owner-requested and Contractor-proposed scope variation orders with cost (`± LKR`) and schedule (`± Days`) impact summaries. | Authenticated Owner | Standalone `/project/:id/actions/variations` (`VariationListScreen`) | Filter Chips (`All`, `Submitted`, `Under Review`, `Approved`, `Rejected`), Variation Cards showing cost/day delta, `+ Request Scope Change` Modal/Form (`submitVariationRequest`). | Standalone Screen | Mobile Portrait | `OWN-UC-037` |
| `OWN-SCR-029` | Variation Detail & Contract Impact Decision | 9. Decisions, Variations & Closeout | Inspect detailed scope justification, assessed cost (`LKR`) and timeline impact (`Days`), approve/reject contractor-assessed variations, request clarification, or withdraw owner-initiated requests. | Authenticated Owner | Standalone `/project/:id/actions/variations/:varId` (`VariationDetailScreen`) | Cost & Schedule Impact Card, Current vs Projected Revised Contract KPI, Clarification Note input (`requestVariationClarification`), `Approve Variation` (applies baseline delta once), `Reject Variation`, `Withdraw Request`. | Standalone Screen | Mobile Portrait | `OWN-UC-037`, `OWN-UC-038` |
| `OWN-SCR-030` | Project Messages (Owner–Contractor Thread) | 10. Messaging & Notifications | Real-time chronological conversation between the Project Owner and Main Contractor with trilingual AI read translation and voice/EN compose tools (locked prior to agreement confirmation `project.isConfirmed == false`). | Authenticated Owner | Standalone `/project/:id/actions/messages` (`ProjectMessagesScreen`) | Confirmation Lock Banner (if `!project.isConfirmed`), `AiChatLanguageFilterBar` (`Original`/`EN`/`தமிழ்`/`සිංහල`), Message Bubbles (w/ translated preview box when filtered), `AiChatComposeTools` (`Voice Note` bottom sheet `showOwnerChatVoiceSheet` + `Translate & Formalize EN`), Message Composer (`TextField` + Send icon button). | Standalone Screen | Mobile Portrait, Keyboard-Safe Thread | `OWN-UC-039`, `OWN-UC-047` |
| `OWN-SCR-031` | Digital Handover & Contractor Review Portal | 9. Decisions, Variations & Closeout | Inspect final Handover Package (`version`), closeout checklist items, as-built drawings, and warranty docs; certify handover or return for rectification; rate and review the contractor. | Authenticated Owner | Standalone `/project/:id/actions/handover` (`DigitalHandoverScreen`) | Handover Version & Checklist Card, Warranty & As-Built Docs (`ModernDocumentViewerModal`), `Acknowledge Handover Package` CTA, `Return for Rectification` Dialog (`returnHandoverForCompletion`), `Open Contractor Profile & Reviews`, Modal Bottom Sheet: `Contractor Review Portal` (`submitHandoverReview`: 1–5 Star rating + comment). | Standalone Screen | Mobile Portrait | `OWN-UC-040`, `OWN-UC-041` |
| `OWN-SCR-032` | Notification Centre | 10. Messaging & Notifications | Categorized inbox (`Finance`, `Approvals`, `Tender`, `Progress`, `Messages`) with unread indicators and one-tap deep linking to the relevant project/screen. | Authenticated Owner (`Guest` sees Auth Prompt) | Standalone `/notifications` (`NotificationCentreScreen`) | Guest Sign-In EmptyState, Notification Cards (unread orange tint + dot), tap marks read (`markNotificationAsRead`) and routes to `targetRoute`. | Standalone Screen | Mobile Portrait | `OWN-UC-042` |
| `OWN-SCR-033` | Account, Profile & App Settings | 11. Account, Profile & Localization | Manage Owner profile details & avatar photo, switch app language (`EN`/`தமிழ்`/`සිංහල`), contact support desk, and sign out; shows streamlined Guest View when unauthenticated. | Guest (Limited View) & Authenticated Owner | Standalone `/account` (`AccountSettingsScreen`) | **Guest View:** Guest card + Language Switcher + `Back to Landing Page`. **Authenticated View:** Avatar + Edit Photo Bottom Sheet, Profile Details Card + `Edit Profile Details` Bottom Sheet, Language Selector Card, Help & Customer Support Bottom Sheet, Sign Out Confirmation Sheet. | Standalone Screen | Mobile Portrait | `OWN-UC-002`, `OWN-UC-042` |

---

## 2. Screen-by-Screen UI Specification

**Deliverable 2:** Detailed UI layout, visual hierarchy, interactive controls, conditional states, modals, and validation rules for every screen in `OWN-SCR-001` through `OWN-SCR-033`.

### `OWN-SCR-001` & `OWN-SCR-002`: Brand Splash (`StartScreen` — `/start`) & Language Selection (`LanguageSelectionScreen` — `/language`) `[Implemented in design]`
- **Purpose:** Launch sequence (`StartScreen`) introducing BuildZync branding over `AppBackground`, followed by explicit trilingual preference selection (`LanguageSelectionScreen`).
- **Key Sections & Controls:**
  - `OWN-SCR-001`: Centered BuildZync monogram/brand emblem, tagline (`Plan. Build. Stay in control.`), primary navigation CTA to `/language` (or auto-advance).
  - `OWN-SCR-002`: Three selectable language cards (`English (EN)`, `தமிழ் (TA)`, `සිංහල (SI)`) with active border highlight (`AppColors.primary`), triggering `appState.setLocale(code)` (persisted to `SharedPreferences` key `'selected_locale'`), and `Continue` `BuildZyncButton` → `/welcome`.

### `OWN-SCR-003`: Welcome & Guest Entry Gate (`WelcomeScreen` — `/welcome`) `[Implemented in design]`
- **Key Sections:**
  1. Hero illustration & localized BuildZync header (`tagline`) with top-right shortcut to `/account` (Guest Settings / Language switcher).
  2. Primary Entry Actions:
     - **Explore Contractors** (`BuildZyncButton`): Calls `appState.setGuestSession()` and navigates via `context.go('/explore')` without forcing account registration.
     - **Sign In** (`BuildZyncButton`, outlined): Routes to `/auth?mode=login`.
     - **Create an account** (`TextButton`): Routes to `/auth?mode=register`.

### `OWN-SCR-004`: Auth Workspace (`AuthWorkspaceScreen` — `/auth?mode=...`) `[Implemented in design]`
- **Supported Query Modes (`mode`):** `'login'`, `'register'`, `'otp'`, `'recovery'`.
- **Mode Layouts & Components:**
  - `login`: `Email or Mobile Number *`, `Password *` (obscurable), `Forgot Password?` link → `mode=recovery`, `Sign In` button (`appState.loginOwner()`), `GoogleSignInButton` (`Continue with Google`), link to switch to `register`.
  - `register`: `Full Name *`, `Email Address *`, `Create Password *`, `Confirm Password *`, `Create Account & Send OTP` → transitions to `mode=otp`, `GoogleSignInButton`.
  - `otp`: 6-digit OTP verification input (`● ● ● ● ● ●`), countdown/resend trigger, `Verify & Continue` → completes authentication.
  - `recovery`: `Email or Mobile Number *`, `Send Recovery Code` CTA → return to `login`.
- **Post-Auth Redirect Rule (`[Confirmed requirement]`):** Upon login/OTP completion, if `appState.intendedRoute` is set (e.g., owner tapped `Request Direct Quotation` or `/notifications` while Guest), `AuthWorkspaceScreen` pops/navigates directly to `intendedRoute` and calls `clearIntendedRoute()`; otherwise routes to `/home`.

### `OWN-SCR-005`: Owner Home Dashboard (`HomeScreen` — `/home`) `[Implemented in design]`
- **Layout:** Inside `GlobalShellScaffold` (`GlobalAppHeader` + `GlobalBottomBar` Tab 0).
- **Conditional Guest View (`appState.isGuest == true`):** Shows executive welcome banner with `Sign In to Unlock Workspace` & `Explore Contractors` CTAs; hides private projects and pending financial approvals.
- **Authenticated View:**
  1. Personalized Greeting Banner & Quick `+ Create Project` button (creates draft ID & pushes `/project/:id/create/basic`).
  2. Portfolio KPI Grid (`MetricStatCard` widgets): Active Builds count, Total Committed Value (`CurrencyFormatter.formatLKRCompact`), Pending Owner Actions count.
  3. **Pending Owner Actions Queue:** Priority actionable cards linking straight into Pending Milestone Claims, Finish Decisions, Quotations, or Handover reviews.
  4. **My Projects Preview Strip:** Top active/tendering projects with quick navigation to workspace or `View All` (`/my-projects`).

### `OWN-SCR-006`: Contractor Directory (`ContractorDirectoryScreen` — `/explore`) `[Implemented in design]`
- **Layout:** Inside `GlobalShellScaffold` Tab 1 (`AppBackground`).
- **Controls & Data:**
  1. Search input (filters contractors by name, district, or specialization).
  2. `AiMatchmakerBanner`: Expandable AI Matchmaker banner (`PreAwardAiService`) recommending top CIDA contractors matched to the owner's project location, scope keywords, and budget, surfacing `AiMatchReasonStrip` cards.
  3. Horizontal Filter Chips (`All`, `Saved Only`, plus category chips such as `Residential`, `Eco Villas`, `Commercial`, `Renovations`).
  4. Contractor Cards: Cover thumbnail (`SafeAssetImage`), Company Name, CIDA Grade & Verified badge, Experience years, District, Star rating & Review count, Top-right Bookmark icon (`toggleSaveContractor`), tap card → `/contractor/:id`.

### `OWN-SCR-007`: Contractor Public Profile (`ContractorProfileScreen` — `/contractor/:id`) `[Implemented in design]`
- **Key Sections:**
  1. Cover Hero banner with Back icon, Bookmark toggle (`Save Contractor`), Contractor Name, CIDA Grade badge, Years in Business, Completed Projects count, Average Rating.
  2. `About & Specializations` card with bio and service chips.
  3. **Completed Portfolio Gallery:** Horizontal/grid cards of completed projects (`ContractorProject`: title, location, cost, year, size, tap opens `ModernPhotoViewerModal`).
  4. **Verified Client Reviews (`ContractorReview[]`):** Reviewer name, project title, rating stars, review text, date.
  5. Sticky Bottom CTA: **`Request Direct Quotation`** (If `appState.isGuest`, saves `'/contractor/$id/direct-intake'` as `intendedRoute` and pushes `/auth`; if authenticated, pushes `/contractor/:id/direct-intake`).

### `OWN-SCR-008`: Direct Contractor Intake & Draft Resume (`DirectContractorIntakeScreen` — `/contractor/:id/direct-intake`) `[Implemented in design]`
- **Purpose:** Streamlined single-contractor quotation request supporting BOTH resuming/editing an existing Draft project AND filling a fresh project brief, assisted by Phase-1 Pre-Award AI tools.
- **Two Modes / Key Sections:**
  - **Mode A — Saved Draft Selector & Expandable Inline Brief Editor (`if owner has Draft projects`):** Lists eligible saved draft projects (`ProjectStatus.draft`) with radio selection, district, budget, and duration summary. Exposes **`Review / Edit Draft Scope`** expandable accordion with full inline form fields (`Project Title *`, `District / General Region *`, `Estimated Size / Scale`, `Scope of Work / Key Requirements *`, `Owner Target Budget (LKR) *`, `Expected Completion Duration` quick chips + `months` input, `Disclose target budget to contractor` toggle, **Project Cover Photo** picker, **Supporting Documents** add/preview list) + **`Save Draft Changes`** button (`appState.saveProject(...)`).
  - **Mode B — New Direct Quote Request Form (when creating new directly):** Same validated project + budget + media/docs fields tailored directly for `{Contractor Name}`.
  - **Phase-1 AI Assistance (`[Implemented in design]`):** Includes `AiScopeWriterButton` (opens `_AiScopeWriterModal` supporting typed hints AND simulated Voice Dictation across `EN` / `தமிழ்` / `සිංහල` to generate structured Sri Lankan residential scope text) and `AiBudgetSanityCard` (live benchmark feedback comparing owner budget input against square-footage / district norms via `PreAwardAiService`).
  - **Bottom CTA (`Request Quotation`):** Saves/updates project (`isDirect = true`), dispatches direct `TenderInvitation` (`targetBudgetDisclosed` honored), and navigates straight to **`TenderTrackingScreen`** (`/project/:id/tenders/tracking`) so owner can track `Pending Contractor Acceptance` → `Accepted · Preparing Quotation` → `Quotation Submitted`.

### `OWN-SCR-009`: My Projects Portfolio (`MyProjectsScreen` — `/my-projects`) `[Implemented in design]`
- **Layout:** Inside `GlobalShellScaffold` Tab 2.
- **Guest State:** `EmptyStateView` prompting Sign In.
- **Authenticated Controls:**
  - Status Filter Chips (`All`, `Draft`, `Tendering`, `Active`, `Completed`).
  - Header/Empty-State `+ Create Project` button → `/project/new_.../create/basic`.
  - Project Cards displaying Cover Image (`SafeAssetImage`), Title, District, `StatusPill` (`Draft`, `Tendering`, `Active`, `Completed`), Approved Contract or Target Budget (`LKR`), and Dual Progress snippet on Active projects.
  - **Smart Card Routing (`[Confirmed requirement]`):** Tapping a `Draft` card opens `/project/:id/draft-readiness`; `Tendering` opens `/project/:id/tenders`; `Active` or `Completed` opens `/project/:id/workspace`.

### `OWN-SCR-010`, `OWN-SCR-011`, `OWN-SCR-012`: Guided Project Creation & Readiness Flow (`CreateProjectBasicScreen`, `CreateProjectFinanceScreen`, `ProjectDraftReadinessScreen`) `[Implemented in design]`
- **`OWN-SCR-010` (`/project/:id/create/basic`):** Project Title `*`, District / General Region `*` (dropdown/picker of Sri Lankan districts), Detailed Location/Plot address, Estimated Size / Scale (`e.g. 2,800 sq ft`), `AiScopeWriterButton` (voice `EN`/`தமிழ்`/`සිංහල` + structured scope drafter modal filling Scope of Work / Key Requirements), Project Cover Photo (`BuildZyncAttachmentPickerSheet`), Supporting Documents (`Add Document (PDF / DWG)` + `ModernDocumentViewerModal` preview), `Save Draft`, `Continue to Budget & Timeline`.
- **`OWN-SCR-011` (`/project/:id/create/finance`):** Owner Target Budget (LKR) `*` (numeric LKR input with formatted preview), `AiBudgetSanityCard` (advisory LKR/sq ft regional benchmark range & scope completeness check), `Disclose target budget to contractors` switch (`targetBudgetDisclosed`), Expected Completion Duration (`6 mo`, `9 mo`, `12 mo`, `18 mo`, `24 mo` chips + numeric `months` field), live computed `Target Handover` badge, `Save Draft`, `Review Draft Readiness`.
- **`OWN-SCR-012` (`/project/:id/draft-readiness`):** Validation Readiness Card checking Title, District, Budget `> 0`, Duration `> 0`, Scope text, and Attachments count. Exposes two sourcing paths:
  - **`Invite 2–3 Contractors (Competitive Tender)`** → `/project/:id/tenders/composer`
  - **`Edit Scope / Budget`** → `/project/:id/create/basic`

### `OWN-SCR-013` & `OWN-SCR-014`: Tender Composer (`/project/:id/tenders/composer`) & Tender Tracking (`/project/:id/tenders` / `/tracking`) `[Implemented in design]`
- **`OWN-SCR-013` (`TenderComposerScreen`):**
  - Displays verified contractor list with CIDA Grade & rating; owner checks **minimum 2 and maximum 3** contractors (`[Confirmed requirement]`). Counter pill enforces `2–3 Selected`.
  - **Selective Document Sharing Section:** Checkboxes per project attachment (`Project.attachments`) allowing owner to choose exactly which drawings/BOQs are attached (`sharedDocumentNames`).
  - Primary CTA `Send Tender Invitations` → calls `appState.sendTenderInvitations(...)` and navigates to `TenderTrackingScreen`.
- **`OWN-SCR-014` (`TenderTrackingScreen`):**
  - Top Summary Card showing Tender/Direct mode badge, Shared Documents count + clickable `Preview` pills, and **`Issue Scope Addendum`** button (opens modal bottom sheet calling `appState.issueTenderAddendum`, updating `addendumVersion` across active invitations).
  - Invitation Cards per invited contractor showing live lifecycle:
    - `Invited` → `Pending Contractor Response`
    - `Accepted` → `Accepted · Preparing Quotation` (no quote submitted yet)
    - `QuoteSubmitted` → Shows Quoted Sum (`LKR`), Attached Quote Docs count, and **`Inspect Quotation`** CTA → `/project/:id/tenders/quotes/:quoteId`
    - `Declined` / `Cancelled` → Shows contractor decline rationale or owner cancel reason.
  - Per-Card Action: `Cancel Invitation` / `Cancel Direct Request` (dialog with reason).
  - Bottom CTA (Competitive Tender): `Open Quotation Inbox & Compare Bids` → `/project/:id/tenders/quotes`.

### `OWN-SCR-015` & `OWN-SCR-016`: Quotation Inbox (`/project/:id/tenders/quotes`) & Quotation Detail (`/project/:id/tenders/quotes/:quoteId`) `[Implemented in design]`
- **`OWN-SCR-015` (`QuotationInboxScreen`):**
  - Header counter (`N Contractor Bids Received`) + View Mode Toggle (`Compare N Bids` ↔ `Card View`).
  - **`AiQuotationComparatorCard` (`[Implemented in design]`):** Synthesizes multi-bid spread (`AiQuotationComparisonSummary`), highlights lowest vs highest bids, unpriced item gaps, and timeline differences across competing contractor quotations.
  - Dynamic **Unpriced BOQ Warning Banner** shown automatically whenever any received quotation contains a `QuotationLineItem` with `amountLkr == null`.
  - **Comparison View:** Horizontally scrollable comparison table aligning contractors side-by-side by Quoted Total, Duration, Validity Date, Version, Unpriced Item Count, Attachments Count (`N Docs`), and Quick Select button.
  - **Card View:** Summary cards per quote showing contractor CIDA badge, Total Quoted Sum, Timeline, Validity, `N Docs` blue pill, optional red `Contains Unpriced Item` pill, **`Inspect BOQ & Clarify`** button, and **`Select Bid`** button.
- **`OWN-SCR-016` (`QuotationDetailScreen`):**
  - Quotation Header Card (Contractor, Version `vN`, Validity Date, Proposed Start/End Dates, Total Amount).
  - **`AiQuotationRiskCard` (`[Implemented in design]`):** Evaluates `AiQuotationAnalysis` flags (unpriced allowances, validity window risks, front-loaded payment alerts) before award.
  - **Itemized BOQ Table:** Line items showing Item Title, Pricing Status / Amount (`LKR` or orange/red `Unpriced` warning tag), and Scope Notes.
  - **Contractor Quotation Attachments Card (`[Implemented in design]`):** Lists every document uploaded by the contractor alongside the quotation (`Quotation.attachments`) with type icon (`BOQ`, `PDF`, `Image`) and tap-to-view via `ModernDocumentViewerModal`.
  - **Inclusions & Exclusions** lists.
  - **`AiClarificationSuggestionsBar` & Clarification Thread (`clarificationThread`):** One-tap AI-suggested clarification question chips (`AiClarificationSuggestionsBar` pre-filling `_clarificationController`), version-tagged conversation bubbles between Owner and Contractor + inline `Ask contractor for clarification...` `TextField` & Orange Send Button (`addQuotationClarification`).
  - Bottom Dual CTAs: **`Accept Quotation & Proceed to Agreement`** (Direct) / **`Accept & Select {Contractor}`** (Tender) → `/project/:id/agreement/select/:quoteId`; and red outlined **`Reject Quotation`** → confirmation `AlertDialog` calling `cancelDirectContractorRequest` (Direct, routes `/my-projects`) or `rejectQuotation` (Tender, pops back).

### `OWN-SCR-017`: Contract Agreement Review & Dual Confirmation (`AgreementReviewScreen` — `/project/:id/agreement/select/:quoteId` & `/direct`) `[Implemented in design]`
- **4-Step Sequential Confirmation Stepper:**
  - **Step 1 — Selected Contractor & Scope:** Displays selected contractor details, agreed contract sum (`_agreedAmountLkr`), and construction scope summary.
  - **Step 2 — Contract Documents:** Shows generated `{Project-Slug}-Building-Agreement-v1.pdf`, **`Preview Agreement`** (`OutlinedButton`), and **`Download PDF`** (`ElevatedButton`), both opening `ModernDocumentViewerModal`.
  - **Step 3 — Agreement Clauses:** Key commercial protections (milestone claim workflow, variation governance, defect rectification) + **`AiAgreementExplainerCard`** (`AiAgreementSummary` breaking clauses into plain-language `AiContractClauseItem` bullets with risk/protection highlights).
  - **Step 4 — Mutual Confirmation:** Dual signature status card (`Owner` badge + `Contractor` badge).
    - Tapping **`Confirm Agreement as Owner`** calls `appState.confirmOwnerAgreement(agreement.id)` and locks owner digital signature (`ownerConfirmed = true`).
    - Displays amber **`Awaiting Contractor Counter-Signature`** info box while `!agreement.contractorConfirmed`.
    - Once BOTH `ownerConfirmed && contractorConfirmed == true` (`_checkProjectActivation` promotes project to `ProjectStatus.active`, `isActivated = true`, `baselineContractLkr` locked), exposes **`Open Active Project Workspace`** button → `context.go('/project/:id/workspace')`.

### `OWN-SCR-018` to `OWN-SCR-025`: Active Project Workspace (`/project/:id/workspace?tab=0..4`) `[Implemented in design]`
- **Persistent Chrome:** `ProjectContextHeader` (Back, Title, `Active/Completed` badge, Notifications Bell w/ unread dot) + `ProjectContextTabBar` (5 tabs: `Overview`, `Progress`, `Documents`, `Finance`, `Actions`).
- **Tab 0 (`OWN-SCR-018` — `ProjectWorkspaceOverviewScreen`):** Dual progress gauges (`Contractor Reported %` vs `Owner Accepted %`), Financial Overview tile (`Approved Contract` / `Paid Total` / `Remaining Balance`), Current Stage card, Quick Action shortcuts into pending claims/decisions/messages.
- **Tab 1 (`OWN-SCR-019` — `ProgressTabView`):** Stage count badge (`N Stages Tracked`), Milestone Cards (`phase` uppercase label, `StatusPill`, Milestone Title, `Planned Stage Date`, progress bar, `% Complete`, `Wrap`-layout pills displaying `N Site Photos >` and compact **`AI Photo Check: XX% Readiness`** pill via `ExecutionAiService.inspectMilestoneEvidence` when published photos exist), and bottom **`Ask Contractor Progress Clarification`** outlined button → `/project/:id/actions/messages`.
- **Tab 2 (`OWN-SCR-021` — `DocumentsTabView`):** Filter chips by `DocumentCategory`, Controlled Document Cards showing Version badge, `Requires Acknowledgment` pill when unacknowledged (`!isAcknowledged`), Issue Date, tap → `DocumentDetailScreen`.
- **Tab 3 (`OWN-SCR-023` — `FinanceTabView`):** Financial KPI Summary (`Approved Contract` + Revised Delta, `Verified Paid`, `Pending Claims`), **3-Category Claim Cost Breakdown** (`Planned`, `Variation`, `Unforeseen`), Material Advance ledger items, Milestone Claims cards (`MilestoneClaimStatus` pills), tap → `MilestoneClaimDetailScreen`.

  - **Cross-app finance correction — OPEN (FIN-XAPP-01):** The prototype Owner `totalAuthorizedBudget` and Contractor `revisedContractValue` disagree on whether Owner-selected finish upgrade deltas are additive. These displayed totals must be labelled **prototype-calculated** until the same server-authoritative Finance Summary policy is chosen. Proposed accounting principle: each approved variation or approved *incremental* finish upgrade contributes at most once; the original agreement value remains immutable; an upgrade already contained in a variation must not be added again. Do not invent automatic upgrade authorisation from a mere finish selection. See the companion ledger/formula decision.
- **Tab 4 (`OWN-SCR-025` — `ActionsTabView`):** Clean 4-card action menu showing live pending counters:
  1. `Owner Material & Finish Decisions` → `/project/:id/actions/decisions`
  2. `Variation Requests` → `/project/:id/actions/variations`
  3. `Project Messages` → `/project/:id/actions/messages`
  4. `Digital Handover Review` → `/project/:id/actions/handover`

### `OWN-SCR-020`: Milestone & Task Photo Verification (`MilestoneDetailScreen` — `/project/:id/progress/:msId`) `[Implemented in design]`
- **Core Flow (`[Confirmed requirement]`):**
  - **Milestone Header:** Displays `phase`, `title`, `targetDate`, `status`, and `% complete` calculated from accepted tasks.
  - **Phase-2 AI Visual Milestone Pre-Check (`AiVisualMilestoneCard`, `[Implemented in design]`):** Runs `ExecutionAiService.inspectMilestoneEvidence` across published verification photos (`photoCount > 0` or task photos present), displaying a `Stage Context Alignment` badge, overall Readiness `%`, expandable/visible `4` stage-matched visual checks (`VisualCheckPoint` — photo clarity, formwork/steel/plastering alignment, safety/surface observations), and mandatory advisory disclaimer: `"Visual photo aid only — not structural certification. Final acceptance remains with Project Owner."` Strictly embedded inside Milestone Verification (no standalone Snag screens).
  - **Published Task Cards (`task.publishedToOwner == true` only):** Displays task title, description, work status badge, **Verification Site Photo Strip** (horizontal thumbnails opening `ModernPhotoViewerModal` with `InteractiveViewer` `0.9x`–`4.0x` zoom), per-task actions (**`Accept Work`** via `acceptMilestoneTask` or **`Flag Issue`** Bottom Sheet via `flagMilestoneTaskIssue` setting `ownerIssueStatus = 'Open'`), and an expandable **Task Clarification Chat** (`clarificationThread` via `addTaskClarificationMessage` / local `_clarificationMessages`).
  - **Milestone Quality Sign-Off Gate:** `Accept Milestone Quality` button is **explicitly locked/disabled** unless `appState.areAllMilestoneTasksAccepted(msId) == true` (all tasks `completed && publishedToOwner && ownerAccepted`). When tapped, transitions milestone to `MilestoneStatus.accepted`. `Reject Milestone` outlined red button opens dialog requiring rejection reason (`rejectMilestoneQuality`).

### `OWN-SCR-022`: Document Detail (`DocumentDetailScreen` — `/project/:id/documents/:docId`) `[Implemented in design]`
- Displays document title, category, version tag, upload timestamp, uploader role, `Open Preview / Download` button (`ModernDocumentViewerModal`), **`Acknowledge Revision`** button (`acknowledgeDocumentRevision` sets `isAcknowledged = true` & `acknowledgedAt`), and Revision Clarification Comments (`addDocumentComment`).

### `OWN-SCR-024`: Milestone Claim Detail & Bank Slip Upload (`MilestoneClaimDetailScreen` — `/project/:id/finance/claim/:claimId`) `[Implemented in design]`
- Displays Claim Invoice header, Linked Milestone, **Cost Breakdown** (`Planned`, `Variation`, `Unforeseen`, plus Extra Cost total), and Supporting Proof attachments (`ModernDocumentViewerModal`).
- **Lifecycle Controls:**
  - When `submitted`: **`Approve Claim`** (`approveMilestoneClaim` → `ClaimStatus.approved`) and **`Reject Claim`** (Dialog with reason → `rejectMilestoneClaim`).
  - When `approved`: **`Record External Payment Sent`** opens payment form (`bankReference *`, `paidAmountLkr *`, `paymentDate`, `bankNote`, **Bank Slip / Receipt Upload** via `BuildZyncAttachmentPickerSheet`) calling `recordExternalPaymentSent` → moves claim to `ClaimStatus.paymentSent` (unacknowledged).
  - When `paymentSent`: Amber banner `Awaiting Contractor Bank Verification`.
  - When `paidAcknowledged`: Green `Reconciled · Receipt Issued` banner showing contractor receipt ref.

### `OWN-SCR-026` & `OWN-SCR-027`: Owner Decision Centre & Finish Detail (`/project/:id/actions/decisions` & `:decId`) `[Implemented in design]`
- **`OWN-SCR-026`:** Lists `OwnerDecisionItem` cards split into Curated Finish Packages (`isFinishChoice == true`) and Standard Material Specs, with urgency/due date chips and status filters.
- **`OWN-SCR-027` (`FinishDecisionDetailScreen`):**
  - If Curated Finish: Radio cards for 2–4 contractor-curated `DecisionOption`s showing Brand, Unit Price (`LKR`), Cost Variance vs Allowance (`± LKR`), Recommended badge, Reference photo (`ModernPhotoViewerModal`). Owner enters optional selection note and taps **`Confirm Selection`** (`decideFinishOption`), or taps **`Reject Options`** (Dialog with reason → `rejectDecisionOptions`).
  - If Standard Spec: Displays technical spec summary + **`Approve Specification`** / **`Reject Specification`** (`decideStandardMaterial`).
  - If Material Advance Payment Required (`requiresAdvancePayment == true`): Exposes **`Record Material Advance Payment`** form (`recordMaterialAdvancePaymentSent`) and shows Contractor Bank Verification status (`pmVerifyMaterialAdvancePayment`).

### `OWN-SCR-028` & `OWN-SCR-029`: Scope Variations (`/project/:id/actions/variations` & `:varId`) `[Implemented in design]`
- **`OWN-SCR-028` (`VariationListScreen`):** Variation list with status pills (`Draft`, `Submitted`, `Under Review`, `Assessed`, `Approved`, `Rejected`, `Withdrawn`) + **`+ Request Scope Change`** button opening modal/sheet (`title *`, `description *`, `estimatedCostImpact`, `estimatedDaysImpact`) → `submitVariationRequest`.
- **`OWN-SCR-029` (`VariationDetailScreen`):** Shows Initiator (`Owner` vs `Contractor`), Cost Impact (`± LKR`), Timeline Impact (`± Days`), Baseline Impact Projection, Clarification input (`requestVariationClarification`), and conditional actions:
  - When assessed/pending owner decision: **`Approve Variation`** (`decideVariation(id, true)` — atomically adds cost & days to `approvedContractLkr` once guarded by `!appliedToContract`) and **`Reject Variation`** (`decideVariation(id, false)`).
  - When Owner-submitted & pending: **`Withdraw Request`** (`withdrawVariationRequest`).

### `OWN-SCR-030`: Project Messages (`ProjectMessagesScreen` — `/project/:id/actions/messages`) `[Implemented in design]`
- Displays chronological Owner ↔ Contractor chat bubbles (`ChatMessage`) with Phase-2 Trilingual Execution AI (`ExecutionAiService`):
  - **Top Read-Language Filter (`AiChatLanguageFilterBar`):** Segmented chips (`Original` / `EN` / `தமிழ்` / `සිංහල`). When a target language other than `Original` is active, each message bubble displays a translated preview block (`translateChatMessage`) while preserving the original verbatim message above it.
  - **Compose Assistant Bar (`AiChatComposeTools`):** Above the composer input, exposes **`Voice Note`** (opens `showOwnerChatVoiceSheet` bottom sheet supporting `EN` / `தமிழ்` / `සිංහල` simulated voice dictation + translated English draft insertion into `_msgController`) and **`Translate & Formalize EN`** (`polishDraftForContractor` translating/polishing typed Tamil, Sinhala, or casual notes into formal construction English before the Owner manually taps Send).
- **Confirmation Lock (`[Confirmed requirement]`):** If `project.isConfirmed == false`, the text composer is disabled/blocked with an informational lock banner; messaging unlocks once contract agreement is confirmed (`project.isConfirmed == true`).

### `OWN-SCR-031`: Digital Handover & Contractor Review (`DigitalHandoverScreen` — `/project/:id/actions/handover`) `[Implemented in design]`
- Displays Handover Package version (`v1.0`), `Final Stage` pill, Closeout Checklist completion items, Warranty Documents & As-Built Drawing links (`ModernDocumentViewerModal`).
- **Decision Actions:**
  - When `submitted` / `underReview`: **`Acknowledge Handover Package`** (calls `acknowledgeHandover` → sets `HandoverStatus.acknowledged`, promotes Project to `ProjectStatus.completed`, and automatically opens the **`Contractor Review Portal`** bottom sheet) and **`Return for Rectification`** (Dialog requiring return reason → `returnHandoverForCompletion`).
  - When `returnedForCompletion`: Displays amber Return Reason banner + **`Accept After Rectification`** CTA.
  - When `acknowledged`: Shows green certified banner + **`Open Contractor Profile & Reviews`** + Review Modal trigger (`submitHandoverReview`: 1–5 Star rating + review text persisted onto Contractor profile).

### `OWN-SCR-032` & `OWN-SCR-033`: Notification Centre (`/notifications`) & Account Settings (`/account`) `[Implemented in design]`
- **`OWN-SCR-032` (`NotificationCentreScreen`):** Guest view prompts Sign In; Authenticated view renders categorized notifications (`Finance`, `Approvals`, `Tender`, default) with unread orange indicator; tapping marks read and navigates to `n.targetRoute`.
- **`OWN-SCR-033` (`AccountSettingsScreen`):**
  - **Guest View:** Guest User card + Language Selection Card (`en`, `ta`, `si`) + `Back to Landing Page` button (no Sign Out or profile edit forms).
  - **Registered User View:** Avatar Card w/ camera overlay (`_showEditPhotoSheet`: select preset photo or `Reset to Initial Letter Avatar`), Profile Details Card + `Edit` trigger (`_showEditProfileSheet`: Full Name `*`, Phone `*`, Email `*`, Address `*` → `updateUserProfile`), Language Card, `Help & Customer Support` sheet, and outlined **`Sign Out`** button (`_showConfirmSignOutSheet` → `appState.signOut()`).

---

## 3. Button and User Action Details

**Deliverable 3:** Complete UI Action Matrix covering primary, secondary, destructive, and modal-trigger actions across all Owner App screens.

| Action ID | Screen ID(s) | Button / Control Label | Visual Style & Location | Pre-Conditions / Enablement Rule | State Mutation (`AppState`) & Validation | Navigation / UI Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ACT-01` | `OWN-SCR-003` | `Explore Contractors` | Primary `BuildZyncButton` on Welcome card | Always enabled | Calls `appState.setGuestSession()` (`isGuest = true`) | `context.go('/explore')` |
| `ACT-02` | `OWN-SCR-004` | `Sign In` / `Continue with Google` | Primary orange button & Google white button | Non-empty email/phone & password (or Google tap) | Calls `appState.loginOwner(name, email)` | Navigates to `intendedRoute` if set, else `/home` |
| `ACT-03` | `OWN-SCR-006`, `007` | Bookmark Icon / `Save Contractor` | IconButton on card / Header pill | Always enabled (Guest or Owner) | Toggles `contractorId` in `savedContractorIds` | Updates icon fill + SnackBar |
| `ACT-04` | `OWN-SCR-007` | `Request Direct Quotation` | Sticky bottom `BuildZyncButton` | Always visible; checks `!appState.isGuest` on tap | If Guest: sets `intendedRoute = '/contractor/:id/direct-intake'`; else opens intake | Routes to `/auth` (Guest) or `/contractor/:id/direct-intake` |
| `ACT-05` | `OWN-SCR-008` | `Save Draft Changes` | Outlined / Secondary button inside inline draft accordion | Valid Title `*`, District `*`, Budget `*`, Scope `*` | Updates existing `Project` via `appState.saveProject(updated)` | Collapses/updates draft card + SnackBar |
| `ACT-06` | `OWN-SCR-008` | `Request Quotation` | Sticky bottom `BuildZyncButton` | Selected draft OR filled direct brief + valid Budget `*` | Saves `Project`, creates direct `TenderInvitation` (`isDirect: true`) | `context.go('/project/:id/tenders/tracking')` |
| `ACT-07` | `OWN-SCR-010`, `011` | `Save Draft` / `Continue` | Bottom dual action bar | Step 1 requires Title & District; Step 2 requires Budget `> 0` | Calls `appState.saveProject(draft)` | Step 1 → Step 2 → `DraftReadinessScreen` |
| `ACT-08` | `OWN-SCR-013` | `Send Tender Invitations` | Bottom `BuildZyncButton` | `2 <= selectedContractors.length <= 3` (`[Confirmed requirement]`) | Calls `sendTenderInvitations(projectId, ids, docs)` → `ProjectStatus.tendering` | Routes to `/project/:id/tenders/tracking` |
| `ACT-09` | `OWN-SCR-014` | `Issue Scope Addendum` | Outlined header/summary action | `project.status == tendering` & open invitations | Bottom sheet notes non-empty → `issueTenderAddendum` increments `addendumVersion` | Closes sheet + updates invitation cards |
| `ACT-10` | `OWN-SCR-014` | `Cancel Request` / `Cancel Invitation` | Outlined red button on tracking card | Invitation `invited` or `accepted` | Dialog confirmation → `cancelTenderInvitation` / `cancelDirectContractorRequest` | Updates status badge or pops to `/my-projects` |
| `ACT-11` | `OWN-SCR-015` | `Compare N Bids` / `Card View` | Compact toggle chip in header | `quotes.length > 0` | Toggles local `_isComparing` boolean | Switches Card list ↔ Side-by-Side Comparison Matrix |
| `ACT-12` | `OWN-SCR-016` | Clarification Send Button (`Icons.send`) | Square orange IconButton beside input | `_clarificationController.text.trim().isNotEmpty` | Calls `addQuotationClarification(quote.id, text)` | Appends Owner message bubble immediately |
| `ACT-13` | `OWN-SCR-016` | `Accept Quotation & Proceed to Agreement` | Primary `BuildZyncButton` | Quote status allows award | Passes `quote.id` into agreement setup | Pushes `/project/:id/agreement/select/:quoteId` |
| `ACT-14` | `OWN-SCR-016` | `Reject Quotation` | Red outlined `OutlinedButton.icon` | Always enabled before award | Confirmation `AlertDialog` → `cancelDirectContractorRequest` or `rejectQuotation` | Routes `/my-projects` (Direct) or pops back (Tender) |
| `ACT-15` | `OWN-SCR-017` | `Preview Agreement` / `Download PDF` | Compact `OutlinedButton` / Navy `ElevatedButton` | Always enabled in Step 2+ | Opens `ModernDocumentViewerModal.show(...)` | Interactive zoom/page modal (`0.8x`–`3.5x`) |
| `ACT-16` | `OWN-SCR-017` | `Confirm Agreement as Owner` | Primary `BuildZyncButton` in Step 4 | `!agreement.ownerConfirmed` | Calls `confirmOwnerAgreement(agreement.id)` → `_checkProjectActivation` | Locks owner badge; activates project if contractor also confirmed |
| `ACT-17` | `OWN-SCR-020` | `Accept Work` / `Flag Issue` | Per-task green / amber-red action pills | Task has `publishedToOwner == true` | `acceptMilestoneTask(taskId)` OR Sheet note → `flagMilestoneTaskIssue` | Task marked Accepted or Flagged w/ thread |
| `ACT-18` | `OWN-SCR-020` | `Accept Milestone Quality` | Bottom `BuildZyncButton` | **Disabled unless** `areAllMilestoneTasksAccepted(msId) == true` | Calls `acceptMilestoneQuality(msId)` → `MilestoneStatus.accepted` | Unlocks milestone billing & updates Accepted Progress % |
| `ACT-19` | `OWN-SCR-020` | `Reject Milestone` | Red outlined button | Milestone awaiting review | Dialog requires non-empty reason → `rejectMilestoneQuality` | Sets milestone `rejected` + notifies Contractor |
| `ACT-20` | `OWN-SCR-022` | `Acknowledge Revision` / `Post Comment` | `BuildZyncButton` / Send IconButton | `!doc.isAcknowledged` / non-empty comment | `acknowledgeDocumentRevision(docId)` / `addDocumentComment(docId, msg)` | Updates acknowledged timestamp / thread |
| `ACT-21` | `OWN-SCR-024` | `Approve Claim` / `Reject Claim` | Primary green/orange & Red outlined buttons | `claim.status == ClaimStatus.submitted` | `approveMilestoneClaim(claimId)` / Dialog reason → `rejectMilestoneClaim` | Moves to `approved` (enables payment upload) or `rejected` |
| `ACT-22` | `OWN-SCR-024` | `Record External Payment Sent` | Primary `BuildZyncButton` | `claim.status == ClaimStatus.approved` | Validates Ref `#`, Amount, optional Receipt photo → `recordExternalPaymentSent` | Moves to `paymentSent`; displays `Awaiting Contractor Verification` |
| `ACT-23` | `OWN-SCR-027` | `Confirm Selection` / `Reject Options` | Primary `BuildZyncButton` / Red outlined button | Option radio selected (Curated) | `decideFinishOption(...)` or Dialog reason → `rejectDecisionOptions` | Updates decision to `approved` / `rejected` |
| `ACT-24` | `OWN-SCR-027` | `Record Material Advance Payment` | `BuildZyncButton` inside advance card | `requiresAdvancePayment && status == approved` | Validates bank ref + receipt → `recordMaterialAdvancePaymentSent` | Marks advance `paymentSent` awaiting contractor check |
| `ACT-25` | `OWN-SCR-028`, `029` | `+ Request Scope Change` / `Approve` / `Reject` | Header CTA / Bottom CTAs on Variation Detail | Valid title & description / `assessed` status | `submitVariationRequest` / `decideVariation(id, bool)` (1x baseline apply) | Adds variation / mutates `approvedContractLkr` & duration once |
| `ACT-26` | `OWN-SCR-030` | Send Message (`Icons.send`) | Composer IconButton | `project.isConfirmed == true` & non-empty text | Calls `sendMessage(projectId, text)` | Appends chat bubble immediately |
| `ACT-27` | `OWN-SCR-031` | `Acknowledge Handover Package` | Primary `BuildZyncButton` | `handover.status` in `{submitted, underReview, returnedForCompletion}` | `acknowledgeHandover(id)` → Project `Completed`, then opens `Contractor Review Portal` sheet | Displays handover acknowledgement/completion banner (not independent engineering certification) + 5-star review sheet |
| `ACT-28` | `OWN-SCR-031` | `Return for Rectification` | Outlined `BuildZyncButton` | `handover.status` in `{submitted, underReview}` | Dialog `TextField` reason → `returnHandoverForCompletion` | Sets `returnedForCompletion` & shows return reason banner |
| `ACT-29` | `OWN-SCR-031` | `Submit Review` | `BuildZyncButton` inside Review Portal sheet | Star rating `1..5` + review comment | Calls `submitHandoverReview(...)` | Saves `ContractorReview` on Contractor profile |
| `ACT-30` | `OWN-SCR-033` | `Edit Profile` / `Edit Avatar` / `Sign Out` | Card `Edit`, Camera badge, Outlined bottom button | Authenticated Owner (`!appState.isGuest`) | Bottom sheets call `updateUserProfile(...)` / `signOut()` | Updates UI profile / resets session to `/welcome` |
| `ACT-31` | `OWN-SCR-006` | `AI Matchmaker` Banner Toggle | `AiMatchmakerBanner` header CTA above filter chips | Contractors list loaded | Calls `PreAwardAiService.matchContractors` (`AiMatchReasonStrip` cards) | Toggles AI ranked contractor recommendations w/ match rationales |
| `ACT-32` | `OWN-SCR-008`, `010` | `AI Draft Scope & Voice` (`AiScopeWriterButton`) | Gradient outline chip button beside Scope label | Scope intake screen active | Opens `_AiScopeWriterModal` (`EN`/`தமிழ்`/`සිංහල` voice or text hints) → `PreAwardAiService.draftProjectScope` | Populates Scope of Work `TextField` cleanly for Owner review |
| `ACT-33` | `OWN-SCR-015`, `016` | AI Quote Insights & Clarification Chips | `AiQuotationComparatorCard` (`015`), `AiQuotationRiskCard` & `AiClarificationSuggestionsBar` (`016`) | `quotes.length > 0` / Quote detail loaded | Analyzes BOQ anomalies; tapping suggestion chip sets `_clarificationController.text` | Highlights risk warnings or pre-fills question input (no auto-send) |
| `ACT-34` | `OWN-SCR-017` | Expand AI Agreement Clauses | `AiAgreementExplainerCard` (`Expand/Collapse`) in Step 3 | Step 3 Agreement Clauses reached | Calls `PreAwardAiService.explainAgreement` (`AiAgreementSummary`) | Reveals plain-language clause breakdown & owner protection notes |
| `ACT-35` | `OWN-SCR-030` | `Read in:` Language Filter Pill (`Original`/`EN`/`தமிழ்`/`සිංහල`) | `AiChatLanguageFilterBar` above chat messages | Chat screen open | Sets `_selectedReadLang` & invokes `ExecutionAiService.translateChatMessage` | Displays translated preview line under each message bubble |
| `ACT-36` | `OWN-SCR-030` | `Voice Note` / `Translate & Formalize EN` | `AiChatComposeTools` bar above message input | `project.isConfirmed == true` | Opens `showOwnerChatVoiceSheet` (`EN`/`தமிழ்`/`සිංහල`) OR calls `ExecutionAiService.polishDraftForContractor` | Inserts polished English draft into `_msgController` for Owner review |
| `ACT-37` | `OWN-SCR-020` | Expand / Inspect AI Visual Milestone Pre-Check | `AiVisualMilestoneCard` inside Milestone Detail | `photoCount > 0` or published tasks present | Calls `ExecutionAiService.inspectMilestoneEvidence` (`MilestoneVisualCheckResult`) | Renders Readiness `%`, `4` visual checks & non-certification disclaimer |

---

## 4. Form and Field Specifications

**Deliverable 4:** Complete Data Dictionary across all 18 forms and modal inputs implemented in `Project_owner_prototype`.

| Form ID | Screen / Modal | Field Name & Key | Input Control Type | Mandatory | Validation / Constraints | Default / Hint |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F01` | `OWN-SCR-004` Sign In | Email or Mobile Number (`emailCtrl`), Password (`pwCtrl`) | `TextField` (text + obscured password toggle) | Yes (`*`) | Non-empty credentials | Hint: `e.g. charan.owner@buildzync.com` |
| `F02` | `OWN-SCR-004` Register | Full Name, Email Address, Create Password, Confirm Password | `TextField` (4 inputs) | Yes (`*`) | Matching passwords, valid email string | Hint: `e.g. Charan Perera` |
| `F03` | `OWN-SCR-004` OTP & Recovery | 6-Digit OTP / Recovery Email | `TextField` (`number` keyboard) | Yes (`*`) | 6 digits for OTP verification | Hint: `● ● ● ● ● ●` |
| `F04` | `OWN-SCR-008` & `010` Project Scope | Project Title `*`, District / Region `*`, Estimated Size, Scope of Work `*` | `TextField`, District Dropdown/Picker, Multi-line `TextField` | Title, District, Scope (`*`) | Non-empty Title & District; Scope required on Direct Intake | District list (Colombo, Kandy, Galle, Gampaha, etc.) |
| `F05` | `OWN-SCR-008` & `010` Media & Docs | Project Cover Photo (`coverImagePath`), Supporting Documents (`attachments[]`) | `BuildZyncAttachmentPickerSheet` (Camera / Gallery / File Picker / Preset Mock) | Optional | Allowed: Image (`JPG`/`PNG`) for Cover; `PDF`/`DWG`/`DXF`/Image for Supporting Docs | Optional Architectural Rendering / BOQ / Survey Map |
| `F06` | `OWN-SCR-008` & `011` Finance & Timeline | Owner Target Budget (LKR) `*`, Disclose Budget Switch, Duration (`months`) | Numeric `TextField`, Material `Switch`, Quick Chips (`6/9/12/18/24 mo`) + Numeric field | Budget (`*`) | Budget `> 0 LKR`, Duration `> 0` months; live computes `Target Handover` date | `discloseBudget = true`, default `12 months` |
| `F07` | `OWN-SCR-013` Tender Dispatch | Selected Contractors (`ids[]`), Shared Documents (`sharedDocumentNames[]`) | Checkbox Contractor Cards (`2..3`), Attachment Checkboxes | Min 2, Max 3 Contractors | `canInviteContractor` blocks `> 3`; dispatch blocked if `< 2` | Counter pill `X / 3 Selected` |
| `F08` | `OWN-SCR-014` Scope Addendum | Addendum Notes (`addendumNotes`) | Multi-line `TextField` inside Bottom Sheet | Yes (`*`) | Non-empty notes before dispatching version `vN+1` | Updates `addendumVersion` on active invites |
| `F09` | `OWN-SCR-016` Quote Clarification | Clarification Message (`_clarificationController`) | Single-line `TextField` | Yes (on send) | `.trim().isNotEmpty` | Hint: `Ask contractor for clarification...` |
| `F10` | `OWN-SCR-020` Task Issue Flag | Issue Description (`issueController`) | Multi-line `TextField` inside Bottom Sheet | Yes (`*`) | Non-empty defect/issue note required | Saves to `ownerIssueNote` & `ownerIssueStatus = 'Open'` |
| `F11` | `OWN-SCR-020`, `024`, `031` Reject / Return Reason | Rejection / Return Reason (`reasonCtrl`) | Multi-line `TextField` inside `AlertDialog` | Yes (`*`) | Non-empty reason before confirming Milestone Reject, Claim Reject, or Handover Return | Prevents silent rejections without contractor feedback |
| `F12` | `OWN-SCR-022` & `030` Comments / Chat | Drawing Comment (`commentCtrl`), Project Chat (`msgCtrl`) | `TextField` + Send Button | Yes (on send) | Non-empty text; `F12` chat requires `project.isConfirmed == true` | Disabled lock banner when pre-confirmation |
| `F13` | `OWN-SCR-024` & `027` External Bank Payment | Transfer Reference `#`, Paid Amount (`LKR`), Payment Date, Note, Receipt File | `TextField`, Date Picker, `BuildZyncAttachmentPickerSheet` | Ref `#` & Amount (`*`) | Valid transfer reference & positive LKR amount; optional/recommended slip upload | Creates `ExternalPaymentRecord` (`contractorAcknowledged = false`) |
| `F14` | `OWN-SCR-028` Request Scope Change | Change Title `*`, Detailed Justification `*`, Est. Cost (`LKR`), Est. Days | Modal `TextField`s | Title & Description (`*`) | Non-empty Title & Description | Creates `VariationRequest` (`initiator: 'Owner'`) |
| `F15` | `OWN-SCR-031` Contractor Review | Star Rating (`1..5`), Written Review (`reviewCtrl`) | Interactive 5-Star Row + Multi-line `TextField` | Rating (`*`) | Default 5 stars or user-tapped 1–5; saved directly onto Contractor public reviews | Modal title: `Contractor Review Portal` |
| `F16` | `OWN-SCR-033` Edit Profile | Full Name `*`, Phone Number `*`, Email Address `*`, Residential / Office Address `*` | 4 `TextField`s inside Bottom Sheet | Name (`*`) & Contact | `nameCtrl.text.trim().isNotEmpty` guarded before `updateUserProfile` | Pre-filled from `appState.currentUser` |
| `F17` | `OWN-SCR-008`, `010` AI Scope & Voice Modal | Spoken/Typed Prompt Notes, Voice Locale (`EN`/`தமிழ்`/`සිංහල`), Project Type / Finish Tier Chips | `_AiScopeWriterModal` Voice Mic Toggle, Locale Chips, Prompt `TextField` | Prompt or Chip selection | Generates structured English construction scope text (`AiScopeDraft`) | Inserts generated draft into Scope `TextField` (Owner-editable) |
| `F18` | `OWN-SCR-030` AI Owner Chat Voice Sheet | Voice Language Selector (`EN`/`தமிழ்`/`සිංහල`), Simulated/Dictated Transcript Input | `showOwnerChatVoiceSheet` Bottom Sheet (`TextField` + Mic Simulation) | Non-empty transcript on Apply | Translates & formalizes owner voice query into polite English draft (`polishDraftForContractor`) | Inserts draft into `_msgController` for manual Send confirmation |

---

## 5. Navigation and Routing

**Deliverable 5:** Complete GoRouter configuration (`lib/app/router.dart`), 3-Tab `GlobalShellScaffold`, 5-Tab Workspace Navigation, and Auth/Intended-Route Guards.

### 5.1 Global Navigation Shell (`GlobalShellScaffold` + `GlobalBottomBar`) `[Implemented in design]`
- **Shell Topbar (`GlobalAppHeader`):** Rounded bottom bar (`AppColors.navy`, height `60`, bottom radius `20`) showing screen title, Notification Bell (`context.push('/notifications')`) with live unread count indicator, and Account Avatar shortcut (`context.push('/account')`).
- **3 Persistent Bottom Tabs (`ShellRoute`):**
  1. **Tab 0 (`/home`):** `Home` — Executive dashboard / Guest landing summary.
  2. **Tab 1 (`/explore`):** `Explore` — Public & owner Contractor Directory.
  3. **Tab 2 (`/my-projects`):** `My Projects` — Owner project portfolio (with `/projects` alias redirect).

### 5.2 Workspace Navigation (`ProjectWorkspaceOverviewScreen` + `ProjectContextTabBar`) `[Implemented in design]`
- Routed via `/project/:id/workspace?tab=0..4` outside the global bottom bar so full vertical real estate serves construction oversight:
  - `tab=0`: `Overview` (`ProjectWorkspaceOverviewScreen`)
  - `tab=1`: `Progress` (`ProgressTabView`)
  - `tab=2`: `Documents` (`DocumentsTabView`)
  - `tab=3`: `Finance` (`FinanceTabView`)
  - `tab=4`: `Actions` (`ActionsTabView`)

### 5.3 Guest Gate & Intended-Route Replay (`[Confirmed requirement]`)
- **Unauthenticated Entry:** `/start` → `/language` → `/welcome` → `Explore Contractors` sets `appState.isGuest = true` and opens `/explore`.
- **Protected Action Interception:** Tapping `Request Direct Quotation` (`ContractorProfileScreen`) or Notifications sign-in while `isGuest == true` stores the target deep path in `appState.intendedRoute` and navigates to `/auth`. After login/OTP, `AuthWorkspaceScreen` automatically redirects to `intendedRoute` and clears it.

### 5.4 Navigation Tree & User Flow Diagram (Mermaid)

```mermaid
flowchart TD
    START["/start (StartScreen)"] --> LANG["/language (LanguageSelectionScreen)"]
    LANG --> WEL["/welcome (WelcomeScreen)"]
    WEL -->|Explore Contractors| SHELL_EXP["Shell Tab 1: /explore"]
    WEL -->|Sign In / Register| AUTH["/auth?mode=login|register|otp|recovery"]
    AUTH -->|Success + intendedRoute?| REPLAY{intendedRoute?}
    REPLAY -->|Yes| TARGET["Deep Link Target"]
    REPLAY -->|No| SHELL_HOME["Shell Tab 0: /home"]

    subgraph GlobalShell ["Global 3-Tab Shell"]
        SHELL_HOME <--> SHELL_EXP
        SHELL_EXP <--> SHELL_PROJ["Shell Tab 2: /my-projects"]
    end

    SHELL_HOME -.-> NOTIF["/notifications"]
    SHELL_HOME -.-> ACCT["/account"]
    SHELL_EXP --> CPROF["/contractor/:id"]
    CPROF -->|Direct Request| DIRECT["/contractor/:id/direct-intake"]
    DIRECT --> TRACK["/project/:id/tenders/tracking"]

    SHELL_HOME -->|Create Project| CBASIC["/project/:id/create/basic"]
    SHELL_PROJ -->|Draft| READY["/project/:id/draft-readiness"]
    CBASIC --> CFIN["/project/:id/create/finance"] --> READY
    READY -->|Competitive Tender 2-3| COMP["/project/:id/tenders/composer"] --> TRACK
    TRACK --> QINBOX["/project/:id/tenders/quotes"]
    QINBOX --> QDET["/project/:id/tenders/quotes/:quoteId"]
    QDET -->|Accept Bid| AGR["/project/:id/agreement/select/:quoteId"]
    AGR -->|Both Parties Confirmed| WS["/project/:id/workspace?tab=0..4"]

    WS -->|tab=1 Progress| MS["/project/:id/progress/:msId"]
    WS -->|tab=2 Documents| DOC["/project/:id/documents/:docId"]
    WS -->|tab=3 Finance| CLAIM["/project/:id/finance/claim/:claimId"]
    WS -->|tab=4 Actions| DEC["/project/:id/actions/decisions"]
    DEC --> DECDET["/project/:id/actions/decisions/:decId"]
    WS -->|tab=4 Actions| VAR["/project/:id/actions/variations"]
    VAR --> VARDET["/project/:id/actions/variations/:varId"]
    WS -->|tab=4 Actions| MSG["/project/:id/actions/messages"]
    WS -->|tab=4 Actions| HO["/project/:id/actions/handover"]
```

---

## 6. Feature and Module Mapping

**Deliverable 6:** Traceable mapping between the 12 Business Feature & AI Co-Pilot Modules in `lib/`, architectural layers, and Owner App Screen IDs.

| Feature Module (`lib/features/*`) | Architecture Directory | Primary Screen IDs | Core Entities Owned (`lib/data/models.dart`) | Key Business Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| 1. Onboarding & Authentication | `features/auth/` | `OWN-SCR-001`..`004` | `UserProfile` | Splash entry, persistent trilingual selection, Guest browsing mode, Sign In/Register/OTP/Recovery, Google OAuth demo & `intendedRoute` replay. |
| 2. Owner Dashboard & Portfolio | `features/dashboard/`, `features/projects/` | `OWN-SCR-005`, `009` | `Project`, `Milestone`, `AppNotification` | Portfolio KPI rollup, Pending Owner Action prioritization, multi-status filtering (`Draft`/`Tendering`/`Active`/`Completed`), smart route dispatch. |
| 3. Contractor Discovery & Direct Request | `features/discovery/` | `OWN-SCR-006`..`008` | `Contractor`, `ContractorProject`, `ContractorReview`, `Project`, `TenderInvitation` | Search/category filtering, bookmarking, contractor portfolio & verified review inspection, saved draft inline editor & direct quotation dispatch. |
| 4. Project Creation & Readiness | `features/projects/` | `OWN-SCR-010`..`012` | `Project`, `ProjectAttachment` | Two-step scope & finance intake, cover photo & PDF/DWG attachments, budget disclosure toggle, readiness gate. |
| 5. Tender Sourcing, Quotations & Agreement | `features/tenders/`, `features/quotations/`, `features/agreement/` | `OWN-SCR-013`..`017` | `TenderInvitation`, `Quotation`, `QuotationLineItem`, `Agreement` | 2–3 contractor tender invitations, selective doc sharing, scope addenda, multi-bid comparison (incl. unpriced flags & quote docs), quote clarifications, dual-confirmed contract activation. |
| 6. Active Workspace Shell & Progress Sign-Off | `features/workspace/`, `features/progress/` | `OWN-SCR-018`..`020` | `Milestone`, `MilestoneTask` | 5-tab workspace container, dual reported-vs-accepted progress bars, photo-verified task acceptance/issue flagging, strict 100%-task-accepted milestone quality gate. |
| 7. Controlled Documents & Drawings | `features/workspace/tabs/`, `features/documents/` | `OWN-SCR-021`, `022` | `PublishedDocument` | Category document registry, interactive A4/zoom viewer modal, revision acknowledgment tracking, sheet-level clarification notes. |
| 8. Financial Control & External Payments | `features/workspace/tabs/`, `features/finance/` | `OWN-SCR-023`, `024` | `MilestoneClaim`, `ExternalPaymentRecord` | Approved contract & 3-category claim cost ledger (`Planned`/`Variation`/`Unforeseen`), claim approval/rejection, bank transfer ref + receipt slip recording awaiting contractor bank verification. |
| 9. Decisions & Scope Variations | `features/workspace/tabs/`, `features/approvals/`, `features/variations/` | `OWN-SCR-025`..`029` | `OwnerDecisionItem`, `DecisionOption`, `VariationRequest` | Curated 2–4 finish option comparison & selection, standard material spec approvals, material advance bank receipts, variation requests & atomic 1x baseline cost/time application. |
| 10. Messaging & Notifications | `features/messages/`, `features/notifications/` | `OWN-SCR-030`, `032` | `ChatMessage`, `AppNotification` | Pre-confirmation chat lock (`isConfirmed`), Owner ↔ Contractor message feed, unread notifications w/ deep-route routing. |
| 11. Handover, Account & Localization | `features/handover/`, `features/account/` | `OWN-SCR-031`, `033` | `DigitalHandover`, `ContractorReview`, `UserProfile` | Handover package certification, return for rectification, 5-star contractor review submission, profile/avatar/language editing, guest settings view & sign-out. |
| 12. Phase-1 & Phase-2 AI Co-Pilot Suite | `core/pre_award_ai_service.dart`, `core/execution_ai_service.dart`, `shared/pre_award_ai_widgets.dart`, `shared/execution_ai_widgets.dart` | `OWN-SCR-006`, `008`, `010`, `011`, `015`..`017`, `019`, `020`, `030` | `AiScopeDraft`, `AiBudgetEstimate`, `ContractorAiMatch`, `AiQuotationAnalysis`, `AiAgreementSummary`, `MilestoneVisualCheckResult` | AI contractor matching, voice-assisted EN/தமிழ்/සිංහල scope drafting, LKR/sq ft budget sanity check, quote risk & comparator cards, plain-language contract explainer, trilingual chat translation/compose assistant, and advisory visual milestone photo pre-check. |

---

## 7. User Roles and Permissions

**Deliverable 7:** Strict Role-Based Access Boundaries within the Owner Mobile App (`Guest User` vs `Authenticated Project Owner` vs `External Contractor Portal Boundaries`).

### 7.1 Role Definitions `[Confirmed requirement]`
- **Guest User (`appState.isGuest == true`):** Unauthenticated visitor browsing the public contractor directory and localized settings without owning projects or accessing private site operations.
- **Authenticated Project Owner (`appState.isGuest == false`):** Verified client/homeowner with full commercial authority over their projects, tenders, bids, agreements, milestone quality approvals, external payment slips, finish choices, variation sign-offs, and digital handover acceptance.
- **External Parties (Contractor PM / Site Supervisor — Contractor Web Portal):** Operate exclusively on `buildzync-web`; cannot directly mutate Owner approvals, cannot fake Owner bank slips, and cannot publish unapproved site tasks to Owner without PM gate clearance.

### 7.2 Role-Based Screen & Action Permission Matrix

| Capability / Screen | Guest User | Authenticated Project Owner | Contractor Web Portal Equivalent (External Cross-Party) |
| :--- | :--- | :--- | :--- |
| Splash, Language & Welcome (`OWN-SCR-001`..`003`) | View & Select | View & Select | Web Landing & Auth (`/`) |
| Contractor Directory & Public Profile (`OWN-SCR-006`, `007`) | View, Search, Filter, Bookmark | Full Access + `Request Direct Quotation` | Editable via Contractor Verification (`CON-SCR-010`) |
| Account Settings (`OWN-SCR-033`) | Language Selector + Back to Welcome ONLY | Profile Edit, Avatar Edit, Language, Support Desk, Sign Out | Web Settings (`CON-SCR-016`) |
| Home Dashboard & My Projects (`OWN-SCR-005`, `009`) | Blocked (`Sign In` Gate Card) | Full Portfolio KPIs & Project Access | Contractor Command Dashboard (`CON-SCR-009`, `011`) |
| Notifications (`OWN-SCR-032`) | Blocked (`EmptyStateView` Auth Prompt) | Full Inbox, Read Tracking & Deep Links | Web Notification Drawer & Center (`CON-SCR-015`) |
| Direct Intake, Drafts, Tenders & Bids (`OWN-SCR-008`, `010`..`016`) | Redirected via `intendedRoute` → `/auth` | Create, Edit Drafts, Invite `2–3` Contractors, Issue Addenda, Clarify, Select/Reject Bids | View Brief, Accept/Decline, Build & Submit BOQ Quote (`CON-SCR-012`) |
| Contract Agreement (`OWN-SCR-017`) | Blocked | Owner Digital Confirmation (`ownerConfirmed`) | Contractor Counter-Confirmation (`contractorConfirmed`) |
| Progress & Task Photo Sign-Off (`OWN-SCR-019`, `020`) | Blocked | View **only** `publishedToOwner == true` tasks; Accept Work / Flag Issue; Accept Milestone (`100%` task gate) | Supervisor completes w/ photos; Contractor PM publishes (`CON-SCR-018`) |
| Documents & Drawings (`OWN-SCR-021`, `022`) | Blocked | View published revisions, Acknowledge Revisions, Post Markup Notes | Engineer/PM uploads & publishes (`CON-SCR-022`) |
| Finance & External Bank Slips (`OWN-SCR-023`, `024`) | Blocked | View 3-Category Cost Ledger, Approve/Reject Claims, Record Bank Slip (`paymentSent`) | Contractor PM creates Claims & Verifies Bank Credit (`CON-SCR-021`) |
| Material Decisions & Variations (`OWN-SCR-026`..`029`) | Blocked | Pick Curated Finishes, Approve Specs, Request/Approve/Reject Variations | Contractor curates 2–4 options & assesses variations (`CON-SCR-020`, `023`) |
| Digital Handover & Reviews (`OWN-SCR-031`) | Blocked | Acknowledge Handover Package (triggers `Completed`), Return for Rectification, Submit Star Review | Contractor PM publishes Closeout Package (`CON-SCR-024`) |

---

## 8. Workflow and Status Details

**Deliverable 8:** Complete lifecycle state diagrams (`stateDiagram-v2`), business invariants (`lib/state/app_state.dart`), and ordered step-by-step Owner App workflows (`WF-01` through `WF-14`).

### 8.1 Core Commercial, Task, Claim & Closeout State Transitions (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> Draft: Owner saves Create Project / Intake
    Draft --> Tendering: sendTenderInvitations (2-3) or Direct Request
    Tendering --> AgreementPending: Owner selects Bid / Direct Quote
    AgreementPending --> Active: ownerConfirmed && contractorConfirmed
    Active --> Completed: acknowledgeHandover (Handover Certified)

    state Tender_Invitation_Lifecycle {
        Invited --> Accepted: Contractor Accepts Request
        Invited --> Declined: Contractor Declines
        Invited --> Cancelled: Owner Cancels
        Accepted --> QuoteSubmitted: Contractor Submits BOQ + Attachments
        Accepted --> Cancelled: Owner Cancels
    }

    state Milestone_Task_SignOff {
        InProgress --> PublishedToOwner: Contractor PM Approves Site Task + Photos
        PublishedToOwner --> OwnerAccepted: Owner taps Accept Work
        PublishedToOwner --> IssueFlagged: Owner flags issue + note
        IssueFlagged --> PublishedToOwner: Contractor rectifies & re-publishes
        OwnerAccepted --> MilestoneAccepted: 100% tasks accepted -> acceptMilestoneQuality()
    }

    state Milestone_Claim_Reconciliation {
        Submitted --> Approved: Owner approves claim
        Submitted --> Rejected: Owner rejects w/ reason
        Approved --> PaymentSent: Owner uploads bank slip (external)
        PaymentSent --> PaidAcknowledged: Contractor verifies bank credit
    }
```

### 8.2 Detailed Specification of All 14 Owner User Journeys `[Confirmed requirement]`

| Workflow ID | Journey Title | Entry Screen | Step-by-Step Screen Path & Actions | State Transition & Core Invariants Enforced in `AppState` |
| :--- | :--- | :--- | :--- | :--- |
| `WF-01` | Onboarding, Language & Authentication | `OWN-SCR-001` | Splash (`/start`) → Language (`en`/`ta`/`si` persisted to `SharedPreferences`) → Welcome (`/welcome`) → `Explore Contractors` (Guest) OR `Sign In` / `Register` / `OTP` / `Google` (`/auth`) | Sets `isGuest` or calls `loginOwner()`, then replays `intendedRoute` if set or opens `/home`. |
| `WF-02` | Public Directory & Guest-Gated Direct Quote | `OWN-SCR-006` | Search & filter directory → Open Contractor Profile (`OWN-SCR-007`) → Tap `Request Direct Quotation` → Auth if Guest → Direct Intake (`OWN-SCR-008`) | Sets `intendedRoute = '/contractor/:id/direct-intake'` if Guest; replays seamlessly after login. |
| `WF-03` | Saved Draft Resume & Direct Request Dispatch | `OWN-SCR-008` | Select saved Draft project → Optionally expand `Review / Edit Draft Scope` & tap `Save Draft Changes` → Review budget disclosure & docs → Tap `Request Quotation` | Dispatches single direct `TenderInvitation` (`isDirect = true`); lands immediately on `TenderTrackingScreen` (`OWN-SCR-014`). |
| `WF-04` | Guided Project Creation & Readiness Gate | `OWN-SCR-010` | Step 1 (`CreateProjectBasicScreen`): Scope, District, Cover Photo, Supporting Docs → Step 2 (`CreateProjectFinanceScreen`): Budget `LKR`, Disclosure Switch, Duration → `ProjectDraftReadinessScreen` | Persists `Project` in `ProjectStatus.draft`; validates non-empty required scope & budget before sourcing. |
| `WF-05` | Multi-Contractor Tender (2–3 Bids) & Selective Docs | `OWN-SCR-013` | Select `2..3` verified contractors → Check `sharedDocumentNames` checkboxes → `Send Tender Invitations` → Monitor `TenderTrackingScreen` (`OWN-SCR-014`) | Enforces `canInviteContractor` (`min 2, max 3` contractors per tender); supports `issueTenderAddendum` (`vN+1`). |
| `WF-06` | Quotation Comparison, Attachments & Clarifications | `OWN-SCR-015` | Toggle `Compare N Bids` view → Flag unpriced BOQ items → Open `QuotationDetailScreen` (`OWN-SCR-016`) → View contractor-uploaded `Quotation.attachments` via `ModernDocumentViewerModal` → Post clarifications → Accept or Reject | Supports versioned clarification dialogue; Reject opens `AlertDialog` routing Direct back to Draft (`/my-projects`) or rejecting Tender bid. |
| `WF-07` | 4-Step Digital Agreement & Dual Activation | `OWN-SCR-017` | Step 1 Scope → Step 2 Agreement PDF Preview/Download → Step 3 Clauses → Step 4 Mutual Confirmation (`Confirm Agreement as Owner`) → Wait Contractor Counter-Sign → `Open Active Project Workspace` | `_checkProjectActivation`: Project only becomes `ProjectStatus.active` (`isActivated = true`) when BOTH `ownerConfirmed && contractorConfirmed == true`. |
| `WF-08` | Task Photo Inspection & Strict Milestone Sign-Off Gate | `OWN-SCR-019` | Open Milestone (`OWN-SCR-020`) → Inspect ONLY tasks where `publishedToOwner == true` → Zoom verification photos (`ModernPhotoViewerModal`) → `Accept Work` OR `Flag Issue` Bottom Sheet → Post task chat → Tap `Accept Milestone Quality` | `acceptMilestoneQuality` strictly checks `areAllMilestoneTasksAccepted(msId) == true` (all tasks `completed && publishedToOwner && ownerAccepted`). |
| `WF-09` | Controlled Engineering Documents & Revisions | `OWN-SCR-021` | Filter docs (`Drawings`, `Lab Reports`, etc.) → Open `DocumentDetailScreen` (`OWN-SCR-022`) → Preview/Download (`ModernDocumentViewerModal`) → Tap `Acknowledge Revision` → Post markup comments | Updates `isAcknowledged = true` & `acknowledgedAt`, recording audit confirmation of latest drawing revision. |
| `WF-10` | Milestone Claim Approval & External Bank Payment | `OWN-SCR-023` | Inspect `Planned`/`Variation`/`Unforeseen` claim breakdown → Open `MilestoneClaimDetailScreen` (`OWN-SCR-024`) → `Approve Claim` (or Reject w/ reason) → Submit bank transfer ref + bank slip photo → Wait Contractor Bank Verification | Creates `ExternalPaymentRecord` (`contractorAcknowledged = false`); claim reaches `ClaimStatus.paidAcknowledged` ONLY after contractor verifies bank credit. |
| `WF-11` | Curated Finish Selection & Material Advance | `OWN-SCR-026` | Open pending finish/material card (`OWN-SCR-027`) → Compare 2–4 curated `DecisionOption`s (or Standard Spec) → Zoom option photo → Confirm Selection (or Reject w/ reason) → If advance required, upload bank slip | Records choice (`decideFinishOption`) and optional `recordMaterialAdvancePaymentSent` awaiting contractor verification. |
| `WF-12` | Scope Variation Request & Atomic Baseline Adjustment | `OWN-SCR-028` | Tap `+ Request Scope Change` (or inspect Contractor-assessed variation on `OWN-SCR-029`) → Post clarification → `Approve Variation` / `Reject Variation` / `Withdraw` | `decideVariation` checks `!variation.appliedToContract` before mutating `approvedContractLkr` & target duration, preventing double-counting. |
| `WF-13` | Confirmation-Gated Project Chat & Notifications | `OWN-SCR-030` | Open `ProjectMessagesScreen` (or tap unread card in `/notifications`) → Send Owner message when `project.isConfirmed == true` | `sendMessage` and `addTaskClarificationMessage` reject sends if `!project.isConfirmed`; `/notifications` deep-links directly to `targetRoute`. |
| `WF-14` | Digital Handover Certification & Contractor Review | `OWN-SCR-031` | Inspect Handover version, checklist, warranties, and as-builts → `Acknowledge Handover Package` (or `Return for Rectification` w/ reason) → Rate 1–5 stars & write review in `Contractor Review Portal` sheet | Certifying promotes project to `ProjectStatus.completed`; Review appends verified `ContractorReview` to Contractor profile. |

---

## 9. UI Data Requirements

**Deliverable 9:** Screen-level data models, computed selectors, and domain entities (`lib/data/models.dart`) consumed by each Owner App screen group.

| Screen Group (`OWN-SCR-*`) | Primary Domain Models (`models.dart`) | Key Computed Selectors / Fields Read | Write / Mutation Methods (`app_state.dart`) |
| :--- | :--- | :--- | :--- |
| `001`–`004` Onboarding & Auth | `UserProfile` | `isGuest`, `locale`, `intendedRoute`, `currentUser` (`name`, `email`, `phone`, `address`, `profilePhoto`) | `setLocale`, `setGuestSession`, `loginOwner`, `clearIntendedRoute` |
| `005`, `009` Home & Projects | `Project`, `Milestone`, `MilestoneClaim`, `OwnerDecisionItem`, `AppNotification` | Portfolio count filters, `pendingActionsCount`, `approvedContractLkr`, `ownerBudgetLkr`, reported vs accepted `%` | `saveProject` |
| `006`, `007` Discovery & Profile | `Contractor`, `ContractorProject`, `ContractorReview` | `savedContractorIds`, search/category filter predicates, `rating`, `completedProjects`, `cidaGrade` | `toggleSaveContractor` |
| `008`, `010`–`014` Intake & Tenders | `Project`, `ProjectAttachment`, `TenderInvitation` | Eligible draft projects (`status == draft`), `targetBudgetDisclosed`, `sharedDocumentNames`, `addendumVersion`, `invitation.status` | `saveProject`, `sendTenderInvitations`, `cancelTenderInvitation`, `issueTenderAddendum`, `cancelDirectContractorRequest` |
| `015`–`017` Quotations & Agreement | `Quotation`, `QuotationLineItem`, `ProjectAttachment`, `Agreement` | `quotations` for project, `lineItems.any((l) => l.amountLkr == null)`, `attachments[]`, `clarificationThread`, `ownerConfirmed`, `contractorConfirmed` | `addQuotationClarification`, `rejectQuotation`, `confirmOwnerAgreement`, `_checkProjectActivation` |
| `018`–`020` Workspace & Progress | `Project`, `Milestone`, `MilestoneTask` | `tasksForMilestone(msId)` filtered by `publishedToOwner == true`, `areAllMilestoneTasksAccepted(msId)`, `verificationPhotos`, `ownerIssueStatus`, `clarificationThread` | `acceptMilestoneTask`, `flagMilestoneTaskIssue`, `addTaskClarificationMessage`, `acceptMilestoneQuality`, `rejectMilestoneQuality` |
| `021`, `022` Documents | `PublishedDocument` | Category filters, `version`, `isAcknowledged`, `acknowledgedAt`, `comments[]` | `acknowledgeDocumentRevision`, `addDocumentComment` |
| `023`, `024` Finance & Claims | `MilestoneClaim`, `ExternalPaymentRecord` | `plannedAmount`, `variationAmount`, `unforeseenAmount`, `extraAmount`, `claim.status`, `payment.contractorAcknowledged` | `approveMilestoneClaim`, `rejectMilestoneClaim`, `recordExternalPaymentSent` |
| `025`–`029` Decisions & Variations | `OwnerDecisionItem`, `DecisionOption`, `VariationRequest` | Pending decision/variation counters, `isFinishChoice`, `requiresAdvancePayment`, `costImpactLkr`, `daysImpact`, `appliedToContract` | `decideFinishOption`, `rejectDecisionOptions`, `decideStandardMaterial`, `recordMaterialAdvancePaymentSent`, `submitVariationRequest`, `requestVariationClarification`, `withdrawVariationRequest`, `decideVariation` |
| `030`–`033` Chat, Handover, Notifs & Settings | `ChatMessage`, `DigitalHandover`, `AppNotification`, `UserProfile` | `project.isConfirmed`, `handover.status`, `returnReason`, `warrantyDocuments`, `asBuiltDocuments`, `unreadNotifications` | `sendMessage`, `acknowledgeHandover`, `returnHandoverForCompletion`, `submitHandoverReview`, `markNotificationAsRead`, `updateUserProfile`, `signOut` |

---

## 10. UI State Management Details

**Deliverable 10:** Production Clean Architecture + MVVM mapping and all 12 UI State Categories across `Project_owner_prototype`.

### 10.1 Architectural State Pattern (`Provider` + `ChangeNotifier` → Clean Architecture MVVM) `[Implemented in design / Proposed Production]`
- **Prototype Implementation:** Single reactive `AppState extends ChangeNotifier` (`lib/state/app_state.dart`) seeded via `SeedData` (`lib/data/seed_data.dart`), persisting locale via `SharedPreferences`, watched by screens (`context.watch<AppState>()`), mutated via explicit command methods calling `notifyListeners()`.
- **Production Handover Pattern:** Split `AppState` per feature into `FeatureViewModel` (Provider/Riverpod/Bloc) backed by domain `UseCases` and `Repository` interfaces, preserving every state guard (`canInviteContractor`, `areAllMilestoneTasksAccepted`, `isConfirmed` chat lock, `appliedToContract` guard) on both client ViewModels and server APIs.

### 10.2 Complete 12-Category UI State & Interaction Matrix `[Implemented in design]`

| State Category | Where Used (`OWN-SCR-*`) | Exact Prototype Implementation & Visual Feedback |
| :--- | :--- | :--- |
| 1. **Initial / Splash State** | `OWN-SCR-001` | Loads `SharedPreferences` (`loadPersistedSettings()`) & initializes `SeedData`. |
| 2. **Guest / Unauthenticated State** | `OWN-SCR-003`, `005`, `009`, `032`, `033` | `appState.isGuest == true` hides private projects, hides notifications (`EmptyStateView` prompt), strips profile edit/sign-out/support from Settings (`OWN-SCR-033`), and saves `intendedRoute` on protected CTA taps. |
| 3. **Loading / Simulated Processing** | `ModernDocumentViewerModal` Download | Animated download progress feedback toast/indicator (`SafeAssetImage` placeholder on asset decode). Production network spinners are `[Proposed]`. |
| 4. **Empty State** | `OWN-SCR-009`, `015`, `021`, `026`, `028`, `032` | Shared `EmptyStateView` widget displays icon, bold title, muted guidance copy, and primary recovery CTA (e.g., `+ Create Project`, `Sign In / Register`). |
| 5. **Filtered / Search View State** | `OWN-SCR-006`, `009`, `015`, `021`, `026`, `028` | Reactive local widget `State` (`_searchQuery`, `_selectedCategory`, `_selectedStatus`, `_isComparing`) immediately narrows visible lists without mutating `AppState`. |
| 6. **Draft / Pre-Confirmation Lock State** | `OWN-SCR-008`, `010`–`012`, `017`, `030` | Pre-activation chat (`!project.isConfirmed`) disables message composer with lock banner; Agreement Step 4 locks Owner signature while waiting Contractor counter-sign. |
| 7. **Validation / Constraint Lock State** | `OWN-SCR-013`, `020`, `029`, Dialogs | Tender Dispatch blocked if `< 2` or `> 3` contractors; `Accept Milestone Quality` locked until `100%` of milestone tasks accepted; variation `appliedToContract` flag blocks duplicate contract adjustment. |
| 8. **Pending Cross-Party Await State** | `OWN-SCR-014`, `017`, `024`, `027` | Amber status containers (`Pending Contractor Response`, `Accepted · Preparing Quotation`, `Awaiting Contractor Counter-Signature`, `Awaiting Contractor Bank Verification`). |
| 9. **Exception / Discrepancy / Issue Flag State** | `OWN-SCR-015`, `016`, `020`, `031` | Unpriced BOQ red warning banner/pills (`amountLkr == null`), Task Issue Flagged amber/red card + `ownerIssueNote`, Handover Returned amber box w/ `returnReason`. |
| 10. **Completed / Certified State** | `OWN-SCR-018`, `020`, `024`, `031` | Green `StatusPill.success` pills (`Accepted`, `Reconciled`, `Handover Certified`, `Completed`), triggering post-handover `Contractor Review Portal` bottom sheet. |
| 11. **Localized UI State** | All Shell & Critical Labels | Reactive `AppLocalization(appState.locale)` renders `en` (English), `ta` (தமிழ்), or `si` (සිංහල) immediately upon locale switch. |
| 12. **Demo / Clock Simulation State (`[Proposed Prototype Tool]`)** | Cross-app helpers (`AppState`) | `advanceClockByDays`, `recordContractorInviteAccepted`, `recordContractorQuotationSubmitted`, `recordContractorAgreementConfirmation`, `recordContractorPaymentAcknowledgment`, `resetWorkspaceState`. Strip or gate behind QA/debug flags in production. |

---

## 11. Component Reusability

**Deliverable 11:** Complete Reusable UI Component Inventory (`lib/shared/widgets.dart`, `lib/shared/pre_award_ai_widgets.dart`, `lib/shared/execution_ai_widgets.dart`, & `lib/app/app_shell.dart`) eliminating layout duplication across the 33 screens.

| Component Name | Source File | Purpose & Key Parameters | Reused Across |
| :--- | :--- | :--- | :--- |
| `GlobalAppHeader` | `lib/shared/widgets.dart` | Navy bottom-rounded (`20px`) AppBar (`60h`) with title, Notification Bell badge, and Account Avatar button. | Shell Tabs (`OWN-SCR-005`, `006`, `009`) |
| `ProjectContextHeader` | `lib/shared/widgets.dart` | Project-scoped AppBar displaying project title, active/completed `StatusPill`, back button, and Notifications bell. | `OWN-SCR-018`, `019`, `021`, `023`, `025` |
| `GlobalBottomBar` | `lib/shared/widgets.dart` | 3-destination persistent navigation dock (`Home`, `Explore`, `My Projects`). | `GlobalShellScaffold` |
| `ProjectContextTabBar` | `lib/shared/widgets.dart` | 5-tab workspace navigation bar (`Overview`, `Progress`, `Documents`, `Finance`, `Actions`) with active orange indicator. | `ProjectWorkspaceOverviewScreen` |
| `StatusPill` | `lib/shared/widgets.dart` | Standardized semantic capsule (`success`, `warning`, `error`, `info`, `neutral`, `primary`) with optional leading icon. | All list & detail screens (`OWN-SCR-005`..`032`) |
| `AppBackground` | `lib/shared/widgets.dart` | Subtle blueprint architectural watermark canvas (`assets/images/blueprint_bg.jpg` with configurable `blueprintOpacity`). | All 33 screens |
| `PressableCard` | `lib/shared/widgets.dart` | Spring-scaled touch card (`16px` radius, `1px #E2E8F0` border, subtle shadow) providing tactile press feedback. | Dashboard, Directory, Milestones, Claims, Actions |
| `AnimatedProgressBar` | `lib/shared/widgets.dart` | Smoothly animated percentage fill bar supporting custom colors (`success`, `primary`, `navy`). | Workspace Overview, Progress Tab, Milestones |
| `BuildZyncButton` | `lib/shared/widgets.dart` | Primary (`#FF7A00`) or Outlined (`navy`/`border`) full-width CTA (`>= 42h`, `11px` radius) with optional icon & disabled state. | All forms, dialogs, bottom sheets, CTAs |
| `MetricStatCard` | `lib/shared/widgets.dart` | Compact KPI stat tile (`label`, `value`, `icon`, optional delta/color accent). | Home Dashboard, Workspace Overview, Finance |
| `SectionHeader` | `lib/shared/widgets.dart` | Consistent bold section heading (`AppColors.navy`) with optional trailing badge or action button. | Dashboard, Workspace Tabs, Details |
| `EmptyStateView` | `lib/shared/widgets.dart` | Centered empty/auth-gate state (`icon`, `title`, `description`, `actionLabel`, `onAction`). | My Projects, Notifications, Empty lists |
| `GoogleLogoPainter` & `GoogleSignInButton` | `lib/shared/widgets.dart` | Custom 4-color Google G `CustomPainter` + Outlined `Continue with Google` CTA. | `OWN-SCR-004` (`AuthWorkspaceScreen`) |
| `SafeAssetImage` | `lib/shared/widgets.dart` | Resilient image loader handling asset paths + graceful fallback icon container on error/missing asset. | Contractor Cards, Portfolio, Project Covers, Avatars |
| `ModernDocumentViewerModal` | `lib/shared/widgets.dart` | Full-screen interactive document previewer (`InteractiveViewer` `0.8x`–`3.5x` zoom, 4-page switcher, document type badge, issuer metadata, simulated download). | `OWN-SCR-008`, `010`, `014`, `016`, `017`, `022`, `024`, `031` |
| `ModernPhotoViewerModal` | `lib/shared/widgets.dart` | Full-screen pinch-to-zoom lightbox (`InteractiveViewer` `0.9x`–`4.0x`) for site task photos, portfolio images, and finish options. | `OWN-SCR-007`, `020`, `027` |
| `BuildZyncAttachmentPickerSheet` | `lib/shared/widgets.dart` | Bottom sheet returning `BuildZyncPickedAttachment` from Camera, Gallery, Document Picker, or Prototype Preset samples. | `OWN-SCR-008`, `010`, `024`, `027`, `033` |
| `AiCoPilotBadge` & `AiScopeWriterButton` | `lib/shared/pre_award_ai_widgets.dart` | Consistent violet/indigo AI Co-Pilot badge + gradient outline CTA opening `_AiScopeWriterModal` (`EN`/`தமிழ்`/`සිංහල` voice intake & scope builder). | `OWN-SCR-008`, `010` |
| `AiBudgetSanityCard` | `lib/shared/pre_award_ai_widgets.dart` | Live LKR/sq ft regional cost sanity benchmark & completeness warning card (`AiBudgetEstimate`). | `OWN-SCR-008`, `011` |
| `AiMatchmakerBanner` & `AiMatchReasonStrip` | `lib/shared/pre_award_ai_widgets.dart` | Expandable AI contractor matchmaker header & per-contractor rationale chip strip (`ContractorAiMatch`). | `OWN-SCR-006` |
| `AiQuotationComparatorCard`, `AiQuotationRiskCard` & `AiClarificationSuggestionsBar` | `lib/shared/pre_award_ai_widgets.dart` | Multi-bid AI spread comparator (`015`), itemized unpriced/validity risk alert card (`016`), and one-tap question prompt chips (`016`). | `OWN-SCR-015`, `016` |
| `AiAgreementExplainerCard` | `lib/shared/pre_award_ai_widgets.dart` | Collapsible plain-language contract clause breakdown & owner risk explainer (`AiAgreementSummary`). | `OWN-SCR-017` |
| `AiChatLanguageFilterBar`, `AiChatComposeTools` & `showOwnerChatVoiceSheet` | `lib/shared/execution_ai_widgets.dart` | `Original`/`EN`/`தமிழ்`/`සිංහල` read filter pills, `Voice Note` bottom sheet, and `Translate & Formalize EN` compose assistant (`ExecutionAiService`). | `OWN-SCR-030` |
| `AiVisualMilestoneCard` | `lib/shared/execution_ai_widgets.dart` | Stage Context Alignment badge, photo readiness score (`%`), 4 visual check points, and advisory non-certification disclaimer. | `OWN-SCR-020` |

---

## 12. Document and File Management

**Deliverable 12:** End-to-end File Upload, Preview, Sharing & Storage Rules across all Owner App touchpoints.

| File Category | Originating Screen(s) | Supported Types (`Prototype / Target`) | Upload / Access Flow | Preview & Security Rule (`[Confirmed requirement]`) |
| :--- | :--- | :--- | :--- | :--- |
| **Owner Profile Avatar** | `OWN-SCR-033` (`AccountSettingsScreen`) | Image (`JPG`/`PNG` or Initial Letter reset) | `_showEditPhotoSheet` bottom sheet updates `UserProfile.profilePhoto` | Fallback renders uppercase user initial if image unavailable. |
| **Project Cover Photo** | `OWN-SCR-008`, `OWN-SCR-010` | Image (`JPG`/`PNG`) | `BuildZyncAttachmentPickerSheet` sets `Project.coverImagePath` | Rendered via `SafeAssetImage`; optional during draft creation. |
| **Owner Tender Supporting Docs** | `OWN-SCR-008`, `010`, `013`, `014` | `PDF`, `DWG`, `DXF`, `JPG`/`PNG` (Architectural plans, Survey maps, BOQ) | Uploaded to `Project.attachments[]`; selectively ticked on `OWN-SCR-013` (`sharedDocumentNames`) | **Selective Disclosure:** Contractors only receive files explicitly checked per tender batch (`TenderInvitation.sharedDocumentNames`). |
| **Contractor Quotation Documents** | `OWN-SCR-015`, `OWN-SCR-016` | `PDF`, `XLSX`/BOQ, Site Survey / Schedule docs (`Quotation.attachments[]`) | Submitted by Contractor PM alongside BOQ line items (`recordContractorQuotationSubmitted`) | Displayed cleanly in `QuotationInboxScreen` (`N Docs` chip) and inspectable per file in `QuotationDetailScreen` via `ModernDocumentViewerModal`. |
| **Standard Building Agreement PDF** | `OWN-SCR-017` (`AgreementReviewScreen`) | `PDF` (`{Project-Slug}-Building-Agreement-v1.pdf`) | Auto-assembled from selected Contractor + Agreed Sum in Step 2 | Previewed (`Preview Agreement`) & downloaded (`Download PDF`) via `ModernDocumentViewerModal`. |
| **Site Task Verification Photos** | `OWN-SCR-020` (`MilestoneDetailScreen`) | Images (`JPG`/`PNG`) | Uploaded by Site Supervisor → PM approved (`publishedToOwner == true`) | **Publication Gate:** Photos only appear on Owner Mobile App after Contractor PM approval; tappable in `ModernPhotoViewerModal` (`0.9x`–`4.0x`). |
| **Controlled Engineering & QA Sheets** | `OWN-SCR-021`, `022` (`DocumentDetailScreen`) | Drawings, Lab QA Reports, Approvals (`PublishedDocument`) | Contractor publishes revision (`v1.0`, `v2.0`) | Owner inspects via `ModernDocumentViewerModal`, clicks `Acknowledge Revision` (`isAcknowledged = true`), and posts sheet comments. |
| **External Bank Transfer Receipts** | `OWN-SCR-024`, `027` (`Claim` / `Advance`) | Receipt Image / `PDF` bank slip | Owner attaches bank slip when calling `recordExternalPaymentSent` / `recordMaterialAdvancePaymentSent` | Held as proof of external transfer until Contractor PM verifies bank credit and issues official receipt (`REC-...`). |
| **Digital Handover Warranties & As-Builts** | `OWN-SCR-031` (`DigitalHandoverScreen`) | `PDF` (`warrantyDocuments[]`, `asBuiltDocuments[]`) | Bundled into `DigitalHandover` package by Contractor PM | Owner opens individual warranty/as-built files in `ModernDocumentViewerModal` prior to Handover certification. |

---

## 13. Cross-Application Integration

**Deliverable 13:** Synchronized touchpoints between **BuildZync Owner Mobile App (`Project_owner_prototype`)** and **BuildZync Contractor Web Portal (`buildzync-web`)**.

| Sync ID | Owner Mobile App Action / Screen | Contractor Web Portal Counterpart | Shared Commercial / Execution Payload | Synchronization Rule / Guard |
| :--- | :--- | :--- | :--- | :--- |
| `XAPP-01` | Browse Directory & Contractor Profile (`OWN-SCR-006`, `007`) | Company Profile & Verification (`CON-SCR-010`) | `Contractor` (`tradingName`, `coverPhoto`, `cidaGrade`, `portfolio`, `reviews`) | Only verified CIDA contractors appear; Owner reviews from `OWN-SCR-031` sync back to Contractor Profile. |
| `XAPP-02` | Dispatch Tender (`OWN-SCR-013`) or Direct Request (`OWN-SCR-008`) | Tenders & Direct Requests (`CON-SCR-012`) | `TenderInvitation` (`origin`, `targetBudgetDisclosed`, `sharedDocumentNames`, `addendumVersion`) | Respects undisclosed blind budget flag (`targetBudgetDisclosed == false`); Scope Addenda require Contractor acknowledgment. |
| `XAPP-03` | Inspect Quote & Attachments (`OWN-SCR-015`, `016`) + Clarify | BOQ Quotation Composer (`CON-SCR-012`) | `Quotation` (`version`, `lineItems[]` w/ `amountLkr?`, `attachments[]`, `clarificationThread[]`) | Contractor quotation PDFs/docs upload sync straight into Owner `QuotationDetailScreen`; clarifications tag `[Quote vN]`. |
| `XAPP-04` | Dual Agreement Confirmation (`OWN-SCR-017`) | Step 3 Agreement Review (`CON-SCR-012`) | `Agreement` (`ownerConfirmed`, `contractorConfirmed`, `agreedTotalLkr`) | Active Workspace unlocks ONLY after BOTH parties digitally confirm (`isActivated = true`). |
| `XAPP-05` | Task Photo Review & Milestone Sign-Off (`OWN-SCR-020`) | WBS, Field Tasks & Issue Alert (`CON-SCR-018`) | `MilestoneTask` (`publishedToOwner`, `verificationPhotos`, `ownerAccepted`, `ownerIssueNote`, `ownerIssueStatus`, `clarificationThread`) | Owner never sees unpublished supervisor drafts (`publishedToOwner == false`); Owner `Flag Issue` triggers rectification sub-task workflow on Web. |
| `XAPP-06` | Document Revision Acknowledgment & Notes (`OWN-SCR-022`) | Drawings & Controlled Docs (`CON-SCR-022`) | `PublishedDocument` (`version`, `isAcknowledged`, `comments[]`) | Owner sees only `Published` documents (never `Draft` or `Withdrawn` internal revisions). |
| `XAPP-07` | Approve Claim & Upload Bank Slip (`OWN-SCR-024`) | Finance, Claims & Bank Verification (`CON-SCR-021`) | `MilestoneClaim`, `ExternalPaymentRecord` (`bankReference`, `receipt`, `contractorAcknowledged`, `receiptNumber`) | No in-app payment gateway: external bank transfer is reconciled when Contractor PM verifies bank credit on Web. |
| `XAPP-08` | Pick Curated Finishes & Pay Material Advance (`OWN-SCR-027`) | Materials & Procurement Stage 1–2 (`CON-SCR-020`) | `OwnerDecisionItem`, `DecisionOption[]`, `advancePaymentStatus` | Contractor curates 2–4 options on Web → Owner selects option on Mobile → Contractor issues Vendor PO (`CON-SCR-020`). |
| `XAPP-09` | Request / Approve / Reject Variations (`OWN-SCR-028`, `029`) | Scope Variations (`CON-SCR-023`) | `VariationRequest` (`initiator`, `costImpactLkr`, `daysImpact`, `status`, `appliedToContract`) | Approved variation updates `approvedContractLkr` & timeline once across both apps. |
| `XAPP-10` | Project Messages & Digital Handover (`OWN-SCR-030`, `031`) | Owner Chat (`CON-SCR-017`) & Digital Handover (`CON-SCR-024`) | `ChatMessage[]`, `DigitalHandover` (`version`, `status`, `returnReason`, `acknowledgedAt`) | Site Supervisors/Engineers cannot see Owner–Contractor chat; Handover return flows back to Web for rectification. |

| **`XAPP-11` (OPEN; not present as an implemented Owner screen)** | Contractor-originated private Owner-link invitation — **no final Owner-side route mapped** | `CON-SCR-011` private project Owner link (prototype has a simulator) | Proposed `PrivateOwnerLinkInvitation` contract: `invitationId`, `projectId`, `recipientIdentity`, `status`, `acceptedBy`, `acceptedAt` (field names illustrative, **not** confirmed schema) | Do not expose the project or unlock shared execution merely because the Contractor clicked Send; explicit authorised Owner acceptance and any required agreement confirmation must be server-verified. |

---

## 14. Responsive UI Behaviour

**Deliverable 14:** Flutter Mobile Layout Constraints, Keyboard Safety & Viewport Adaptation Rules (`[Implemented in design]`).

| Breakpoint / Viewport Context | Affected Components | Responsive Layout Behaviour Implemented |
| :--- | :--- | :--- |
| **Compact Mobile (`360dp`–`412dp`)** | All 33 Screens, `GlobalBottomBar`, `ProjectContextTabBar` | Single-column `SingleChildScrollView` / `ListView` (`ClampingScrollPhysics`), `16dp` horizontal padding, stacked cards, horizontal scrollable filter chip strips (`SingleChildScrollView(scrollDirection: Axis.horizontal)`), flexible text wrapping w/ `TextOverflow.ellipsis` on headers (`maxLines: 1`). |
| **Horizontal Comparison / Tables** | `OWN-SCR-015` (`QuotationInboxScreen` Compare Mode) | Switches cleanly into horizontally scrollable multi-column bid matrix preventing text clipping or horizontal overflow on narrow phones. |
| **Keyboard-Open State (`viewInsets.bottom`)** | `OWN-SCR-004`, `008`, `010`, `011`, `016`, `024`, `030`, Bottom Sheets (`OWN-SCR-020`, `031`, `033`) | Modal bottom sheets wrap content in `Padding(bottom: MediaQuery.of(ctx).viewInsets.bottom + 20, child: SingleChildScrollView(...))` (`isScrollControlled: true`) so fields stay clear of soft keyboards. |
| **Interactive Media Zoom** | `ModernDocumentViewerModal`, `ModernPhotoViewerModal` | Pinch-to-zoom & pan via `InteractiveViewer` (`minScale: 0.8`–`0.9`, `maxScale: `3.5`–`4.0`) + SafeArea bounds. |
| **Tablet / Landscape (`> 600dp` width)** | All Screens (`[Proposed Enhancement]`) | Prototype uses responsive `Expanded`/`Flexible` rows and `SafeArea`; production engineering should cap content max-width (`560dp`–`720dp` centered) on tablets/foldables to preserve optimal reading line length. |

---

## 15. Design System Details

**Deliverable 15:** Exact Design Tokens, Typography, Formatting, Component Geometry, and Trilingual Configuration extracted directly from `lib/core/theme.dart`, `lib/core/formatting.dart`, and `lib/core/localization.dart`.

### 15.1 Brand & Semantic Colour Tokens (`AppColors` in `lib/core/theme.dart`) `[Implemented in design]`

| Token Name | Hex Value | Visual Role |
| :--- | :--- | :--- |
| `primary` / `primaryDark` / `primaryLight` | `#FF7A00` / `#E06900` / `#FFEEDB` | Signature BuildZync safety-orange primary CTAs, active tabs, selected borders, unread dot |
| `navy` / `navyDark` / `navyLight` | `#1F2937` / `#111827` / `#374151` | Top headers (`GlobalAppHeader`, AppBar), strong headings, dark action buttons |
| `blue` / `blueLight` | `#00A8FF` / `#E5F6FF` | Informational accents, attachment doc chips, secondary help/spec highlights |
| `neutral` / `neutralLight` | `#867369` / `#F1EFEA` | Warm stone muted chips and neutral surface highlights |
| `background` / `surface` / `cardBorder` | `#F8FAFC` / `#FFFFFF` / `#E2E8F0` | Slate canvas background (`AppBackground`), elevated white cards, crisp `1px`–`1.2px` dividers |
| `textPrimary` / `textSecondary` / `textMuted` | `#1F2937` / `#475569` / `#64748B` | Slate typographic hierarchy (`WCAG AA` contrast on `#FFFFFF` / `#F8FAFC`) |
| `success` / `successLight` | `#10B981` / `#DCFCE7` (badge text `#166534`) | Accepted work, verified payments, reconciled receipts, certified handovers |
| `warning` / `warningLight` | `#F59E0B` / `#FFFBEB` (border `#FDE68A`) | Pending contractor response, awaiting counter-signature/verification, returned rectification |
| `error` (`danger`) / `errorLight` | `#EF4444` / `#FEE2E2` | Rejection actions, unpriced BOQ warnings, critical validation blocks |
| `info` | `#3B82F6` | Status banners and informational tooltips |

### 15.2 Typography, Component Geometry & Regional Formatting `[Implemented in design]`
- **Font Family:** `'Inter'` (Material 3 `useMaterial3: true`), tight display tracking (`-0.2` to `-0.3` on headings), bold weights (`FontWeight.w700`–`w800`) for card headers & KPIs.
- **Component Geometry (`AppTheme`):**
  - `AppBar`: height `60`, rounded bottom corners (`BorderRadius.vertical(bottom: Radius.circular(20))`), background `AppColors.navy`.
  - Cards: `16dp`–`18dp` border radius, `1px`–`1.2px` `AppColors.cardBorder`, subtle shadow (`Color(0x06000000)`, blur `8`–`10`, offset `0,3`).
  - Buttons (`BuildZyncButton` / `ElevatedButton`): min height `42dp`, border radius `11dp`.
  - Inputs (`InputDecoration`): white fill (`#FFFFFF`), `12dp` border radius, `16dp` horizontal × `14dp` vertical padding, active focus border `AppColors.primary`.
- **Sri Lankan Formatting (`lib/core/formatting.dart`):**
  - `CurrencyFormatter.formatLKR(amount)` → `'LKR #,##0'` (e.g., `LKR 24,500,000`); `formatLKRCompact` → `LKR XX.XXM` / `XX.XK`.
  - `DateFormatter`: `formatDate` (`dd MMM yyyy`), `formatDateTime` (`dd MMM yyyy · hh:mm a`), `formatShortDate` (`dd MMM`).
- **Trilingual Support (`AppLocalization` in `lib/core/localization.dart`):** Supports `'en'` (English), `'ta'` (தமிழ்), and `'si'` (සිංහල) persisted via `SharedPreferences` (`'selected_locale'`), covering core navigation, dashboard, workflow status labels, and critical action buttons.

---

## 16. Error Handling and Edge Cases

**Deliverable 16A:** Comprehensive Error Prevention, Guard Enforcement, and Edge-Case Matrix.

| Scenario / Edge Case | Affected Screen(s) | Guard / Mitigation Implemented in Prototype | Expected User Feedback |
| :--- | :--- | :--- | :--- |
| Guest taps `Request Direct Quotation` or Notifications | `OWN-SCR-007`, `032` | Saves target path into `appState.intendedRoute` and pushes `/auth`. | Seamless return to Direct Intake or Notifications after Sign In (`clearIntendedRoute()`). |
| Attempting to submit Tender with `< 2` or `> 3` contractors | `OWN-SCR-013` | `canInviteContractor` caps selection at `3`; `sendTenderInvitations` rejects `< 2` or `> 3`. | Counter pill & disabled/validated `Send Tender Invitations` CTA (`2–3 Contractors required`). |
| Contractor Quotation includes unpriced BOQ items (`amountLkr == null`) | `OWN-SCR-015`, `016` | Red/amber `Contains Unpriced Item` badge in Inbox + prominent warning banner (`Unpriced BOQ Warning`). | Prevents Owner from misinterpreting an incomplete bid sum as an all-inclusive fixed price. |
| Accepting Milestone before all published tasks are accepted | `OWN-SCR-020` | `acceptMilestoneQuality` returns `false` unless `areAllMilestoneTasksAccepted(msId) == true` (`completed && publishedToOwner && ownerAccepted`). | `Accept Milestone Quality` button stays visually locked until every task shows Accepted. |
| Rejecting a Quotation, Milestone, Claim, or Handover without a reason | `OWN-SCR-016`, `020`, `024`, `027`, `031` | Rejection dialogs check non-empty reason text (`trim().isNotEmpty`) before committing state mutation. | Keeps dialog open or ignores empty submit so contractor always receives actionable feedback. |
| Opening Workspace Chat prior to Contract Activation | `OWN-SCR-030` | `project.isConfirmed == false` causes `sendMessage` and `addTaskClarificationMessage` to return without sending. | Renders informational Confirmation Lock Banner disabling composer until agreement confirmed. |
| Approving the same Variation multiple times | `OWN-SCR-029` | `decideVariation` checks `variation.appliedToContract == false` before adjusting `approvedContractLkr` & timeline, then sets `appliedToContract = true`. | Prevents double-counting variation sums onto the baseline contract. |
| Missing or broken local/network image assets | All screens w/ thumbnails | `SafeAssetImage` catches `errorBuilder` and renders a styled fallback icon container; `AccountSettingsScreen` renders User Initial avatar on image error. | Zero red Flutter error widgets or blank crashes on missing thumbnails. |
| Empty name during Profile Edit (`OWN-SCR-033`) | `OWN-SCR-033` | `_showEditProfileSheet` executes `if (nameCtrl.text.trim().isEmpty) return;`. | Prevents corrupting `currentUser.name` to empty string. |

---

## 17. UI Acceptance Criteria

**Deliverable 16B:** Verifiable QA & Engineering Acceptance Checklist (`BZ-HANDOVER-OWN-MOB-2026-V2`).

1. **Direct vs Competitive Tender Parity:** Resuming a Draft inside `DirectContractorIntakeScreen` (`OWN-SCR-008`) exposes full editable fields (`Save Draft Changes`), cover photo, supporting docs, and lands directly on `TenderTrackingScreen` (`OWN-SCR-014`) upon `Request Quotation`. Competitive Tender enforces **2 to 3** contractors, honors `targetBudgetDisclosed`, supports selective `sharedDocumentNames`, and supports versioned `Issue Scope Addendum`.
2. **Onboarding & Localization:** Switching language on `OWN-SCR-002` or `OWN-SCR-033` persists across app restarts (`SharedPreferences`) and immediately updates all `AppLocalization` strings across EN / தமிழ் / සිංහල.
3. **Guest Security Boundary:** While `appState.isGuest == true`, Guest cannot create projects, view private notifications, sign agreements, or view Support/Sign Out controls in `OWN-SCR-033`; tapping `Request Direct Quotation` cleanly preserves `intendedRoute` across `/auth`.
4. **Quotation Document Visibility:** Any documents uploaded by a contractor (`Quotation.attachments`) show count pills on `OWN-SCR-015` and open in `ModernDocumentViewerModal` on `OWN-SCR-016`; clarification replies post immediately.
5. **Dual-Confirmation Contract Lock:** Project Workspace (`/project/:id/workspace`) does not activate until BOTH `ownerConfirmed` and `contractorConfirmed` are `true` on `OWN-SCR-017`.
6. **Task Photo Gate before Milestone Sign-Off:** Owner ONLY sees tasks where `publishedToOwner == true`; verification photos open in zoomable `ModernPhotoViewerModal`; `Accept Milestone Quality` remains strictly unreachable until 100% of tasks in that milestone are accepted (`OWN-SCR-020`). (`Site Concerns & Snag List` is completely absent from `OWN-SCR-025` & `OWN-SCR-020`.)
7. **External Payment Reconciliation:** Approving a claim (`OWN-SCR-024`) enables Bank Reference & Receipt upload (`paymentSent`); claim reaches `Reconciled` (`paidAcknowledged`) only upon contractor bank verification.
8. **Variations & Handover Closeout:** Approving a variation (`OWN-SCR-029`) updates `approvedContractLkr` exactly once (`appliedToContract`); Acknowledging the digital handover (`OWN-SCR-031`) promotes Project to `Completed` in the documented prototype workflow and immediately launches `Contractor Review Portal` to capture 1–5 star rating & review.
9. **Phase-1 Pre-Award AI Assist:** `AiMatchmakerBanner` (`006`), `AiScopeWriterButton` w/ `EN`/`தமிழ்`/`සිංහල` voice intake (`008`, `010`), `AiBudgetSanityCard` (`008`, `011`), `AiQuotationComparatorCard` (`015`), `AiQuotationRiskCard` & `AiClarificationSuggestionsBar` (`016`), and `AiAgreementExplainerCard` (`017`) render and assist without auto-dispatching legal agreements or quotes without Owner confirmation.
10. **Phase-2 Execution AI Assist:** `ProjectMessagesScreen` (`030`) supports `AiChatLanguageFilterBar` (`Original`/`EN`/`தமிழ்`/`සිංහල`) + `AiChatComposeTools` (`Voice Note` sheet & `Translate & Formalize EN`) when `project.isConfirmed == true`; `ProgressTabView` (`019`) displays compact `Wrap`-safe `AI Photo Check: XX% Readiness` pills; `MilestoneDetailScreen` (`020`) renders `AiVisualMilestoneCard` with the explicit advisory non-certification disclaimer.
11. **Static Code Health Check:** `dart analyze` / `flutter analyze` timed out inside the Windows sandbox tool environment (`Cancelled` during automation); run `flutter analyze` locally on the developer workstation after Phase-2 AI edits (`execution_ai_service.dart`, `execution_ai_widgets.dart`) before release tagging.

---

## 18. Open Questions and Design Decisions

**Deliverable 16C:** Open Decisions and Design Gap Register explicitly distinguishing **Implemented in design**, **Confirmed requirement**, **Proposed**, and **TBD**.

| Item ID | Area / Module | Current Prototype Status | Epistemic Classification | Architectural Question / Design Decision Required Before Production Release |
| :--- | :--- | :--- | :--- | :--- |
| `GAP-01` | **Backend API Transport, Auth Tokens & Pagination** | All data resides in reactive in-memory `AppState` (`SeedData`), with only `selected_locale` persisted in `SharedPreferences`. | **[TBD]** | Define REST/GraphQL API endpoints, JWT refresh/token rotation matching `tokenVersion`, cursor pagination limits for Notifications/Messages/Projects, and real-time WebSocket/FCM push delivery. |
| `GAP-02` | **Full Screen-Level Trilingual Dictionary (`EN`/`தமிழ்`/`සිංහල`)** | `AppLocalization` translates 33+ core labels (nav bars, KPIs, progress headers, status badges, auth buttons); inner prose/dialogs remain in English. | **[Proposed / TBD]** | Supply full `.arb` / `Intl` translation tables for every label, dialog, snackbar, and validation message across all 33 screens before Sri Lankan public launch. |
| `GAP-03` | **CAD (`.dwg` / `.dxf`) & Real PDF Binary Streaming** | `ModernDocumentViewerModal` renders zoomable multi-page preview sheets (`InteractiveViewer`), metadata, and animated download confirmation; `BuildZyncAttachmentPickerSheet` offers simulated/local file pickers. | **[Proposed]** | Connect OS native `file_picker` / `image_picker` with signed S3/GCS URLs, real local file download (`path_provider` / share sheet), and decide whether `.dwg` files render via server-converted PDF/SVG or open in external CAD apps. |
| `GAP-04` | **Quotation Expiry Enforcement & Multi-Round Revision History UI** | Quotations display `validityDate` and `version`, and clarifications support ongoing threads. | **[TBD]** | Confirm whether expired `Quotation.validityDate < today` should hard-block `Accept & Select` on `OWN-SCR-016` or prompt the contractor to extend/revise quote validity first. |
| `GAP-05` | **Production Bank Receipt OCR / Mandatory Slip Enforcement** | `recordExternalPaymentSent` and `recordMaterialAdvancePaymentSent` allow recording `bankReference` + optional/recommended receipt file (`attachmentPath`). | **[Confirmed requirement / TBD Policy]** | Decide whether attaching an actual image/PDF bank transfer slip should become mandatory (`!= null`) before `Confirm Payment Sent` enables in production. |
| `GAP-06` | **Unaccepted Tasks & Partial Progress Rejection Workflow** | `OWN-SCR-020` supports flagging per-task issues (`flagMilestoneTaskIssue`) AND rejecting the overall milestone (`rejectMilestoneQuality`). | **[Implemented in design / TBD UX]** | Confirm notification escalation rules when multiple tasks inside a milestone have open flags (`ownerIssueStatus == 'Open'`) alongside task clarification replies from Contractor PM. |
| `GAP-07` | **Tablet & Foldable Adaptive Navigation Layout** | All 33 screens are optimized cleanly for mobile portrait (`360dp`–`430dp`) without max-width container constraints on wide displays. | **[Proposed]** | Confirm responsive `LayoutBuilder` breakpoints (e.g., max-width `640dp` centered pane or 2-column master-detail on tablets `>= 720dp`) for iPad / Android tablet users. |
| `GAP-08` | **Live `.NET` AI Gateway (`Gemini Flash` Audio + Vision + Structured JSON) & Native Mic** | `PreAwardAiService` and `ExecutionAiService` run deterministic local Dart simulations/heuristics, while voice modals (`_AiScopeWriterModal`, `showOwnerChatVoiceSheet`) simulate microphone dictation (`EN` / `தமிழ்` / `සිංහල`). | **[Proposed / TBD]** | Route all Phase-1 & Phase-2 AI calls through the shared `.NET` backend AI Gateway (`Gemini Flash` for Multimodal Audio/Vision + Structured JSON) and integrate native Flutter audio capture (`record` / `speech_to_text`) with server-side consent & rate limits. |
| `GAP-09` | **Prototype Code Alignment Notes Observed Across `lib/`** | Verified during final pre-handover code review: (1) `FinanceTabView` computes `totalAuthorizedBudget = baselineContractLkr + approvedVariations` (does not include decided Finish Upgrades whereas Contractor Web `revisedContractValue` does); (2) `CreateProjectBasicScreen._buildProject` sets `ownerBudgetLkr: 18500000` when building the Step-1 object; (3) `MilestoneDetailScreen._clarificationMessages` maintains quick local thread entries; (4) `AppState.createDirectContractorRequest` includes prototype simulation helpers for direct quotes. | **[Implemented in design / TBD Production]** | Standardize `totalAuthorizedBudget` and Contractor `revisedContractValue` through one server-authoritative Project Finance Summary API; **OPEN:** determine whether a finish decision creates a separately approved incremental contract delta or is informational/within allowance; prevent double counting with approved variations, preserve edited draft budgets cleanly across Step 1 → Step 2 navigation, and persist task clarification threads + direct request state on the backend. |

**Additional cross-app decisions requiring implementation sign-off (not claims about current prototype UI):**

- **`OWN-XAPP-01` — Private project inbound acceptance:** Owner-side route, security/token model, same-person recipient check, accept/decline, expired/revoked state, Owner project visibility, and mutual-confirmation gate are not defined here.
- **`FIN-XAPP-01` — Authoritative finance ledger:** Decide whether selected finish upgrades are separate approved variations or allowance reallocations. Original contract, incremental approved changes, expenses, claims, Owner-reported payments, and Contractor-verified receipts require distinct fields/events.
- **`OWN-QA-01` — Safe technical labels:** Milestone quality acceptance and handover acknowledgement document the Owner's decision only; they do not certify statutory engineering quality or land/title compliance.

---

## 19. Mandatory End-to-End Traceability Matrix (`OWN-UC-001` to `OWN-UC-048`)

**Deliverable 16D:** Complete traceability mapping every Owner Mobile App use case (`OWN-UC-001` through `OWN-UC-048`) through:  
**Use Case ID → Screen ID → Feature Module → Allowed Role → UI Elements → User Actions → Data Requirements → Business Workflow → Resulting UI State → Acceptance Criteria**.

| Use Case ID | Screen ID(s) | Feature / Module | Allowed Role(s) | UI Elements Involved | User Action(s) | Data Requirements | Business Workflow | Resulting UI State | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `OWN-UC-001` | `OWN-SCR-001`, `003` | 1. Onboarding & Auth | Public / Guest | Splash (`StartScreen`), `Explore Contractors` button (`WelcomeScreen`) | Open app, tap `Explore Contractors` | `isGuest = true` | `WF-01` | Opens Tab 1 `/explore` in Guest mode | Guest can browse contractors without forced login |
| `OWN-UC-002` | `OWN-SCR-002`, `033` | 1. Onboarding / 11. Settings | Public, Guest, Owner | Language Selector Cards (`en`, `ta`, `si`) | Select language card & tap Continue | `selected_locale` (`SharedPreferences`) | `WF-01` | Updates `AppLocalization` immediately & persists across restarts | Selected language persists on cold relaunch |
| `OWN-UC-003` | `OWN-SCR-004` (`login`) | 1. Onboarding & Auth | Public / Unauthenticated | Email/Phone & Password `TextField`s (`F01`), `Sign In`, `GoogleSignInButton` | Enter credentials & tap `Sign In` (or Google) | `email`, `password`, `intendedRoute` | `WF-01` | Authenticates Owner (`isGuest = false`) & routes to `/home` or `intendedRoute` | Intended deep link replays cleanly when coming from Guest gate |
| `OWN-UC-004` | `OWN-SCR-004` (`register`, `otp`) | 1. Onboarding & Auth | Public / Unauthenticated | Registration Form (`F02`), 6-digit OTP box (`F03`), `Verify & Continue` | Register name/email/password, enter 6-digit OTP | `name *`, `email *`, `password *`, `otp` | `WF-01` | Creates Owner profile & enters authenticated workspace | Blocks mismatched passwords; validates OTP entry |
| `OWN-UC-005` | `OWN-SCR-004` (`recovery`) | 1. Onboarding & Auth | Public / Unauthenticated | Recovery Email/Mobile `TextField`, `Send Recovery Code` | Enter email/mobile & request reset | `email/phone *` | `WF-01` | Confirms recovery dispatch & returns to Login mode | Empty identifier rejected cleanly |
| `OWN-UC-006` | `OWN-SCR-005` | 2. Owner Dashboard | Owner (`Guest` sees gate) | `MetricStatCard`s, `Pending Owner Actions` queue, `+ Create Project` | Inspect KPIs; tap pending action item or `+ Create Project` | `projects`, `claims`, `decisions`, `variations` | Portfolio overview | Deep-links directly to claim, finish decision, quote, or wizard | Pending counter equals sum of open claims, decisions & quotes |
| `OWN-UC-007` | `OWN-SCR-005`, `009` | 2. Dashboard & Portfolio | Authenticated Owner | Status Filter Chips (`All`/`Draft`/`Tendering`/`Active`/`Completed`), Project Cards | Filter list, tap project card | `Project.status`, `approvedContractLkr` | Portfolio triage | Smart-routes `Draft` → Readiness, `Tendering` → Tracking, `Active` → Workspace | Correct screen launches per project status |
| `OWN-UC-008` | `OWN-SCR-006` | 3. Contractor Discovery | Guest & Owner | Search Input, Category/Saved Chips, Directory Cards, Bookmark icon | Type search query, filter category, toggle bookmark | `contractors[]`, `savedContractorIds` | Contractor search | Live-filters verified CIDA contractors & saves bookmark | Bookmark icon syncs with `OWN-SCR-007` |
| `OWN-UC-009` | `OWN-SCR-006`, `007` | 3. Contractor Discovery | Guest & Owner | Contractor Profile Hero, Portfolio Gallery, `ModernPhotoViewerModal`, Verified Reviews | Inspect CIDA grade, zoom portfolio photo, read client reviews | `Contractor`, `ContractorProject[]`, `ContractorReview[]` | Vetting & shortlist | Opens full-screen zoom photo modal & displays verified ratings | Reviews accurately reflect completed projects & `OWN-UC-041` updates |
| `OWN-UC-010` | `OWN-SCR-007` | 3. Contractor Discovery | Guest & Owner | `Request Direct Quotation` sticky CTA | Tap `Request Direct Quotation` | `appState.isGuest`, `contractorId` | `WF-02` | If Guest: sets `intendedRoute` → `/auth`; if Owner → `OWN-SCR-008` | Guest cannot open Direct Intake unauthenticated |
| `OWN-UC-011` | `OWN-SCR-008` | 3. Contractor Discovery | Authenticated Owner | Saved Draft Radio List, Expandable `Review / Edit Draft Scope`, `Save Draft Changes` | Pick saved Draft project, expand inline editor, edit scope/budget/docs & save | `Project` (`status == draft`), `F04`–`F06` | `WF-03` | Updates saved draft in `AppState` without losing draft status | Changes immediately reflect inside Draft summary card |
| `OWN-UC-012` | `OWN-SCR-008`, `014` | 3. Contractor Discovery / 4. Tenders | Authenticated Owner | Direct Intake Form (`F04`–`F06`), Budget Disclosure Switch, `Request Quotation` CTA | Complete brief & docs, toggle budget disclosure, tap `Request Quotation` | `Project`, `TenderInvitation` (`isDirect = true`) | `WF-03` | Creates direct invitation (`Invited`) & routes straight to `OWN-SCR-014` | Tracking screen shows `Pending Contractor Acceptance` |
| `OWN-UC-013` | `OWN-SCR-010` | 4. Project Creation | Authenticated Owner | Step 1 Form (`F04`), Cover Photo Picker, Supporting Docs List (`F05`), `Save Draft` | Fill title/district/scope, attach cover & PDF/DWG files, tap Save or Continue | `Project` (`title *`, `district *`, `size`, `scope`, `coverImagePath`, `attachments`) | `WF-04` | Persists Draft & opens `OWN-SCR-011` | Uploaded docs preview via `ModernDocumentViewerModal` |
| `OWN-UC-014` | `OWN-SCR-011` | 4. Project Creation | Authenticated Owner | Target Budget (`LKR *`), Disclosure Switch, Duration Chips (`6–24 mo`), Live Handover Badge | Enter budget, pick duration, toggle disclosure, tap `Review Draft Readiness` | `ownerBudgetLkr *`, `targetBudgetDisclosed`, `durationMonths` | `WF-04` | Live-calculates `Target Handover` date & navigates to `OWN-SCR-012` | Budget `<= 0` blocked before proceeding |
| `OWN-UC-015` | `OWN-SCR-012` | 4. Project Creation | Authenticated Owner | Readiness Checklist Card, `Invite 2–3 Contractors (Tender)` CTA | Inspect checklist completeness & proceed to Tender Composer | `Project` validation state | `WF-04` | Routes to `OWN-SCR-013` (`TenderComposerScreen`) | Checklist accurately flags Scope, Budget, Duration & Docs |
| `OWN-UC-016` | `OWN-SCR-013` | 5. Tender Sourcing | Authenticated Owner | Verified Contractor Checkboxes (`2–3`), Selective Doc Checkboxes (`F07`), `Send Tender Invitations` | Pick `2` or `3` contractors, tick shared docs, tap Send | `contractorIds[]` (`len 2..3`), `sharedDocumentNames[]` | `WF-05` | Sets `ProjectStatus.tendering`, creates invitations & routes to `OWN-SCR-014` | Rejects `< 2` or `> 3` contractor selections (`canInviteContractor`) |
| `OWN-UC-017` | `OWN-SCR-014` | 5. Tender Sourcing | Authenticated Owner | Invitation Lifecycle Cards, `Issue Scope Addendum` Sheet (`F08`), Shared Doc Pills | Track `Pending` → `Accepted` → `Quote Submitted`; tap `Issue Scope Addendum` | `TenderInvitation.status`, `addendumVersion`, `addendumNotes *` | `WF-05` | Increments addendum version across active invitations | Empty addendum note rejected; addendum version displays on cards |
| `OWN-UC-018` | `OWN-SCR-014` | 5. Tender Sourcing | Authenticated Owner | `Cancel Request` / `Cancel Invitation` Button & Reason Dialog | Cancel pending direct request or individual contractor invitation | `invitationId`, `reason` | `WF-05` | Marks invitation `Cancelled` (or returns Direct project to Draft) | Direct cancellation returns Owner cleanly to `/my-projects` |
| `OWN-UC-019` | `OWN-SCR-015` | 5. Quotations | Authenticated Owner | `Compare N Bids` Toggle, Unpriced BOQ Warning Banner, `N Docs` Pill, Quote Cards | Toggle Card vs Comparison Table; inspect unpriced flags & doc counts | `Quotation[]`, `QuotationLineItem.amountLkr`, `attachments.length` | `WF-06` | Displays aligned bid metrics and navigates to `OWN-SCR-016` or Agreement | Unpriced item (`null`) triggers explicit warning banner & badge |
| `OWN-UC-020` | `OWN-SCR-016` | 5. Quotations | Authenticated Owner | BOQ Breakdown, **Contractor Uploaded Quote Documents** Card, `ModernDocumentViewerModal`, Clarification Box (`F09`) | Preview contractor quote PDFs/docs; type & send clarification query | `Quotation.attachments[]`, `clarificationThread[]`, message text | `WF-06` | Opens interactive zoom document preview; appends clarification bubble immediately | Every contractor-attached document renders tappable & zoomable |
| `OWN-UC-021` | `OWN-SCR-016` | 5. Quotations | Authenticated Owner | `Accept & Proceed` CTA, `Reject Quotation` Outlined Button & `AlertDialog` | Accept winning quote (→ Agreement) OR confirm Rejection | `quote.id`, `isDirect` flag | `WF-06` | routes to `OWN-SCR-017` (Accept) or cancels/rejects & returns cleanly | Rejection requires `AlertDialog` confirmation first |
| `OWN-UC-022` | `OWN-SCR-017` | 5. Agreement | Authenticated Owner | 4-Step Stepper, `Preview Agreement`, `Download PDF` (`ModernDocumentViewerModal`) | Step through Scope, preview/download agreement PDF, inspect clauses | `Agreement`, `_agreementDocName` | `WF-07` | Advances sequentially across Steps 1–4; opens Agreement preview modal | Both Preview and Download buttons work in Step 2 |
| `OWN-UC-023` | `OWN-SCR-017` | 5. Agreement | Authenticated Owner | `Confirm Agreement as Owner` CTA, Counter-Sign Await Box, `Open Active Project Workspace` | Confirm Agreement digitally; once Contractor confirms, tap `Open Active Project Workspace` | `ownerConfirmed`, `contractorConfirmed`, `isActivated` | `WF-07` | `_checkProjectActivation` promotes project to `Active` ONLY when both confirm | Workspace button appears only when `isBothConfirmed == true` |
| `OWN-UC-024` | `OWN-SCR-018` | 6. Active Workspace | Authenticated Owner | `ProjectContextHeader`, `ProjectContextTabBar` (5 tabs), Dual Progress & Contract KPIs | Open workspace; inspect Overview progress (`Reported` vs `Accepted`) & jump tabs | `Project`, `reportedProgress`, `acceptedProgress` | Workspace entry | Switches tabs cleanly across `tab=0..4` (`Overview`..`Actions`) | Dual progress gauges match task/milestone state |
| `OWN-UC-025` | `OWN-SCR-019` | 6. Progress & Sign-Off | Authenticated Owner | Construction Milestone Cards (`N Site Photos >`), `Ask Contractor Progress Clarification` CTA | Inspect stage progress bars, open a Milestone (`OWN-SCR-020`), or open Chat | `Milestone[]`, `verificationPhotos` counts | `WF-08` | Navigates to `/project/:id/progress/:msId` or `/actions/messages` | Photo count accurately sums published verification photos |
| `OWN-UC-026` | `OWN-SCR-020` | 6. Progress & Sign-Off | Authenticated Owner | Published Task Cards (`publishedToOwner == true`), Photo Thumbnails, `ModernPhotoViewerModal` | Inspect task description & zoom site verification photos | `MilestoneTask.publishedToOwner`, `verificationPhotos[]` | `WF-08` | Filters out unpublished tasks; opens zoomable photo viewer (`0.9x`–`4.0x`) | Unpublished contractor tasks remain hidden from Owner |
| `OWN-UC-027` | `OWN-SCR-020` | 6. Progress & Sign-Off | Authenticated Owner | Per-Task `Accept Work`, `Flag Issue` Sheet (`F10`), Task Clarification Chat | Accept completed task OR Flag issue with defect note / chat message | `ownerAccepted`, `ownerIssueNote`, `ownerIssueStatus`, `clarificationThread` | `WF-08` | Marks task accepted or flags issue directly on the task (no separate Snag List screen) | Flagging requires non-empty `issueNote`; updates UI immediately |
| `OWN-UC-028` | `OWN-SCR-020` | 6. Progress & Sign-Off | Authenticated Owner | `Accept Milestone Quality` Button, `Reject Milestone` Dialog (`F11`) | Once ALL milestone tasks are accepted, tap `Accept Milestone Quality` (or Reject w/ reason) | `areAllMilestoneTasksAccepted(msId)`, `MilestoneStatus` | `WF-08` | Unlocks & marks Milestone `Accepted` ONLY when `100%` of tasks accepted | `Accept Milestone Quality` stays locked while any task is unaccepted |
| `OWN-UC-029` | `OWN-SCR-021`, `022` | 7. Controlled Documents | Authenticated Owner | Document Category Chips, Doc Cards, `Open Preview / Download` (`ModernDocumentViewerModal`) | Filter docs (`Drawings`, `Lab Reports`, etc.), open doc, zoom preview sheets | `PublishedDocument[]`, `category`, `version` | `WF-09` | Opens A4/Zoom preview modal & displays revision version metadata | Filtering and preview work across all document categories |
| `OWN-UC-030` | `OWN-SCR-022` | 7. Controlled Documents | Authenticated Owner | `Acknowledge Revision` CTA, Comment Composer (`F12`) | Tap `Acknowledge Revision`; type & submit technical sheet comment | `isAcknowledged`, `acknowledgedAt`, `comments[]` | `WF-09` | Marks revision acknowledged & appends timestamped drawing note | `Requires Acknowledgment` badge clears immediately |
| `OWN-UC-031` | `OWN-SCR-023` | 8. Financial Control | Authenticated Owner | Contract Financial Summary, 3-Category Cost Pills (`Planned`/`Variation`/`Unforeseen`), Claims List | Review Approved Contract vs Paid vs Pending; tap Claim (`OWN-SCR-024`) | `MilestoneClaim[]`, cost breakdown getters | `WF-10` | Displays accurate contract ledger & opens claim detail | Sums match `Planned + Variation + Unforeseen` amounts |
| `OWN-UC-032` | `OWN-SCR-024` | 8. Financial Control | Authenticated Owner | `Approve Claim`, `Reject Claim` Dialog (`F11`), Contractor Claim Proof Docs | Inspect claim proof docs; Approve submitted claim or Reject w/ mandatory reason | `claim.status == submitted`, rejection `reason` | `WF-10` | Moves claim to `Approved` (exposing Payment Slip form) or `Rejected` | Rejecting without reason is blocked |
| `OWN-UC-033` | `OWN-SCR-024` | 8. Financial Control | Authenticated Owner | Bank Slip Upload Form (`F13`), `BuildZyncAttachmentPickerSheet`, `Record External Payment Sent` | Enter Transfer Ref `#`, Paid Amount, Date & attach bank slip; submit | `bankReference *`, `paidAmountLkr *`, `attachmentPath` | `WF-10` | Creates `ExternalPaymentRecord` (`contractorAcknowledged = false`) & `ClaimStatus.paymentSent` | Renders `Awaiting Contractor Bank Verification` banner |
| `OWN-UC-034` | `OWN-SCR-024` | 8. Financial Control | Authenticated Owner | Reconciled Verification Banner (`ClaimStatus.paidAcknowledged`) | View Contractor bank credit verification & issued receipt reference | `contractorAcknowledged`, receipt reference | `WF-10` | Marks financial milestone `Reconciled` & increments Paid Total KPI | Financial progress increments only after bank reconciliation |
| `OWN-UC-035` | `OWN-SCR-025`–`027` | 9. Decisions & Finishes | Authenticated Owner | Actions Hub Card (`025`), Finish List (`026`), Option Radio Cards + Zoom Photo, `Confirm Selection`, `Reject Options` | Compare 2–4 curated finishes (Brand, `LKR`, photo), confirm choice OR reject w/ reason | `OwnerDecisionItem`, `DecisionOption[]`, `selectedOptionId` | `WF-11` | Updates decision to `Approved` / `Rejected` for Contractor PO dispatch | Curated choice cannot confirm with no option selected |
| `OWN-UC-036` | `OWN-SCR-027` | 9. Decisions & Finishes | Authenticated Owner | Standard Spec Approve/Reject Card, `Record Material Advance Payment` Form (`F13`) | Approve/reject Standard Material Spec; if Advance required, record bank ref & receipt | `requiresAdvancePayment`, `advancePaymentStatus` | `WF-11` | Marks material advance `paymentSent` awaiting contractor bank check | Standard Spec flow cleanly bypasses option picker |
| `OWN-UC-037` | `OWN-SCR-028`, `029` | 9. Scope Variations | Authenticated Owner | `+ Request Scope Change` Modal (`F14`), Filter Chips, `Withdraw Request` Button | Submit Owner variation request (`Title *`, `Description *`) or withdraw open request | `VariationRequest` (`initiator: 'Owner'`, `VariationStatus`) | `WF-12` | Appends variation card (`Submitted`) or updates to `Withdrawn` | Required title & description enforced |
| `OWN-UC-038` | `OWN-SCR-029` | 9. Scope Variations | Authenticated Owner | Cost & Timeline Delta Card, Clarification Input, `Approve Variation`, `Reject Variation` | Post clarification note; Approve or Reject contractor-assessed variation | `costImpactLkr`, `daysImpact`, `appliedToContract` | `WF-12` | Approval adjusts `approvedContractLkr` & duration **once** (`appliedToContract = true`) | Re-approval/double mutation blocked by guard |
| `OWN-UC-039` | `OWN-SCR-030` | 10. Messaging | Authenticated Owner | Confirmation Lock Banner (`!isConfirmed`), Chat Bubbles, Message Input (`F12`) & Send | Send Owner message to Contractor (when Contract Confirmed) | `project.isConfirmed`, `ChatMessage[]` | `WF-13` | Appends message immediately & shows timestamps | Pre-confirmation composer locked with guidance banner |
| `OWN-UC-040` | `OWN-SCR-031` | 9. Handover & Closeout | Authenticated Owner | Handover Version & Checklist Card, Warranty/As-Built Viewer, `Acknowledge Handover Package`, `Return for Rectification` Dialog (`F11`) | Inspect closeout checklist & docs; Certify Handover OR Return w/ reason | `DigitalHandover` (`version`, `status`, `returnReason`) | `WF-14` | Certifying promotes project to `Completed` & launches `Contractor Review Portal`; Returning sets `returnedForCompletion` | Certified state also exposes `Accept After Rectification` after return |
| `OWN-UC-041` | `OWN-SCR-031`, `007` | 9. Handover / 3. Discovery | Authenticated Owner | `Contractor Review Portal` Bottom Sheet (`F15`), 5-Star Rating Row, Review Text, `Submit Review` | Select 1–5 stars, write review, tap `Submit Review` | `rating (1..5)`, `comment`, `ContractorReview` | `WF-14` | Saves `ContractorReview` directly onto Contractor profile (`OWN-SCR-007`) | Review immediately visible on Contractor Public Profile |
| `OWN-UC-042` | `OWN-SCR-032`, `033` | 10. Notifs / 11. Account | Owner (`032` Auth-gated; `033` Dual-mode) | Notification Cards (`032`), Avatar & Profile Edit Sheets (`033`), Help Sheet, `Sign Out` Confirm Sheet | Tap notification (`targetRoute`); Edit Name/Phone/Email/Address (`F16`) or Photo; Sign Out | `AppNotification`, `UserProfile` (`name *`, `phone`, `email`, `address`) | Session & Inbox mgmt | Marks notif read & routes deeply; updates profile or resets Guest/Welcome on Sign Out | Empty Name blocked in Edit Profile; Guest view hides Sign Out & Edit Profile |
| `OWN-UC-043` | `OWN-SCR-008`, `010` | 12. Phase-1 AI Co-Pilot | Authenticated Owner | `AiScopeWriterButton`, `_AiScopeWriterModal` (`F17`), Voice Locale Chips (`EN`/`தமிழ்`/`සිංහල`) | Tap AI Draft Scope, speak/type project requirements, apply generated draft | `AiScopeDraft`, Scope `TextEditingController` | AI Scope Intake | Inserts structured English construction scope into editable field | Owner retains full edit control before saving draft |
| `OWN-UC-044` | `OWN-SCR-008`, `011` | 12. Phase-1 AI Co-Pilot | Authenticated Owner | `AiBudgetSanityCard`, Owner Target Budget input | Enter square footage / district / LKR budget and inspect AI benchmark | `AiBudgetEstimate`, `ownerBudgetLkr` | AI Budget Sanity Check | Displays regional LKR/sq ft estimate range & advisory warnings | Does not hard-block owner budget input; advisory only |
| `OWN-UC-045` | `OWN-SCR-006` | 12. Phase-1 AI Co-Pilot | Guest & Authenticated Owner | `AiMatchmakerBanner`, `AiMatchReasonStrip` | Toggle AI Matchmaker mode above Contractor Directory list | `ContractorAiMatch[]`, `contractors[]` | AI Contractor Matching | Surfaces top-matched CIDA contractors w/ suitability rationale badges | Preserves bookmark & profile navigation behavior |
| `OWN-UC-046` | `OWN-SCR-015`–`017` | 12. Phase-1 AI Co-Pilot | Authenticated Owner | `AiQuotationComparatorCard` (`015`), `AiQuotationRiskCard` & `AiClarificationSuggestionsBar` (`016`), `AiAgreementExplainerCard` (`017`) | Compare bid variance, review risk alerts, tap suggested clarification chip, expand plain-language clauses | `AiQuotationComparisonSummary`, `AiQuotationAnalysis`, `AiAgreementSummary` | AI Bid & Contract Review | Highlights unpriced risks, pre-fills clarification input, explains clauses | Never auto-sends messages or auto-signs contracts |
| `OWN-UC-047` | `OWN-SCR-030` | 12. Phase-2 Execution AI | Authenticated Owner | `AiChatLanguageFilterBar`, `AiChatComposeTools` (`Voice Note`, `Translate & Formalize EN`), `showOwnerChatVoiceSheet` (`F18`) | Filter thread read language (`Original`/`EN`/`தமிழ்`/`සිංහල`); dictate voice note or polish draft to EN before sending | `ExecutionAiService`, `project.isConfirmed`, `_selectedReadLang` | AI Trilingual Site Bridge | Displays inline translated previews; populates formal EN draft in composer | Owner reviews & manually taps Send (`Icons.send`); respects lock |
| `OWN-UC-048` | `OWN-SCR-019`, `020` | 12. Phase-2 Execution AI | Authenticated Owner | `AI Photo Check: XX% Readiness` `Wrap` pill (`019`), `AiVisualMilestoneCard` (`020`) | Open Progress tab pill or expand AI Visual Milestone Card inside Milestone Detail | `MilestoneVisualCheckResult`, `VisualCheckPoint[]` (`4` checks) | AI Visual Milestone Pre-Check | Shows stage context alignment, readiness %, 4 checks & non-certification disclaimer | Strict advisory aid inside Milestone Detail (no standalone Snag screen) |

---
*End of BuildZync Project Owner Mobile Application UI/UX Architecture Handover Specification (`BZ-HANDOVER-OWN-MOB-2026-V2`).*
