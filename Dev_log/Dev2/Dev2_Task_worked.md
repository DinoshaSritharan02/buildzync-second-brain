# Dev2 — Current Tasks

- இப்போது செய்யும் / waiting tasks மட்டும் இங்கே.
- முடிந்த task → `Dev2_worked_History.md`-க்கு நகர்த்தவும் (history-ல detail row இருக்கணும்).
- Status, branch, dependency, test result, **Jira key** சுருக்கமாக.
- Jira board: [BZSTD](https://saranjanofficialdev.atlassian.net) — domain Done keys unchanged; HTTP surface logged in History (2026-11-25/26).
- Updates are **milestone / task wise** only (no implementation-batch labels here).

| Task / Feature | Status | Jira | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|---|
| **M0-17** — First contract freeze with Dev1 | **COMPLETED** | — | `develop` (`#41`–`#63`, `#66`) | None | `Domain.Tests`: `336/336`; `Application.Tests`: `266/266` | Active/Admin contracts aligned and merged into `develop` |
| **M7-02** — Verification queue/decisions | **COMPLETED** | BZSTD-106 | `develop` (`#41`–`#63`, `#78`, `#20`, `#22`) | None | Included in backend & Admin `develop` integration | Verification endpoints & queue decisions merged |
| **M7-11** — Registry/settings/announcement live integrate | **COMPLETED** | BZSTD-115 | `develop` (`#41`–`#63`, `#66`, `#20`) | None | Included in backend & Admin `develop` | Live Admin governance endpoints integrated on `develop` |
| **M6-20** — Three-surface integrate | **COMPLETED** | BZSTD-103 | `develop` (`#63`, `#66`, `#43`, `#45`, `#83`) | None | Cross-app M6 parity merged (`#66`, `#43`, `#45`) | Claims, variations, documents, procurement integrated |
| **M5-13** — ACTIVE Supervisor→PM→Owner integrate | **COMPLETED** | BZSTD-82 | `develop` (`#63`, `#66`, `#43`, `#45`, `#81`) | None | Post-active RBAC & execution fixes merged (`#66`, `#81`) | Live Supervisor → PM → Owner loop integrated |
| **M4-10** — Auth Owner overview integrate | **COMPLETED** | BZSTD-68 | `develop` (`#41`–`#63`, `#33` Flutter, `#66`) | None | Verified across backend & Owner Flutter `develop` | Authenticated Owner planning/progress overview complete |

### Last completed (see History)

- All Dev2 Active Project & Admin backend PRs (`#36`, `#41`, `#44`, `#47`, `#50`, `#52`, `#57`, `#59`, `#63`, plus post-active fixes in `#66`, `#81`, `#82`) merged into `buildzync-backend-dotnet` `develop`.
- All Dev2 milestones (`M0-08..10`, `M0-17`, `M4`, `M5`, `M6`, `M7`, `M8`) completed and integrated across Backend, Admin, Contractor, and Flutter `develop` branches.
- No active or waiting Dev2 tasks remain.

### Next actions

- None — all Dev2 tasks are finished and logged in `Dev2_worked_History.md`.

### Rules reminder (Dev2)

- Second Brain first; no auto Commit/PR until asked
- Team TFM now **.NET 10** (aligned with `develop`); no Auth duplication; no ACTIVE bypass; Dev2 does not own EF migration authorship
- No premature COMPLETE; final handover immutable; LKR minor units
- Procurement: EF entity classes + `*Behavior` records (not duplicates)
- Synthetic fixture HTTP ≠ production Auth / ≠ M7-11 Done
