# BUILDZYNC

## Full System Technology Stack & Integration Standards

**Technology Stack v1.0 — Final Design Reference**  
**Document ID:** `BZ-TECH-STACK-2026-V1.0`  
**Prepared:** 17 November 2026  
**Classification:** Internal — Product / Architecture / Development / DevOps / QA  
**Status:** **Final technology-direction document; vendor selection and exact dependency lock pending.**

> **Scope statement.** BuildZync is **three user-facing applications + one shared backend development project**: Project Owner Flutter, Contractor + restricted Supervisor Angular, Platform Admin Angular, and ASP.NET Core C# backend. The stack below reconciles the current BuildZync product/architecture documents. **Selected/required** describes a product or architecture direction, not evidence that the software has already been built. **OPEN** means no provider has been selected; such decisions do not prevent this document from being used for planning.

---

## 1. Executive decision summary

**Adopt a vendor-neutral, contract-first C#/.NET backend for all four software projects.** Keep the Owner app in Flutter/Dart, Contractor and Admin in **two different Angular projects**, and the Site Supervisor inside the Contractor Angular application. A single authoritative ASP.NET Core API owns identity, permissions, transactions, reports, payment *records*, AI orchestration, RAG and audit. Persist business records in PostgreSQL and private evidence files in restricted object storage.

| Decision area | Baseline | Decision status |
| --- | --- | --- |
| Project Owner mobile | Flutter + Dart + feature-first Clean Architecture; Riverpod target; GoRouter, Dio | **SELECTED / RIVERPOD VERSION TO VERIFY** |
| Contractor + Supervisor web | Angular 22.x, TypeScript 6.x, standalone components, Signals + RxJS, MVVM | **SELECTED TARGET** |
| Platform Admin web | Separate Angular 22.x application; Signals + RxJS, MVVM | **SELECTED TARGET** |
| Main backend | C# + ASP.NET Core, modular monolith, Clean Architecture principles | **SELECTED** |
| .NET runtime | .NET 10 LTS recommended candidate; pin supported servicing release after compatibility check | **RECOMMENDED — VERSION SIGN-OFF** |
| Database / ORM | PostgreSQL 16+; EF Core + Npgsql; single controlled migration stream | **SELECTED** |
| RAG and embeddings | C# services + PostgreSQL pgvector; model/provider and embedding dimension OPEN | **SELECTED DESIGN / PROVIDER OPEN** |
| ML training | Optional ML.NET for validated custom tabular models | **CONDITIONAL** |
| Authentication | Real Google OIDC for Owner + Contractor, email/password/OTP; Admin credentials + mandatory MFA | **REQUIRED** |
| Five third-party vendor areas | Cloud hosting, AI model(s), Email/SMS, Push notifications, CI/CD platform | **OPEN — NOT SELECTED** |

**Technology baseline is not the same as provider procurement.** This document freezes the logical responsibilities and cross-platform contracts; specific clouds, messaging providers, model vendors and deployment pipelines will be chosen against agreed selection criteria.

### 1.1 Non-negotiable system rules

1. Exactly three stakeholder clients; **four development projects** when the shared backend is included.
2. **Google Sign-in/Sign-up is a mandatory working authentication option** for Owner and Contractor interfaces. Password/OTP alternatives remain in scope. Admin TOTP/MFA **is not** Google social login.
3. All approvals, project status transitions, publication and financial reconciliation are **backend-authoritative**; UI guards are not a substitute for API permission checks.
4. Site Supervisor submissions are internal until authorised Contractor PM publication. Published work is **not** automatically Owner-accepted.
5. BuildZync records **external bank payment evidence** only; it does not move money or operate a payment gateway.
6. No standalone Snag List application/module. Use approved **task-linked Flag Issue / Rectification** workflows.
7. AI generates advice/drafts/predictions, **never** automatic signatures, cost adjustments, payment confirmations or quality approvals.
8. Contractor-private finance, margin/rates, workforce data, Company AI Vault and unpublished site evidence have separate access boundaries.

---

## 2. Application and deployment boundary

| Software project | Client/runtime | Authenticated users | Main responsibilities | Deployment boundary |
| --- | --- | --- | --- | --- |
| **01 — `buildzync-owner-app`** | Flutter / Dart on Android + iOS | Project Owner; restricted public guest discovery | Project intake, discovery, tender, bids, agreements, progress inspection, finance records, AI, handover | Independent mobile binary / mobile release pipeline |
| **02 — `buildzync-contractor-web`** | Angular + TypeScript | Contractor PM and **assigned Site Supervisor** | BOQ, project operations, tasks, procurement, GRN, field reports, publication, private finance, AI Vault | Independent Angular build/domain; PM/Supervisor shells in the **same** app |
| **03 — `buildzync-admin-web`** | Angular + TypeScript | Platform Admin | Governance, company BRN/CIDA verification, account restriction, announcements, audit and permitted project metadata | Separate Angular build/domain and session policies |
| **04 — `buildzync-backend`** | ASP.NET Core / C# + optional .NET Worker | API/worker identity, all role-authorised requests | Shared identity, tenancy, business rules, REST API, data, file grants, notifications, AI/RAG and audit | Independently deployed API; Worker is part of the backend solution, **not** a fifth stakeholder project |

**Logical integration path:** Owner Flutter / Contractor Angular / Admin Angular **→ HTTPS → ASP.NET Core API → authorised domain modules → PostgreSQL + private object store**. The backend invokes external Google identity, email/SMS, push, AI providers and its Worker as needed. No browser/mobile client connects to PostgreSQL or directly carries privileged AI keys.

### 2.1 Project names and separation

- `buildzync-contractor-web` MUST NOT expose active `/admin/*` or legacy `/engineer/*` routes. Unapproved Engineer identity flows remain gated.
- `buildzync-admin-web` MUST NOT contain Contractor PM/Supervisor pages or inherit Contractor browser session state.
- Owner mobile contains no Supervisor, Worker, Admin or Supplier login.
- Shared UI design tokens can be copied/packaged appropriately for both Angular projects; private business stores, role-specific guards and secrets must **not** be shared.

---

## 3. Frontend technology stack — Project Owner Flutter

| Layer | Selected / target technology | Implementation standard | Status |
| --- | --- | --- | --- |
| Runtime | Flutter 3.x + Dart 3.x | Android/iOS mobile client; exact supported stable versions must be pinned and compiled | SELECTED / PIN OPEN |
| UI | Flutter Material 3 + BuildZync design tokens | Preserve the **33 `OWN-SCR` screens** and approved visuals | REQUIRED |
| Composition | Feature-first Clean Architecture | `presentation` → use cases/domain contracts ← `data` adapter | SELECTED |
| State | `flutter_riverpod` Notifier / AsyncNotifier | Architecture v1.0 targets **Riverpod 2.x**; evaluate 3.x before version freeze | TARGET / REVIEW |
| Navigation | `go_router` | Auth/deep-link guards; stable named Owner routes; no obsolete standalone `/snags` route | TARGET |
| HTTP | `dio` | Typed requests, response parsing/mapping, cancellation, safe refresh policy | TARGET |
| Authentication | Google OIDC mobile SDK/platform flow + BuildZync backend token exchange | **Mandatory real Google login**, secure external account linking, OTP/password alternative | REQUIRED |
| Local credential storage | OS Keychain / Android Keystore via secure storage abstraction | Never store private ledger data or refresh token in plain shared preferences | REQUIRED DESIGN |
| Currency | Immutable Money value object, BigInt minor units | JSON amount strings; formatted LKR in UI; no floating-point contract arithmetic | SELECTED CONTRACT |
| Media | Device picker/camera, authenticated private-file upload/download adapters | MIME/size checks, upload progress, short-lived file grants | TARGET |
| Localization | English, Tamil, Sinhala; locale-aware accessibility | Complete EN/TA/SI strings, dates, currency, form validation | REQUIRED |
| Quality | Flutter unit/widget/integration tests; Android/iOS physical-device tests | 48 Owner use cases; auth, payment, progress and privacy negative tests | REQUIRED GATE |

**Version note:** The current Owner Architecture references Riverpod **2.x** and GoRouter 14 as target baselines, while upstream Riverpod 3.x also exists. Do **not** silently upgrade the approved design to 3.x or assume old 2.x APIs compile under a new SDK. Resolve and test `flutter_riverpod`, `riverpod_annotation`, `go_router`, `dio`, code generation and Dart SDK as one compatible set before implementation. This is a **version-review gate**, not a change to business scope.

---

## 4. Frontend technology stack — both independent Angular applications

| Layer | Contractor Angular | Admin Angular | Status / rule |
| --- | --- | --- | --- |
| Framework | Angular **22.x** standalone | Angular **22.x** standalone | TARGET; current combined prototype reported `^22.1.0` |
| Language | TypeScript **6.0.x** | TypeScript **6.0.x** | TARGET; Angular 22 official compatibility range is `>=6.0.0 <6.1.0` |
| Reactive state | Angular `signal`, `computed` + RxJS | Angular `signal`, `computed` + RxJS | TARGET; state in ViewModels, not in global mutable localStorage |
| Architecture | Feature-first Clean Architecture + MVVM | Feature-first Clean Architecture + MVVM | SELECTED DESIGN |
| Networking | `HttpClient` + RxJS, typed DTO adapters | `HttpClient` + RxJS, typed DTO adapters | TARGET; common response/error vocabulary |
| Navigation | Angular Router; PM and restricted Supervisor shells | Angular Router; isolated Admin shell | REQUIRED BOUNDARY |
| Forms | Typed Reactive Forms | Typed Reactive Forms | TARGET; server validation still authoritative |
| Styling | Existing BuildZync UI / design tokens | Existing Admin UI / design tokens | REQUIRED — preserve designs |
| Testing | Vitest + framework test utilities + E2E runner to select | Vitest + framework test utilities + E2E runner to select | TARGET; actual E2E runner OPEN |
| Authentication | Mandatory Google login/sign-up for PM; secure staff invitation for Supervisor | Credentials + mandatory TOTP/MFA; **no Google social Admin login** | REQUIRED |
| Release | Independent web artifact, hostname/origin and CI pipeline | Independent web artifact, hostname/origin and CI pipeline | REQUIRED DESIGN |

### 4.1 Angular compatibility controls

Per Angular's official version table at the time of this document, **Angular 22.x** expects Node.js `^22.22.3 || ^24.15.0 || ^26.0.0`, TypeScript `>=6.0.0 <6.1.0`, and RxJS `^6.5.3 || ^7.4.0`. Use a compatible **Node LTS** release and verified patch versions. The observed combined UI prototype declared RxJS `~7.8.0`, TypeScript `~6.0.2`, and Vitest `^4.0.8`; these are **prototype facts**, not proof of a passing production build.

**Locking rule:** separate `package-lock.json` files; `npm ci` in CI; reproducible production builds; ESLint boundary rules; `ng build` and critical route tests before framework upgrades. Do not keep `^` dependency drift uncontrolled on production branches.

### 4.2 Angular permission examples

- PM can view internal rates and confirm publication; assigned Supervisor can submit daily evidence and attest physical receipts but cannot purchase/see prices.
- Admin can manage governance records and BRN/CIDA evidence; API MUST omit private Owner/Contractor operational and financial fields rather than hiding them in CSS.
- No account role or assignment can be granted from a local route, a Google profile email, a mock store or a frontend-generated JWT claim.

---

## 5. Shared backend technology stack — C# and .NET

| Concern | Technology / approach | Design constraint | Status |
| --- | --- | --- | --- |
| Language/runtime | C# + ASP.NET Core; **.NET 10 LTS as recommended supported baseline** | Freeze exact SDK/runtime patch after EF, Npgsql, auth and host compatibility tests | SELECTED / EXACT VERSION OPEN |
| System shape | **Modular Monolith** | One backend solution; bounded modules, no microservices mandated | SELECTED |
| Internal design | Clean Architecture + feature-oriented application use cases | Domain independent of ASP.NET Core, EF Core, storage and AI SDK | SELECTED |
| REST APIs | ASP.NET Core Controllers or Minimal APIs; versioned `/v1` contract | Preserve API v2.4 method/path semantics, authorization and errors | SELECTED / ADAPTER OPEN |
| API schema | OpenAPI 3.1 | **271 registered operations**; only **10 key operations currently fully typed** | EXISTING DESIGN / DTO WORK OPEN |
| Security | ASP.NET Core authentication/authorization policies | Role + organisation + project + state + revision checks | REQUIRED |
| ORM | Entity Framework Core + Npgsql | Database v3.2 entities/configurations; centrally managed migrations | SELECTED |
| Money | C# checked integral minor units; server-authoritative financial calculations | `LKR` + string-encoded minor units across JSON; rounding policy approval pending | SELECTED / POLICY OPEN |
| File/object storage | Provider-independent private storage adapter | Upload intent, scanning decision, object version, short-lived access grant | TARGET / PROVIDER OPEN |
| Jobs | .NET Worker Service + transactional outbox | Durable retry/de-dup; business transaction commits before delivery | TARGET |
| Real-time event delivery | SSE for in-app activity; push for offline/mobile | SSE is proposed, push vendor is OPEN; fallback to authorised polling | PROPOSED |
| Logging | Structured JSON logging, correlation IDs, OpenTelemetry-compatible traces | Remove secrets, personal data, bank slip contents and private AI context | TARGET |
| Testing | xUnit or NUnit, PostgreSQL integration, Testcontainers, API contract tests | Select test framework; no tests assumed executed | PROPOSED |

### 5.1 Example backend module ownership

`Identity & Access`, `Organisations & Verification`, `Projects & Tendering`, `Quotations & Agreements`, `Planning & Tasks`, `Workforce & Field Reports`, `Procurement & Goods Receipt`, `Finance & External Payment Records`, `Documents`, `Issues & Quality`, `Variations & Owner Decisions`, `Handover`, `Communication & Notifications`, `Audit`, and `AI Orchestration / Company Vault / Forecasting`.

Every module owns application use cases and validation; backend EF Core entity configurations are owned by the relevant module, while **one designated database migration authority** reviews/merges all schema migrations. A common PostgreSQL transaction can atomically persist audit and outbox with consequential business transitions.

### 5.2 API readiness gate

API Contract **v2.4** specifies **271 method/path operations**, including seven Google OIDC-related operations. This is a **registered route inventory, not 271 deployed endpoints**. Only **10 key operations** currently have fully typed OpenAPI DTO schemas. Before implementation teams treat the contracts as stable, remaining DTOs must be generated/validated and discrepancies in Owner (24), Contractor (21) and Admin (13) architecture gap registers resolved without inventing route behavior.

---

## 6. Database, data precision, private storage and RAG

| Data capability | Baseline | Access / implementation rule | Status |
| --- | --- | --- | --- |
| Relational system | PostgreSQL **16+** | One authoritative operational database | SELECTED |
| Physical design | Database & ER **v3.2** | **98 proposed tables**, 1,180 documented columns, 292 FK references; **not yet migrated** | DESIGN BASELINE |
| ORM | EF Core + Npgsql | Migrations centrally reviewed, tested on real PostgreSQL | SELECTED |
| Vector retrieval | pgvector extension | Company Vault chunks with model-specific embedding shape | SELECTED / EMBEDDING MODEL OPEN |
| Monetary storage | `BIGINT` LKR cents / minor units | One amount contract; no FLOAT/DOUBLE for money | SELECTED / TAX-ROUNDING OPEN |
| Identity linking | `user_external_identities` + local account/session records | Google `issuer + sub`, unique link, proof before linking, token rotation | REQUIRED DESIGN |
| Files / evidence | Private object store, versioned metadata in PostgreSQL | Short-lived grants; Owner sees only published versions | TARGET / STORAGE VENDOR OPEN |
| Data governance | Immutable change history, audit/outbox, retention and deletion | Exact retention, RPO/RTO, region to be signed off | REQUIRED / TARGETS OPEN |

**Important compatibility note:** Older Database v3.1 and API v2.3 used whole-LKR integers in places; the corrected **Database v3.2 + API v2.4** specify LKR minor units. Do not mix legacy amounts with new payloads. Schema migration plans and numeric conversion tests must explicitly cover every affected monetary column.

### 6.1 RAG is not ML model training

Company AI Vault is a C# document-ingestion and retrieval pipeline:

1. Upload authorised company PDF/BOQ/text to private object storage.
2. Extract text and split into attributable chunks in a .NET background job.
3. Request embeddings from the **selected later** embedding model provider.
4. Store vectors and source/tenant metadata in PostgreSQL + pgvector.
5. At question time, authorise user + organisation + project, retrieve **only permitted chunks**.
6. Build a source-attributed prompt, call an LLM provider adapter, validate output and return draft/advice.
7. Record run metadata and restricted feedback; human remains responsible for a formal business action.

This uses pre-trained models and retrieval. **No custom training is required for RAG.** If validated historical project datasets later support custom tabular forecasting, ML.NET can train/evaluate models within the C# ecosystem. ML.NET training is **conditional**, not a prerequisite for the 14 AI feature designs.

---

## 7. AI technology stack and the 14 planned capabilities

| Capability group | Feature | Required interface / dependency | Training requirement |
| --- | --- | --- | --- |
| Owner assistance | Contractor Matchmaker | Backend scoring + LLM/ranking model adapter; verified firm data | Not required initially |
| Owner assistance | Scope Writer | Text LLM, structured draft schema | No custom training |
| Owner assistance | Budget Sanity Check | Authorised budget reference data and explainable validation | Optional historical ML |
| Owner assistance | Quotation Comparator | Versioned quotation DTOs + text model | No custom training |
| Owner assistance | BOQ Risk Detector | Structured BOQ rules + LLM analysis | Optional later |
| Owner assistance | Agreement Explainer | Authorised agreement revision + text model | No custom training |
| Contractor internal | Company AI Pricing & Knowledge Vault | C# RAG + embeddings + pgvector, strict organisation filtering | No custom training |
| Contractor internal | Personalized BOQ Drafter | RAG/context + LLM + structured BOQ draft | No custom training initially |
| Supervisor | Trilingual Voice-to-Daily-Log | Speech-to-text + translation/structuring adapter | Pre-trained speech model |
| Cross-app | Chat Translation & Formalization | Language model with private-thread checks | Pre-trained language model |
| Cross-app | Visual Milestone Pre-Check | Image/vision model; advisory only | Pre-trained vision model |
| Contractor AI extension | Silent Scope-Creep Variation Draft | Detector + versioned chat/report context + PM review | Optional later classifier |
| Contractor AI extension | Cost-Overrun Prediction | Historical project cost features, rule baseline, ML.NET optional | Conditional training |
| Contractor AI extension | Schedule-Slippage Prediction | Task/milestone snapshots, rule baseline, ML.NET optional | Conditional training |

**AI provider remains OPEN.** A single vendor may serve text, vision, voice and embeddings, or separate vendors may be used; the design does not assume a specific vendor. Data access, prompt/response privacy, model deployment region, embedding dimension, cost ceilings, evaluation metrics and model retention must be approved before live integration. The three additional AI workflows retain architecture coverage and require their final UI/approval details before activation.

### 7.1 C# AI adapter standard

- `IChatCompletionProvider`, `IEmbeddingProvider`, `ISpeechTranscriptionProvider`, `IVisionAnalysisProvider` and `IAiJobQueue` are **illustrative C# interface names**, not implemented classes or fixed SDK contracts.
- Candidate library: `Microsoft.Extensions.AI`; Semantic Kernel is an optional orchestration tool, **not** an obligatory runtime dependency.
- All provider calls use backend-held credentials and authorisation-scoped input; avoid automatically retaining raw chats/worker photos in provider logs.
- Return typed, parse-validated outputs; failure fallback must leave manual report/quotation/decision workflows available.

---

## 8. Identity and security technology contract

| User interface / category | Entry mechanism | Server checks / policy | Status |
| --- | --- | --- | --- |
| Owner Flutter | **Google OIDC + email/password/OTP/recovery** | Validate Google token/code, issuer/audience/signature, subject, state/nonce/PKCE where applicable; create BuildZync session | REQUIRED |
| Contractor PM Angular | **Google OIDC + email/password/OTP/recovery** | Authenticate person; keep firm BRN/CIDA verification separate; prove before linking identities | REQUIRED |
| Invited Site Supervisor | Staff invitation + authorised session | Explicit active organisation/project assignment; cannot self-register privileged role | REQUIRED |
| Admin Angular | Admin-issued credentials + **mandatory MFA/TOTP** | Independently authorised Admin identity, step-up for sensitive actions, audited changes | REQUIRED |
| All clients | Backend session/refresh token contract | Revocation, rotation, account suspension, secure cookie/token policy | REQUIRED / EXACT POLICY OPEN |

**Identity vendor clarification:** The Google identity provider is already a **mandatory integration** because Google Sign-in UI is approved. It is **not one of the five OPEN optional providers**. Google Authenticator may be used as a TOTP code generator; that does not mean Admin supports Google social login.

**Security design:** TLS, secure secret storage, strict allowed CORS origins, CSRF protection where cookies are used, rate limits, per-action authorization, object-grant expiry, audit correlation and least-privilege database service accounts. Do not treat browser localStorage, frontend menu visibility or AI output text as privileged authority.

---

## 9. Cloud / hosting and external service integration

**The following five provider decisions remain OPEN and should not be misrepresented as selected.** Architecture documents can be final references without purchasing vendor services. Before integration/deployment, each selection must be recorded in a decision/ADRs with owner, location, pricing, SLA, contract/security review and portability test.

| Provider area | Required technical capability | Selection criteria | Decision status |
| --- | --- | --- | --- |
| **Cloud Hosting** | Host ASP.NET Core API, .NET Worker, two static Angular apps, managed PostgreSQL and private objects | Sri Lanka latency, data region, availability, cost, backup/PITR, observability, networking and IAM | **OPEN** |
| **AI Model Provider(s)** | Text/vision/speech/embeddings APIs, quotas and model lifecycle | EN/TA/SI support, image/document quality, latency, data handling, model versioning, price, embedding dimensions | **OPEN** |
| **Email / SMS Provider** | Transactional email OTP, password recovery, staff invitation, delivery receipts; SMS if approved | Sri Lankan delivery, sender compliance, retry/webhooks, per-message cost, privacy, provider credentials | **OPEN** |
| **Push Notification Provider** | Flutter Android/iOS notification token registration and event delivery | Device coverage, privacy, TTL, retries, silent notification policy, cost and platform support | **OPEN** |
| **CI/CD Platform** | Four-project builds, tests, signed artifacts, secret management, deployments | Git integration, approvals, cached dependencies, hosted runners, mobile signing, cost and audit logs | **OPEN** |

### 9.1 Recommended service abstraction and operational fallback

- **Cloud:** Prefer environment-as-code and an object-store interface; no business rule may depend on a vendor-specific dashboard setting.
- **AI:** Use provider adapters per capability (chat, speech, vision, embeddings). Disable unavailable AI feature with a clear retry/manual path; do not block normal project processing.
- **Email/SMS:** Keep a notification outbox, delivery statuses and retry/dead-letter handling. For OTP, rate-limit, short expiry and account enumeration protection are mandatory irrespective of vendor.
- **Push:** Server stores device tokens per authorised session, handles revocation, avoids sensitive notification bodies and verifies deep-link access at open time.
- **CI/CD:** Run independent Flutter, Contractor Angular, Admin Angular and Backend pipelines. Publish signed/versioned artifacts; staging must reproduce Google OIDC and MFA flows.

### 9.2 Recommended environment matrix

| Environment | Purpose | Data and access policy |
| --- | --- | --- |
| Local development | Rapid feature work with controlled mocks/test containers | No production secrets or real customer copies |
| Integration / CI | Build, static checks, API schema and database migration tests | Synthetic fixtures; disposable resources |
| Staging / UAT | True end-to-end Google login, MFA, AI sandbox, uploads, multi-app journey tests | Restricted testers, scrubbed/synthetic construction evidence |
| Production | Live users, real finance *records*, controlled AI traffic and backups | Monitoring, retention, least privilege, audited release approvals |

Exact hostnames, network topology, hosting region, uptime SLA and RPO/RTO remain OPEN. The NFR v1.0 document contains **proposed**, not approved, SLO values.

---

## 10. Quality, non-functional and operations technology baseline

| Quality attribute | Tools / implementation approach | Minimum acceptance evidence |
| --- | --- | --- |
| Security | Backend policy tests, session/MFA tests, SAST/dependency scanning, secret scanning | Cross-company/role denial, JWT replay/rotation, file grant revocation |
| Performance | API timing, PostgreSQL query profiling, vector recall+latency measurement, load tools selected later | Approved p95/p99 targets, stress report and bottleneck review |
| Scalability | Stateless API replicas, independently scaled Worker, managed relational DB | Load test and outbox duplicate/retry tests |
| Availability | Health/readiness checks, idempotent commands, retry/backoff and AI degradation | Fault injection, provider outage runbooks; approved SLA later |
| Accessibility | Flutter semantics/TalkBack/VoiceOver; Angular keyboard/semantic HTML/WCAG checks | Device and browser accessibility audit |
| Localization | English/Tamil/Sinhala translation resources, LKR minor unit formatting | Real script layout, date and amount correctness tests |
| Logging & monitoring | Correlation IDs, structured JSON logs, OpenTelemetry-compatible traces | Trace Owner/PM action through API, DB/outbox and AI safely |
| Backup / DR | PostgreSQL point-in-time backups, object version recovery and restore drills | Documented restore proof; RPO/RTO sign-off later |
| Maintainability | Feature boundaries, lint, typed DTO contracts, architecture tests, documented ADRs | CI checks, migration review, module dependency verification |
| Release safety | Four automated build/test/deploy tracks, staged rollout and rollback | Signed artifacts, staging smoke, reversible deployment plan |

**Non-functional metrics:** NFR Architecture v1.0 contains **98 documented NFR entries**, acceptance test designs and several proposed SLOs. Do not convert illustrative p95 latency/99.9% availability/RPO/RTO figures into guaranteed contractual commitments without owners' approval and practical load/restore tests.

---

## 11. Version, dependency, and compatibility governance

### 11.1 Freeze process

1. Keep selected framework *family* separate from exact version/patch decisions. Confirm official framework compatibility on 2026-11-17 or at actual kickoff.
2. Pin Flutter/Dart SDK and all Flutter dependency versions; `flutter analyze`, `flutter test`, Android/iOS build and signing test.
3. Pin **Angular 22.x + compatible Node, TypeScript 6.0.x, RxJS and Vitest** using separate lockfiles; compile both projects independently.
4. Select a currently supported .NET LTS (recommended **.NET 10**) and matching **EF Core/Npgsql** majors; run ASP.NET Core build, DB migration and integration tests.
5. Freeze PostgreSQL supported major/minor, enabled `pgvector` extension version and embedding dimension **after AI model selection**.
6. Freeze generated OpenAPI/DTO client versions only after the currently provisional **261 remaining operation schemas** are completed and reconciled.
7. Track third-party provider SDKs and release changes as ADRs; never auto-upgrade breaking authentication/session or money formats in one unreviewed deployment.

### 11.2 Known version-specific review points

| Area | Current BuildZync reference | Action before code freeze |
| --- | --- | --- |
| Angular | 22.1 prototype/architecture target | Verify Node + TypeScript + RxJS official matrix; pin exact supported patch |
| Flutter | Flutter/Dart 3.x target | Pin supported SDK + Android/iOS build toolchains |
| Riverpod | **2.x** in Owner architecture | Upstream **3.x is available**; explicitly approve retaining 2.x or revise architecture/QA to migrate |
| GoRouter | v14 in historical architecture | Test against selected Dart/Flutter/Riverpod set; current architecture references baseline, not lock |
| Dio | v5 in Owner architecture | Test OAuth handoff, token refresh, retries and downloads |
| ASP.NET Core | Supported LTS runtime | **.NET 10 LTS recommended**, not an independently approved fixed patch |
| PostgreSQL | 16+ | Choose managed/runtime server, extension support and backup mode |
| pgvector | Required RAG extension | Model dimension/index/access isolation benchmark pending |
| OpenAPI v2.4 | 271 registered routes / only 10 fully typed | Complete 261 schemas; generate client types and contract-test |

---

## 12. Decision and sign-off register

| ID | Decision | Interim design baseline | Required sign-off owner |
| --- | --- | --- | --- |
| `TECH-DEC-01` | Cloud provider, hosting region, object storage and network topology | Vendor-neutral managed hosting and private objects | Engineering + Operations + Privacy |
| `TECH-DEC-02` | AI provider(s), data policy, embeddings model/dimension, usage ceiling | C# AI provider adapters; PostgreSQL pgvector | AI + Security + Product |
| `TECH-DEC-03` | Email/SMS vendor and legal sender configuration | Replaceable backend messaging adapter | Product + Operations |
| `TECH-DEC-04` | Flutter push provider and mobile permissions | Device-token provider adapter, no secrets in app | Mobile + Security |
| `TECH-DEC-05` | CI/CD provider, mobile signing and deployment approvals | Four independent pipelines with versioned artifacts | DevOps + Tech Lead |
| `TECH-DEC-06` | Final Riverpod 2.x vs supported newer major | 2.x architecture target pending compatibility review | Flutter Lead |
| `TECH-DEC-07` | Exact .NET/EF Core/Npgsql, Angular, Flutter, PostgreSQL patch versions | Supported/pinned releases only after build tests | Tech Leads + DB Owner |
| `TECH-DEC-08` | LKR tax/rounding and partial-payment accounting policy | String-encoded integral cents; no float | Product + Finance/Legal |
| `TECH-DEC-09` | Authentication session lifetime, cookies/CORS/CSRF and mobile session policy | Server-issued tokens, refresh rotation, required MFA | Security + Backend |
| `TECH-DEC-10` | Data retention, consent, recovery targets, regional privacy policy | Data minimisation, encrypted recoverable storage | Legal/Privacy + Operations |
| `TECH-DEC-11` | Feature-gated Site Engineer and Contractor-created private project | Disabled until workflows/permissions signed | Product + Security |
| `TECH-DEC-12` | Completion of all API v2.4 DTO schemas and recorded UI API gaps | Registered operations only, not production-ready contracts | Backend + All Client Leads |

**Ownership rule:** Owner/Contractor/Admin/Backend engineering teams can start modular code architecture and deterministic tests from this document. Do not sign off provider-dependent production configuration, live AI processing, public social sign-in, financial money conversions or privacy retention policy without decisions above.

---

## 13. Development readiness checklist

| Gate | Expected evidence | Release consequence |
| --- | --- | --- |
| Foundation | Four repos/projects, locked toolchains, CI build, code-quality checks | Enables coding baseline |
| Contracts | OpenAPI method/path and full typed DTOs, generated clients, error/status dictionaries | Blocks unverified business API integration |
| Database | EF Core migrations validated against PostgreSQL v3.2, minor-unit conversion tests | Blocks persistent financial workflows |
| Identity | Real Owner/PM Google login, secure linking, refresh/revoke, Admin MFA, Supervisor invite | Blocks production authentication |
| Sensitive access | Cross-tenant RAG denial, private finance masking, object-grant tests | Blocks production for affected data |
| Workflow | PM publication, Owner acceptance, GRN attestation, variation approval, external payment reconciliation | Blocks affected formal transitions |
| AI | Provider contract, typed outputs, company isolation, human review, fallback | Blocks affected AI live enablement |
| NFR / operations | Performance baseline, backups/restore, accessibility and monitoring evidence | Blocks release if required SLO/security checks fail |

---

## 14. Source traceability and reference register

**BuildZync internal authoritative design references** (local documents in the project workspace):

| Ref | Source edition | Contribution to this stack |
| --- | --- | --- |
| `BZ-S01` | Master BRD **v2.2 Final Corrected** | Mandatory Google UI, three clients/four projects, current approved business scope |
| `BZ-S02` | Owner / Contractor / Admin URS **v2.2** | Role-specific workflows, required integrations, exclusions and OPEN decisions |
| `BZ-S03` | Corrected UI/UX Handovers **v2.1** | 33 Owner / 31 Contractor / 9 Admin screens; 48 / 58 / 35 use cases |
| `BZ-S04` | Shared Backend Full Technical Architecture **v1.0** | C# modular monolith, EF Core, AI/RAG, security and Worker design |
| `BZ-S05` | Owner Flutter Architecture **v1.0** | Flutter Clean Architecture, Riverpod 2.x target, GoRouter/Dio and Owner API |
| `BZ-S06` | Contractor Angular Architecture **v1.0** | Angular/Signals MVVM, PM/Supervisor workspace and module ownership |
| `BZ-S07` | Platform Admin Angular Architecture **v1.0** | Separate Angular, MFA, governance privacy and security scope |
| `BZ-S08` | API Contract **v2.4 Final Corrected** | 271 registered operations, 10 fully typed operations, Google OIDC, money JSON |
| `BZ-S09` | Database & ER **v3.2 Final Corrected** | 98 proposed tables, EF mappings, LKR minor units, `pgvector` and ML metadata |
| `BZ-S10` | Full System DFD **v1.0** | External entities, process/data-store boundaries and provider data movement |
| `BZ-S11` | Full Non-Functional Architecture **v1.0** | Security, SLO/DR/accessibility/monitoring decisions and QA gates |

**External version-compatibility references (checked for this document, 17 November 2026):**

- Microsoft .NET releases / support: <https://learn.microsoft.com/en-us/dotnet/core/releases-and-support> — .NET 10 is LTS; confirm patch and supported platform.
- Angular version compatibility: <https://angular.dev/reference/versions> — Angular 22 Node, TypeScript and RxJS ranges.
- Flutter Riverpod published versions: <https://pub.dev/packages/flutter_riverpod/versions> — Riverpod 3.x is available; architecture currently targets 2.x, so evaluate before locking.

### Final status and limitations

This is the **final Technology Stack v1.0 design reference** for BuildZync, with the **five external providers deliberately unresolved**. It is suitable for architecture alignment, team planning, proof-of-concept and dependency selection. It **does not** certify installed dependencies, provider SLAs, functioning Google/AI integrations, running EF migrations or a production deployment. Open decisions, provider procurements and full contract tests remain explicit implementation prerequisites.

**Document end — `BZ-TECH-STACK-2026-V1.0`.**
