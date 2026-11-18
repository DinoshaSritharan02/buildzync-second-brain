# BuildZync — Cross-Application Workflows and Integration Handoffs

> **Second Brain workflow reference v1.0** · 18 November 2026  
> **Primary sources:** Master BRD v2.2; Owner/Contractor/Admin URS v2.2; corrected UI/UX handovers v2.1; API v2.4 (271 route registrations); Database v3.2 (98 proposed tables); Backend Architecture v1.0; DFD v1.0.  
> **Purpose:** Define who triggers, owns, sees and verifies data when a workflow crosses Owner Flutter, Contractor/Supervisor Angular, Admin Angular and shared .NET Backend. This is an integration design reference, not a claim that software is deployed.

## 1. Applications, repositories and actors

| Application / service | Local/Git repo | Role | 7-developer integration ownership |
|---|---|---|---|
| Project Owner Mobile | `buildzync-mobile-flutter` | Owner / public guest | **Dev5:** onboarding→tender/agreement; **Dev6:** ACTIVE→handover |
| Contractor + restricted Supervisor | `buildzync-web-contractor` | Contractor PM + assigned Supervisor | **Dev3:** onboarding→tender/agreement; **Dev4:** ACTIVE→handover |
| Platform Admin Web | `buildzync-web-admin` | Admin | **Dev7:** complete Admin frontend |
| Shared ASP.NET Core Backend | `buildzync-backend-dotnet` | System business authority | **Dev1:** identity→agreement + Admin backend + relevant AI; **Dev2:** ACTIVE→handover + relevant AI |
| Shared documentation/agent knowledge | `buildzync-second-brain` (separate repo) | Source reference and handoffs, **not executable code** | All seven use feature-specific logs and reviewed contracts |

**Important:** Site Supervisor is not a fourth user-facing app nor an independently deployed codebase. Admin uses *separate Angular project*, not Contractor Angular shared code. Backend is **one modular monolith** with controlled DbContext/migrations.

## 2. System boundary / communication diagram

```mermaid
flowchart TB
  OW[Owner Flutter] -->|HTTPS / OIDC flow + REST| API[ASP.NET Core Shared Backend]
  CO[Contractor Angular / PM] -->|HTTPS REST| API
  SU[Supervisor restricted Angular views] -->|HTTPS REST| API
  AD[Admin Angular / MFA] -->|HTTPS REST| API
  API --> DB[(PostgreSQL + pgvector)]
  API --> OS[(Private Object Storage)]
  API --> OQ[Transactional Outbox / .NET Worker]
  API --> AI[C# AI Gateway / provider adapters]
  OQ --> NOTIFY[Push / Email / In-App]
  API --> GOOGLE[Google OIDC]
  API --> AUDIT[Audit / observability]
```

Client apps **do not write to each other's databases directly**. Browser/mobile flags, cached role strings and notification deep links are not authoritative permission grants.

## 3. Contract hierarchy and canonical ownership

1. **Business workflow:** Latest Master BRD v2.2 and per-role URS v2.2 + corrected handovers determine required capabilities and approved exclusions.
2. **HTTP:** API v2.4 endpoint register determines registered method/path and actor scopes; only 10 key DTOs are fully typed in the current OpenAPI edition. Do not assume 271 routes have complete build-ready DTO schemas.
3. **Data:** Database v3.2 is the relational design baseline (98 proposed tables), not executed EF Core migrations.
4. **Runtime:** Shared .NET Backend alone authorises business state transitions; entity ownership/roles are checked server-side at both query and mutation boundaries.
5. **Privacy:** Admin receives governance-specific metadata projections; Owner only permitted published data; Supervisor only assigned site information; PM only own firm/project data, with private commercial fields.
6. **Events:** Transactional outbox publishes **after successful backend commit**. Notification delivery is not proof that recipient accepted/signature/payment occurred.

## 4. XAPP-01 — Contractor signup → Admin verification → directory

**Producer/consumer:** Contractor PM UI → Identity/Organisation Backend → Admin queue → Admin decision → Contractor PM + public directory.

1. PM completes email/password or **real Google OIDC** account establishment and firm onboarding, uploads BRN/CIDA.
2. Backend stores verification case separate from account authenticated/suspended state; emits scoped queue/notice.
3. Admin passes MFA, reviews evidence/checklist and enters reasoned `Verified`, `NeedsInformation`, `Rejected` (or policy-defined revocation/appeal).
4. Backend commits exact case version and audit; Contractor PM sees status notification; directory eligibility uses current authorised verified flag.

**Must not:** Google auth auto-verifies firm; firm appeal silently unsuspends user; Owner sees private BRN evidence; Admin reads project private contract.

**Tests:** Google `sub` uniqueness/account link; stale case rejection; role-gated evidence access; delayed notification delivery, revoked session.

## 5. XAPP-02 — Owner project → private tender → PM quotation → Owner agreement

**Producer/consumer:** Owner Flutter → Backend project/invite → Contractor PM → Backend quote/version → Owner Flutter → Both agreement confirms → ACTIVE backend.

1. Owner creates Draft and sends **one** direct RFQ or **two–three** competing private invitations.
2. Verified PM sees only own invite, accepts/declines and acknowledges applicable addendum.
3. PM drafts BOQ/quote, may use own Vault, explicitly submits immutable version.
4. Owner compares authorised bids and selects one submitted version. Selection does not grant ACTIVE status.
5. Owner and PM separately confirm identical agreement version. Backend activates once, records audit and exposes membership-bound execution workspace.

**Cross-app handoff fields (conceptual):** `projectId`, `ownerId`, `contractorOrgId`, `invitationId`, `quotationId`, `quotationVersion`, `agreementId`, `agreementVersion`, `ownerConfirmed`, `pmConfirmed`, `activationState`, `correlationId`. These are business-level concepts, not asserted fully typed DTO field names.

**Tests:** no rival quote leak; wrong firm denies; stale version rejects; only one signer keeps locked; idempotent activation; Owner/PM workspaces show same project.

## 6. XAPP-03 — AGREEMENT/ACTIVE boundary between Dev1 and Dev2

**Owner of activation:** Dev1 backend agreement module. **Consumer of ACTIVE status:** Dev2 backend execution modules. **Frontend owners:** Dev3/Dev5 pre-active; Dev4/Dev6 active.

| Dev1 producer contract | Dev2 consumer condition | Integration test |
|---|---|---|
| Selected quote/version | Baseline never mutated as if new proposal | exact version equality |
| Dual-confirmed agreement | `ACTIVE` only after final human confirmations | no single-sided access |
| Owner + contractor project membership | WBS/claim/doc endpoints verify project membership | cross-tenant 403/404 |
| Agreed contract amount and currency | LKR minor units; finance begins from signed baseline | arithmetic and rounding consistency |
| Activation history/outbox | Project created/opened once | duplicate event/idempotency |
| Allowed initial shared files | Execution sees only published/entitled versions | private tender file isolation |

**Parallel development:** Dev2/Dev4/Dev6 can use **seeded ACTIVE test projects** for their features while Dev1 implements real tender/agreement. Seed data cannot replace final full-flow integration tests.

## 7. XAPP-04 — Supervisor evidence → PM publication → Owner inspection

**Data handoff:** Assigned Supervisor `CON-SCR-028..030` → PM `CON-SCR-018..019` → Owner `OWN-SCR-018..020`.

1. Supervisor submits report/completed task with private photos (task completion requires evidence photo).
2. PM reviews exact private version, returns or publishes approved owner-facing evidence.
3. Owner queries only published projection/photos; may accept task or Flag Issue with reason.
4. Issue becomes task-linked rectification; Supervisor submits new evidence; PM republishes; Owner re-inspects.
5. Milestone quality sign-off requires all necessary tasks Owner-accepted, independent of finance.

```mermaid
sequenceDiagram
  participant S as Supervisor Angular
  participant B as .NET Backend
  participant P as Contractor PM Angular
  participant O as Owner Flutter
  S->>B: Submit private task/photo
  B-->>P: Awaiting PM review
  P->>B: Publish approved snapshot
  B-->>O: Published-only access
  O->>B: Accept task or Flag Issue
  alt Flag Issue
    B-->>P: Issue & rectification
    P->>B: Assign corrective task
    B-->>S: Correct and resubmit
  end
```

**Must not:** Supervisor auto-publishes; Owner sees unpublished content via guessed URL; Admin sees site photos; AI visual assessment sets accepted flag.

## 8. XAPP-05 — Material choice → PM PO → Supervisor GRN

1. Supervisor/PM requests required material in assigned ACTIVE project.
2. PM publishes 2–4 curated finish options or appropriate spec; Owner makes version-bound choice when required.
3. PM records any approved external advance / Contractor credit pathway and alone issues PO to external supplier record.
4. Supplier physically delivers without platform account; **assigned Supervisor** submits actual GRN quantity/condition/photos.
5. PM reviews discrepancies and records externally made supplier payment; material-on-order is not material-on-site.

**Boundary check:** supplier costs, unit PO prices and PM margins are not returned in Supervisor/Owner read projections beyond explicitly approved selection figures.

## 9. XAPP-06 — Claim → Owner external payment record → PM bank verification

1. PM creates claim **Draft**, then explicit `Submit` (different operations).
2. Owner approves/rejects per policy and records externally sent bank transfer with amount/date/reference/optional slip.
3. Backend marks sent evidence; **not settled**. PM independently verifies real bank credit into corporate bank account.
4. Backend records verified receipt/partial allocation with immutable source and idempotency, updates financial cleared state after verification.

**Distinct:** Claim decision; payment evidence; verified receipt; reconciled allocation. AI, push notice and slip upload cannot substitute for PM bank check. BuildZync never initiates transfer.

## 10. XAPP-07 — Document revisions and owner acknowledgement

1. PM uploads private revision; optional authorised technical check.
2. PM publishes specific version to allowed Owner and assigned Supervisor scopes.
3. Owner views and optionally acknowledges exact revision; acknowledgement does not approve project finance or engineering certification.
4. Withdrawal/replacement keeps old versions and audit; signed file URL expires and revalidates scope.

**Must not:** Owner sees draft before publication or downloads historical restricted revision due to cached URL.

## 11. XAPP-08 — Variation decisions and single contract adjustment

1. Owner/PM initiates variation; PM assesses versioned amount/day impact.
2. Owner approves/rejects **exact assessed version**; other mandatory signatures remain separately enforced by backend where approved.
3. Backend writes approved adjustment into original contract ledger **exactly once**.
4. Contractor and Owner see authorised result; new tasks/claim basis reference variation ID, but original agreement values remain immutable.
5. Scope-creep AI can submit candidate to **PM review**, never skip this variation approval.

**Test:** replay same approval and duplicate worker event do not adjust value twice.

## 12. XAPP-09 — Handover publication → Owner response → Completed

1. Contractor PM prepares versioned completion package of as-built drawings, warranties and required checklist/evidence.
2. Backend checks eligibility and publishes package version; not yet project Completed.
3. Owner accepts/acknowledges or returns with mandatory correction reason.
4. Return → PM correction and new package version; acceptance → authoritative closeout and project history/review.

**Must not:** publication alone closes project; receipt of notification is acceptance; acknowledgement is claimed to be statutory certification.

## 13. XAPP-10 — AI/RAG handoffs and privacy

| Source actor | AI workstream | Human approval gateway | Data that must stay private |
|---|---|---|---|
| Owner (Dev5) | Match, scope, budget, quote comparator, BOQ risks, agreement explanation | Owner edits/decides | Other owners' data, PM private rates |
| PM (Dev3) | Company Vault/RAG and quote draft | PM reviews before quotation submission | Own firm rates, chunk embeddings, margins |
| Supervisor (Dev4) | Voice daily-log draft | Supervisor corrects; PM later publishes | Unpublished daily logs, attendance private data |
| Owner/PM (Dev6/4) | Chat translation, milestone vision | Message author; Owner quality decision | Internal team chat, unpublished photos |
| PM (Dev4) | Scope creep/cost/schedule forecasts | PM review and normal contractual actions | PM-only finance, private historical data |

AI gateway and all 14 workflows run via Backend C# provider adapters. The final three AI alert/forecast interfaces remain **FEATURE-GATED** pending UX/security approval; custom ML.NET training optional. This does not remove them from planned product scope.

## 14. Notification and state consistency contract

| Source event | Recipients | Data allowed in event/notification | Authoritative next step |
|---|---|---|---|
| Tender invitation | Invited PM only | Invitation reference, permitted project summary | PM opens authenticated invite |
| Quote submitted | Project Owner | Quote ID/version and safe summary | Owner fetches authorised quote |
| Agreement dual confirmed | Project members | Project ID + activation status | Fetch ACTIVE project workspace |
| Supervisor report submitted | PM only | Report ID + review needed | PM reviews private evidence |
| PM task published | Owner | Task/milestone ID and publication status | Owner fetches published resource |
| Owner flags issue | PM / assigned corrective team | Task issue reference | Rectification workflow |
| Owner sends remittance proof | PM | Claim and payment evidence ID (no banking secret in push) | PM bank verifies |
| Variation decision | Affected project authorised members | Approved/rejected version ref | Fetch revised authorised projection |
| Handover published/returned | Owner or PM respectively | Package version/status | Explicit Owner review or PM correction |
| Admin verification decision | Relevant contractor | Company case status, safe summary | PM reviews evidence/next step |

All notification delivery uses durable outbox/retry as architecture requires; **no event implies a second approval**. Recipient must authenticate again for any deep-linked protected resource.

## 15. Cross-repository feature contract checklist

**Required for each integration before a feature can be called DONE:**

1. Link Owner/Contractor/Admin screen + URS use-case ID to registered API v2.4 method/path and exact request/response/error DTO. **Unspecified DTO = blocker; do not invent it.**
2. Verify Backend role, organisation, project ownership and private-file policy using negative tests.
3. Define state transition authority, exact source version, concurrency policy and idempotency for mutations.
4. Use correct v3.2 currency minor units; tax/rounding remains signed-off policy dependency.
5. Separate queued/failed notification from committed business mutation.
6. Merge short-lived PRs through protected main; run contract/integration tests against real local services, not only mocked UI.
7. Record PR/commit/test evidence in own Second Brain `Dev_log/DevX/devwork.md` + `workHistory.md`; data in logs is communication, **not** implementation proof without code/test evidence.
8. Backend migration changes use one centrally reviewed EF Core migration sequence; never generate conflicting independent model snapshots.

**Shared-file coordination examples:** Backend `BuildZyncDbContext.cs`/migrations, backend composition and auth, Contractor `app.routes.ts`, Flutter `app_router.dart` and shared DTOs have designated reviewers. Ownership details reside in separate team coordination documents, not in this business workflow specification.

## 16. Cross-app E2E acceptance suite

| ID | End-to-end verified result |
|---|---|
| X-AT-01 | Real Google Owner/PM login, account linking and company verification gate. |
| X-AT-02 | Direct tender exactly 1; competitive tender 2–3; bidder isolation on API and storage. |
| X-AT-03 | PM submits versioned quote; Owner selects; dual same-version agreement activates once. |
| X-AT-04 | Dev2 active workspace accepts Dev1's real activated project; no seeded-only success. |
| X-AT-05 | Supervisor submitted report or photo invisible to Owner until PM publish. |
| X-AT-06 | Owner task issue → PM corrective assignment → Supervisor photo → PM republish → Owner accept. |
| X-AT-07 | Physical GRN only by assigned Supervisor; private PM price inaccessible to Supervisor. |
| X-AT-08 | Owner partial external transfer recorded; PM bank verification required before cleared ledger. |
| X-AT-09 | Variation replay does not double-change baseline; no AI autonomous approval. |
| X-AT-10 | Document revisions correctly published, withdrawn and acknowledged by exact version. |
| X-AT-11 | Handover return forces resubmission; project remains open until valid Owner acceptance. |
| X-AT-12 | Admin MFA/governance and metadata-only project projection, no private finance leak. |
| X-AT-13 | Company AI Vault never cross-retrieves source chunks for another company. |
| X-AT-14 | Notification deep link without membership denied; outbox retry idempotent. |
| X-AT-15 | Suspended/revoked account loses access across all three frontend apps/API endpoints. |

## 17. Known blockers and exclusions

- Current OpenAPI v2.4: **271 method/path registrations but only 10 key fully typed DTOs**, plus documented frontend gap registers. Do not overstate contract readiness.
- Database v3.2 proposed table design is **not** executed migrations. Material rounding/tax, some exact statuses, Admin metadata allowlist, staff Google-link policy and handover/signature evidence policies remain open approval gates.
- Contractor-created Private Project inbound Owner linking and new Engineer permissions are **feature-gated**; additional 3 AI feature UIs similarly gated pending approval.
- No standalone Snag List, supplier/worker user portal, Admin support-ticket queue, in-app bank transaction system or simulated production login/payment/approval.

## 18. Source and cross-reference index

| Workflow family | Source anchors |
|---|---|
| Company onboarding/verification | Master BRD v2.2 §4; Contractor URS `WF-01`; Admin URS `ADM-JRN-04` |
| Tender and agreement | Owner URS `OWN-J03..J08`; Contractor URS `WF-02..04` |
| Active execution/quality | Contractor URS `WF-06..10`, `WF-14`; Owner URS `OWN-J09..J10` |
| Materials/finance/variations | Contractor URS `WF-08..09`, `WF-11..12`; Owner URS `OWN-J12..14` |
| Documents, chat, handover | Contractor URS `WF-13`, `WF-15`; Owner URS `OWN-J11`, `OWN-J15..16` |
| Admin governance | Admin URS `ADM-JRN-01..08`, corrected handover `ADM-SCR-001..009` |
| AI | Master BRD v2.2 §10; API v2.4 §7; v3.2 AI tables |
| DFD physical/logical traces | DFD v1.0 Level 2 P1..P12 and Level 3 auth/publication/bank/RAG |


---

## Appendix — Exact registered API v2.4 workflow anchors

These **method/path/actor scope** combinations are copied from the current API v2.4 endpoint register. They indicate **registered design contracts only**, not implemented endpoints or fully typed request/response DTOs. The executing team must use the up-to-date OpenAPI/DTO change register and security tests before integration.

| HTTP method | Registered path | Actor scope |
|---|---|---|
| `POST` | `/v1/auth/google/exchange` | `PUBLIC` |
| `POST` | `/v1/auth/mfa/verify` | `PUBLIC` |
| `POST` | `/v1/owner/projects/{projectId}/tenders` | `OWNER` |
| `POST` | `/v1/contractor/quotations/{quotationId}/submit` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/agreements/{agreementId}/sign` | `OWNER` |
| `POST` | `/v1/contractor/agreements/{agreementId}/sign` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | `OWNER` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/handover/return` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/handover/accept` | `OWNER` |
| `POST` | `/v1/admin/verification-submissions/{submissionId}/decision` | `PLATFORM_ADMIN` |
| `GET` | `/v1/notifications/stream` | `AUTHENTICATED_SCOPED` |

