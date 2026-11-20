# Dev2 — Completed Work History

- Merge / complete ஆன வேலைகளை தேதிவாரியாகச் சேர்க்கவும்.
- PR அல்லது commit reference மற்றும் test result குறிப்பிடவும்.
- Merge/test ஆகாத வேலையை Completed என்று எழுத வேண்டாம்.
- இது Dev2 செய்த வேலையின் “database” — ஒவ்வொரு task-ம் தனி row.

### Push / branch reality (as of 2026-11-20)

| Ref | What it contains | PR |
|---|---|---|
| `origin/dev2` @ `7b8f2b6` | M0-08/09/10 + `net8.0` + M4-01..04/08 + M5-01..05 + M6-01 + M6-02 | **PR NOT_CREATED / NOT_MERGED** into `develop` |
| Local `feature/m7-03-user-org-governance` | M6-04..05 + M6-08..09 + M6-12 + M6-16 + M8-01 + M8-04 + M7-03..06 (uncommitted on `7b8f2b6`) | Not pushed |

### Jira sync (2026-11-20) — BuildZync standard

- Site: `saranjanofficialdev.atlassian.net` · Project **BZSTD**
- Completed slices → status **Done** + progress comment (git/tests/notes)
- Wait/blocked → left **To Do** + blocker comment: BZSTD-106, 115, 103, 82, 68
- Mapping: M0-08→17, M0-09→18, M0-10→19, M4-01→59, M4-02→60, M4-03→61, M4-04→62, M4-08→66, M5-01→70 … M5-05→74, M6-01→84, M6-02→85, M6-04→87, M6-05→88, M6-08→91, M6-09→92, M6-12→95, M6-16→99, M8-01→116, M8-04→119, M7-03→107, M7-04→108, M7-05→109, M7-06→110

---

| Date | Completed Task | PR / Commit | Tests | What was done (detail) |
|---|---|---|---|---|
| **2026-11-19** | **net8.0 retarget** (shared TFM) | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | Covered by full suite at push time | All src+test csproj → `net8.0`; removed net10 OpenApi package; added `global.json` roll-forward. **Dev1 ACK still pending** (see Change_Request). |
| **2026-11-19** | **M0-08** — Active Project provisional contracts + `/v1/active` skeletons | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | Included in push suite | `ActiveProjectSnapshotDto` + related summaries; `ActiveProjectEndpointExtensions` 501 skeletons; **not frozen** OpenAPI. |
| **2026-11-19** | **M0-09** — Admin Governance provisional contracts + `/v1/admin` skeletons | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | Included in push suite | Admin registry/dashboard DTOs; `AdminGovernanceEndpointExtensions` 501 skeletons; MFA-gated Admin projection policy. |
| **2026-11-19** | **M0-10** — Synthetic ACTIVE fixture (Auth-independent) | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | Included in push suite | `ActiveProjectSyntheticFixture` / `SyntheticFixtureIds` / `FakeActiveProjectReadClient`; **not** production Auth or ACTIVE bypass. |
| **2026-11-19** | **M4-01** — WBS hierarchy + dependency validation | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | Domain: `WbsHierarchyValidatorTests` | Work package / milestone / task hierarchy validators; Auth-independent (Dev4 unblock). |
| **2026-11-19** | **M4-02** — Task + milestone lifecycle | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `TaskLifecycleServiceTests`, `MilestoneLifecycleServiceTests` | Assignment, transitions, progress, stale revision, audit; milestone state machine + progress aggregation. |
| **2026-11-19** | **M4-03** — Staff invite/assignment + Supervisor project scope | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `SupervisorProjectScopePolicyTests` | `StaffInviteService` / `StaffAssignmentService`; Supervisor assigned-project scope (Auth-independent). |
| **2026-11-19** | **M4-04** — Role-scoped planning projections | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `RoleScopedPlanningProjectionPolicyTests` | PM may see wages/rates/costs; Supervisor/Owner/Admin payloads strip private commercial fields; leakage detector. |
| **2026-11-19** | **M4-08** — Forecast-ready snapshots | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `TaskForecastSnapshotTests` | Snapshot integrity + baseline compare; **AI/forecast capability gated off**. |
| **2026-11-19** | **M5-01** — Daily site log + attendance | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `DailySiteReportServiceTests` | Draft/update/submit; attendance; headcount match; workers = records only (no login / no `UserId`). |
| **2026-11-19** | **M5-02** — Evidence media + private object access | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `EvidenceMediaServiceTests` | Upload intent, validation, private grants; no public URL leak; retry without false submit. |
| **2026-11-19** | **M5-03** — Daily report review / publish | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `DailyReportReviewServiceTests` | PM review/return/publish; **Reviewed ≠ Published**; stale version / re-review. |
| **2026-11-19** | **M5-04** — Owner published-only projections | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `OwnerPublishedProjectionPolicyTests` | Task/progress/evidence/daily-report; unpublished never appear; PM-internal wages/rates/costs stripped. |
| **2026-11-19** | **M5-05** — Task-linked Flag Issue | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `TaskQualityIssueServiceTests` | Flag → rectify → re-publish → re-inspect; **no snag module**; Owner close only. |
| **2026-11-19** | **M6-01** — Material request / PM approval / PO lifecycle | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `ProcurementLifecycleTests` | External vendor/supplier = records only (no supplier portal). |
| **2026-11-19** | **M6-02** — Supervisor-attested GRN + qty exceptions | On `origin/dev2` `7b8f2b6` — **PR NOT_CREATED** | `GoodsReceiptServiceTests` (suite was **134/134** at push) | Assigned Supervisor only; short/over/damaged; stock adj = accepted qty; PM resolve ≠ physical attest. |
| **2026-11-19** | **M6-04** — Workforce/machinery/attendance ledger + private labour rates | Local on `feature/m6-05-documents` (was `feature/m6-04-workforce-ledger`) — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **163/163** | `WorkforceLedgerService`; private rates; machinery hire; role-scoped ledger projections (PM only sees wages/rates). |
| **2026-11-19** | **M6-05** — Documents/drawings upload, revision, PM publish, access-filtered download, Owner ack | Local on `feature/m6-08-claims` (was `feature/m6-05-documents`) — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **176/176** | `DocumentService` / `DocumentAccessPolicy`; **Upload ≠ Publish**; prior revisions immutable; Owner/Supervisor published-only download; Admin forbidden; Owner acknowledgement. |
| **2026-11-19** | **M6-08** — Milestone/variation claims + Owner decision (record-only) | Local on `feature/m6-09-payment-proof` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **186/186** | `ClaimService`; eligible amounts; duplicate source blocked; Owner approve/reject; revision after reject; no in-app money transfer. |
| **2026-11-19** | **M6-09** — External payment proof + PM verify + reconcile | Local on `feature/m6-12-variations` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **194/194** | `PaymentProofService`; **Proof ≠ receipt**; partials; duplicate `payment_ref`; reconcile after verified receipts+allocations. |
| **2026-11-19** | **M6-12** — Variation draft → PM proposal → exact-version Owner decision → once-only baseline | Local on `feature/m6-16-project-chat` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **201/201** | `VariationService`; stale version / unauthorized approval / duplicate baseline post blocked. |
| **2026-11-19** | **M6-16** — Project chat + membership + append-only msgs/outbox | Local on `feature/m8-01-handover` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **209/209** | `ProjectChatService` / `NotificationOutboxService`; cross-project denial; append-only; ordered; idempotent outbox. |
| **2026-11-19** | **M8-01** — Versioned handover package + PM publish + Owner projections | Local on `feature/m8-04-complete` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | Included in **217/217** | `HandoverService`; Upload ≠ Publish; Owner return → revision; private ObjectKeys denied. |
| **2026-11-19** | **M8-04** — Handover → Completed (milestones/issues/finance gates) | Local branch `feature/m8-04-complete` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | `dotnet test BuildZync.sln` **217/217 PASS** | `ProjectCompletionService`; no premature COMPLETE; milestones Accepted + issues closed + finance cleared; final handover `IsFinalLocked`; append-only completion audit. |
| **2026-11-19** | **M7-04** — Admin project registry + dashboard metadata-only + search/pagination | Local branch `feature/m7-04-admin-registry` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | `dotnet test BuildZync.sln` **238/238 PASS** | `AdminProjectRegistryService` bounded page (max 50); district/lifecycle/search filters; MFA-gated dashboard aggregates; quote/wage/Vault/chat/finance denied; projection leakage tests; HTTP still 501 pending MFA + M7-11. |
| **2026-11-19** | **M7-05** — Announcement publishing, moderation/configuration + immutable audit views | Local branch `feature/m7-05-announcements` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | `dotnet test BuildZync.sln` **251/251 PASS** | `AdminAnnouncementService` draft→validate→publish; payload immutable after publish; idempotent delivery retry (no double-broadcast); withdraw moderation; `AdminAuditViewService` append-only history; projection leakage tests. |
| **2026-11-19** | **M7-06** — Admin settings + operational policy edit with audit/version control | Local branch `feature/m7-06-admin-settings` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | `dotnet test BuildZync.sln` **263/263 PASS** | `AdminSettingsService` create/update/deactivate with exact `row_version`; stale → `ADM_STALE_VERSION`; unauthorized writes denied; privilege escalation + Supplier Portal keys FEATURE_GATED; template token escaping; audit events. |
| **2026-11-20** | **M7-03** — User/org suspend/reactivate + scoped platform role policies | Local branch `feature/m7-03-user-org-governance` — **UNCOMMITTED / NOT PUSHED** — **PR NOT_CREATED** | `dotnet test BuildZync.sln` **273/273 PASS** | `AdminUserOrgGovernanceService` + `PlatformRoleScopePolicy`; self-suspend denied; unauthorized/no-MFA/suspended-admin denied; invalid targets; verification≠reactivation (QA-STATE-01); session revoke on suspend; directory projections. |

### Intentionally NOT done by Dev2 yet

| Task | Why noted |
|---|---|
| **M0-17** | First contract freeze with Dev1 — waiting Dev1 identity/DB baseline |
| M7-02 / M7-11 / shared integrate / AI-gated | M7-02 needs Dev1 identity/schema; M7-11 needs Dev7; Admin field allowlist OPEN_POLICY BRD-O06 |
