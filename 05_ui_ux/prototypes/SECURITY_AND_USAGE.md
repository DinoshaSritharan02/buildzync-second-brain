# BuildZync Prototype Security and Usage Rules

**Status:** Non-production UI reference
**Scope:** Angular Contractor and Flutter Owner prototypes
**Production approval:** NOT GRANTED

## 1. Intended use

These files are partial UI source snapshots used for
design reference, component planning and development
handoffs. They are not verified standalone applications.

## 2. Mock authentication restrictions

- Hardcoded demo passwords must never become
  production credentials.
- Mock OTP and MFA codes must not bypass actual
  verification services.
- Mock authentication must remain isolated from
  production application configuration.
- Browser-stored mock session flags must never be
  treated as production authorization.
- Math.random() must not generate real passwords,
  tokens or security-sensitive credentials.
- Temporary passwords must not be exposed through
  production email previews or ordinary logs.
- Production authentication must follow the reviewed
  BuildZync authentication and permissions contracts.

## 3. Developer ownership

- Dev3 and Dev4: Contractor Angular application.
- Dev5 and Dev6: Owner Flutter application.
- Dev7: Independent Admin Angular application.
- Dev1: Shared identity and authentication foundation.
- Dev2: Active Project and Admin governance APIs.

## 4. Source review findings

The initial review flagged 17 password-related source
locations across six files.

Three locations contained demonstration password
assignments. Other flagged locations included password
references and temporary-password handling.

No confirmed real credential was identified during
that review. This does not certify the complete source
or binary assets as free of secrets.

## 5. Before production integration

- Replace simulated authentication with real services.
- Enforce authorization on the backend.
- Validate project and company access restrictions.
- Implement approved OTP/MFA and session handling.
- Remove demo credential prefill from production flows.
- Complete security, dependency and integration tests.
- Obtain required business and security approvals.

## 6. Publication restrictions

- Review images and sample identities for privacy.
- Verify font licensing and redistribution rights.
- Exclude generated files and local environment secrets.
- Do not claim these prototypes are production-ready.
- Publish only reviewed and authorized source/assets.

## 7. Evidence rule

A prototype screenshot or mock workflow is not
evidence of implemented APIs, executed migrations,
verified security or completed integration tests.