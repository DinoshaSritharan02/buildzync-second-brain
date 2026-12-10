# BuildZync — Final Corrected Shared API Contract & Developer Integration Guide

**Document ID:** `BZ-SPEC-API-CONTRACT-2026-CORRECTED-V2.3`  
**Edition:** v2.3.0 — 17 November 2026  
**Target:** 3 applications • ASP.NET Core Web API • PostgreSQL 16+ • EF Core/Npgsql • private object storage • optional pgvector  
**Inventory:** 264 unique method/path operations: 182 preserved from v2.2 + 82 additional documented operations. `257` baseline implementation candidates, `4` private linking conditional, `3` optional AI extensions.  
**Release status:** Corrected engineering reference, **not production certification**. Open product decisions, fully typed DTO/OpenAPI schemas, migrations, runtime authorization/contract tests, AI model validation and deployment verification remain mandatory.  
**Authority hierarchy:** user-designated final corrected Owner/Contractor/Admin UI handovers; corrected cross-app contract; database v3.1 AI-ready; v2.2 API guide/register as historical source. Where conflicts existed, the corrected rule below is a proposed safe default; no stakeholder signoff is invented.

## 1. What changed, and what is in scope

- **Three deployed applications**, not four: Owner Flutter; Contractor Angular with restricted `/supervisor/*` role workspace; Admin Angular. Site Engineer is restricted and remains gated until permission/onboarding signoff. No worker or supplier account.
- **Private tendering**: Direct Quote to **1** contractor, or Competitive Tender to **2–3** distinct verified contractors. Save which files each bidder may see; enforce blind-budget disclosure rules and addenda acknowledgment.
- **Bid history**: submitted quotations are immutable versioned records; BOQ `amount_lkr = null` is unpriced, never 0. Agreement/award references the exact quotation revision.
- **Human approval chain**: Supervisor creates/submits evidence; PM reviews and *publishes*; Owner sees only published evidence and then accepts/flags defects. No standalone issue/snag module. Handover return has its own event history.
- **Finance**: `MilestoneStage`, `MaterialAdvance`, and `WorkforceSalary` are distinct claim categories. Three-part base/variation/unforeseen detail applies where relevant to milestone stages. External Owner transfer, bank evidence, Contractor credited funds, allocations and clearing are separate events. No in-app payment collection.
- **Admin privacy**: governance metadata and compliant evidence only; no bank slips, internal rates, owner–contractor chat, private vault or claims breakdown by default.
- **AI**: 11 UI-designed features receive API/data contracts; 3 additional prediction/scope-creep features are **disabled until approved**. AI never authorizes a variation, construction inspection, claim or payment.
- **Source register reconciliation**: 179 CSV rows include 2 malformed non-endpoint rows and 8 standalone Issues/Quality operations conflicting with final scope. Each source row is tracked separately; the new canonical 264-operation list does not silently treat old aliases as valid active endpoints.

### 1.1 Authoritative design decisions and unresolved release gates

| Decision | Corrected design baseline | Approval state |
|---|---|---|
| D01 Private project claim | Token hash, expiry, invited recipient binding, explicit Owner consent, project claim event. Disable `private-owner` operations until UX/identity policy is approved. | OPEN / feature-gated |
| D02 Tender limits | Direct 1 or Competitive 2–3; deadline, addenda, selective attachment visibility. | Locked to corrected Owner UI |
| D03 Quotations and BOQ | Immutable quotation revisions; null amounts distinct from zero; award revision ID. | Design resolved |
| D04 Agreement | Review then two separately authenticated agreement signatures; activated only after both sign same immutable revision. | Signature evidence/legal method OPEN |
| D05 Defect model | Task-linked defect events; PM evidence publication before Owner acceptance; handover return for closeout. | Locked to corrected UI |
| D06 Field/site staff | Only assigned SiteSupervisor writes attendance and physical GRN; Engineer cannot inherit these writes. Photo file-purge worker required. | Engineer onboarding/GPS retention OPEN |
| D07 Claims/payment | 3 categories; optional stage breakdown; claim approval then external remittance then verified allocation; no duplicate credits. | Tax/rounding/advance policy OPEN |
| D08 Finish package | PM curates/publishes 2–4 options. Owner selection is not a signed contract amendment; use approved adjustment ledger. | Upgrade delta application policy OPEN |
| D09 AI models | Configurable prompt/model/version/embedding dimension; privacy-safe RAG and citations; 3 optional features gated. | Provider/model and 3 AI UI/API approvals OPEN |
| D10 Admin data | Strict allowlist. Commercial audits contain sanitized compliance metadata, not financial data. | Final legal/privacy allowlist OPEN |

## 2. System boundary and security contract

![Three application shared API boundary](assets/platform.png)


**Applications and actors.** `OWNER`, `CONTRACTOR_PM`, `SITE_SUPERVISOR`, `PLATFORM_ADMIN`, plus conditional `SITE_ENGINEER` restricted to explicitly allowlisted site reads. The labels in this guide describe authorization roles, **not** proof that a user belongs to the requested project. Each object request must check authenticated identity, account state, organisation membership, project membership, object ownership, and publication state.

**Scopes.** `PUBLIC` only exposes approved contractor directory and authentication; `SESSION` is refresh-token rotation; `AUTHENTICATED_SCOPED` is own profile/notifications/files only after object ownership; `PROJECT_MEMBER_SCOPED` is permission-tested for the exact project and channel. A 403 can be returned for allowed discovery; for unauthorized object probes respond with 404 to avoid ID enumeration where appropriate.

**Cross-tenant isolation.** `org_id` for internal rates, AI Vault, source documents, staff, vendor costs and cost plans is taken from server-verified membership, never a trusted client body. PostgreSQL RLS and explicit `WHERE project_id/org_id` predicates act as defense in depth. Write APIs validate linked object IDs belong to the same scoped project/organisation. Admin has no implicit read-through bypass.

**File security.** Upload to a private object store via short-lived typed upload session, then verify actual MIME, bytes and SHA-256 before associating `file_assets.id`. Return temporary authenticated download grants only for authorized object/version. Do not accept arbitrary client `fileUrl`, `photoUrl`, `slipUrl`, or cloud storage URL into a published reference. Malware/size scanning, SSRF prevention and retention/deletion outbox needed.

**Privacy.** Require minimal data retention; sensitive NIC, phone, exact GPS, attendance photos, bank references, AI prompts must not enter general analytics or logs. Muster verification queues object deletion and truthfully returns `Pending` until the object store confirms deletion. Do not represent a database URL-null trigger as storage deletion or as automatic legal compliance.

### 2.1 Field-level visibility

| Object / fields | Owner | Contractor PM | Site Supervisor | Admin |
|---|---|---|---|---|
| Signed contract total and Owner approved claim | Own project | Own project | Status only | Hidden by default |
| Private contractor cost, wage, margins | Hidden | Own organisation | Hidden | Hidden |
| PO line quantity / supplier price | Hidden | Full | Assigned receipt quantity only; prices omitted | Hidden |
| Bank slips, references, verified allocations | Own project | Own project | Hidden | Hidden |
| Site muster photo | Hidden | Pre-deletion verification only | Upload/manage own pending record | Hidden |
| Project documents / task evidence | PM-published versions | Assigned org full | Assigned site subset | Compliance-only allowlist |
| Owner–PM chat | Own thread | Own thread | Hidden | Hidden |
| Internal team chat | Hidden | Assigned team | Assigned team | Hidden |
| Company AI vault documents, embeddings | Hidden | Own org only | Hidden | Usage totals only |
| Admin governance and audit history | Hidden | Own-org event subset when allowed | Hidden | Authorized fields with audit |

## 3. API standards, common DTOs and transport

- **URL:** `/v1/...`. Path variables are unique and semantically named (`projectId`, `claimId`, `taskId`) in all final operations, including multi-ID routes. Use HTTPS only and version additive changes.
- **Currency:** Whole LKR `int64` JSON numbers; no floating-point computation. Validate rounding/tax policy before financial release. `null` unpriced BOQ line must not be coerced to 0. Store monetary columns as PostgreSQL `BIGINT` per v3.1 compatibility; consider `numeric` only after approved migration design.
- **Time:** UTC ISO-8601 timestamps (`date-time`) and local date-only field (`YYYY-MM-DD`) for attendance/work day. UI localizes to `Asia/Colombo`. Locale values `en`, `ta`, `si`.
- **Pagination:** `page`, `pageSize` (capped), `total` and stable sorting (e.g., createdAt+id). For mutable event/chat streams, cursor-based reads preferred. `ListEnvelope<T>={items, page/pageSize, hasMore, total?}`.
- **Idempotency:** Require `Idempotency-Key` on financial posting, signing, quotation submission, publish, token claiming, and AI job creation. Store replay outcome per actor/resource/key; never double-book adjustment or credit.
- **Optimistic concurrency:** Use `If-Match`/row version on draft edits, confirmation and approvals; 409/412 on stale revisions. App screens should display stale-data recovery, not silently overwrite.
- **Error format:** `application/problem+json` RFC 9457 style with `type`, `title`, `status`, `detail`, `instance`, and extensions `errorCode`, `traceId`, `fieldErrors`. No secrets or raw SQL/provider details. 400 malformed; 401 unauthenticated; 403 unauthorized; 404 missing/masked resource; 409 conflict; 412 stale ETag; 422 rule violation; 429 rate limit; 500 internal.
- **Token security:** Short-lived access JWT + rotating hashed refresh tokens; safe HttpOnly cookie for browser refresh, CSRF protection when cookie auth used, secure logout revocation. Admin real MFA required; demo OTP must never be accepted. Rate-limit challenge issuance/verification; password reset no email-account enumeration.
- **Async jobs:** 202 + `jobId`, poll `/v1/ai/jobs/{jobId}` or authorized SSE. SSE contains safe IDs/event kinds only, `Last-Event-ID` replay, heartbeat and reconnect. Do not pass bearer JWT in URL query. `fetch` streaming headers or secure cookie-based transport with CSRF controls must be chosen.
- **Swagger/OpenAPI:** Machine-readable starter included and valid as an OpenAPI 3.1 route/role inventory; generic DTO placeholders are intentionally flagged; every production DTO must later be expanded into concrete schema and tested against real controllers and Flutter/Angular clients.

### 3.1 Error payload
```json
{
  "type": "https://buildzync.example/problems/business-rule",
  "title": "Business rule violated",
  "status": 422,
  "detail": "Every task in the milestone must be owner-accepted before milestone signoff.",
  "instance": "/v1/owner/projects/prj_123/milestones/ms_123/accept",
  "errorCode": "MILESTONE_TASK_ACCEPTANCE_REQUIRED",
  "traceId": "trc_example_123",
  "fieldErrors": [
    {
      "field": "milestoneId",
      "code": "TASKS_PENDING"
    }
  ]
}
```

### 3.2 Key request examples

**Private tender: competitive invitation** (`POST /v1/owner/projects/{projectId}/tenders`; direct quotation uses mode `Direct` and exactly one organisation).
```json
{
  "mode": "Competitive",
  "contractorOrgIds": [
    "org_verified_1",
    "org_verified_2"
  ],
  "deadline": "2026-12-01T11:30:00Z",
  "discloseBudget": false,
  "sharedAttachmentIdsByContractor": {
    "org_verified_1": [
      "asset_drawing_1"
    ],
    "org_verified_2": [
      "asset_drawing_1",
      "asset_soil_2"
    ]
  }
}
```

**Claim categories:** Stage, advance, salary draw have different source rules. `MilestoneStage` requires an accepted milestone; `MaterialAdvance` requires approved selected material/advance reference; `WorkforceSalary` requires PM-verified attendance/salary pool and must not expose wage lines to Owner. Never include the same work in both stage and salary invoices. This is a validation **proposal** pending approved commercial policy.
```json
{
  "claimCategory": "MilestoneStage",
  "milestoneId": "ms_001",
  "baseAmountLkr": 320000,
  "variationAmountLkr": 20000,
  "unforeseenAmountLkr": 0,
  "totalAmountLkr": 340000,
  "sourceIds": [
    "accepted_milestone_001",
    "approved_variation_002"
  ],
  "idempotencyKey": "client-generated-unique-request-key"
}
```

**Owner bank proof is not cleared funds.** The Owner posts `paymentEventId` with `amountLkr`, `slipFileAssetId`, reference, transfer time. PM validates actual bank credit and allocates verified credit to outstanding claims. `ClaimOutstanding = approvedAmount - sum(verified posted allocations)`. Reject over-allocation, negative amounts, duplicated bank reference+idempotency scope and self-confirmation.

## 4. Enforced cross-app state machines

### 4.1 Tender and agreement
No public tender board; no uninvited bidder access. Award only eligible current submitted revision.

`DraftProject → TenderReady → Direct(1) or Competitive(2–3) → Invitations → AddendaAcknowledged → SubmittedQuotationVersion → SelectedRevision → AgreementReviewed → OwnerSigned + PMSigned → Active`

### 4.2 Task evidence and inspection
Supervisor completion not directly visible to Owner. PM review/publish explicit. Owner acceptance never indicates structural certification.

`TaskAssigned → InProgress → SubmittedForPMReview → PMReviewed / Returned → PublishedToOwner → OwnerAccepted or Flagged → Rectified + RePublished → OwnerAccepted → MilestoneAccepted`

### 4.3 Daily report
Same submitted report may be returned for a newer revision; published snapshot immutable.

`Draft → Submitted → PMReviewed / Returned → PMApproved → PublishedToOwner → OwnerViewed`

### 4.4 Controlled documents
Acknowledgement must target exact published revision ID; hiding old versions does not erase audit.

`RevisionDraft → TechnicalReviewed → PMPublished → OwnerViewed → OwnerAcknowledged; newer revision supersedes published revision only when published`

### 4.5 Payment and finance
No BuildZync bank transfer. Authorized project finance is ledger-derived, and claimed sum can differ from verified paid sum.

`ClaimDraft → ClaimSubmitted → OwnerApproved / Disputed → OwnerSentProof → ContractorBankVerified (partial/full) → AllocationPosted → PartiallyPaid / Cleared`

### 4.6 Variation and material choice
Selection does not post signed contract adjustment. AI cannot approve draft.

`PMOptionDraft → PMPublished(2–4) → OwnerSelected → Estimate/VariationDraft → OwnerApproved → PMConfirmed → UniqueContractAdjustmentPosted → ExecutionTracked`

### 4.7 Muster data retention
Database trigger alone cannot purge object store.

`SupervisorSubmittedWithConsent → PMVerified → DeletionQueued → StorageDeleted → PhotoPurgedConfirmed (errors retried and alerted)`

### 4.8 Conditional AI
Advisory previews never auto-commit domain data.

`FeatureConfigured → AuthorizedInput → JobQueued/Running → OutputValidated → HumanReviewed → (optional explicit authorized domain action)`

## 5. Canonical method/path endpoint contract

**Reading this register:** each row has actual method/path, actor authority, operation intent, expected request and response type. All roles are further restricted to own project/organisation/object. A state marker in the supporting CSV (`core`, `conditional_private_link`, `conditional_ai_extension`) is authoritative for rollout; `core` means proposed baseline, **not** proof of implementation. Screen labels were reconciled to final UI handovers; a shared endpoint can serve more than one screen.

### 5.01 Module 01 — Identity, Authentication & Session Security (16 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `POST /v1/auth/contractor/register` | `PUBLIC` | Initial registration for Main Contractor corporate accounts . | `ContractorRegistrationRequest` (legalName, tradingName, brn, cidaGrade, pmEmail, password) | RegistrationReceipt {userId, verificationRequired:true} (session only after checks) |
| `POST /v1/auth/mfa/verify` | `PUBLIC` | Complete TOTP / SMS challenge for MFA-enabled accounts. | MfaChallengeVerifyRequest {challengeId,tempToken,code}; one-time, rate-limited | `AuthResult` (full session JWT) |
| `POST /v1/auth/owner/register` | `PUBLIC` | Self-registration for Project Owners in Flutter App . | `OwnerRegistrationRequest` (name, email, phone, password, address, nic) | RegistrationReceipt {userId, verificationRequired:true} (session only after checks) |
| `POST /v1/auth/recovery/complete` | `PUBLIC` | Set new password using recovery token. | `RecoveryCompleteRequest` (token, newPassword) | `CommandReceipt` (status: Success) |
| `POST /v1/auth/recovery/start` | `PUBLIC` | Initiate password recovery via email / SMS OTP. | `RecoveryStartRequest` (email) | CommandReceipt {accepted:true} (identical for known/unknown account; no enumeration) |
| `POST /v1/auth/session/refresh` | `SESSION` | Rotate refresh token and issue new 15-minute access token. | `RefreshSessionRequest` (refreshToken) | `AuthResult` (new accessToken, new refreshToken) |
| `POST /v1/auth/sign-in` | `PUBLIC` | Credential sign-in across all roles with brute-force rate-limiting. | `SignInRequest` (email, password) | `AuthResult` (accessToken, refreshToken, userCategory, roleProfile) |
| `POST /v1/auth/sign-out` | `AUTHENTICATED_SCOPED` | Invalidate current session token. | None (Bearer header) | `CommandReceipt` (status: LoggedOut) |
| `POST /v1/auth/supervisor-invitations/accept` | `PUBLIC` | Invited Site Supervisor/Engineer completes onboarding and sets password. | `SupervisorInviteAcceptRequest` (token, password) | `AuthResult` (session initialized) |
| `GET /v1/me` | `AUTHENTICATED_SCOPED` | Retrieve current user profile, organization context, and locale preference. | None | `MyProfile` (userId, email, name, role, orgId, preferredLocale) |
| `PATCH /v1/me` | `AUTHENTICATED_SCOPED` | Update editable profile fields (name, phone, address, preferredLocale). | `ProfileUpdateRequest` | `MyProfile` (updated profile) |
| `POST /v1/me/mfa/confirm` | `AUTHENTICATED_SCOPED` | Verify initial TOTP code to finalize MFA enablement. | `MfaVerifyRequest` (code) | `CommandReceipt` (mfaEnabled: true) |
| `POST /v1/me/mfa/enable` | `AUTHENTICATED_SCOPED` | Initiate two-factor authentication setup. | None | MfaSetupResponse {setupId, otpauthUri, expiresAt} (secret is one-time, never logged) |
| `POST /v1/me/password` | `AUTHENTICATED_SCOPED` | Change account password with old password verification. | `PasswordChangeRequest` (oldPassword, newPassword) | `CommandReceipt` (tokenVersion incremented) |
| `GET /v1/me/sessions` | `AUTHENTICATED_SCOPED` | List active client sessions and device types. | None | `Array<SessionInfo>` (device, ip, lastActiveAt) |
| `DELETE /v1/me/sessions` | `AUTHENTICATED_SCOPED` | Revoke all other active sessions (force logout). | None | `CommandReceipt` (revokedCount: n) |

### 5.02 Module 02 — Organisations, Contractor Discovery & Verification (18 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/verification-queue` | `PLATFORM_ADMIN` | Platform Admin compliance review queue . | Query: `status`, `cidaGrade`, `page` | `ListEnvelope<VerificationQueueItem>` |
| `GET /v1/contractor/company` | `CONTRACTOR_PM` | Retrieve own company profile, CIDA status, and registration details . | None | `ContractorCompanyDetail` |
| `PATCH /v1/contractor/company` | `CONTRACTOR_PM` | Edit company bio, operating districts, specialties, and hero images. | `CompanyUpdateRequest` | `ContractorCompanyDetail` |
| `POST /v1/contractor/company/portfolio` | `CONTRACTOR_PM` | Upload showcase completed build to company portfolio. | `PortfolioItemCreateRequest` (title, scale, photos) | `PortfolioItem` |
| `DELETE /v1/contractor/company/portfolio/{portfolioId}` | `CONTRACTOR_PM` | Remove showcase item from portfolio. | Path: portfolioId | `CommandReceipt` |
| `GET /v1/contractor/company/staff` | `CONTRACTOR_PM` | List employed Site Supervisors and Site Engineers . | None | `Array<StaffMemberItem>` |
| `GET /v1/contractor/company/staff/invitations` | `CONTRACTOR_PM` | List invitations, expiry and acceptance status for site staff. | Query: page | ListEnvelope<StaffInvitation> |
| `POST /v1/contractor/company/staff/invitations` | `CONTRACTOR_PM` | Invite a new Site Supervisor or Engineer via email/SMS. | `StaffInviteRequest` (name, email, phone, role) | `StaffInvitationReceipt` |
| `DELETE /v1/contractor/company/staff/{staffId}` | `CONTRACTOR_PM` | Deactivate staff member and revoke all site assignments. | Path: staffId | `CommandReceipt` |
| `GET /v1/contractor/company/verification` | `CONTRACTOR_PM` | View current CIDA/BRN verification submission state. | None | `VerificationStatusResponse` |
| `POST /v1/contractor/company/verification` | `CONTRACTOR_PM` | Submit CIDA license, BR certificate, and tax clearance PDFs. | `VerificationSubmitRequest` (cidaDocUrl, brnDocUrl) | `VerificationSubmissionReceipt` |
| `GET /v1/contractor/company/verification-submissions` | `CONTRACTOR_PM` | List current and historical organisation verification submissions. | Query: page | ListEnvelope<VerificationSubmission> |
| `POST /v1/contractor/company/verification-submissions/{submissionId}/corrections` | `CONTRACTOR_PM` | Resubmit corrected verification evidence; preserve superseded evidence/audit history. | VerificationCorrectionRequest {documentFileAssetIds[],notes} | VerificationSubmissionReceipt |
| `GET /v1/owner/saved-contractors` | `OWNER` | List contractors bookmarked by current Project Owner. | None | `Array<SavedContractorItem>` |
| `POST /v1/owner/saved-contractors` | `OWNER` | Bookmark a contractor organization. | `SaveContractorRequest` (organisationId) | `SavedContractorItem` |
| `DELETE /v1/owner/saved-contractors/{organisationId}` | `OWNER` | Remove a contractor from bookmark shortlist. | Path: organisationId | `CommandReceipt` |
| `GET /v1/public/contractors` | `PUBLIC` | Browse verified contractor directory with filter chips . | Query: `district`, `cidaGrade`, `category`, `page` | `ListEnvelope<ContractorPublicCard>` |
| `GET /v1/public/contractors/{organisationId}` | `PUBLIC` | Retrieve complete public contractor profile, bio, portfolio & reviews . | Path: organisationId | `ContractorPublicProfile` |

### 5.03 Module 03 — Projects, Attachments, Status History & Private Invitations (19 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/contractor/projects` | `CONTRACTOR_PM` | List active, tendering, and handed-over projects for contractor firm. | Query: `status`, `page` | `ListEnvelope<ContractorProjectSummary>` |
| `POST /v1/contractor/projects/private` | `CONTRACTOR_PM` **[GATED]** | [FEATURE-GATED] Contractor PM originates private project on behalf of client. Prohibit activation or financial disclosure before Owner claim and project-level confirmation. | `PrivateProjectCreateRequest` (title, clientEmail, budget) | `ContractorProjectDetail` |
| `GET /v1/contractor/projects/{projectId}` | `CONTRACTOR_PM` | Access Contractor project workspace and control dashboard . | Path: projectId | `ContractorWorkspaceDetail` |
| `POST /v1/contractor/projects/{projectId}/private-owner-invites` | `CONTRACTOR_PM` **[GATED]** | [FEATURE-GATED] Issue secure invite link for prospective client to claim project. Prohibit activation or financial disclosure before Owner claim and project-level confirmation. | `PrivateInviteRequest` (ownerEmail, ownerPhone) | `PrivateInviteReceipt` (claimToken, deepLinkUrl) |
| `GET /v1/contractor/projects/{projectId}/staff-assignments` | `CONTRACTOR_PM` | List project-scoped Supervisor assignments and feature-gated Engineer access. | Path: projectId | ListEnvelope<ProjectStaffAssignment> |
| `POST /v1/contractor/projects/{projectId}/staff-assignments` | `CONTRACTOR_PM` | Assign already-invited staff to site by explicit role and capability allowlist. | ProjectStaffAssignmentRequest {userId,role,capabilities?} | ProjectStaffAssignment |
| `POST /v1/contractor/projects/{projectId}/staff-assignments/{assignmentId}/revoke` | `CONTRACTOR_PM` | Revoke project access immediately including active sessions and SSE subscriptions. | RevocationRequest {reason} | CommandReceipt |
| `POST /v1/owner/private-owner-invites/{inviteId}/decline` | `OWNER` **[GATED]** | [FEATURE-GATED] Owner declines private contractor-created draft invitation. | ReasonRequest {reason?} | CommandReceipt |
| `GET /v1/owner/projects` | `OWNER` | List all projects owned by authenticated Project Owner . | Query: `status`, `page` | `ListEnvelope<OwnerProjectSummary>` |
| `POST /v1/owner/projects` | `OWNER` | Create initial project draft from Wizard . | `ProjectCreateRequest` (title, location, budget, months) | `OwnerProjectDetail` |
| `POST /v1/owner/projects/claim-invite` | `OWNER` **[GATED]** | [FEATURE-GATED] Authorized Owner accepts invited contractor-originated draft with email/phone-bound, hashed, single-use unexpired token and explicit consent; sets owner_user_id from NULL; PM stays linked as creator, not Owner. | `ClaimInviteRequest` (claimToken) | `OwnerProjectDetail` (ownership transferred) |
| `GET /v1/owner/projects/{projectId}` | `OWNER` | Retrieve complete project detail, status, and draft readiness score. | Path: projectId | `OwnerProjectDetail` |
| `PATCH /v1/owner/projects/{projectId}` | `OWNER` | Update editable project details during Draft stage. | `ProjectUpdateRequest` | `OwnerProjectDetail` |
| `POST /v1/owner/projects/{projectId}/attachments` | `OWNER` | Upload architectural plans, survey drawings, or soil test PDFs. | Multipart / `AttachmentUploadRequest` | `ProjectAttachmentItem` |
| `DELETE /v1/owner/projects/{projectId}/attachments/{attachmentId}` | `OWNER` | Delete project attachment prior to contract award. | Path: projectId, attachmentId | `CommandReceipt` |
| `POST /v1/owner/projects/{projectId}/mark-tender-ready` | `OWNER` | Validate readiness (0-100%) and lock specifications for tendering. | None | `ProjectReadinessResult` (readinessPct: 100) |
| `GET /v1/projects/{projectId}/status-history` | `PROJECT_MEMBER_SCOPED` | Audit timeline of all project status state transitions. | Path: projectId | `Array<ProjectStatusHistoryItem>` |
| `GET /v1/supervisor/projects` | `SITE_SUPERVISOR` | List only assigned sites without commercial totals. | Query: page | ListEnvelope<AssignedSiteCard> |
| `GET /v1/supervisor/projects/{projectId}` | `SITE_SUPERVISOR` | Read assigned site execution view; deny off-project, mask Owner personal details. | Path: projectId | SupervisorSiteDetail |

### 5.04 Module 04 — Tendering, Structured Quotations (BOQ) & Dual Agreements (25 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/tenders` | `PLATFORM_ADMIN` | View tender counts, status, age and compliance metadata only; no quote pricing, blind budgets or confidential attachments. | Query: `district`, `status`, `page` | ListEnvelope<AdminTenderMetadata> |
| `GET /v1/agreements/{agreementId}` | `PROJECT_MEMBER_SCOPED` | Retrieve formal contract document, terms, retention %, and signing state . | Path: agreementId | `AgreementDetailResponse` |
| `POST /v1/contractor/agreements/{agreementId}/sign` | `CONTRACTOR_PM` | Step 2 of Dual Confirmation: Contractor PM signs contract, activating project. | `DigitalSignatureRequest` (signatoryName, timestamp) | `AgreementActivationReceipt` (status: ActiveConfirmed) |
| `PATCH /v1/contractor/quotations/{quotationId}` | `CONTRACTOR_PM` | Modify unlocked quotation draft; completed revisions are immutable. | QuotationDraftUpdate {boqLines?,dates?,exclusions?} | QuotationDraft |
| `POST /v1/contractor/quotations/{quotationId}/revisions` | `CONTRACTOR_PM` | Create new version after clarification/addendum; previous submitted version remains immutable. | QuotationRevisionRequest {basedOnVersionId,reason} | QuotationDraft |
| `POST /v1/contractor/quotations/{quotationId}/submit` | `CONTRACTOR_PM` | Submit immutable quotation revision; validate no unacknowledged addenda and unpriced BOQ lines remain null. | QuotationSubmitConfirmation {expectedVersion} | QuotationReceipt |
| `GET /v1/contractor/tenders` | `CONTRACTOR_PM` | List incoming tender invitations in Contractor Tenders Inbox . | Query: `status`, `page` | `ListEnvelope<ContractorTenderSummary>` |
| `GET /v1/contractor/tenders/{tenderId}` | `CONTRACTOR_PM` | Inspect complete tender package, drawings, and scope specifications. | Path: tenderId | `ContractorTenderPackage` |
| `POST /v1/contractor/tenders/{tenderId}/acknowledge-addendum` | `CONTRACTOR_PM` | Record bidder acknowledgment of latest tender addendum version before quote submission. | TenderAddendumAcknowledgeRequest {addendumId,version} | CommandReceipt |
| `POST /v1/contractor/tenders/{tenderId}/decline` | `CONTRACTOR_PM` | Formally decline tender invitation with mandatory reason code. | `TenderDeclineRequest` (reasonCode, explanation) | `CommandReceipt` |
| `POST /v1/contractor/tenders/{tenderId}/quotes` | `CONTRACTOR_PM` | Create quotation draft/version associated with one tender invitation. No award before submitted immutable revision; NULL amount means unpriced, not zero. | QuotationCreateRequest {boqLines[], estimatedDurationDays, proposedStartDate, exclusions[]} | QuotationDraft {quotationId, version, status: Draft} |
| `POST /v1/owner/agreements/{agreementId}/sign` | `OWNER` | Step 1 of Dual Confirmation: Project Owner digitally executes contract. | `DigitalSignatureRequest` (signatoryName, timestamp) | `AgreementSigningReceipt` (ownerSigned: true) |
| `GET /v1/owner/projects/{projectId}/tenders` | `OWNER` | List tender rounds/invitations with contractor responses and addenda acknowledgements. | Path: projectId | ListEnvelope<TenderTrackingItem> |
| `POST /v1/owner/projects/{projectId}/tenders` | `OWNER` | Create direct request (exactly one selected contractor) OR competitive private tender (2–3 distinct verified contractors); snapshot shared attachments, blind budget and deadline per invitation. | TenderIssueRequest {mode: Direct\|Competitive, contractorOrgIds, sharedAttachmentIdsByContractor, discloseBudget, deadline, idempotencyKey} | TenderRoundReceipt {tenderRoundId, invitations[]} |
| `POST /v1/owner/projects/{projectId}/tenders/cancel` | `OWNER` | Formally cancel open tendering process prior to contract execution. | `TenderCancelRequest` (reason) | `CommandReceipt` |
| `GET /v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison` | `OWNER` | Bids comparison matrix: side-by-side BOQ trade rates & timelines . | Path: projectId, tenderId | `BidsComparisonMatrixResponse` |
| `POST /v1/owner/projects/{projectId}/tenders/{tenderId}/invitations/{invitationId}/withdraw` | `OWNER` | Withdraw a pending invitation before eligible contract execution and notify bidder. | ReasonRequest {reason} | CommandReceipt |
| `GET /v1/owner/projects/{projectId}/tenders/{tenderId}/quotes` | `OWNER` | List all received contractor quotations for the tendered build. | Path: projectId, tenderId | `Array<QuotationSummaryItem>` |
| `POST /v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award` | `OWNER` | Select only submitted, current eligible quotation revision; create immutable agreement draft bound to exact quotationVersionId. | Path: projectId, tenderId, quotationId | `AgreementDraftResponse` (agreementId) |
| `GET /v1/owner/quotations/{quotationId}` | `OWNER` | Read awarded/eligible quotation version and BOQ including null unpriced items. | Path: quotationId | OwnerQuotationDetail |
| `POST /v1/owner/tenders/{tenderId}/addenda` | `OWNER` | Broadcast drawing clarification or technical addendum to all active bidders. | `TenderAddendumRequest` (noteText, docUrl) | `CommandReceipt` |
| `GET /v1/quotations/{quotationId}/boq-lines` | `AUTHENTICATED_SCOPED` | Itemized BOQ lines with quantity, rate LKR, and nullable unpriced flags. | Path: quotationId | `Array<QuotationLineItemDTO>` |
| `POST /v1/tender-clarifications` | `AUTHENTICATED_SCOPED` | Post pre-award technical query or response between Owner and bidder. | `ClarificationMessageRequest` (quotationId, messageText) | `ClarificationMessageReceipt` |
| `GET /v1/tender-clarifications/{quotationId}` | `AUTHENTICATED_SCOPED` | Fetch clarification conversation history for a specific quotation. | Path: quotationId | `Array<ClarificationMessageItem>` |
| `GET /v1/tenders/{tenderId}/addenda` | `AUTHENTICATED_SCOPED` | Fetch all published addenda for a tender. | Path: tenderId | `Array<TenderAddendumItem>` |

### 5.05 Module 05 — WBS Planning, Milestones, Site Tasks & Normalized Defect Triage (19 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `POST /v1/contractor/projects/{projectId}/milestones` | `CONTRACTOR_PM` | Create or adjust milestone (validates total weight sums to 100%). | `MilestoneCreateRequest` (title, targetDate, weightPct) | `MilestoneDetailItem` |
| `POST /v1/contractor/projects/{projectId}/rfis/{rfiId}/respond` | `CONTRACTOR_PM` | Provide formal engineering clarification / instructions on RFI. | `RfiRespondRequest` (responseText) | `RfiDetailItem` (status: Answered) |
| `POST /v1/contractor/projects/{projectId}/tasks` | `CONTRACTOR_PM` | Schedule an execution task under a milestone and assign to site engineer. | `TaskCreateRequest` (title, dates, assigneeUserId) | `ProjectTaskItem` |
| `PATCH /v1/contractor/projects/{projectId}/tasks/{taskId}` | `CONTRACTOR_PM` | Update task scheduling, assignee, dependencies and baseline with concurrency check. | TaskUpdateRequest {dates?,assigneeUserId?,expectedVersion} | ProjectTaskItem |
| `POST /v1/contractor/projects/{projectId}/tasks/{taskId}/dependencies` | `CONTRACTOR_PM` | Add a task predecessor dependency; reject self-loop and transitive cycles. | TaskDependencyCreateRequest {predecessorTaskId,type} | TaskDependency |
| `DELETE /v1/contractor/projects/{projectId}/tasks/{taskId}/dependencies/{dependencyId}` | `CONTRACTOR_PM` | Remove dependency with audited schedule recomputation. | None | CommandReceipt |
| `POST /v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | `CONTRACTOR_PM` | Publish PM-vetted task/evidence to Owner; preserve immutable evidence revisions and reviewer. | TaskPublishRequest {evidenceIds[],reviewComment?} | TaskPublicationReceipt |
| `POST /v1/contractor/projects/{projectId}/work-packages` | `CONTRACTOR_PM` | Create new WBS package (e.g., 'Substructure & Foundation'). | `WorkPackageCreateRequest` (code, title, desc) | `WorkPackageItem` |
| `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/accept` | `OWNER` | Accept milestone only if every included Owner-visible task accepted and no open defects. | MilestoneAcceptanceRequest {expectedTaskSetVersion} | MilestoneAcceptanceReceipt |
| `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/accept` | `OWNER` | Owner accepts published task evidence only. Task must be published, have latest evidence and pass assignment/ownership checks; milestone signoff separate. | None | `ProjectTaskItem` (ownerAccepted: true) |
| `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | `OWNER` | **Normalized Defect Flagging:** Rejects evidence photo, records defect note. | `TaskDefectFlagRequest` (issueNote, photoUrl) | `ProjectTaskItem` (ownerIssueStatus: Flagged) |
| `GET /v1/projects/{projectId}/milestones` | `PROJECT_MEMBER_SCOPED` | List project milestones with sequence, weight %, and billing status. | Path: projectId | `Array<MilestoneDetailItem>` |
| `GET /v1/projects/{projectId}/milestones/{milestoneId}/tasks` | `PROJECT_MEMBER_SCOPED` | List all granular execution tasks under a milestone. | Path: projectId, milestoneId | `Array<ProjectTaskItem>` |
| `GET /v1/projects/{projectId}/rfis` | `PROJECT_MEMBER_SCOPED` | List technical Requests for Information (RFIs) on site . | Path: projectId, Query: `status` | `Array<RfiDetailItem>` |
| `GET /v1/projects/{projectId}/work-packages` | `PROJECT_MEMBER_SCOPED` | Fetch WBS phases and structural packages . | Path: projectId | `Array<WorkPackageItem>` |
| `POST /v1/supervisor/projects/{projectId}/rfis` | `SITE_SUPERVISOR` | Raise RFI to structural engineer or Contractor PM regarding drawing discrepancy. | `RfiCreateRequest` (subject, questionText, urgency) | `RfiDetailItem` |
| `PATCH /v1/supervisor/projects/{projectId}/tasks/{taskId}` | `SITE_SUPERVISOR` | Update live task progress percentage (0-100%) and daily notes. | `TaskProgressUpdateRequest` (completionPct: 80) | `ProjectTaskItem` |
| `POST /v1/supervisor/projects/{projectId}/tasks/{taskId}/complete` | `SITE_SUPERVISOR` | Supervisor submits task evidence for PM verification; Owner cannot see evidence until PM publishes the task. | `TaskCompletionSubmitRequest` (evidencePhotos: []) | TaskSubmissionReceipt {status: SubmittedForPMReview} |
| `POST /v1/supervisor/projects/{projectId}/tasks/{taskId}/rectify` | `SITE_SUPERVISOR` | **Supervisor Rectification:** Submits rectified work proof photos for re-inspection. | `TaskRectificationRequest` (notes, evidencePhotos: []) | `ProjectTaskItem` (ownerIssueStatus: Rectifying) |

### 5.06 Module 06 — Field Workforce, Daily Muster Verification & Site Logs (21 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/contractor/projects/{projectId}/attendance/muster` | `CONTRACTOR_PM` | Contractor PM reviews morning muster roll call photos across job sites . | Path: projectId, Query: `date` | `Array<MusterVerificationRecord>` |
| `POST /v1/contractor/projects/{projectId}/attendance/muster/verify` | `CONTRACTOR_PM` | PM verifies count, enqueue secure object deletion with retry; photoPurged only true after storage deletion succeeds, not when DB trigger clears URL. | `MusterVerificationApproval` (musterId, status: Verified) | MusterVerifyReceipt {verified:true, fileDeletionState: Pending\|Succeeded\|Failed} |
| `POST /v1/contractor/projects/{projectId}/daily-reports/{id}/approve` | `CONTRACTOR_PM` | Contractor PM signs off statutory daily report. | Path: projectId, id | `CommandReceipt` |
| `POST /v1/contractor/projects/{projectId}/daily-reports/{reportId}/publish` | `CONTRACTOR_PM` | Publish PM-approved specific revision to Owner. | PublishRevisionRequest {revisionId} | PublicationReceipt |
| `POST /v1/contractor/projects/{projectId}/daily-reports/{reportId}/return` | `CONTRACTOR_PM` | Return submitted report with mandatory reason and allow new revision. | ReturnReasonRequest {reason} | DailyReportReviewReceipt |
| `GET /v1/contractor/projects/{projectId}/labour-cost-summary` | `CONTRACTOR_PM` | Contractor internal labour cost analysis. **REDACTED FROM OWNER & SUPERVISOR.** | Path: projectId | `LabourCostSummaryResponse` |
| `GET /v1/contractor/projects/{projectId}/safety-log` | `CONTRACTOR_PM` | Company safety compliance register. | Path: projectId | `Array<SafetyIncidentRecord>` |
| `GET /v1/contractor/workforce` | `CONTRACTOR_PM` | List contractor labour pool (masons, carpenters, bar benders) . | Query: `trade`, `status` | `Array<WorkforceMemberItem>` |
| `POST /v1/contractor/workforce` | `CONTRACTOR_PM` | Enroll a tradesperson or site labourer with statutory daily wage rate. | `WorkforceEnrollRequest` (name, trade, wageLkr, nic) | `WorkforceMemberItem` |
| `POST /v1/owner/projects/{projectId}/daily-reports/{reportId}/mark-viewed` | `OWNER` | Record Owner read receipt for previously published daily report only. | None | CommandReceipt |
| `GET /v1/projects/{projectId}/daily-reports` | `PROJECT_MEMBER_SCOPED` | Return role-filtered PM-reviewed/PUBLISHED daily reports: Owner sees published only; internal PM/Supervisor can see own drafts/submissions by assignment. | Path: projectId, Query: `month`, `page` | `ListEnvelope<DailyReportSummary>` |
| `GET /v1/projects/{projectId}/daily-reports/{reportDate}` | `PROJECT_MEMBER_SCOPED` | Return role-filtered PM-reviewed/PUBLISHED daily reports: Owner sees published only; internal PM/Supervisor can see own drafts/submissions by assignment. | Path: projectId, reportDate | `DailySiteReportDetail` |
| `POST /v1/supervisor/projects/{projectId}/attendance/check-in` | `SITE_SUPERVISOR` | Record individual worker check-in, shift type, and hours worked. | `AttendanceCheckInRequest` (workerId, date, shift) | `AttendanceRecordReceipt` |
| `POST /v1/supervisor/projects/{projectId}/attendance/muster` | `SITE_SUPERVISOR` | **Daily Muster Roll Call:** Upload morning group photo, headcount & device GPS coordinates. | MusterSubmission {photoFileAssetId, count, capturedAt, locationConsent, latitude?, longitude?} | `MusterReceipt` (status: PendingPM) |
| `GET /v1/supervisor/projects/{projectId}/attendance/today` | `SITE_SUPERVISOR` | Fetch daily labour roster for active site check-in. | Path: projectId | `Array<AttendanceRosterItem>` |
| `POST /v1/supervisor/projects/{projectId}/daily-reports` | `SITE_SUPERVISOR` | Submit end-of-day site journal with weather, labour tally, and delay notices. | `DailyReportCreateRequest` (weather, summary, delays) | `DailySiteReportDetail` |
| `POST /v1/supervisor/projects/{projectId}/daily-reports/drafts` | `SITE_SUPERVISOR` | Save unpublished draft daily report, including voice-derived draft pending human review. | DailyReportDraft {workDate,summary?,crewCount?,materialUsage?} | DailyReportDetail |
| `PATCH /v1/supervisor/projects/{projectId}/daily-reports/{reportId}` | `SITE_SUPERVISOR` | Edit draft/returned daily report; no edits to published snapshot. | DailyReportUpdateRequest {fields,expectedVersion} | DailyReportDetail |
| `POST /v1/supervisor/projects/{projectId}/daily-reports/{reportId}/submit` | `SITE_SUPERVISOR` | Submit report for PM review and lock revision. | DailyReportSubmitRequest {expectedVersion} | DailyReportReceipt |
| `POST /v1/supervisor/projects/{projectId}/safety-incidents` | `SITE_SUPERVISOR` | Log near-miss, physical injury, or safety protocol violation on site. | `SafetyIncidentReport` (severity, description) | `CommandReceipt` |
| `GET /v1/supervisor/projects/{projectId}/weather-forecast` | `SITE_SUPERVISOR` | Meteorological forecast and monsoon precipitation risk for site locality. | Path: projectId | `WeatherForecastResponse` |

### 5.07 Module 07 — Materials Requisitions, Vendor POs & Gate Receipts (14 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `POST /v1/contractor/projects/{projectId}/materials/receipts/{receiptId}/review-exception` | `CONTRACTOR_PM` | Resolve mismatch/damage without altering Supervisor physical receipt attestation. | ReceiptExceptionReview {decision,notes} | MaterialReceiptItem |
| `POST /v1/contractor/projects/{projectId}/materials/requests/{materialRequestId}/review` | `CONTRACTOR_PM` | Approve/return/reject field requisition with audit. | MaterialRequisitionReview {decision,reason?} | MaterialRequestItem |
| `GET /v1/contractor/projects/{projectId}/purchase-orders` | `CONTRACTOR_PM` | List all issued POs with full pricing and fulfillment state. | Path: projectId | `Array<PurchaseOrderDetail>` |
| `POST /v1/contractor/projects/{projectId}/purchase-orders` | `CONTRACTOR_PM` | Issue formal Purchase Order (PO) to external supplier . | `PurchaseOrderCreateRequest` (vendorId, items: [], totalLkr) | `PurchaseOrderDetail` |
| `POST /v1/contractor/projects/{projectId}/purchase-orders/{purchaseOrderId}/issue` | `CONTRACTOR_PM` | Issue PO after line-level quantity/price validation. | PurchaseOrderIssueRequest {expectedVersion} | PurchaseOrderDetail |
| `GET /v1/contractor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receipts` | `CONTRACTOR_PM` | Review goods-received notes and per-line shortages/damage. | Path: projectId, purchaseOrderId | ListEnvelope<MaterialReceiptItem> |
| `GET /v1/contractor/vendors` | `CONTRACTOR_PM` | Contractor private supplier directory (pre-mix concrete, steel mills, hardware merchants). | None | `Array<ExternalVendorItem>` |
| `POST /v1/contractor/vendors` | `CONTRACTOR_PM` | Register an external vendor or batching plant. | `VendorCreateRequest` (name, contact, phone, category) | `ExternalVendorItem` |
| `GET /v1/projects/{projectId}/materials/receipts` | `PROJECT_MEMBER_SCOPED` | View all gate delivery receipts and weighing dockets logged on site. | Path: projectId | `Array<MaterialReceiptItem>` |
| `GET /v1/projects/{projectId}/materials/requests` | `PROJECT_MEMBER_SCOPED` | List material requisitions on site . | Path: projectId, Query: `status` | `Array<MaterialRequestItem>` |
| `POST /v1/supervisor/projects/{projectId}/materials/requests` | `SITE_SUPERVISOR` | Raise material requisition (OPC cement, Tor steel, aggregates) with need-by date. | `MaterialRequestCreate` (name, spec, qty, needByDate) | `MaterialRequestItem` |
| `GET /v1/supervisor/projects/{projectId}/purchase-orders` | `SITE_SUPERVISOR` | **Price-Redacted PO List:** Supervisor sees item descriptions & quantities only. | Path: projectId | `Array<SupervisorRedactedPOItem>` |
| `GET /v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}` | `SITE_SUPERVISOR` | Inspect specific PO for gate verification (prices completely omitted). | Path: projectId, purchaseOrderId | `SupervisorRedactedPODetail` |
| `POST /v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receive-grn` | `SITE_SUPERVISOR` | Only active assigned SiteSupervisor physically accepts material against PO lines; no supplier prices in response. | GrnSubmitRequest {deliveryNoteNo, vehicleNo?, items:[{purchaseOrderLineId, receivedQty, acceptedQty, rejectedQty, rejectionReason?}], slipFileAssetId, idempotencyKey} | `MaterialReceiptReceipt` |

### 5.08 Module 08 — Project Engineering Documents & Revision Control (13 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/projects/{projectId}/compliance-docs` | `PLATFORM_ADMIN` | Platform Admin compliance review of municipal permits and approvals. | Path: projectId | `Array<ProjectDocumentItem>` |
| `POST /v1/contractor/projects/{projectId}/documents` | `CONTRACTOR_PM` | Create draft document record and file revision; PM technical review and separate publication needed before Owner view. | `DocumentPublishRequest` (title, docCode, category, fileUrl) | `ProjectDocumentItem` |
| `DELETE /v1/contractor/projects/{projectId}/documents/{documentId}` | `CONTRACTOR_PM` | Mark document Void (soft delete with forensic audit logging). | Path: projectId, documentId | `CommandReceipt` |
| `POST /v1/contractor/projects/{projectId}/documents/{documentId}/publish` | `CONTRACTOR_PM` | Publish technically reviewed exact revision to Owner, keeping approval event. | DocumentPublishCommand {revisionId,expectedVersion} | DocumentPublicationReceipt |
| `POST /v1/contractor/projects/{projectId}/documents/{documentId}/return` | `CONTRACTOR_PM` | Return revision to draft with reason; do not expose unapproved file. | ReturnReasonRequest {revisionId,reason} | CommandReceipt |
| `POST /v1/contractor/projects/{projectId}/documents/{documentId}/revisions` | `CONTRACTOR_PM` | Create immutable new document revision; do not auto-publish, require PM verification/publication, preserve old version acknowledgments. | `DocumentRevisionRequest` (revCode, changeNotes, fileUrl) | `ProjectDocumentDetail` |
| `POST /v1/owner/projects/{projectId}/documents/{documentId}/acknowledge` | `OWNER` | Acknowledge exact published document revision (not an ambiguous current revision). | DocumentAcknowledgeRequest {revisionId, acknowledgedAt?} | `CommandReceipt` |
| `GET /v1/owner/projects/{projectId}/documents/{documentId}/revisions` | `OWNER` | List Owner-visible published revisions and per-revision acknowledgement status. | Path: projectId, documentId | ListEnvelope<PublishedDocumentRevision> |
| `GET /v1/projects/{projectId}/documents` | `PROJECT_MEMBER_SCOPED` | List controlled engineering documents by category . Strict actor-scoped DTO projection; Owner only published/approved, Site staff no commercial values. | Path: projectId, Query: `category` | `Array<ProjectDocumentItem>` |
| `GET /v1/projects/{projectId}/documents/download-all` | `PROJECT_MEMBER_SCOPED` | Generate consolidated ZIP download link of all approved drawings. Strict actor-scoped DTO projection; Owner only published/approved, Site staff no commercial values. | Path: projectId | `ZipDownloadResponse` (zipUrl, expiresAt) |
| `GET /v1/projects/{projectId}/documents/{documentId}` | `PROJECT_MEMBER_SCOPED` | Fetch document detail, active revision, download URL, and revision history. Strict actor-scoped DTO projection; Owner only published/approved, Site staff no commercial values. | Path: projectId, documentId | `ProjectDocumentDetail` |
| `GET /v1/projects/{projectId}/documents/{documentId}/comments` | `PROJECT_MEMBER_SCOPED` | Fetch engineer/architect discussion comments on drawing. Strict actor-scoped DTO projection; Owner only published/approved, Site staff no commercial values. | Path: projectId, documentId | `Array<DocumentCommentItem>` |
| `POST /v1/projects/{projectId}/documents/{documentId}/comments` | `PROJECT_MEMBER_SCOPED` | Add markup note or clarification on drawing. Strict actor-scoped DTO projection; Owner only published/approved, Site staff no commercial values. | `DocumentCommentRequest` (commentText, pageNumber) | `DocumentCommentItem` |

### 5.09 Module 09 — Milestone Claims, Bank Remittance & PM Financial Clearance (22 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/commercial/audits` | `PLATFORM_ADMIN` | View governance-safe financial workflow event metadata only; no claim amounts, bank slips, or private ledgers. | Query: `claimId`, `page` | ListEnvelope<AdminGovernanceEvent> (strict allowlist) |
| `POST /v1/contractor/projects/{projectId}/claims` | `CONTRACTOR_PM` | Create claim with category MilestoneStage\|MaterialAdvance\|WorkforceSalary and immutable source records; only MilestoneStage uses required milestoneId and optional 3-part approved breakdown. | ClaimCreateRequest {claimCategory, milestoneId?, sourceIds[], baseAmountLkr?, variationAmountLkr?, unforeseenAmountLkr?, totalAmountLkr, idempotencyKey} | ClaimDetail {claimId, category, status: Draft} |
| `POST /v1/contractor/projects/{projectId}/claims/{claimId}/dispute` | `CONTRACTOR_PM` | Flag remittance discrepancy (e.g., short deposit, uncredited cheque). | `PaymentDisputeRequest` (disputeReason) | `MilestoneClaimDetail` (status: Disputed) |
| `GET /v1/contractor/projects/{projectId}/claims/{claimId}/remittance` | `CONTRACTOR_PM` | Contractor PM inspects uploaded bank deposit receipt photo and transaction reference. | Path: projectId, claimId | `BankRemittanceProofDetail` |
| `POST /v1/contractor/projects/{projectId}/claims/{claimId}/submit` | `CONTRACTOR_PM` | Submit draft claim; enforce source category, milestone gate and no duplicate source billing. | ClaimSubmitCommand {expectedVersion} | ClaimDetail |
| `POST /v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | `CONTRACTOR_PM` | PM verifies actual credited amount against bank account and posts matched payment allocations. Claim Cleared iff sum(verified allocations)>=amountDue; idempotent. | PaymentVerificationRequest {paymentEventId, verifiedCreditedAmountLkr, clearedAt, bankReference, verificationNotes?} | ClaimPaymentReceipt {verifiedPaidLkr, outstandingLkr, claimStatus: PartiallyPaid\|Cleared} |
| `GET /v1/contractor/projects/{projectId}/cost-plan` | `CONTRACTOR_PM` | Contractor internal direct cost budget lines. **CONFIDENTIAL PM FIELD.** | Path: projectId | `Array<CostPlanLineItem>` |
| `PATCH /v1/contractor/projects/{projectId}/cost-plan/{lineId}` | `CONTRACTOR_PM` | Update committed and actual cost lines on project ledger. | `CostPlanUpdate` (committedLkr, actualLkr) | `CostPlanLineItem` |
| `GET /v1/contractor/projects/{projectId}/expenses` | `CONTRACTOR_PM` | List petty-cash disbursements and site purchases logged on job site. | Path: projectId, Query: `page` | `Array<ContractorExpenseItem>` |
| `POST /v1/contractor/projects/{projectId}/expenses` | `CONTRACTOR_PM` | Record emergency hardware, transport, or fuel disbursement with receipt photo. | `ExpenseCreateRequest` (amountLkr, category, receiptUrl) | `ContractorExpenseItem` |
| `GET /v1/contractor/projects/{projectId}/machinery` | `CONTRACTOR_PM` | Track rented plant and machinery (backhoes, mobile cranes, scaffolding). | Path: projectId | `Array<MachineryRentalItem>` |
| `POST /v1/contractor/projects/{projectId}/machinery` | `CONTRACTOR_PM` | Book plant hire with daily rate LKR and vendor assignment. | `MachineryRentalCreate` (equipmentType, dailyRateLkr) | `MachineryRentalItem` |
| `GET /v1/contractor/projects/{projectId}/payment-events` | `CONTRACTOR_PM` | List payment events and allocations, including unmatched/partial balances. | Path: projectId | ListEnvelope<ContractorPaymentEvent> |
| `POST /v1/contractor/projects/{projectId}/payment-events/received` | `CONTRACTOR_PM` | Record bank-confirmed credit and optionally match Owner proof, with idempotent allocation. | PaymentReceivedRequest {sourceEventId?,claimId?,verifiedAmountLkr,bankReference,creditedAt} | ExternalPaymentEvent |
| `POST /v1/contractor/projects/{projectId}/payment-events/{paymentEventId}/allocate` | `CONTRACTOR_PM` | Allocate credited payment to eligible claim(s); prevent allocation > verified credit or duplicate application. | PaymentAllocationRequest {allocations:[{claimId,amountLkr}]} | PaymentAllocationReceipt |
| `GET /v1/owner/projects/{projectId}/claims/{claimId}` | `OWNER` | Review milestone claim breakdown, approved variation offsets, and bank payment instructions. | Path: projectId, claimId | `OwnerClaimReviewResponse` |
| `POST /v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | `OWNER` | Append Owner-declared offline transfer with private slip fileAssetId and LKR amount; proof DOES NOT establish cleared bank credit; partial and multiple proofs supported. | BankRemittanceSubmission {amountLkr, paymentReference, bankName?, slipFileAssetId, transferredAt, idempotencyKey} | ExternalPaymentEvent {status: SentPendingVerification, paymentEventId} |
| `POST /v1/owner/projects/{projectId}/claims/{claimId}/decision` | `OWNER` | Approve or dispute eligible claim prior to transfer, preserving claim category and approved sources. | ClaimDecisionRequest {decision:Approve\|Dispute,reason?} | ClaimDetail |
| `GET /v1/owner/projects/{projectId}/finance/summary` | `OWNER` | Return authoritative totals derived from immutable baseline agreement + unique approved adjustments and verified paid allocations. | Path: projectId | OwnerFinanceSummary |
| `GET /v1/owner/projects/{projectId}/payment-events` | `OWNER` | Owner-visible external payment proofs and Contractor verification status. | Path: projectId | ListEnvelope<OwnerPaymentEvent> |
| `POST /v1/owner/projects/{projectId}/payment-events/sent` | `OWNER` | Record external payment sent against claim or material advance with optional proof; no transfer initiated by platform. | OwnerPaymentSentRequest {claimId?,amountLkr,bankReference,slipFileAssetId?} | ExternalPaymentEvent |
| `GET /v1/projects/{projectId}/claims` | `OWNER_OR_PM` | List all progress claims, billing state, and settlement history . | Path: projectId | `Array<MilestoneClaimSummary>` |

### 5.10 Module 10 — Owner Decisions, Curated Finish Options & Variations (22 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `POST /v1/contractor/projects/{projectId}/decisions` | `CONTRACTOR_PM` | Raise new decision item requiring client choice (e.g., 'Master Bathroom Tile Selection'). | `DecisionItemCreateRequest` (title, dueDate, category) | `OwnerDecisionItemDetail` |
| `GET /v1/contractor/projects/{projectId}/decisions/{decisionId}/options` | `PROJECT_MEMBER_SCOPED` | List curated finish package options uploaded for this decision. | Path: projectId, decisionId | `Array<DecisionOption>` |
| `POST /v1/contractor/projects/{projectId}/decisions/{decisionId}/options` | `CONTRACTOR_PM` | Upload curated finish option (brand, photo, unit cost impact relative to BOQ allowance). | `DecisionOptionCreateRequest` (name, brand, costImpact, img) | `DecisionOption` |
| `DELETE /v1/contractor/projects/{projectId}/decisions/{decisionId}/options/{optionId}` | `CONTRACTOR_PM` | Remove finish option package prior to client selection. | Path: projectId, decisionId, optionId | `CommandReceipt` |
| `POST /v1/contractor/projects/{projectId}/decisions/{decisionId}/publish` | `CONTRACTOR_PM` | Publish 2–4 curated finish options as immutable Owner-visible selection set. | DecisionPublishCommand {optionIds[],expectedVersion} | DecisionPublicationReceipt |
| `GET /v1/contractor/projects/{projectId}/unforeseen-works` | `CONTRACTOR_PM` | Log unexpected site encounters (hard rock, subsurface water ingress) for claim recovery. | Path: projectId | `Array<UnforeseenWorkRecord>` |
| `POST /v1/contractor/projects/{projectId}/unforeseen-works` | `CONTRACTOR_PM` | Document unforeseen site condition with site engineer photos and geotechnical notice. | `UnforeseenWorkCreateRequest` (title, photoUrls, impactLkr) | `UnforeseenWorkRecord` |
| `POST /v1/contractor/projects/{projectId}/variations` | `CONTRACTOR_PM` | Contractor PM submits formal variation with cost impact LKR and time extension days. | `ContractorVariationRequest` (title, costLkr, daysEot, boq) | `VariationDetailItem` (initiator: Contractor) |
| `POST /v1/contractor/projects/{projectId}/variations/{variationId}/approve` | `CONTRACTOR_PM` | PM countersigns already Owner-approved final variation revision; append idempotent unique adjustment posting once; never rely solely on DB trigger to mutably add values. | None | `VariationDetailItem` (status: Approved, appliedToContract: true) |
| `POST /v1/contractor/projects/{projectId}/variations/{variationId}/estimate` | `CONTRACTOR_PM` | Contractor PM provides formal financial and schedule impact estimate for Owner request. | `VariationEstimateRequest` (costImpactLkr, timeImpactDays) | `VariationDetailItem` |
| `POST /v1/contractor/projects/{projectId}/variations/{variationId}/record-implementation` | `CONTRACTOR_PM` | Record implementation status after completed dual approvals, never duplicate contract adjustment. | VariationImplementationRequest {status,notes} | VariationDetailItem |
| `POST /v1/contractor/projects/{projectId}/variations/{variationId}/submit` | `CONTRACTOR_PM` | Submit final versioned cost/day assessment to Owner for formal approval. | VariationSubmitRequest {revisionId} | VariationDetailItem |
| `GET /v1/owner/projects/{projectId}/decisions/{decisionId}` | `OWNER` | Inspect curated options, compare brands, finish sheen, and budget variances . | Path: projectId, decisionId | `OwnerDecisionDetailResponse` |
| `POST /v1/owner/projects/{projectId}/decisions/{decisionId}/advance-remittance` | `OWNER` | Record external material advance linked to selected option/claim, no payment processing by platform. | MaterialAdvanceRemittanceRequest {paymentEventId,decisionOptionId} | CommandReceipt |
| `POST /v1/owner/projects/{projectId}/decisions/{decisionId}/select-option` | `OWNER` | Owner chooses one of 2–4 PM-published options; selection alone does NOT adjust signed contract. Price variance goes via separately approved unique contract adjustment. | `DecisionOptionSelectRequest` (selectedOptionId, clientNotes) | `OwnerDecisionItemDetail` (status: Decided) |
| `POST /v1/owner/projects/{projectId}/unforeseen-works/{unforeseenId}/acknowledge` | `OWNER` | Project Owner acknowledges unforeseen encounter prior to inclusion in next claim. | Path: projectId, unforeseenId | `CommandReceipt` |
| `POST /v1/owner/projects/{projectId}/variations` | `OWNER` | Project Owner requests scope addition (e.g., rooftop solar pergola, extra sockets). | `OwnerVariationRequest` (title, description) | `VariationDetailItem` (initiator: Owner) |
| `POST /v1/owner/projects/{projectId}/variations/{variationId}/approve` | `OWNER` | Project Owner approves estimated variation costs and time extension. | `VariationApprovalRequest` (approved: true) | `VariationDetailItem` (ownerApprovalStatus: Approved) |
| `GET /v1/projects/{projectId}/decisions` | `OWNER_OR_PM` | List all client decision and finish items . | Path: projectId, Query: `status` | `Array<OwnerDecisionItemSummary>` |
| `GET /v1/projects/{projectId}/variations` | `OWNER_OR_PM` | List formal change orders and scope variations . | Path: projectId, Query: `status` | `Array<VariationSummaryItem>` |
| `GET /v1/projects/{projectId}/variations/{variationId}/breakdown` | `OWNER_OR_PM` | Itemized material and labour breakdown backing variation valuation. | Path: projectId, variationId | `VariationCostBreakdownResponse` |
| `POST /v1/projects/{projectId}/variations/{variationId}/reject` | `OWNER_OR_PM` | Formally reject variation request with mandatory explanation note. | `VariationRejectRequest` (rejectionReason) | `VariationDetailItem` (status: Rejected) |

### 5.11 Module 11 — Digital Handover, Key Release & Verified Reviews (9 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/contractor/company/reviews` | `CONTRACTOR_PM` | Retrieve all verified client reviews published on contractor's corporate profile. | None | `Array<ContractorReviewItem>` |
| `POST /v1/contractor/projects/{projectId}/handover` | `CONTRACTOR_PM` | Contractor PM packages handover: attaches completion certificate and warranty pack . | `HandoverSubmitRequest` (certUrl, keysHandoverDate, warrantyPackUrl) | `DigitalHandoverDetail` (status: SubmittedToOwner) |
| `POST /v1/contractor/projects/{projectId}/handover/{handoverId}/publish` | `CONTRACTOR_PM` | Publish complete handover package to Owner after checks, preserve events. | HandoverPublishRequest {revisionId} | DigitalHandoverDetail |
| `POST /v1/owner/projects/{projectId}/handover/accept` | `OWNER` | **Handover Confirmed:** Owner formally accepts physical completion; unlocks review portal. | None | `DigitalHandoverDetail` (status: AcceptedCompleted) |
| `POST /v1/owner/projects/{projectId}/handover/return` | `OWNER` | **Handover Returned:** Rejects completion due to punchlist; provides mandatory `return_reason`. | `HandoverReturnRequest` (returnReason: string) | `DigitalHandoverDetail` (status: ReturnedForRectification) |
| `POST /v1/owner/projects/{projectId}/handover/{handoverId}/respond` | `OWNER` | Acknowledge or return published handover with mandatory return reason; no standalone snag module. | HandoverResponseRequest {decision:Acknowledge\|Return,returnReason?} | DigitalHandoverDetail |
| `POST /v1/owner/projects/{projectId}/review` | `OWNER` | **Verified Review Submission:** Rates contractor across 4 categories (Overall, Punctuality, Quality, Budget). | `ReviewCreateRequest` (overall, punctuality, quality, budget, text) | `ContractorReviewResponse` (verifiedByPlatform: true) |
| `GET /v1/projects/{projectId}/handover` | `OWNER_OR_PM` | Project-scoped handover; Owner sees only PM-published latest package; return/accept decisions preserved in handover events. | Path: projectId | `DigitalHandoverDetail` |
| `GET /v1/projects/{projectId}/review` | `PROJECT_MEMBER_SCOPED` | View published post-handover review and contractor evaluation scores. | Path: projectId | `ContractorReviewResponse` |

### 5.12 Module 12 — Communication, Task Clarifications & Notifications (14 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/announcements/active` | `AUTHENTICATED_SCOPED` | Retrieve currently active platform announcements and scheduled maintenance alerts. | None | `Array<PlatformAnnouncementItem>` |
| `GET /v1/notifications` | `AUTHENTICATED_SCOPED` | Retrieve user's multi-channel notification inbox . | Query: `unreadOnly`, `page` | `ListEnvelope<NotificationItem>` |
| `POST /v1/notifications/push-token` | `AUTHENTICATED_SCOPED` | Register mobile device FCM / APNs token for native push notifications. | `PushTokenRegisterRequest` (token, deviceType) | `CommandReceipt` |
| `POST /v1/notifications/read-all` | `AUTHENTICATED_SCOPED` | Mark all inbox notifications as read. | None | `CommandReceipt` |
| `GET /v1/notifications/stream` | `AUTHENTICATED_SCOPED` | SSE stream of authorized notifications with replay cursor and heartbeat, no credentials in URL. | Headers: Last-Event-ID | text/event-stream |
| `POST /v1/notifications/{notificationId}/read` | `AUTHENTICATED_SCOPED` | Mark specific notification as read. | Path: notificationId | `CommandReceipt` |
| `GET /v1/projects/{projectId}/chat/threads` | `PROJECT_MEMBER_SCOPED` | List only allowed Owner–PM and internal team threads with strict member filtering. | Path: projectId | ListEnvelope<ProjectChatThread> |
| `GET /v1/projects/{projectId}/chat/threads/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` | Paginate thread messages and optional own-language translations only to member. | Path: projectId, threadId | ListEnvelope<ProjectChatMessage> |
| `POST /v1/projects/{projectId}/chat/threads/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` | Send project chat message; Owner blocked from internal team chat, Supervisor blocked from Owner–PM channel. | ChatSendRequest {text,attachmentFileAssetId?,idempotencyKey} | ProjectChatMessage |
| `GET /v1/projects/{projectId}/conversations` | `PROJECT_MEMBER_SCOPED` | List active project channel threads (Commercial, Site Management, Finishes). | Path: projectId | `Array<ProjectChannelSummary>` |
| `GET /v1/projects/{projectId}/conversations/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` | Fetch channel messages with pagination. | Path: projectId, threadId, Query: `before` | `Array<ChannelMessageItem>` |
| `POST /v1/projects/{projectId}/conversations/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` | Post message in project channel with optional drawing snippet attachment. | `ChannelMessageSend` (messageText, attachmentUrl) | `ChannelMessageItem` |
| `GET /v1/projects/{projectId}/tasks/{taskId}/messages` | `PROJECT_MEMBER_SCOPED` | Retrieve message thread attached directly to a specific site task or flagged defect. | Path: projectId, taskId | `Array<TaskChatMessage>` |
| `POST /v1/projects/{projectId}/tasks/{taskId}/messages` | `PROJECT_MEMBER_SCOPED` | Post clarification message with optional close-up site evidence photo. | `TaskChatMessageSendRequest` (messageText, photoUrl, isDefectClarification) | `TaskChatMessage` |

### 5.13 Module 13 — Platform Administration, Compliance & Forensic Audit (26 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/announcements` | `PLATFORM_ADMIN` | List platform-wide broadcast announcements . | None | `Array<AdminAnnouncementItem>` |
| `POST /v1/admin/announcements` | `PLATFORM_ADMIN` | Create broadcast announcement with target roles (`ProjectOwner`, `ContractorPM`). | `AnnouncementCreateRequest` (title, message, targetRoles, validUntil) | `AdminAnnouncementItem` |
| `PATCH /v1/admin/announcements/{announcementId}` | `PLATFORM_ADMIN` | Toggle active state or adjust expiry date of announcement. | `AnnouncementUpdateRequest` | `AdminAnnouncementItem` |
| `GET /v1/admin/announcements/{announcementId}/delivery` | `PLATFORM_ADMIN` | Aggregate delivery progress/errors with no private notification content beyond admin authorisation. | Path: announcementId | AnnouncementDeliverySummary |
| `POST /v1/admin/announcements/{announcementId}/publish` | `PLATFORM_ADMIN` | Publish scheduled announcement to allowed role audiences and record delivery attempts. | AnnouncementPublishCommand {expectedVersion} | AnnouncementReceipt |
| `GET /v1/admin/audit-logs` | `PLATFORM_ADMIN` | **Forensic Audit Ledger:** Query immutable append-only system audit trail . | Query: `entityType`, `actionType`, `fromDate`, `page` | `ListEnvelope<AuditLogEventItem>` |
| `GET /v1/admin/audit-logs/{auditEventId}` | `PLATFORM_ADMIN` | Inspect before/after JSON attribute snapshots and originating IP address. | Path: auditEventId | `AuditLogEventDetail` |
| `GET /v1/admin/dashboard` | `PLATFORM_ADMIN` | Governance counts, user growth, verification queue size and limited project status aggregation. | Query: month | AdminDashboardStats |
| `GET /v1/admin/notification-templates` | `PLATFORM_ADMIN` | List configurable trilingual template metadata. | None | ListEnvelope<NotificationTemplate> |
| `PATCH /v1/admin/notification-templates/{templateId}` | `PLATFORM_ADMIN` | Update template draft with versioned content. | NotificationTemplateUpdate {locale,title,body,expectedVersion} | NotificationTemplate |
| `POST /v1/admin/notification-templates/{templateId}/publish` | `PLATFORM_ADMIN` | Publish reviewed template version for delivery. | TemplatePublishCommand {expectedVersion} | NotificationTemplate |
| `GET /v1/admin/organisations` | `PLATFORM_ADMIN` | View org legal identity and CIDA verification state only. | Query: state,page | ListEnvelope<AdminOrganisationDetail> |
| `GET /v1/admin/organisations/{organisationId}` | `PLATFORM_ADMIN` | Get legal identity and verification history with evidence access limited to compliance scope. | Path: organisationId | AdminOrganisationDetail |
| `GET /v1/admin/policies` | `PLATFORM_ADMIN` | Versioned legal policies, Terms of Service, and platform guidelines . | None | `Array<PolicyHelpDocItem>` |
| `POST /v1/admin/policies` | `PLATFORM_ADMIN` | Publish new policy revision in markdown with trilingual locale tags (`en`, `ta`, `si`). | `PolicyCreateRequest` (slug, title, markdown, locale, version) | `PolicyHelpDocItem` |
| `GET /v1/admin/projects` | `PLATFORM_ADMIN` | Governance metadata allowlist for projects; hide private budget/claim/owner contacts. | Query: status,page | ListEnvelope<AdminProjectMetadata> |
| `GET /v1/admin/projects/{projectId}` | `PLATFORM_ADMIN` | Compliance-safe project metadata/detail; no bank slip, claim amount, private vault or chat. | Path: projectId | AdminProjectMetadata |
| `GET /v1/admin/settings` | `PLATFORM_ADMIN` | Read platform policy, notification template metadata and operational settings. | None | AdminSettingsDetail |
| `PATCH /v1/admin/settings/{settingKey}` | `PLATFORM_ADMIN` | Update allowlisted setting with audit and version check; cannot change tenant contracts. | AdminSettingUpdate {value,expectedVersion} | AdminSetting |
| `GET /v1/admin/users` | `PLATFORM_ADMIN` | Platform user directory with role badges and account states . | Query: `role`, `state`, `search` | `ListEnvelope<AdminUserSummary>` |
| `GET /v1/admin/users/{userId}` | `PLATFORM_ADMIN` | Deep inspection of user profile, session counts, and security history. | Path: userId | `AdminUserDetailResponse` |
| `POST /v1/admin/users/{userId}/reactivate` | `PLATFORM_ADMIN` | Reactivate previously suspended user account. | `AdminUserReactivateRequest` (rationale) | `CommandReceipt` |
| `POST /v1/admin/users/{userId}/restrict` | `PLATFORM_ADMIN` | **Admin Sanction:** Suspend account, force session logout, or reset MFA with rationale. | `AdminUserRestrictionRequest` (action, rationale) | `CommandReceipt` |
| `GET /v1/admin/verification-submissions` | `PLATFORM_ADMIN` | Platform Admin queue of contractor CIDA/BRN accreditation applications . | Query: `status`, `page` | `ListEnvelope<AdminVerificationItem>` |
| `GET /v1/admin/verification-submissions/{submissionId}` | `PLATFORM_ADMIN` | Inspect submitted CIDA license, BR certificate, and compliance checklist. | Path: submissionId | `AdminVerificationDetail` |
| `POST /v1/admin/verification-submissions/{submissionId}/decision` | `PLATFORM_ADMIN` | **Verification Sign-Off:** Approve (Verified) or Reject with governance rationale. | `VerificationDecisionRequest` (decision, rationale, scopeLabel) | `AdminVerificationReceipt` |

### 5.14 Module 14 — Contractor Company AI Suite & RAG Services (26 operations)

| Method & route | Actor / state | Purpose | Request | Response |
|---|---|---|---|---|
| `GET /v1/admin/ai-governance/vaults` | `PLATFORM_ADMIN` | Quota and AI usage aggregate metrics only. Do not return private vault contents, prompts, chunks, embeddings, tenant document names. | None | `Array<AiVaultAdminRecord>` |
| `GET /v1/ai/jobs/{jobId}` | `AUTHENTICATED_SCOPED` | Return caller-authorized asynchronous AI job state; never expose prompts or org Vault to other tenants. | Path: jobId | AiJobStatus |
| `POST /v1/ai/jobs/{jobId}/feedback` | `AUTHENTICATED_SCOPED` | Record accept/reject/edit feedback on AI output; cannot commit contract, payment or safety approval. | AiFeedbackRequest {outputId,decision,reason?} | AiFeedbackReceipt |
| `GET /v1/contractor/company/ai-feature-config` | `CONTRACTOR_PM` | Show permitted AI feature switches for own organization; server is authoritative on rollout state. | None | AiFeatureConfigList |
| `GET /v1/contractor/company/ai-vault` | `CONTRACTOR_PM` | Retrieve organization's private AI Knowledge Vault status and monthly token metrics . | None | `AiVaultResponse` (status, tokenBudget, consumedTokens) |
| `GET /v1/contractor/company/ai-vault/documents` | `CONTRACTOR_PM` | List all ingested corporate documents, specifications, and past winning BOQs. | None | `Array<AiKnowledgeDoc>` |
| `POST /v1/contractor/company/ai-vault/documents` | `CONTRACTOR_PM` | Upload and queue knowledge document (PDF, Excel BOQ, CIDA Safety Manual) for vector chunking. | `AiDocUploadRequest` (documentTitle, fileUrl, docType) | `AiKnowledgeDoc` (status: Processing) |
| `DELETE /v1/contractor/company/ai-vault/documents/{documentId}` | `CONTRACTOR_PM` | Purge knowledge document and permanently delete all associated vector chunks from database. | Path: documentId | `CommandReceipt` (status: Purged) |
| `POST /v1/contractor/company/ai-vault/query` | `CONTRACTOR_PM` | Tenant-isolated RAG query over Company Vault with document-level source authorization and citation validation; no Owner/Engineer/Admin read access. | AiQueryRequest {question, permittedSourceIds?, maxCitations?}; orgId from server claims only | `AiQueryResponse` (answer, citations: [], tokensUsed) |
| `POST /v1/contractor/projects/{projectId}/ai-assistant/site-insights` | `CONTRACTOR_PM` | Advisory site risk summary, no automatic schedule or contract change; predictive forecasting features remain gated pending policy sign-off. | `AiSiteInsightsRequest` (lookbackDays, includeWeatherRisk) | `AiSiteInsightsResponse` (riskScore, insights: []) |
| `POST /v1/contractor/projects/{projectId}/ai-estimator/generate-boq` | `CONTRACTOR_PM` | **Pre-Award AI Estimator:** Synthesize architectural drawings to produce initial itemized BOQ. | `AiBoqEstimateRequest` (drawingUrl, buildingType, areaSqFt) | `AiBoqEstimateResponse` (items: [QuotationLineItem]) |
| `POST /v1/contractor/projects/{projectId}/ai/cost-overrun/forecast` | `CONTRACTOR_PM` **[GATED]** | [OFF BY DEFAULT] Forecast cost risk from allowlisted financial data; advisory and timestamped. | AiCostForecastRequest {baselineVersion,lookbackDays} | AiPredictionResponse |
| `POST /v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast` | `CONTRACTOR_PM` **[GATED]** | [OFF BY DEFAULT] Forecast project completion risk based on dependencies and reports; advisory only. | AiScheduleForecastRequest {scheduleVersion,lookbackDays} | AiPredictionResponse |
| `POST /v1/contractor/projects/{projectId}/ai/scope-creep/detect` | `CONTRACTOR_PM` **[GATED]** | [OFF BY DEFAULT] Detect candidate changes from authorized chat/log and draft variation without submitting or approval. | AiScopeCreepRequest {sourceIds[]} | AiDetectionDraft |
| `POST /v1/files/upload-sessions` | `AUTHENTICATED_SCOPED` | Obtain short-lived scoped, type-checked upload grant to private object storage; no public direct file URL. | CreateUploadSession {purpose,mimeType,byteSize,sha256,projectId?} | UploadSessionReceipt |
| `GET /v1/files/{assetId}/access` | `AUTHENTICATED_SCOPED` | Mint short-lived signed download only after field-level authorization and publication checks. | Path: assetId | SecureFileAccessReceipt |
| `POST /v1/files/{assetId}/complete` | `AUTHENTICATED_SCOPED` | Finalize verified upload and associate private file asset with permitted owner/resource. | CompleteUploadRequest {uploadSessionId,sha256} | FileAssetReceipt |
| `POST /v1/owner/agreements/{agreementId}/ai/explain` | `OWNER` | Plain-language explanation of user-authorized agreement revision; does not supply legal certification. | AiAgreementExplainRequest {clauseIds[],locale} | AiAgreementExplainResponse |
| `POST /v1/owner/ai/budget-sanity` | `OWNER` | Advisory construction budget comparison; include confidence, locale and data provenance. | AiBudgetReviewRequest {district,areaSqFt,buildingType,plannedBudgetLkr} | AiBudgetReviewResponse |
| `POST /v1/owner/ai/match-contractors` | `OWNER` | AI advisory match of verified public contractors; guest preview should remain ephemeral and public-only. | AiMatchRequest {district,projectType,budgetRange?} | AiMatchResponse |
| `POST /v1/owner/ai/scope-draft` | `OWNER` | Trilingual voice/text scope draft; user edits and confirms before project save. | AiScopeDraftRequest {text?,audioFileAssetId?,locale} | AiDraftResponse |
| `POST /v1/owner/projects/{projectId}/ai/compare-quotations` | `OWNER` | AI-assisted comparison of only owner-authorized eligible submitted quotation revisions. | AiQuoteCompareRequest {quotationVersionIds[]} | AiQuoteCompareResponse |
| `POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck` | `OWNER` | Advisory assessment of published photo evidence only; NEVER engineer certification or automated owner acceptance. | AiVisualPrecheckRequest {taskEvidenceId} | AiVisualPrecheckResponse |
| `POST /v1/owner/quotations/{quotationId}/ai/boq-risks` | `OWNER` | Flag unpriced BOQ lines, exclusions and unclear allowances with cited source lines, advisory only. | AiBoqRiskRequest {quotationVersionId} | AiBoqRiskResponse |
| `POST /v1/projects/{projectId}/chat/threads/{threadId}/ai/translate` | `PROJECT_MEMBER_SCOPED` | Translate/formalize only messages caller is permitted to read; persist language provenance with user consent. | AiChatTranslateRequest {messageId,targetLocale,formalize?} | AiTranslationResponse |
| `POST /v1/supervisor/projects/{projectId}/ai/daily-log-transcribe` | `SITE_SUPERVISOR` | Trilingual audio transcription + structured site log candidate; Supervisor must edit/confirm and submit separately. | AiVoiceLogRequest {audioFileAssetId,localeHint?} | AiVoiceLogDraft |

## 6. AI feature to API and PostgreSQL v3.1 traceability

| # | AI capability | Intended UI | API entry point | v3.1 persistence | Release |
|---|---|---|---|---|---|
| 1 | AI Contractor Matchmaker | OWN-SCR-006 | POST /v1/owner/ai/match-contractors | ai_job_runs, ai_generated_outputs; public directory | UI-designed; guest preview ephemeral |
| 2 | Trilingual AI Scope Writer | OWN-SCR-010 | POST /v1/owner/ai/scope-draft | ai_job_runs, ai_voice_transcripts, ai_generated_outputs | UI-designed |
| 3 | Budget Sanity Check | OWN-SCR-011 | POST /v1/owner/ai/budget-sanity | ai_job_runs, ai_generated_outputs | UI-designed; advisory |
| 4 | Quotation Comparator | OWN-SCR-015 | POST /v1/owner/projects/{projectId}/ai/compare-quotations | quotations, ai_job_runs, ai_generated_outputs | UI-designed; authorised bids only |
| 5 | BOQ Risk Detector | OWN-SCR-016 | POST /v1/owner/quotations/{quotationId}/ai/boq-risks | quotation_line_items, ai_generated_outputs | UI-designed |
| 6 | Agreement Explainer | OWN-SCR-017 | POST /v1/owner/agreements/{agreementId}/ai/explain | agreements, ai_generated_outputs | UI-designed; not legal advice |
| 7 | Company AI Pricing & Knowledge Vault | CON-SCR-031 | POST /v1/contractor/company/ai-vault/query | company_ai_vaults, company_ai_doc_chunks, ai_job_runs | UI-designed; tenant-private |
| 8 | Personalized AI BOQ Drafter | CON-SCR-012,031 | POST /v1/contractor/projects/{projectId}/ai-estimator/generate-boq | quotations, ai_generated_outputs, company_ai_doc_chunks | UI-designed; draft-only |
| 9 | Voice-to-Daily-Log | CON-SCR-030 | POST /v1/supervisor/projects/{projectId}/ai/daily-log-transcribe | ai_voice_transcripts, daily_site_reports | UI-designed; Supervisor confirmation |
| 10 | Chat Translation & Formalization | OWN-SCR-030, CON-SCR-017,030 | POST /v1/projects/{projectId}/chat/threads/{threadId}/ai/translate | project_chat_messages, ai_generated_outputs | UI-designed; channel-scoped |
| 11 | Visual Milestone Pre-Check | OWN-SCR-019,020; CON-SCR-018 | POST /v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck | task_evidence, ai_generated_outputs | UI-designed; advisory only |
| 12 | Silent Scope-Creep Candidate Detector | Proposed new PM interaction | POST /v1/contractor/projects/{projectId}/ai/scope-creep/detect | ai_detection_events, ai_generated_outputs | CONDITIONAL / disabled |
| 13 | Cost Overrun Forecast | Proposed new PM interaction | POST /v1/contractor/projects/{projectId}/ai/cost-overrun/forecast | ai_prediction_snapshots, contractor_cost_plan_lines | CONDITIONAL / disabled |
| 14 | Schedule Slippage Forecast | Proposed new PM interaction | POST /v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast | ai_prediction_snapshots, task_dependencies | CONDITIONAL / disabled |

**AI model governance:** Use `ai_job_runs` for states (`Queued`, `Running`, `Succeeded`, `Failed`), model ID, prompt version and tenancy. `ai_feature_configs` gates optional features; `ai_feedback_records` stores human accept/reject; `ai_generated_outputs` stores schema-versioned advisory drafts; `ai_detection_events`, `ai_prediction_snapshots`, `ai_voice_transcripts` support the optional/voice cases. `company_ai_doc_chunks.embedding vector(1536)` is a source compatibility value, not a promise that all embedding providers use that dimension. Provider, dim, model and indexing policy must be locked together before migrations. Guest matching without authenticated user must NOT insert into `ai_job_runs` because `requested_by_user_id` is mandatory.

## 7. Crosswalk to PostgreSQL v3.1 data domains

| API workflows | Principal persisted entities | Critical constraint |
|---|---|---|
| Identity, staff and permissions | users; organisations; organisation_memberships; staff_invitations; staff_assignments; auth_sessions; auth_challenges | role + org + project assignment, hashed tokens/MFA |
| Owner projects and private linking | projects; project_attachments; project_status_history; private_owner_invites; project_memberships | Pending claim cannot imply Owner access or active agreement |
| Tendering and agreement | tender_rounds; tender_invitations; tender_invitation_documents; tender_addendum_notes; quotations; quotation_line_items; agreement_signatures; agreements | direct 1 vs competitive 2–3; immutable versions, exactly selected revision |
| Execution and owner acceptance | milestones; project_tasks; task_dependencies; task_evidence; task_state_events; task_defect_events; quality_inspections | review/publish before Owner; task acceptance before milestone acceptance |
| Site and reports | workforce_members; attendance_records; attendance_muster_verifications; daily_site_reports; daily_report_review_events | Supervisor-only physical writes; deletion outbox; no wage data to site users |
| Procurement | material_requests; decision_options; external_purchase_orders; purchase_order_lines; material_receipts; material_receipt_lines | price-redacted site DTO; line-level quantities and physical attestation |
| Finance and changes | milestone_claims; claim_line_items; external_payment_records; external_payment_events; payment_allocations; contract_adjustment_entries; variation_requests | immutable agreement baseline, unique posted adjustments, credit verifies externally |
| Documents, chat, handover | project_documents; document_revisions; document_comments; project_chat_threads; project_chat_messages; digital_handovers; handover_events | PM publication and access-class versions; chat membership |
| Governance and notifications | verification_requests; verification_decision_history; notifications; notification_templates; notification_delivery_attempts; platform_announcements; audit_log_events | Admin strict metadata projection; append-only event history |
| AI and media | company_ai_vaults; company_ai_doc_chunks; ai_job_runs; ai_generated_outputs; ai_detection_events; ai_prediction_snapshots; ai_voice_transcripts; ai_feedback_records; ai_feature_configs; file_assets; file_deletion_jobs | tenant/private source provenance, output approvals, model-versioned schema |

## 8. Acceptance and regression test matrix

| Test ID | Given / action | Expected result |
|---|---|---|
| AUTH-01 | Unknown account recovery start | Same safe response as known email; no account enumeration |
| AUTH-02 | Admin password entered without real MFA | No full session until validated one-time challenge; demo code rejected |
| AUTH-03 | Use expired, repeated or mismatched invite token | Reject and audit; never reveal token hash |
| TEN-01 | PM from Org A reads Org B private AI vault | 404/403 and zero vector hits |
| TEN-02 | Supervisor calls Owner-PM private chat | Denied even with valid project ID |
| TEN-03 | Admin GET /commercial/audits or /projects | No bank slips, private contract sums, wages, vault text or chat |
| TND-01 | Direct quotation contractor list is 0 or 2 | 422; exactly 1 needed |
| TND-02 | Competitive contractors count is 1 or 4 | 422; exactly 2–3 verified unique orgs |
| TND-03 | Bidder attempts fetch another bidder shared document | 403/404; document disclosure snapshot enforced |
| TND-04 | Bidder submits after addendum without acknowledgement | 409/422 and reference to latest addendum |
| QTE-01 | BOQ amount_lkr null | Unpriced, NOT zero; excluded/clarification required |
| QTE-02 | Revised quote after owner award | Old immutable version remains and agreement still references selected version |
| AGR-01 | Only one party signs agreement | Project remains non-Active |
| AGR-02 | Two parties sign different document versions | Conflict; no activation |
| TASK-01 | Supervisor marks task complete | No Owner visibility until PM publishes |
| TASK-02 | Owner accepts task not yet published | Rejected and audited |
| TASK-03 | Owner accepts milestone with one unaccepted task | 422; milestone stays pending |
| TASK-04 | Add dependency A→B→A | Rejected circular dependency |
| LOG-01 | Supervisor drafts report and PM approves | Owner cannot view until distinct publish operation |
| LOG-02 | Owner acknowledges superseded document revision | Acknowledgement linked to exact revision; not current version |
| PROC-01 | Supervisor GET PO | Prices, totals, supplier margin and internal rates fully absent (not null placeholders) |
| PROC-02 | Engineer submits GRN without explicit approved capability | 403; deny Supervisor-only physical receipt action |
| PAY-01 | Owner uploads bank slip | Claim not cleared until PM confirms bank credit |
| PAY-02 | Owner pays partial amount in two transfers | Two payment events, correct residual and later Cleared once fully allocated |
| PAY-03 | Replay payment verification using same Idempotency-Key | No doubled totalPaidLkr or duplicate allocation |
| FIN-01 | Approved finish selection and variation reference same delta | Unique `contract_adjustment_entries` prevents double count |
| SEC-01 | User requests file outside role/publication scope | No signed URL issued |
| SEC-02 | Muster photo deletion worker fails | State remains retryable; no false `photoPurged=true` |
| AI-01 | AI Scope-Creep feature flag false | Endpoint unavailable/403; no generated variation submitted |
| AI-02 | AI visual assessment says accepted | No real task acceptance or engineering certification |
| AI-03 | Try query other contractor embeddings | Tenant and source ACL reject retrieval |
| AI-04 | Guest uses directory AI match | Ephemeral public-data response, no unauthenticated `ai_job_runs` persistence |
| API-01 | Generate clients from OpenAPI scaffold | Starter routes parse, but mark generic DTOs as incomplete; production release blocked until typed schemas implemented |
| API-02 | Contract test method/path, role and response shape vs controllers | All declared operations implemented exactly, no undocumented exposure |

## 9. Legacy endpoint register reconciliation and known design conflicts

- Input v2.2 guide: **182 unique** operations retained by normalized method+path. Legacy CSV: **179 rows**, of which **2 malformed** entries cannot be interpreted as HTTP routes.  
- Reconciled legacy rows: **91 Retained**, **75 Replaced**, **3 Mapped to canonical query**, **8 Deprecated - design conflict**, **2 Malformed source row - NOT AN ENDPOINT**. See `BuildZync_Legacy_Endpoint_Reconciliation_v2.3.csv` for every original entry and the canonical target or documented conflict.  
- Corrected register: **264 unique** method/path entries; **82 added** to close UI-to-API workflow gaps; **7** conditional/gated entries rather than silently enabled.  
- Historical `.../issues` and `.../quality` standalone UI endpoints are **not** retained as active design: use task defect flags/events and handover returns, without removing optional `quality_inspections` records used for task-level checks.  
- Older API material used four portal names, 1–5 tender limit, outdated screen IDs, claim status cleared on a single uploaded slip, DB trigger pretending to delete muster photo from object storage, and Admin access to bank slips/claim values. These have been corrected for new guide and field-level authorization rules.  
- `BuildZync_Shared_API_Contract_OpenAPI_v2_1 (1).yaml` cited by original guide was not in the five uploaded API files. This package provides a **new route-valid OpenAPI 3.1 starter** that is expressly not a fully typed production SDK schema.  

## 10. Remaining release blockers (do not claim zero gaps without verification)

1. Approve 9 OPEN design decisions in Database v3.1, especially SiteEngineer, private Owner linking, upgrade finance delta, retention and three conditional AI extensions.
2. Complete typed request and response DTOs, required/optional property constraints, schema examples and 409/422 validation for every operation. The included OpenAPI starter uses provisional generic placeholders wherever detailed DTOs were not supplied.
3. Verify actual EF Core entities, 94 proposed tables, FK/cross-project validation, PostgreSQL migrations, RLS policies, constraint triggers, payment idempotency and file deletion outbox on a running database.
4. Generate Flutter and Angular clients from a fully typed contract, then run automated cross-role 403/404, privacy, concurrency, SSE and file-security tests.
5. Run real AI provider integration/validation including transcription locale accuracy, source-cited RAG, model-specific embedding dimension, cost quotas and security evaluation.
6. Run UI workflow UAT and legal/commercial policy approval: external receipt reconciliation, agreement signature evidence and tax/advance/retention handling.
7. Deploy to staging with TLS, private buckets, backups, observability, rate limits, job worker and SLO/load-testing before production sign-off.

**Conclusion:** This v2.3 document is a corrected and internally cross-referenced API *design baseline*. No end-to-end running application or controller/schema conformance tests were provided; therefore **zero runtime gaps/errors cannot be certified**. This distinction prevents engineers from treating an aspirational paper contract as deployed truth.

### Source files actually compared
- `BuildZync_Shared_API_Contract_Complete_Developer_Guide_v2_2.md`
- `BuildZync_System_API_Design_and_Contract_Specification.md`
- `BuildZync_Shared_API_Contract_Endpoint_Review_Register_v2_2.csv`
- `BuildZync_Final_Corrected_Database_Tables_and_ER_v3.1_AI_Ready.md`
- `BuildZync_Owner_App_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`
- `BuildZync_Contractor_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`
- `BuildZync_Admin_Portal_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`
- `BuildZync_Cross_Application_Contracts_and_Open_Decisions_v2.1.md`
