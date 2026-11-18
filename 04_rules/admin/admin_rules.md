# BuildZync — Platform Admin Angular Rules

**Rule ID:** `BZ-RULE-ADMIN-001` · **Version:** 1.0  
**Code repository:** `buildzync-web-admin` — **separate** Angular application.  
**Owners:** Dev7 Admin frontend; Dev2 Admin governance business APIs; Dev1 Auth/Admin MFA + EF migrations.

## 1. Hard boundary: Admin governance is not project management

- Standalone Angular web client; no reuse of Contractor's live auth store or privileged PM view model. Preserve current Admin **9 screens / 35 use cases** and approved existing layouts; do not add an Admin superuser business console.
- Admin functions: staff invitation/privileged login, company verification evidence and decisions, account restrictions/reinstatement where approved, metadata-only project registry/dashboard, platform announcements, audit and controlled settings.
- Admin has **no default access** to project private chats, Owner bank proof, PM profit/margin/wage details, company AI Vault/private embeddings or unpublished field evidence. Never infer unrestricted `SELECT` from PlatformAdmin status.
- Verification state, account restriction state, firm tender eligibility and project status are **separate** business facts; do not merge them into one `approved` boolean.
- Worker/Supplier portal, public support tickets, separate Super Admin and commercial settlement tools are excluded without scope change.

## 2. Architecture and UI standards

- Angular 22.1 standalone / TypeScript baseline (pin tested versions), feature-first Clean Architecture + MVVM, Signals for scoped view state, RxJS/HttpClient for backend calls. Feature presentation → application use case → domain port ← data HTTP adapter.
- **SCSS + CSS Design Tokens**; Admin app can have admin-specific semantic aliases (e.g., danger/success/status) over BuildZync brand tokens while preserving approved visual identity. Do not add Tailwind/Bootstrap or import Contractor CSS without a deliberate design decision.
- Route guards only improve UX. Backend validates MFA/session, role, target record and allowed action **for every operation**. No direct database connection or browser-side verification decision as system truth.
- Separate environment config, lockfile, build pipeline and deploy target from Contractor app. Shared generic visual patterns can be duplicated as versioned package/design references, never runtime-couple two SPAs by internal path imports.

## 3. Auth contract: Dev1 + Dev7

- Admin uses **privileged credentials + server-verified MFA**, not Google social login. Do not implement demo OTP codes, local-only MFA state or an account created through public registration.
- Login and MFA flows must separately handle invalid credentials, stale/expired challenge, replay, lock/suspend, step-up when required, revocation/logout and audit; exact policy thresholds remain `OPEN_POLICY` until frozen.
- Dev7 may build MFA shell/components with typed test fixtures in M0; real MFA acceptance requires Dev1 secure backend and role tests.

## 4. Governance integration: Dev2 + Dev7

| Slice | Dev7 front end | Dev2 backend | Required cross-role security test |
|---|---|---|---|
| Verification queue | search/list/detail, evidence review UI | eligible case projection, audit trail | case from other user role cannot be read without Admin scope |
| Verification decision | decision form, stale/conflict error | authoritative versioned decision command | duplicate/conflicting decision rejected, audit preserved |
| User/organisation restrictions | account status view/change form | allowlisted status transitions | no project commercial mutation granted |
| Project oversight | metadata-only registry/cards | explicit metadata projection endpoint | no private bank slips, Vault, chats or unpublished attachments |
| Announcements/templates | create/manage drafts, publish UI | audited approved publication | unauthorized post denied, no fake delivery success |
| Audit/settings | filter/search, controlled setting forms | immutable audit & policy-checked settings | no audit deletion/permission bypass from UI |

Dev2's Admin APIs must be delivered **incrementally during M7**, starting with verification and registry contracts needed by Dev7. Dev2 also owns Active Project backend: keep Admin scope in manageable thin slices; do not wait until M4/M5/M6 complete before delivering Admin contract endpoints.

## 5. Missing contracts and OPEN policies

- API v2.4 registers Admin operations but **not all are fully typed**. Admin Architecture identifies **13 Admin API/UX gaps**. Freeze exact route/DTO/error/role rules per feature with Dev2 before wiring `HttpClient`.
- Admin project metadata field allowlist remains policy-sensitive; Dev2 returns explicit approved projection, not full EF entities or raw private record sets.
- Retention, evidence export, restoration threshold, who can override company eligibility and notification provider decisions need explicit approval. Keep affected action disabled or read-only until approved.
- Site Engineer, Supplier portal, support queue, autonomous AI moderation and bank transfer governance are not implied Admin powers.

## 6. Dev7 parallel development and test gates

1. **M0:** bootstrap independent Admin app, shell, SCSS tokens, typed client abstraction, verification dashboard UI fixtures; unit/component tests for routes, loading/error and accessibility.
2. **M1/M7 early:** build credential/MFA UX with Dev1's agreed interface; independently test rejected/expired/retry states; build Dev2 governance screens with mock adapters.
3. **M7 incremental integration:** each Dev2 endpoint moves `CONTRACT_READY`→`API_READY`→`INTEGRATED` after valid Admin session, database projection, audit and negative role tests.
4. **M8 final:** verify app separation, regression against Owner/PM/Supervisor visibility and Admin security. UI-only screenshot does **not** meet Done.

**Required negative checks:** unauthenticated or non-Admin user cannot call Admin API; Admin cannot sign Owner agreement/approve variation/claim, inspect PM Vault, or impersonate Supervisor; stale verification decision returns safe error; expired MFA cannot access protected routes; private-data metadata leak tested.

## 7. Work handoff record

For each Admin screen/service pair record: Admin use-case/screen ID, method/path/DTO revision, Dev2 producer, Dev7 consumer, Auth policy/version from Dev1, PR/commit, unit/component test, integration/negative-test evidence, OPEN policy, regression owner. Changes to shared DB schema route through **Dev1**.

**Related:** [`../global/global_rules.md`](../global/global_rules.md), [`../../03_contracts/authentication/authentication_contract.md`](../../03_contracts/authentication/authentication_contract.md), [`../../03_contracts/permissions/permissions_matrix.md`](../../03_contracts/permissions/permissions_matrix.md), [`../git_workflow/git_workflow_rules.md`](../git_workflow/git_workflow_rules.md).
