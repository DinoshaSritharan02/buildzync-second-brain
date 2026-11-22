# Dev7 — Current Tasks

- இப்போது செய்யும் tasks மட்டும் இங்கே update செய்யவும்.
- Status, branch, dependency மற்றும் test result-ஐ சுருக்கமாக எழுதவும்.
- முடிந்த task-ஐ History file-க்கு மாற்றவும்.

| Task / Feature | Status | Branch / PR | Dependency | Test Result |
|---|---|---|---|---|
| M1-07: Admin Login/MFA UI, Protected Routes, Session Expiry & Locked/Error States (`ADM-SCR-001`) | `UNIT_VERIFIED` (Pushed; `develop` merge & real API integration `M1-10` pending) | `feature/dev7-m1-admin-auth` (`485b8bd` / `d3bdcd3`), `Dev-07` (`0216a54`) | Dev1 `M1-03` real auth/MFA APIs (`M1-10`) | `ng test --watch=false`: 24 files / 75 passed (suite latest on `Dev-07`); `ng build`: 0 errors, 0 warnings |
| M7-07: Admin Business Verification Queue, Evidence Preview, Checklist & Decision UI (`ADM-SCR-006`) | `UNIT_VERIFIED` / `VISUAL_NOT_VERIFIED` (Committed & pushed; `develop` PR & manual browser check pending) | `feature/dev7-m7-verification-ui` & `Dev-07` (`0216a54` in `buildzync-web-admin`) | Dev2 `M7-02` verification contracts (`GAP-ADM-04/05/06`, `GAP-ADM-02`) & Dev1 `M1-03` (`M7-10`) | `ng test --watch=false`: 24 files / 75 passed (25 M7-07 verification specs + 5 routing specs); `ng build`: 0 errors, 0 warnings |
| M1-10: Admin Login -> MFA -> Governance Landing Real Integration | `BLOCKED` (Waiting on Dev1 `M1-03`) | `TBD` | Dev1 `M1-03` (`PlatformAdmin` credential + MFA endpoints) | `NOT_RUN` (`buildzync-backend-dotnet` / Dev1 `M1-03` not integrated) |
| M7-10 (Dev7 Slice): Admin Verification Real Backend Integration | `BLOCKED` (Waiting on Dev2 `M7-02` & Dev1 `M1-03`) | `TBD` | Dev2 `M7-02` endpoint freeze (`/v1/admin/verification-submissions*`, `If-Match`, grants, export) | `NOT_RUN` (using fail-closed mock fixtures + provisional HTTP adapter) |

### M1-07 Notes (`2026-11-20`)
- **Completed & Pushed (`485b8bd`, `d3bdcd3`):** `expiresAtUtc` + `accountState` validation in `AdminSessionService`, `sanitizeAdminReturnUrl()` open-redirect guard, `canActivateChild: [adminMfaGuard]` on `/admin`, `refreshSession()` contract (`POST /v1/auth/session/refresh`), protected-only `401` expiry redirect, `423` locked / `429` throttled / expired-challenge banners, cooldown timers, forgot/reset validation, and `aria-invalid`/`aria-describedby` inline errors.
- **Dev Testing Note:** Local dev auth fixture (`MockAdminAuthAdapter`) restricts Sign In to `@buildzync.lk` or `admin`-containing emails (`test1@gmail.com` returns intentional `403 ADMIN_ROLE_REQUIRED`) and accepts any 6-digit numeric format (`/^\d{6}$/`) in dev mode only.

### M7-07 Notes (`2026-11-22`)
- **Completed & Pushed (`0216a54` — 21 files):** Clean Architecture + MVVM verification feature (`domain/`, `data/`, `application/`, `presentation/`) on `/admin/verification`, 7 KPI filters, `.ap-filter-popover` status + account state chips, 4-tab dossier (`Overview & Company Profile`, `Evidence Documents`, `Compliance Checklist` `CHK-BRN`/`CHK-CIDA`/`CHK-TAX`/`CHK-ID`, `Decision History & Appeals`), zoomable Evidence Preview modal (`Available`/`Missing`/`Unsupported`/`ExpiredAccess`/`DeniedAccess` + Retry), and `Approve`/`Needs Information`/`Reject`/`Revoke` workflows enforcing `ADM-PRIV-01` & `ADM-STATE-01`.
- **Production Hardening:** `MockVerificationRepository` and `VerificationStore.canExportLocally` enforce `canExecuteMockVerification(isDevMode(), this.allowMocks)` (`403 MOCK_GOVERNANCE_DISABLED` even under `ADMIN_ALLOW_MOCK_ADAPTERS` DI overrides); CSV export includes formula-injection neutralization and is disabled outside dev fixture mode.
- **Pending:** Manual multi-viewport (`1440px`, `1024px`, `768px`, `375px`, `360px`) browser visual check via local `npx ng serve` (`chrome_devtools` MCP unavailable due to `DevToolsActivePort` `ENOENT`), plus Dev2 `M7-02` contract freeze (`GAP-ADM-04/05/06`, `GAP-ADM-02`).
| M0-15: Admin Angular App Foundation (`buildzync-web-admin`) | `UNIT_VERIFIED` (Local Uncommitted) | `feature/dev7-m0-admin-foundation` (PR Pending) | Independent (`isDevMode()` mock adapters active; live API awaits Dev1 backend) | `ng build`: 0 errors, 0 warnings; `ng test --watch=false`: 15 files / 26 tests passed; live `API_READY`: `NOT_RUN` |
| M0-16 (Dev7 Slice): Shared Error (`ProblemDetails` RFC 9457) & LKR Minor-Unit Contracts | `CONTRACT_READY` (Dev7 Slice Complete, Uncommitted) | `feature/dev7-m0-admin-foundation` (PR Pending) | Contract freeze coordination with Dev1, Dev2, Dev3, Dev5 | `problem-details.model.spec.ts` (2), `problem-details.interceptor.spec.ts` (1), `money.model.spec.ts` (3) passed; cross-app `INTEGRATED`: `NOT_RUN` |
| M1-07: Admin Sign-In + Mandatory MFA Integration (`ADM-SCR-001`) | `PLANNED` / Next Up (UI Contract Scaffolded in M0) | `TBD` | Dev1 `M1-03` (`PlatformAdmin` + MFA TOTP endpoints) | `admin-auth.spec.ts` (2) & `admin-mfa.guard.spec.ts` (3) mocked only; backend integration `NOT_RUN` |

### M0 Notes (`2026-11-19`)
- **4-file MVVM & Design System:** Implemented `_tokens.scss`, global styles (`styles.scss`), `bz-icon`, `status-badge`, `kpi-card`, `confirm-modal`, `toast-container`, `empty-state`, `admin-shell` (`ADM-SCR-002`), `admin-auth` (`ADM-SCR-001`), `admin-dashboard` (`ADM-SCR-003`), and governance route shells (`ADM-SCR-004`–`ADM-SCR-009`).
- **Contract Boundaries Enforced:** Metadata-only `AdminProjectMetadata` (`ADM-PRIV-01`), independent `AccountState` vs `BusinessVerificationState` (`ADM-STATE-01`), in-memory session storage (`ADM-SEC-01`), LKR minor-unit (`BIGINT`) decimal-string helpers, and no Google social login or `123456` bypass.
- **Environment Gaps Noted:** `buildzync-backend-dotnet` is not cloned locally and `Dev7_Agent.md` is not present in the workspace; Dev7 changes in both `buildzync-web-admin` and `buildzync-second-brain` remain uncommitted for user review.
