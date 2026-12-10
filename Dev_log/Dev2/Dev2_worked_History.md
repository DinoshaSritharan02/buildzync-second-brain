# Dev2 — Completed Work History

- Merge / complete ஆன வேலைகளை தேதிவாரியாகச் சேர்க்கவும்.
- PR அல்லது commit reference மற்றும் test result குறிப்பிடவும்.
- Merge/test ஆகாத வேலையை Completed என்று எழுத வேண்டாம்.
- இது Dev2 செய்த வேலையின் “database” — ஒவ்வொரு task-ம் தனி row.
- **Milestone / Jira task wise** மட்டும் — implementation batch labels இங்கே எழுத வேண்டாம்.

### Push / branch reality (as of 2026-11-26)

| Ref | What it contains | PR |
|---|---|---|
| Local / `origin/dev2` tip **`fd51151`** | Merge `origin/develop` into `dev2` — resolved **27 add/add** conflicts by keeping Dev2 Active/Admin HTTP; brought Dev1 Identity/session work onto the branch | [PR #32](https://github.com/DinoshaSritharan02/buildzync-backend-dotnet/pull/32) `dev2` → `develop` |
| HTTP feature tip **`f1d3be3`** | Active/Admin synthetic HTTP extensions: detail GETs, remaining mutations, COMPLETE readiness, quality evidence bind/link, outbox enqueue, Admin configure/validate/deactivate | Included in PR #32 |
| Prior tip `b7710ca` | Earlier Active/Admin HTTP through COMPLETE / outbox list-retry / forecast create / ledger / chat open-join-revise / invite accept-revoke / announcement withdraw+delivery retry | Superseded by `f1d3be3` |
| Prior tip `ee07439` | DI/workspace fixture include fix (CS0246 CI) | — |
| Prior tip `2bede01` (2026-11-22) | Domain M0/M4/M5/M6/M7/M8 Done + merge `develop` (.NET 10) | Earlier PR body |

### Suite @ tip (HTTP work verified)

- Post-`f1d3be3` / pre-merge check: **Domain 231 + Application 194 + Integration 329 passed** (10 Integration skipped = Postgres acceptance gated)
- Post-`fd51151` merge: API **build green** (0 warnings/errors)
- Auth: synthetic header `X-BuildZync-Synthetic-UserId` until Dev1 JWT / M7-11 MFA

### Jira sync — BuildZync standard

- Site: `saranjanofficialdev.atlassian.net` · Project **BZSTD**
- Domain slices already **Done** (26 keys); wait → **To Do**: BZSTD-106, 115, 103, 82, 68
- Mapping: M0-08→17, M0-09→18, M0-10→19, M4-01→59, M4-02→60, M4-03→61, M4-04→62, M4-08→66, M5-01→70 … M5-05→74, M6-01→84, M6-02→85, M6-04→87, M6-05→88, M6-08→91, M6-09→92, M6-12→95, M6-16→99, M8-01→116, M8-04→119, M7-03→107, M7-04→108, M7-05→109, M7-06→110
- **Note:** HTTP delivery below is Dev2 API surface on already-Done domain keys — **not** a claim that M7-11 / M0-17 / multi-dev integrate are Done.

---

| Date | Completed Task | PR / Commit | Tests | What was done (detail) |
|---|---|---|---|---|
| **2026-12-09** | **Dev2 Final Completion (`M0-17`, `M4-10`, `M5-13`, `M6-20`, `M7-02`, `M7-11`, `M8` Post-Active Integration)** | `buildzync-backend-dotnet` `develop` (`#36`, `#41`, `#44`, `#47`, `#50`, `#52`, `#57`, `#59`, `d3f9d4b` / `#63`, `61df579` / `#66`, `19b74ba` / `#81`, `4f833bb` / `#82`) | `BuildZync.sln` build clean; `Domain.Tests`: `336/336`; `Application.Tests`: `266/266` | Merged all Dev2 Active Project and Admin governance HTTP modules to `develop`, integrated with live auth/PostgreSQL across Owner Flutter (`#33`, `#43`), Contractor Web (`#45`), and Admin Web (`#20`), resolved post-active RBAC/handover defects (`#66`), WBS task assignee resolution (`#81`), and supervisor invite activation links (`#82`). |
| **2026-11-19** | **net8.0 retarget** (shared TFM) | Later superseded by develop .NET 10; was on `7b8f2b6` | Covered at push | Temporary Dev2 net8 pin; **superseded 2026-11-22** when merging `develop` (.NET 10). |
| **2026-11-19** | **M0-08** — Active Project provisional contracts + `/v1/active` skeletons | On `origin/dev2` (via stack → `2bede01`) | Included in suite | `ActiveProjectSnapshotDto` + summaries; `ActiveProjectEndpointExtensions` 501; **not frozen** OpenAPI. |
| **2026-11-19** | **M0-09** — Admin Governance provisional contracts + `/v1/admin` skeletons | On `origin/dev2` → `2bede01` | Included | Admin registry/dashboard DTOs; 501 skeletons; MFA-gated Admin projection policy. |
| **2026-11-19** | **M0-10** — Synthetic ACTIVE fixture (Auth-independent) | On `origin/dev2` → `2bede01` | Included | Synthetic fixture + fake read client; **not** production Auth / ACTIVE bypass. |
| **2026-11-19** | **M4-01** — WBS hierarchy + dependency validation | On `origin/dev2` → `2bede01` | `WbsHierarchyValidatorTests` | Auth-independent hierarchy validators. *(HTTP write for WBS not in scope — validator-only.)* |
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
| **2026-11-19** | **M7-04** — Admin registry + metadata dashboard | On `origin/dev2` → `2bede01` | Admin registry/projection tests | Metadata-only; live MFA integrate still M7-11. |
| **2026-11-19** | **M7-05** — Announcements + immutable audit views | On `origin/dev2` → `2bede01` | Announcement/audit tests | Draft→publish; withdraw; append-only audit. |
| **2026-11-19** | **M7-06** — Admin settings + policy versioning | On `origin/dev2` → `2bede01` | `AdminSettingsServiceTests` | Exact `row_version`; FEATURE_GATED keys. |
| **2026-11-20** | **M7-03** — User/org suspend/reactivate | On `origin/dev2` (via `c8aef1e` → `2bede01`) | Included in **273** then **293** | `AdminUserOrgGovernanceService`; BZSTD-107 Done. |
| **2026-11-20** | **dev2 foundation restore** | `c8aef1e` on `origin/dev2` | Build + **273/273** | Accidental wipe restored (`sln`/csproj/gitignore); dropped tracked bin/obj. |
| **2026-11-22** | **Merge `develop` → `dev2`** + conflict resolve | `5e8ac3b` then tip `2bede01` | Full suite **293/293 PASS** | Took develop .NET 10 / OpenAPI / EF; cleared markers; aligned Procurement EF entities with Dev2 `*Behavior` services (not duplicate types). Installed SDK **10.0.404 win-x64**. |
| **2026-11-25** | **M0-08 HTTP** — Active Project real routes (synthetic) | `dev2` → tip `b7710ca` | Integration suite green | Snapshot/milestones/tasks reads + module catalog; legacy `/v1/active/...` 501 skeletons retained as design placeholders only. |
| **2026-11-25** | **M0-09 / M0-10 HTTP** — Admin ops + synthetic actor gate | `dev2` → `b7710ca` | Integration suite green | `/v1/admin/*` operational handlers; `X-BuildZync-Synthetic-UserId`; **not** production Auth. |
| **2026-11-25** | **M4-02 HTTP** — Task assign / unassign / start / progress + milestone accept | `dev2` → `b7710ca` | Task execution + related ITs | Exact row-version; stale → 409. |
| **2026-11-25** | **M4-03 HTTP** — Staff assignments + invites (+ accept/revoke) | `dev2` → `b7710ca` | Staffing + invite lifecycle ITs | Create/list/assign/revoke grant; accept/revoke invitation; no worker/staff login provisioning. |
| **2026-11-25** | **M4-04 HTTP** — Role-scoped planning / Owner published planning reads | `dev2` → `b7710ca` | Active Project read ITs | PM vs Supervisor vs Owner projections over HTTP. |
| **2026-11-25** | **M4-08 HTTP** — Forecast baseline + revision snapshots | `dev2` → `b7710ca` | Forecast ITs | List/create baseline/revision; **no AI prediction payload**. |
| **2026-11-25** | **M5-01 / M5-03 HTTP** — Attendance muster + daily report authoring/return/check-in | `dev2` → `b7710ca` | Attendance + daily report ITs | Workers remain records only. |
| **2026-11-25** | **M5-02 HTTP** — Evidence upload session / complete / task attach / download grants | `dev2` → `b7710ca` | Evidence ITs | No public object URLs; short-lived grants. |
| **2026-11-25** | **M5-04 HTTP** — Owner published evidence / progress reads | `dev2` → `b7710ca` | Owner evidence ITs | Unpublished never projected. |
| **2026-11-25** | **M5-05 HTTP** — Quality lifecycle (flag → assign → rectify → publish → accept/reopen) | `dev2` → `b7710ca` | Quality lifecycle ITs | Task-linked only; standalone snag denied. |
| **2026-11-25** | **M6-01 / M6-02 HTTP** — MR → PO → GRN (+ exception review) | `dev2` → `b7710ca` | Procurement ITs | External vendor records; Supervisor GRN attest. |
| **2026-11-25** | **M6-04 HTTP** — Workforce registry + day allocation + machinery + labour-rate + day ledger | `dev2` → `b7710ca` | Workforce/ledger ITs | Allocate/list; machinery register/list/demobilise; labour-rate upsert; labour-cost-summary uses **stored** machinery; wages never Owner-projected. |
| **2026-11-25** | **M6-05 HTTP** — Document register / publish / Owner ack | `dev2` → `b7710ca` | Document ITs | Upload ≠ Publish. |
| **2026-11-25** | **M6-08 HTTP** — Claims create / versioned Owner decision | `dev2` → `b7710ca` | Claim ITs | Record-only; no money movement. |
| **2026-11-25** | **M6-09 HTTP** — Remittance proof submit / list / PM verify | `dev2` → `b7710ca` | Payment-proof ITs | Proof ≠ receipt. |
| **2026-11-25** | **M6-12 HTTP** — Variations propose / Owner decision / baseline | `dev2` → `b7710ca` | Variation ITs | Exact-version; once-only baseline. |
| **2026-11-25** | **M6-16 HTTP** — Project chat + notification outbox | `dev2` → `b7710ca` | Chat + outbox ITs | Open/join thread; append-only post + revision; outbox list + idempotent retry. |
| **2026-11-25** | **M7-03 HTTP** — Admin user + organisation suspend/reactivate | `dev2` → `b7710ca` | Admin ITs | Reasoned audit; verification status unchanged. |
| **2026-11-25** | **M7-04 HTTP** — Admin dashboard / verification-queue count / users / projects registry | `dev2` → `b7710ca` | Admin ITs | Metadata-only; no commercial payloads. |
| **2026-11-25** | **M7-05 HTTP** — Announcements create/publish + withdraw + delivery list/retry | `dev2` → `b7710ca` | Admin announcement ITs | Payload freeze on publish; terminal delivery retries idempotent. |
| **2026-11-25** | **M7-06 HTTP** — Admin settings list/upsert (exact row version) | `dev2` → `b7710ca` | Admin settings ITs | Stale row version rejected. |
| **2026-11-25** | **M8-01 HTTP** — Handover assemble / checklist / publish / Owner return-ack | `dev2` → `b7710ca` | Handover ITs | Role-scoped package list; Owner published-only. |
| **2026-11-25** | **M8-04 HTTP** — Project COMPLETE after Owner-accepted handover | `dev2` → `b7710ca` | Completion ITs | Premature COMPLETE blocked; final revision immutable. |
| **2026-11-26** | **M4-02 HTTP** — Task + milestone execution detail reads | `f1d3be3` → tip `fd51151` | Integration 329 green | `GET …/tasks/{id}/execution`; `GET …/milestones/{id}/execution` (progress vs lifecycle). |
| **2026-11-26** | **M4-03 HTTP** — Staff invite expire + assignment detail | `f1d3be3` → `fd51151` | Staffing ITs | Expire pending invite past `ExpiresAt`; `GET …/staff-assignments/{id}` (active vs revoked). |
| **2026-11-26** | **M4-08 HTTP** — Forecast snapshot detail get | `f1d3be3` → `fd51151` | Forecast ITs | `GET …/forecast-snapshots/{id}`; still **no AI prediction payload**. |
| **2026-11-26** | **M5-02 HTTP** — Evidence upload-session retry | `f1d3be3` → `fd51151` | Evidence ITs | Retry Pending/Failed intent; never creates task evidence on retry alone. |
| **2026-11-26** | **M5-03 HTTP** — Daily report begin-review + open-correction | `f1d3be3` → `fd51151` | Daily report ITs | PM/Owner review start; correction revision path without rewriting history. |
| **2026-11-26** | **M5-05 / M6-15 HTTP** — Quality bind + evidence references + issue get | `f1d3be3` → `fd51151` | Quality ITs | Flag path uses `BindToExistingTask`; `GET …/quality-issue`; Owner inspection + rectification evidence link (no ObjectKey disclosure); quality notification fan-out to outbox. |
| **2026-11-26** | **M6-01 / M6-02 HTTP** — PO transition/close + MR/PO/receipt detail GETs | `f1d3be3` → `fd51151` | Procurement ITs | PM PO lifecycle transitions + close/fulfill; detail reads for request, contractor PO, GRN receipt. |
| **2026-11-26** | **M6-04 HTTP** — Workforce member detail get | `f1d3be3` → `fd51151` | Workforce ITs | `GET /v1/contractor/workforce/{memberId}` — registry only; **no wage leak**. |
| **2026-11-26** | **M6-05 HTTP** — Document withdraw + document detail get | `f1d3be3` → `fd51151` | Document ITs | PM withdraw Published revision; role-scoped get; Owner published-only; ObjectKey never exposed. |
| **2026-11-26** | **M6-08 HTTP** — Claim lines / begin-review / open-revision + contractor claim get | `f1d3be3` → `fd51151` | Claim ITs | Eligible lines on Draft; Owner begin-review; PM open revision after reject; contractor draft/lines get. |
| **2026-11-26** | **M6-09 HTTP** — Remittance dispute / reconcile paths | `f1d3be3` → `fd51151` | Payment-proof ITs | Dispute + reconcile against proof≠receipt rules; record-only. |
| **2026-11-26** | **M6-12 HTTP** — Variation get + apply-baseline | `f1d3be3` → `fd51151` | Variation ITs | Detail get with role projection; Owner-approved apply-baseline once. |
| **2026-11-26** | **M6-16 HTTP** — Outbox enqueue/get + chat thread get | `f1d3be3` → `fd51151` | Chat/outbox ITs | Idempotent enqueue (duplicate key → 409); entry get; membership-scoped thread get. |
| **2026-11-26** | **M7-05 HTTP** — Announcement configure/validate/delivery-aggregate + get | `f1d3be3` → `fd51151` | Admin announcement ITs | Configure/validate before publish; delivery aggregate; metadata get (no delivery body leak). |
| **2026-11-26** | **M7-06 HTTP** — Admin setting deactivate | `f1d3be3` → `fd51151` | Admin settings ITs | Deactivate with exact row version. |
| **2026-11-26** | **M8-01 HTTP** — Handover get + open-correction revision | `f1d3be3` → `fd51151` | Handover ITs | Detail get (Owner published-only); PM opens Draft correction after Owner return. |
| **2026-11-26** | **M8-04 HTTP** — COMPLETE readiness preflight | `f1d3be3` → `fd51151` | Completion ITs | `GET …/complete-readiness` evaluates milestone / open-issue / finance gates (409-shaped codes, no mutate). |
| **2026-11-26** | **Merge `develop` → `dev2`** (PR #32 conflict clear) | `fd51151` | API build green | Kept Dev2 Active/Admin HTTP on 27 add/add conflicts; absorbed develop Identity/session (M1) surface. |

### Remaining items

- None — all Dev2 tasks (`M0-17`, `M4-10`, `M5-13`, `M6-20`, `M7-02`, `M7-11`, `M8`) are finished and merged into `develop`.
