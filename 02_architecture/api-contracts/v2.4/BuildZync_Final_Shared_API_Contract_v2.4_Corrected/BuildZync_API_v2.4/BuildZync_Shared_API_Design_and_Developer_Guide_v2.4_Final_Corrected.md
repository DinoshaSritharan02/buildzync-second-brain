# BUILDZYNC — Shared API Design & Developer Integration Contract
**API Contract Version:** v2.4.0 Final Corrected *Design Handover*  |  **Prepared:** 17 November 2026
**Source precedence:** Master BRD v2.2; Owner/Contractor/Admin URS v2.2; three corrected UI handovers; Database & ER v3.2; API v2.3 as the preserved route baseline.
**Engineering status:** Source-reconciled **design** and route inventory; NOT a production certification. OAuth keys/provider settings, signed money/tax rules, full DTO completeness, EF migrations, live runtime tests and deployment sign-off remain OPEN.

## 1. Executive handover and scope
- **271 unique method/path operations**, preserving all **264** from API v2.3 and adding **7 mandatory Google OIDC/account-linking operations**. Release flags: **264 baseline design**, **4 gated private Owner link**, **3 gated scope-creep / cost / schedule AI**.
- **Three frontend applications / four software projects:** Owner Flutter; Contractor Angular (PM + restricted Site Supervisor); Admin Angular; all connect to one shared **C# ASP.NET Core backend**. Workers/external suppliers have no authenticated application accounts.
- UI-designed real integrations are required; Google Sign-in is **not optional** for Owner/Contractor. Admin uses conventional authentication plus MFA; Google Authenticator is a TOTP app and does not imply Google social login.
- **Contract API for money is revised to v3.2-aligned LKR minor-unit string representation.** Legacy whole-LKR v2.3 `...Lkr` contract must not be mixed into an implementation. Business approval of tax/rounding and controlled migration are still required.
- **14 AI use cases:** 11 have current UI interactions and 3 further workflows remain gated until detailed UI/security/acceptance contracts are approved. AI is advisory/draft-only and cannot authorize business transitions.
- **No standalone Snag List**, public tender marketplace, supplier authentication, transfer of money, contractor salary engine or new Supervisor app.

## 2. Context & ownership model
```mermaid
flowchart TD
  O[Owner Flutter] --> API[ASP.NET Core Web API]
  C[Contractor + Supervisor Angular] --> API
  A[Admin Angular] --> API
  API --> AUTH[Auth / Role + Project Policies]
  API --> DOMAIN[Business Modules & Transactional Outbox]
  API --> AI[C# AI Orchestrator / RAG + ML.NET Extension]
  DOMAIN --> PG[(PostgreSQL 16+ / EF Core)]
  AI --> PG
  AI --> PROVIDERS[Model / Speech / Vision Providers]
  DOMAIN --> FILES[Private Object Storage]
  API --> WORKER[.NET Background Worker]
```

| Actor | Trust boundary | High impact actions |
|---|---|---|
| Owner | Own projects; published files | Award, own agreement confirmation, task/milestone decision, variation response, external payment sent |
| Contractor PM | Own verified organisation / awarded projects | BOQ and quotation versions, planning, purchasing, report publication, external payment credit and allocations |
| Assigned Site Supervisor | Explicit active project assignments only | Physical attendance, daily report, field progress, material receipt attestation; no wages/costs |
| Platform Admin | Governance metadata allowlist only | Account status, verification, announcements, safe audits; no private chats, bank slips, vault documents |

## 3. Authentication and security — mandatory Google OIDC
### 3.1 Supported authentication
1. Owner Flutter: **Google Sign-in/Sign-up + existing email/password/OTP/recovery**.
2. Contractor Angular: **Google Sign-in/Sign-up + existing email/password**; first-time Google PM must complete firm profile and BRN/CIDA verification. A valid Google account does not make a verified contractor.
3. Restricted Site Supervisor: **invitation-bound account and assignment**. Shared login must not grant an uninvited Supervisor or Site Engineer role. Google linking for invited staff remains a policy-controlled exception.
4. Admin: **credentials + mandatory verified MFA**. No inference of Google social login from Google Authenticator.

### 3.2 Google backend auth handshake
1. Create `POST /v1/auth/google/attempts`: short-lived attempt, random state/nonce, permitted client platform/category, strict redirect allowlist and PKCE policy.
2. Flutter or Angular obtains provider proof from official Google OIDC flow; **C# backend** verifies issuer, signature, audience, expiry, nonce/state, proof binding, and PKCE/redirect where applicable. The native ID-token and browser authorization-code flows are separate `oneOf` proof variants.
3. `POST /v1/auth/google/exchange` uses issuer+Google `sub` to find `user_external_identities`; it never merges accounts solely by email. It returns existing-account BuildZync session, or short-lived one-time onboarding ticket, or safe account-link/recovery requirement.
4. `POST /v1/auth/google/onboarding/complete` creates Owner/Contractor PM onboarding under the already-verified category. Company verification stays separate; Site Supervisor/Engineer/Admin are not self-registered through Google.
5. Existing signed-in users may start/complete verified linking; unlink requires step-up authorization and cannot disable the last usable login method.
6. Admin MFA, refresh rotation, account suspension and assignment revocation are independent of provider authentication.

**Server enforcement:** short-lived JWT, hashed rotating refresh tokens, browser secure HttpOnly cookie where approved, CSRF protection for cookie sessions, strict CORS for 3 clients, per-role object permissions, safe 403/404, rate-limited OIDC challenges and login failures, security audit on significant transitions. Never store Google tokens, refresh values, API secrets or nonce in normal app analytics.

### 3.3 New v2.4 identity operations
| Method | Path | Contract |
|---|---|---|
| `POST` | `/v1/auth/google/attempts` | Create short-lived one-time Google OIDC login attempt bound to client, state, nonce and redirect/PKCE policy. |
| `POST` | `/v1/auth/google/exchange` | Validate Google token or authorization code against one-time attempt; issue BuildZync session for existing linked account OR onboarding ticket for new identity, never grant company verification. |
| `POST` | `/v1/auth/google/onboarding/complete` | Complete Google-first account creation using one-time verified ticket; Owner or PM role fixed by attempt policy; Contractor firm onboarding/verification remains pending. |
| `GET` | `/v1/me/linked-identities` | List provider identity links for current account without disclosing Google tokens. |
| `POST` | `/v1/me/linked-identities/google/attempts` | Start step-up verified account-link challenge; existing signed-in account required. |
| `POST` | `/v1/me/linked-identities/google/complete` | Verify fresh Google OIDC proof bound to link attempt, preserve identity uniqueness; never auto-merge based on email. |
| `DELETE` | `/v1/me/linked-identities/{identityId}` | Revoke own identity link with recent authentication; do not remove last usable authentication method; revoke/restrict sessions as policy dictates. |

## 4. Monetary contract — aligned to Database v3.2
**Proposed normalization:** all monetary values are integer **LKR cents** (minor units). In JSON, transmit these as **decimal strings**, e.g. `"totalAmountMinorUnits": "34000000"` means LKR 340,000.00. Use C# `long` with `checked` conversion and overflow/scale rules, Dart `BigInt`, TypeScript `bigint`/decimal string. PostgreSQL `BIGINT` columns end in `_minor_units`. Do not use JS `number` or C# `double` for canonical amounts.

- **Zero vs null:** `null` is an **unpriced** BOQ line; zero is a quoted actual zero. Do not infer them as equivalent.
- **Explicit currency:** `LKR` in document/payload contract or currency context; the `MoneyAmount` OpenAPI schema provides `{currency: "LKR", minorUnits: "..."}` for future generic uses.
- **Consistency:** total = source lines/approved adjustments, computed authoritatively in backend; client display format does not determine stored amount.
- **Legacy:** 39 actual DB field occurrences documented by Database v3.2 mapping; v2.3 `...Lkr` fields may be whole LKR. Changing names and multiplying by 100 is a **breaking contract**. Sign off migration and no double conversion.
- **OPEN:** exact tax and rounded deduction policies, partial payment allocation ordering, and invariant validation must be approved before financial production use. Route count is not a substitute for this decision.

### 4.1 Example: financial claim submission
**Endpoint:** `POST /v1/contractor/projects/{projectId}/claims` creates a **Draft** claim; `POST /v1/contractor/projects/{projectId}/claims/{claimId}/submit` is a separate, consequential action. `Idempotency-Key` is required for consequential posting, and exact milestone acceptance is enforced for category `MilestoneStage`.
```json
{
  "claimCategory": "MilestoneStage",
  "milestoneId": "ms_example_1",
  "baseAmountMinorUnits": "32000000",
  "variationAmountMinorUnits": "2000000",
  "unforeseenAmountMinorUnits": "0",
  "totalAmountMinorUnits": "34000000",
  "sourceIds": [
    "accepted_milestone_example",
    "approved_variation_example"
  ]
}
```
**Successful response (illustrative):**
```json
{
  "claimId": "clm_example_1",
  "status": "Draft",
  "totalAmountMinorUnits": "34000000",
  "currency": "LKR",
  "rowVersion": 1
}
```

## 5. API transport, requests, responses and errors
| Topic | Contract |
|---|---|
| Version | All preserved methods use `/v1/...` stable opaque resource IDs; changing monetary DTO semantics under `/v1` is breaking and needs a controlled compatibility/migration strategy before live clients exist. |
| Transport | HTTPS only; TLS and CORS configuration per app origin; never put provider session/AI keys in frontend. |
| Scope | Server resolves account status, org, project membership, record ownership, publication version and action permission for every command. |
| Request validation | Typed DTO validation; reject unknown illegal enums and out-of-domain money values; file IDs refer to server-authorized completed uploads. |
| Response | Return role-filtered DTOs, server timestamps, row versions, and distinct submitted/reviewed/published/accepted states. |
| Pagination | Bounded lists with `page`, `pageSize`, `hasMore`, optional `total`; cursor for high-frequency events. |
| Idempotency | Consequential POST commands require `Idempotency-Key`; retries return original durable outcome, not duplicate credit or signatures. |
| Concurrency | `If-Match`/`rowVersion`; 409/412 on stale write; client must refresh rather than overwrite. |
| Errors | RFC9457 `application/problem+json` with code/trace ID; consistent 400,401,403,404,409,412,422,429,500 behavior. |
| Audit | Append-only actor/org/project/action and revision events; outbox notification after source transaction commits. |
| Async AI | 202/job state or authorized SSE as approved; no JWT URL query; provider failure must be safe and retry-controlled. |

**Example RFC 9457 error:**
```json
{
  "type": "https://buildzync.example/problems/business-rule",
  "title": "Business rule violated",
  "status": 422,
  "detail": "Milestone requires all tasks to be Owner accepted.",
  "errorCode": "MILESTONE_TASK_ACCEPTANCE_REQUIRED",
  "traceId": "trace_example",
  "fieldErrors": [
    {
      "field": "milestoneId",
      "code": "TASKS_PENDING"
    }
  ]
}
```

## 6. Core state contracts and role separation
1. **Tender:** Direct one firm or competitive two/three verified firms; bidder scope attachments filtered, quotations immutable, Owner selection not agreement activation.
2. **Agreement:** Both Owner and PM confirm the **same exact immutable version**; only then active project; signature legal evidence policy pending.
3. **Progress:** Supervisor submits -> PM reviews/returns -> PM publishes -> Owner views -> Owner task accepts/flags issue -> rectification -> re-publish -> milestone acceptance. `submitted`, `published`, `ownerAccepted` are never synonyms.
4. **Defects:** Task-linked `task_defect_events`, quality inspections, handover correction. No `/snags` standalone module.
5. **Procurement:** Supervisor requests, PM orders, assigned Supervisor attests received quantity. Ordered does not mean physically received; no supplier app.
6. **Finance:** Claim category recorded -> Owner decision -> external transfer evidence -> PM bank credit verification -> claim allocation. Payment proof is not bank settlement.
7. **Change orders:** AI/chat proposals are not formal decisions; only explicit Owner/PM version-bound approval applies contract adjustments once.
8. **Admin:** verification and suspension without general access to private commercial data or conversations.

## 7. AI/RAG/ML.NET integration — 14 features
The shared ASP.NET Core backend owns a C# AI gateway/orchestrator, .NET document ingestion/chunking/embedding and tenant-filtered pgvector retrieval, output validation, versioned prompts, token-cost audit and background jobs. Custom ML.NET training is **optional**, not required for RAG or initial model-backed AI workflows. No Python backend is mandatory.

| # | AI capability | Intended UI | API entry point | v3.2 persistence | Release |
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

**RAG guardrails:** source documents and chunk embeddings are private to authenticated PM organisation; each retrieved chunk must be re-authorized and citations validated. `company_ai_doc_chunks` `vector(1536)` is an illustrative schema-specific value—embedding model and dimensionality must match before creating indexes.
**ML training metadata:** optional v3.2 `ai_dataset_snapshots`, `ai_training_runs`, `ai_model_versions`; no training operation is automatically exposed to Owner/PM/Supervisor/Admin UI and no historical model is asserted to exist.
**Gated AI:** scope-creep/cost/schedule predictions have backend extension contracts, but UI consent, policy, data quality and acceptance are OPEN. No automatic variation, payment, quality certification, or contract edit.

### 7.1 RAG example
**Endpoint:** `POST /v1/contractor/company/ai-vault/query` (own-organisation PM only)
```json
{
  "question": "What was the approved tile price in our previous BOQ?",
  "maxCitations": 4
}
```
**Response — illustrative:**
```json
{
  "answer": "Illustrative draft: source record shows a price. Verify the citation before use.",
  "citations": [
    {
      "sourceDocumentId": "doc_example",
      "chunkId": "chunk_example",
      "excerpt": "Illustrative text only"
    }
  ],
  "tokensUsed": 127,
  "outputId": "aiout_example"
}
```

## 8. Canonical endpoint inventory — full v2.4 route/role coverage
The following is the 271-operation route-level inventory. **Detailed intent, request/response contract summaries, screen mappings and release flags for every row** are in `BuildZync_API_v2.4_Complete_Endpoint_Register.csv`. Fully machine-typed key Google identity, claims and RAG schemas are in the OpenAPI file. Other routes retain a deliberately marked `ProvisionalPayload`: **not a generated-client-ready DTO definition**.

### Module 01: Identity, Authentication & Session Security (24 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `POST` | `/v1/auth/contractor/register` | `PUBLIC` |
| `POST` | `/v1/auth/mfa/verify` | `PUBLIC` |
| `POST` | `/v1/auth/owner/register` | `PUBLIC` |
| `POST` | `/v1/auth/recovery/complete` | `PUBLIC` |
| `POST` | `/v1/auth/recovery/start` | `PUBLIC` |
| `GET` | `/v1/auth/session/csrf` | `SESSION` — exact-Origin bootstrap; returns a no-store proof and sets a matching Secure HttpOnly host-only cookie |
| `POST` | `/v1/auth/session/refresh` | `SESSION` — typed Flutter body or browser cookie refresh; no-store response, gated until issuer configuration |
| `POST` | `/v1/auth/sign-in` | `PUBLIC` |
| `POST` | `/v1/auth/sign-out` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/auth/supervisor-invitations/accept` | `PUBLIC` |
| `GET` | `/v1/me` | `AUTHENTICATED_SCOPED` |
| `PATCH` | `/v1/me` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/me/mfa/confirm` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/me/mfa/enable` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/me/password` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/me/sessions` | `AUTHENTICATED_SCOPED` — validated `sub`/`sid`; safe session metadata only |
| `DELETE` | `/v1/me/sessions` | `AUTHENTICATED_SCOPED` — revokes other families, preserves current `sid` |
| `POST` | `/v1/auth/google/attempts` | `PUBLIC` |
| `POST` | `/v1/auth/google/exchange` | `PUBLIC` |
| `POST` | `/v1/auth/google/onboarding/complete` | `PUBLIC` |
| `GET` | `/v1/me/linked-identities` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/me/linked-identities/google/attempts` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/me/linked-identities/google/complete` | `AUTHENTICATED_SCOPED` |
| `DELETE` | `/v1/me/linked-identities/{identityId}` | `AUTHENTICATED_SCOPED` |

### Module 02: Organisations, Contractor Discovery & Verification (18 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/verification-queue` | `PLATFORM_ADMIN` |
| `GET` | `/v1/contractor/company` | `CONTRACTOR_PM` |
| `PATCH` | `/v1/contractor/company` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/portfolio` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/company/portfolio/{portfolioId}` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/staff` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/staff/invitations` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/staff/invitations` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/company/staff/{staffId}` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/verification` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/verification` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/verification-submissions` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/verification-submissions/{submissionId}/corrections` | `CONTRACTOR_PM` |
| `GET` | `/v1/owner/saved-contractors` | `OWNER` |
| `POST` | `/v1/owner/saved-contractors` | `OWNER` |
| `DELETE` | `/v1/owner/saved-contractors/{organisationId}` | `OWNER` |
| `GET` | `/v1/public/contractors` | `PUBLIC` |
| `GET` | `/v1/public/contractors/{organisationId}` | `PUBLIC` |

### Module 03: Projects, Attachments, Status History & Private Invitations (19 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/contractor/projects` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/private` | `CONTRACTOR_PM` [GATED] |
| `GET` | `/v1/contractor/projects/{projectId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/private-owner-invites` | `CONTRACTOR_PM` [GATED] |
| `GET` | `/v1/contractor/projects/{projectId}/staff-assignments` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/staff-assignments` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/staff-assignments/{assignmentId}/revoke` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/private-owner-invites/{inviteId}/decline` | `OWNER` [GATED] |
| `GET` | `/v1/owner/projects` | `OWNER` |
| `POST` | `/v1/owner/projects` | `OWNER` |
| `POST` | `/v1/owner/projects/claim-invite` | `OWNER` [GATED] |
| `GET` | `/v1/owner/projects/{projectId}` | `OWNER` |
| `PATCH` | `/v1/owner/projects/{projectId}` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/attachments` | `OWNER` |
| `DELETE` | `/v1/owner/projects/{projectId}/attachments/{attachmentId}` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/mark-tender-ready` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/status-history` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/supervisor/projects` | `SITE_SUPERVISOR` |
| `GET` | `/v1/supervisor/projects/{projectId}` | `SITE_SUPERVISOR` |

### Module 04: Tendering, Structured Quotations (BOQ) & Dual Agreements (25 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/tenders` | `PLATFORM_ADMIN` |
| `GET` | `/v1/agreements/{agreementId}` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/contractor/agreements/{agreementId}/sign` | `CONTRACTOR_PM` |
| `PATCH` | `/v1/contractor/quotations/{quotationId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/quotations/{quotationId}/revisions` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/quotations/{quotationId}/submit` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/tenders` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/tenders/{tenderId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/acknowledge-addendum` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/decline` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/quotes` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/agreements/{agreementId}/sign` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/tenders` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders/cancel` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/invitations/{invitationId}/withdraw` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/quotes` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award` | `OWNER` |
| `GET` | `/v1/owner/quotations/{quotationId}` | `OWNER` |
| `POST` | `/v1/owner/tenders/{tenderId}/addenda` | `OWNER` |
| `GET` | `/v1/quotations/{quotationId}/boq-lines` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/tender-clarifications` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/tender-clarifications/{quotationId}` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/tenders/{tenderId}/addenda` | `AUTHENTICATED_SCOPED` |

### Module 05: WBS Planning, Milestones, Site Tasks & Normalized Defect Triage (19 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `POST` | `/v1/contractor/projects/{projectId}/milestones` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/rfis/{rfiId}/respond` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks` | `CONTRACTOR_PM` |
| `PATCH` | `/v1/contractor/projects/{projectId}/tasks/{taskId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks/{taskId}/dependencies` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/projects/{projectId}/tasks/{taskId}/dependencies/{dependencyId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/tasks/{taskId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/work-packages` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/accept` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/accept` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/tasks/{taskId}/flag-defect` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/milestones` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/milestones/{milestoneId}/tasks` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/rfis` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/work-packages` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/supervisor/projects/{projectId}/rfis` | `SITE_SUPERVISOR` |
| `PATCH` | `/v1/supervisor/projects/{projectId}/tasks/{taskId}` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/tasks/{taskId}/complete` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/tasks/{taskId}/rectify` | `SITE_SUPERVISOR` |

### Module 06: Field Workforce, Daily Muster Verification & Site Logs (21 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/contractor/projects/{projectId}/attendance/muster` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/attendance/muster/verify` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/daily-reports/{id}/approve` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/daily-reports/{reportId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/daily-reports/{reportId}/return` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/labour-cost-summary` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/safety-log` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/workforce` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/workforce` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/daily-reports/{reportId}/mark-viewed` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/daily-reports` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/daily-reports/{reportDate}` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/supervisor/projects/{projectId}/attendance/check-in` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/attendance/muster` | `SITE_SUPERVISOR` |
| `GET` | `/v1/supervisor/projects/{projectId}/attendance/today` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/daily-reports` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/daily-reports/drafts` | `SITE_SUPERVISOR` |
| `PATCH` | `/v1/supervisor/projects/{projectId}/daily-reports/{reportId}` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/daily-reports/{reportId}/submit` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/safety-incidents` | `SITE_SUPERVISOR` |
| `GET` | `/v1/supervisor/projects/{projectId}/weather-forecast` | `SITE_SUPERVISOR` |

### Module 07: Materials Requisitions, Vendor POs & Gate Receipts (14 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `POST` | `/v1/contractor/projects/{projectId}/materials/receipts/{receiptId}/review-exception` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/materials/requests/{materialRequestId}/review` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/purchase-orders` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/purchase-orders` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/purchase-orders/{purchaseOrderId}/issue` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receipts` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/vendors` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/vendors` | `CONTRACTOR_PM` |
| `GET` | `/v1/projects/{projectId}/materials/receipts` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/materials/requests` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/supervisor/projects/{projectId}/materials/requests` | `SITE_SUPERVISOR` |
| `GET` | `/v1/supervisor/projects/{projectId}/purchase-orders` | `SITE_SUPERVISOR` |
| `GET` | `/v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}` | `SITE_SUPERVISOR` |
| `POST` | `/v1/supervisor/projects/{projectId}/purchase-orders/{purchaseOrderId}/receive-grn` | `SITE_SUPERVISOR` |

### Module 08: Project Engineering Documents & Revision Control (13 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/projects/{projectId}/compliance-docs` | `PLATFORM_ADMIN` |
| `POST` | `/v1/contractor/projects/{projectId}/documents` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/projects/{projectId}/documents/{documentId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/documents/{documentId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/documents/{documentId}/return` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/documents/{documentId}/revisions` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/documents/{documentId}/acknowledge` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/documents/{documentId}/revisions` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/documents` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/documents/download-all` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/documents/{documentId}` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/documents/{documentId}/comments` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/projects/{projectId}/documents/{documentId}/comments` | `PROJECT_MEMBER_SCOPED` |

### Module 09: Milestone Claims, Bank Remittance & PM Financial Clearance (22 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/commercial/audits` | `PLATFORM_ADMIN` |
| `POST` | `/v1/contractor/projects/{projectId}/claims` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/dispute` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/claims/{claimId}/remittance` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/submit` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/claims/{claimId}/verify-remittance` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/cost-plan` | `CONTRACTOR_PM` |
| `PATCH` | `/v1/contractor/projects/{projectId}/cost-plan/{lineId}` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/expenses` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/expenses` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/machinery` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/machinery` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/payment-events` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/payment-events/received` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/payment-events/{paymentEventId}/allocate` | `CONTRACTOR_PM` |
| `GET` | `/v1/owner/projects/{projectId}/claims/{claimId}` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/claims/{claimId}/bank-remittance` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/claims/{claimId}/decision` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/finance/summary` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/payment-events` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/payment-events/sent` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/claims` | `OWNER_OR_PM` |

### Module 10: Owner Decisions, Curated Finish Options & Variations (22 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `POST` | `/v1/contractor/projects/{projectId}/decisions` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/decisions/{decisionId}/options` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/contractor/projects/{projectId}/decisions/{decisionId}/options` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/projects/{projectId}/decisions/{decisionId}/options/{optionId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/decisions/{decisionId}/publish` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/projects/{projectId}/unforeseen-works` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/unforeseen-works` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/variations` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/variations/{variationId}/approve` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/variations/{variationId}/estimate` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/variations/{variationId}/record-implementation` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/variations/{variationId}/submit` | `CONTRACTOR_PM` |
| `GET` | `/v1/owner/projects/{projectId}/decisions/{decisionId}` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/decisions/{decisionId}/advance-remittance` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/decisions/{decisionId}/select-option` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/unforeseen-works/{unforeseenId}/acknowledge` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/variations` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/variations/{variationId}/approve` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/decisions` | `OWNER_OR_PM` |
| `GET` | `/v1/projects/{projectId}/variations` | `OWNER_OR_PM` |
| `GET` | `/v1/projects/{projectId}/variations/{variationId}/breakdown` | `OWNER_OR_PM` |
| `POST` | `/v1/projects/{projectId}/variations/{variationId}/reject` | `OWNER_OR_PM` |

### Module 11: Digital Handover, Key Release & Verified Reviews (9 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/contractor/company/reviews` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/handover` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/handover/{handoverId}/publish` | `CONTRACTOR_PM` |
| `POST` | `/v1/owner/projects/{projectId}/handover/accept` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/handover/return` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/handover/{handoverId}/respond` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/review` | `OWNER` |
| `GET` | `/v1/projects/{projectId}/handover` | `OWNER_OR_PM` |
| `GET` | `/v1/projects/{projectId}/review` | `PROJECT_MEMBER_SCOPED` |

### Module 12: Communication, Task Clarifications & Notifications (14 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/announcements/active` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/notifications` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/notifications/push-token` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/notifications/read-all` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/notifications/stream` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/notifications/{notificationId}/read` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/projects/{projectId}/chat/threads` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/chat/threads/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/projects/{projectId}/chat/threads/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/conversations` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/conversations/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/projects/{projectId}/conversations/{threadId}/messages` | `PROJECT_MEMBER_SCOPED` |
| `GET` | `/v1/projects/{projectId}/tasks/{taskId}/messages` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/projects/{projectId}/tasks/{taskId}/messages` | `PROJECT_MEMBER_SCOPED` |

### Module 13: Platform Administration, Compliance & Forensic Audit (26 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/announcements` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/announcements` | `PLATFORM_ADMIN` |
| `PATCH` | `/v1/admin/announcements/{announcementId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/announcements/{announcementId}/delivery` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/announcements/{announcementId}/publish` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/audit-logs` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/audit-logs/{auditEventId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/dashboard` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/notification-templates` | `PLATFORM_ADMIN` |
| `PATCH` | `/v1/admin/notification-templates/{templateId}` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/notification-templates/{templateId}/publish` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/organisations` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/organisations/{organisationId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/policies` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/policies` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/projects` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/projects/{projectId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/settings` | `PLATFORM_ADMIN` |
| `PATCH` | `/v1/admin/settings/{settingKey}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/users` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/users/{userId}` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/users/{userId}/reactivate` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/users/{userId}/restrict` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/verification-submissions` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/verification-submissions/{submissionId}` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/verification-submissions/{submissionId}/decision` | `PLATFORM_ADMIN` |

### Module 14: Contractor Company AI Suite & RAG Services (26 operations)
| Method | Path | Actor scope / release |
|---|---|---|
| `GET` | `/v1/admin/ai-governance/vaults` | `PLATFORM_ADMIN` |
| `GET` | `/v1/ai/jobs/{jobId}` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/ai/jobs/{jobId}/feedback` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/contractor/company/ai-feature-config` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/ai-vault` | `CONTRACTOR_PM` |
| `GET` | `/v1/contractor/company/ai-vault/documents` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/ai-vault/documents` | `CONTRACTOR_PM` |
| `DELETE` | `/v1/contractor/company/ai-vault/documents/{documentId}` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/ai-vault/query` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai-assistant/site-insights` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai-estimator/generate-boq` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai/cost-overrun/forecast` | `CONTRACTOR_PM` [GATED] |
| `POST` | `/v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast` | `CONTRACTOR_PM` [GATED] |
| `POST` | `/v1/contractor/projects/{projectId}/ai/scope-creep/detect` | `CONTRACTOR_PM` [GATED] |
| `POST` | `/v1/files/upload-sessions` | `AUTHENTICATED_SCOPED` |
| `GET` | `/v1/files/{assetId}/access` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/files/{assetId}/complete` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/owner/agreements/{agreementId}/ai/explain` | `OWNER` |
| `POST` | `/v1/owner/ai/budget-sanity` | `OWNER` |
| `POST` | `/v1/owner/ai/match-contractors` | `OWNER` |
| `POST` | `/v1/owner/ai/scope-draft` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/ai/compare-quotations` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck` | `OWNER` |
| `POST` | `/v1/owner/quotations/{quotationId}/ai/boq-risks` | `OWNER` |
| `POST` | `/v1/projects/{projectId}/chat/threads/{threadId}/ai/translate` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/supervisor/projects/{projectId}/ai/daily-log-transcribe` | `SITE_SUPERVISOR` |

## 9. Database v3.2 & API traceability
| Data domain | Database v3.2 entities and important policy |
|---|---|
| Google identity | `user_external_identities` issuer + subject unique; `email` is not join key; sessions, challenges, invitations remain separated. |
| Money | 39 v3.1->v3.2 column occurrences; `BIGINT` `_minor_units`, string JSON, no float, migration approval required. |
| Business approval | `agreements`, `agreement_signatures`, immutable quotes, task state events, published document revisions, variation decision ledger. |
| Task defects | `task_defect_events`, `quality_inspections`; task linked not standalone snag. |
| Finance | `milestone_claims`, `claim_line_items`, `external_payment_events`, `payment_allocations`, `contract_adjustment_entries`. |
| AI | `ai_job_runs`, `ai_generated_outputs`, `ai_feature_configs`, `ai_detection_events`, `ai_prediction_snapshots`, `ai_voice_transcripts`, company vault docs/chunks. |
| ML.NET optional | `ai_dataset_snapshots`, `ai_training_runs`, `ai_model_versions` — no asserted trained models. |
| Object security | `file_assets`, deletion jobs, immutable publication refs; owner only PM-published access. |

## 10. Security acceptance and test coverage
The accompanying Security & Contract Test Matrix contains **47 defined test scenarios**, marked **NOT EXECUTED**. It covers Google OIDC issuer/audience/nonce/state, linking conflict and self-registration, Admin MFA, money semantics, tenant isolation, state transitions, file permissions, AI advisory safety and idempotent payment/publish. **Passing a documentation audit is not the same as passing integration tests.**

## 11. Implementation gates & known non-final items
1. **Financial signoff:** tax/rounding, retention/deductions, partial allocation rules; agree exact wire compatibility/migration from v2.3 before controllers/Flutter/Angular are generated.
2. **OIDC deployment settings:** Google OAuth client IDs for Flutter Android/iOS and Contractor Angular, redirect URI and token audience allowlists, PKCE/nonce/state policy, cookie/CSRF strategy, consent/version and account recovery details.
3. **Full DTO typing:** for **non-key operations** current v2.4 OpenAPI remains provisional; every DTO must be frozen and validated against implemented C# controllers and mobile/web clients.
4. **Role/privacy decisions:** Engineer onboarding and site privileges, Contractor private project claim, Admin exceptional compliance access, retention and deletion SLAs, signature evidence/legal policy.
5. **AI provider settings:** model/prompt revisions, embedding dimension, quotas, provenance, human approval UI; three additional AI workflows gated.
6. **Runtime verification:** EF Core migrations + FK isolation, RLS, file access, payment double-post checks, SSE, cross-client tests, CI/CD, staging load tests and security review are not executed.

## 12. File package index
- **`BuildZync_Shared_API_Design_and_Developer_Guide_v2.4_Final_Corrected.md/.docx/.pdf`**: human-readable cross-application contract and 271 route/role inventory.
- **`BuildZync_API_v2.4_Complete_Endpoint_Register.csv`**: every route, actor, screen, request/response summary, release gate, lineage and money-change markers.
- **`BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml`**: machine-readable 271 routes + security; typed key flows, clearly flagged provisional DTOs elsewhere.
- **`BuildZync_API_v2.4_Change_Register.csv`**: 7 added Google operations and documented money contract breakpoints.
- **`BuildZync_API_v2.4_Security_Contract_Test_Matrix.csv`**: 47 test designs; no tests represented as having run.
- **`Examples/*.json`**: illustrative payloads, not production tokens or tenant data.
- **`README_FIRST.md` / `BuildZync_API_v2.4_Validation_Report.md`**: use and static validation limitations.

---
*Traceability note: this is the first API contract version aligned to the Google identity and money specification proposed in Database v3.2. It supersedes API v2.3 as the **API design reference**, not as evidence that 271 endpoints have been implemented or that all DTO fields are approved.*
