# BUILDZYNC — FULL SYSTEM TEST STRATEGY & TEST CASE DESIGN
**Version:** 1.0 — Final Design Reference | **Date:** 17 November 2026  \
**Document class:** QA Architecture / Test Strategy / Test Design | **Execution status:** NOT EXECUTED

> **Design-status notice.** This package is a full *test design and execution-planning reference*, not evidence that a working backend, mobile application, cloud deployment, provider integration or test suite has passed. All test cases start **NOT EXECUTED**. Numeric reliability/performance criteria are *proposed* until formal approval. API v2.4 contains 271 registered operations but only 10 key operations have fully typed request/response schemas: unresolved DTOs block certified contract-pass claims.

## Executive decision
BuildZync is a construction collaboration platform with **three frontend surfaces** (Owner Flutter; Contractor Angular including restricted Site Supervisor; separate Admin Angular) and **one C# ASP.NET Core shared backend** with PostgreSQL v3.2, private object storage and backend-controlled AI/RAG. This specification defines how each application, API, database, cross-role workflow and non-functional requirement must be verified before release.

The supplied baseline contains **355 distinct source test-register rows** (preserving original IDs, with some overlap), **233 detailed candidate test cases** (including 20 newly proposed cross-app E2E designs), **141 UI-use-case trace rows**, **271 API method/path coverage rows**, **98 NFR acceptance rows**, and **58 currently documented frontend API/policy gap entries**. These populations overlap and **must not be added together as independent passed tests**.

![Cross-system test context](Diagrams/01_test_architecture.png){width=14cm}

## 1. Scope, authoritative sources and terminology
**Primary product sources:** Master BRD v2.2, Owner URS v2.2, Contractor URS v2.2, Admin URS v2.2; v2.1 corrected final UI/UX handovers; original Site Supervisor URS v2.1 and approved master lifecycle. **Technical sources:** Backend Architecture v1.0; Owner/Contractor/Admin Architecture v1.0; Shared API Design v2.4; Database & ER v3.2; Full System DFD v1.0; Non-Functional Architecture v1.0; Technology Stack v1.0.
**Scope precedence:** Current approved v2.2 BRD/URS and corrected UI scope override superseded legacy prototypes for requirements. Technical architecture and endpoint registers indicate proposed implementation design, not deployed services. Historical identifiers are retained for audit; missing API actions are not invented as implemented routes.

| Surface / authority | Product baseline | QA boundary |
|---|---|---|
| Owner Flutter | 33 screens, 48 use cases | Guest discovery, mandatory real Google authentication, tender/quote, agreement, published project evidence, inspections, finance, AI, handover |
| Contractor + Supervisor Angular | 31 screens, 58 use cases | Company Google auth, PM commercial authority, restricted Supervisor report/attendance/GRN, Vault/RAG, publication gate |
| Admin Angular | 9 screens, 35 use cases | Real credentials + MFA, verification/restriction, platform-level metadata governance, privacy-safe audit/export |
| Shared backend / integrations | C# / ASP.NET Core; 271 API operations | State machines, RBAC/ABAC, transactions, idempotency, DTOs, file storage, Google/AI providers, SSE/outbox |
| Database / NFR | 98 proposed tables; 98 NFRs | FK/project membership, money, versioning, tenant isolation, performance, DR, logging, accessibility |

## 2. Test strategy, objectives and risk-based priority
The goal is to verify **correct business outcomes and boundaries**, not simply that buttons produce HTTP 200. The backend is authoritative for role, organisation, project, action, record version, publication, payment and approval transitions. Each consequential transition must have a positive test, wrong-role/wrong-tenant test, stale-state test and replay/duplicate/failure test.

| Severity | Definition and mandatory handling |
|---|---|
| P0 critical | Identity bypass, cross-tenant leak, illegal financial/contract transition, fake payment settlement, Owner seeing unpublished records, PM impersonating Supervisor receipt, data loss. **Release blocker** unless formally accepted under documented policy (normally not waivable). |
| P1 high | Core journey broken, data corruption risk, role-specific incomplete workflow, missing typed DTO or confirmation logic. Block release for the affected enabled capability. |
| P2 medium | Non-critical validation, recoverable usability, localized formatting or operational limitation; triage against approved release policy. |
| P3 low | Cosmetic/readability issues not violating approved accessibility or privacy criteria. |

**Test levels:** static verification → unit/domain → integration (real DB/provider stub) → API contract/security → cross-role E2E → accessibility/localization → load/resilience/backup → staging acceptance → production non-destructive smoke.

## 3. Test types and execution methods
| Type | Recommended scope | Verification tool / method (PROPOSED) |
|---|---|---|
| Unit / state machine | C# pricing precision, tender counts, transitions, AI validation; Dart money/Notifiers; Angular Signal ViewModels | xUnit or NUnit; Flutter test; Vitest |
| Integration / persistence | PostgreSQL 98-table migrations, FK/project ownership, transaction/outbox rollback, EF Core queries | Testcontainers PostgreSQL, .NET integration tests |
| API contract | 271 method/path operations: auth, input schema, output projection, validation, HTTP status, expectedVersion | OpenAPI validator, ASP.NET Core WebApplicationFactory; schema/DTO gate |
| Web E2E | 31 Contractor screens (PM+Supervisor), 9 Admin screens, browser permissions/deep links | Playwright + role-based fixtures |
| Mobile E2E | 33 Owner screens, Android/iOS auth and storage, camera/push/locale | Flutter integration_test, emulator + devices |
| Cross-app E2E | Owner→PM→Supervisor→Owner, Admin verification, finance, handover | Orchestrated seeded staging with all applications |
| Security / privacy | Google OIDC, Admin MFA, tenant/project ABAC, object grants, XSS/CSRF, staff revocation | Automated negative matrix + security review; external pen test later |
| AI / RAG / ML | Structured-output contracts, prompt-injection, citations, wrong-tenant retrieval, human approval | Provider stubs, consent-safe eval corpus, manual/domain verification |
| Performance / resilience | Latency/concurrency, upload throughput, worker outbox, AI rate limiting, failover | k6 or NBomber, telemetry and controlled chaos testing |
| Accessibility / i18n | WCAG-oriented UI, Flutter TalkBack/VoiceOver, keyboard focus, EN/TA/SI | axe/Playwright, Flutter Semantics and manual AT |
| Operational recovery | PostgreSQL PITR, private object recovery, redaction/retention, incident audit | Restore rehearsal with evidence and approved RPO/RTO |

## 4. BuildZync business workflow acceptance matrix
| Workflow | Minimum pass criteria |
|---|---|
| Identity | Guest can view only public contractors; Owner/PM Google OIDC requires real provider validation; Admin MFA mandatory; Supervisor invitation-only; no worker login. |
| Tendering | Owner Direct RFQ = exactly 1 recipient; Competitive Tender = 2–3 recipients; competitor quotes never exposed. |
| Agreement | Invitation acceptance != award; selected quotation != Active project; both parties confirm exact agreement revision. |
| Execution | Supervisor drafts/reports and task photos are internal until PM review and publish; Owner sees publication snapshot only. |
| Quality | Task acceptance separate from reported physical progress and milestone sign-off; no standalone Snag module; rectification audit preserved. |
| Procurement | Material request != purchase; purchase order != physical receipt; only assigned Supervisor attests accepted/short/damaged GRN. |
| Finance | Claim Draft != Submitted; Owner payment sent != PM bank receipt verification; partial sums and duplicate keys accurate. |
| Variations | AI/Chat/finish selection not formal approval; exact-version Owner decision required, baseline adjustment once only. |
| Documents | Upload != Owner publication; version-specific private grants; superseded or revoked access denied. |
| Handover | PM publishes versioned handover; Owner accepts or returns with reason; no automatic acknowledgment. |
| Admin | Admin controls verification and restrictions; sees project metadata only; no private finance, chat, Vault or GRN authority. |
| AI | 14 defined AI capabilities covered, but AI output cannot independently submit report, approve work, payment or contract. |

![Site publication QA boundary](Diagrams/02_review_publication_e2e.png){width=15cm}

## 5. Functional test design per application
### 5.1 Owner Flutter
Trace every `OWN-SCR-001..033` and `OWN-UC-001..048`: real Google sign-in/OTP/recovery, guest directory, project drafts, tender package/revisions, quotation immutable comparison, agreement activation, planned/reported/Owner-accepted progress distinction, task-linked issue and correction, published drawings, Owner finance approvals/external proof, AI suggestions, notifications, handover. Mobile-specific cases cover cold-start auth race, token refresh single-flight, secure storage, image permissions, low-memory resume, zoom, EN/TA/SI strings and assistive technology. **Source:** Owner URS v2.2, Owner Flutter Architecture v1.0 register.
### 5.2 Contractor + Supervisor Angular
Trace every `CON-SCR-001..031` and `CON-UC-001..058`: Contractor sign-up with genuine Google OIDC and verification, tender response/BOQ versioning, Project PM shell, WBS/tasks, separate Supervisor routes, assignment revocation, daily reports, voice draft, muster and private wage redaction, procurement, physical GRN, claims, bank reconciliation, Owner change decisions, private Company AI Vault, RAG, publication, handover. Legacy Engineer paths are feature-gated pending approved auth; no Supplier portal or worker login. **Source:** Contractor URS v2.2 and Angular Architecture v1.0.
### 5.3 Platform Admin Angular
Trace `ADM-SCR-001..009` and 35 `ADM-UC` IDs: non-public sign-in and genuine MFA, dashboard filters, user search/restrictions/reinstatement, verifier checklist/appeal, company evidence access, project metadata projection, scoped announcements/retry, audit/export and settings. Include CSV formula-injection, injection-safe policy templates, export audit, concurrency and cross-role denials. No Admin Google social sign-in. **Source:** Admin URS v2.2 and Angular Architecture v1.0.

## 6. API v2.4 — contract and negative testing
The route register has **271 unique method/path pairs**. Every row in `02_API_271_Operation_Contract_Coverage.csv` is a planned test obligation, not proof of a valid deployed endpoint. Test on the real ASP.NET Core staging host with: exact HTTP method/path, actor scope, request validation, response JSON Schema, errors, authentication, organisation/project scope, denied read projection, expectedVersion/If-Match, idempotency, pagination, audit and retry.
**Critical limitation:** only 10 key operations have fully typed OpenAPI DTOs in API v2.4. Completing all enabled-operation request/response schemas, versioned enums, constraints and error contracts is a **pre-implementation / pre-contract-verification gate**. Placeholder/generic body schemas do not count as “contract tests passed.”
**Error families to verify:** 400 malformed payload, 401 no/invalid auth, safe 403/404 protected resource, 409/412 stale revision/duplicate conflict, 422 domain validation, 429 rate limit, 5xx safe failure with correlation ID. Use precise per-route approved codes after DTO completion.

## 7. Database v3.2 — schema, money and concurrency tests
The physical document has **98 proposed tables**, including Google identity mapping, RAG and optional ML.NET records. DB tests must check schema migration order, PK/FK, check/unique constraints, referential project+organisation tenancy, composite FK mismatches, immutable revisions, audit actor integrity, outbox atomicity, rollback safety and deletion/retention holds.
**Money contract:** Test LKR minor-units encoded as a **string in JSON** and backed by integer-safe server storage; exact values, negative credits, very large values, rounding-policy boundaries, `NULL` unpriced vs zero-priced lines, partial payments, claim reconciliation and duplicate bank submissions. **Tax and rounding rules remain OPEN; do not manufacture a passing assertion before approval.**
Test the 39 documented legacy whole-LKR monetary column occurrences for safe migration and rollback behavior; verify physical table-column inventory rather than blindly executing old SQL. One centrally coordinated EF Core migration history is the recommended authority.

## 8. Identity, access, files and privacy threat tests
Use separate Owner, PM, assigned Supervisor, unassigned Supervisor, Admin, revoked account and external-company fixtures. Verify API-level isolation for: successful Google OIDC, issuer/audience/subject/state/nonce/PKCE checks, account collision, cancelled login, Contractor verification, Admin TOTP MFA, Supervisor invite and project assignment, suspended sessions, private file URLs and cross-tenant/Owner-unpublished access.
Security must be validated at **API response and storage object boundaries**. Hiding an Angular button is insufficient. Audit records must not include access/refresh tokens, credentials, sensitive bank images, full prompts or private data beyond approved retention policy.

## 9. AI/RAG and conditional ML quality strategy
**All 14 defined AI capabilities require test coverage**, including 11 UI-designed and 3 additional features with incomplete/feature-gated UI/policy decisions. The AI model/provider is not yet selected. Stub-based contract tests can run immediately, while factual accuracy, speech EN/TA/SI and vision evaluation require an approved provider, consent-safe corpus and thresholds.

AI scorecard dimensions: correctness of structured output, grounding to retrieved authorized source version, citation completeness, omission/hallucination rate, tenant leakage rate (**0 permitted**), malicious document instruction resistance, prompt/model version traceability, malformed JSON handling, provider 429/timeout fallback, latency and cost logging. **No custom ML.NET model performance can be labelled passing without validated training data, holdout split, reference metrics and approval.**

![AI/RAG test strategy](Diagrams/04_ai_validation.png){width=14cm}

## 10. NFR test design — security to disaster recovery
`04_NFR_98_Quality_Acceptance_Tests.csv` preserves the **98 NFR-linked acceptance designs**. Tests include role isolation, TLS/token handling, file lifetime, audit traceability, performance and scalability, reliability/outbox, backup/restore, screen-reader / keyboard navigation, EN/TA/SI localization, privacy deletion and AI model governance.
**Numeric service objectives are not approved SLAs:** `05_SLO_15_Approval_Worksheet.csv` lists 15 provisional targets (for example 99.9% core API availability and <=800 ms read p95 in the source). These values remain **OPEN — illustrative proposals**. Implement instrumentation now; assert numeric pass/fail only against a formally signed target, workload, measurement window and exclusions.

## 11. Synthetic fixtures, environments and third-party integration
### 11.1 Test identities and project fixture matrix
| Fixture ID | Description | Critical assertion |
|---|---|---|
| OWN-A | Project Owner A linked to Google account | Can see only owned/published records |
| OWN-B | Unrelated Owner B | Cannot read or modify A project |
| PM-A | Main Contractor / PM at Firm A | Own awarded project and private rates |
| PM-B | Competitor Firm B | No competitor quotation/Vault visibility |
| SS-A | Assigned Supervisor of Firm A | Can report and attest GRN; cannot see PM finance |
| SS-X | Unassigned or revoked Supervisor | Cannot mutate or browse unrelated project |
| ADM-A | MFA-authenticated platform Admin | Governance metadata only; no project finance |
| WRK-A | Workforce record without platform account | Attendance data only, cannot log in |
| DOC-A/B | Private uploaded documents and embeddings | Cross-company retrieval denied |
| BANK-A | Synthetic external bank proof reference | No in-app transfer executed |

Data policy: pseudonymous fixture emails and telephone numbers, synthetic Sri Lankan BRN/CIDA-style placeholders, synthetic site photos and fake bank slips; never copy production PII or bank slips into CI. Use unique seeded project IDs, deterministic clocks and provider stubs, factory reset on cleanup, and masked outputs in logs/reports.
### 11.2 Execution environments
| Environment | Purpose | Restrictions |
|---|---|---|
| Local developer | Fast unit tests, Angular/Flutter UI tests, provider stubs | No privileged secrets or real payments |
| CI ephemeral | Lint/format, unit, API contract, PostgreSQL migrations and integration | Use ephemeral Testcontainers and synthetic data |
| Integration | Real PostgreSQL/object storage emulator, email stub, AI provider stub | Tests allowed to mutate only isolated database |
| Staging | End-to-end Owner/PM/Supervisor/Admin and real provider sandbox | Provider credentials scoped; no production PII |
| Production | Non-destructive smoke/telemetry and release observation | Never run destructive penetration/load/financial tests on live customers |

![Environment progression](Diagrams/05_test_environments.png){width=15cm}

## 12. Automation architecture and CI/CD quality gates
**Recommended automated layers:** Flutter `flutter test` and `integration_test`; Angular Vitest + Playwright; .NET xUnit/NUnit + integration tests + Testcontainers PostgreSQL; OpenAPI schema validation; AI/RAG prompt/output and tenant-privacy eval harness; NFR load harness and observability assertions; accessibility checks plus manual AT/device validation.

**Proposed pipeline:** dependency/SAST/secret check → compile/lint → domain unit tests → DB migration/contract static check → backend integration → role/tenant negative tests → staging deployment → cross-app E2E → AI/provider sandbox + targeted accessibility/NFR → human sign-off. CI/CD provider still OPEN; this pipeline is vendor-neutral.

![Proposed CI/CD gates](Diagrams/03_ci_release_gates.png){width=14cm}

**Release gates (proposed):** all enabled P0 scenarios tested and passing; no open P0 defects; every enabled API operation has a completed typed DTO and passing positive/negative contract coverage; project permission regression passes; backup restore rehearsal completed against approved RPO/RTO; agreed NFR targets met; Owner/PM/Admin product acceptance evidence signed. Scope-gated features may remain disabled with explicit approval, not silently removed from product requirements.

## 13. Test case ID, evidence and status conventions
- **Source IDs** retained exactly: `QA-OWN-*`, `CON-AT-*`, `SEC-CON-*`, `ADM-AT-*`, `ADM-ARCH-SEC-*`, `ID/TEN/...`, `OIDC/MNY/...`, `BZ-NFRT-*` (355 register rows).
- **Curated detailed IDs**: `BZ-TC-001..233`. These are proposed test designs mapped to existing IDs or new cross-app E2E. A reused source case is **not a second independent functional requirement**.
- **Statuses**: NOT EXECUTED → READY → RUNNING → PASS / FAIL / BLOCKED / NOT APPLICABLE. PASS must include actual build/environment, date, evidence and tester. BLOCKED must reference approved gap/decision.
- **Evidence**: test ID, build SHA, environment, fixture, request/response redacted, correlation ID, authoritative DB/audit check, screenshots, trace/log links, defects and retest outcome.

## 14. Defect management, reporting and acceptance
Defects must describe precise reproduction conditions and affected role/project. Use P0/P1/P2/P3 severity and separate business priority; track NEW → TRIAGED → ASSIGNED → FIXED → RETEST → VERIFIED/CLOSED, with REOPENED where regression persists. No client UI screenshot alone demonstrates successful backend change. Auth, payment, tenancy or data leakage issues must be treated as security review blockers.

Daily and release QA reporting: execution completion = executed planned cases / eligible planned cases; pass rate = passed / executed; requirements coverage = use cases linked to ≥1 approved test / eligible use cases; API contract coverage = fully typed, executed and passing operations / enabled operations; defect leakage = post-release critical defects / release period. Do **not** calculate coverage by adding source, curated and API row counts because they represent different dimensions.

## 15. Source test inventory and detailed casebook
The ZIP includes `01_Unified_Source_Test_Register_355.csv` with the original 355 case IDs and their source expected outcomes, `07_Detailed_Executable_Style_Test_Cases.csv` with **233 structured case designs**, and a separate **Detailed Casebook (MD / PDF)**. The Casebook documents preconditions, test data, ordered steps, source expected outcome, invariant cross-check and automation route. Generic implementation steps remain draft until exact DTOs and provider choices are signed off.

## 16. Known contract/design gaps and blocked tests
The four app documents currently identify **58 separate gap-register entries**: Owner 24; Contractor 21; Admin 13 (some may overlap). See `06_Known_58_Architecture_API_Policy_Gaps.csv`. Some gap items overlap and should be deduplicated during implementation planning.

Examples of blockers: complete API v2.4 DTOs for enabled operations; Google OIDC account linking and session storage policy; Admin export/checklist/appeal APIs; Site Engineer role authorization; private-project Owner linking; money tax/rounding; selected provider sandboxes/embedding dimensions; performance/SLO approval; legal evidence retention; 3 feature-gated AI UI/review contracts. **Do not invent endpoint paths or assert passing tests for unresolved contracts.**

## 17. Acceptance gates and sign-off responsibilities
| Owner | Formal responsibility |
|---|---|
| Product owner | Approve business scope, financial/legal transitions, release-gated features and URS acceptance |
| Backend lead | Sign API DTOs, authorization policies, EF Core migrations, retries/audit/outbox |
| Owner Flutter lead | Mobile auth/device, 33 screens, app security and 48 linked UCs |
| Contractor Angular lead | 31 screens/58 UCs, PM/SS isolation, field evidence and procurement |
| Admin Angular lead | 9 screens/35 UCs, MFA/governance projections, export/audit |
| AI/ML owner | Provider evaluations, RAG grounding, model version and human-review gate |
| DevOps/security | Provider credentials, CI/CD, vulnerability findings, backup/restore and monitoring |
| QA lead | Traceability, evidence, regression results, defect closure and release sign-off recommendation |

**Definition of Ready (for a test):** approved requirement and expected state, actor/tenant and fixture, ready environment, fully typed API when applicable, available test data and provider sandbox. **Definition of Done (for a tested capability):** positive+negative evidence, correct audit, no P0 regression, defect retest, trace updated and acceptance signed.

## 18. File manifest / how to use this package
1. Review this test strategy and obtain sign-off on OPEN targets/decisions. 2. Link all 141 UI UCs to test cases via traceability CSV. 3. Fill missing API v2.4 DTO definitions; do not mark blocked contracts PASS. 4. Automate domain/authorization checks first, then cross-role E2E. 5. Use `Templates/` to record actual execution, defects, approvals. 6. Re-baseline source tests after a change request rather than silently editing historical IDs.

### Document provenance and limits
This document consolidates source test designs from previously supplied BuildZync reference packs. It proposes additional test methods and orchestration where the source is not executable. No actual mobile binaries, Angular/browser deployment, backend integration, ML model or cloud environment was tested as part of document creation. Results must be recorded only after real execution in a versioned environment.
