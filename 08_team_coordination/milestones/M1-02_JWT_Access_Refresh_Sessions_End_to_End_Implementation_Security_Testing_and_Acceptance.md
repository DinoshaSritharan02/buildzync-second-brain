# M1-02 JWT Access / Refresh Sessions — Implementation, Security Testing and Acceptance

## 1. Document Control

| Field | Value |
|---|---|
| Project / milestone / task | BuildZync / M1 / M1-02 — JWT Access / Refresh Session Issuance, Rotation & EF Persistence |
| Official owner | Dev1 |
| Implementation contributor | Dev3 (Sujeepan), acting as Dev1; implementation assisted by Codex |
| Backend branch | `DEV01-M0-M1` |
| Documentation branch | `docs/m1-02-jwt-sessions` |
| Backend HEAD at current verification | `73220e7cb6d40e94bd7db7cc3fe8b083628380ad` before this task's uncommitted changes |
| Status | Partial infrastructure and rule tests; production issuance and integration blocked by OPEN_POLICY |
| Formal approval | No M1-02 owner sign-off, PR or merge recorded |

## 2. Executive Summary

The repository already contains the canonical `AuthSession` model and EF mapping, refresh rotation rules, an internal test-only JWT harness, a fail-closed production session boundary, and foundational account/MFA policy tests. This task adds an EF refresh-session workspace with a conditional transactional rotation operation. The rules now require the workspace to consume the old token and save its replacement atomically; the race test synchronizes inside the in-memory workspace rather than wrapping the whole rule call in a test lock. Tests also assert that the generated refresh credential is random-looking and only its SHA-256 digest is stored by the rule fixture.

The current approved contract leaves access/refresh lifetimes, token transport, refresh reuse response, and key/signing policy unresolved. There is no production JWT issuer, JWT bearer middleware, session API route, or wired M1-01 session issuance. Production session issuance remains disabled. No PostgreSQL database test was run. Therefore this work provides verified rule behavior and an EF persistence adapter, not a production-ready or formally accepted session feature.

## 3. Official M1-02 Requirements

The official milestone register assigns M1-02 to Dev1: **“Implement BuildZync access/refresh session issuance, revocation, expiry, safe recovery and account-status enforcement.”** Its first acceptance evidence is expired/revoked-token and refresh race/idempotency security tests.

The authentication contract requires a short-lived BuildZync JWT, account/session checks, refresh rotation and revocation, hashed refresh credentials at rest, reuse/race detection, and account-state enforcement. It explicitly marks exact token expiration/renewal and cookie-versus-bearer transport as `OPEN_POLICY`. The v2.4 register includes session route designs, but these are not typed/frozen API contracts.

Source references: [official milestone register](BuildZync_9_Milestones_Parallel_Developer_Tasks_and_Testing_v1.0_Final.md), [authentication contract](../../03_contracts/authentication/authentication_contract.md), [API maturity index](../../03_contracts/api/api_contract_index.md), [database contract](../../03_contracts/database/database_contract.md), and [v2.4 endpoint register](../../02_architecture/api-contracts/v2.4/BuildZync_Final_Shared_API_Contract_v2.4_Corrected/BuildZync_API_v2.4/BuildZync_API_v2.4_Complete_Endpoint_Register.csv).

## 4. Dependencies

| Task | M1-02 dependency |
|---|---|
| M0 foundation | Canonical `User`, `AuthSession`, EF mapping, migration governance and `BuildZyncDbContext` |
| M1-01 | Verified Google issuer+subject identity; current exchange returns no BuildZync session |
| M1-03 | Server-side Admin credential/MFA proof before any privileged session |
| M1-04 | Onboarding completion and eligibility before regular account session issuance |
| M1-09 | Owner/Contractor clients need agreed OIDC, session and refresh transport to integrate |
| M1-10 | Admin session must require M1-03 MFA and cannot arise from Google OIDC |

## 5. Authentication Architecture

| Layer | Actual component | Maturity |
|---|---|---|
| Domain | `src/BuildZync.Domain/Modules/Identity/AuthSession.cs`, `User.cs` | Model exists; canonical user association is mapped |
| Application | `src/BuildZync.Application/Identity/Sessions/RefreshSessionRules.cs` | Rotation/logout/recovery rules; no production use case or HTTP service |
| Application | `src/BuildZync.Application/Identity/AuthenticationFoundation.cs` | `ActorContext`, `SessionRules`, `IBuildZyncSessionBoundary`, `IPermissionHook`; the production boundary is unconfigured and deny-by-default |
| Infrastructure | `src/BuildZync.Infrastructure/Persistence/Configurations/AuthSessionConfiguration.cs` | EF mapping and unique refresh-hash index |
| Infrastructure | `src/BuildZync.Infrastructure/Identity/EfRefreshSessionWorkspace.cs` | Added EF adapter for lookups, revocation, insertion and transactional rotation |
| Infrastructure | `src/BuildZync.Infrastructure/Identity/HarnessAccessTokenIssuer.cs` | Internal test harness only; cannot issue after production gate opens |
| API | `src/BuildZync.Api/Program.cs` | No JWT bearer authentication configuration or session endpoints |

No second DbContext or session entity was created.

## 6. Trusted Session Issuance

The only production DI registration of `IBuildZyncSessionBoundary` is `UnconfiguredSessionBoundary`, whose `Issue()` returns no token. This is intentional while policy remains open. `ActorContext` contains user, role, organisation and MFA fields, but it is not a token claim contract and must be built from trusted server-side identity/session state. `DenyByDefaultPermissionHook` rejects resource access until live project assignment resolution exists.

The current refresh rule receives `UserId`, account state and token versions in its command. There is no public endpoint or production use case yet to establish those values from trusted server state. They must not be accepted directly from a client when this becomes wired.

## 7. JWT Access Token Design

No production BuildZync JWT issuance service exists. `HarnessAccessTokenIssuer` is internal and is solely test support; its test values do not freeze claim names, lifetimes, signing algorithm, key source, key rotation or transport for production. `SessionProductionGate.IssuanceApproved` is false. The exact signing/key strategy, lifetime, issuer/audience deployment values, session/device limits and token claim set require contract-owner decision before production issuance.

## 8. JWT Validation

`Program.cs` does not configure JWT bearer authentication, `AddJwtBearer`, or protected endpoint policies. Consequently there is no production access-token validator or session/account check on authenticated API requests. Google ID tokens are verified by the separate M1-01 provider flow; they are not BuildZync API access tokens.

The internal harness exercises signature, issuer, audience, expiry, token version, revocation and blocked-account checks using deterministic RSA keys. It is not an API middleware or production-validation proof.

## 9. Refresh Token Design

`RefreshSessionRules` generates a 32-byte cryptographically random value, returns its hex representation to its caller, and stores only the SHA-256 hex digest in `AuthSession.RefreshTokenHash`. `AuthSessionConfiguration` maps the hash as fixed-length 64 characters and applies a unique index. The persisted model includes session ID, user ID, family ID, created/expiry/last-used/revoked timestamps, and optional client label.

Absolute refresh duration and whether rotation extends expiry remain unset by approved policy. The current command requires a caller-supplied replacement expiration and fails closed if it is not after `Now`.

## 10. Session Persistence

Existing `auth_sessions` schema is mapped in `AuthSessionConfiguration` and was created by existing migration `20261119144426_AddIdentityAuthenticationFoundation`. No migration was created or changed in this task. The new `EfRefreshSessionWorkspace` is registered from `BuildZyncPersistenceRegistration` using the canonical `BuildZyncDbContext`.

## 11. Refresh Rotation Workflow

The application rules locate a session by the digest of the presented refresh credential; validate user, account state, version, revocation and expiry; create a cryptographically random successor; and call `TryRotateAtomically`. The EF adapter opens a transaction, conditionally updates the current row only if ID, user, family, hash, active state and expiry match, inserts the successor, and commits. A failed conditional consume produces no successor. Insert failure leaves transaction disposal to roll back the old-row update and detaches the failed entity from the context.

## 12. Concurrency and Replay Protection

The revised in-memory concurrency test runs two refresh operations concurrently; atomicity is implemented inside the fake workspace method, not by a lock around the complete application operation. The application then treats a lost consume race as replay when a re-read shows the prior credential revoked, and applies the currently coded family-revocation response.

This test proves the application contract against its synchronized fake only. The EF SQL transaction and PostgreSQL row-lock behavior are **not live verified**. Refresh-reuse family response is also not a frozen policy: `03_contracts/authentication/authentication_contract.md` says invalidate as policy dictates. CR-DEV1-03 remains open for owner decision.

## 13. Logout and Revocation

`RefreshSessionRules.Logout(familyId, now, workspace)` delegates family revocation; the EF adapter performs a set-based update of active rows in that family. No HTTP logout endpoint, caller ownership check, or current-session resolution is implemented. Revoking refresh sessions does not invalidate already issued stateless access tokens; no production access-token issuance exists yet, and no immediate access-token invalidation mechanism is wired.

The API v2.4 design register contains sign-out, session listing, and revoke-other-sessions operations, but they are untyped details and not implemented endpoints. No logout-all API has been added.

## 14. Session API Endpoints

The API v2.4 register documents `POST /v1/auth/session/refresh`, `POST /v1/auth/sign-out`, `GET /v1/me/sessions`, and `DELETE /v1/me/sessions`. Their maturity is `documented_untyped_detail_review`, not frozen typed contracts. None is mapped in `src/BuildZync.Api/Program.cs`. No new route, DTO, or response shape was invented in this task.

## 15. M1-01 Google OIDC Integration

The existing verified identity binding in M1-01 resolves issuer+subject and yields an existing-account result or onboarding ticket. Its current API exchange returns `Session: null`. There is no approved production session boundary implementation to call. Do not wire session issuance until trusted user/account state, session policy and the M1-01 callback/code/PKCE flow are approved. New users remain onboarding-required and receive no general authenticated session.

## 16. Admin MFA Boundary

`AdminSessionGate` accepts only server-reported MFA success, while the current `UnconfiguredAdminMfaVerifier` never grants production access. The session feature must consume verified M1-03 server-side MFA context; client flags cannot authorize an Admin session. No Admin session endpoint was added.

## 17. Onboarding Boundary

M1-04 owns onboarding ticket redemption, account/organisation persistence and eligibility. M1-02 must not create users or memberships from Google claims alone. A regular session may follow only a trusted, completed onboarding/account path when the approved contract permits it.

## 18. Configuration and Key Management

Production session issuance is disabled. There are no production signing keys or token lifetimes to report. Do not use test harness keys in production. Required decisions are: approved signing algorithm and key source/rotation, issuer/audience, access and refresh lifetimes, absolute-session limits, refresh reuse response, and client transport (bearer body/header versus secure cookie/CSRF). No secrets were read or added.

## 19. Security Architecture

| Threat | Current control | Evidence/limit |
|---|---|---|
| Raw refresh credential at rest | SHA-256 digest persisted; unique index | Application fake-workspace test; no DB inspection this task |
| Refresh reuse/race | Conditional atomic workspace operation; family revoke on replay in current rules | In-memory concurrency test passed; Postgres not run |
| Cross-user refresh | User ID equality checked before rotation | Rule test passed; value must be server-derived in eventual endpoint |
| Suspended/deactivated account | Blocked account state rejected; current rule revokes family | Rule test passed |
| Version mismatch | Token version compared and family revoked | Rule test passed; current user token-version lookup not wired |
| Malformed/invalid BuildZync JWT | Internal harness validates test tokens | No production bearer middleware |
| Admin MFA bypass | Unconfigured session/MFA boundary denies | Existing application tests pass |
| Cross-tenant authority | Deny-by-default permission hook | Existing tests; no live session-backed resource authorization |

## 20. Positive Test Matrix

| Scenario | Evidence | Result |
|---|---|---|
| Refresh yields a different random credential and stores its digest in the fake workspace | `M1FoundationTests.Refresh_rotation_rejects_expiry_revocation_version_replay_race_and_cross_user` | Passed |
| One of two concurrent calls consumes the same credential | `M1FoundationTests.Concurrent_refresh_has_one_winner_and_revokes_the_family` | Passed against atomic in-memory fake |
| `AuthSession` model and FK mapping | `AuthSessionConfiguration` and compiled model | Build verified; no live schema check |

## 21. Negative Test Matrix

| Scenario | Evidence | Result |
|---|---|---|
| Expired refresh, blocked account, token version mismatch, cross-user | `M1FoundationTests.Refresh_rotation_rejects_expiry_revocation_version_replay_race_and_cross_user` | Passed |
| Replayed refresh and revoked family | Same test plus `Logout_revokes_the_family_and_recovery_is_single_use` | Passed in fake workspace |
| Missing replacement lifetime | `M1FoundationTests.Missing_refresh_lifetime_fails_closed` | Passed |
| Production session/MFA gate remains closed | `M1FoundationTests.Production_session_mfa_and_onboarding_gates_stay_closed` | Passed |
| JWT signature/issuer/audience/expiry/version/account state | `HarnessAccessTokenTests` | Passed for internal deterministic harness only |
| Concurrent database rotation / rollback | No M1-02 PostgreSQL test run | NOT_VERIFIED |

## 22. HTTP Integration Evidence

No M1-02 session routes are mapped. Existing Google auth endpoint tests cover M1-01 only and return no session. There are no HTTP tests for refresh, logout, bearer authentication, session ownership, or token delivery. These cannot be claimed API-verified.

## 23. PostgreSQL Evidence

No PostgreSQL session write was authorized or executed in this task. The retained M0-04 migration acceptance database was not used. Existing M1 OIDC persistence tests require opt-in database configuration; they are unrelated to an executed refresh-session acceptance. The newly added EF transaction adapter compiles, but its SQL behavior, concurrency, rollback, and unique/FK behavior need a separately authorized isolated M1 test database.

## 24. Full Backend Regression

Task-start baseline was backend HEAD `73220e7` with a clean working tree. After scoped changes:

| Command | Exit | Result |
|---|---:|---|
| `dotnet restore BuildZync.sln` | 0 | Up-to-date. Initial sandbox execution could not read the user NuGet config; the approved elevated retry succeeded. |
| `dotnet build BuildZync.sln --no-restore` | 0 | 0 warnings, 0 errors |
| `dotnet test tests/BuildZync.Application.Tests/BuildZync.Application.Tests.csproj --no-build --no-restore --verbosity minimal --filter "FullyQualifiedName~M1FoundationTests"` | 0 | 10 passed, 0 failed, 0 skipped |
| `dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal` | 0 | Domain 210 passed; Application 171 passed; Integration 175 passed, 6 skipped. Total 556 passed, 0 failed, 6 skipped. |

The six full-suite skips are four opt-in M1 OIDC PostgreSQL tests and two opt-in M0-04 migration acceptance tests. PostgreSQL tests remain disabled because no M1 write target was authorized. Skips are not counted as passing.

## 25. Implementation Changes

- `src/BuildZync.Application/Identity/Sessions/RefreshSessionRules.cs` — adds required atomic workspace rotation contract and consumes it from the refresh rules.
- `src/BuildZync.Infrastructure/Identity/EfRefreshSessionWorkspace.cs` — new EF adapter; transactionally consumes the old active hash and inserts its successor using the existing table.
- `src/BuildZync.Infrastructure/DependencyInjection/BuildZyncPersistenceRegistration.cs` — registers the refresh workspace with the canonical persistence layer.
- `tests/BuildZync.Application.Tests/M1FoundationTests.cs` — race test now synchronizes within the fake adapter, plus random-token/hash assertions.

No migration, DbContext, model snapshot, API endpoint, token issuer, or frontend change was made.

## 26. Known Issues and Blockers

1. CR-DEV1-03 is open: token lifetime, transport, signing/key management, rotation/reuse response and session-limit policy require owner approval.
2. No production JWT issuer or JWT bearer middleware is configured; issuance gate stays closed.
3. No refresh/logout/session-management HTTP API is implemented; v2.4 descriptions are untyped design entries.
4. The refresh EF adapter compiles, but no live PostgreSQL atomicity/rollback/concurrency test ran.
5. The production `IBuildZyncSessionBoundary` remains `UnconfiguredSessionBoundary`; exact actor/account values are not yet resolved from trusted server state.
6. M1-01 existing-account session handoff, M1-03 Admin MFA, and M1-04 completed onboarding integration are pending.
7. No formal review, merge, PR or acceptance evidence exists.

## 27. M1-02 Acceptance Matrix

| Requirement | Implementation | Unit tests | HTTP tests | DB evidence | Status |
|---|---|---|---|---|---|
| Access-token issuance/validation | Test harness only; production boundary closed | Harness tests | None | N/A | BLOCKED_BY_POLICY |
| Secure refresh generation and hash rule | Application generates 32 random bytes and hashes at rest | M1Foundation tests | None | No persisted test | PARTIAL |
| Atomic refresh rotation | EF transaction and conditional consume implemented | Fake atomic race test | None | Not run | PARTIAL |
| Expiration, account state and version checks | Rule implementation | M1Foundation tests | None | Not run | PARTIAL |
| Refresh reuse policy | Current rules revoke family after detected replay | Unit test only; policy open | None | Not run | BLOCKED_BY_POLICY |
| Logout/revocation | Family rule and EF workspace update | Unit test | No endpoint | Not run | PARTIAL |
| Account/tenant enforcement on authenticated APIs | Deny-by-default primitives only; no bearer middleware | Existing boundary tests | None | None | NOT_VERIFIED |
| API routes and DTOs | Design-register entries only, untyped | None | None | N/A | BLOCKED_BY_CONTRACT |
| M1-01/M1-03/M1-04 handoffs | Abstractions and boundaries exist; no session issuance | Boundary tests | None | None | PARTIAL |

## 28. M1-03 / M1-04 / M1-09 Handoff

| Consumer | Shared interface/state | Ready now | Remaining integration |
|---|---|---|---|
| M1-01 Google OIDC | `GoogleIdentityBindingService` returns canonical linked account outcome, but `Session: null` | Consume verified issuer+subject only within an approved boundary | Session service, policy and approved token handoff |
| M1-03 Admin/MFA | `IAdminMfaVerifier`, `AdminSessionGate`, `IBuildZyncSessionBoundary` | Use shared types for test design only | Server-side MFA provider and approved privileged session policy |
| M1-04 onboarding | `GoogleOnboardingTicket`, `OnboardingService` boundary | Preserve no-session onboarding result | Ticket redemption, account persistence and eligibility decision |
| M1-09 Owner/Contractor clients | API design register lists refresh/sign-out routes | Mock-independent UI work only | Frozen DTO/transport contract, real API, database and client E2E |

The reusable technical types are `ActorContext`, `IBuildZyncSessionBoundary`, `SessionInspection`, `IPermissionHook`, `IRefreshSessionWorkspace`, `AuthSession`, and the existing M1-01 verified identity abstractions. **None currently provides a production-issued session token.** Treat `IBuildZyncSessionBoundary` as a placeholder integration port, not a ready API or claim contract.

## 29. Final Technical Verdict

**M1-02 PARTIALLY VERIFIED — APPROVAL OR INTEGRATION PENDING.** Refresh rules, the EF transaction adapter and offline concurrency behavior are implemented and build verified. Production access JWT issuance, bearer validation, session APIs, trusted authenticated actor resolution, approved policy values, PostgreSQL persistence/concurrency evidence, and M1-01/M1-03/M1-04 integration remain outstanding.

## 30. Git Delivery and Formal Review

Backend work remains uncommitted on `DEV01-M0-M1`. Documentation is prepared on the isolated `docs/m1-02-jwt-sessions` worktree. No files were staged or committed. Reviewer, approval date, contract decision reference, PR and merge SHA: **PENDING**.
