# BuildZync Second Brain

**Shared documentation and coordination repository for BuildZync (Dev1–Dev7).** This repository collects project requirements, architecture proposals, contracts, design handovers, workflows, engineering rules, milestone planning, decision records, and developer logs. It is **not** an application source repository or evidence of deployed/verified features.

## Start here

1. Read [00_START_HERE.md](00_START_HERE.md) for the exact developer and AI-agent startup workflow.
2. Read [SOURCE_OF_TRUTH.md](SOURCE_OF_TRUTH.md) for authoritative references, document maturity, current working ownership, and unresolved decision boundaries.
3. Read [04_rules/AGENTS.md](04_rules/AGENTS.md) and [04_rules/README.md](04_rules/README.md) before implementing changes.
4. Select your task's relevant BRD/URS, API/DB contract, architecture, UI/UX, workflow, and test reference. Do not assume every document marked *Final* is formally approved or implemented.
5. Check your three files in `Dev_log/DevN/` and record actual dependencies, work, PRs, test evidence, and change requests.

## Project repositories and ownership

| Repository | Application / purpose | Assigned developers |
|---|---|---|
| `buildzync-second-brain` | Shared project knowledge and coordination | Dev1–Dev7 |
| `buildzync-backend-dotnet` | .NET shared backend API, Auth foundations, coordinated DB/EF migrations | Dev1–Dev2 |
| `buildzync-web-contractor` | Contractor/PM Angular web app with restricted Site Supervisor workspace | Dev3–Dev4 |
| `buildzync-mobile-flutter` | Owner Flutter application | Dev5–Dev6 |
| `buildzync-web-admin` | Separate Admin Angular web app | Dev7 |

Dev1 coordinates the canonical database schema and ordered EF Core migrations. Dev2 may propose feature-owned entity/configuration changes for Dev1 review. For detailed handoffs and dependent work, follow [00_START_HERE.md](00_START_HERE.md).

## Documentation map

| Location | Contents |
|---|---|
| `01_brd/` | Corrected Master BRD and Owner, Contractor/Supervisor, Admin URS |
| `02_architecture/` | Overall solution, backend, Angular, Flutter, API v2.4 and other design references |
| `03_contracts/` | API, database, authentication, permissions and shared-state contracts |
| `03_er/database-v3.2/` | Proposed database/ER v3.2 design and diagrams; **not proof of applied migrations** |
| `04_rules/` | Global and platform engineering, Git workflow and AI-agent instructions |
| `05_ui_ux/` | Corrected UI/UX handover Markdown files; local prototypes may be excluded from publication |
| `06_workflows/` | Tender, agreement, active project, handover, governance and AI workflows |
| `07_testing/` | Test strategies and proposed cases; **not proof of tests executed** |
| `08_team_coordination/milestones/` | Nine-milestone parallel development and test-planning document |
| `09_decisions/` | Decision-register template; `APPROVED` requires real approver/evidence |
| `Dev_log/Dev1/` through `Dev_log/Dev7/` | Current tasks, verified work histories and cross-developer requests |
| `99_archive/` | Retained history, superseded materials and documented import conflicts |
| `workspace-setup/` | Optional workspace-level agent and sync helpers |

## Authority and evidence rules

- An approved product decision and corrected BRD/URS govern business scope, roles and restrictions.
- Feature interfaces become binding only after their relevant contracts are reviewed and explicitly frozen.
- Architecture, workflow, UI/UX, and DB/API designs may still be proposed. `PATH_VERIFIED` means **file location checked**, not approved or implemented.
- Only code, merged migrations, test output and review evidence establish implementation status. Do not claim tests, approvals or integrations that have not occurred.
- Record unresolved business or security rules as `OPEN_POLICY` or `FEATURE_GATED`; AI agents cannot approve them.

## Prototype publication and security

The local Angular and Flutter prototype source trees under `05_ui_ux/prototypes/` were **excluded from the initial staged documentation set** while potential mock-auth/credential references were being reviewed. They are not guaranteed to be available in the shared branch. Only publish them after separate security and confidentiality review; never commit real secrets, keys, tokens, or private user data.

## Contribution workflow

- Work in the correct repository and developer assignment. Review upstream dependencies before modifying shared root files.
- For the four application repositories, follow the agreed `dev1`–`dev7` → `develop` review workflow. This Second Brain repository uses documentation branches reviewed against its current target branch (`main` at initial setup); verify the target each time.
- Before changing a source-of-truth reference, validate its real relative path and preserve the document's approval/maturity status.
- Update the relevant `Dev_log/DevN/` records with changed files, unresolved issues, test evidence and PR/SHA when those actually exist.
- Do not automatically commit, push, merge, or delete historical documents. Obtain review and protect confidential information.

**First entry point:** [00_START_HERE.md](00_START_HERE.md). **Canonical reference register:** [SOURCE_OF_TRUTH.md](SOURCE_OF_TRUTH.md).
