# BuildZync — Second Brain

**Repository purpose:** Shared product requirements, solution architecture, implementation contracts, engineering rules, workflows, testing references, decisions, and Dev1–Dev7 coordination records.

**This repository is documentation and coordination, not application source code.** Application code, executed migrations, API implementations, and CI/test evidence live in their respective application repositories.

## Start here

1. **New developer or AI coding agent:** Read [`00_START_HERE.md`](00_START_HERE.md).
2. **Which document/version should be used?** Check [`SOURCE_OF_TRUTH.md`](SOURCE_OF_TRUTH.md).
3. **Before modifying code:** Read the relevant `04_rules/` file, relevant `03_contracts/`, applicable requirements/workflows, and current developer logs. Confirm the actual application repository state.

## Second Brain folder guide

| Path | Purpose |
|---|---|
| `01_brd/` | Master BRD and Owner, Contractor/Supervisor, Admin requirements. |
| `02_architecture/` | Overall, backend, frontend, database-flow, non-functional and technology architectures. |
| `03_contracts/` | API, database, authentication, permissions and shared-status contracts. |
| `04_rules/` | Global, per-platform, Git and AI-agent engineering rules. |
| `05_ui_ux/` | UI/UX handovers, screen specifications and prototype references. |
| `06_workflows/` | Tender, active execution, governance, AI and cross-app journeys. |
| `07_testing/` | Test strategy, case catalog, traceability and integration references. |
| `08_team_coordination/` | Developer ownership, shared-file reviews, milestone plan and handoffs. |
| `Dev_log/Dev1/` ... `Dev_log/Dev7/` | Each developer's current work, completed history and change requests. |
| `09_decisions/` | Approved, proposed and unresolved product/technical decisions. |
| `99_archive/` | Superseded references, retained for traceability only. |

> **Folder status:** The layout above is the agreed *target structure*. A folder's listing here does not assert that every file has already been copied into this repository. Use `SOURCE_OF_TRUTH.md` and check the real directory tree.

## Application repositories (separate from Second Brain)

```text
buildzync-workspace/
├── buildzync-second-brain/     # This repository
├── buildzync-backend-dotnet/   # Dev1 + Dev2
├── buildzync-web-contractor/  # Dev3 + Dev4; PM + restricted Supervisor
├── buildzync-web-admin/       # Dev7
└── buildzync-mobile-flutter/  # Dev5 + Dev6; Owner
```

## Architecture and responsibility snapshot

- **Three client applications:** Owner Flutter, Contractor/PM + restricted Supervisor Angular, separate Admin Angular.
- **One shared backend:** ASP.NET Core modular monolith, with PostgreSQL as the primary system of record.
- **Dev1:** Entire database design/migration coordination, common identity/authentication/MFA foundation, draft-to-agreement backend, and related AI.
- **Dev2:** Active-project-to-handover backend, Admin governance business APIs, and related AI. Dev2 can propose database mappings; Dev1 coordinates shared EF migrations.
- **Dev3 / Dev4:** Contractor Angular base and pre-active / active PM + Supervisor features respectively.
- **Dev5 / Dev6:** Flutter base and pre-active / active Owner features respectively.
- **Dev7:** Independent Admin Angular application.

## Delivery rules

- **M0:** Shared foundations. **M1 + M4 + M7** may proceed in parallel when their specific foundations/contracts are available; subsequent feature milestones also overlap. Milestone numbers are acceptance checkpoints, **not a blanket coding start lock**.
- Auth-independent module work may use **typed mocks and synthetic ACTIVE-project fixtures in dev/test only**. Real role/security/API/database integration is required before `INTEGRATED` or `ACCEPTED`.
- Use **SCSS + CSS Design Tokens** for Angular and Flutter Material 3 + ThemeData for Owner mobile; no selected Tailwind/Bootstrap baseline.
- Keep **only verified** test, merge, and deployment results in developer records. Do not put credentials, secrets or actual customer-sensitive data into Second Brain.

## Updating this repository

1. Check `SOURCE_OF_TRUTH.md` for the current reference and any `OPEN` decision.
2. Submit a small reviewed documentation change; do not silently replace an authoritative reference.
3. Update version/path/status in `SOURCE_OF_TRUTH.md` whenever a replacement is approved or a file is moved.
4. Developers update **their own** `Dev_log/DevN/` files and cross-developer change requests; application code is changed in the relevant application repository.

**Note:** Design and planning documents are not proof that their proposed APIs, 98-table schema, 14 AI features, or tests are implemented. Inspect the source repositories and execution evidence.
