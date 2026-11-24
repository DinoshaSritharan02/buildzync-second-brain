# Dev1 — Current Tasks

- இப்போது செய்யும் tasks மட்டும் இங்கே update செய்யவும்.
- Status, branch, dependency மற்றும் test result-ஐ சுருக்கமாக எழுதவும்.
- முடிந்த task-ஐ History file-க்கு மாற்றவும்.

| Task / Feature | Status | Branch / PR | Dependency | Test Result |
|---|---|---|---|---|
| M0-02 — PostgreSQL & pgvector Development Environment | In Progress / Blocked | Branch `Dev3` | pgvector extension unavailable in local Windows dev environment; blocks table B13 `company_ai_doc_chunks` | Static scripts pass; live extension query blocked pending pgvector decision |
| M0-04 — Database Migrations & Disposable PostgreSQL Testing | Partially Implemented | Branch `Dev3` | Automated disposable PostgreSQL test database runner in CI/dev | 17 migrations compile and snapshot verified; 4 Postgres acceptance tests skipped without live DB |
| M0-17 — First Contract Freeze & Shared Handoff Sign-off | In Progress / Blocked | Branch `Dev3` | Sign-off of D1–D13 with Dev2 and Project Owner; API v2.4 typing | Fixture delivered; D1–D13 unsigned; 7 live cross-tenant DB tests pending |
| M1-01 — Google OIDC Live Provider Integration & JWT Issuance | In Progress | Branch `Dev3` / PR #19 | Google OAuth2 Client ID/Secret for Owner & Contractor; JWT token policy | Unit and endpoint tests pass; Session tokens stubbed as null pending token policy |
| M1-02 — Access/Refresh Session Issuance, Rotation & EF Persistence | In Progress | Branch `Dev3` | Token lifetime & cookie-vs-bearer transport policy (`SessionProductionGate`) | RefreshSessionRules unit-verified (rotation, replay, concurrency); persistent EF store & API pending |
| M1-03 — Admin Credential Authentication & MFA Challenge | In Progress | Branch `Dev3` | Admin password policy & MFA channel (TOTP/SMS) (`AdminProductionGate`) | AdminAuthenticationRules unit-verified (throttling, lockout, MFA required); API & provider pending |
| M1-04 — Owner & Contractor Onboarding Persistence & API Routes | In Progress | Branch `Dev3` | Approval of profile and firm registration schemas (`OnboardingProductionGate`) | OnboardingService unit-verified with MemoryDirectory; EF IOnboardingDirectory & HTTP API pending |
| M1-09 — Client OIDC -> Backend Session -> Onboarding E2E Integration | Blocked | Branch `Dev3` | Dev3 (Contractor) & Dev5 (Owner) live callback wiring; Dev1 JWT issuance | Blocked by Session token issuance gate and live Google credentials |
| M2-01 — Project Draft & Canonical Project ID Persistence API | In Progress | Branch `Dev3` | API v2.4 project creation contract freeze | Domain entity `Project` and EF mapping complete; Application command & controller pending |
| M2-02 — Contractor Directory Search & RFQ/Invitations API | In Progress | Branch `Dev3` | API v2.4 tender invitation contract freeze | Domain entities `TenderRound`, `TenderInvitation` mapped; Application command & controller pending |
| M2-03 — Per-Firm Invitation Response & Tender File Access API | In Progress | Branch `Dev3` | Tender file access policy & addenda workflow | Domain entities mapped; Application handler & controller pending |
| M2-04 — Contractor BOQ Entry, Quote Validation & Submission API | In Progress | Branch `Dev3` | Pricing precision & unpriced line rules (`MoneyWire`) | Domain entities `Quotation`, `QuotationLineItem` mapped; Application handler & controller pending |
| M2-12 — Company AI Vault / RAG Foundation & BOQ Drafter (AI 07, AI 08) | Blocked | Branch `Dev3` | pgvector extension installation and embedding dimension freeze (`company_ai_doc_chunks`) | Schema mapped for Vault & Docs; Chunks table blocked; AI provider pending |
| M3-01 — Quote Version Selection Invariants | In Progress | Branch `Dev3` | Pre-active to Active transition workflow freeze | Entity `Agreement` mapped; selection command handler pending |
| M3-02 — Agreement Draft, Version History & Dual Confirmations | In Progress | Branch `Dev3` | Legal signing policy (`M3-09`) and document hash verification | Entity `Agreement`, `AgreementSignature` mapped; dual confirmation command pending |
| M3-03 — Transactional Project ACTIVE Transition & Outbox Event | In Progress | Branch `Dev3` | Atomic activation invariants and integration with Dev2 event consumer | Entity lifecycle status mapped; transactional service & outbox publisher pending |
| M7-01 — Admin MFA Identity Foundation & Verification Schema | In Progress | Branch `Dev3` | Admin MFA delivery and Dev7 Admin Angular frontend readiness | Verification entities mapped; Admin MFA rules verified; HTTP wiring pending |
| M8-05 — Database Migration Chain Verification & Seed Rehearsal | In Progress | Branch `Dev3` | Clean PostgreSQL test instance for fresh upgrade testing | 17 migrations compile clean; rehearsal on disposable PostgreSQL pending |
| M8-11 — High-Risk Concurrency, Money & Security Regression | In Progress | Branch `Dev3` | Multi-tenant test database harness | Refresh race conditions unit-verified; live DB concurrency tests pending |
