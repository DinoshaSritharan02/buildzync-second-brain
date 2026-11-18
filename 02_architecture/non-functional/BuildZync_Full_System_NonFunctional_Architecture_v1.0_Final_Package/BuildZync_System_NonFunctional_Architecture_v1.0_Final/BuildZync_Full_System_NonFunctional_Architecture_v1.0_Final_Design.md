---
title: "BuildZync - Full System Non-Functional Architecture"
subtitle: "Security | Performance | Scalability | Availability | Accessibility | Maintainability | Observability | Backup & Recovery"
date: "17 November 2026"
lang: en-US
---

# BuildZync - Full System Non-Functional Architecture

**Document ID:** BZ-NFR-SYS-2026-V1.0-FINAL-DESIGN  |  **Classification:** Internal technical design  |  **Status:** Final consolidated *architecture specification*, subject to explicit OPEN service-level, legal, privacy and provider decisions.

**Covers:** Owner Flutter (Android/iOS); Contractor Angular (Main Contractor/PM plus restricted Site Supervisor); separate Platform Admin Angular; C# ASP.NET Core modular monolith/worker; PostgreSQL v3.2, private object storage, Google OIDC and approved AI provider/RAG integrations.

**Source baseline:** Master BRD v2.2, Owner/Contractor/Admin URS v2.2, Backend/Owner/Contractor/Admin architecture v1.0, API v2.4, Database v3.2 and Full System DFD v1.0. All implementation, staging and production verification is NOT EXECUTED in this document task.

**Authority labels:** SOURCE = supported qualitative requirement in reviewed BuildZync sources; PROPOSED = engineering design recommendation; OPEN = numerical policy/provider/operational agreement still needs named sign-off. Quantitative targets are *illustrative planning values*, not approved SLAs.

## Executive summary

This specification defines 98 individually verifiable non-functional requirements, 15 SLO/SLI approval worksheet entries, 14 open decision gates, six architecture diagrams and a one-to-one unexecuted acceptance-test catalogue. It applies equally to the four code projects, without inventing a fourth user-facing application or introducing legacy removed product modules.

The shared backend owns the truth of permissions, business transitions, financial evidence, company isolation, AI output validation, audit and publication. Flutter/Angular clients are untrusted display/intent surfaces. The system records external payments; it does not transfer funds. The Site Supervisor is a restricted user inside Contractor Web; workers and suppliers are not BuildZync login accounts.

**Critical readiness constraint:** API v2.4 registers 271 distinct method/path combinations but only ten key operations have fully typed OpenAPI schemas. Database v3.2 specifies 98 proposed tables, not migrated/live infrastructure. Security, performance and recovery tests must be executed on running software before any production-readiness claim.

## 1. Purpose, scope and source precedence

This document complements - and does not replace - functional BRD/URS, UI handovers, API/schema contracts or the DFD/ER documents. NFR architecture says how each required workflow remains secure, available, usable, supportable, scalable and recoverable under normal and failure conditions.

| Layer | Included boundary | Excluded assumption |
| --- | --- | --- |
| Owner Mobile | 33 approved Owner UI screens; Google sign-in; published progress, claims/AI | No Supervisor mobile portal; no mobile direct DB |
| Contractor Web | 31 screens including restricted Supervisor capabilities; Google PM sign-in; field reports | No supplier or worker login; no independent Engineer authority |
| Admin Web | 9 governance screens; MFA, verification, redacted project oversight | No privileged unrestricted project finance access |
| Backend/Data | ASP.NET Core; API v2.4; proposed 98-table DB; audit/outbox; C# AI/RAG | No payment gateway/auto settlement; no AI auto approval |

**Source precedence:** BRD v2.2 and corrected stakeholder URS v2.2 define current functional scope. Corrected handovers define approved UI. API v2.4 and DB v3.2 define latest *proposed technical contracts*. Older Contractor/Flutter v2.1/v1.4.0 designs, 99-endpoint API proposals and legacy standalone snag modules do not override these decisions.

**Gated but architected:** Site Engineer role and Contractor-originated private Owner-link project require approved onboarding/permission/claim flows. Three additional AI workflows (scope-creep, cost, schedule) require final UI/privacy/DTO contracts. Feature flags deny unauthorized activation; the design scope is not silently deleted.

## 2. System context and quality-attribute architecture

![Four software projects, cross-service trust boundaries and external providers](Diagrams/01_System_Trust_Boundaries.png){width=6.0in}

*Figure: Four software projects, cross-service trust boundaries and external providers*

**Trust partition:** Client HTTP APIs validate issuer/session and role before any sensitive read. Commands enforce active organisation and project assignment, exact record revision, eligible status and role-specific field projections. Private media are accessed only through short-lived server-authorised grants. AI provider and notification provider calls originate from backend/worker, never the browsers or phone with embedded secrets.

![Defence in depth from identity to persistence and audit](Diagrams/02_Security_Defence_In_Depth.png){width=6.0in}

*Figure: Defence in depth from identity to persistence and audit*

## 3. NFR quality categories and design invariants

| Quality category | Non-negotiable BuildZync implication |
| --- | --- |
| Security / Privacy | No unauthorised tenant, project, bank slip, worker, AI Vault or unpublished file access |
| Performance | Bounded/paginated reads and validated high-volume media flows; quantified latency remains OPEN |
| Availability / Reliability | No false success; idempotent outbox/async job replay; external provider failures isolated |
| Scalability | Initially modular monolith; independent worker scale, project-scoped query plans and vector growth plan |
| Accessibility / i18n | EN/TA/SI and meaningful keyboard/screen-reader/mobile experiences with clear workflow status |
| Maintainability | Four independently buildable projects, Clean Architecture, one API/status authority, migrations reviewed |
| Observability | Correlated logs/traces, redaction, tamper-evident business audit and actionable health alerts |
| Backup / DR | PITR and object revision recovery, restore drills, RPO/RTO must be approved |

## 4. Security and identity architecture

### 4.1 Identity protection

Owner and Contractor real Google login uses backend-verified Google issuer/audience/signature/subject and safe OAuth/OIDC flow. Create or link to BuildZync identity through controlled proof; an email string is not sufficient. Admin login is an independent authentication and mandatory MFA policy; Google Authenticator used as MFA is not Google social sign-in. Invited Site Supervisors cannot register themselves as privileged staff simply by presenting a Google identity.

### 4.2 Authorisation and confidentiality

Use an explicit server policy combining actor, active account, verified firm status where required, organisation membership, assigned project, exact record, action, state and immutable version. Query-time field projections must mask private internal commercial details - do not fetch confidential finance to browser then hide it. Apply same enforcement to file object grants, search indexes, SSE subscriptions, AI retrieval, exports and logs.

### 4.3 Secure software and files

Require protected browser origin policy, Content Security Policy, safe rich-text rendering, approved cookie/CSRF strategy, minimal CORS origins, request validation, file allowlist + malware scanning, MIME/size re-validation, expiry-controlled signed grants and privileged/secret management. Security controls are acceptance-tested, not assumed present merely because a UI has a lock icon.

### 4.4 Data projection reference

| Data family | Owner | Contractor PM | Supervisor | Admin |
| --- | --- | --- | --- | --- |
| Progress evidence | Published only | Review/publish | Assigned submit | Metadata only |
| Commercial rates / AI Vault | Denied | Own firm only | Denied | Denied |
| Workforce and muster | Denied | Authorised PM review | Assigned site | Denied |
| External payment evidence | Own/authorized side | PM verification side | Denied | Denied by default |
| Firm verification evidence | Public badge | Own case | Denied | Assigned governance |

The detailed action-level projection matrix is in `Registers/NFR_Role_Data_Projection_Matrix.csv`. Source permissions can be stricter than a role-family summary; use row-level/field-level policy tests before code generation.

## 5. Privacy, records and information lifecycle

Sensitive classes include authentication secrets, Owner contact, workers and muster photographs, time/location/GPS, BOQ/private rates, contractor business verification, quotation versions, site photos, drawing revisions, AI prompts/transcripts and bank proof. Minimise collection, require purpose and lawful grounds, encrypt in transit/at rest, segregate access and redact telemetry.

**Data lifecycle:** Collect -> validate and classify -> store privately -> grant least-privilege read -> publish authorised version when applicable -> apply retention/legal hold -> queue deletion -> delete DB/object/vector/cache where permitted -> verify deletion and record audit; backup copies follow signed expiry/hold rules rather than pretending immediate physical removal.

**Sri Lanka legal/privacy policy:** Applicability and precise retention/purge periods require product/privacy/legal sign-off. This design does not assert an unreviewed statute, fixed legal retention or consent template.

## 6. Performance, latency and capacity engineering

### 6.1 Workload model and capacity plan

Before production, define representative Owner/PM/Supervisor/Admin concurrency, projects per firm, tasks per milestone, daily attendance, report photo counts, drawing sizes, chat history, AI vault document volume and AI requests/job duration. Test a representative seeded dataset; never use a blank demo database to justify p95 guarantees.

### 6.2 Proposed performance practices

- Use stable cursor or bounded pagination, indexes by project/organisation/status, scoped queries and query-plan review; avoid EF Core N+1 and unauthorised full-table scans.

- Perform client route cancellation and stale-request suppression across project/role/account switching; use concise skeleton/loading states and screen-specific error fallback.

- Compress/site-photo thumbnails and progressive drawing previews; keep original evidence immutable with checksum and authorised grant.

- Use idempotent asynchronous AI/document ingestion with job status and user notification; expensive AI operations do not block database health probes.

- Set endpoint-class budgets separately for small reads, writes, uploads, exports, streaming/SSE and long-running AI.

### 6.3 SLO worksheet - planning only; NOT signed-off production targets

| ID | Measure | Illustrative proposed target | Authority |
| --- | --- | --- | --- |
| CORE-AVAIL | Authenticated core API success availability | 99.9% / calendar month | OPEN - illustrative proposal |
| API-READ | Normal read response time | <= 800 ms | OPEN - illustrative proposal |
| API-WRITE | Normal synchronous write response time | <= 1500 ms | OPEN - illustrative proposal |
| APP-OWNER | Owner key screen time-to-useful-content | <= 4 s | OPEN - illustrative proposal |
| APP-WEB | Angular key page time-to-interactive | <= 3 s | OPEN - illustrative proposal |
| ERROR-RATE | Unhandled 5xx error rate | < 0.5% | OPEN - illustrative proposal |
| ASYNC-JOB | Normal outbox dispatch lag | <= 60 s | OPEN - illustrative proposal |
| UPLOAD | Accepted image/document upload maximum | TBD | OPEN |

Use `Registers/NFR_SLO_Approval_Worksheet.csv` for measurement methods, explicit OPEN fields and all 15 entries. No promise of 99.9% uptime, 800ms API response, 15-minute RPO or 4-hour RTO is approved until measured and signed off.

## 7. Reliability, availability and graceful degradation

![Transactional outbox, idempotent background delivery and recoverable failure handling](Diagrams/03_Reliability_Outbox.png){width=6.0in}

*Figure: Transactional outbox, idempotent background delivery and recoverable failure handling*

### 7.1 Application availability

Deploy at least one stateless ASP.NET Core API and separately operating .NET worker with readiness/liveness health checks; select topology and redundancy based on signed capacity/availability requirements. C# modules remain separated even if a single process initially runs them. The backend must not declare success before data and audit commit.

### 7.2 Failure and partial-success policy

If an Owner submission times out after an uncertain commit, the client requests the authoritative record state before retry. If AI provider, email or push delivery is unavailable, core project reports/claims can still operate under the same access controls. Never infer Owner acceptance from PM publication, or physical bank settlement from an in-app event.

### 7.3 Availability testing

Inject PostgreSQL connectivity loss, secret/key expiry, worker crash, outbox duplicate delivery, storage grant expiry, Google outage, missing SSE connection, AI rate limit, unsupported currency payload and failed mobile app re-entry. For each, assert recovery, user-facing status, no data leakage, no double writes and alert/runbook invocation.

## 8. Scalability and resource isolation

The proposed modular monolith allows horizontal API replicas, independent .NET workers and managed PostgreSQL. Stateless API nodes share server-owned session authority and centrally managed file storage; no authoritative state lives in browser localStorage or instance filesystem. Resource isolation is logical by firm/project with policy plus DB constraints. Monitor per-tenant storage and AI consumption without exposing tenant identities in broad Admin dashboards.

**Scale testing:** run baseline, expected peak, 2x peak and sustained 24-hour workload after volumes are agreed. Monitor p95/p99, CPU, memory, DB pool, lock waits, queue depth, vector search quality/recall, AI token cost and object storage growth. Changes to embedding dimensions require re-embedding migration plan; do not hot-swap dimensionality into existing `pgvector` index.

## 9. Accessibility, multilingual UX and client constraints

### 9.1 Shared standards

Use WCAG 2.2 AA as a proposed review benchmark for Angular web portals and comparable TalkBack/VoiceOver/mobile accessibility review for Flutter. This numerical conformance target is an engineering proposal pending acceptance; it does not mean currently implemented screens pass. Preserve existing approved UI layouts while fixing semantics, label association, focus, contrast, text resizing and actionable error feedback.

### 9.2 Role-specific validation

| Client | Accessibility and usability checks |
| --- | --- |
| Flutter Owner | Semantics, accessible touch targets, dynamic text scale, photo zoom alternatives, OS permissions, Android/iOS readers |
| Contractor PM | BOQ table navigation, large forms, AI draft approvals, keyboard/screen reader, error summary, responsive workspace |
| Site Supervisor | Small-screen browser, photo upload and camera permissions, attendance correction, voice transcript human review |
| Platform Admin | MFA, redacted audit grids and export actions, search/filter, dialogs and status announcements |

### 9.3 Localization and time/amount display

English, Sinhala and Tamil UI strings and construction vocabulary require translation review and font glyph rendering. Canonical date/time stored as UTC where appropriate and shown with project/Sri Lanka context; monetary DTOs retain precise integer minor units and currency LKR, independently of locale formatting. System never translates or normalises a signed agreement/quote into a different legally authoritative version without a formal controlled workflow.

## 10. Maintainability, testability and release governance

### 10.1 Four-codebase quality governance

Flutter uses feature-first Clean Architecture with Riverpod; Contractor/Admin Angular are separately built feature-first Clean Architecture + Signals/MVVM; backend is C# ASP.NET Core modular monolith with application/domain/infrastructure and coordinated EF Core migrations. Enforce dependency boundaries, typed API DTOs and status dictionary equivalence via CI. Four deployments share contracts, not code that leaks roles/rights across clients.

### 10.2 Delivery pipelines and guardrails

- Every pull request: format/lint/typecheck, unit tests, static dependency scan, secret/SCA scan, API-schema delta check and code review.

- Pre-merge CI: role-scoped API contract tests, migration/FK/data precision, authorization negative cases, mobile/browser widget/component tests.

- Staging: actual Google OIDC flows, Admin MFA, file provider, .NET worker/outbox, AI sandbox, published-Owner flow, DFD regression and 3-client cross-system E2E.

- Production gate: signed OPEN decisions, verified RPO/RTO drill, operational dashboards/alerts, accessibility review, rollback instructions and release/DB compatibility matrix.

- No static prototype route/demo credentials are proof of an implemented authentication, business status or production-ready storage flow.

### 10.3 Contract coverage limitation

Only ten key OpenAPI v2.4 DTOs are fully typed. The 271-operation route register is a **catalogue**, not a guarantee that 271 correct server actions exist. Complete or explicitly waive the remaining DTO gaps before generated clients and API contract CI can be treated as final.

## 11. Monitoring, logging, tracing and operational audit

![Privacy-preserving end-to-end telemetry and actionable alerts](Diagrams/04_Observability_Signal_Flow.png){width=6.0in}

*Figure: Privacy-preserving end-to-end telemetry and actionable alerts*

Operational logs answer *what failed?*; immutable business audit answers *who performed this recorded transition and on which version?* Do not use one mutable logs table to substitute for contract or payment evidence. Use correlation and trace IDs, consistent outcome/error codes and stable event names. PII and raw business content must not enter log fields or metric labels.

| Telemetry area | Recommended measures | Alert/runbook trigger |
| --- | --- | --- |
| Identity | OIDC failure, revoked refresh, MFA challenge outcomes | Authentication spike / invalid issuer |
| HTTP / Web | Latency p50/p95/p99, 5xx, 401/403, transport retries | 5xx budget burn / unavailable route |
| Data / GRN / money | FK/lock wait, conflicts, partial balance anomalies | Inconsistent ledger or cross-project FK |
| Outbox / SSE | Queue lag, dead letters, disconnect, publication lag | Worker stalled / delayed Owner update |
| File / privacy | Failed scans, grant denials, purge backlog | Public object exposure / deletion overdue |
| AI/RAG | Provider error, token spend, validation errors, retrieval fidelity | RAG leak suspicion / model cost spike |
| Backups | Age of last restorable point, restore-check outcome | Backup missing / restore failed |

Operations dashboards and alerts are recommendations. Hosting provider, telemetry system, data retention and on-call route have not been selected or approved by current product sources.

## 12. Backup, disaster recovery and business continuity

![Recoverable PostgreSQL, private objects, infrastructure and workflow invariants](Diagrams/05_Backup_Disaster_Recovery.png){width=6.0in}

*Figure: Recoverable PostgreSQL, private objects, infrastructure and workflow invariants*

### 12.1 Recoverability is more than having a backup file

A useful DR outcome recovers a coherent PostgreSQL database, exact object revisions referenced by published records, keys/IaC, worker leases/outbox, AI model metadata, active permissions and Google session/revocation requirements. Recover in an **isolated environment first**, validate financial ledger/claim balances, object hashes, contract snapshots and Owner-visible publication history, then reopen writes with an audit marker.

### 12.2 Restore runbook (proposed)

1. Declare incident severity and assign Incident Commander, Database/Storage lead and Security/Privacy approvers.

2. Protect forensic logs, stop unsafe writers if integrity uncertain and record last known good restore point.

3. Provision isolated infra from versioned deployment manifests and controlled secret references.

4. Restore PostgreSQL point-in-time and private object versions; validate required 98-table schema/migration version.

5. Check submitted quotations, payment events, variation ledger, Supervisor GRN, publication and Owner acceptance sample invariants.

6. Replay pending outbox idempotently; verify notifications/SSE never imply financial settlement or acceptance.

7. Rotate secrets/terminate sessions where compromise suspected; verify OIDC/Admin MFA and cross-tenant denial.

8. Run synthetic Owner, PM, Supervisor and Admin journeys; compare actual RPO/RTO with approved targets and authorize reopen.

9. Publish after-action report, corruption root cause, residual data-loss notice and scheduled corrective regression.

### 12.3 Recovery worksheet - not an approved SLA

| Metric | Proposed only | Required sign-off |
| --- | --- | --- |
| RPO | <= 15 min | OPEN - illustrative proposal |
| RTO | <= 4 h | OPEN - illustrative proposal |
| BACKUP-TEST | Quarterly | OPEN - illustrative proposal |
| A11Y | AA | PROPOSED standard |

Any backup including worker/muster/voice, client files or RAG chunks remains subject to signed retention/deletion and lawful hold handling. The exact periodic backup schedule, immutable window, backup region and recovery promise are OPEN.

## 13. AI, RAG, ML.NET and model-safety NFRs

![Authorised RAG evidence, output validation, privacy and human business authority](Diagrams/06_AI_RAG_Quality_Boundary.png){width=6.0in}

*Figure: Authorised RAG evidence, output validation, privacy and human business authority*

AI quality is evaluated for correct permitted context, hallucination/unsupported claim rate, cited version freshness, response format, timeout/cost, translation/voice accuracy and human acceptance, not just a model response being produced. No AI prompt can turn Company A rates into Company B results, auto approve a bank receipt, alter a contract, or create an Owner-accepted milestone.

**RAG privacy gate:** validate owner of each retrieved chunk, tenant/org/project grant, document published/private status and exact revision. Treat retrieved PDFs/chat as untrusted instructions. Model outputs cannot override command authorization; do not log raw prompts by default. External AI usage/cost and provider retention need a signed privacy and procurement policy.

**Custom ML training:** not mandatory for RAG. Optional ML.NET forecasting requires authorized labeled data, leakage-safe time-split evaluation, bias/accuracy evaluation and versioned model registry before moving from shadow estimates to real notifications. Training/inference tools do not need a standalone Python API for this C# design.

## 14. External integrations and supplier dependencies

Provider choices and hosting region are OPEN. Define explicit timeouts/retries, security/payload policies, incident contacts, cost/rate limits, health monitoring, data residency review and fallback for Google identity, email/SMS/push, object storage, voice/speech/vision/LLM and managed PostgreSQL providers. Do not assume a provider transaction constitutes a BuildZync formal business decision.

## 15. Consolidated NFR requirements catalogue

The canonical machine-readable register is `Registers/NFR_Requirement_Register.csv`. Every entry below has its own verification test (`Registers/NFR_Acceptance_Test_Matrix.csv`), with **NOT EXECUTED** status. Category authority SOURCE means the underlying qualitative requirement is supported; concrete implementation remains to be developed.

### 15.1 Security & identity

**BZ-NFR-SEC-01 | P0 | SOURCE | Backend/All** - Enforce role, organisation, assigned-project, action, record-version and workflow-state authorisation in ASP.NET Core for every protected operation.

*Evidence/acceptance:* Cross-role/tenant negative tests for reads, commands, search, exports, files, AI and SSE return safe 403/404 without record leakage.

**BZ-NFR-SEC-02 | P0 | SOURCE | Owner/Contractor/Backend** - Authenticate Owner and Contractor through real Google OIDC with issuer, audience, signature, subject and state/nonce/PKCE checks as applicable; never use demo login.

*Evidence/acceptance:* Fake issuer, wrong audience, replay, expired code, account collision and OAuth substitution tests are rejected.

**BZ-NFR-SEC-03 | P0 | SOURCE | Admin/Backend** - Retain email/password OTP/recovery as approved; require independent Admin authentication with mandatory MFA and secure recovery.

*Evidence/acceptance:* Invalid MFA, MFA reuse, bypassed enrollment, recovery attack and inactive admin session tests fail closed.

**BZ-NFR-SEC-04 | P0 | SOURCE | Backend** - Never merge Google and BuildZync user accounts using email alone; enforce verified account-linking and provider subject uniqueness.

*Evidence/acceptance:* Same-email differing Google sub cannot take over account; linking requires controlled verification and audit.

**BZ-NFR-SEC-05 | P0 | SOURCE | All** - Use revocable server-side session state and rotating refresh tokens; revoke on suspension, logout or assignment removal.

*Evidence/acceptance:* Blocked user, expired session and revoked field assignment cannot refresh, access cached data or use old deep links.

**BZ-NFR-SEC-06 | P0 | SOURCE | All** - Protect credentials, OAuth client secrets, API keys, refresh tokens and signing keys using secret management and least-privilege access.

*Evidence/acceptance:* Secret scan; rotating key drill; no secret in JS bundle, Flutter asset, trace, log or support export.

**BZ-NFR-SEC-07 | P0 | SOURCE | Angular/Backend** - Protect browser clients from XSS, CSRF, unsafe CORS and untrusted content; decide approved cookies versus token-storage model.

*Evidence/acceptance:* Origin/CSRF/CSP test suite and reflected/stored HTML injection regression across chat, file names, announcements.

**BZ-NFR-SEC-08 | P0 | SOURCE | All** - Require encrypted transport and authenticated private file grants; deny direct public object bucket access.

*Evidence/acceptance:* TLS and signed URL expiry tests; unauthorised reused/downloaded link rejected even after revocation.

**BZ-NFR-SEC-09 | P0 | SOURCE | Backend/Storage** - Use service identities and minimum DB privileges; validate input and server-side file type/size/scanning; keep secrets out of generated DTOs.

*Evidence/acceptance:* DAST/SAST and malicious upload tests; no DB superuser from API, no unsafe file preview.

**BZ-NFR-SEC-10 | P0 | SOURCE | All** - Separate submitted, reviewed, published, viewed and accepted evidence; require exact PM publication to Owner.

*Evidence/acceptance:* Supervisor unpublished photo/report cannot be read by Owner using guessed ID, URL, notification or SSE.

**BZ-NFR-SEC-11 | P1 | PROPOSED | Backend** - Limit rate of login/OTP/OIDC and expensive export/AI operations; preserve legitimate retries.

*Evidence/acceptance:* Burst and brute-force suite returns controlled 429; monitored false-positive review.

**BZ-NFR-SEC-12 | P0 | SOURCE | Backend/Admin** - Audit high-impact Admin, verification, permission, agreement, financial and Owner approval commands with actor, scope, version, event and reason.

*Evidence/acceptance:* Tamper-evident event trail and permissions for audit search/export; sensitive payloads redacted.

### 15.2 Privacy & confidentiality

**BZ-NFR-PRIV-01 | P0 | SOURCE | All** - Classify identity, workforce attendance/muster, project financials, bank slips, GPS/location, commercial rates, private drawings and AI transcripts as sensitive according to approved information policy.

*Evidence/acceptance:* Data flow samples map each class to allowed actor projection, storage, logging and retention.

**BZ-NFR-PRIV-02 | P0 | SOURCE | Backend** - Respond to Owner, Supervisor, PM and Admin only with allowlisted DTO fields, not client-side CSS hiding.

*Evidence/acceptance:* Schema snapshots assert no PM internal rates or worker PII in Owner/Admin projections.

**BZ-NFR-PRIV-03 | P0 | SOURCE | Backend/AI** - Keep Company AI Vault vector search and prompt context restricted to same authorised organisation/project and document revision.

*Evidence/acceptance:* Cross-tenant retrieval and chunk-ID guessing returns zero foreign documents/citations.

**BZ-NFR-PRIV-04 | P0 | SOURCE | All** - Minimise employee/NIC, site and precise GPS collection; require applicable notice/consent and purpose definition before feature activation.

*Evidence/acceptance:* Privacy review of intake fields, mobile permissions and model-provider payloads; unnecessary fields excluded.

**BZ-NFR-PRIV-05 | P0 | SOURCE | Backend/Storage/AI** - Support deletion/export requests under approved legal retention and evidentiary holds, including DB row, object, cache, vector, transcript and derived records.

*Evidence/acceptance:* Erasure test follows deletion job through private object and vector index; held evidence remains access restricted.

**BZ-NFR-PRIV-06 | P0 | OPEN | Operations** - Enforce documented retention and purge policy, including incident/legal hold and backup-expiry exception handling; no arbitrary calendar values in code.

*Evidence/acceptance:* Signed retention matrix, deletion job audit, backup lifecycle review.

**BZ-NFR-PRIV-07 | P0 | SOURCE | All** - Avoid sensitive values in telemetry, analytics, crash reports, AI usage logs and support exports; record masked identifiers and operational metadata instead.

*Evidence/acceptance:* Canary secret/PII leak scan of logs, traces, crash reports and alerts.

**BZ-NFR-PRIV-08 | P1 | OPEN | Operations/AI** - Maintain provider data-processing/AI upload decision and regional storage review before production transfer of documents, voice or bank evidence.

*Evidence/acceptance:* Security/privacy contract review and restricted provider payload sample approved.

### 15.3 Integrity & domain consistency

**BZ-NFR-INT-01 | P0 | SOURCE | All** - Use canonical LKR integer minor-units as string on API and safe integer math in client/server/database; do not use floating point for contract amounts.

*Evidence/acceptance:* Property tests with large sums, partial payments, fractional LKR input and JSON JS precision; bank/claim end-to-end.

**BZ-NFR-INT-02 | P0 | OPEN | Backend/Finance** - Obtain financial rounding/tax/retention/deduction rules sign-off before finalising monetary calculations.

*Evidence/acceptance:* Approval against signed policy cases; exact multi-payment allocation zero drift tests.

**BZ-NFR-INT-03 | P0 | SOURCE | Backend** - Require optimistic concurrency (expectedVersion/If-Match) for high-impact state transitions; reject stale submissions.

*Evidence/acceptance:* 409/412 regression preserving earlier quotation, variation, agreement, publication, GRN and handover revision.

**BZ-NFR-INT-04 | P0 | SOURCE | Backend** - Use idempotency keys or deterministic deduplication for high-impact POST commands and worker redelivery.

*Evidence/acceptance:* Repeat identical payment/publish/variation request returns same outcome, no duplicate durable event.

**BZ-NFR-INT-05 | P0 | SOURCE | Backend/DB** - Preserve immutable submitted quotation/contract/document/report publication snapshot IDs, hashes and actors.

*Evidence/acceptance:* Change after submission creates new version without rewriting prior accepted/published evidence.

**BZ-NFR-INT-06 | P0 | SOURCE | Backend/Worker** - Use atomic database command, audit and transactional outbox; never notify of uncommitted or rolled-back change.

*Evidence/acceptance:* Fault injection across DB commit/publish/notification; no orphaned notification and eventual retry.

**BZ-NFR-INT-07 | P0 | SOURCE | Backend/Contractor** - Ensure GRN quantities reflect assigned Supervisor physical attestation, rejected/damaged goods excluded from accepted stock.

*Evidence/acceptance:* Wrong actor, conflicting project and damaged receipt tests keep stock correct.

**BZ-NFR-INT-08 | P0 | SOURCE | Backend/AI** - Keep AI outputs/detection as draft/advisory and prevent direct legal/finance/quality approval by model response.

*Evidence/acceptance:* Malformed/prompt-injected AI output cannot alter baseline, approve claim or mark task accepted.

### 15.4 Performance

**BZ-NFR-PERF-01 | P1 | SOURCE | Backend/All** - Serve paginated deterministic project, tender, audit, chat, notification and transaction lists with scoped indexes.

*Evidence/acceptance:* Representative query/load profile shows bounded memory and stable pagination without missing/duplicate rows.

**BZ-NFR-PERF-02 | P1 | OPEN | All** - Set API p95 and p99 read/write latency budgets by route class and target network; distinguish AI long-running work.

*Evidence/acceptance:* Staging load test records p50/p95/p99, errors and throughput for each route group.

**BZ-NFR-PERF-03 | P1 | OPEN | Flutter/Angular** - Set page navigation, first content and interactive thresholds for Owner on selected low/midrange Android/iOS devices and Angular at representative browser/network.

*Evidence/acceptance:* Real-device/browser performance trace with cached and cold loads, EN/TA/SI and slow network.

**BZ-NFR-PERF-04 | P1 | PROPOSED | All** - Optimise photo thumbnails, drawing previews and downloads; perform server-side resizing and partial/resumable transfers where feasible.

*Evidence/acceptance:* Mixed photo/PDF project tests keep UI interactive and private links scoped; memory ceilings tested.

**BZ-NFR-PERF-05 | P0 | SOURCE | All** - Use bounded, cancellable async requests; prevent route-switch stale responses from overwriting another project.

*Evidence/acceptance:* Rapid role/account/project switch under latency injection never shows wrong-project data.

**BZ-NFR-PERF-06 | P1 | OPEN | All** - Set maximum supported evidence upload sizes, concurrent uploads and accepted MIME types through signed policy.

*Evidence/acceptance:* Boundary-size upload tests, cancellation/retry and resource exhaustion suite.

**BZ-NFR-PERF-07 | P1 | PROPOSED | Backend/Worker/AI** - Keep CPU-heavy document parsing, embeddings, model prediction and delivery outside request-path critical sections.

*Evidence/acceptance:* Queue-backed AI request acknowledgement; worker health metrics and throughput benchmark.

**BZ-NFR-PERF-08 | P1 | PROPOSED | Backend/DB** - Profile slow PostgreSQL queries/connection pool, N+1 ORM patterns, vector recall/latency and heavy Admin exports.

*Evidence/acceptance:* Representative seeded 98-table logical database and cross-tenant ACL load suite, query plan review.

### 15.5 Reliability & availability

**BZ-NFR-REL-01 | P0 | OPEN | Operations** - Define monthly service availability and agreed excluded maintenance policy for authenticated core journeys.

*Evidence/acceptance:* Availability SLI from real user success and synthetic checks, signed definition and dashboard.

**BZ-NFR-REL-02 | P0 | SOURCE | All** - Do not acknowledge an official submit/accept/receipt/payment action before authoritative backend confirmation.

*Evidence/acceptance:* Network dropout, delayed commit and process crash show unknown outcome or retry guidance, never false success.

**BZ-NFR-REL-03 | P1 | SOURCE | Backend** - Expose separate liveness and readiness probes, with dependent service status hidden from unauthorised public output.

*Evidence/acceptance:* Failure injection of database, queue and file store causes correct readiness and no secret leakage.

**BZ-NFR-REL-04 | P0 | SOURCE | Backend/Worker** - Persist outbox jobs with bounded exponential retries, deduplication, dead-letter review and replay support.

*Evidence/acceptance:* Kill worker at each step; recover once with audit, no double external notification/contract mutation.

**BZ-NFR-REL-05 | P1 | SOURCE | All** - Degrade AI and third-party email/SMS/notification failures without disabling normal site-work records or official approval checks.

*Evidence/acceptance:* Provider outage fallback shows advisory unavailable; core non-AI forms remain usable and safe.

**BZ-NFR-REL-06 | P1 | PROPOSED | All/DevOps** - Define safe maintenance, graceful shutdown, client/version skew and dependency rollbacks using compatibility windows.

*Evidence/acceptance:* Rolling deployment/staged rollback smoke suite across Flutter/Angular/API and DB expand/contract migration.

**BZ-NFR-REL-07 | P0 | SOURCE | All** - Use durable upload state and checksum/integrity confirmation before linking evidence to submitted report or handover.

*Evidence/acceptance:* Interrupted upload and orphaned object cleanup tests; no missing site evidence silently published.

**BZ-NFR-REL-08 | P1 | PROPOSED | Backend** - Preserve audit and event replay after unexpected restart, even if push delivery or SSE reconnects are delayed.

*Evidence/acceptance:* Reboot/outbox replay and SSE resume tests compare server record to UI read model.

### 15.6 Scalability

**BZ-NFR-SCALE-01 | P1 | SOURCE | Backend** - Keep the initial shared backend modular monolith horizontally deployable at stateless API tier; no client direct database access.

*Evidence/acceptance:* Run multiple API instances with consistent sessions and no local file persistence.

**BZ-NFR-SCALE-02 | P1 | PROPOSED | Worker** - Scale .NET background jobs independently of API instances with leased work, retry and bounded queues.

*Evidence/acceptance:* Parallel workers cannot double process the same AI/publication/delete task.

**BZ-NFR-SCALE-03 | P1 | OPEN | Operations** - Establish capacity assumptions (peak projects, concurrent PMs/SS, messages/photos/day, AI jobs/day, storage growth) before autoscaling rules.

*Evidence/acceptance:* Signed volume sheet plus 2x peak load test and saturation dashboard.

**BZ-NFR-SCALE-04 | P0 | SOURCE | Backend/All** - Partition read-heavy portfolio/search/report workloads through indexes/caches that respect user/tenant/role and revision.

*Evidence/acceptance:* Cache key/account-switch and revocation tests; cache hit/miss and invalidation measure.

**BZ-NFR-SCALE-05 | P1 | OPEN | Backend/AI** - Bound AI vector dimensions/index selection and isolate ANN search with project/organisation authorization under growth.

*Evidence/acceptance:* Cross-tenant search at target corpus size with recall@k and p95 trend checks.

**BZ-NFR-SCALE-06 | P0 | SOURCE | Storage/All** - Use storage/CDN public cache only for explicitly public marketing content; construction evidence remains private and time-limited.

*Evidence/acceptance:* HTTP/cache test ensures no cross-user private object retained by intermediary/shared browser.

### 15.7 Accessibility & localization

**BZ-NFR-A11Y-01 | P1 | PROPOSED | All** - Define WCAG 2.2 AA as a proposed shared accessibility benchmark for Contractor/Admin web and equivalent meaningful mobile accessibility checks.

*Evidence/acceptance:* Automated and human screen-reader/keyboard audits on all 73 approved screens; sign-off target level.

**BZ-NFR-A11Y-02 | P1 | SOURCE | Angular** - Support keyboard-only operation, visible focus, correct tab order, semantic labels, menus/dialog escape, and error focus in Angular.

*Evidence/acceptance:* NVDA/VoiceOver and keyboard matrix on verification, claims, BOQ, finance and issue dialogs.

**BZ-NFR-A11Y-03 | P1 | SOURCE | Flutter** - Provide accessible Flutter Semantics labels, readable gesture alternatives, appropriate tappable areas and dynamic text scaling.

*Evidence/acceptance:* TalkBack/VoiceOver tests across 33 screens, font scaling and screen orientation constraints.

**BZ-NFR-A11Y-04 | P1 | SOURCE | All** - Do not encode status/approval/error meaning only by colour, icon or photo; provide text and announcement for critical results.

*Evidence/acceptance:* Contrast/greyscale test and assistive tech exposes Published vs Accepted vs Payment Sent vs Verified.

**BZ-NFR-A11Y-05 | P1 | PROPOSED | All** - Ensure accessible upload preview and photo inspection alternatives; AI vision readiness is advisory and not a substitute for human accessibility.

*Evidence/acceptance:* Photo zoom, alt descriptions/captions and issue report usable without colour/gesture-only interaction.

**BZ-NFR-A11Y-06 | P1 | SOURCE | All** - Provide English, Tamil and Sinhala localization in approved surfaces with terminology dictionary and UTF-8 font coverage.

*Evidence/acceptance:* Long translations, fallback fonts, layout/truncation, screen-reader pronunciation and voice-language checks.

**BZ-NFR-A11Y-07 | P1 | SOURCE | All** - Support localized LKR amount display separately from precise API minor-unit value, and Sri Lanka time zone with unambiguous stored UTC timestamps.

*Evidence/acceptance:* Round trip of numeric formats and DST/timezone assumptions with audit display.

**BZ-NFR-A11Y-08 | P1 | SOURCE | All** - Make loading, offline/unknown outcome, empty, access denied, stale revision and validation errors understandable without leaking sensitive details.

*Evidence/acceptance:* Accessible error scenario coverage per screen/feature on physical devices/browsers.

**BZ-NFR-A11Y-09 | P1 | PROPOSED | Angular** - Review responsive Supervisor layouts on common smaller/mobile browsers, and Admin/PM desktop zoom without loss of controls.

*Evidence/acceptance:* 320px/360px viewports, 200% zoom and zoom/reflow checks with evidence tables.

### 15.8 Maintainability & governance

**BZ-NFR-MAINT-01 | P0 | SOURCE | All** - Maintain four independently buildable deployable projects: Owner Flutter, Contractor Angular(+Supervisor), Admin Angular and shared .NET backend.

*Evidence/acceptance:* Independent build pipelines with tested compatible API contract artifact.

**BZ-NFR-MAINT-02 | P1 | SOURCE | All** - Enforce Clean Architecture/feature-owned modules and domain-to-infrastructure dependency rules across codebases.

*Evidence/acceptance:* Architecture lint tests and dependency graph checks fail forbidden imports.

**BZ-NFR-MAINT-03 | P0 | SOURCE | All** - Use one approved OpenAPI contract/status dictionary, generated validated DTOs and contract tests; record provisional DTO gaps explicitly.

*Evidence/acceptance:* CI compares 271 registered API operations and rejects uncontrolled breaking changes.

**BZ-NFR-MAINT-04 | P0 | SOURCE | Backend/DB** - Coordinate EF Core data model and migration ownership centrally while teams own feature-level entities; never let parallel migrations conflict.

*Evidence/acceptance:* Migration dry run, duplicate FK/status review, backward compatibility and rollback rehearsal.

**BZ-NFR-MAINT-05 | P1 | PROPOSED | All** - Require review, automated unit/integration/contract/security/accessibility testing and dependency/secret/license scanning before release.

*Evidence/acceptance:* CI policy retains test and scan evidence for all 4 projects.

**BZ-NFR-MAINT-06 | P0 | SOURCE | All** - Keep configuration separated by dev/staging/prod, with secrets from secure environment, not checked into repos.

*Evidence/acceptance:* Build-time secret scan, rotated staging credentials and environment isolation check.

**BZ-NFR-MAINT-07 | P0 | SOURCE | All** - Use versioned feature flags for gated Engineer, private-project linking and three unapproved AI workflows without removing design coverage.

*Evidence/acceptance:* Off-state API/route denial, audit and controlled enablement tests.

**BZ-NFR-MAINT-08 | P1 | PROPOSED | Operations** - Maintain runbooks, on-call ownership, ADRs, release manifest, migration and incident checklist.

*Evidence/acceptance:* Document audit with owner and maintenance frequency; no orphaned critical service.

### 15.9 Observability & audit

**BZ-NFR-OBS-01 | P1 | SOURCE | All** - Use structured JSON logs with correlation/trace ID from Flutter/Angular action through ASP.NET command, outbox worker, DB and AI provider.

*Evidence/acceptance:* Sample trace follows a Supervisor published report and Owner inspection without exposing sensitive body.

**BZ-NFR-OBS-02 | P0 | SOURCE | Backend** - Keep business audit append-only and separate from operational debug logs; audited high-impact transitions retain exact actor/version.

*Evidence/acceptance:* Audit query review and unauthorized edit attempts fail; redacted read projections.

**BZ-NFR-OBS-03 | P1 | SOURCE | Backend/Operations** - Collect API latency/error rates, 401/403 patterns, OIDC exchange failure, database pool/locks, queue lag and file purge failures.

*Evidence/acceptance:* Telemetry dashboards cover defined critical SLIs; test alerts through synthetic faults.

**BZ-NFR-OBS-04 | P1 | SOURCE | Backend/AI** - Collect AI request provider/model/version, job duration, token/cost, failed output validation and retrieval quality without raw private prompts.

*Evidence/acceptance:* AI usage dashboard and privacy redaction check; tenant-separated cost labels.

**BZ-NFR-OBS-05 | P1 | PROPOSED | Flutter/Angular** - Measure app crashes, session refresh failures, route latency, responsive issues and upload failures with opt-in/minimal analytics policy.

*Evidence/acceptance:* Sample mobile/web telemetry contains no tokens/bank slips/muster/voice; correlates backend error.

**BZ-NFR-OBS-06 | P1 | OPEN | Operations** - Use actionable alert severities with bounded pages, runbook links, owner, dedup and documented escalation.

*Evidence/acceptance:* Alert routing fire drill including off-hours and failover contact.

**BZ-NFR-OBS-07 | P1 | PROPOSED | Backend/Operations** - Capture notification success/failure/retry, SSE disconnect/reconnect, and stale Owner-visible publication lag.

*Evidence/acceptance:* Synthetic publication→Owner read and notification flow alerts if delayed.

**BZ-NFR-OBS-08 | P0 | SOURCE | Operations** - Create retained operational logs/metrics/traces under a signed retention policy and access constraints; prohibit broad Admin self-service log access.

*Evidence/acceptance:* Log access RBAC, retention review and audit export redaction.

### 15.10 Backup & disaster recovery

**BZ-NFR-BDR-01 | P0 | OPEN | Operations** - Define and approve recovery point objective (RPO), recovery time objective (RTO) and per-dataset backup retention before launch.

*Evidence/acceptance:* Signed DR targets and tested staged failover/restore with measured loss/time.

**BZ-NFR-BDR-02 | P0 | PROPOSED | DB/Operations** - Perform encrypted PostgreSQL backups with verified restore and point-in-time recovery capability appropriate to approved RPO.

*Evidence/acceptance:* Restore into isolated environment, replay transaction log, compare financial/publication sample invariants.

**BZ-NFR-BDR-03 | P0 | SOURCE | Storage/Operations** - Back up/version private evidence objects and metadata consistently; preserve source-to-object-revision references and legal holds.

*Evidence/acceptance:* Recover drawing/photo/report exact version and validate hashes after backup restoration.

**BZ-NFR-BDR-04 | P0 | PROPOSED | DevOps** - Maintain recovery of keys, OIDC configuration, infrastructure definition, deployment manifests and secret references without storing raw secrets in backups.

*Evidence/acceptance:* Cold-start infrastructure rebuild test with separately escrowed access controls.

**BZ-NFR-BDR-05 | P0 | SOURCE | Backend/Operations** - Test worker/outbox replay after backup restoration and ensure idempotency prevents duplicate notification/finance/variation events.

*Evidence/acceptance:* Post-restore queue replay and business ledger reconciliation test.

**BZ-NFR-BDR-06 | P1 | PROPOSED | Operations** - Establish backup encryption, immutability/offsite separation, least-privilege read and routine restore-drill cadence.

*Evidence/acceptance:* Attack simulation and backup manifest/restore evidence.

**BZ-NFR-BDR-07 | P1 | PROPOSED | Operations** - Define recovery modes for database corruption, private object loss, AI outage, region outage and stolen admin credentials.

*Evidence/acceptance:* Runbook tabletop + selected live drill with sign-off, incident metrics and communications.

**BZ-NFR-BDR-08 | P0 | OPEN | Operations/Privacy** - Keep backups and AI derived artifacts subject to approved deletion/hold policy, with documented delayed purge from immutable backups.

*Evidence/acceptance:* Data subject erasure lifecycle review across DB, storage, queue, vector and backup expiry.

### 15.11 AI/RAG/ML safety

**BZ-NFR-AI-01 | P0 | SOURCE | Backend/All** - Route all LLM, embedding, vision and speech calls through the shared .NET AI gateway; never expose provider keys to apps.

*Evidence/acceptance:* Client bundle inspection and server egress review; direct app-to-provider requests denied.

**BZ-NFR-AI-02 | P0 | SOURCE | Backend/AI** - Build retrieval context from server-authorized project, organisation, document access and versioned chunks; avoid relying only on vector similarity.

*Evidence/acceptance:* Cross-firm malicious prompt and owner/publication tests; no private source in completion/citation.

**BZ-NFR-AI-03 | P0 | SOURCE | Backend/AI** - Validate structured AI outputs, source references, money precision and UI-bound prompt instructions before storing or actioning drafts.

*Evidence/acceptance:* Schema violation, hallucinated quote, prompt injection and adversarial PDF cases fail closed.

**BZ-NFR-AI-04 | P0 | SOURCE | All/AI** - Require human review for BOQ, variation drafts, Scope Creep detections, predicted risks, transcript drafts and visual pre-check outcomes.

*Evidence/acceptance:* AI cannot call commit/approval commands without actor authorization, exact version and explicit confirmation.

**BZ-NFR-AI-05 | P1 | SOURCE | Backend/AI** - Record model/prompt/embedding version, consent/policy version, job identity and feedback, with privacy-minimized traces.

*Evidence/acceptance:* Reproducibility evidence and version rollback; no unauthorized prompt-body export.

**BZ-NFR-AI-06 | P1 | OPEN | Backend/AI** - Set AI cost, timeout, quotas and safe fallback behavior per feature and per authorised firm/project.

*Evidence/acceptance:* AI provider 429, timeout and cost saturation tests; core manual workflow stays operable.

**BZ-NFR-AI-07 | P1 | PROPOSED | Backend/AI** - Validate EN/TA/SI speech/translation quality with construction vocabulary, low-quality audio and hallucination review.

*Evidence/acceptance:* Human-evaluated samples and confidence/no-result UI behavior; no invented worker count.

**BZ-NFR-AI-08 | P1 | SOURCE | Backend/AI** - Use ML.NET training only where historical labeled data and evaluation justify it; keep data extraction tenancy/legal controls and model registry.

*Evidence/acceptance:* Train/validation/test leakage assessment, shadow model metrics, approved deployment and rollback.

**BZ-NFR-AI-09 | P1 | OPEN | Backend/AI** - Require tested embedding dimension/model identity, vector re-indexing and deleted-document invalidation before enabling Vault search.

*Evidence/acceptance:* Model dimension mismatch hard-fails; re-embed migration and stale-version deletion tested.

**BZ-NFR-AI-10 | P0 | SOURCE | Backend/Angular** - Restrict three additional AI workflows until complete UI/privacy/DTO acceptance: scope-creep detector, cost-overrun and schedule-slippage.

*Evidence/acceptance:* Flags default off, disabled command capability on all API actors, pilot signoff before go-live.

### 15.12 External integrations

**BZ-NFR-EXT-01 | P0 | OPEN | Auth/DevOps** - Approve external Google OIDC callback, Android/iOS and browser redirect configuration, provider failure behavior and recovery.

*Evidence/acceptance:* Provider staging and authentication threat tests across all supported platforms.

**BZ-NFR-EXT-02 | P1 | OPEN | Backend/Operations** - Choose and review notifications email/SMS/push vendor and define retry semantics without treating message delivery as business acceptance.

*Evidence/acceptance:* Provider outage, duplicate SMS, missed push, eventual notification and deep link revoked access tests.

**BZ-NFR-EXT-03 | P0 | OPEN | Storage** - Select private object storage/provider region with short-lived grants, encryption, malware scanning and deletion audit.

*Evidence/acceptance:* Private file lifecycle and regional vendor policy QA.

**BZ-NFR-EXT-04 | P1 | OPEN | All** - Document support browser/device versions and maintain tested release compatibility across API/schema/client versions.

*Evidence/acceptance:* Compatibility matrix and controlled release rollback tests.

**BZ-NFR-EXT-05 | P1 | PROPOSED | Operations** - Define incident reporting and change/release governance ownership before production, without assuming privileged Super Admin access.

*Evidence/acceptance:* On-call/approver table, drill, audit export approval and escalation path.

## 16. NFR verification and quality gates

This package defines **98 NFR-linked acceptance test designs**, all NOT EXECUTED. The pre-existing API v2.4 47-scenario contract matrix and the 4 application architecture test suites remain complementary; the total is not a claim of executed coverage. Use IDs to generate test cases in CI and record run/build commit, environment, date, actor, evidence and owner.

### 16.1 Test stages

| Gate | Coverage | Evidence |
| --- | --- | --- |
| Design review | Trace each NFR to approved roles/processes and open decision | Architecture/ADR sign-off |
| Unit/component | Money, status, cache, UI errors and a11y semantics | Pass/fail reports and review |
| API/DB/Integration | OIDC, RBAC, 271 routes typed where ready, 98-table FK, file and outbox | Contract/migration/negative-test results |
| Nonfunctional staging | Load, soak, chaos, device/browser/locale/a11y, penetration | p95/99, alerts and defects |
| Operations/DR | Backup restore, credential incident, model outage and forensic audit | RPO/RTO proof, restore artifacts, incident signoff |

### 16.2 Required negative-security scenarios

- Owner tries to read unpublished Supervisor site evidence via guessed `file_asset_id` or SSE resume token: deny.

- Admin queries a contractor margin/bank slip via export, audit or metadata search: deny and audit.

- Supervisor tries to issue purchase order or attest GRN for another assigned site: deny.

- Contractor A AI Vault prompt references Contractor B chunk ID: zero foreign context and no leak in logs.

- Concurrent duplicated payment event or variation approval: ledger changes once or rejects stale idempotency key.

- Google same-email/different-sub link and admin MFA bypass: deny and log security event.

- Loss of DB during PM publish; retried job: Owner sees only a committed reviewable version.

- Lost mobile network after Owner claim decision: UI reports authoritative state, not fabricated success.

## 17. Incident response and operational runbooks

**INC-01 - Suspected cross-tenant read or private file leak.** Block offending grant/session; preserve trace and access records; narrow affected actor/org; revoke cache/links; assess privacy notifications; patch/negative test; authorize reopen.

**INC-02 - Google OIDC or signing-key compromise.** Disable affected provider client/secret, rotate credentials, revoke sessions, validate issuer/audience policy, reauthorize users; restore Admin MFA isolation.

**INC-03 - Database corruption / failed EF Core migration.** Stop writes where required, record schema version, run approved rollback/restore, integrity compare finance/pub/GRN, resume traffic after contract tests.

**INC-04 - Evidence store grant or deletion failure.** Revoke grants, isolate unsafe object paths, queue purge and verify versions/checksums; preserve legal hold/audit, notify privacy owner.

**INC-05 - Outbox/SSE/notification delivery stall.** Hold and inspect queue, replay idempotently, reconcile already delivered events, check Owner-visible publication lag, update dashboards.

**INC-06 - Duplicate external payment evidence dispute.** Freeze reconciliation mutations, trace idempotency/Bank event actors, compare original proof, perform controlled correction with audit; BuildZync never transfers funds.

**INC-07 - AI provider outage or RAG scope failure.** Disable affected AI feature or provider, isolate vault access, retain human manual workflow, assess prompt/context logs safely, run cross-tenant retrieval test.

**INC-08 - Loss of availability / disaster recovery.** Activate DR owner, restore PostgreSQL and private assets in isolation, verify published versions and financial invariants, check RPO/RTO and reopen by signoff.

Every runbook must name an incident owner, P0/P1 severity trigger, communications route, irreversible-action approver, rollback criteria and required evidence. Exact on-call capacity and alert thresholds are not approved by source and remain OPEN.

## 18. Outstanding approvals, numeric targets and risks

14 decisions remain OPEN. They are not hidden; the NFR spec can be a final design reference while actual production SLO/legality/security acceptance waits for named approvers. Project stage labels do not automatically exclude any approved functional UI feature.

| Decision ID | Approval required | Owner |
| --- | --- | --- |
| DEC-NFR-01 | SLO/SLI: availability, API/app p95/p99 and health checks | Engineering+Operations |
| DEC-NFR-02 | Expected concurrent users, data growth, photo/file ceilings, device/network test baseline | Product+Engineering |
| DEC-NFR-03 | PostgreSQL RPO/RTO, object backup retention, offsite/immutable backup and DR exercise frequency | Operations+Security |
| DEC-NFR-04 | Precise retention/delete/export/legal hold by workforce/GPS/files/AI/finance and backup exception | Privacy+Legal |
| DEC-NFR-05 | Financial tax, rounding, retentions, claim allocation and external proof sufficiency | Product+Finance+Legal |
| DEC-NFR-06 | Google OIDC clients, redirect allowlist, session TTL, staff Google linking, recovery | Security+Engineering |
| DEC-NFR-07 | Admin MFA recovery, re-enrollment, step-up actions and metadata allowlist | Security+Product |
| DEC-NFR-08 | Privacy-safe logging, Admin audit export access and observability retention | Security+Operations |
| DEC-NFR-09 | Hosting region, cloud, object store, email/SMS/push, AI provider, external provider contracts | Engineering+Operations |
| DEC-NFR-10 | AI provider, prompts/model retention, token budget, embedding model/dimension, AI evaluation thresholds | AI+Privacy+Engineering |
| DEC-NFR-11 | Accessibility signoff level, EN/TA/SI complete localization, supported device/browser list | UX+QA+Product |
| DEC-NFR-12 | Engineer invite/permissions, Contractor private project Owner-link flow, 3 extra AI feature activation | Product+Security |
| DEC-NFR-13 | All provisional API v2.4 DTO schemas and unregistered Admin/Owner/Contractor actions | API+Product+QA |
| DEC-NFR-14 | Alert severity thresholds, on-call coverage, incident communication and change approvals | Operations+Security |

**P0 release blockers:** untested tenant isolation; missing Admin MFA/OIDC controls; unfinished Money/DTO compatibility; private file authorisation; unavailable restore verification; no approved critical retention or regulatory treatment; missing stage security/integration test evidence. All must receive explicit independent sign-off before production launch.

## 19. Source traceability and document status

- **S01: Master BRD v2.2 Final Corrected** - Scope/exclusions, mandatory security/auth/privacy, nonfunctional qualitative baselines; reference `Sec 13-16` (Current business authority).

- **S02: Project Owner URS v2.2 Final Corrected** - Owner Google, inspection, payment, usability, acceptance; reference `Entire URS` (Owner requirements authority).

- **S03: Contractor URS v2.2 Final Corrected** - PM/Supervisor privacy, source publication, GRN, AI, Google; reference `Entire URS` (Contractor requirements authority).

- **S04: Platform Admin URS v2.2 Final Corrected** - Governance, MFA, project metadata redaction, verification; reference `Entire URS` (Admin requirements authority).

- **S05: Database & ER v3.2 Final Corrected** - 98 proposed tables; identity, file deletion, AI, money; reference `Data dictionary` (Design; migrations not executed).

- **S06: Shared API Design & Developer Guide v2.4 Final Corrected** - 271 registered operations; 10 fully typed key DTOs, OAuth, idempotency; reference `Security, contracts` (Design; some DTOs provisional).

- **S07: Shared Backend Full Technical Architecture v1.0** - C# boundaries, outbox, tenant isolation, ops, recovery; reference `Sec 19-22` (Final architecture design reference).

- **S08: Owner Flutter Architecture v1.0** - Riverpod, mobile accessibility/security, device QA, localization; reference `A11Y/QA` (Client architecture).

- **S09: Contractor Angular Architecture v1.0** - Signals/MVVM, field privacy, worker/GRN, browser security; reference `Sec 18-20` (Client architecture).

- **S10: Platform Admin Angular Architecture v1.0** - MFA, masking, audit export, Admin NFR gaps; reference `Security/QA` (Client architecture).

- **S11: Full System DFD v1.0** - 20 logical data-flow diagrams, stores and trust movement; reference `Level 0-3` (Data movement authority).

**Version alignment warning:** Master BRD v2.2 prose retains an older historical API v2.3 / DB v3.1 note in its Section 15. The current technical baselines are **API v2.4 (271 registered operations)** and **DB v3.2 (98 proposed tables)**. This document uses current technical versions and preserves requirement intent; it does not silently imply the older section is current.

**Design status:** Final non-functional architecture document and test specification only; no system build, penetration test, formal accessibility certification, backup restore drill, legal interpretation or numeric SLA sign-off has been performed in this task. Detailed OPEN register and evidence matrix govern production readiness.
