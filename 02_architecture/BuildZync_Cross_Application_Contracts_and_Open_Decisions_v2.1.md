# BuildZync — Final UI Cross-Application Contracts & Open Decisions

**Edition:** v2.1 corrective companion • **Date:** 17 Nov 2026  
**Authority:** The three user-designated final UI/UX handovers dated 16 Nov 2026. Earlier consolidated BRD v2.1 is used only where non-conflicting.  
**Status:** Documentation reconciliation, **not** proof that source code/APIs have been modified or tested. The indicated candidate data fields are logical contracts, **not** final SQL entities, endpoints, or schema migrations.

## 1. Scope and authority

The final UI catalogues **three application surfaces**: Flutter Project Owner Mobile (33 `OWN-SCR`, 48 `OWN-UC`); Angular Contractor Web, including restricted Site Supervisor/Engineer workspace (31 `CON-SCR`, 58 `CON-UC`); and Angular Platform Admin Web (9 `ADM-SCR`, 35 `ADM-UC`). Total: **73 documented screens and 141 use cases**. Engineer is included as a scoped Web role **by the newer final Contractor document**, while an Engineer creation/invitation journey remains undefined. There is no separate Engineer application, worker login, or supplier portal. Do not add a support/complaint ticket module or treat Owner's removed standalone `Site Concerns & Snag List` as active UI. Owner issues are captured against tasks and handover returns.

## 2. Core end-to-end lifecycle and invariant boundaries

1. Owner creates project and chooses **2–3** invited contractors for competitive tender, or a **single** chosen contractor for Direct Quotation Request (different from Contractor-originated Private Owner-Link Project).
2. Invited Contractor accepts/declines; Contractor submits versioned BOQ quotation. Invitation acceptance ≠ award; Owner selection ≠ active project.
3. Both Owner and Contractor confirm the appropriate agreement; active shared execution stays locked until confirmation. Private-project Owner linking must not silently bypass that approval gate.
4. Contractor plans tasks and assigns site roles. Assigned Supervisor reports site facts, attendance, material needs and physical GRNs. PM approves/returns reports and publishes Owner-visible versions.
5. Owner sees only published approved-to-share data. Task Flag Issue and Milestone acceptance stay inside Owner `OWN-SCR-020`; no separate Owner Snag List page.
6. PM curates finish options and creates external purchase records; Owner selects/approves within its authority; Supervisor physically records delivery. No supplier login and no in-app payment movement.
7. Claims, external payment sent, bank receipt confirmed, and reconciled are distinct events. Scope changes are versioned, cost/time impacted and subject to the exact Owner decision where required.
8. PM publishes digital handover; Owner acknowledges or returns it. Owner acknowledgement is not a statutory engineering certification.
9. Platform Admin governs accounts/verification; cannot modify tender awards, Owner approvals, individual project accounting or private site operations.

## 3. Cross-application correction decisions

| ID | Priority | Current evidence and conflict | Corrected product/architecture contract | Status / owner of decision |
| :--- | :--- | :--- | :--- | :--- |
| `STAFF-XAPP-01` | P0 | Contractor role matrix and `/supervisor/*` guards include `SiteEngineer`; `CON-SCR-013` is Supervisor-only invitation/provisioning. Older BRD v2.1 had excluded Engineer. | Engineer stays an explicitly documented final **restricted UI role**, but cannot be activated in production without an approved provision/invite, assignment, permission and recovery flow. Engineer must not inherit Supervisor-only receiving and attendance mutation permissions. | **OPEN — product/security sign-off + UX screen/action definition** |
| `OWN-XAPP-01` | P0 | Contractor `CON-SCR-011` offers Private Project Owner email link and a demo `Simulate: Owner Accepts` button; Owner 33-screen handover has no inbound private-link acceptance route. | Introduce an actual signed invitation acceptance journey *only after explicit Owner UX sign-off*: validate correct authenticated recipient, expiry/replay/revocation, accept/decline, audit, and separate agreement confirmation prior to activation. Don't call the simulated button integration. | **OPEN — cross-app Owner/Contractor UX + security** |
| `GRN-XAPP-01` | P0 | Contractor `WF-09` said `SiteSupervisor / PM`; field UI also exposes common `/supervisor/*` views to Engineer. | Physical gate receipt attestations and corrections are created by **assigned SiteSupervisor** (actor, project, time, actual quantities and evidence); PM reviews and resolves supplier exceptions. Engineer is view-only until a separate explicit receiving delegation is approved. Enforce on protected API, not button only. | **Reconciled requirement; implementation/code audit outstanding** |
| `FIN-XAPP-01` | P0 | Owner `FinanceTabView.totalAuthorizedBudget` omits finish upgrades but Contractor `revisedContractValue()` can include them. | Single server-authoritative contract/finance summary. `originalAgreedContractLkr` immutable; additive changes include only authorised incremental variation / upgrade delta entries, with unique source IDs and no double count. **OPEN** whether approved finish selections automatically constitute such a change (default: do not assume). | **OPEN — commercial policy + backend calculation** |
| `ADM-PRIV-01` | P0 | Admin `ADM-SCR-005` prototype shows approved contract amount, site address, financial progress and contact details despite metadata-only governance boundary. | Default Admin API provides minimal permitted project metadata; redact finance and private identifying/location fields absent approved per-field disclosure. Any exception must be time-, purpose- and actor-scoped and audited. Do not leak fields to CSV exports. | **Privacy rule reconciled; precise allowed metadata fields OPEN** |
| `ADM-STATE-01` | P0 | Admin `XAPP-01..04` mixes company verification `Verified/Rejected` with `Suspended` and appeal reinstatement. | Separate at minimum **AccountState** and **BusinessVerificationState**, each with own transition history, actor and reason. An appeal decision alone never changes both implicitly. Contractor portal derives eligibility from distinct guards. | **Reconciled state contract; API/schema implementation outstanding** |
| `SEC-XAPP-01` | P0 | Contractor new staff UI shows/displays default temp password; Admin prototype has `123456` demo MFA. | Neither demo OTP nor hardcoded/shared staff passwords are production credentials. Use one-time expiring invite links; MFA enforced by backend; no raw credentials in confirmation banners/audit. | **Production security correction required** |
| `PAY-XAPP-01` | P1 | Contractor buttons say `Disburse Supplier Payment`, `Pay & Close Rental`, `Mark Paid to Crew`; user may infer bank disbursement inside BuildZync. | These controls only **record payments made externally**; production CTA copy, API events and receipts must never imply an in-platform transfer. Distinguish claim approved, sent, received, verified and reconciled. | **Terminology correction; UI/backend implementation outstanding** |
| `OWN-QUALITY-01` | P1 | Owner handover uses `certified`/`certifying` language for Owner digital handover. | Use `Acknowledged by Owner` / `Project Completed`; do not imply engineering certification, defect-free warranty or statutory completion permit. | **Document wording corrected; UI copy audit pending** |

## 4. Proposed server-side state and visibility contract (review required)

**State domains:** `AccountState` (login eligibility) ≠ `BusinessVerificationState` (review scope/result) ≠ `ProjectLifecycleState` (Draft/Tendering/Active/Handover/etc.) ≠ `InvitationStatus` ≠ `QuoteVersionStatus` ≠ `ReportReviewState` ≠ `DocumentPublicationState` ≠ `ClaimState` ≠ `PaymentEventType` ≠ `HandoverState`. Persist status transitions with prior/new value, actor, role, project/organisation, reason, timestamp, and optimistic concurrency key. Example names here are conceptual only.

**Visibility:** Owner access requires project membership + explicit PM publication + any relevant task/document state; PM sees own organisation commercial details; assigned Supervisor sees only named project and permitted redacted field operations; scoped Engineer sees only explicitly authorised assigned actions; Admin sees governance metadata only. Field-level masking happens on the server before serialization, including search, exports, notifications, attachments and AI retrieval.

**Cross-app mutation:** Every protected API must validate actor, role, assignment, current server status and record version. Use idempotency tokens for submit/confirm/approve/acknowledge and request evidence. A chat/notification preview does not substitute for original record authorization. Store *who actually performed* physical receipt or payment acknowledgement rather than impersonating another role.

## 5. Finance reconciliation reference (illustrative policy, not agreed calculation)

`ApprovedContractTotal = OriginalAgreedContract + SUM(approved incremental cost changes not already in another approved change)`.

- An Owner-selected finish inside the contract's original allowance may have **zero approved contract delta** while still changing selected specifications.
- An upgrade exceeding allowance may add an *incremental* cost **only after the specified Owner commercial approval**, and may already be inside an approved variation; use source/change IDs to prevent double counting.
- Keep Contractor private planned/actual cost and margins invisible to Owner and Admin by default.
- `OwnerPaymentSent` = Owner record; `ContractorPaymentReceived/Verified` = Contractor record; `Reconciled` = linked two-party confirmed records. None by itself executes money movement.

**Decision needed:** exact allowance vs upgrade pricing policy; tax/rounding precision; claim thresholds; reconciliation evidence/approval gate. Do not treat this proposed equation as approved until signed off.

## 6. Owner-link invitation acceptance (OPEN; no invented Owner screen)

Proposed event sequence requiring UX and engineering approval: Contractor creates Private Project as **Unlinked / Locked** → generates secure invitation to identified Owner → Owner authenticates → sees an inbound invite summary through a **new mapped Owner view or reuse of an agreed route** → explicitly accepts/declines → backend binds exact Owner identity and records actor/time → required project agreement confirmed by both sides → execution activated. Expired, revoked, already-used, wrong-recipient, suspended and offline states must not expose project details. This route is **not asserted to exist in the final Owner prototype**.

## 7. Required tests before production handover

| ID | Test | Pass condition |
| :--- | :--- | :--- |
| `QA-ROLE-01` | Engineer route and invite access | Engineer cannot self-register or mutate Supervisor-only attendance/GRN without explicitly signed-off authority; unassigned project denied server-side. |
| `QA-INV-01` | Contractor private link | Wrong Owner / expired token / duplicate acceptance denied; no project visibility or activation before genuine Owner acceptance and required confirmation. |
| `QA-GRN-01` | Gate receipt authority | PM and Engineer requests for physical GRN creation are rejected (unless a separately approved delegated permission exists); Supervisor captures actual received/rejected/damaged quantities and immutable audit. |
| `QA-FIN-01` | Finance consistency | Owner and Contractor show identical approved total for same server version; double-submitting a variation or finish delta does not double add; sent-payment alone is not settled. |
| `QA-ADM-01` | Admin privacy | Default admin list, detail, filters and CSV exclude unapproved contract sums, owner personal contacts and site-private data, including direct API calls. |
| `QA-STATE-01` | Verification vs suspension | Account suspension leaves verification history intact; case approval/rejection never silently reactivates a blocked account; appeal outcome changes only authorised state. |
| `QA-SEC-01` | Demo credential hardening | No production `123456` MFA bypass, `Site@2026` default password, raw temporary secrets in UI/logs or undocumented staff accounts. |
| `QA-PAY-01` | Record-only finance | Every apparent payout CTA clearly creates an externally paid **record**, not an online money movement. |
| `QA-OWNER-01` | Quality and handover | Owner sees published tasks only; 100% accepted task gate for milestone; handover marked acknowledged, not independently certified. |

## 8. Existing prototype/production gaps retained from original handovers

Owner `GAP-01..09`; Contractor `GAP-01..09`; Admin `GAP-ADM-01..05` remain listed in each corrected document. Their presence is deliberate: document reconciliation does not fix API persistence, real authentication, AI Gateway, secure object storage/purge, media viewers, localization, audit exports, etc. The original 3-file handovers and their screen/action/traceability tables remain the source for implemented UI observations.
