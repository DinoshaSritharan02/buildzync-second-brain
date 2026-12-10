# Dev1 — Current Tasks

- இப்போது செய்யும் tasks மட்டும் இங்கே update செய்யவும்.
- Status, branch, dependency மற்றும் test result-ஐ சுருக்கமாக எழுதவும்.
- முடிந்த task-ஐ History file-க்கு மாற்றவும்.

| Task / Feature | Status | Branch / PR | Dependency | Test Result |
|---|---|---|---|---|
| M0-01 to M0-07 & M0-17 — Solution Foundation, `pgvector` (`B13`), Schema Governance, Clean-DB CI & Shared Contract Alignment | **COMPLETED** | `develop` (`61df579` / `#66`, `#33`, `#61`, `#83`) & `new-dev01` | None (All Dev1–Dev7 streams merged) | `BuildZync.sln`: 0 warnings, 0 errors; `Domain.Tests`: `336/336`; `Application.Tests`: `266/266`; Governance suite: `68 passed, 3 opt-in skipped` |
| M1-01 to M1-04 & M1-09/10 — Google OIDC, RS256 Sessions, Background OTP Queue, Admin MFA & Onboarding | **COMPLETED** | `develop` (`80eedc7` / `#75`, `32b3414` / `#76`, `08e081b` / `#78`, `801a417` / `#73`) | None | Included in backend & cross-app live integration (`#66`, `#75`, `#76`, `#78`) |
| M2-01..05, M2-11..13 & M3-01..03, M3-06..09 — Tenders, Quotations, `pgvector` AI Vault RAG, Gemini Safety & Agreements | **COMPLETED** | `develop` (`f84815d` / `#33`, `61df579` / `#66`, `1aca20b` / `#80`, `23737c3` / `#83`) | None | Verified in backend PR `#66` (`EfVaultChunkStore`, `GeminiVaultEmbeddingProvider`, `M809AiEvaluationAndSafetyTests`) & `#80` |
| M4-11, M5-14, M6-21, M7-01/10 & M8-05..12 — Active Schema/RBAC Hardening, Admin Audit Route Unification & M8 Release Readiness | **COMPLETED** | `develop` (`61df579` / `#66`, `19b74ba` / `#81`, `4f833bb` / `#82`, `23737c3` / `#83`) | None | Merged into `develop` (`buildzync-backend-dotnet` `#66`–`#83`); no active tasks remaining |
