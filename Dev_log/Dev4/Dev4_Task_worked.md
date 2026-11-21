# Dev4 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Contractor PM Active Projects மற்றும் Site Supervisor workspace பணிகளின் தற்போதைய நிலை:

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M0-12** — Active PM & Site Supervisor Feature Routes & Components Scaffold | **COMPLETED** | `dev4` | Dev3 Shell & Foundation | **49/49 Tests Passed (100%)** & Clean Build (0 Errors / 0 Warnings) | Portfolio (`CON-SCR-011`), Workspace Shell & 7 Tabs (`CON-SCR-017`–`CON-SCR-024`), Supervisor Role Guard |
| **M4-05** — PM WBS Milestone & Task Management Full UI (`CON-SCR-018`) | **COMPLETED** | `dev4` | Dev2 Active Project APIs (contracts) | **61/61 Tests Passed (100%)** & Clean Build (0 Errors / 0 Warnings) | 2-Column WBS Baseline timeline, PM Child Task Assignment, Photo Evidence Lightbox, Linked Rectification Workflow, AI Visual Pre-Check Box |
| **M4-06** — Restricted Supervisor Workspace, Assigned Site Selector & Field Tasks UI (`CON-SCR-025` to `CON-SCR-028`) | **COMPLETED** | `dev4` | Dev2/Dev3 Shell & Role Guards | **125/125 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Field Command Dashboard (`CON-SCR-025`), Assigned Sites Selector (`CON-SCR-026`), Scoped Project Workspace with 4 Action Cards & 6 Operational Tabs (`CON-SCR-027`), Field Tasks & Blocker Escalation (`CON-SCR-028`), 403 Unassigned Scope Guard, Zero Commercial Privacy Guarantee |
| **M5-06** — Supervisor Daily Logs, Photo Uploads, Crew/Attendance UI & Offline/Error Recovery (`CON-SCR-029` & `CON-SCR-030`) | **COMPLETED** | `dev4` | Dev2 Execution APIs (contracts) | **206/206 Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | Workforce Roll Call & Morning Muster (`CON-SCR-029`), Daily Site Reports & Diary (`CON-SCR-030`), Reusable Image Upload Dropzone, Trilingual Voice Bridge (தமிழ்/සිංහල/EN), 24h Privacy Auto-Purge, Zero Wage Exposure |
| **M4-07** — Materials 4-Stage Pipeline & Physical GRN UI (`CON-SCR-020`) | **Next Up / Ready** | `dev4` | Dev2 Material APIs (contracts) | Ready to implement | Requisitions, Finish curation, Vendor POs, Supervisor Physical GRN Gate |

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
