# Dev3 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Dev4-க்கான Handoff Information கீழே விரிவாகக் கொடுக்கப்பட்டுள்ளது.

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M3-04 — Contractor Agreement Review, Exact-Version Dual Confirmation, Concurrency Invalidation & Tenders UI Overhaul** | **COMPLETED & VERIFIED** | `dev3` | None (Dev1 Contracts Aligned) | **123/123 Agreements & Tenders Unit Tests Passed (100%)**, **382/382 Full App Tests Passed** & Clean Build (0 errors, 0 warnings) | Complete implementation of CON-SCR-009/010/M3-04 Agreement Review Card with CIDA milestone schedule breakdown, retention & defect liability, immutable PDF preview, exact-version concurrency locking, Defect A (unreviewed state on refresh until explicit ContractorPM acknowledgment), Defect B (LocalValidationDiagnostic vs genuine ServerConflictAuditReceipt HTTP 409), and Tenders & Quotations UI overhaul with executive Command Banner (.bz-cmd-banner), responsive master-detail 2-column layout (370px + 1fr), real-time search filtering, and modernized cards (.bz-inv-card). |
| **M2-10 — BOQ Builder, Price Validations, Quotation Submission, Immutable Revision View & AI Draft Editing** | **COMPLETED & VERIFIED** | `dev3` | None (Dev1 Contracts Aligned) | **88/88 Tenders Unit Tests Passed (100%)** & Clean Build (0 errors, 0 warnings) | Complete implementation of CON-SCR-012 BOQ Composer, typed pricing & validation utilities (`pricing.utils.ts`), signal store (`quotations.service.ts`), submit modal, immutable revision history, Company AI Vault drafter (`company-ai.service.ts`), and version-bound clarifications thread. |
| **Dev4 Supervisor Shell Wiring & PR #9 Conflicts** | **COMPLETED & PUSHED** | `dev3` / PR #9 (`0d9d1d9`) | None | **162/162 Unit Tests Passed (100%)** & Clean Build (0 errors, 0 warnings) | Resolved all 5 conflict files with `origin/develop`. Wired Dev4's `CON-SCR-025` to `CON-SCR-028` into `ContractorShell` sidebar (`/supervisor/dashboard`, `/supervisor/sites`, `/supervisor/tasks`), added 1-click Topbar Dev Switcher, and redirected supervisor login to Dev4's Command Hub. |
| **M1-05** — Contractor Google Auth, Onboarding & Verification UI | **COMPLETED & VERIFIED** | `dev3` | Dev1 Backend Auth Contracts | **132/132 Unit Tests Passed (100%)** & Clean Build (0 errors, 0 warnings) | Complete implementation of CON-SCR-002 through CON-SCR-007 (Sign-In, Registration, 6-box OTP, Reset, Mandatory Password Change, Staff Invite, Google OIDC modal) and CON-SCR-010 (Company Profile, Hero Preview, CIDA Evidence Upload, Portfolio Showcase, Verified Reviews). Linked to BZSTD-31. |
| **CON-SCR-001** — Contractor Landing Page & Navigation | **COMPLETED & POLISHED** | `dev3` | None | **Passed (5/5 tests)** | Responsive navbar with 38px dark pill logo, enlarged 40px touch-friendly CTA buttons (Sign In / Sign Up Free), directory filters, glassmorphic layout. |
| **M0-16** — Shared Frontend Contract Alignment | **COMPLETED** | `develop` (`#45` `a57b89b`) | None | Passed (RFC 9457 ProblemDetails + LKR Fixtures + Live Render API Config) | Shared contracts & live API wiring completed across Contractor, Owner & Admin apps |
| **M0-11** — Contractor Angular Foundation & Shell (Audit Corrections) | **COMPLETED & HARDENED** | `develop` (`a81be00`) & `DEV1-Final-Testing` (`1b1dbef`) | None | `contractor-shell.spec.ts` & `shell-settings-localization.spec.ts`: **11/11 Passed**; Clean `ng build` (`0` errors) | Independent audit corrections, strict TypeScript, localized Inter fonts, guards, interceptors, and final sidebar layout (`Company Profile` & `Settings & Language` in sidebar, `Sign Out` in sidebar footer, display-only profile pill) |
| **M1-09 & Final Testing Integration** — Shared Auth, Cross-App E2E & UI Polish (`web-contractor`, `web-admin`, `mobile-flutter`, `backend`) | **COMPLETED** | Contractor (`#42`–`#54`, `1b1dbef`), Admin (`#11`–`#22`), Flutter (`#17`–`#47`), Backend (`#62`–`#83`) | None | `buildzync-web-contractor`: Clean `ng build` (`0` errors); merged across all 4 `develop` branches | Completed live auth/session integration, 4-stage tender lifecycle stepper (`#54`), Render API config (`#45`), and final cross-app testing PRs; no active Dev3 tasks remaining |

---

## 📢 Handoff Information for Dev 4 (Active Projects & Site Supervisor)

வணக்கம் **Dev 4**, 
உங்களுடைய **M0-12** (Active Projects & Site Supervisor Feature Routes) பணிகளை நீங்கள் தொடங்குவதற்குத் தேவையான அனைத்து Foundation, Shell, Design Tokens, Reusable Components மற்றும் Route Placeholders தயார் செய்யப்பட்டுள்ளன. உங்கள் கவனத்திற்குரிய முக்கிய விபரங்கள்:

### 1. உங்களின் பிரதான பொறுப்பு (Dev 4 Ownership & Route Entry Point)
- உங்கள் முழுமையான பணிகளும் **`src/app/features/active-projects/active-projects.routes.ts`** என்ற கோப்பிற்குள்ளேயே lazy-load செய்யப்படும் வகையில் இணைக்கப்பட்டுள்ளது.
- நீங்கள் **`src/app/app.routes.ts`** கோப்பைத் திருத்தத் தேவையில்லை.
- நீங்கள் உருவாக்க வேண்டிய 2 முக்கிய நிலைகள்:
  1. **Level 1 — Projects Portfolio (`CON-SCR-011`)**: 
     - Route: `/contractor/projects` (`path: ''` inside `active-projects.routes.ts`).
     - அனைத்து Active / Private / Handover project cards-களையும் filter pills மற்றும் search-உடன் காட்டுதல்.
  2. **Level 2 — Active Project Execution Workspace (`CON-SCR-017` to `CON-SCR-024`)**:
     - Route: `/contractor/projects/:projectId` (`path: ':projectId'` inside `active-projects.routes.ts`).
     - மேலே Project Hero Card (LKR ஒப்பந்த மதிப்பு, Dual Progress Bars) மற்றும் கீழே உள்ள **7 Execution Workflow Tabs**:
       - Tab 1: `WBS & Milestones`
       - Tab 2: `Workforce & Reports`
       - Tab 3: `Materials & Receipts`
       - Tab 4: `Finance & Claims`
       - Tab 5: `Drawings & Docs`
       - Tab 6: `Scope Variations`
       - Tab 7: `Digital Handover`

### 2. நீங்கள் பயன்படுத்தக்கூடிய Reusable Components & Helpers
Dev 3 ஏற்கனவே உருவாக்கி 100% test செய்துள்ள கீழ்க்கண்ட UI components-ஐ நீங்கள் நேரடியாக உங்கள் templates-ல் import செய்து பயன்படுத்தலாம்:
- **`BzIconComponent`** (`src/app/shared/components/bz-icon/bz-icon.ts`):
  - Usage: `<app-bz-icon name="building" [size]="18" />` (அனைத்து SVG ஐகான்களும் உள்ளே தயார்).
- **`StatusBadgeComponent`** (`src/app/shared/components/status-badge/status-badge.ts`):
  - Usage: `<app-status-badge [status]="project.status" />` (Active, HandedOver, Pending போன்ற நிறங்கள் தானாக மாறும்).
- **`DualProgressBarComponent`** (`src/app/shared/components/svg-charts/dual-progress-bar.ts`):
  - Usage: `<app-dual-progress-bar [reported]="p.reportedProgress" [accepted]="p.acceptedProgress" />`
- **Formatters** (`src/app/core/formatters.ts`):
  - `formatLkr()`, `formatLkrCompact()`, `formatDateShort()`, `formatDateTime()`

### 3. Design System & CSS Tokens
- அனைத்து standard tokens-உம் **`src/styles/_tokens.scss`** மற்றும் **`src/styles.scss`**-ல் உள்ளன:
  - Colors: `var(--bz-navy)`, `var(--bz-orange)`, `var(--bz-emerald)`, `var(--bz-blue)`, `var(--bz-surface)`, `var(--bz-border)`.
  - Buttons: `.bz-btn`, `.bz-btn-primary`, `.bz-btn-secondary`, `.bz-btn-navy`, `.bz-btn-sm`.
  - Cards & Grids: `.bz-card`, `.bz-project-tile`, `.bz-grid`, `.bz-grid-3`, `.bz-grid-2-1`.

### 4. கட்டாய Architecture விதிமுறை (Mandatory Multi-File Rule)
- Second Brain-ன் Clean Architecture & MVVM விதிகளின்படி, நீங்கள் உருவாக்கும் ஒவ்வொரு புதிய Component-க்கும் கட்டாயம் 4 தனித்தனி கோப்புகள் இருக்க வேண்டும்:
  1. `<name>.html` (Template only)
  2. `<name>.scss` (Scoped Styles only)
  3. `<name>.ts` (Component Class & Signals only)
  4. `<name>.spec.ts` (Unit Tests)
- TS-க்குள் inline template (`template: ...`) அல்லது inline styles எழுதுவது அனுமதிக்கப்படாது.

### 5. Security & Authentication Safeguards
- `AuthContextService`-ல் உள்ள `switchRole()` மற்றும் mock users ஆகியவை local development/testing-க்கு மட்டுமே. Production execution path-ல் `isDevMode()` மூலம் disable செய்யப்பட்டுள்ளது.
- Backend JWT permissions மட்டுமே உண்மையான அதிகாரப்பூர்வ பாதுகாப்பு (Frontend guards are for navigation convenience only).
