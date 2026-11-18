# BuildZync — Role, Scope, Visibility & Action Permission Contract

**Contract ID:** BZ-CONTRACT-RBAC-001  
**Version:** 1.0 · 18 November 2026  
**Architecture owner:** Dev1 shared authentication/policy infrastructure; **Dev2 owns Active Project/Admin governance business-policy handlers**. Dev3/4/5/6/7 enforce matching client UI visibility but never replace backend checks.  
**Status:** `SOURCE_RULE` where supported by BRD/URS; `OPEN_POLICY` for granular field scopes and exceptional Admin disclosures.

## 1. Actors are not equivalent to apps

- **Project Owner**: a signed-in Owner with a verified relationship to *their own* project. Owner Flutter.
- **Main Contractor / Project Manager (PM)**: authorised member/authority of the selected Contractor **organisation** and its project. Contractor Angular.
- **Assigned Site Supervisor**: invited and assigned field user; restricted routes in the **same** Contractor Angular app. Assignment may be project-specific and revocable.
- **Platform Admin**: authorised account with completed mandatory MFA; operates a **separate** Angular Admin app and limited platform governance scope.
- **Worker/supplier**: **not** authenticated actor types. `Site Engineer` role remains `FEATURE_GATED` until creation and permissions are separately approved.

**Every protected operation checks all relevant gates**: valid current session + active account + appropriate actor role + organisation membership (if required) + project ownership/assignment + record/version state + permission on requested action + publication/field classification.

## 2. Action matrix — product authority baseline

Legend: **W** = author/write; **D** = explicit consequential decision/approval; **R** = scoped read; **P** = own/PM-published projection only; **A** = assigned project subset only; **G** = governance metadata only; **—** = deny by default. Values apply to authorised context, never to arbitrary record IDs.

| Action / capability | Owner | Contractor PM | Site Supervisor | Platform Admin |
|---|---|---|---|---|
| Owner project draft/create/edit | W (own) | — | — | — |
| Browse public verified Contractor directory | R public | R public | — | G permissible directory |
| Issue private RFQ/tender (direct 1 / competitive 2–3) | W own | — | — | — |
| Read invitation/private tender bid | R own | R only invited firm's | — | G metadata only, if approved |
| Accept/decline invited tender | — | W invited firm | — | — |
| Create/edit quotation draft / submit immutable version | — | W own firm's | — | — |
| Compare/select contractor quote version | D own project | R own submitted result | — | — |
| Confirm exact agreement version | D own side | D own side | — | — |
| Create WBS, milestones, tasks and staff assignments | R published view | W project PM | R/A assigned tasks | — |
| Access internal wages, rates, margins, company Vault | — | W/R own firm | — | — |
| Create daily site report / attendance / field photos | — | Review or limited correction, not impersonation | W/A | — |
| Review/return/publish Supervisor report | — | D own project | — | — |
| View Owner-facing task evidence/progress | P own project | R/W own project | R/A field subset | — private; G metadata only |
| Owner accept task / flag task-linked defect | D own project | R & corrective action | W/A correction evidence | — |
| Sign off Owner milestone quality | D own project | Prepare/review | — | — |
| Create material request | — | W project | W/A | — |
| Select supplier / issue PO | — (Owner decisions only where required) | D own project | — | — |
| Attest physical material GRN receipt | — | Review exception only | **W/A** | — |
| Publish Owner-visible drawing revision | R/P & acknowledge | **D** | R/A assigned approved drawing | — |
| Raise/assess change / Owner variation approval | Request/D own version | W assessment, own approvals where required | — | — |
| Create progress claim / finance allocations | Decide as Owner where permitted | W claim/record, verify credit | — | — |
| Record proof of external Owner bank remittance | W own project | R for verification | — | — |
| Verify actual receipt of external funds | — | D own firm bank credit | — | — |
| PM prepares/publishes handover | R published package | W/D | Field assistance only if assigned | G metadata only |
| Owner accepts/returns handover | D own project | R return/rework | — | — |
| Contractor verification submission | — | W own firm | — | R/D governance case |
| Suspend/reactivate platform account | — | — | — | D with audit/policy |
| View platform project registry | R own project | R own project | R/A | **G** metadata only |
| Manage platform announcement/audit/settings | — | — | — | W/R scoped governance |

**Important technical interpretation:** this is a **human-readable capability baseline**, *not* a final endpoint/column-level access matrix. Conditional Owner approvals (e.g., finish advances and claims), Company verification eligibility and Supervisor multi-project assignment need specific approved rules before some write paths are enabled. All denied/default access must be enforced server-side.

## 3. Record-visibility & information-flow rules

| Data category | Permitted reading baseline | Forbidden by default |
|---|---|---|
| Public Contractor profile / verified portfolio | Public/guest according to approved directory disclosure | Private Vault data, bank and internal finance |
| Tender invite, bidder's quote | Owner own project + **only the invited firm's PM** | Rival bidders; unrelated PM and Supervisor |
| Agreement/confirmed baseline | Owner & authorised awarded Contractor PM (scoped members as explicitly permitted) | Unrelated firms, Admin general browse |
| Supervisor draft daily report / raw photos | Assigned Supervisor author and authorised PM reviewers | Owner and platform Admin before publication |
| PM-published progress/evidence | Owner of that project and authorised Contractor project team | Other Owners, other contractors; unapproved archived URLs |
| Contractor private cost/expense/wage/margin | Authorised PM/own firm only | Owner, Supervisor, platform Admin |
| Document drafts / revisions | PM/team by specific document-role policy | Owner until explicit publication, Admin by default |
| Bank remittance proof | Own Owner record + authorised PM bank verification | Supervisor, Admin metadata browsing, other projects |
| AI Company Vault and chunks/embeddings | Own organisation authorised users only | Guest, Owner, other firms and default Admin |
| Platform account verification/audit evidence | Privileged Admin case fields by approved allowlist | General PM/Owner; broader private account data without special authority |
| Notification/deep-link | Only authorised recipient sees safe teaser; backend re-check on resource fetch | Public access from guessed ID or cached URL |

**Admin nuance:** API v2.4 contains governance and some exceptional compliance/audit design routes. Their existence does **not** broaden ordinary Admin access. The exact metadata allowlist, exceptional evidence-access authority and field redaction are `OPEN_POLICY` (Master BRD BRD-O06). Until signed off, prefer metadata-only allowlist and deny private project content.

## 4. Policy checks to enforce per request

1. **Authenticate:** verify server-issued token/session and current account state; for Admin require successful MFA context.
2. **Resolve actor membership:** never trust `organisationId`, `projectId` or role supplied in request JSON. Load authorised organisation/project membership and staff assignment.
3. **Check object ownership:** compare project and organisation IDs to stored record; forbid cross-project nested child IDs, unsafe direct-object references and foreign file IDs.
4. **Check action + transition:** role can perform **that specific action** at current status/version; a PM “Review” is not an Owner “Accept”.
5. **Check projection:** map response to an explicit role-specific DTO; Owner only sees PM-published scope. Admin only sees allowlisted metadata.
6. **Check media:** downloads, thumbnails, pre-signed access and revisions enforce same source/permission/version gates; never trust an old URL.
7. **Audit:** record actor, project/org, action, record/version and decision; redact credentials, bank details and sensitive media from logs.
8. **Re-check on async work:** queued AI/outbox jobs cannot operate beyond the initial authorised scope and must not silently grant new permissions.

## 5. Permission policy examples (conceptual)

```text
CanSupervisorSubmitReport(actor, report):
  actor.role == SiteSupervisor
  AND actor.accountIsActive
  AND report.project.status == ACTIVE
  AND actor.hasCurrentProjectAssignment(report.projectId)
  AND report is in an editable/submittable state

CanPmPublishTask(actor, task):
  actor.role == ContractorPM
  AND actor.hasAuthorityFor(task.project.organisationId)
  AND task has reviewed eligible evidence
  AND submitted/version concurrency checks pass

CanOwnerReadEvidence(actor, evidence):
  actor.role == Owner
  AND actor.owns(evidence.projectId)
  AND evidence.exactRevision.isPublishedToOwner
```

**Not implementation code or an exhaustive set of conditions.** `ACTIVE`, task states and permission names must match the current typed schemas and shared status review. Do not implement `hasCurrentProjectAssignment` from untrusted client claims.

## 6. Rule-specific tests & negative cases

| Test ID | Actor/action | Expected check |
|---|---|---|
| PERM-01 | Owner A reads Owner B draft/tender | Denied, no body/file metadata leak. |
| PERM-02 | Contractor A reads Contractor B bid/version | Denied even when invited to same tender. |
| PERM-03 | Google-logged-in PM of unverified company performs restricted tender action | Denied per agreed eligibility rule; login never equals verification. |
| PERM-04 | Unassigned Supervisor reads/submits project task/photo | Denied by backend, regardless of route guard. |
| PERM-05 | Supervisor reads PM private wage/margin/AI Vault | Denied, explicit omission in DTO and object storage. |
| PERM-06 | Owner reads PM-reviewed but not published daily log/doc | Denied/hidden until explicit publish. |
| PERM-07 | PM tries to mark Owner task-accepted or Owner remittance-sent | Denied; role/action separation. |
| PERM-08 | PM tries to attest **physical GRN** as Supervisor | Denied; may review receipt exception instead. |
| PERM-09 | Owner uploaded proof marks bank receipt cleared automatically | Denied; requires PM verification. |
| PERM-10 | Admin views private project chat, finance proof, cost or detailed Owner address | Denied by default; only approved metadata. |
| PERM-11 | Admin authentication without MFA accesses verification decision | Denied; audit and throttle. |
| PERM-12 | Client manipulates role/project ID or a stale request version | Denied; server-side resolution and concurrency. |
| PERM-13 | Revoked assignment/session tries to access previously cached deep link | Backend denies resource and download. |
| PERM-14 | AI/RAG job uses another company's Vault chunk | Denied; tenant filter and output check. |
| PERM-15 | Owner approves variation not matching current estimate version | Denied; no contract ledger mutation. |

**Testing implementation split:** Dev1 maintains reusable identity/authorisation tests; Dev2 supplies Active/Admin policy test fixtures; frontend owners test corresponding route controls, but API integration negative tests are decisive. `IMPLEMENTED_VERIFIED` requires real auth + DB tests.

## 7. OPEN / feature-gated permissions

- Supervisor multiple assignments, invitation revocation/transfer and granular drawing rights: `OPEN_POLICY`.
- Site Engineer onboarding and assignment: `FEATURE_GATED`, no assumed physical GRN/attendance rights.
- Contractor-originated Owner-linking: `FEATURE_GATED`, no invented invitation-accept capability.
- Admin exceptional access / project field allowlist: `OPEN_POLICY`, default deny private financial/media/chat fields.
- Finance thresholds/claim and advance authority, deletion/export/retention: `OPEN_POLICY`.
- AI scope-creep and predictive outputs: draft/advisory only, additional 3 UI/permissions remain `FEATURE_GATED`.

**References:** Master BRD v2.2 §3/7/8/9/13/16; IA Permissions v2.1 §2 table; API v2.4 role scopes; DB v3.2 table+security boundaries; `../authentication/authentication_contract.md`; `../shared_statuses/status_transition_contract.md`.
