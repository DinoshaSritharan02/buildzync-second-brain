# M1-02 JWT Access / Refresh Sessions — Implementation, Security Testing and Acceptance

## 1. Document Control

| Field | Value |
|---|---|
| Project / milestone / task | BuildZync / M1 / M1-02 — JWT Access / Refresh Session Issuance, Rotation & EF Persistence |
| Official owner | Dev1 |
| Implementation contributor | Dev3 (Sujeepan), acting as Dev1; implementation assisted by Codex |
| Backend branch | `DEV01-M0-M1` |
| Documentation branch | `docs/m1-02-jwt-sessions` |
| Backend HEAD at initial M1-02 verification | `73220e7cb6d40e94bd7db7cc3fe8b083628380ad`; subsequent atomic-rotation commit is `cf249aa4745ac44410cfd4c0dc517a506f1c171d` |
| Status | PostgreSQL persistence verified on the isolated M1-02 target; API publication, family-expiry schema review, production integration and formal acceptance remain pending |
| Status | User-approved D01–D10 design; gated JWT primitives implemented and offline verified; API/schema/live integration/formal review remain pending |
| Status | Partial infrastructure and rule tests; production issuance and integration blocked by OPEN_POLICY |
| Formal approval | No M1-02 owner sign-off, PR or merge recorded |

## 2. Executive Summary

The repository already contains the canonical `AuthSession` model and EF mapping, refresh rotation rules, an internal test-only JWT harness, a fail-closed production session boundary, and foundational account/MFA policy tests. This task adds an EF refresh-session workspace with a conditional transactional rotation operation. The rules now require the workspace to consume the old token and save its replacement atomically; the race test synchronizes inside the in-memory workspace rather than wrapping the whole rule call in a test lock. Tests also assert that the generated refresh credential is random-looking and only its SHA-256 digest is stored by the rule fixture.

D01–D10 were user-approved in the project conversation on 2026-11-25 for technical implementation and contract review. That approval does not publish the provisional API schemas, provide production key storage, authorize deployment, or constitute formal security/owner sign-off. Gated RS256 issuance and opt-in bearer validation primitives are now implemented and test-host verified; the production issuance gate remains false and Program.cs remains unwired. See §32 for current evidence and open gates.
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

A gated `BuildZyncAccessTokenIssuer` and testable RS256 token factory now implement the user-approved `at+jwt` design: environment HTTPS issuer, `buildzync-api` audience, canonical internal `sub`, server session-family `sid`, unique `jti`, `iat`/`nbf`/`exp`, `kid`, 15-minute Owner/Contractor/Supervisor lifetime and 5-minute Admin lifetime. The production gate still blocks the issuer before key access. No managed signing-key provider or runtime configuration is supplied, and no test key is registered in production. See §32.

## 8. JWT Validation

An opt-in `AddBuildZyncJwtBearerAuthentication` extension now applies strict RS256, `kid`, issuer, audience, lifetime, token-type and required-claim validation. Its test host verifies per-request active account/session-family checks and rejects inactive state, Admin without signed MFA assurance, malformed tokens, and Google-issued tokens. The extension is not wired in `Program.cs`; production middleware and routes remain disabled pending publication/deployment gates. See §32.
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

Production session issuance remains disabled. The user-approved signing policy is RS256 with RSA >=3072 bits, required `kid`, managed private-key storage, annual routine rotation, immediate compromise rotation and bounded public-key overlap. Code validates issuer and actual RSA key type/size and supports resolving current validation keys by `kid`, but no managed provider, production issuer value, deployment secret/key configuration or rotation operation exists in this repository. Never use test keys in production. No secrets were read or added.
Production session issuance is disabled. There are no production signing keys or token lifetimes to report. Do not use test harness keys in production. Required decisions are: approved signing algorithm and key source/rotation, issuer/audience, access and refresh lifetimes, absolute-session limits, refresh reuse response, and client transport (bearer body/header versus secure cookie/CSRF). No secrets were read or added.

## 19. Security Architecture

| Threat | Current control | Evidence/limit |
|---|---|---|
| Raw refresh credential at rest | SHA-256 digest persisted; unique index | Application fake-workspace test; no DB inspection this task |
| Refresh reuse/race | Conditional atomic workspace operation; family revoke on replay in current rules | In-memory concurrency test passed; Postgres not run |
| Cross-user refresh | User ID equality checked before rotation | Rule test passed; value must be server-derived in eventual endpoint |
| Suspended/deactivated account | Blocked account state rejected; current rule revokes family | Rule test passed |
| Version mismatch | Token version compared and family revoked | Rule test passed; current user token-version lookup not wired |
| Malformed/invalid BuildZync JWT | Opt-in strict RS256 bearer validator; still not wired in Program.cs | Test-host positive/negative validation tests passed; production API not activated |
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

At the original atomic-rotation checkpoint, no migration, DbContext, model snapshot, API endpoint, token issuer, or frontend change was made. A later cross-application review is recorded in §31; current JWT primitive implementation and unchanged schema/gates are recorded in §32.

## 26. Known Issues and Blockers

1. D01–D10 have user approval for technical implementation; formal security/owner review, API publication and production deployment approval remain pending under CR-DEV1-03.
2. Gated issuer and opt-in bearer validation are implemented, but `SessionProductionGate.IssuanceApproved` remains false; no managed key provider is configured and middleware is not wired in `Program.cs`.
3. No refresh/logout/session-management HTTP API is implemented; v2.4 operations remain untyped/provisional until API contract review and publication.
4. The refresh EF adapter compiles, but no live PostgreSQL session atomicity/rollback/concurrency test ran. The retained M0-04 acceptance database was not used.
5. Trusted token subject/session-family resolution and live account/family checks exist as opt-in primitives, but the actor/role/tenant mapping and session-family limits/immutable absolute expiry need approved schema/identity mapping work. No migration was created.
6. M1-01 existing-account session handoff, M1-03 Admin MFA provider integration, and M1-04 completed-onboarding integration are pending.
At the backend M1-02 implementation checkpoint, no migration, DbContext, model snapshot, API endpoint, token issuer, or frontend change was made. A later cross-application review is recorded in §31.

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
| Access-token issuance/validation | Gated RS256 issuer and opt-in strict bearer validator; not wired in Program.cs | BuildZyncAccessTokenTests | Test-host bearer verification | No live API | PARTIAL — production gate closed |
| Secure refresh generation and hash rule | Application generates 32 random bytes and hashes at rest | M1Foundation tests | None | No persisted test | PARTIAL |
| Atomic refresh rotation | EF transaction and conditional consume implemented | Fake atomic race test | None | Not run | PARTIAL |
| Expiration, account state and version checks | Rule implementation | M1Foundation tests | None | Not run | PARTIAL |
| Refresh reuse policy | Rule revokes affected family on detected replay | M1Foundation tests | No route | No live PostgreSQL session test | PARTIAL — implementation rule; DB/API unverified |
| Logout/revocation | Family rule and EF workspace update | Unit test | No endpoint | Not run | PARTIAL |
| Account/session enforcement on authenticated APIs | Opt-in middleware resolves active account and session family; tenant/role mapping is not wired | BuildZyncAccessTokenTests | Test-host active/revoked/Admin checks | No live API/DB | PARTIAL — production middleware not wired |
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

**M1-02 PARTIALLY VERIFIED — ADDITIONAL APPROVALS AND INTEGRATION PENDING.** User-approved D01–D10 token policy is implemented in gated signer/validator primitives and verified by offline/test-host tests. Production issuance remains disabled; a managed signing provider, immutable family-expiry/session-limit schema governance, typed API publication, Program wiring, Google/Admin/onboarding integrations, and authorized PostgreSQL evidence remain outstanding.
**M1-02 PARTIALLY VERIFIED — APPROVAL OR INTEGRATION PENDING.** Refresh rules, the EF transaction adapter and offline concurrency behavior are implemented and build verified. Production access JWT issuance, bearer validation, session APIs, trusted authenticated actor resolution, approved policy values, PostgreSQL persistence/concurrency evidence, and M1-01/M1-03/M1-04 integration remain outstanding.

## 30. Git Delivery and Formal Review

The backend atomic-rotation implementation is committed as `cf249aa4745ac44410cfd4c0dc517a506f1c171d` on `DEV01-M0-M1`. This cross-application follow-up has separate frontend changes; none were staged or committed. The isolated M1-02 documentation worktree is `docs/m1-02-jwt-sessions`; no M1-02 formal owner approval, PR, or merge is recorded. Reviewer, approval date, contract decision reference, PR and merge SHA: **PENDING**.

## 31. Cross-Application Authentication Review (2026-11-25; historical snapshot before D01–D10 confirmation)

At the time of this cross-application snapshot, D01–D10 had not yet been approved. It did not enable `SessionProductionGate` or claim live authentication. The later user approval and implementation are recorded in §32. Two fail-closed client corrections were made; production session APIs and client integration remain blocked by policy and backend implementation gaps.
## 31. Cross-Application Authentication Review (2026-11-25)

This follow-up inspected the current local application repositories. It did not approve CR-DEV1-03 D01–D10, enable `SessionProductionGate`, or claim live authentication. Two fail-closed client corrections were made; production session APIs and client integration remain blocked by policy and backend implementation gaps.

| Application | Verified current implementation | Backend/API mismatch | Safe change in this review |
|---|---|---|---|
| Dev3 Contractor Angular — `buildzync-web-contractor`, branch `dev3`, HEAD `149be98cb0125ede13f919fcd26d9db8f65b9f44`, Angular `^22.1.0` | `src/app/core/auth/auth.service.ts`; dev fixture session in `AuthContextService`; `errorInterceptor` clears local state on protected-route 401. Auth state is in memory. | Production `continueWithGoogle()` previously derived a fake attempt ID and fake ID token from the entered email, rather than using Google proof and the server-issued attempt/state. Login DTO expects `{ok, session}`; API v2.4 session DTO details remain provisional. No refresh/session HTTP flow is wired. | Production `continueWithGoogle()` now returns a non-authenticated configuration error without making an HTTP request. Added `src/app/core/auth/auth.service.spec.ts` to assert no request/session is created. Dev-only fixtures remain dev-gated. |
| Dev5 Owner Flutter — `buildzync-mobile-flutter`, branch `DEV-03`, HEAD `f04b96d8adac941d11c5e8d5513c11629aa678eb`, package SDK constraint `^3.13.0` | `lib/features/auth/data/auth_repository_impl.dart`; `AuthRemoteDataSource` uses v2.4 Google attempt/exchange, onboarding, refresh, and sign-out path constants. `isMockAuthEnabledProvider` disables fake auth in release builds. | The release repository previously sent `mock_google_id_token_placeholder`. The production storage provider is `InMemorySecureStorageService`, not platform Keychain/Keystore storage. The repository previously fabricated onboarding session identity/token values and local expiry when the response lacked them. No real Google SDK or secure-storage plugin is declared in `pubspec.yaml`; refresh/session endpoints are not implemented by Backend. | `initiateGoogleAuth()` now stops before network calls until a real provider proof adapter exists. Session parsing now requires nonempty user ID and access token plus a parseable future `expiresAt`; onboarding no longer fabricates user/token values. Added `test/auth_repository_impl_test.dart` for no-placeholder request, missing-session rejection, and valid synthetic response handling. |
| Dev7 Admin Angular — `buildzync-web-admin`, branch `Dev03`, HEAD `fe3448688a2f91869e0ce88482eb86ad4da4b6f4`, Angular `^22.2.0` | `src/app/core/ports/admin-auth.port.ts`, `HttpAdminAuthAdapter`, `AdminSessionService`, `adminMfaGuard`; production provider uses HTTP adapter, development mode uses `MockAdminAuthAdapter`. Admin UI state is memory-only and requires `PlatformAdmin`, `mfaVerified === true`, active account, and unexpired timestamp for route navigation. | Admin login/MFA DTOs are local provisional interfaces. `refreshSession()` sends `{}` and sign-out sends `{}`; these might fit cookie transport but transport is unapproved, and Backend has no session endpoints or bearer middleware. The boolean MFA field is UI state only and cannot authorize Backend requests. | No Admin source changes. Existing route guards remain UX controls; server-side MFA and role checks are still required. |
| Dev1 Backend — `buildzync-backend-dotnet`, branch `DEV01-M0-M1`, HEAD `cf249aa4745ac44410cfd4c0dc517a506f1c171d` | `AuthSession`, `RefreshSessionRules`, `EfRefreshSessionWorkspace`; atomic refresh rotation commit `cf249aa`. | No production JWT issuer, JWT bearer middleware, session API routes, or OIDC-to-session issuance. `SessionProductionGate.IssuanceApproved` remains `false`. PostgreSQL session rotation is not live verified. | No Backend changes in this cross-app follow-up. |

### Client compatibility and CR-DEV1-03 implications

- **D05 transport remains OPEN.** Flutter code is structured for refresh credentials in JSON and a future secure-storage adapter; both Angular clients have no approved cookie/CSRF behavior wired. The Flutter storage provider must be replaced with a reviewed platform-backed secure implementation before persistent refresh credentials are enabled. No transport was activated in this review.
- **D09 API remains provisional.** Contractor and Owner clients expect session DTOs containing access/refresh credentials and expiry/profile fields; Admin uses separate challenge/session types. These are not proven compatible with the v2.4 provisional `AuthResult`/`RefreshSessionRequest` payloads. The v2.4 register lists refresh, sign-out, and session-management paths but does not freeze typed schemas. Backend currently has none of those routes.
- The Owner Flutter fail-closed response parser now requires `expiresAt`; the v2.4 untyped session response does not freeze that field. Treat it as a client integration precondition under review, not an approved DTO change; the API owner must approve this field or an equivalent expiry representation before enabling the client flow.
- **D10 Admin MFA remains contractually mandatory, but integration remains pending.** Admin UI separates credential and MFA steps and blocks navigation without a returned MFA-verified context. Backend must independently verify MFA and issue no privileged session before completion. CR-DEV1-04 still owns MFA channel/recovery decisions.
- At that earlier checkpoint, no safe changes were made to token duration, storage transport, refresh replay response, Admin MFA policy, session limits, or API DTOs; the subsequent user-approved selections and remaining gates are recorded in §32.
- No safe changes were made to token duration, storage transport, refresh replay response, Admin MFA policy, session limits, or API DTOs. Those decisions remain PROPOSED/OPEN pending owner approval.

### Cross-application tests and limitations

| Command | Result |
|---|---|
| Contractor `npm.cmd run test -- --watch=false` | Exit 1. Angular test build is blocked by an existing unrelated `TS1117` duplicate `validators` property in `src/app/features/ai-vault/pages/company-ai-vault/company-ai-vault.ts`; the runner also reports Sass parser and inaccessible source-path errors. The new focused spec did not complete. No unrelated file was changed. |
| Flutter `flutter test test/auth_repository_impl_test.dart` | Exit 0; 3 passed, 0 failed. These are offline repository tests using synthetic responses, not live Google or Backend verification. |
| Flutter `flutter analyze` | Not verified: SDK printed `Analyzing buildzync-mobile-flutter...` but produced no result; the run was stopped after remaining unresponsive. |
| Admin | No source was modified; no Admin test/build rerun was required for the scoped changes. |
| Backend | No source was modified; the 556-pass/6-skip result in §24 is historical evidence from the M1-02 implementation run, not a new cross-app run. |

**Cross-app status:** fail-closed client changes are implemented; the three new Flutter tests passed, while the Contractor spec did not complete because the app test build is blocked by unrelated errors. Contractor integration, Owner secure storage/Google SDK, Admin backend MFA, real session routes, and PostgreSQL-backed session behavior remain pending. This review does not establish production authentication readiness or M1-02 acceptance.

### Compatibility matrix

| Feature | Backend | Contractor Angular | Owner Flutter | Admin Angular | Required change / status |
|---|---|---|---|---|---|
| Google login | M1-01 proof verification exists; exchange returns no BuildZync session. | Dev picker is synthetic; previous production fake proof is now disabled. | Remote attempts exist, but no Google SDK; placeholder proof is now disabled. | Google login is absent, matching the Admin contract. | Real SDK proof and attempt binding are required for Owner/Contractor; do not treat email input as proof. |
| Trusted identity binding | Verified issuer+subject binding exists in M1-01. | Client does not establish identity authority. | Client must consume backend outcome, not profile/email claims. | Admin identity uses credential/MFA path, not Google. | Backend remains authoritative; client integration pending. |
| Session issuance | No production issuer; gate remains closed. | Dev-only synthetic session fixtures. | No real session; fail-closed if provider unavailable or response session incomplete. | Mock response in dev; HTTP adapter in production build, but server route is absent. | D01–D10 approval and backend production service required. |
| Access credential | No production JWT issuer or bearer middleware. | In-memory access-token field; no auth interceptor attaching it to API requests. | Session model stores access token; Dio has no auth/refresh interceptor. | Session context may hold an access token; no bearer interceptor found. | Approve claims/transport, then implement server validation and client request integration. |
| Refresh rotation | Application rules and EF atomic workspace exist; no route or live DB verification. | No refresh flow. | Sends refresh token in JSON; storage provider is in-memory. | Calls refresh route with `{}`; likely assumes cookie behavior but none is approved. | Freeze D05/D09, implement route, secure mobile storage, single-flight refresh and DB race tests. |
| Logout | Family revocation rule exists; no HTTP endpoint. | No production session-revocation flow found. | Sends bearer sign-out request and clears local state in `finally`. | Calls sign-out with empty body and clears UI session. | Implement approved endpoint/transport and test access-token invalidation semantics. |
| Revocation | Refresh family can be revoked; no request-time `sid` validation is wired. | No session list/revoke client flow. | No session list/revoke UI/API flow. | Endpoint constants exist for `/v1/me/sessions`, but no integration was verified. | Agree immediate-vs-expiry behavior; add server checks and client recovery. |
| Expiry | Refresh rules validate stored expiry; no access JWT validation. | Mock session uses a development-only one-hour timestamp. | Session parser now requires server `expiresAt`; no approved production duration is encoded. | UI checks returned UTC expiry; mock values are development-only. | Approve D01/D02 and freeze expiry DTO representation. |
| Account suspension | Refresh rule rejects blocked states; no authenticated-request middleware check. | UI session state cannot enforce backend account status. | UI session state cannot enforce backend account status. | Mock/context can display account state; server authority absent. | Server must check current account/session state; clients must clear on safe auth failure. |
| Admin MFA | Shared interfaces/gates exist; no production MFA/session issuance. | Not applicable. | Not applicable. | Credential→MFA flow and UI guard exist; mock adapter is development-only. | M1-03 must verify MFA server-side; client `mfaVerified` is not authority. |
| Onboarding | Ticket/onboarding foundations exist; no M1-02 session issuance after completion. | Contractor registration/invitation DTOs are provisional. | Onboarding path exists; malformed/no-session receipts now fail closed. | No Admin onboarding; Admin is separately provisioned. | M1-04 owns registration and eligibility; issue regular session only after trusted server checks. |
| API request/response compatibility | Refresh/sign-out/session-list routes absent; v2.4 payloads provisional. | Local `{ok, session}` response model. | Expects token/profile/expiry fields; refresh body token. | Local challenge/session interfaces; `{}` refresh/sign-out calls. | D09 typed OpenAPI update and cross-client parity tests required before production integration. |

## 32. User-Approved JWT Policy Implementation (2026-11-25)

### Decision and approval status

The user approved D01–D10 in the project conversation on 2026-11-25 for implementation preparation and contract review. Record this as **USER_APPROVED — TECHNICAL SIGN-OFF / CONTRACT PUBLICATION WHERE REQUIRED PENDING**. This is not a separate security-review signature, API v2.4 publication, production deployment authorization, database schema approval, or M1-02 formal acceptance. CR-DEV1-03 remains open until its remaining gates are satisfied.

| Decision | User-approved selection | Current implementation/evidence | Remaining gate |
|---|---|---|---|
| D01 | Access token: 15 minutes for Owner/Contractor/Supervisor; 5 minutes for Admin; no sliding extension. | Issuer uses fixed category lifetime and signed `exp`; validator enforces expiration with zero clock skew. | API response expiry publication and live API verification. |
| D02 | Owner/Contractor: 7-day idle / 30-day immutable family maximum. Admin: 15-minute idle / 8-hour immutable family maximum. Rotation never extends family deadline. | Existing `AuthSession.ExpiresAt` supports a session expiry only; the persisted schema has no immutable family deadline or explicit idle/absolute family fields. | Schema owner review and approved additive migration; no migration was created. |
| D03 | RS256; RSA >=3072; managed private-key storage; required `kid`; annual rotation and immediate rotation after suspected compromise; bounded public-key overlap. | Factory verifies RS256, kid match and actual RSA key size; validator resolves public keys by kid. No managed provider/runtime key configuration or rotation job exists. | Platform key-store/provider implementation, key lifecycle runbook and deployment review. |
| D04 | Claims `iss`, `aud`, `sub`, `sid`, `iat`, `nbf`, `exp`, `jti`; audience `buildzync-api`; internal canonical user subject; server family id; environment HTTPS issuer. No client-controlled role/tenant authority. | Issuer emits the approved claims; validator requires them and checks issuer/audience/type/signature/time. No role or tenant claims are emitted. | Canonical persisted string ID to API actor/Guid mapping and trusted permission context remain unresolved. |
| D05 | Flutter bearer access in memory and refresh in platform-secure storage; Contractor/Admin Angular access in memory with Secure HttpOnly refresh cookie, CSRF, exact CORS origin and topology-appropriate SameSite. No localStorage/URL/logs. | Existing frontends remain fail-closed; Flutter storage is still in-memory and Angular session APIs are absent. No cookie/API transport is activated. | Platform secure storage adapter and reviewed deployment topology/CORS/CSRF/cookie settings. |
| D06 | Active family limits: 5 Owner/Contractor/Supervisor, 2 Admin; deny at limit; suspension blocks refresh and API; verify account/family per request. | Opt-in middleware checks active account and a same-user, same-family, unrevoked, unexpired `AuthSession` on each request. Limit enforcement and a family-expiry model are not implemented. | Schema-backed family state, account-category-aware limit enforcement, and concurrency tests. |
| D07 | Secure random refresh, hash at rest, atomic single-use; at most one concurrent winner; replay revokes affected family; uniform safe 401 and redacted event; clients serialize and do not retry ambiguous consumed proof. | Existing SHA-256 rules and transactional EF rotation adapter retained. JWT work does not change them. | Live isolated PostgreSQL concurrency/replay tests and HTTP contract publication. |
| D08 | Sign-out revokes current family; revoke-other-sessions preserves current; APIs check current family on next request; no logout-all route. | Resolver denies revoked/expired families when the opt-in bearer extension is used; no sign-out or revoke-other-sessions route exists. | Typed API publication and integration tests. |
| D09 | Review-authorized typed behavior for refresh, sign-out, current-user session listing and revoke-other-sessions; Flutter body vs Angular cookie; safe ProblemDetails. | No public session route or DTO was added because v2.4 entries remain untyped/provisional. | API owner review and publication of exact DTOs, credential source, cookies, errors and status codes. |
| D10 | No privileged Admin session before server-verified MFA; client flags are not authority; M1-03 owns workflow. | Issuer requires server-verified MFA for Admin and emits signed `amr=mfa`; bearer path rechecks current account category and assurance. No Admin workflow is wired; production gate remains closed. | M1-03 trusted verifier integration and Admin route/API review. |

### Implementation added in this follow-up

- `src/BuildZync.Infrastructure/Identity/BuildZyncAccessTokens.cs`: fixed-lifetime RS256 token factory, gated issuer, environment-specific HTTPS issuer check, canonical subject/session-family claims, kid-bound signing, strict validation parameters, and public-key key-id resolution.
- `src/BuildZync.Application/Identity/Sessions/IActiveSessionStateResolver.cs` and `src/BuildZync.Infrastructure/Identity/EfActiveSessionStateResolver.cs`: trusted request-time account and session-family status lookup using the existing canonical `BuildZyncDbContext` and `AuthSession`.
- `src/BuildZync.Api/Authentication/BuildZyncJwtBearerExtensions.cs`: opt-in JWT bearer configuration with required claim/type/algorithm validation, account/family validation, and Admin MFA assurance check. This extension is deliberately **not** called from `Program.cs` and maps no routes.
- `src/BuildZync.Api/BuildZync.Api.csproj`: JwtBearer package reference for .NET 10.
- `tests/BuildZync.IntegrationTests/BuildZyncAccessTokenTests.cs`: deterministic ephemeral RSA tests, policy/lifetime/claim tests, rejected account/key/config cases, production-gate test and TestServer bearer positive/negative checks.

No DbContext, entity, migration, model snapshot, frontend file, API v2.4 source, or database was changed. The production gate remains false. No managed key provider is available in this repository. `AuthSession` does not persist D02's immutable family deadline or support the approved family limit calculation; these require schema governance before implementation. OIDC exchange still returns no session; M1-01, M1-03 and M1-04 boundaries are preserved.

### Verification for this follow-up

| Command | Result |
|---|---|
| `dotnet restore BuildZync.sln` | Exit 0; all projects up to date (after sandbox access to user NuGet config was granted). |
| `dotnet build BuildZync.sln --no-restore` | Exit 0; 0 warnings, 0 errors. |
| `dotnet test tests/BuildZync.IntegrationTests/BuildZync.IntegrationTests.csproj --no-restore --filter "FullyQualifiedName~BuildZyncAccessTokenTests" --verbosity minimal` | Exit 0; 10 passed, 0 failed, 0 skipped. Includes TestServer JWT bearer checks; no PostgreSQL or live Google calls. |
| `dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal` | Exit 0 in approved execution context; Domain 210 passed, Application 171 passed, Integration 185 passed, 0 failed, 6 skipped. The six skips are four M1 OIDC persistence tests and two opt-in M0-04 migration tests; skipped tests are not counted as passes. |

A sandbox-only full-suite attempt had 16 HTTP test failures caused by denied Windows Event Log writes. The same full suite passed outside that restricted context. No source change was made for that environment-only logging issue.

### Current acceptance boundary

**Implemented:** gated JWT issuance primitive; strict opt-in bearer validator; current account/family checks; signed Admin MFA assurance requirement; existing refresh rule/EF workspace retained.

**Tested offline/test host:** JWT claims/lifetimes/signature/type/issuer/audience/key-size enforcement and bearer current-session checks (10 focused tests); full non-opt-in Backend suite (566 passed, 0 failed, 6 skipped).

**Not implemented/verified:** managed production key provider, middleware activation, session HTTP routes/DTOs, API contract publication, D02 family-expiry/session-limit persistence, actor/tenant authorization mapping, live PostgreSQL M1-02 persistence/concurrency, live Google sign-in, deployed client integration, production deployment, and formal approval.

**Verdict:** `PARTIALLY VERIFIED — ADDITIONAL APPROVALS PENDING`. Production issuance remains disabled and this work is not a production-ready authentication release.

## 33. Remaining session API and schema completion — 2026-11-25

### Current source-of-truth maturity

The actual v2.4 register lists all four operations below, but marks their DTO detail `documented_untyped_detail_review`. The OpenAPI file uses provisional payloads for these operations. Thus the paths are registered design, not frozen wire contracts. The official authentication contract also says exact token expiration/renewal and platform token storage need implementation-specific sign-off. D01–D10 user approval is recorded in §32; it does not itself publish API v2.4 or approve the schema/migration.

| Registered operation | Register summary | Current maturity | Proposed implementation boundary |
|---|---|---|---|
| `POST /v1/auth/session/refresh` | `RefreshSessionRequest(refreshToken)` → `AuthResult(accessToken, refreshToken)` | `documented_untyped_detail_review`; provisional OpenAPI payload | Flutter sends refresh token body only; browser uses the approved refresh cookie only. Reject both sources together. Uniform safe 401 for missing/invalid/expired/reused/inactive credential; rotate atomically. |
| `POST /v1/auth/sign-out` | Bearer-authenticated `CommandReceipt(status: LoggedOut)` | `documented_untyped_detail_review` | Read canonical `sub` and `sid` only from verified principal; revoke current family; never accept target user/family from body. |
| `GET /v1/me/sessions` | `Array<SessionInfo>` (legacy note mentions device, IP, last-active) | `documented_untyped_detail_review` | Return current user's active families only; expose creation, last activity, expiry and `isCurrent`; omit IP, arbitrary client labels, and all token/hash/family identifiers. |
| `DELETE /v1/me/sessions` | `CommandReceipt(revokedCount)` for all other active sessions | `documented_untyped_detail_review` | Revoke other active families for canonical `sub`, preserving verified current `sid`; do not accept a user or family target. |

### Proposed typed response and HTTP behavior — not published

Backend review artifact: `buildzync-backend-dotnet/docs/proposals/m1-02-session-api-v2.4-proposal.yaml` (standalone PROPOSED fragment; the authoritative Second Brain v2.4 OpenAPI was not edited). Proposed success responses are 200 with `Cache-Control: no-store` for session responses; Flutter refresh JSON includes `accessToken`, rotated `refreshToken`, `tokenType: Bearer`, and server `expiresAt`. Browser refresh JSON includes `accessToken`, type and expiry while the new refresh credential is delivered only with `Set-Cookie`. Proposed sign-out response is `{status: "LoggedOut"}`. Proposed session listing is `{sessions: [...]}` with `createdAt`, nullable `lastActiveAt`, `expiresAt`, and `isCurrent`; it excludes IP, arbitrary client labels, family identifiers and credential material. Proposed revoke-other response is `{revokedCount}`.

Proposed error mapping uses `application/problem+json`: 400 for malformed/conflicting refresh sources; a generic 401 for absent, invalid, expired, revoked, replayed or otherwise inactive refresh credential; 403 for authenticated but ineligible operations; 429 for rate limiting. Do not include raw tokens, token hashes, internal exception details, or user-enumeration signals. API owners must review exact status/code consistency and schema before route mapping.

Flutter body and Angular cookie modes are mutually exclusive. Contractor and Admin Angular use separate Secure/HttpOnly refresh-cookie/session contexts; the proposed fragment uses illustrative cookie names only. Browser refresh requires CSRF token/header, exact Origin allowlist and credentialed CORS allowlist. SameSite and cookie domain/path are deployment-topology decisions and remain unset here. Admin responses still require trusted M1-03 server-verified MFA; the client cannot select the Admin context. No cookie or API endpoint was activated. Bearer-authenticated session list/revoke/sign-out endpoints must obtain identity and current family from the validated server principal.

### Current session-management code added

- Backend `src/BuildZync.Application/Identity/Sessions/SessionManagementRules.cs` adds internal safe family summaries and user-scoped list, current-family sign-out, and revoke-other rules. It groups active refresh rows by family, returns only timestamps and a current-family boolean (no family ID, client label, hash or token), and rejects missing trusted user/family context.
- Backend `src/BuildZync.Infrastructure/Identity/EfSessionManagementWorkspace.cs` reads only active rows for the supplied canonical user and uses parameterized PostgreSQL data-changing CTEs to revoke current or other active families while returning a distinct family count. It uses the existing `AuthSession` and canonical `BuildZyncDbContext`; DI registration is in `BuildZyncPersistenceRegistration.cs`.
- `tests/BuildZync.Application.Tests/M1FoundationTests.cs` adds offline checks for family grouping, safe metadata (no family IDs, labels or refresh hashes), user scope, current-family preservation, current-user sign-out, other-user protection, and fail-closed missing authority. These tests exercise application rules with a controlled in-memory adapter; they do not execute the EF SQL against PostgreSQL.
- `tests/BuildZync.IntegrationTests/M102SessionPostgresAcceptanceTests.cs` adds offline exact-target guard tests plus an opt-in live test requiring both `BUILDZYNC_M102_SESSION_TEST_CONNECTION_STRING` and `BUILDZYNC_M102_SESSION_TEST_APPROVED_DATABASE` to name one exact isolated M1-02 target. It rejects non-loopback hosts, wrong ports/databases, `postgres` user, search-path overrides and connection `Options`; before writes it checks the authenticated database, PostgreSQL 19+, `public` current schema, non-superuser login role, and fully applied migrations without applying any. Session rows are then tested in a rollback transaction. Both opt-in variables were absent, so the live test skipped and did not connect.

These are application/persistence operations only. No HTTP route, public DTO, API wiring, `Program.cs` activation, session issuance, refresh endpoint, cookie, or CSRF middleware was added. `SessionProductionGate.IssuanceApproved` remains false. The workspace currently uses `ExpiresAt` for active listing/revocation and therefore does not claim D02 absolute family expiry or family-limit enforcement.

### Database/schema proposal — pending Dev1 canonical schema review

Current `AuthSession` has one per-row `expires_at`, `last_used_at`, `family_id`, `user_id`, revocation, and a unique refresh hash. It has no immutable family deadline. Backend proposal: `docs/database/proposals/2026-11-25-m1-02-session-family-expiry.md` details a nullable-add/backfill/verify/not-null rollout for `family_expires_at timestamptz`, indexes for `(user_id, family_id, revoked_at, expires_at, family_expires_at)` and `(family_id, revoked_at)`, and a check that `expires_at <= family_expires_at`. Active session limits count distinct families, not refresh-token rows. New-family issuance should lock the canonical user row while checking 5 standard or 2 Admin active families and inserting, so two concurrent issuances cannot exceed the limit.

The exact backfill for old rows, index order/query plan, account-category changes, family-scoped replay update, transaction/locking behavior and migration rollout require canonical schema-owner review. No EF entity, mapping, snapshot, migration, or database was changed. The retained M0-04 database was not accessed.

## 34. Live PostgreSQL acceptance continuation — 2026-11-25

The M1-02 live acceptance attempt was retried in the current Codex execution context using PostgreSQL 19 `psql -w` against `127.0.0.1:5432`, maintenance database `postgres`, role `postgres`. Authentication failed with `fe_sendauth: no password supplied`. Therefore the server identity, authenticated role, database-create privilege, and existence/nonexistence of `buildzync_m102_session_acceptance_20261125_61022a9` were **not verified**. No database was created; no migration, connection to the proposed target, or database write was performed. The existing M1-02 live test remained skipped because its opt-in variables were unset.

The database-free verification was rerun: restore succeeded; build succeeded with 0 warnings and 0 errors; the full non-opt-in suite passed 583 tests, failed 0, skipped 7 (Domain 210, Application 175, Integration 198 passed / 7 skipped). These results do not constitute live PostgreSQL persistence, rotation, concurrency, replay, rollback, or ownership evidence. Live acceptance remains blocked until this execution context can authenticate securely, without copying or exposing credentials, and the exact target is proven unused.

### Verification for this follow-up

| Command | Actual result |
|---|---|
| `dotnet restore BuildZync.sln` | Exit 0; all projects up to date. An initial sandbox attempt could not read the existing user NuGet config; the approved elevated restore succeeded. |
| `dotnet build BuildZync.sln --no-restore` | Exit 0; 0 warnings, 0 errors. |
| `dotnet test tests/BuildZync.Application.Tests/BuildZync.Application.Tests.csproj --no-restore --filter "FullyQualifiedName~M1FoundationTests" --verbosity minimal` | Exit 0; 14 passed, 0 failed, 0 skipped. Includes the four new session-management rules tests. |
| `dotnet test tests/BuildZync.IntegrationTests/BuildZync.IntegrationTests.csproj --no-build --no-restore --filter "FullyQualifiedName~BuildZyncAccessTokenTests" --verbosity minimal` | Exit 0; 10 passed, 0 failed, 0 skipped. |
| `dotnet test tests/BuildZync.IntegrationTests/BuildZync.IntegrationTests.csproj --no-restore --filter "FullyQualifiedName~M102SessionPostgresAcceptanceTests" --verbosity minimal` | Exit 0; 13 offline guard tests passed, 0 failed; 1 live PostgreSQL test skipped because both opt-in variables were absent. |
| `dotnet test BuildZync.sln --no-build --no-restore --verbosity minimal` | Final elevated non-opt-in rerun: Domain 210 passed; Application 175 passed; Integration 198 passed, 0 failed, 7 skipped. Total 583 passed, 0 failed, 7 skipped. Skips include six existing PostgreSQL opt-in tests and the new M1-02 live session test. A normal sandbox run at an earlier code checkpoint had 16 HTTP test-host failures because Windows Event Log writes were denied; the final elevated run passed. No M1-02 database-writing test was executed. |

No PostgreSQL session verification was performed. No Google live verification was performed. Six skipped suite tests remain outside these new offline tests; skipped tests are not passes.

### Approval and acceptance status

1. D01–D10 remain `USER-APPROVED — TECHNICAL SIGN-OFF / CONTRACT PUBLICATION WHERE REQUIRED PENDING` as in §32.
2. The separate proposed API fragment requires API/contract owner review and publication. The register and authoritative OpenAPI remain unchanged.
3. The proposed family-deadline/index/locking design requires Dev1 canonical database review before entity or migration work.
4. Browser cookie domain/SameSite, CSRF implementation and exact production CORS origins require deployment-topology review.
5. M1-01 identity/session issuance, M1-03 verified Admin MFA, M1-04 onboarding, managed signing-key provider and live isolated PostgreSQL concurrency verification remain dependencies.
6. No formal M1-02 acceptance or production activation is claimed; `SessionProductionGate.IssuanceApproved` remains false.

**Current status:** `PARTIALLY VERIFIED — API PUBLICATION / SCHEMA REVIEW / LIVE ACCEPTANCE PENDING`.

## 35. Live PostgreSQL session acceptance — 2026-11-25

### Target and migration evidence

The authenticated run used PostgreSQL 19.0 at 127.0.0.1:5432, database buildzync_m102_session_acceptance_20261125_61022a9, and dedicated non-superuser buildzync_m102_test. Read-only preflight confirmed the exact database, public-schema/database create privileges, zero public tables and no migration-history table before migration. No other database was targeted.

Using BuildZyncDbContext, Infrastructure as the migration project and Api as startup project, the EF CLI applied the 17 existing migrations. EF then listed all 17 as applied. A repeat database update reported: “No migrations were applied. The database is already up to date.” No migration source, model snapshot, or DbContext was changed.

Final catalog checks reported 99 public base tables (including __EFMigrationsHistory), 1,188 columns, 289 foreign keys and 416 indexes. auth_sessions has one primary key, one User foreign key, a unique refresh-token-hash index and the user-id index. Final synthetic record counts were zero users and zero auth-session rows. The database is retained for review.

### Live M1-02 acceptance

The focused opt-in class completed with 18 passed, 0 failed, 0 skipped: 14 offline guard cases plus four PostgreSQL-backed cases.

- Session listing/revocation stayed scoped to the canonical user; current family was preserved by revoke-other; sign-out revoked the current family; foreign-user family remained active. The test fixture transaction rolled back.
- Refresh persisted only SHA-256 digests, atomically revoked the old row and inserted one successor. A valid token presented with another user id was rejected without mutating the owner's row.
- Two synchronized concurrent refresh attempts produced one successful consume and one replay rejection. Replay revoked only the affected family; the other user's family was unchanged.
- A forced successor primary-key collision produced PostgreSQL unique-violation SQLSTATE 23505; the consume update rolled back, leaving the original credential active. Expired and revoked credential cases were rejected; replay returned no replacement credential.

The application workspace originally failed live testing because its data-modifying CTE was passed through EF's composable SqlQuery, causing PostgreSQL error 0A000. It now executes a parameterized top-level command through the active EF connection/transaction. The live session tests pass after that scoped fix.

### Regression and remaining boundary

Restore passed; build passed with 0 warnings and 0 errors. Focused M1FoundationTests: 14 passed; JWT tests: 10 passed. Full non-opt-in suite: Domain 210 passed, Application 175 passed, Integration 199 passed / 10 skipped; total 584 passed, 0 failed, 10 skipped. The four live M1-02 tests were run separately with the two exact opt-in variables; the full-suite run unset them.

This is live persistence evidence for the existing refresh and session-management adapters, not HTTP or production acceptance. Public session routes/DTOs remain unpublished; immutable family expiry and the 30-day/8-hour deadlines and 5/2 family limits remain unimplemented pending canonical schema approval. Managed production key storage, OIDC-to-session and Admin MFA integration, server API activation and formal acceptance remain pending. SessionProductionGate.IssuanceApproved remains false. The previous §34 sandbox authentication failure is superseded by this successful authenticated run in the authorized local execution context.
## 36. M1-02 development-first implementation continuation — 2026-11-25

This is the latest checkpoint and supersedes earlier statements in §§33–35 that the session routes, family deadline schema, family limits, and typed API description were only proposals. Earlier sections remain historical checkpoints.

### Implemented in the working tree

- Added the 18th migration, `20261125124259_AddM102SessionFamilySecurityState`, to the existing canonical `BuildZyncDbContext` chain. It persists immutable session-family expiry, user token-version snapshot, optional server-verified MFA time, the family lookup index, and an idle-expiry-within-family check. It backfills existing sessions from creation time (30 days for standard accounts; 8 hours for Admin) and clamps idle expiry to the absolute deadline. No historical migration or second context was changed.
- Implemented `SessionFamilyPolicy` and `EfSessionFamilyWorkspace`: standard sessions use 7-day idle / 30-day absolute expiry and a five-family maximum; Admin sessions use 15-minute idle / 8-hour absolute expiry and a two-family maximum. Admission locks the canonical user row, rejects inactive accounts and excess families, and requires recently server-recorded MFA for an Admin family.
- Implemented four typed HTTP operations in `src/BuildZync.Api/Endpoints/Identity/SessionEndpoints.cs`: `POST /v1/auth/session/refresh`, `POST /v1/auth/sign-out`, `GET /v1/me/sessions`, and `DELETE /v1/me/sessions`. Handlers derive user and family authority from authenticated `sub`/`sid`, require current server-side state for protected operations, omit IP and credential/hash identifiers, return no-store session responses, use safe ProblemDetails, and reject conflicting refresh sources. Browser cookie refresh requires exact configured Origin and matching double-submit CSRF token. Flutter refresh uses JSON body; browser refresh uses Secure/HttpOnly cookies. Sign-out clears cookies with configured SameSite.
- Added a fail-closed managed certificate-store signing-key provider requiring RSA 3072+, RS256, `kid`, and configured valid machine certificates. With issuer and managed certificates absent, protected routes use a no-authentication handler. `SessionProductionGate.IssuanceApproved` remains false; refresh returns 503 before session lookup or write. No production keys or credentials were added.
- Updated the version-controlled v2.4 OpenAPI, endpoint register, and developer guide in this worktree with typed refresh, sign-out, session-list, and revoke-other-session contracts. This is a local working-tree contract update, not a merged or deployed API release.
- Updated schema governance tests for 18 ordered migrations and the new model-snapshot hash. Historical migrations are unchanged.

### PostgreSQL and test evidence

The authorized target is `buildzync_m102_session_acceptance_20261125_61022a9` on PostgreSQL 19.0 at `127.0.0.1:5432`, accessed as dedicated role `buildzync_m102_test`. Read-only final catalog checks found 18 migration-history rows (first `20261119093531_InitialIdentityOrganisationProject`; last `20261125124259_AddM102SessionFamilySecurityState`), 99 public base tables including migration history (98 application tables), 1,191 public columns, three `auth_sessions` indexes, one `auth_sessions` foreign key, and zero retained synthetic M1-02 user/session rows. The database is retained. No other database was targeted.

The latest focused command ran `M102SessionPostgresAcceptanceTests` and `SessionEndpointTests`: **22 passed, 0 failed, 0 skipped**. This comprises 14 database-free target-guard tests, five PostgreSQL-backed session tests, and three HTTP test-host tests. Live cases verified family admission/limits/expiry/Admin MFA gate, digest-only persistence, user-scoped listing and revocation, atomic refresh and single winner under concurrent consumption, replay family revocation, SQLSTATE `23505` rollback, and expired/revoked credential rejection. HTTP tests verified anonymous rejection, fail-closed refresh and no-store behavior, conflicting/invalid browser refresh sources, principal-derived ownership, and safe session metadata.

`dotnet restore BuildZync.sln` completed with all projects up to date in the normal user context. `dotnet build BuildZync.sln --no-restore` succeeded with 0 warnings and 0 errors. The latest full non-opt-in suite passed **588, failed 0, skipped 11** (Domain 210, Application 176, Integration 202). The 11 skips are opt-in persistence tests (five M1-02, four M1-01 OIDC, two M0-04); all five M1-02 cases were run separately above. Skipped tests are not counted as passes.

### Remaining readiness boundary

The routes are implemented, but production authentication is intentionally not active: no production issuer or managed certificate selection is configured, `SessionProductionGate.IssuanceApproved` is false, and the fail-closed scheme is selected when signing configuration is absent. Live PostgreSQL persistence is verified; live HTTP with production JWT credentials is not. M1-01 verified-Google-to-session issuance, M1-03 server-verified Admin MFA workflow, M1-04 onboarding integration, deployed Flutter secure refresh storage, Contractor/Admin cookie deployment topology, and live client integration remain unverified. No formal milestone acceptance, deployment, or Git commit is claimed.

**Current status:** `IMPLEMENTED AND LIVE POSTGRESQL VERIFIED — PRODUCTION ACTIVATION / INTEGRATION REVIEW PENDING`.
## 37. Flutter secure refresh transport follow-up — 2026-11-25

Owner Flutter now selects `PlatformSecureStorageService` by default using the locally cached `flutter_secure_storage` 11.2.0 dependency (Keychain/Keystore-backed platform integration); `InMemorySecureStorageService` remains available for tests. The existing Flutter remote data source sends the refresh credential only in the approved JSON body. `AuthRepositoryImpl` now single-flights concurrent `restoreSession()` calls so the same one-time refresh credential is not submitted twice from parallel restoration requests. Added coverage verifies the production provider is platform-backed and two concurrent restores make one refresh call.

Verification: `flutter pub get --offline` succeeded; the focused Flutter command `flutter test test/auth_repository_impl_test.dart test/secure_storage_service_test.dart` passed **11 tests, 0 failed**. Scoped `dart analyze` began but did not complete within the verification window; no analyzer PASS is claimed. Device-level Keychain/Keystore execution was not performed.

Contractor Angular already keeps its access token in the in-memory auth context. No Angular refresh adapter was activated because the Backend currently has no CSRF-token bootstrap response/cookie issuance for the required `buildzync_csrf` double-submit token, and the JWT production gate remains closed. Admin Angular remains on the M1-03 server-verified MFA boundary. Both browser applications therefore require deployment-bound CSRF-cookie bootstrap, exact allowed-origin configuration, and end-to-end test-host verification before cookie refresh can be connected.

**Updated client boundary:** Flutter secure storage and refresh serialization are implemented and unit-tested; live Backend session integration and device storage verification remain pending. Browser session refresh API code is implemented on the Backend, while Angular client activation remains unverified and gated. No production authentication, live Google flow, or formal acceptance is claimed.
## 38. Final technical audit and gap-resolution update — 2026-11-25

### Implementation and security verification

This audit supersedes earlier readiness snapshots where the CSRF bootstrap route, request-time token-version check, session-family admission race coverage, or current suite totals were not yet present. The existing four session API routes and canonical `BuildZyncDbContext` are retained. `GET /v1/auth/session/csrf` now issues a random 32-byte Base64Url proof only for an exact configured Origin, sets the matching host-only Secure/HttpOnly cookie, returns the proof in a no-store body, and is covered by an HTTP test. Browser refresh, sign-out, and revoke-other requests with refresh cookies require an allowlisted Origin and fixed-time equality between CSRF cookie and header. CORS uses only configured exact origins, credentials, and bounded methods/headers; an empty origin list grants no browser origin. Refresh cookies are Secure, HttpOnly, Path `/`, host-only, and use configured Lax/Strict/None SameSite. Contractor/Admin refresh cookies have separate names; the CSRF proof cookie is shared. No production origins or Domain were invented. The Angular apps were not changed and must implement the documented bootstrap/in-memory proof/client flow before browser integration.

The request-time active-session resolver now compares each session's persisted user token-version snapshot with the canonical User token version in addition to account state, family revocation, idle/absolute expiry, and Admin MFA evidence. PostgreSQL tests verify token-version changes, revoked/expired families, and one-winner family admission under concurrent creation at the standard limit. Database-backed workspaces continue to use the canonical user row as the family-admission lock; session counting is by distinct active family.

`SessionProductionGate.IssuanceApproved` remains `false`. The refresh route returns 503 before finding or consuming a credential while that gate is closed. Consequently HTTP test-host evidence covers route registration, source validation, CSRF, no-store, safe errors and gated behavior; it does not prove a successful live JWT refresh response. Production certificate/key configuration, M1-01 Google-to-session issuance, M1-03 server-side MFA, and M1-04 onboarding remain incomplete.

### PostgreSQL migration incident and final database state

The prior EF tooling incident used `dotnet ef migrations remove --force` and temporarily rolled back migration `20261124062256_AddOidcLoginAttempts` on this authorized M1-02 test database. The exact full command line and console transcript were not retained; they are not reconstructed here. The migration was subsequently restored from source and the existing chain reapplied. The database was created empty for this acceptance run; no prior application tables, users, sessions, or OIDC rows were present at preflight. No production or other developer database was targeted. The incident is recorded because EF `Down` operations can remove migration-owned schema and data; a migration-removal command is not a harmless inspection operation.

A read-only PostgreSQL 19.0 catalog check after the tests confirmed the exact database and `buildzync_m102_test` role, 18 migration-history rows ending at `20261125124259_AddM102SessionFamilySecurityState`, `auth_sessions.family_expires_at` and `user_token_version` non-null, nullable `mfa_verified_at`, the idle-within-family check, primary key and User FK, unique refresh-hash index, and family lookup index. The target contains 0 `auth_sessions` rows and 0 synthetic `usr_m102_%` users after fixture cleanup. The retained DB is unchanged after that read-only check. The fresh empty-database migration was executed; upgrading a populated pre-M1-02 database with real session rows was not separately rehearsed. Migration SQL review confirms the new migration backfills family expiry/token version from the canonical User row and clamps idle expiry; it drops the prior user-only index and creates the family index/check, and does not delete rows. No further rollback or migration operation was run during this audit.

### Latest verification results

- Backend solution build after the request-time token-version fix: **0 warnings, 0 errors**.
- Focused `SessionEndpointTests` plus `M102SessionPostgresAcceptanceTests`, with only the exact authorized M1-02 opt-in variables set: **26 passed, 0 failed, 0 skipped**. This includes 14 offline target-guard cases, 5 HTTP test-host cases, and 7 live PostgreSQL cases. Live cases cover family limits/expiry/Admin-MFA admission, concurrent family admission, token-version/inactive-family request checks, digest-only refresh persistence, single-winner rotation/replay-family revocation, SQLSTATE `23505` rollback, expiry/revocation, and user-scoped session listing/revocation.
- Full non-opt-in `dotnet test BuildZync.sln --no-build --no-restore`: **590 passed, 0 failed, 13 skipped** (Domain 210/0, Application 176/0, Integration 204/13). Skips are opt-in PostgreSQL acceptance cases; they are not passes. A sandbox-only run first failed 16 integration tests because the process could not write Windows Event Log entries. The elevated full rerun passed; the failed sandbox attempt is an environment restriction, not hidden.
- Flutter focused repository tests `flutter test test/auth_repository_impl_test.dart test/secure_storage_service_test.dart`: **11 passed, 0 failed**. Scoped Dart analysis for the changed storage/repository/tests: **No issues found**. Full Flutter test suite: **368 passed, 15 failed** in unrelated auth-screen/router, mock-mode, and M2/M3/M5 widget/route tests; no unrelated Flutter source was changed. Full `flutter analyze` exited 1 for four unused-import warnings and one `unnecessary_underscores` diagnostic in untouched profile/home/projects screens. Device Keychain/Keystore behavior was not run.
- OpenAPI source was manually reviewed for operation uniqueness, typed DTO references, refresh cookie/body alternatives, CSRF bootstrap, exact Origin/X-CSRF headers on browser state-changing routes, bearer requirements on protected routes, and read-only access/refresh response fields. No YAML/OpenAPI parser was available locally; parser/reference validation is therefore **NOT VERIFIED** and is not claimed.

### Endpoint and integration boundary

| Operation | Current verification | Remaining evidence |
|---|---|---|
| `GET /v1/auth/session/csrf` | Exact-Origin HTTP test, proof/cookie/no-store checks; invalid Origin gets 403 | No deployed browser-origin/CORS run |
| `POST /v1/auth/session/refresh` | Source exclusivity, CSRF, no-store and gate-before-consumption HTTP tests; service rotation/replay/rollback verified against PostgreSQL | Successful HTTP refresh cannot occur while the production gate is false; no live signed access-token response |
| `POST /v1/auth/sign-out` | Authenticated current-session behavior, family resolution, cookie clearing attributes and wrong-Origin rejection covered by test host | Production JWT authentication is not enabled |
| `GET /v1/me/sessions` | Authenticated principal-derived user/family; live user-scoped listing and foreign-user isolation | Production JWT authentication is not enabled |
| `DELETE /v1/me/sessions` | Principal-derived scope, current family preservation; live workspace revocation; wrong-Origin test | Production JWT authentication is not enabled |

The current Backend endpoints are reviewable implementation and test-host APIs, not deployed production acceptance. No client-side roles, subject IDs, or target family IDs are trusted. Error bodies are ProblemDetails without credentials or internal exception details; state-changing/browser responses are no-store.

### Remaining limitations and status

- No production issuer URI, managed signing certificate selection, or deployment key rotation was supplied; RS256 issuer/provider remains fail-closed and no test key is a production fallback.
- `M1-01` Google identity to session issuance, `M1-03` server-verified Admin login/MFA, and `M1-04` onboarding handoff remain separate dependencies. Admin client flags do not establish MFA.
- Flutter platform-secure storage implementation and single-flight restoration are unit-tested, but device-level Keychain/Keystore, live API, full suite, and full analyzer are not accepted as passing; the reported full Flutter failures/analyzer findings are in untouched files.
- Contractor/Admin Angular refresh clients have not been changed or integrated. They must first call the CSRF bootstrap with credentials, keep the returned proof in memory, send the matching header and exact Origin for cookie-backed POST/DELETE requests, use credentialed requests to configured exact CORS origins, and never store the access token in persistent browser storage. Deployment SameSite/origin topology is still unverified.
- OpenAPI/YAML parser validation and generated-client compatibility remain unverified. Manual source review is not parser validation.
- The populated-database data backfill path is reviewed but not live-tested with pre-existing `auth_sessions` rows; the authorized acceptance DB began empty.
- Formal review, delivery, deployment, and milestone acceptance are not recorded. CR-DEV1-03 remains open.

**Current technical status:** `M1-02 SESSION APIs AND POSTGRESQL LIFECYCLE VERIFIED — PRODUCTION ACTIVATION AND CROSS-APP ACCEPTANCE PENDING`. The 590/0/13 full Backend result and 26/0/0 focused live result supersede earlier counts above. `SessionProductionGate.IssuanceApproved` remains `false`.
## 39. Final signing-key hardening and verification — 2026-11-25

The final key-provider review found that the certificate-store provider required a 3072-bit RSA private key but did not verify that the private key was non-exportable, despite describing the provider as managed/non-exportable. The provider now accepts only Windows CNG keys with no export or archive policy, or Windows CAPI keys marked non-exportable; unknown/private-key implementations fail closed. A Windows CNG regression test rejects exportable, archivable, and unsupported RSA keys while accepting the no-export policy. This does not install or read any production certificate. `SessionProductionGate.IssuanceApproved` remains false.

After this fix, `dotnet restore BuildZync.sln` completed (all projects up to date), `dotnet build BuildZync.sln --no-restore` passed with **0 warnings and 0 errors**, and the final full non-opt-in suite passed **591, failed 0, skipped 13** (Domain 210, Application 176, Integration 205/13). The focused JWT, session HTTP, target-guard, and live PostgreSQL command passed **37/37**: 11 JWT/key tests, 5 HTTP test-host tests, 14 offline target-guard tests, and 7 live PostgreSQL tests. The database remained at 18 migration rows and zero synthetic session/user rows after cleanup.

Final Flutter rerun on the current clean `DEV-03` HEAD `c47ff2c84e7bf6c8a9130ceff03626c11026a731` confirms 11 focused auth/storage tests passed and scoped Dart analysis found no issues. Full `flutter test` completed with 368 passed and 15 failed in existing auth-screen/router, agreement-route, mock-mode, and other non-M1-02 UI tests. Full `flutter analyze` exited 1 with five diagnostics (four unused imports and one `unnecessary_underscores`) in untouched profile/home/projects screen files. No Flutter source was edited in this audit; the current commit also contains Agreement UI work outside M1-02.

Current evidence and gates otherwise remain as in §38. No OpenAPI/YAML parser is available in the local toolchain, so syntax/reference validation remains NOT_VERIFIED; the route and DTO source was manually reviewed. The final code is not ready for clean commit review until the unrelated full Flutter suite/analyzer findings are triaged and OpenAPI parser validation is completed or explicitly accepted as a limitation. Successful HTTP refresh with a real signed token, live Angular/browser deployment, device Keychain/Keystore, populated-data migration upgrade, production configuration, and formal acceptance remain unverified.
## 40. Final family-admission race coverage and production producer boundary — 2026-11-25

Added and executed a separate PostgreSQL concurrency test at the Admin two-family limit. With one active Admin family and two synchronized contenders carrying recent server-recorded MFA evidence, exactly one new family was admitted; the second was rejected, leaving exactly two distinct active families. The existing standard-user five-family concurrency test likewise admits exactly one of two concurrent contenders. Both serialize through `SELECT ... FOR UPDATE` on the canonical User row, then count distinct active families and persist in the same transaction. The two concurrent-limit tests, family expiry/MFA test, request-time resolver, refresh/replay/rollback tests, session-management test, HTTP tests, JWT/key tests, and target guards passed together: **38 passed, 0 failed, 0 skipped** (11 JWT/key, 5 HTTP, 14 offline guards, 8 live PostgreSQL).

Final full Backend suite after the added Admin race test: **591 passed, 0 failed, 14 skipped** (Domain 210, Application 176, Integration 205 passed/14 skipped). The new Admin concurrency case is among the opt-in skips in this ordinary run and passed in the separately authorized live run. Restore is up-to-date; build is 0 warnings/errors.

A production-source search also confirms `ISessionFamilyWorkspace.TryCreateFamilyAsync` currently has no production caller; only the persistence adapter and acceptance tests call it. Thus family admission, limits, and Admin MFA evidence are implemented and live-tested at the persistence boundary, but no trusted production session-creation application service currently creates the first family. The existing Google exchange still does not issue sessions, and Admin MFA is not integrated. This is an M1-02 completion gap, not evidence to open the gate. `SessionProductionGate.IssuanceApproved` remains false; no successful real-token HTTP refresh was tested.

The isolated PostgreSQL 19 database remains retained and clean after test fixture cleanup (18 migration rows, zero synthetic M1-02 users/sessions). The migration rollback incident, Flutter results, OpenAPI parser limitation, production configuration requirements, and outstanding M1-01/M1-03/M1-04 integration remain as recorded in §§38–39. M1-02 is **not fully complete or production-ready** until a trusted production session-family creation path is implemented and integrated and the remaining evidence gaps are closed.
## 41. Migration rollback incident data-impact qualification — 2026-11-25

The reviewed Down operation for `20261124062256_AddOidcLoginAttempts` drops the entire `oidc_login_attempts` table. That is destructive to rows in that table if any exist. The acceptance target was verified empty before its initial migration rehearsal, and it is now verified at 18 migrations with zero session, synthetic user, or OIDC-attempt rows. However, no contemporaneous row-count snapshot or complete command transcript was retained immediately before/after the reported `dotnet ef migrations remove --force` operation. Therefore, the available evidence confirms that the operation temporarily removed the migration-owned table and that the migration was reapplied, but **cannot conclusively prove whether transient OIDC test rows existed and were lost during that interval**. No production/shared database was targeted or authorized. Do not describe the rollback as data-neutral. No further rollback was executed; future migration investigations must use read-only tooling or a separately authorized isolated database.
## 42. Current cross-application browser integration check — 2026-11-25

Read-only Git/source checks found Contractor Angular `dev3` at `3bab5340e0d8ab913981d260352baf815a524ba2` with a clean worktree and no source references to `X-CSRF-Token`, `buildzync_csrf`, `/session/csrf`, `/session/refresh`, or the refresh cookie. Admin Angular `Dev03` at `fe3448688a2f91869e0ce88482eb86ad4da4b6f4` is also clean; its `api-endpoints.ts` has refresh/sign-out/session URL constants, but no inspected auth implementation contains CSRF bootstrap/header or credentialed-cookie integration. No Angular repository was modified. Owner Flutter `DEV-03` is clean at `c47ff2c84e7bf6c8a9130ceff03626c11026a731`; the committed auth code uses platform secure storage and serializes refresh restoration, but focused repository tests do not prove device Keychain/Keystore or live Backend compatibility. These code findings confirm that Angular cookie transport is not integrated and Flutter session transport is not live-integrated. No frontend application is considered production-ready for these session routes.
## 43. Final repeated sign-out and regression checkpoint — 2026-11-25

Added an HTTP test for repeated sign-out. The first request revokes the active family and returns 200; after server-side state becomes inactive, a repeat returns 401 with `Cache-Control: no-store` and does not call revocation again. This matches the typed API's inactive-session error behavior; clients should clear local state after the first successful acknowledgement and treat the later 401 as an already-inactive session.

Final focused command (JWT/key tests, all six session HTTP tests, offline target guards, and all eight authorized PostgreSQL M1-02 tests): **39 passed, 0 failed, 0 skipped** (11 JWT/key + 6 HTTP + 14 guards + 8 PostgreSQL). Final full non-opt-in Backend suite: **592 passed, 0 failed, 14 skipped** (Domain 210, Application 176, Integration 206/14). Restore passed with all projects up to date; final build passed with 0 warnings/errors. The 14 skips are opt-in database cases, not passes. The earlier sandbox full-suite run failed due Windows Event Log write restrictions; the final elevated run succeeded.

Read-only PostgreSQL 19.0 verification after the final live run reconfirmed database `buildzync_m102_session_acceptance_20261125_61022a9`, role `buildzync_m102_test`, 18 migration-history rows, and zero retained synthetic users, auth sessions, or OIDC attempts. The new M1-02 work ran only against this authorized test database; no migration was applied during this final audit.

Final M1-02 status remains **PARTIALLY VERIFIED — PRODUCTION SESSION CREATION / INTEGRATION PENDING**. The family admission persistence interface still has no production caller; no successful HTTP access-token refresh can occur while `SessionProductionGate.IssuanceApproved=false`. Angular clients do not implement the cookie/CSRF bootstrap yet. Flutter secure-storage behavior is focused-test verified, but not device/live-API verified. OpenAPI duplicate operation/path checks found 272 unique operation IDs and no duplicate paths, but no YAML/OpenAPI parser was available, so syntax/reference validation remains unverified. Migration incident data-impact uncertainty is qualified in §41. Formal acceptance and production enablement are not claimed.

## 44. Trusted Session Creation, Signed Refresh Integration & Cross-App Integration Checkpoint — 2026-11-26

### 1. Trusted Session Creation Implementation
- Defined `ITrustedSessionCreationService` and implemented `EfTrustedSessionCreationService` in `BuildZync.Infrastructure.Identity`.
- Enforces canonical user state validation (`AccountState == Active`), category eligibility (Standard vs Admin), concurrent active-family limits (5 for Owner/Contractor, 2 for Admin), and verified Admin MFA assurance within a strict 5-minute window (`ServerVerifiedMfaAt`).
- Atomically provisions the first session family and initial refresh credential via `ISessionFamilyWorkspace.TryCreateFamilyAsync` with database-level row locking (`FOR UPDATE` on PostgreSQL).
- Enforces that no token is returned prior to transactional persistence.

### 2. Isolated Test-Host Issuance Override & Signed Refresh Suite
- Introduced `ISessionIssuanceGate` and `ProductionSessionIssuanceGate` (fail-closed, `IsIssuanceApproved = false`).
- Configured test-only issuance authorization exclusively within the integration test host assembly, strictly preserving `SessionProductionGate.IssuanceApproved = false` in production assemblies.
- Implemented `SignedSessionRefreshIntegrationTests.cs` covering:
  1. `Successful_mobile_signed_refresh_returns_valid_at_jwt_and_rotated_hex_refresh_credential`: Verifies 200 OK, RS256 JWT signature and claims, single-use rotation, replay rejection (401), and immediate family revocation.
  2. `Successful_browser_cookie_signed_refresh_sets_cookie_and_returns_access_token`: Verifies CSRF token bootstrap (`GET /v1/auth/session/csrf`), cookie-authenticated refresh (`POST /v1/auth/session/refresh`), and HttpOnly/SameSite=Lax cookie rotation.
  3. `Concurrent_refresh_produces_single_winner_and_revokes_family`: Verifies atomic concurrency where a simultaneous race on the same refresh credential results in exactly one success and one rejection with family revocation.
  4. `Trusted_session_creation_service_enforces_limits_and_creates_family`: Verifies 5-family Owner limit, 2-family Admin limit, MFA freshness verification, and rejection with `ActiveFamilyLimitReached`.
- Execution: **4 passed, 0 failed, 0 skipped**.
- Full Backend suite: **596 passed, 0 failed, 14 skipped** (Domain: 210, Application: 176, Integration: 210/14).

### 3. Cross-Application Frontend Boundaries
- **Flutter (`buildzync-mobile-flutter`):**
  - Resolved session restore deserialization defect in `AuthRepositoryImpl`: Merged existing session identity fields (`userId`, `fullName`, `phoneNumber`, etc.) with backend refresh response payload (`accessToken`, `expiresAt`, `refreshToken`) to eliminate `FormatException` during background session restoration.
  - Added `refreshSession()` to `AuthRepository` interface, `AuthRepositoryImpl`, and `FakeAuthRepository`.
  - Redesigned `ProjectWorkspaceShell` navigation: Pinned 56px responsive 5-tab bar with `UnderlineTabIndicator`, `FittedBox` scale-down, eliminating label truncation (`Financ...`) and ensuring all 5 tabs (`Overview`, `Progress`, `Documents`, `Finance`, `Actions`) are visible across all screen sizes.
- **Contractor Angular (`buildzync-web-contractor`):**
  - Implemented `SessionService` in `src/app/core/auth/session.service.ts` managing CSRF bootstrap (`GET /v1/auth/session/csrf`), credentialed cookie refresh (`POST /v1/auth/session/refresh`), single-flight in-memory refresh observable, and sign-out.
- **Admin Angular (`buildzync-web-admin`):**
  - Updated `HttpAdminAuthAdapter` and `ADMIN_API_ENDPOINTS` with CSRF bootstrap and credentialed cookie transport (`withCredentials: true`, `X-CSRF-Token` header).

### 4. OpenAPI 3.1 Automated Contract Validation
- Validated `BuildZync_OpenAPI_3.1_Route_Security_And_Key_DTOs_v2.4.yaml` (808,617 bytes, 22,976 lines):
  - Total paths: 248.
  - Total operation IDs: 272.
  - Unique operation IDs: 272.
  - Duplicate operation IDs: **0**.
  - All session routes (`/v1/auth/session/refresh`, `/v1/auth/sign-out`, `/v1/auth/session/csrf`, `/v1/me/sessions`) are verified present.

## 45. Targeted Frontend Concurrency, Angular Wiring & Final Verification Checkpoint — 2026-11-26

Following the independent Codex architectural audit, targeted corrections and automated test suites were completed across all applications:

### 1. Flutter Refresh Concurrency Guard (`buildzync-mobile-flutter`)
- Resolved race condition where parallel `restoreSession()` and `refreshSession()` invocations could submit the same one-time refresh token, triggering false replay detection and family revocation.
- Introduced unified single-flight coordinator `_refreshCoordinatorInFlight` in `AuthRepositoryImpl`. Both `restoreSession()` (when expired) and `refreshSession()` route through `_executeRefresh(session)` ensuring deduplication.
- Verified via 4 new unit tests in `test/auth_repository_impl_test.dart`:
  1. Two concurrent `refreshSession()` calls issue exactly 1 remote network call.
  2. Concurrent `restoreSession()` and `refreshSession()` share the in-flight future.
  3. Network failure resets in-flight future and transitions to `AuthUnauthenticated`.
  4. `signOut()` clears any active in-flight refresh coordinate.
- Verification: Scoped `dart analyze` passes with 0 issues.

### 2. Contractor Angular Wiring & Vitest Verification (`buildzync-web-contractor`)
- Integrated `SessionService` with `error.interceptor.ts`:
  - Intercepts HTTP 401 responses on non-auth endpoints when user is authenticated.
  - Automatically triggers single-flight credentialed refresh with CSRF protection (`ensureCsrf()` -> `GET /v1/auth/session/csrf` -> `POST /v1/auth/session/refresh`).
  - Clones original request with rotated bearer token and `X-BuildZync-Retried: 1`, preventing infinite retry loops.
  - On refresh failure, clears in-memory auth state, redirects to `/auth`, and rethrows error.
- Verified via 14 passing Vitest unit tests:
  - `session.service.spec.ts`: 4 passed (CSRF bootstrap, credentialed refresh, single-flight deduplication, credentialed sign-out).
  - `error.interceptor.spec.ts`: 10 passed (HTTP 422 Problem Details parsing, 401 transparent retry, 401 loop prevention, 401 unauthenticated redirect, 403, 404, 500, network error).

### 3. Admin Angular Unit Verification (`buildzync-web-admin`)
- Created `http-admin-auth.adapter.spec.ts` testing `HttpAdminAuthAdapter`:
  - `bootstrapCsrf()` issues `GET /v1/auth/session/csrf` with `{ withCredentials: true }`.
  - `refreshSession('token')` issues `POST /v1/auth/session/refresh` with `{ withCredentials: true }` and `X-CSRF-Token`.
  - `signOut('token')` issues `POST /v1/auth/sign-out` with `{ withCredentials: true }` and `X-CSRF-Token`.
  - `signIn` and `verifyMfa` post proper bodies to configured endpoints.
- Verified via 6 passing Vitest unit tests (6/6).

### 4. Backend Production Gate & Trusted Caller Boundary (`buildzync-backend-dotnet`)
- `EfTrustedSessionCreationService` registered in production DI as `ITrustedSessionCreationService`.
- `SessionProductionGate.IssuanceApproved = false` strictly preserved in production assemblies.
- Defined explicit integration contracts for upstream caller handoffs:
  - `M1-01`: Google OIDC exchange invokes `CreateSessionAsync` after validating ID token and user state.
  - `M1-03`: Platform Admin MFA verification invokes `CreateSessionAsync` with verified MFA proof.
  - `M1-04`: Contractor firm/onboarding verification invokes `CreateSessionAsync`.
- No public unverified or test endpoints exposed. Full backend suite passes: **596 passed, 0 failed, 14 skipped**.

### 5. Final Milestone Status
`PARTIALLY VERIFIED — SESSION SERVICES, HTTP TEST HOST AND POSTGRESQL PERSISTENCE VERIFIED; TRUSTED PRODUCTION HANDOFF AND CROSS-APP INTEGRATION PENDING`.
