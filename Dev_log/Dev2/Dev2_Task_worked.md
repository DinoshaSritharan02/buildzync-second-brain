# Dev2 — Current Tasks

- இப்போது செய்யும் / waiting tasks மட்டும் இங்கே.
- முடிந்த task → `Dev2_worked_History.md`-க்கு நகர்த்தவும் (history-ல detail row இருக்கணும்).
- Status, branch, dependency, test result, **Jira key** சுருக்கமாக.
- Jira board: [BZSTD](https://saranjanofficialdev.atlassian.net) — domain Done keys unchanged; HTTP surface logged in History (2026-11-25/26).
- Updates are **milestone / task wise** only (no implementation-batch labels here).

| Task / Feature | Status | Jira | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|---|
| **M0-17** — First contract freeze with Dev1 | **Waiting** | — | — | Dev1 identity/DB | Not Run | Do not invent Auth/DB; Active/Admin HTTP still provisional |
| **M7-02** — Verification queue/decisions | **Waiting** | BZSTD-106 | — | Dev1 identity/MFA/schema | Not Run | Blocker on Jira |
| **M7-11** — Registry/settings/announcement live integrate | **Waiting** | BZSTD-115 | — | Dev1 MFA + Dev7 | Not Run | Domain + **synthetic Admin HTTP** ready on `dev2`; real session/MFA integrate still open |
| **M6-20** — Three-surface integrate | **Waiting** | BZSTD-103 | — | Dev2+Dev4+Dev6 | Not Run | Multi-dev E2E against real Auth |
| **M5-13** — ACTIVE Supervisor→PM→Owner integrate | **Waiting** | BZSTD-82 | — | Dev2+Dev4+Dev6 | Not Run | Real sessions |
| **M4-10** — Auth Owner overview integrate | **Waiting** | BZSTD-68 | — | Dev2+Dev6 | Not Run | Real membership / JWT |

### Last completed (see History)

- Stack on **`dev2` @ `fd51151`** (Saranjan-Dev) — HTTP tip `f1d3be3` + merge `develop` (Identity/session) conflict resolve
- Domain M0/M4/M5/M6/M7/M8 Done slices **plus** Active Project + Admin **HTTP** (synthetic fixtures): detail GETs, remaining mutations, COMPLETE readiness, quality evidence links, outbox enqueue — see History **2026-11-25** and **2026-11-26**
- Tests @ HTTP tip / post-merge build: **Domain 231 + Application 194 + Integration 329 passed** (10 Integration skipped = Postgres gated)
- Remaining solo blockers: wait/shared integrate only (**M0-17, M7-02, M7-11, M4-10, M5-13, M6-20**); optional thin gaps (WBS write HTTP, RFI, AI) not started
- PR **#32** `dev2` → `develop`: conflicts resolved (`fd51151`); refresh mergeability on GitHub

### Next actions

1. Wait Dev1 / Dev7 / multi-dev for M0-17, M7-02, M7-11, M4-10, M5-13, M6-20
2. Keep PR #32 review feedback loop; no Auth/MFA invention on Dev2
3. Push this Dev2 log sync to `buildzync-second-brain` `dev-2` when asked

### Rules reminder (Dev2)

- Second Brain first; no auto Commit/PR until asked
- Team TFM now **.NET 10** (aligned with `develop`); no Auth duplication; no ACTIVE bypass; Dev2 does not own EF migration authorship
- No premature COMPLETE; final handover immutable; LKR minor units
- Procurement: EF entity classes + `*Behavior` records (not duplicates)
- Synthetic fixture HTTP ≠ production Auth / ≠ M7-11 Done
