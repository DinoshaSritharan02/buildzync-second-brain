# BuildZync — AI Coding Agent Operating Rules

**Rule ID:** `BZ-RULE-AGENT-001` · **Version:** 1.0  
**For:** AI assistants/agents used by Dev1–Dev7 while editing any BuildZync application repository.  
**Purpose:** reliable, reproducible code changes using Second Brain + actual source; AI is an assistant, not a business approval authority.

## 1. Before doing ANY code change (mandatory read path)

1. Identify exact **developer ID, app repository, milestone/task ID, requested feature**, and list of intended files. If missing, infer only from explicit current assignment or ask for clarification where genuinely blocking.
2. Read Second Brain `04_rules/README.md` + `04_rules/global/global_rules.md` + the relevant platform rule + `04_rules/git_workflow/git_workflow_rules.md` and this file.
3. Open current source evidence: relevant Master BRD/URS, corrected UI handover, architecture, `03_contracts/` (`api`, `database`, `authentication`, `permissions`, `shared_statuses`) and `06_workflows/` exact process. Do not treat a summary as a substitute for the relevant source when available.
4. Read current own `Dev_log/DevN/devwork.md` and `workHistory.md`, relevant producer/consumer logs and shared handoffs; then inspect **actual app repo branch/status/commits/tests**. Log ≠ code.
5. Write a change plan: feature slice, source IDs, actor permissions, API contract maturity, status transitions, DB impact, expected tests, external dependencies, any `OPEN_POLICY` or `FEATURE_GATED` outcomes.

### Source precedence

Approved project decisions + corrected BRD/URS > matching corrected UI/UX > reviewed API/DB/architecture design > old prototype. Actual merged code and tests establish **what exists**, but do not override business approval. For conflicts: report both and do not implement unapproved irreversible behavior.

## 2. Tool / file operation safety

- Change files **only in assigned code repository and owned feature folders**, unless an explicit approved shared-file handoff exists. Do not edit Dev3 root Contractor router as Dev4, Dev5 root Flutter router as Dev6, or Dev1-owned EF migrations as Dev2.
- Inspect before write. Prefer small diffs to wholesale rewrites; do not delete current screens, approved use cases, comments or tests merely to simplify agent output.
- Do not modify private secrets, production credentials, customer data, legal signatures, bank evidence or real media. Use synthetic fixtures and placeholders **dev/test only**.
- Never claim to have run terminal commands, tests, database migrations, Google OIDC, API calls, CI, PR merges or production deployment without actual tool evidence. When unable to run, record `NOT_RUN` with reason.
- An AI agent must not generate a second identity model, create a duplicate project record flow, commit unsanctioned migrations or silently enable feature flags.

## 3. Contract-driven implementation procedure

```text
READ → VERIFY SOURCE & CODE → IDENTIFY CONTRACT/GATE → PLAN
     → IMPLEMENT FEATURE SLICE → RUN UNIT/COMPONENT TESTS
     → REVIEW SECURITY & STATE → SUBMIT PR + HANDOFF
     → REAL API/DB INTEGRATION → REGRESSION/ACCEPTANCE
```

At each step:

1. **Contract check:** API v2.4 register contains 271 operations but only 10 fully typed flows; confirm the particular endpoint's reviewed path, method, DTO version, allowed actor, response projection, errors, idempotency and status. `REGISTERED` ≠ `TYPED` ≠ `IMPLEMENTED`.
2. **Data check:** Database v3.2 has 98 proposed tables. Dev1 owns actual EF migrations; Dev2 may propose entities/mappings but agent must not bypass Dev1 migration review. Avoid writing SQL with guessed table names.
3. **Role check:** Owner, PM, assigned Supervisor, Platform Admin permissions differ by project/organisation. UI hide/show never replaces backend checks.
4. **State check:** selected quote ≠ ACTIVE; report submitted ≠ reviewed ≠ published; physical progress ≠ Owner acceptance; proof of bank transfer ≠ PM receipt; handover upload ≠ Owner completed.
5. **Test check:** unit/wiget/component test at smallest scope + role/state/security negative; contract/integration only when actual API and DB exist. AI output needs human approval/provenance tests.

## 4. Restricted actions: NEVER auto-enable

- Google Sign-in/Sign-up placeholder pretending to log in, Admin demo MFA, production mock identity, or hidden test-only `ACTIVE` bypass.
- One-sided agreement activation, automatic financial payment/claim settlement, AI auto-approval or variation baseline posting without Owner decision.
- Owner read of unpublished Supervisor evidence or PM private costs; Admin read of firm Vault, private chat or raw financial data.
- Separate Supervisor/Worker/Supplier portal, independent Snag List, unapproved Contractor-created project Owner link, unrestricted Site Engineer.
- New Tailwind/Bootstrap setup when selected styling is **SCSS + CSS Design Tokens** for Angular and Material 3 ThemeData for Flutter.
- Any direct mobile/browser database or AI-provider secret access. Company AI Vault retrieval must enforce firm isolation in backend.

## 5. Assistant output: required coding-agent completion report

Every agent-generated code change must conclude with **only evidence-backed** fields:

```markdown
## Task result
- Developer / milestone / task / app repository:
- Required source URS/use-case + file paths actually read:
- Contract status (SOURCE_RULE / DESIGN_PROPOSED / OPEN_POLICY / FEATURE_GATED):
- Modified files (owned/shared) and rationale:
- API method/path + DTO revision; schema/migration impact:
- Role/state/privacy checks implemented:
- Tests actually executed: command, observed pass/fail, environment:
- Tests NOT_RUN + reason:
- Branch / PR / commit SHA (if created):
- Producer/receiver handoff & regression required:
- Remaining blockers / decisions:
- Final status: MOCKED | UNIT_VERIFIED | API_READY | INTEGRATED | ACCEPTED | BLOCKED
```

If a requested feature is outside scope or depends on an unresolved policy, deliver only safe design/contracts/tests with `FEATURE_GATED`/`OPEN_POLICY`, **not** a fake success path.

## 6. Developer-specific agent instructions

| Agent working for | Must do | Must not do |
|---|---|---|
| **Dev1** | shared backend setup, schema/migrations, OIDC/MFA, pre-active/API contracts, Dev2 schema handoffs | delay all frontend coding until full Auth; unreviewed policy guesses |
| **Dev2** | Active+Admin backend feature slices, domain/unit tests, Admin API contracts early for Dev7 | merge EF migrations independently, duplicate Auth, bypass real ACTIVE gate |
| **Dev3** | Contractor root Angular architecture + pre-active, M0 contracts and theme | bypass Dev4 active route handoff; overwrite live project fixtures silently |
| **Dev4** | PM/Supervisor feature routes and tests after Dev3 bootstrap, typed fixtures | edit Dev3 root shared files without review; expose Supervisor private drafts |
| **Dev5** | Flutter root router/theme/auth + Owner pre-active | change to legacy screen IDs/routes; fake Google success |
| **Dev6** | Flutter Owner Active child features, widgets/provider tests after Dev5 bootstrap | overwrite Dev5 core theme/router; mark mock API as real accepted |
| **Dev7** | separate Admin Angular UI, MFA UX, governance consumer tests | implement Google social Admin login; give Admin project commercial authority |

## 7. Second Brain and handoff update rules

- Read `Dev_log` on start and before cross-owner integration. Only update **your own** `DevN` logs, or a shared handoff/contract file through agreed review.
- `devwork.md` = current task and evidence; `workHistory.md` = append-only merged, tested history. For each PR document repo/branch/SHA; file history and `git status` are stronger than self-reported log content.
- A cross-repo change requires producer test + consumer ack + relevant regression. `M0 foundation ready` is not the same as `Auth ready`; mock and live adapters must be clearly separated.
- The AI agent must explicitly request/receive new context when its current workspace cannot see the source repo or Second Brain. Do not claim to have read files that were only named in a prompt.

## 8. Agent self-check before proposing merge

- [ ] Verified exact feature & scope with corrected requirements.
- [ ] Used current owned repo, correct branch, and reviewed shared-file policy.
- [ ] API DTO + auth/project scope are frozen OR gaps clearly recorded.
- [ ] Dev1 migration approval attached for all database changes.
- [ ] No secrets/mock Auth bypass/production fixture leakage.
- [ ] No Owner/PM/Supervisor/Admin authority violations.
- [ ] Unit/widget/component tests run, or `NOT_RUN` stated truthfully.
- [ ] Real integration not falsely claimed from mocks.
- [ ] Producer/receiver handoff, status and OPEN items recorded.
- [ ] Regressions for impacted shared routing, auth, finance, publication or statuses identified.

**Note:** This is an instruction document to be linked from each agent's normal entry point and applied by developer review. Its presence does not grant agents automatic repository access or enforce rules at runtime.

**Related:** [`../global/global_rules.md`](../global/global_rules.md), [`../git_workflow/git_workflow_rules.md`](../git_workflow/git_workflow_rules.md), [`../../03_contracts/README.md`](../../03_contracts/README.md).
