# Dev2 — Completed Work History

- Merge / complete ஆன வேலைகளை தேதிவாரியாகச் சேர்க்கவும்.
- PR அல்லது commit reference மற்றும் test result குறிப்பிடவும்.
- Merge/test ஆகாத வேலையை Completed என்று எழுத வேண்டாம்.
- இது Dev2 செய்த வேலையின் “database” — ஒவ்வொரு task-ம் தனி row.

### Push / branch reality (as of 2026-11-22)

| Ref | What it contains | PR |
|---|---|---|
| `origin/dev2` @ `2bede01` | Full Dev2 stack + merge `develop` (.NET 10) + Procurement EF/`*Behavior` conflict fix + SDK note | **PR `dev2` → `develop`** opened / in progress |
| Prior: `5e8ac3b` | Merge commit `develop` into `dev2` (conflict markers cleared) | — |
| Prior: `c8aef1e` | Foundation restore after accidental wipe; stack through M7-03..06 / M8 | — |

### Jira sync — BuildZync standard

- Site: `saranjanofficialdev.atlassian.net` · Project **BZSTD**
- Completed slices → **Done** (26 keys); wait → **To Do**: BZSTD-106, 115, 103, 82, 68
- Mapping: M0-08→17, M0-09→18, M0-10→19, M4-01→59, M4-02→60, M4-03→61, M4-04→62, M4-08→66, M5-01→70 … M5-05→74, M6-01→84, M6-02→85, M6-04→87, M6-05→88, M6-08→91, M6-09→92, M6-12→95, M6-16→99, M8-01→116, M8-04→119, M7-03→107, M7-04→108, M7-05→109, M7-06→110

---

| Date | Completed Task | PR / Commit | Tests | What was done (detail) |
|---|---|---|---|---|
| **2026-11-19** | **net8.0 retarget** (shared TFM) | Later superseded by develop .NET 10; was on `7b8f2b6` | Covered at push | Temporary Dev2 net8 pin; **superseded 2026-11-22** when merging `develop` (.NET 10). |
| **2026-11-19** | **M0-08** — Active Project provisional contracts + `/v1/active` skeletons | On `origin/dev2` (via stack → `2bede01`) | Included in suite | `ActiveProjectSnapshotDto` + summaries; `ActiveProjectEndpointExtensions` 501; **not frozen** OpenAPI. |
| **2026-11-19** | **M0-09** — Admin Governance provisional contracts + `/v1/admin` skeletons | On `origin/dev2` → `2bede01` | Included | Admin registry/dashboard DTOs; 501 skeletons; MFA-gated Admin projection policy. |
| **2026-11-19** | **M0-10** — Synthetic ACTIVE fixture (Auth-independent) | On `origin/dev2` → `2bede01` | Included | Synthetic fixture + fake read client; **not** production Auth / ACTIVE bypass. |
| **2026-11-19** | **M4-01** — WBS hierarchy + dependency validation | On `origin/dev2` → `2bede01` | `WbsHierarchyValidatorTests` | Auth-independent hierarchy validators. |
| **2026-11-19** | **M4-02** — Task + milestone lifecycle | On `origin/dev2` → `2bede01` | Task/Milestone lifecycle tests | Assignment, transitions, progress, stale revision, audit. |
| **2026-11-19** | **M4-03** — Staff invite/assignment + Supervisor scope | On `origin/dev2` → `2bede01` | `SupervisorProjectScopePolicyTests` | Staff invite/assignment; assigned-project scope. |
| **2026-11-19** | **M4-04** — Role-scoped planning projections | On `origin/dev2` → `2bede01` | `RoleScopedPlanningProjectionPolicyTests` | PM wages/rates; strip private fields for others. |
| **2026-11-19** | **M4-08** — Forecast-ready snapshots | On `origin/dev2` → `2bede01` | `TaskForecastSnapshotTests` | Snapshot integrity; AI/forecast gated off. |
| **2026-11-19** | **M5-01** — Daily site log + attendance | On `origin/dev2` → `2bede01` | `DailySiteReportServiceTests` | Draft/submit; workers = records only. |
| **2026-11-19** | **M5-02** — Evidence media + private object access | On `origin/dev2` → `2bede01` | `EvidenceMediaServiceTests` | Upload intent; private grants; no public URL leak. |
| **2026-11-19** | **M5-03** — Daily report review / publish | On `origin/dev2` → `2bede01` | `DailyReportReviewServiceTests` | Reviewed ≠ Published; stale version. |
| **2026-11-19** | **M5-04** — Owner published-only projections | On `origin/dev2` → `2bede01` | `OwnerPublishedProjectionPolicyTests` | Unpublished never appear; strip PM-internal costs. |
| **2026-11-19** | **M5-05** — Task-linked Flag Issue | On `origin/dev2` → `2bede01` | `TaskQualityIssueServiceTests` | Flag → rectify → re-publish; no snag module. |
| **2026-11-19** | **M6-01** — Material request / PM approval / PO lifecycle | On `origin/dev2` → `2bede01` | `ProcurementLifecycleTests` | External vendor = records only (no portal). |
| **2026-11-19** | **M6-02** — Supervisor-attested GRN + qty exceptions | On `origin/dev2` → `2bede01` | `GoodsReceiptServiceTests` | Assigned Supervisor only; short/over/damaged. |
| **2026-11-19** | **M6-04** — Workforce/machinery/attendance ledger | On `origin/dev2` → `2bede01` | `WorkforceLedgerServiceTests` | Private rates; role-scoped ledger projections. |
| **2026-11-19** | **M6-05** — Documents/drawings upload + PM publish | On `origin/dev2` → `2bede01` | `DocumentServiceTests` | Upload ≠ Publish; published-only download ACL. |
| **2026-11-19** | **M6-08** — Milestone/variation claims + Owner decision | On `origin/dev2` → `2bede01` | `ClaimServiceTests` | Record-only; no in-app money transfer. |
| **2026-11-19** | **M6-09** — External payment proof + reconcile | On `origin/dev2` → `2bede01` | `PaymentProofServiceTests` | Proof ≠ receipt; partials; reconcile. |
| **2026-11-19** | **M6-12** — Variation exact-version Owner decision | On `origin/dev2` → `2bede01` | `VariationServiceTests` | Once-only baseline; stale version blocked. |
| **2026-11-19** | **M6-16** — Project chat + outbox | On `origin/dev2` → `2bede01` | `ProjectChatServiceTests` | Membership-scoped; append-only; idempotent outbox. |
| **2026-11-19** | **M8-01** — Versioned handover package | On `origin/dev2` → `2bede01` | `HandoverServiceTests` | Upload ≠ Publish; Owner published-only. |
| **2026-11-19** | **M8-04** — Handover → Completed gates | On `origin/dev2` → `2bede01` | `ProjectCompletionServiceTests` | No premature COMPLETE; final lock + audit. |
| **2026-11-19** | **M7-04** — Admin registry + metadata dashboard | On `origin/dev2` → `2bede01` | Admin registry/projection tests | Metadata-only; HTTP 501 pending M7-11. |
| **2026-11-19** | **M7-05** — Announcements + immutable audit views | On `origin/dev2` → `2bede01` | Announcement/audit tests | Draft→publish; withdraw; append-only audit. |
| **2026-11-19** | **M7-06** — Admin settings + policy versioning | On `origin/dev2` → `2bede01` | `AdminSettingsServiceTests` | Exact `row_version`; FEATURE_GATED keys. |
| **2026-11-20** | **M7-03** — User/org suspend/reactivate | On `origin/dev2` (via `c8aef1e` → `2bede01`) | Included in **273** then **293** | `AdminUserOrgGovernanceService`; BZSTD-107 Done. |
| **2026-11-20** | **dev2 foundation restore** | `c8aef1e` on `origin/dev2` | Build + **273/273** | Accidental wipe restored (`sln`/csproj/gitignore); dropped tracked bin/obj. |
| **2026-11-22** | **Merge `develop` → `dev2`** + conflict resolve | `5e8ac3b` then tip `2bede01` | Full suite **293/293 PASS** | Took develop .NET 10 / OpenAPI / EF; cleared markers; aligned Procurement EF entities with Dev2 `*Behavior` services (not duplicate types). Installed SDK **10.0.404 win-x64**. |

### Intentionally NOT done by Dev2 yet

| Task | Why noted |
|---|---|
| **M0-17** | First contract freeze with Dev1 — waiting Dev1 identity/DB baseline |
| M7-02 / M7-11 / shared integrate / AI-gated | M7-02 needs Dev1 identity/schema; M7-11 needs Dev7; Admin field allowlist OPEN_POLICY BRD-O06 |
| M4-10 / M5-13 / M6-20 | Multi-dev real Auth/session E2E |
