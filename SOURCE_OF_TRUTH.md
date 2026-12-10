# SOURCE OF TRUTH — BuildZync Reference Register

**Register version:** 1.1 · **Originally prepared:** 18 November 2026 · **Reference cleanup:** 18 November 2026

**Maintainer:** Team-designated document owner/reviewers; changes require review.

**Important:** This is a reference and maturity register. Paths marked `PATH_VERIFIED` were confirmed in the project owner’s local workspace during the 18 November 2026 organization audit; they must be checked again in any new clone or published branch. A verified path does **not** mean the document is approved or the feature implemented, migrated or tested.

## 1. Which sources have authority?

1. **Approved product decisions and current corrected BRD/URS** determine approved business behavior, roles, privacy and prohibited actions.
2. **Reviewed feature contracts** (`03_contracts/` plus the matching API/OpenAPI/DB specification) determine concrete interface shapes **after that feature is explicitly frozen**.
3. **Current architecture, UI/UX and workflow documents** explain intended design and interaction; reconcile conflicts with approved BRD/URS and explicit decisions.
4. **Actual application repository source, merged migrations/OpenAPI and test evidence** determine what has truly been implemented and validated. Implemented behavior **does not by itself approve a conflicting business rule**.
5. Archived files and earlier prototypes are historical context only. A higher version number or word `Final` does **not** automatically mean approved policy or deployed functionality.

If sources disagree, stop the affected irreversible/privileged behavior, record the exact conflict and obtain the relevant owner's decision; then update the affected contract, source register and tests.

## 2. Core reference register

Paths below are **relative to `buildzync-second-brain/`**. `PATH_VERIFIED` means a file or listed collection existed in the owner’s local workspace when checked; verify it again after pulling or cloning the repository. `PREPARED` means the source was supplied but has not been placement-verified. `PATH_TBD` is reserved for unconfirmed future locations. These are **placement labels, not approval or implementation statuses**. Directory paths denote collections; developer-log paths containing `DevN` are templates where `N` is 1–7.

| Source | Version | Second Brain path (target) | Document maturity / placement |
|---|---|---|---|
| Master BRD | v2.2 corrected | `01_brd/master_brd/BuildZync_Master_BRD_v2.2_Final_Corrected.md` | Product scope reference; PATH_VERIFIED |
| Owner URS | v2.2 corrected | `01_brd/owner_urs/BuildZync_Owner_URS_v2.2_Final_Corrected.md` | Requirements reference; PATH_VERIFIED |
| Contractor/PM URS | v2.2 corrected | `01_brd/contractor_urs+ supervisor_urs/BuildZync_Contractor_URS_v2.2_Final_Corrected.md` | Requirements reference; PATH_VERIFIED |
| Restricted Supervisor URS | v2.1 source converted | `01_brd/contractor_urs+ supervisor_urs/BuildZync_Site_Supervisor_URS_v2.1_Source_Converted.md` | Supplement; newer corrected Contractor/PM requirements govern conflicts; PATH_VERIFIED |
| Admin URS | v2.2 corrected | `01_brd/admin_urs/BuildZync_Admin_URS_v2.2_Final_Corrected.md` | Requirements reference; PATH_VERIFIED |
| Overall solution architecture | v1.0 | `02_architecture/overall-solution/BuildZync_Overall_Solution_Architecture_v1.0_Final_Package/BuildZync_Overall_Solution_Architecture_v1.0_Final/BuildZync_Overall_Solution_Architecture_v1.0_Final.md` | Design reference; PATH_VERIFIED |
| Shared backend architecture | v1.0 | `02_architecture/backend/BuildZync_Shared_Backend_Full_Architecture_v1.0_Final_Package/BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md` | Design reference; PATH_VERIFIED |
| Contractor + Supervisor Angular architecture | v1.0 | `02_architecture/contractor-angular/BuildZync_Contractor_Supervisor_Angular_Architecture_v1.0_Final_Package/BuildZync_Contractor_Angular_Architecture_v1.0_Final/BuildZync_Main_Contractor_Supervisor_Angular_Full_Technical_Architecture_v1.0_Final_Design.md` | Design reference; PATH_VERIFIED |
| Owner Flutter architecture | v1.0 | `02_architecture/owner-flutter/BuildZync_Project_Owner_Flutter_Full_Architecture_v1.0_Final_Package/BuildZync_Owner_Flutter_Architecture_v1.0_Final/BuildZync_Project_Owner_Flutter_Full_Technical_Architecture_v1.0_Final_Design.md` | Design reference; PATH_VERIFIED |
| Admin Angular architecture | v1.0 | `02_architecture/admin-angular/BuildZync_Platform_Admin_Angular_Full_Architecture_v1.0_Final_Package/BuildZync_Admin_Angular_Architecture_v1.0_Final/BuildZync_Platform_Admin_Angular_Full_Technical_Architecture_v1.0_Final_Design.md` | Design reference; PATH_VERIFIED |
| API design + endpoint register | v2.4 | `02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md` | 271 registered operations, **10 typed / 261 provisional**; PATH_VERIFIED |
| Database/ER physical design | v3.2 | `03_er/database-v3.2/BuildZync_Database_and_ER_v3.2_Final_Corrected.md` | 98 proposed tables; NOT evidence of executed migrations; PATH_VERIFIED |
| API implementation contract index | v1.0 | `03_contracts/api/api_contract_index.md` | Contract maturity/freeze index; PATH_VERIFIED (freeze remains feature-specific) |
| Database contract | v1.0 | `03_contracts/database/database_contract.md` | DB ownership/migration process; PATH_VERIFIED |
| Authentication contract | v1.0 | `03_contracts/authentication/authentication_contract.md` | OIDC, JWT, MFA and sessions design; PATH_VERIFIED |
| Permissions contract | v1.0 | `03_contracts/permissions/permissions_matrix.md` | Role/visibility rules; PATH_VERIFIED |
| State transition contract | v1.0 | `03_contracts/shared_statuses/status_transition_contract.md` | Domain states / acceptance rules; PATH_VERIFIED |
| Engineering rules | v1.0 | `04_rules/README.md` plus `04_rules/global/`, `04_rules/backend/`, `04_rules/contractor/`, `04_rules/flutter/`, `04_rules/admin/`, `04_rules/git_workflow/`, `04_rules/ai_agent/` | Rule collection present locally; PATH_VERIFIED (individual rules still require task-specific review) |
| Tender → Agreement workflow | v1.0 | `06_workflows/tender_to_agreement/BuildZync_Tender_to_Agreement_Workflows_v1.0.md` | Workflow design; PATH_VERIFIED |
| Active → Handover workflow | v1.0 | `06_workflows/active_to_handover/BuildZync_Active_Project_to_Handover_Workflows_v1.0.md` | Workflow design; PATH_VERIFIED |
| Admin governance workflow | v1.0 | `06_workflows/admin_governance/BuildZync_Admin_Governance_Workflows_v1.0.md` | Workflow design; PATH_VERIFIED |
| AI integrations workflow | v1.0 | `06_workflows/ai_integrations/BuildZync_AI_Integration_Workflows_14_Features_v1.0.md` | 14 planned capabilities; approval gates remain; PATH_VERIFIED |
| Cross-app workflow | v1.0 | `06_workflows/cross_app/BuildZync_Cross_App_Integration_Workflows_v1.0.md` | Cross-role handoffs; PATH_VERIFIED |
| Nine milestones + 118-task plan | v1.0 | `08_team_coordination/milestones/BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md` | Planning file located; contents and approval require review; PATH_VERIFIED |
| Dev1–Dev7 logs | current three-file convention | `Dev_log/DevN/DevN_Task_worked.md`, `Dev_log/DevN/DevN_worked_History.md`, `Dev_log/DevN/DevN_Change_Request.md` (`N` = 1–7) | 21 templates verified locally; content is maintained by developers; PATH_VERIFIED |
| UI/UX handovers (and local prototypes) | corrected v2.1 handovers | `05_ui_ux/admin/`, `05_ui_ux/contractor/`, `05_ui_ux/owner/` (see exact handover paths below) | Handover files verified locally; prototypes are **not included in the initial documentation Git staging** pending security review; design approval still requires review; PATH_VERIFIED |
| Test strategy/cases | v1.0 design | `07_testing/full-system-test-strategy/` | Test-design collection verified locally; no claim that tests were executed; PATH_VERIFIED |
| Decisions and reconciliations | register template (not an approval record) | `09_decisions/decision_register.md` | Template exists; entries must record actual status, approver and evidence; PATH_VERIFIED |

### UI/UX handover file locations

- Admin: `05_ui_ux/admin/BuildZync_Admin_Portal_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`
- Contractor: `05_ui_ux/contractor/BuildZync_Contractor_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`
- Owner: `05_ui_ux/owner/BuildZync_Owner_App_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`

**Publication boundary:** Local prototypes under `05_ui_ux/prototypes/` were excluded from the first staged documentation set while mock-auth/credential findings were under review. **Do not assume those prototype source files exist in the shared GitHub branch** until a separate, reviewed publication includes them. The corrected UI/UX handover Markdown files are separate from these source-code prototypes.

**Decision register note:** `09_decisions/decision_register.md` began as an empty template. Its existence is not evidence that any of the open policy questions below were resolved.

**Filename note:** Some `04_rules/` files were created before the latest Dev-log naming convention; replace any references to `devwork.md` / `workHistory.md` with `DevN_Task_worked.md` / `DevN_worked_History.md`. The exact filenames in `Dev_log/` take precedence.

## 3. Current working team ownership and coordination baseline

These are the team’s **working implementation assignments** reflected in the current coordination plan. They override conflicting historical *task ownership suggestions*, but **do not independently approve business policy, freeze a contract, or prove that work is complete**. Any change requiring formal approval must be recorded with evidence in `09_decisions/decision_register.md`.

| Area | Current working assignment |
|---|---|
| Database and ordered EF Core migrations | **Dev1 is sole schema/migration coordinator**; Dev2 may submit feature-owned entity/configuration proposals for Dev1 review. |
| Shared identity, Google OIDC, JWT, Admin MFA foundation | **Dev1**. |
| Draft → Tender → Agreement → ACTIVE backend | **Dev1**. |
| Active Project → Handover backend | **Dev2**. |
| Admin governance business APIs | **Dev2**; consumes Dev1 identity/data foundations. |
| Contractor Angular base/pre-active / PM Active + Supervisor | **Dev3 / Dev4**, same Contractor Angular application. |
| Owner Flutter base/pre-active / Owner Active | **Dev5 / Dev6**, same Flutter application. |
| Independent Admin Angular | **Dev7**. |
| Styling | Contractor/Admin Angular: **SCSS + CSS Design Tokens**; Flutter: Material 3 + ThemeData. |
| Milestone overlap | M0 foundational handoffs; **M1 + M4 + M7**, **M2 + M5 + M7**, **M3 + M6 + M7** overlap when specific dependencies are ready; M8 final acceptance. |

## 4. Maturity and decision labels

- **`SOURCE_RULE`:** supported by current corrected requirements or an explicitly recorded and approved decision; cite the governing source.
- **`DESIGN_PROPOSED`:** architecture/API/DB candidate; not yet proven as an accepted runtime contract.
- **`CONTRACT_READY`:** feature's exact DTO/status/permission/error conventions reviewed and frozen.
- **`OPEN_POLICY`:** an approval or rule is unresolved; do not invent a value or implement irreversible production action.
- **`FEATURE_GATED`:** designed/planned feature cannot be turned on until its missing business/security/UI acceptance conditions are approved.
- **`IMPLEMENTED_VERIFIED`:** actual merged implementation, real test evidence, and applicable integration checks exist. **Not asserted by this register.**

Known review areas include agreement confirmation evidence, invitation expiry/withdrawal, quote clarifications/version rules, Owner claim/payment proof thresholds, Supervisor assignment granularity, privacy/retention/export/deletion, and gated features. **An unpopulated decision register does not mean these are approved or resolved.** Check the controlling requirements and record unresolved items as `OPEN_POLICY` rather than guessing outcomes.

## 5. Register update template

When moving, approving, replacing, or freezing a source, add an entry like this and update the table above:

```markdown
### YYYY-MM-DD — [Document or contract ID]
- Old version / path:
- New version / exact relative path:
- Review/approval owner(s):
- Decision/contract maturity: SOURCE_RULE | DESIGN_PROPOSED | CONTRACT_READY | OPEN_POLICY | FEATURE_GATED
- Path verification: PATH_VERIFIED | PATH_TBD | PREPARED (record the verification basis)
- Affected Devs / API DTOs / migrations / statuses / tests:
- Review/PR reference (real link or `PENDING`):
- Archived old source path (if superseded):
```

**Never delete traceable old versions without an archive decision. Never mark `IMPLEMENTED_VERIFIED` based only on an MD/PDF or a mock screenshot.**

### 2026-11-26 — M2 core wire contract C1–C10
- Old version / path: API v2.4 register and OpenAPI ProblemDetails.errorCode
- New version / exact relative path: `02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Complete_Endpoint_Register.csv` and the same folder's OpenAPI `ProblemDetails.code`
- Review/approval owner(s): Dev1, under user-reported Dev3 and Dev5 delegation. Delegation evidence PENDING. No separate Dev3 or Dev5 signature.
- Decision/contract maturity: CONTRACT_READY for the limited rows named in DEC-M2-CORE-2026-11-26. Remaining M2 rows stay DESIGN_PROPOSED.
- Path verification: PATH_VERIFIED in this workspace on 2026-11-26
- Affected Devs / API DTOs / migrations / statuses / tests: Dev1, Dev3, Dev5. No migration.
- Review/PR reference (real link or `PENDING`): PENDING
- Archived old source path (if superseded): prior register cells remain in git history

### 2026-11-30 — M0-17 (`D1–D13`), M5-14 (`media_upload_intents`), M6-21 Tax/Rounding Policy & Schema Uniqueness (Migration 20)
- Old version / path: `OPEN_POLICY` placeholders in `LkrMinorUnits.cs`, overloaded `'intent://'` keys in `file_assets`, and `OPEN` rows in `docs/m0-17-approval-matrix.md` & `docs/database/proposals/2026-11-29-m5-14-*.md` / `2026-11-29-m6-21-*.md`
- New version / exact relative path: `09_decisions/decision_register.md` (`DEC-D1-D13-2026-11-30`, `DEC-M5-14-SCHEMA-2026-11-30`, `DEC-M6-21-POLICY-2026-11-30`, `DEC-M2-M6-UNIQUENESS-2026-11-30`) paired with `buildzync-backend-dotnet` Migration `20261130083011_AddM5MediaUploadIntentsM6FinanceAndUniqueConstraints` (`20` migrations, `100` tables, `300` foreign keys)
- Review/approval owner(s): Product Owner / Dev1 (user-authorized on `2026-11-30`)
- Decision/contract maturity: APPROVED for backend schema, LKR Commercial HalfUp rounding/tax rules, and `D1–D13` backend/shared boundaries; external binaries/credentials (`pgvector` `B13`, R2 `SecretAccessKey`, live LLM/OAuth providers) remain externally gated
- Path verification: PATH_VERIFIED in this workspace on `2026-11-30`
- Affected Devs / API DTOs / migrations / statuses / tests: Dev1, Dev2, Dev3–Dev7; Migration `20`; `M5SchemaGovernanceTests`, `M6SchemaGovernanceTests`, `M0FoundationTests`, `M0SchemaGovernanceTests`, `M004MigrationAcceptanceTests`, `M6MoneyIntegrityTests`
- Review/PR reference (real link or `PENDING`): `new-dev01` / Jira `BZSTD-26`, `BZSTD-83`, `BZSTD-104`, `BZSTD-127`
- Archived old source path (if superseded): prior `2026-11-29` `19`-migration / `99`-table baseline preserved in `M0FoundationTests` hash table and git history
