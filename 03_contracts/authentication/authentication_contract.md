# BuildZync — Identity, Authentication & Session Contract

**Contract ID:** BZ-CONTRACT-AUTH-001  
**Version:** 1.0 · 18 November 2026  
**Owner:** **Dev1** — shared identity, Google OIDC, credential/OTP/recovery, BuildZync sessions, Admin MFA foundation.  
**Consumers:** Dev3 Contractor Angular, Dev5 Owner Flutter, Dev7 Admin Angular; Dev2/Dev4/Dev6 consume authorised actor context for Active/Admin functionality.  
**Status:** `SOURCE_RULE` (mandatory product choices) + `DESIGN_PROPOSED` (API v2.4 technical shapes). Nothing here proves an auth provider is connected.

## 1. Separate the five identity/authorisation facts

| Fact | What it proves | What it does NOT grant |
|---|---|---|
| Google OIDC verified | Provider has authenticated the linked issuer+subject | Contractor verification, Staff invitation, Admin, project membership |
| BuildZync session active | Current BuildZync user/account session accepted | Every project or tenant record |
| Organisation membership | Authorised association with a given Contractor organisation | Other firms, independent Owner authority |
| Company verification state | Firm's approved governance eligibility | A new person's role, project access or automatic award |
| Project assignment / role | Specific capability on that project and state | General bank/private Vault access or role escalation |

**Three clients:** Owner Flutter, Contractor Angular containing the restricted assigned Site Supervisor workspace, and **independent** Admin Angular. Staff, workers and suppliers do not get open self-registration via Google. Admin access is privileged credential + mandatory MFA, not “Continue with Google”.

## 2. Login / onboarding flows

### 2.1 Owner Flutter — mandatory real Google Sign-in/Sign-up

1. Owner selects Google or the retained approved email/password/OTP method. Google entry is **mandatory product scope** even though the alternative may exist.
2. Backend creates a unique, short-lived OIDC attempt with approved client/platform and redirect. Native ID-token proof versus browser authorisation-code proof follows approved platform-appropriate OAuth2/OIDC+PKCE controls.
3. Official Google SDK/browser returns provider proof to client; backend validates **issuer, signature/JWKS, audience, expiry, nonce/state, attempt binding** and approved code/redirect/PKCE controls as relevant.
4. Look up `user_external_identities` by verified provider `issuer` + stable `sub`. Do **not** merge BuildZync accounts automatically based only on email.
5. If identity linked: validate BuildZync account status and issue a **BuildZync** session; if new: issue a limited onboarding ticket, collect approved Owner profile fields, then create/link the identity.
6. Owner protected project routes require current BuildZync session; guest directory may expose only permitted public company attributes.
7. Cancellation, closed popup, revoked credentials, duplicate identity conflict, interrupted network, expired attempt and account suspension produce safe explicit UX states.

### 2.2 Contractor PM — Google identity is not verification

1. Contractor PM Google sign-in/sign-up follows the same provider verification/linking rules.
2. First-time PM onboarding creates company information with required BRN/CIDA and verification case as approved; **company remains pending** until platform governance decision.
3. Organisation membership and company verification must be tested **separately** from successful login.
4. Invitation visibility, tender participation and staff management require authorised account, organisation and company state in addition to token validity.
5. Existing signed-in PM may securely link/unlink Google identity with a fresh verified attempt and **step-up auth**. Cannot unlink last usable login factor. Policy for staff linking remains OPEN.

### 2.3 Assigned Site Supervisor — invitation-bound identity

1. PM issues a secure, one-time staff invite; permitted staff is associated with organisation/project-specific role scope.
2. Supervisor account activation consumes a server-verified invite and required account validation; cannot create Site Supervisor by social signup alone.
3. Backend checks current project assignment on every field operation; UI role guard is not authoritative.
4. If Google linking is ever permitted for existing invited staff, it must require verified account/link and explicit policy. **No default uninvited Google self-registration.**
5. `Site Engineer` provisioning and write permissions remain `FEATURE_GATED`; no auto-inheritance of Supervisor attendance/GRN write privileges.

### 2.4 Platform Admin — independent MFA authority

1. Privileged admin accounts are provisioned through the authorised staff process, not self-registered.
2. Verify credentials and account state, issue one-time MFA challenge, then verify MFA **server-side** before issuing privileged session/context.
3. Recovery, locked/disabled sessions and step-up for sensitive actions need reviewed policies and audit events.
4. No frontend-provided `mfaVerified: true` flag can substitute for server-side proof; demo OTP/MFA codes are not production credentials.
5. **Backend ownership split:** Dev1 implements shared credential/MFA/session infrastructure. **Dev2 implements Admin governance business endpoints** (verification decisions, users, metadata dashboard, audit/announcements) under Dev1-provided auth context. Dev7 owns Admin Angular UI.

## 3. Actual v2.4 identity endpoint anchors

These method/path combinations exist in the v2.4 register. **Only individual typed-key-flow entries have reviewed schema maturity; still validate against current OpenAPI revision.**

| Method/path | Actor in register | Purpose / control |
|---|---|---|
| `POST /v1/auth/google/attempts` | PUBLIC | Create bounded state/nonce/OIDC attempt. |
| `POST /v1/auth/google/exchange` | PUBLIC | Verify provider proof + one-time attempt; session or onboarding ticket. |
| `POST /v1/auth/google/onboarding/complete` | PUBLIC | Create Owner or PM account using verified ticket; no automatic firm approval. |
| `GET /v1/me/linked-identities` | AUTHENTICATED_SCOPED | List current user's safely redacted identity associations. |
| `POST /v1/me/linked-identities/google/attempts` | AUTHENTICATED_SCOPED | Fresh verified linking attempt; step-up precondition. |
| `POST /v1/me/linked-identities/google/complete` | AUTHENTICATED_SCOPED | Link issuer+sub after proof/uniqueness checks. |
| `DELETE /v1/me/linked-identities/{identityId}` | AUTHENTICATED_SCOPED | Prevent removal of last usable authentication method. |
| `POST /v1/auth/sign-in` | PUBLIC | Credential sign-in; role/state controls still apply. |
| `POST /v1/auth/mfa/verify` | PUBLIC | One-time challenge verification; public route does not bypass MFA. |
| `POST /v1/auth/session/refresh` | SESSION | Secure session rotation/revocation checks. |
| `POST /v1/auth/recovery/start` | PUBLIC | Non-enumerating recovery initiation. |

**Do not infer an unregistered route:** Supervisor invite activation, Admin invite management, email recovery and all response fields must be checked against API v2.4 and typed/frozen before implementation. The above table is not a complete auth route inventory.

## 4. Session and client-side security contract

| Component | Required baseline | Backend gate |
|---|---|---|
| Backend identity | Short-lived BuildZync JWT, account state and session checks | Token expiry, signature, issuer/audience, session revocation, claims minimised |
| Refresh tokens | Rotation and revocation; hashed at rest | Detect reuse/race; invalidate as policy dictates |
| Contractor Angular | Only authorised PM/Supervisor route variants; Angular route guards are UX only | Validate org/project and role per API request |
| Owner Flutter | GoRouter session redirects; securely stored token/session state | Backend always verifies current project membership |
| Admin Angular | Protected routes + verified MFA context; no unauthorised cached metadata | Every governance API checks Admin privilege and security context |
| Browser cookies | If chosen, Secure/HttpOnly/SameSite and CSRF scheme | Review origin/cookie CORS and anti-CSRF tests |
| Secrets/observability | Never hard-code Google client secrets, keys, refresh values, demo tokens | Mask logs; rate-limit challenge attempts, store audit metadata |
| Media/AI | Authenticated short-lived access to scoped data | No JWT in URLs; check attached object, project, organisation visibility |

**Security-focused OPEN items:** Exact token expiration/renewal policy, platform-specific redirect/PKCE choices, staff Google linking, MFA recovery policy and session storage mechanism require implementation-specific sign-off; no document example value is an automatically approved security policy.

## 5. Auth-independent parallel development without bypassing security

**M0:** Dev1 publishes auth interfaces, identity/organisation/project IDs, fake principals **restricted to test projects**, dev fixtures and typed contract requests. Dev3/Dev5/Dev7 bootstrap their UI/router foundations. Dev2/Dev4/Dev6 can start domain/component/widget/unit testing using those contracts without Google being live.

**M1:** Dev1 integrates real identity, sessions and MFA. Dev3/Dev5 wire real Google sign-in; Dev7 integrates Admin MFA. Dev2 can use a test `ActorContext` abstraction to unit-test Admin/Active policies. **Real protected API integration must use a genuine verified session and server permission checks**.

**M2–M8:** The same actor/project checks apply to every action; source status and role matrix controls remain enforced. Test-only impersonation or synthetic JWT issuance must never be reachable in production environments.

Example abstraction (conceptual, not a production source contract):

```text
ActorContext:
  userId: opaque ID
  role: Owner | ContractorPM | SiteSupervisor | PlatformAdmin
  organisationId?: opaque ID
  assignedProjectIds?: opaque ID[]    # test-only convenience; server resolves live assignments
  mfaVerified?: boolean               # validated server-side for Admin; not client supplied
```

The **actual** session claim schema and `ActorContext` implementation must be typed and approved; this illustration is not permission to trust those fields from frontend JSON.

## 6. M1 auth acceptance matrix

| Test | Must demonstrate |
|---|---|
| AUTH-01 | Valid Owner Google proof maps issuer+sub and returns a BuildZync session only to an eligible account. |
| AUTH-02 | Fresh Contractor Google proof creates pending onboarding, not verified-company or tender eligibility by default. |
| AUTH-03 | Forged issuer/audience, bad nonce/state, expired/replayed attempt, invalid PKCE/code rejected. |
| AUTH-04 | Same verified email but different provider subject does **not** silently merge accounts. |
| AUTH-05 | Refresh rotation, logout, account suspension/revocation and role assignment changes block subsequent access. |
| AUTH-06 | Admin credentials without completed MFA cannot invoke governance endpoints. |
| AUTH-07 | Reused/expired/wrong MFA challenges denied, rate limits and redacted audit events evidenced. |
| AUTH-08 | Uninvited user and cross-project Supervisor denied, even with otherwise valid login. |
| AUTH-09 | Contractor-private Vault/finance and Owner unpublished data remain denied for wrong role. |
| AUTH-10 | Angular and Flutter error/recovery flows handle cancelled Google login, network loss and session expiry. |

**No `IMPLEMENTED_VERIFIED` claim until tests are executed against real integrations and results recorded.**

**Cross-references:** `../api/api_contract_index.md` · `../database/database_contract.md` · `../permissions/permissions_matrix.md` · `../shared_statuses/status_transition_contract.md`.
