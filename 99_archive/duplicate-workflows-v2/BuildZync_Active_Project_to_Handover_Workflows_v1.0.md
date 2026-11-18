# BuildZync — ACTIVE Project to Handover: Execution Workflows

> **Second Brain workflow reference v1.0** · 18 November 2026  
> **Primary sources:** Master BRD v2.2; Owner URS v2.2 `OWN-J09..J17`; Contractor URS v2.2 `WF-06..WF-15`; corrected UI handovers v2.1; Database v3.2; API v2.4; DFD v1.0.  
> **Start:** Backend-authorised, mutually confirmed `ACTIVE` project. **End:** Owner-acknowledged digital handover and valid project completion.  
> **App boundary:** Contractor PM and assigned Supervisor share *one* Contractor Angular application with distinct restricted workspaces; Owner uses Flutter. There is no Supplier/Worker login application.

## 1. Process map and roles

```mermaid
flowchart TD
  A[Agreement confirmed on both sides] --> B[ACTIVE project]
  B --> C[PM WBS, milestones, tasks, staffing]
  C --> D[Supervisor executes / submits reports and evidence]
  D --> E{PM review}
  E -->|Return| D
  E -->|Publish| F[Owner sees published progress]
  F --> G{Owner inspection}
  G -->|Flag issue| H[PM assigns task-linked rectification]
  H --> D
  G -->|Accept| I[Eligible milestone quality sign-off]
  B --> J[Materials / procurement / GRN]
  B --> K[Claims / external payment / bank verification]
  B --> L[Documents / variations / decisions / chat]
  I --> M[PM versioned digital handover]
  J --> M
  K --> M
  L --> M
  M --> N{Owner response}
  N -->|Return with reason| H
  N -->|Acknowledge exact package| O[Project Completed]
```

| Role | May write/approve | Must not do |
|---|---|---|
| Contractor PM | Project baseline tasks, staff assignments, PM publication, PO, finance, variations assessment, handover | Impersonate Owner quality or payment decisions; attest physical GRN as Supervisor |
| Assigned Site Supervisor | Assigned task updates/photos, workforce/muster, daily report, material requisition and **physical GRN** | See private margins/wages/PO prices; publish to Owner; approve finance |
| Project Owner | PM-published inspection, task acceptance/issues, milestone quality, claims/payment proof, decisions, variations, handover acknowledgement | Read unpublished site drafts or Contractor-private cost Vault |
| Platform Admin | Limited project metadata only; company/account governance | Read private photos/chats/financial progress or alter project work by default |

## 2. Workflow A01 — ACTIVE workspace and baseline planning

**UI:** Contractor `CON-SCR-017`, `018`; Owner `OWN-SCR-018`, `019`.

1. Backend validates `projectId`, ACTIVE status, selected agreement, Owner/firm membership and role assignment.
2. PM defines milestone phases, WBS child tasks, planned dates, dependencies and responsible assigned Supervisor.
3. Validate task dependency graph against cycles; preserve baseline and revision history.
4. Supervisor sees assigned tasks and acknowledges instructions (`CON-SCR-028`), can flag blocker with reason (material delay, weather, etc.).
5. Owner sees scope-approved, **PM-published** overview, milestones and separated gauges: Contractor-reported vs Owner-accepted progress; finance progress separately.

**Task states in Contractor source:** `NotStarted → InProgress / Blocked → CompletedAwaitingPMReview → PublishedToOwner → OwnerAccepted` (exact enum/status schema requires DTO/DB verification).  
**Failure paths:** Unassigned Supervisor, hidden/withdrawn project, cyclic dependency, unauthorized edit, stale milestone version → reject without changing other users' state.

## 3. Workflow A02 — Attendance, muster and daily reports

**UI:** `CON-SCR-019` (PM), `CON-SCR-029` (attendance), `CON-SCR-030` (field reports).

1. Supervisor registers workers as records (not accounts), captures daily crew/muster evidence where permitted and marks Present/Half Day/Absent.
2. Retroactive change requires reason and auditable correction; wage fields remain PM-only.
3. PM reviews attendance/muster, verifies or flags discrepancy and locks accepted records. Evidence/media deletion occurs **server-side** only under approved retention; clearing frontend URL does not delete the object.
4. Supervisor drafts a daily report with weather, work summary, quantities, crew, photos. Trilingual Voice-to-Daily-Log produces *reviewable* transcription/structured draft.
5. Supervisor corrects and explicitly submits; PM reviews/returns and publishes the permitted projection to Owner when applicable.

**Privacy:** GPS, worker identity and group images are purpose-limited; automatic muster photo purge and legal retention periods remain policy-dependent.  
**States:** Muster `PendingPMReview → Verified / Flagged`; report `Draft → Submitted → Returned / PMReviewed → Published` (naming conceptual unless exact server enums defined).  
**Negative cases:** report without site assignment, owner reading draft, unverified attendance affecting salary, auto-submitted AI transcript.

## 4. Workflow A03 — Task completion, photo publication and progress

**UI:** Supervisor `CON-SCR-028`; PM `CON-SCR-018`; Owner `OWN-SCR-018..020`.

1. Assigned Supervisor records completion note and **at least 1 verification photo** when completing task.
2. Backend stores private evidence and marks task completed **awaiting PM review**, `publishedToOwner=false`.
3. PM inspects evidence/lightbox and either **Returns for rectification** or **Approves & Makes Visible to Owner**.
4. On PM publication, backend creates owner-authorised published projection/version; only then owner progress/photo queries and downloads may return that content.
5. Owner inspects published task and separately **Accepts** or **Flags Issue**, with reason and linked task.
6. PM assigns linked rectification subtask, Supervisor corrects with new photo evidence, PM republishes, Owner re-inspects.
7. Milestone quality sign-off is locked until **all applicable tasks are completed, published and Owner-accepted**. Rejected milestone must have reason.

**Distinct measures:** Supervisor-entered/task percent; Contractor-reported/published physical progress; Owner-accepted quality percentage; milestone acceptance; financial progress. None should automatically set another to 100%.

```mermaid
sequenceDiagram
  participant S as Supervisor
  participant B as ASP.NET Backend
  participant P as Contractor PM
  participant O as Owner
  S->>B: Complete task + note + photo
  B-->>P: Awaiting PM review (private)
  P->>B: Review / publish exact task evidence
  B-->>O: Published task snapshot
  O->>B: Accept or Flag Issue
  alt Issue flagged
    B-->>P: Task-linked issue
    P->>B: Rectification assignment
    B-->>S: Correction task
  else Accepted
    B-->>P: Owner accepted
  end
```

**No standalone Snag List.** `task_defect_events`/quality inspection records are for **task-linked defects** and reconciliation, not another navigation module.

## 5. Workflow A04 — Material requests, options, purchase orders and GRN

**UI:** Contractor `CON-SCR-020`, PM finance `CON-SCR-021`, field `CON-SCR-030`; Owner decisions `OWN-SCR-025..027`.

1. Assigned Supervisor (or PM) requests material; identify standard vs finish/Owner-choice requirement.
2. PM reviews requisition. For finish materials, PM curates **2–4 options**, publishing allowed details to Owner; Owner selects/rejects/requests clarification on exact option set.
3. Approved external material-advance claim may be recorded and later bank verified, or PM may use recorded Contractor credit when allowed. Finish selection alone does **not** silently vary contract sum.
4. **PM alone issues supplier Purchase Order** with private vendor/pricing data. Suppliers have no in-app login.
5. Physical delivery occurs at site. **Assigned Supervisor** enters GRN reference, received quantity, condition (Good/Damaged/Short), notes/photo and attests actual receipt.
6. PM reviews quantity/quality exceptions, supplier ledger and externally made supplier payment record; no in-app fund transfer.

**Invariant:** `Requisition` ≠ `PO Issued` ≠ `Partially/Physically Received` ≠ `Accepted Usable Stock` ≠ `Supplier Paid`.  
**Negative cases:** PM impersonates GRN, unapproved Engineer attests, delivery exceeds PO without discrepancy, duplicate GRN, Owner sees vendor margins, PO counted as received stock.

## 6. Workflow A05 — Documents, drawing revisions and acknowledgement

**UI:** Contractor `CON-SCR-022`, Supervisor restricted documents `CON-SCR-030`, Owner `OWN-SCR-021..022`.

1. PM uploads private file/document with title, category, revision and version metadata; a new revision never overwrites an old released version.
2. Applicable technical review is recorded (not represented as statutory engineering certification).
3. PM explicitly publishes approved revision to authorised Owner and assigned field team.
4. Owner sees/downloads only published revision; can comment and acknowledge exact version when required.
5. PM may withdraw published version and publish a replacement; history and acknowledgement source version remain intact.

**Source statuses:** `Draft → Verified(if relevant) → Published → Acknowledged / Withdrawn`.  
**Privacy:** Server-authorised downloads/signed URLs; even knowing a private object storage key must not allow arbitrary read.

## 7. Workflow A06 — Claims, external transfers and partial reconciliation

**UI:** Contractor `CON-SCR-021`; Owner `OWN-SCR-023..024`.

1. PM prepares a claim **Draft** (claim create and submit are separate operations) with eligible source references and component categories: **Base / Approved Variations / Approved Unforeseen**. Source UI may show claim type labels like milestone/material advance/workforce; their accounting mapping must be consistent with the three-component ledger, not treated as a new unapproved finance model.
2. PM explicitly submits claim, which becomes Owner-visible.
3. Owner approves/rejects/requests clarification according to authority and records actual **external bank transfer** details (amount/reference/date/evidence) when paid.
4. An Owner upload of slip is **Payment Sent / PaidByOwner**, never bank credit verification.
5. PM checks the corporate bank account and verifies actual receipt, including **partial payments**, amount mismatch and multiple proofs.
6. Backend applies verified allocations/receipts to open balance without double-counting. Only verified bank credit may drive cleared financial progress.

**Invariants:** External remittance is not executed by BuildZync; no “paid” state on proof alone; exactly-once application for each verified allocation; preserve claim ledger/source audit.  
**Negative:** duplicate slip, zero/negative amount, over-allocation, unauthorized verification, AI approves claim, `PaymentSent` incorrectly shown as settled.

## 8. Workflow A07 — Owner decisions and finish choices

**UI:** Contractor `CON-SCR-020`, `023`; Owner `OWN-SCR-025..027`.

1. PM creates a project decision/request and curates authorised choice set or standard material spec.
2. Publish owner-facing version with available 2–4 finish options, price/lead-time disclosures as permitted.
3. Owner chooses one, rejects with reason or requests details; record actor, exact option/version and decision timestamp.
4. PM proceeds with purchasing only if required approvals and funding/credit rule satisfied; preserve history of revised options.

**Important:** A selected finish is not automatically a separate approved Variation. If a cost or time change modifies agreed baseline, it must go through Variation workflow.

## 9. Workflow A08 — Variations / change orders

**UI:** Contractor `CON-SCR-023`; Owner `OWN-SCR-028..029`; project chat.

1. Owner or PM proposes change with description/source context, evidence and initiator.
2. PM prepares assessment for exact variation version: scope, positive/negative cost and schedule-days impacts.
3. Owner reviews the **exact version** and approves, rejects or requests clarification; any independent PM acceptance required by applicable contract must be recorded separately.
4. Backend posts approved contract delta **once** against original baseline (preserve original signed terms and adjustment ledger).
5. PM tracks change execution, associated tasks/claims; reject leaves contract baseline untouched.

**AI Scope-Creep:** Chat/daily-log candidate detection can draft a possible variation for PM; cannot change legal/commercial state until human formal submission and Owner approval.

## 10. Workflow A09 — Project communications and notifications

**UI:** Contractor PM Project Chat `CON-SCR-017`; Supervisor internal team chat `CON-SCR-030`; Owner `OWN-SCR-030`.

- Owner↔PM project channel and internal PM↔Supervisor channel have **different membership** and permitted content. No automatic leak of private chat, internal rates or unreviewed field reports.
- AI Translate & Formalize produces previewed language drafts, preserving original source message; an authorised human sends message.
- Attachment authorisation is checked independently from message access. Deep-linked notification does not grant project permission; backend rechecks on open.
- Notifications may be queued via outbox/push/email/SSE; send failure is not proof business action failed, and delivery success is not formal acknowledgement.

## 11. Workflow A10 — Digital handover and completion

**UI:** Contractor `CON-SCR-024`; Owner `OWN-SCR-031`.

1. PM assembles versioned handover package with checklist, completion evidence, as-built drawings, warranties and any required remaining correction resolutions.
2. Server validates handover prerequisites (eligible completed/accepted milestones and required attachments); PM explicitly publishes/submits exact package version.
3. Owner reviews same published version and either **Acknowledges/Accepts** or **Returns for correction with reason**.
4. Return retains prior version, alerts PM and reopens scoped corrective steps. PM amends and republishes new version.
5. On valid acknowledgement and approved completion rules, backend records `Completed` once. Project history and review eligibility preserved.

**Status boundary:** Handover `Draft → Submitted/Published → Acknowledged / Returned`; Project `Active → HandoverReady → Completed` (exact enum mapping controlled by backend). Owner acknowledgement is **not** a professional/statutory completion certificate.

## 12. Active-project dependency & failure matrix

| Event | Before change | After successful authorised change | Must not happen |
|---|---|---|---|
| Supervisor completes task | In-progress + private photos | AwaitingPMReview | Owner reads draft |
| PM publishes evidence | PM-only review | Owner-visible published snapshot | Implicit Owner acceptance |
| Owner flags task | Published task | Linked issue open | Standalone snag creation |
| Physical GRN | PO issued | Received quantity attested by assigned Supervisor | PM self-attestation |
| Owner sends bank slip | Claim approved/eligible | PaymentSent evidence | Ledger cleared |
| PM confirms credit | PaymentSent | Verified receipt allocation | Duplicate clearing |
| Owner approves variation | Assessed exact version | One applied adjustment | Applied twice |
| PM publishes handover | Versioned draft package | Pending Owner decision | Auto-completed project |

## 13. Acceptance tests (minimum)

| ID | Required verified outcome |
|---|---|
| A-AT-01 | Ineligible/unassigned Supervisor cannot open/write project tasks or GRN. |
| A-AT-02 | Blocked/cyclic WBS dependencies rejected without partial write. |
| A-AT-03 | Supervisor task requires evidence; private until PM publishes. |
| A-AT-04 | Owner accepts/flags only published exact task version. |
| A-AT-05 | Rectification creates task-linked history; milestone remains locked until accepted. |
| A-AT-06 | AI photo pre-check does not perform human quality approval. |
| A-AT-07 | Attendance corrections require reason; wage cost hidden from Supervisor. |
| A-AT-08 | Finish decision has 2–4 curated choices and exact version. |
| A-AT-09 | PM-only PO and Supervisor-only physical GRN enforced server-side. |
| A-AT-10 | Owner cannot access unpublished drawing revision. |
| A-AT-11 | Claim Draft vs Submitted boundary persists across refresh. |
| A-AT-12 | Owner slip alone never changes bank-verified financial progress. |
| A-AT-13 | Multiple partial receipts reconcile without overpayment/double post. |
| A-AT-14 | Owner-approved Variation delta applies exactly once. |
| A-AT-15 | Internal site chat and PM private rates not exposed to Owner/Admin. |
| A-AT-16 | Handover return and re-publish preserve package version history. |
| A-AT-17 | Project cannot be marked Completed by PM publication alone. |

## 14. Open decisions and implementation references

- Site Engineer operations are **FEATURE-GATED** pending provisioning, assignment and signed-off permissions. Never grant GRN/payroll rights by inference.
- Contractor-originated Owner-link private project stays locked pending complete secure Owner inbound journey.
- Payment/tax rounding policy, material advance/credit edge cases, muster-photo retention, handover legal evidentiary standard, exact status enums and untyped OpenAPI DTOs require approved contract completion.
- DFD v1.0 P4–P9/P12; Contractor URS v2.2 `WF-06..15`; Owner URS v2.2 `OWN-J09..17` are this document's immediate trace sources.


---

## Appendix — Exact registered API v2.4 workflow anchors

These **method/path/actor scope** combinations are copied from the current API v2.4 endpoint register. They indicate **registered design contracts only**, not implemented endpoints or fully typed request/response DTOs. The executing team must use the up-to-date OpenAPI/DTO change register and security tests before integration.

| HTTP method | Registered path | Actor scope |
|---|---|---|
| `POST` | `/v1/contractor/projects/{projectId}/milestones` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/accept` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/accept` | `OWNER` |
| `POST` | `/v1/contractor/projects/{projectId}/daily-reports/{reportId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/purchase-orders` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/purchase-orders/{purchaseOrderId}/issue` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/claims` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/submit` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/claims/{claimId}/decision` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | `OWNER` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/documents/{documentId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/handover` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/handover/{handoverId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/handover/accept` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/handover/return` | `OWNER` |

