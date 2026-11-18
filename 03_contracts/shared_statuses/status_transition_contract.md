# BuildZync — Shared Domain Status & Transition Contract

**Contract ID:** BZ-CONTRACT-STATUS-001  
**Version:** 1.0 · 18 November 2026  
**Owners:** Dev1 (identity, project, tender, quotation, agreement and canonical status primitives); Dev2 (active-project, Owner decision, finance, Admin governance, handover).  
**Status:** `SOURCE_RULE` for workflow **distinctions and authority gates**; example literal labels below are *conceptual candidates*, **not automatically final enums**. Final `enum`/wire value strings and DB columns must be frozen per feature against the current OpenAPI+schema and policy approval.

## 1. How to read this contract

BuildZync must **never** replace multiple approvals with a single `approved`, `active`, `complete` or `paid` Boolean. Model status at **the owning record**, preserve actor, UTC timestamp, previous state, version and side effects. Each command is allowed only if all role, membership, project state and source-version checks pass. These are design-state diagrams; actual persisted code names must be reviewed before generator/client usage.

A status event is not the same as a UI screen state. `Loading`, `Error` or `Owner Viewed` must not be confused with substantive business acceptance.

| Maturity | Interpretation |
|---|---|
| `SOURCE_RULE` | Irreversible business distinction (e.g., Owner selected ≠ ACTIVE) supported in BRD/URS. |
| `DESIGN_PROPOSED` | State label candidates from v2.1 workflows, UI handovers and v3.2 DB dictionary. |
| `OPEN_POLICY` | Exact expiry, evidence, signature, finance or other transition rules awaiting approval. |

## 2. Canonical Project lifecycle — one `projectId`

**Source rule:** Owner-created project remains the *same canonical project* from first Draft through handover. The project must **not** become ACTIVE because the Owner sent an invite, the PM accepted it, a quote was selected, or only one agreement party confirmed.

```mermaid
flowchart LR
  A[Draft / pre-tender project] --> B[Private Tender / Quote Stage]
  B --> C[Exact Submitted Quote Selected]
  C --> D[Agreement Exact Version Prepared]
  D --> E{Both authorised parties confirmed same version?}
  E -->|No| D
  E -->|Yes| F[ACTIVE Project]
  F --> G[Handover Package Published]
  G --> H{Owner response}
  H -->|Return with reason| G
  H -->|Valid acceptance| I[Completed Project]
```

| Event / desired outcome | Authorised actor | Guard / immutable state | Consequence |
|---|---|---|---|
| Create/resume draft | Owner | Own user/project, valid draft fields | Persistent `projectId` |
| Issue Direct RFQ | Owner | Exactly **1** eligible firm | Private invite(s), no activation |
| Issue Competitive Tender | Owner | **2–3 distinct** eligible firms | Private invite(s), no public listing |
| Choose submitted quotation version | Owner | Version exists, permitted/immutable, valid eligibility | Award/selection reference **only** |
| Confirm agreement | Owner or authorised PM (each own side) | Exact current agreement version; counterpart confirmation separate | Record confirmation per actor/version |
| Activate | Backend atomic command after both confirmations | Same version, authorised parties, all approved legal/policy gates | `Project.ACTIVE` once; publish activation event once |
| Publish handover and accept | PM → Owner | Full package/version, authorised Owner response | Completed only after valid Owner acceptance and requirements |

**OPEN:** expiry/withdrawals/deadlines, exact signing evidence/legal method, precise intermediate project status names, completion/retention policy. Do not invent status string values or substitute UI local flags.

## 3. Invitations, BOQ and quotation versions

| Entity | Source-order state concepts (not frozen wire enums) | Allowed actor / key rules |
|---|---|---|
| Tender invitation | Created/Sent → Invited → Accepted or Declined; Withdrawn/Expired only if policy approved | Owner issues private invite; invited PM replies. Invite accepted **not** quotation submitted. |
| Quotation | `Draft` → `Submitted(v1)` → clarification/revision requested → **new** `Submitted(v2)`; selected/rejected outcomes | PM drafts/submits; Owner selects exact immutable version; neither silently overwrites submitted values. |
| Agreement | `Draft`/versioned → OwnerConfirmed and/or PMConfirmed → BothConfirmed; amendment creates new version and invalidates obsolete confirmations | Each party independently confirms its own side; backend verifies both match current agreement version before activation. |

**Negative transitions:** uninvited PM responds; PM reads another bidder's quotation; Owner edits submitted BOQ; old revised quotation selected; duplicate award; one-sided agreement activates; superseded signature reused; AI auto-signs or auto-awards.

**Design distinction:** confirmation records should carry agreement ID, version/revision, actor/role, decision, timestamp and idempotency/concurrency context. Actual signature evidence method `OPEN_POLICY`.

## 4. WBS/tasks/progress and Owner quality acceptance

Status dimensions are separate and can coexist, rather than all being a single task enum:

| Dimension | Example conceptual progression | Who is authoritative |
|---|---|---|
| Task execution | NotStarted → InProgress / Blocked → WorkReportedComplete | Assigned Supervisor/PM under scope, based on evidence |
| PM review | Submitted → ReturnedForCorrection / Reviewed | PM reviews assigned field data; Returned requires reason |
| Publication | Private/Unpublished → PublishedVersionN; later Replaced/Withdrawn under policy | **PM** only; Owner projection reads published revision |
| Owner task decision | PendingInspection → Accepted / FlaggedIssue | **Owner**; only on eligible published version |
| Rectification | TaskIssueOpen → CorrectiveWorkSubmitted → PMRepublished → OwnerReinspected | PM/Supervisor execution, Owner decides acceptance |
| Milestone quality | Pending → EligibleForQualityReview → OwnerAccepted / Returned | Owner milestone sign-off separate from task % |

**Never equate:** Supervisor reported percent, PM published progress, Owner accepted percent, milestone quality sign-off, and payment/claim progress.

```mermaid
sequenceDiagram
  participant S as Assigned Supervisor
  participant B as Backend
  participant P as Contractor PM
  participant O as Owner
  S->>B: Submit task evidence / report
  B-->>P: Private submission requires review
  P->>B: Review / return or publish exact revision
  B-->>O: Only published Owner projection
  O->>B: Accept task or flag task-linked issue
  B-->>P: Correction required when flagged
  P->>S: Assign corrective action
  S->>B: New evidence
  P->>B: Republish reviewed revision
  O->>B: Reinspect and accept when eligible
```

**Quality defect source:** linked to `project_tasks`/`task_defect_events` and appropriate inspection/handover return. There is **no standalone Snag List module** in the current scope.

## 5. Daily reports / attendance / drawing documents

| Process | Distinct states/facts | Rules |
|---|---|---|
| Supervisor daily report | Draft → Submitted → PM Returned/Reviewed → PM Published | Review is **not** publication. Owner cannot query private raw report. |
| Worker attendance/muster | Captured → PendingPMReview → Verified or Flagged/corrected | Worker has no login. Wages and corrections stay PM-private; GPS/media policies OPEN. |
| Drawing/document | Uploaded → revision tracked → PM Published → Owner Viewed/Acknowledged | Upload does not mean approved-to-share; acknowledgement must target specific published revision. |
| Chat / AI translation | Message draft → user sends → delivered (and translation candidate where requested) | Translation cannot silently rewrite legal/decision text; project/private chat scopes enforced. |

**Policy-dependent details:** late report edits, document withdrawal, attendance corrections and retention periods must be frozen before release. Never treat a successful file upload as proof of a publication or task acceptance.

## 6. Procurement / physical receipt

| Stage | Actor | Separate business fact |
|---|---|---|
| Request required materials | Supervisor or authorised PM | Site material need recorded; **not** purchased. |
| Approve vendor/PO | Contractor PM | Purchase commitment recorded; **not** delivered. |
| Physical GRN / quantity/damage attestation | **Assigned Supervisor** | Actual site receipt with quantities/damage/rejection. |
| Review receipt discrepancy | PM | Reconciles discrepancy; may amend purchasing/inventory records under policy. |
| Owner material/finish decision | Owner when applicable | Explicit decision; not automatic hidden contract-price change. |

**Denied:** PM impersonates Supervisor physical GRN; supplier self-logs in; “PO issued” creates stock receipt; Owner approval silently posts charge without approved variation/finance rule.

## 7. Claims, external payments and reconciliation

**Separate at least these records/status dimensions:**

1. **Claim lifecycle:** Draft → Submitted → OwnerReview → Approved/Rejected/ClarificationPending (conditional policy) — authorise amount and source eligibility.
2. **External remittance:** Owner asserts external transfer and uploads evidence → `OwnerPaymentRecorded`. This does **not** cause funds to move or prove a credit.
3. **Bank credit confirmation:** Contractor PM separately verifies actual bank receipt and amount/reference/time → `PMBankReceiptVerified` or discrepancy.
4. **Allocation/reconciliation:** verified received amount allocated to eligible claim(s), including partial remittances → partial/fully reconciled outcome.

```mermaid
flowchart TD
  C[Contractor claim drafted] --> S[Claim submitted]
  S --> O{Owner decision}
  O -->|Reject / clarify| R[No clearance]
  O -->|Approve where eligible| A[Approved claim]
  A --> E[Owner records external bank proof]
  E --> P{PM verifies actual bank credit}
  P -->|No / mismatch| D[Discrepancy / pending]
  P -->|Verified| L[Allocate verified credit]
  L --> Q[Partially or fully reconciled]
```

**Financial invariants:** three claim sources (base + approved variation + approved unforeseen), no double counting, `NULL` unpriced ≠ zero, explicit LKR minor-unit proposal, checked totals and unique allocation/adjustment entries. **Approval of claim ≠ payment**, payment proof ≠ bank verification, bank receipt ≠ automatic whole claim clearance. BuildZync executes **no transfers**.

**OPEN:** tax/rounding, claim thresholds, finish allowance, proof policy, allocation order/precision, some acceptance controls. Until approved, create draft/fixture tests but do not label a full payment policy implemented.

## 8. Owner decisions, variations, contract adjustment

| State / event | Permitted authority | Immutable version / side effects |
|---|---|---|
| Owner/PM raises variation request | Owner or authorised PM | Draft proposal, original baseline unchanged |
| PM assesses cost/day impact | PM | Exact assessed version, evidence and source refs |
| Owner decides on assessed version | Owner and any additional mandatory parties where policy requires | Approve / reject / request clarification **for that exact version** |
| Post approved delta | Server controlled, under approved workflow | Unique source/version adjustment once to contract ledger |
| Implement approved work | PM/Supervisor according to task plan | Change in execution records; does not bypass approval |
| AI scope-creep detector drafts candidate | AI assistant → PM review | No automatic legal variation or ledger mutation |

**Reject:** stale estimate approved; duplicate adjustment on retry; Owner-visible change without mandatory consent; AI auto-approval; contractor-only “approval” presented as Owner approval.

## 9. Handover

| Conceptual state | Authority / gate |
|---|---|
| Package Draft/Prepared | PM assembles as-built, warranties, tasks and supporting records. |
| Package Published version N | PM publishes authorised current package. Project not automatically Completed. |
| Owner Returned | Owner supplies correction reason; PM revises and republishes **new** version; retain history. |
| Owner Acknowledged/Accepted | Owner confirms exact valid published version; backend performs eligible closeout. |
| Project Completed | All required project and handover acceptance gates pass. Not a claim of statutory engineering certification. |

## 10. Account, verification and Admin governance

| State machine | Must remain independent of |
|---|---|
| `user` active/suspended/revoked | OIDC success; company verification; tender acceptance |
| Contractor company verification pending/approved/declined/review | Individual user session and project membership |
| Staff invitation issued/accepted/revoked | Google social login success and project `ACTIVE` |
| Admin credential challenge → MFA verified → privileged session | Any Owner/PM role or public Google sign-in path |
| Admin governance decision/audit | Contractor/Owner commercial decision; Admin cannot become project party |

The exact state vocabulary in these tables is conceptual unless frozen in a particular entity/DTO; avoid using human-readable labels directly as production enum constants without source verification.

## 11. Command, concurrency and event rules

- Each state-changing command specifies `actor`, `recordId`, `expectedVersion`/`If-Match`, current state, permission, requested transition, validated evidence and idempotency key where consequential.
- One DB transaction writes the authoritative transition, relevant immutable revision/audit record and outbox event. Notifications may retry; they do **not** repeat a signature, payment allocation or contract adjustment.
- Reject stale command with approved 409/412 semantics; reject prohibited actor/state with 403/404/422 as applicable. Never show a success toast before backend confirms durable change.
- Read-side projections are role-filtered and must not accidentally derive published/accepted status from a shared Boolean.
- Backward/compensating actions require explicit approved status and audit events. Do not silently delete historical submission or change original agreement amounts.

## 12. Tests that exercise the state boundaries

| Test ID | Situation | Acceptance result |
|---|---|---|
| STAT-01 | Owner sends invitation → PM accepts | Project remains pre-active; execution locked. |
| STAT-02 | PM submits immutable quotation; Owner selects it | Exact version selected; project not ACTIVE until mutual agreement. |
| STAT-03 | Same-version Owner and PM confirm agreement | Backend activates **once**, with same `projectId` and attribution. |
| STAT-04 | Agreement revised after one side confirms | Old confirmation cannot activate new version. |
| STAT-05 | Supervisor report submitted and PM reviews | Owner reads nothing until separately published. |
| STAT-06 | PM publishes revision; Owner flags task issue | Issue linked to task; Owner acceptance not set. |
| STAT-07 | Corrective work after flagged issue | New evidence → new PM publication → Owner reinspection. |
| STAT-08 | All required tasks Owner accepted | Milestone eligible for distinct Owner quality sign-off; no automatic payment. |
| STAT-09 | PO recorded | No fabricated physical GRN; only assigned Supervisor can attest. |
| STAT-10 | Owner records remittance proof | Claim still not bank-verified or cleared without PM confirmation. |
| STAT-11 | Replay approved variation post | Ledger amount adjusts exactly once. |
| STAT-12 | PM publishes handover; Owner returns with reason | Project remains open, history retained, new version required. |
| STAT-13 | Admin governance decision | Account/verification state updated with audit; private project decisions unchanged. |
| STAT-14 | Wrong actor / stale rowVersion invokes any transition | Rejected without partial state mutation or private-data leak. |
| STAT-15 | AI suggestion/notification generated | Never implies signed contract, Owner approval, bank credit or published record. |

## 13. Required freeze log for each state machine

Before a business feature moves from typed mock to real UI→API→DB integration, capture:

```text
Entity and exact table/column:
Human-readable business state description:
Approved wire enum values and case:
Allowed transition (from -> to):
Authorized role + organisation/project membership:
Evidence/version/concurrency/idempotency requirements:
Recorded actor/timestamp/audit/outbox:
Visible to Owner? Published revision/projection rule:
Failure / cancellation / return paths:
Unit/contract/integration negative tests:
Decision owner + approval date:
```

**Open decisions:** exact enum spelling and intermediate states; tender expiry/withdrawal; legally sufficient agreement evidence; Admin field allowlist; tax/rounding/payment allocation; Supervisor assignment and data retention. `FEATURE_GATED`: private Owner-link onboarding, Site Engineer, 3 AI detection/forecast user journeys.

**References:** Master BRD v2.2 §5/9/16; `06_Master_End_to_End_Journeys_Workflows_Statuses_v2.1.docx`; `06_workflows/`; API v2.4 §6; DB v3.2; `../permissions/permissions_matrix.md` and `../api/api_contract_index.md`.
