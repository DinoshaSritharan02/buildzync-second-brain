# Dev4 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Contractor PM Active Projects மற்றும் Site Supervisor workspace பணிகளின் தற்போதைய நிலை:

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M0-12** — Active PM & Site Supervisor Feature Routes & Components Scaffold | **COMPLETED** | `feature/m0-dev4-active-projects-scaffold` | Dev3 Shell & Foundation | **49/49 Tests Passed (100%)** & Clean Build (0 Errors / 0 Warnings) | Portfolio (`CON-SCR-011`), Workspace Shell & 7 Tabs (`CON-SCR-017`–`CON-SCR-024`), Supervisor Role Guard |
| **M4-02** — PM WBS Milestone & Task Management Full UI | **Next Up / Ready** | `feature/m4-wbs-tasks` | Dev2 Active Project APIs (contracts) | Not Run | Baseline WBS, Child Task Assignment, Photo Evidence, Dependency DAG |
| **M4-03** — Site Supervisor Task Execution & Blocker View | **Next Up / Ready** | `feature/m4-wbs-tasks` | Dev2 Active Project APIs (contracts) | Not Run | Assigned Task Execution, Field Blocker Flags, Photo Proof Attachments |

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
