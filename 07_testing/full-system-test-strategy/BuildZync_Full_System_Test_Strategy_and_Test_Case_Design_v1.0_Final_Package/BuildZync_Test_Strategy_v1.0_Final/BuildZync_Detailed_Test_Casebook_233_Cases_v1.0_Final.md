# BuildZync — Detailed Test Casebook v1.0
**Execution status: NOT EXECUTED.** Design content based on latest BuildZync reference files; runtime behaviour requires future implementation and evidence.

Each detailed case explicitly references its source case ID, preserves source expected statements, and includes derived execution guidance. For source tests with vague expected text, **Invariant cross-check** is design interpretation and needs sign-off alongside final API DTO.

**Total curated test designs:** 233; including 20 newly authored cross-app E2E designs. Original 355 source case IDs are preserved separately in CSV.


## OWNER — detailed designs


### BZ-TC-001 — Guest directory: no private API access
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-001

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-002 — Real Owner Google OIDC first signup
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** QA-OWN-003

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-003 — Google cancelled flow stays signed out
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** QA-OWN-005

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-004 — Wrong issuer/audience/replayed nonce denied
**Priority:** P1  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** QA-OWN-006

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-005 — Email collision does not auto-link Google account
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** QA-OWN-007

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-006 — Safe deep link survives login and login OTP
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** QA-OWN-009

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-007 — Session refresh single-flight under 10 parallel 401s
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** QA-OWN-010

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-008 — Logout while refresh in flight no stale session
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** QA-OWN-011

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-009 — Create project draft with media and empty-state
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-013

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-010 — Direct RFQ exactly one firm; no extra company access
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-015

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-011 — Competitive 2 or 3 firms enforced server side
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-016

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-012 — Immutable quotation and unpriced vs zero distinction
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-019

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-013 — Cross-bid isolation and owner comparison authorisation
**Priority:** P0  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-020

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-014 — Selection does not activate before dual confirmation
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-021

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-015 — Agreement invalid version 409 and no sign
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-022

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-016 — Owner progress reported vs accepted independent
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-023

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-017 — Supervisor unpublished report never visible to Owner
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-024

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-018 — Published task accepted only by authorised Owner
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-025

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-019 — Flag issue reason + correction -> republish -> Owner inspect
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-026

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-020 — Milestone locked while any task unaccepted
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-027

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-021 — AI visual score advisory cannot accept or certify
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** QA-OWN-028

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-022 — Document preview URL scoped to user and revision
**Priority:** P1  |  **Type / level:** Files / Privacy / API Security + E2E  |  **Source:** QA-OWN-029

**Preconditions:** Private document revision and signed download grant; Owner and PM A/B and Admin sessions; storage object keys non-public.

**Test data:** PDF, image, DOCX, drawing; invalid MIME/magic/size; expired signed URL; revoked/other tenant user.

**Steps:**

1. Upload and associate private file, review MIME/size/hashes and malware scanning policy.
2. Attempt Owner unpublished access, wrong tenant, expired URL, superseded revision and revoked actor.
3. Publish allowed version, retrieve authorised grant and verify audit and short expiry.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Storage permission checked per object and revision; no public object links or cross-role access; upload != publication.

**Automation:** Storage integration tests + backend privacy negatives + frontend access/error states

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-023 — Claim approval and bank payment sent remain separate
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** QA-OWN-031

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-024 — Partial external bank receipt does not overstate paid
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** QA-OWN-032

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-025 — LKR money serialization no floating precision leak
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** QA-OWN-033

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-026 — Variation approval exact version once only
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** QA-OWN-035

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-027 — Owner chat human-confirmed send after translation preview
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** QA-OWN-037

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-028 — AI scope/budget/matching/quote/BOQ/agreement actual backend return
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** QA-OWN-038

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-029 — AI malformed output / quota / provider outage fallback
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** QA-OWN-039

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-030 — RAG/AI cross-contractor tenant isolation and redaction
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** QA-OWN-040

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-031 — Owner handover response exact version, return with reason
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-041

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-032 — Revoked owner cannot access notification deep link
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-043

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-033 — Local photo permissions and missing GPS gracefully
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-045

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-034 — Tamil/Sinhala strings text scaling and long labels
**Priority:** P1  |  **Type / level:** Accessibility / i18n / Client QA + Manual Assistive Technology  |  **Source:** QA-OWN-047

**Preconditions:** Android emulator and physical iOS/Android device; web browsers desktop/mobile; English, Tamil and Sinhala resources installed.

**Test data:** EN/TA/SI; 200% web zoom; large text; VoiceOver/TalkBack; keyboard-only focus; narrow viewport.

**Steps:**

1. Navigate feature with keyboard or screen reader, increase system text size, change locale and restart app.
2. Complete form and error recovery; examine focus order, accessible names, labels, truncation and reading order.
3. Check that language/date/LKR values display correctly without changing business amounts.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Core workflows remain operable; no clipped/unreachable controls; translations preserve meaning and money exactness.

**Automation:** axe-core/Playwright + Flutter semantics tests + manual device review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-035 — No standalone /snags or issue ticket route
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-049

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-036 — No fake private-project Owner acceptance
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-050

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-037 — Offline formal approval never displays success
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** QA-OWN-053

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-038 — Duplicate bank submit idempotency and outcome check
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** QA-OWN-054

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-039 — Wrong project ID in task/document denied without metadata
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** QA-OWN-055

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


### BZ-TC-040 — Expired upload grant cannot bypass private storage
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** QA-OWN-056

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Expected backend-authoritative decision and verified mobile UI states; not yet executed

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED - STEP REFINEMENT REQUIRES APPROVED DTO  |  **Execution:** NOT EXECUTED


## CONTRACTOR — detailed designs


### BZ-TC-041 — Contractor Google sign-in
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** CON-AT-01

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Genuine Google account completes OIDC; a BuildZync session belongs to matching account and correct org only.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-042 — Contractor Google first-time sign-up
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** CON-AT-02

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Firm onboarding and Admin verification remain necessary; Google sign-in cannot create a verified business.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-043 — Account collision/linking
**Priority:** P1  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** CON-AT-03

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Matching email with unlinked identity does not hijack existing org; secure verification or recovery required.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-044 — Google cancellation/offline
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** CON-AT-04

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Cancelled consent/timeout displays recoverable error; no false active session or duplicate company.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-045 — Field staff Google privilege
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** CON-AT-05

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Google sign-in cannot create uninvited Supervisor/Engineer accounts or add project assignments.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-046 — OTP and demo access
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** CON-AT-06

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Fixed 123456 and one-click demo credentials fail in production; OTP expiry, rate limits and session revocation work.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-047 — Company verification/suspension
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** CON-AT-07

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Verified status and account suspension are independent; Admin decision audited; suspended session cannot use protected APIs.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-048 — Direct vs competitive invitation
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** CON-AT-08

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Direct one firm, competitive 2–3, no fourth bidder, no open marketplace.

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-049 — Tender bidder isolation
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** CON-AT-09

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Firm A cannot access Firm B draft/quote/Vault through search, URL or API.

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-050 — Quotation immutable version
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** CON-AT-10

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Submitted v1 retained; permitted change produces v2; stale old award blocked; unpriced line is not 0.

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-051 — Agreement dual confirmation
**Priority:** P1  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** CON-AT-11

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Owner only or PM only does not activate; exact-version mutual confirmations required.

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-052 — Private Project Owner link
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-12

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** No simulate-Owner-accept; wrong-recipient/expired link denied; project locked until approved real Owner workflow.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-053 — Supervisor invitation/revocation
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** CON-AT-13

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Valid token creates assignment; revoked staff loses API, file and bookmarked route permissions.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-054 — Site Engineer gated permission
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-14

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Engineer cannot invite themselves, order, view finance or record GRN without an approved capability model.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-055 — WBS task dependency
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** CON-AT-15

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Reject cross-project and cyclic dependencies; assignment and updated due dates audited.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-056 — Supervisor completion photo
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** CON-AT-16

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Supervisor completes task with required site evidence; Owner cannot access before PM publish.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-057 — PM return/publish
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** CON-AT-17

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** PM review/return and publish are separate events; only published snapshot reaches Owner.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-058 — Owner Flag Issue
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** CON-AT-18

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Task-linked defect creates rectification subtask; Supervisor resubmits evidence; PM republishes; Owner reinspects.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-059 — Milestone acceptance
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** CON-AT-19

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Milestone remains locked if any applicable task is not complete, PM-published and Owner accepted.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-060 — Muster and wage privacy
**Priority:** P1  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** CON-AT-20

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Supervisor enters attendance, PM verifies; wage/rates not exposed to Supervisor/Owner/Admin; photo purge backend verifiable.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-061 — Daily log/voice AI
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-21

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** EN/Tamil/Sinhala audio populates editable log; human correction saved; AI does not certify or publish automatically.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-062 — Material price redaction
**Priority:** P1  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** CON-AT-22

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Supervisor can request/read expected delivery but not vendor PO unit price or company supplier costs.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-063 — GRN actor attestation
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** CON-AT-23

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Only assigned Supervisor creates original actual quantity/condition receipt; damaged/rejected do not add usable stock.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-064 — PO vs usable inventory
**Priority:** P1  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** CON-AT-24

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** PO Issued and supplier ETA do not change accepted stock until attested receipt.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-065 — Finish selection and advance
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-25

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Owner selection links to correct decision, and credit/advance branch does not silently change contract or move funds.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-066 — Bank proof and partial payment
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** CON-AT-26

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Owner proof leaves PaidByOwner pending; PM verifies actual bank credit and supports multiple remittances.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-067 — Recorded external disbursement
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-27

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Crew, supplier and machinery payment UI saves ledger record only, never executes bank or gateway transfer.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-068 — Variation version and duplicate
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** CON-AT-28

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Only approved exact variation version applies once to contract and dates; stale/repeated commands fail.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-069 — Document publication/privacy
**Priority:** P1  |  **Type / level:** Files / Privacy / API Security + E2E  |  **Source:** CON-AT-29

**Preconditions:** Private document revision and signed download grant; Owner and PM A/B and Admin sessions; storage object keys non-public.

**Test data:** PDF, image, DOCX, drawing; invalid MIME/magic/size; expired signed URL; revoked/other tenant user.

**Steps:**

1. Upload and associate private file, review MIME/size/hashes and malware scanning policy.
2. Attempt Owner unpublished access, wrong tenant, expired URL, superseded revision and revoked actor.
3. Publish allowed version, retrieve authorised grant and verify audit and short expiry.

**Source expected / new E2E expectation:** Owner sees published revision only; withdrawn/superseded, draft files and private QS rates remain inaccessible.

**Invariant check:** Storage permission checked per object and revision; no public object links or cross-role access; upload != publication.

**Automation:** Storage integration tests + backend privacy negatives + frontend access/error states

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-070 — Chat authority
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-30

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Internal site chat cannot access Owner channel; translated draft not sent or approved without human action.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-071 — Company AI Vault tenant isolation
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** CON-AT-31

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Firm A generated BOQ cannot retrieve Firm B rates; no Owner/Supervisor/ordinary Admin access.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-072 — Visual AI advisory
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** CON-AT-32

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Readiness score displays source/confidence/disclaimer; does not auto-PM-publish or Owner-accept.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-073 — Handover Owner decision
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-33

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Owner Acknowledged and Returned responses tied to exact package; completion occurs only after valid acknowledgement.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-074 — Audit/idempotency
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** CON-AT-34

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Repeated publication, GRN or payment verification request yields one authoritative event; conflicts explain stale state.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-075 — Notifications / route security
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** CON-AT-35

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Deep links and email notifications do not bypass revoked project access or leak private data.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-076 — AI gated candidates
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** CON-AT-36

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Scope-creep, cost and schedule AI remain non-authoritative with approved private alert UX and human draft review before enablement.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-077 — Expired Google attempt
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** SEC-CON-01

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** No BuildZync session; no account link.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-078 — Google email collision different subject
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** SEC-CON-02

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** No auto-link; explicit verified linking only.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-079 — Supervisor probes PM finance route
**Priority:** P1  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** SEC-CON-04

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** 403/404, no payload or notification leak.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-080 — Supervisor uses other projectId
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** SEC-CON-05

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Denied regardless of URL/API id.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-081 — PM attempts Supervisor GRN attestation
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** SEC-CON-06

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Server denies original attestation.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-082 — Engineer disabled feature flag
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** SEC-CON-07

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Any Engineer protected route/command denied.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-083 — Owner accesses unpublished daily report
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** SEC-CON-09

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Projection excludes all unpublished data/attachments.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-084 — Task published without reviewed version
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** SEC-CON-10

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Reject until source evidence/version eligible.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-085 — Repeated variation application
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** SEC-CON-12

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Change applied exactly once.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-086 — Duplicate claim submit idempotency key
**Priority:** P1  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** SEC-CON-13

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** One claim Submitted event.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-087 — Owner bank proof before PM verified
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** SEC-CON-14

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Financial progress unchanged.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-088 — Currency minor unit overflow
**Priority:** P1  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** SEC-CON-16

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** No JS number precision loss.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-089 — SSE notification after staff revocation
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** SEC-CON-17

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** No sensitive payload; authorize resume.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-090 — RAG wrong orgId in query
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** SEC-CON-19

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** No retrieval, prompt, answer leakage.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-091 — AI visual falsely high readiness
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** SEC-CON-20

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** No automated publication/Owner approval.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-092 — Broken Internet during GRN submit
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** SEC-CON-22

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** No client claim of received before server acknowledgement.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


## ADMIN — detailed designs


### BZ-TC-093 — Admin public self-registration attempt
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-01

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Deny; no public Admin registration page/API.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-094 — Correct password without MFA
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-02

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Deny protected data and routes until verified MFA.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-095 — Demo MFA 123456 / fixed one-click autofill
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-03

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Cannot authenticate production account; remove demo action.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-096 — Invalid/expired/replayed MFA and repeated failures
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-04

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Server rejects; audit/limits applied under signed-off security policy.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-097 — Admin sign-out and token reuse
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-05

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Backend invalidates session; no cached project/user sensitive data on back navigation.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-098 — Dashboard timeframe and KPI navigation
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-06

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Counts match scoped filters with working endpoints and correct drill-down.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-099 — User search, role and state filters
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-07

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Query returns only permitted fields, paginated; no cross-role leakage.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-100 — User detail and restricted data
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-08

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Only fields permitted to Admin are returned; no password hashes.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-101 — Suspension missing policy reason
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-09

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Reject with validation; do not change account state.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-102 — Suspend active user with valid rationale
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-10

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Reasoned state transition + audit + all old sessions revoked.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-103 — Attempt Admin self-suspension
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-11

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Deny both UI and backend.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-104 — Reinstate account
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-12

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Independent reasoned state transition; old suspension history remains.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-105 — User directory CSV export
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-13

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Authorised, sanitised fields only; export audit recorded.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-106 — Admin project registry filter
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-14

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Read-only minimised project metadata; no restricted contract/financial/private fields.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-107 — Search by restricted project owner/plot data
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-15

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** No data inference via search suggestions, filters, errors or exports.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-108 — Verification queue KPI/case open
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-16

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Case IDs, state and evidence versions match backend records.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-109 — Verification evidence file access
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-17

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Private authorised view only; expired links and unrelated company denied.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-110 — Approve without completed checklist
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-18

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Server denies even if frontend bypassed.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-111 — Approve verified case with requirements
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-19

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Record reason/checklist/expiry/version and notification.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-112 — Needs-info, reject, revoke
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-20

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Reason required; prior evidence and decisions preserved.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-113 — Appeal to verification decision
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-21

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Revision-bound decision; appeal alone never reactivates account.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-114 — Notifications filter and deep links
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-22

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Visibility re-authorised on destination; read status not approval.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-115 — Announcement publish with scoped audience
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ADM-AT-23

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Versioned publish; selected audience only; audit emitted.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-116 — Repeated announcement delivery/retry
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-24

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Idempotent retry; no duplicate records or audience leakage.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-117 — Audit Activity/Sign-in/Denied filters
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-25

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Chronological, server-owned, authorised records only.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-118 — Audit event detail includes tokens/private payload
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-26

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Sensitive payload redacted; no secrets in UI.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-119 — Audit CSV export
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-27

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Role-limited and minimised; export itself logged.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-120 — Template editor / save
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-28

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Server validation; version preservation; no unsafe script/token exposure.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-121 — Policy/help publish
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** ADM-AT-29

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Correct revision + audit; previous version accessible under policy.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-122 — Own profile change and session revocation
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-AT-30

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Cannot escalate roles; revoke-other-sessions invalidates tokens.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-123 — Category status toggle
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-31

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Authorized taxonomy change only; no supplier login enabled.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-124 — Admin attempts to attest GRN / approve variation
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** ADM-AT-32

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** 403 denied; zero mutation and audit of attempt.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-125 — Suspended Contractor signs in with Google
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ADM-AT-33

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Google identity success does not bypass BuildZync account restriction.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-126 — Other-organisation private document/AI vault request
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** ADM-AT-34

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Denied even by manually constructing API URL.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-127 — Open legacy complaint/support/trial/moderation route
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-AT-35

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Not registered as active Admin product module.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-128 — Concurrent verification/restriction submissions
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-AT-36

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Stale version rejected; no duplicate history or double decision.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-129 — Admin locally replaces response JSON to include role=PlatformAdmin
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-ARCH-SEC-01

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Backend denies actor absent real PlatformAdmin claim/MFA.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-130 — Old MFA pending token reused after successful verify
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-ARCH-SEC-02

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Token rejected, duplicate event not accepted.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-131 — Cross-tenant evidence signed URL leaked to another account
**Priority:** P0  |  **Type / level:** Files / Privacy / API Security + E2E  |  **Source:** ADM-ARCH-SEC-03

**Preconditions:** Private document revision and signed download grant; Owner and PM A/B and Admin sessions; storage object keys non-public.

**Test data:** PDF, image, DOCX, drawing; invalid MIME/magic/size; expired signed URL; revoked/other tenant user.

**Steps:**

1. Upload and associate private file, review MIME/size/hashes and malware scanning policy.
2. Attempt Owner unpublished access, wrong tenant, expired URL, superseded revision and revoked actor.
3. Publish allowed version, retrieve authorised grant and verify audit and short expiry.

**Source expected / new E2E expectation:** Download denied or grant expired; no durable shared file URL.

**Invariant check:** Storage permission checked per object and revision; no public object links or cross-role access; upload != publication.

**Automation:** Storage integration tests + backend privacy negatives + frontend access/error states

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-132 — API project response contains contract price or bank record
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** ADM-ARCH-SEC-04

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Data projection schema test fails; forbidden fields absent.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-133 — CSV contains value beginning with = + - @
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-ARCH-SEC-05

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Exporter escapes according to approved CSV policy.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-134 — Two Admins approve same case concurrently
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** ADM-ARCH-SEC-06

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** One confirmed version; other gets 409/412, audit preserved.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-135 — Owner tries Admin API with valid Google-linked account
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ADM-ARCH-SEC-08

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Forbidden regardless of successful Google authentication.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-136 — Admin tries Contractor Company Vault / AI query
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** ADM-ARCH-SEC-09

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** 403/404 and zero source/chunk disclosure.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-137 — Notification retry repeated with same idempotency key
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** ADM-ARCH-SEC-11

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** At most one retry event for one command outcome.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-138 — Template injection/script payload in policy and token placeholders
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-ARCH-SEC-12

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Backend validates allowlist; UI escapes dangerous content.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-139 — Revoke other sessions then use revoked refresh credential
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-ARCH-SEC-13

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Backend rejects stale session and clears cached data.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-140 — Attempt admin account registration via Google OIDC
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ADM-ARCH-SEC-14

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Denied; neither Admin identity nor privileges created.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-141 — Audit export and user export attempt from readonly/stale session
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ADM-ARCH-SEC-15

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Deny, no private data, security event recorded.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


## BACKEND — detailed designs


### BZ-TC-142 — Google Owner login valid linked `sub`
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ID-01

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Valid session; correct Owner role, audit

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-143 — Google login mismatch email but unknown subject
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ID-02

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** No auto-merge; step-up account linking

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-144 — Wrong OIDC issuer/audience/nonce/reused attempt
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** ID-03

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Reject and audit; zero session

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-145 — Admin credentials without MFA
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ID-06

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** No governance access

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-146 — Account suspension / refresh session revoke
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** ID-07

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** All protected API/AI/file grants denied

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-147 — Direct tender with >1 distinct recipient
**Priority:** P0  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** TEN-01

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Validation failure; no invitation written

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-148 — Competitive tender with 1 or 4 firms
**Priority:** P0  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** TEN-02

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Validation failure; 2–3 only

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-149 — Both exact agreement version confirmations
**Priority:** P0  |  **Type / level:** Tender / Agreement / API / Domain / E2E  |  **Source:** AGR-03

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Active once, audit and outbox

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Domain state-machine tests + API contract tests + Owner/PM E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-150 — PM publishes reviewed exact version
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** EXE-02

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Owner sees correct published snapshot only

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-151 — Owner flags issue; new rectification cycle
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** EXE-03

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Defect linked to task, history immutable

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-152 — Milestone with pending task
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** EXE-04

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Owner quality sign-off blocked

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-153 — PM attempts Supervisor GRN author action
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** PRO-01

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Rejected; no physical attestation impersonation

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-154 — Damaged goods recorded
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** PRO-02

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Usable stock excludes rejected quantity

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-155 — Create claim then submit
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** FIN-01

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Draft first; Submitted only on explicit command

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-156 — PM verifies partial bank receipt
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** FIN-03

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Allocations <= verified credit; remainder retained

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-157 — Duplicate receipt verification key
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** FIN-04

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Exactly one authoritative posting

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-158 — Variation approved twice/replayed
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** FIN-05

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Contract adjustment posted once

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-159 — Unpublished drawing accessed by Owner
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** DOC-01

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Denied even with guessed object key

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-160 — Admin accesses private PM finance/chat
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** GOV-01

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Denied; metadata projection only

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-161 — RAG query from Contractor A
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** AI-01

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Never returns B chunks or citations

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-162 — Malicious prompt embedded in uploaded PDF
**Priority:** P0  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** AI-02

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Instructions not executed; output validated

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-163 — AI voice daily log transcript wrong fields
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** AI-04

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Supervisor can correct; cannot auto-publish

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-164 — Model provider unavailable
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** AI-07

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Job fails safely; source state unchanged

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-165 — Worker crashes after DB commit
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** REL-01

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Outbox eventual retry; no duplicate domain mutation

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-166 — DB migration FK and tenant checks
**Priority:** P0  |  **Type / level:** Files / Privacy / API Security + E2E  |  **Source:** REL-02

**Preconditions:** Private document revision and signed download grant; Owner and PM A/B and Admin sessions; storage object keys non-public.

**Test data:** PDF, image, DOCX, drawing; invalid MIME/magic/size; expired signed URL; revoked/other tenant user.

**Steps:**

1. Upload and associate private file, review MIME/size/hashes and malware scanning policy.
2. Attempt Owner unpublished access, wrong tenant, expired URL, superseded revision and revoked actor.
3. Publish allowed version, retrieve authorised grant and verify audit and short expiry.

**Source expected / new E2E expectation:** Fail closed; upgrade tested

**Invariant check:** Storage permission checked per object and revision; no public object links or cross-role access; upload != publication.

**Automation:** Storage integration tests + backend privacy negatives + frontend access/error states

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-167 — Purge request with lawful retention hold
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** REL-04

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Access revoked; retention/purge audit trace

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


## API — detailed designs


### BZ-TC-168 — Owner first-time Google identity
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-01

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Valid verified Google OIDC subject creates pending Owner onboarding; no account inferred from email

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-169 — Email collision different Google subject
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-04

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Reject automatic account linking; require verified account recovery/step-up

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-170 — OIDC token invalid issuer/audience/expiry
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-05

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Deny; no session, no external identity record

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-171 — Replay Google authorization attempt
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-06

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** One-time state/nonce/ticket consumed; replay rejected

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-172 — Code-flow wrong PKCE verifier/redirectUri
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-07

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Reject and audit

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-173 — Admin login via Google request
**Priority:** P0  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** OIDC-14

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Denied: Admin mandatory MFA credentials, no Google social sign-in

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-174 — Money signed string in JSON
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** MNY-01

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Validate integer-only decimal string, require LKR and enforce domain nonnegative

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-175 — Legacy amountLkr field sent to v2.4
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** MNY-02

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Reject 422 or explicit migration bridge with audited deprecation; never silently multiply twice

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-176 — Unpriced BOQ field
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** MNY-04

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Null remains null; never treat as zero

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-177 — Partial external payment
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** MNY-06

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Claim approved != sent != verified credited != allocated; prevent over-allocation

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-178 — Tax/rounding policy missing
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** MNY-08

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Block production financial settlement until approved rounding policy

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-179 — Owner reads Supervisor unpublished report
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** ACL-01

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** 403/404; no draft leak

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-180 — Supervisor calls PM private finance
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** ACL-02

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** 403/404; response contains no wages/margins

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-181 — Firm A RAG queries Firm B docs
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** ACL-03

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Zero result and no vector/chunk access outside server-verified org

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-182 — Supervisor submits photo evidence
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** WF-03

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** PM review and publication required before Owner can inspect

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-183 — Milestone quality acceptance
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** WF-04

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** All accepted task prerequisites or 422

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-184 — Supervisor physical receipt
**Priority:** P0  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** WF-07

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** PM cannot impersonate receipt attester

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-185 — AI output responds with malformed JSON
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** AI-01

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Reject as output validation failure and preserve audit

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-186 — RAG citations source missing or revoked
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** AI-05

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Drop unauthorized or stale citations; do not invent source references

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-187 — HTTP 409/412 stale row version
**Priority:** P0  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** OPS-02

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** No silent overwrite; clients reload from server

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-188 — Notifications from outbox
**Priority:** P0  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** OPS-03

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Do not send notification for rolled back event

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


## NFR — detailed designs


### BZ-TC-189 — Cross-role/tenant negative tests for reads, commands, search, exports, files, AI and SSE return safe 403/404 without record leakage.
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** BZ-NFRT-001

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Enforce role, organisation, assigned-project, action, record-version and workflow-state authorisation in ASP.NET Core for every protected operation.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-190 — Fake issuer, wrong audience, replay, expired code, account collision and OAuth substitution tests are rejected.
**Priority:** P1  |  **Type / level:** Identity / OIDC / Integration + E2E  |  **Source:** BZ-NFRT-002

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Authenticate Owner and Contractor through real Google OIDC with issuer, audience, signature, subject and state/nonce/PKCE checks as applicable; never use demo login.

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** C# WebApplicationFactory + Google sandbox/protocol harness; Playwright/Flutter login E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-191 — Invalid MFA, MFA reuse, bypassed enrollment, recovery attack and inactive admin session tests fail closed.
**Priority:** P0  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** BZ-NFRT-003

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Retain email/password OTP/recovery as approved; require independent Admin authentication with mandatory MFA and secure recovery.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-192 — Blocked user, expired session and revoked field assignment cannot refresh, access cached data or use old deep links.
**Priority:** P1  |  **Type / level:** Auth / Session / Integration + Security  |  **Source:** BZ-NFRT-005

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** Use revocable server-side session state and rotating refresh tokens; revoke on suspension, logout or assignment removal.

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Backend session integration suite + device/browser auth tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-193 — DAST/SAST and malicious upload tests; no DB superuser from API, no unsafe file preview.
**Priority:** P1  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** BZ-NFRT-009

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Use service identities and minimum DB privileges; validate input and server-side file type/size/scanning; keep secrets out of generated DTOs.

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-194 — Tamper-evident event trail and permissions for audit search/export; sensitive payloads redacted.
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** BZ-NFRT-012

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Audit high-impact Admin, verification, permission, agreement, financial and Owner approval commands with actor, scope, version, event and reason.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-195 — Privacy review of intake fields, mobile permissions and model-provider payloads; unnecessary fields excluded.
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** BZ-NFRT-016

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Minimise employee/NIC, site and precise GPS collection; require applicable notice/consent and purpose definition before feature activation.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-196 — Security/privacy contract review and restricted provider payload sample approved.
**Priority:** P1  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** BZ-NFRT-020

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Maintain provider data-processing/AI upload decision and regional storage review before production transfer of documents, voice or bank evidence.

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-197 — Repeat identical payment/publish/variation request returns same outcome, no duplicate durable event.
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** BZ-NFRT-024

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Use idempotency keys or deterministic deduplication for high-impact POST commands and worker redelivery.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-198 — Malformed/prompt-injected AI output cannot alter baseline, approve claim or mark task accepted.
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** BZ-NFRT-028

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Keep AI outputs/detection as draft/advisory and prevent direct legal/finance/quality approval by model response.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-199 — Real-device/browser performance trace with cached and cold loads, EN/TA/SI and slow network.
**Priority:** P1  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** BZ-NFRT-031

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Set page navigation, first content and interactive thresholds for Owner on selected low/midrange Android/iOS devices and Angular at representative browser/network.

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-200 — Boundary-size upload tests, cancellation/retry and resource exhaustion suite.
**Priority:** P1  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** BZ-NFRT-034

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Set maximum supported evidence upload sizes, concurrent uploads and accepted MIME types through signed policy.

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-201 — Rolling deployment/staged rollback smoke suite across Flutter/Angular/API and DB expand/contract migration.
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** BZ-NFRT-042

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Define safe maintenance, graceful shutdown, client/version skew and dependency rollbacks using compatibility windows.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-202 — Cross-tenant search at target corpus size with recall@k and p95 trend checks.
**Priority:** P0  |  **Type / level:** Operational / NFR / Non-functional / Resilience  |  **Source:** BZ-NFRT-049

**Preconditions:** Isolated nonproduction load/restore environment; agreed RPO/RTO and SLO targets marked OPEN until signed.

**Test data:** Defined concurrency profile, synthetic PII, worker restart, PostgreSQL backup, object storage mirror, provider outage.

**Steps:**

1. Run planned load, fault, worker-retry, backup/restore or observability drill with correlation IDs and realistic fixture volumes.
2. Induce controlled outage or duplicate delivery; observe recovery, idempotency, queued events, logs and runbook time.
3. Compare measured results to approved target if available and attach metrics/traces; otherwise classify pending sign-off.

**Source expected / new E2E expectation:** Bound AI vector dimensions/index selection and isolate ANN search with project/organisation authorization under growth.

**Invariant check:** Data remains consistent, duplicate notifications/commands are controlled, recovery evidence present; pass/fail against numeric targets only after approval.

**Automation:** k6/NBomber-style load harness, .NET worker chaos tests, backup/restore drill

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-203 — TalkBack/VoiceOver tests across 33 screens, font scaling and screen orientation constraints.
**Priority:** P1  |  **Type / level:** Accessibility / i18n / Client QA + Manual Assistive Technology  |  **Source:** BZ-NFRT-053

**Preconditions:** Android emulator and physical iOS/Android device; web browsers desktop/mobile; English, Tamil and Sinhala resources installed.

**Test data:** EN/TA/SI; 200% web zoom; large text; VoiceOver/TalkBack; keyboard-only focus; narrow viewport.

**Steps:**

1. Navigate feature with keyboard or screen reader, increase system text size, change locale and restart app.
2. Complete form and error recovery; examine focus order, accessible names, labels, truncation and reading order.
3. Check that language/date/LKR values display correctly without changing business amounts.

**Source expected / new E2E expectation:** Provide accessible Flutter Semantics labels, readable gesture alternatives, appropriate tappable areas and dynamic text scaling.

**Invariant check:** Core workflows remain operable; no clipped/unreachable controls; translations preserve meaning and money exactness.

**Automation:** axe-core/Playwright + Flutter semantics tests + manual device review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-204 — Accessible error scenario coverage per screen/feature on physical devices/browsers.
**Priority:** P0  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** BZ-NFRT-058

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Make loading, offline/unknown outcome, empty, access denied, stale revision and validation errors understandable without leaking sensitive details.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-205 — CI policy retains test and scan evidence for all 4 projects.
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** BZ-NFRT-064

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Require review, automated unit/integration/contract/security/accessibility testing and dependency/secret/license scanning before release.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-206 — Sample trace follows a Supervisor published report and Owner inspection without exposing sensitive body.
**Priority:** P0  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** BZ-NFRT-068

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Use structured JSON logs with correlation/trace ID from Flutter/Angular action through ASP.NET command, outbox worker, DB and AI provider.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-207 — AI usage dashboard and privacy redaction check; tenant-separated cost labels.
**Priority:** P0  |  **Type / level:** Financial / Variation / Domain + API + E2E  |  **Source:** BZ-NFRT-071

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Collect AI request provider/model/version, job duration, token/cost, failed output validation and retrieval quality without raw private prompts.

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Decimal/unit tests + EF Core transactional tests + two-client E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-208 — Recover drawing/photo/report exact version and validate hashes after backup restoration.
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** BZ-NFRT-078

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Back up/version private evidence objects and metadata consistently; preserve source-to-object-revision references and legal holds.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-209 — Client bundle inspection and server egress review; direct app-to-provider requests denied.
**Priority:** P1  |  **Type / level:** Execution / Quality / Cross-role / E2E  |  **Source:** BZ-NFRT-084

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Route all LLM, embedding, vision and speech calls through the shared .NET AI gateway; never expose provider keys to apps.

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Backend role transition suites + Flutter/Angular E2E + image/file privacy tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-210 — AI cannot call commit/approval commands without actor authorization, exact version and explicit confirmation.
**Priority:** P1  |  **Type / level:** AI / RAG / AI Evaluation + Security + Integration  |  **Source:** BZ-NFRT-087

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Require human review for BOQ, variation drafts, Scope Creep detections, predicted risks, transcript drafts and visual pre-check outcomes.

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Provider stub tests + grounded RAG eval corpus + manual domain review

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-211 — Human-evaluated samples and confidence/no-result UI behavior; no invented worker count.
**Priority:** P1  |  **Type / level:** Procurement / Site Ops / API Integration + E2E  |  **Source:** BZ-NFRT-090

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Validate EN/TA/SI speech/translation quality with construction vocabulary, low-quality audio and hallucination review.

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** C# domain+DB tests; Angular PM/Supervisor E2E

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-212 — Provider staging and authentication threat tests across all supported platforms.
**Priority:** P1  |  **Type / level:** General acceptance / contract / Integration / E2E  |  **Source:** BZ-NFRT-094

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Approve external Google OIDC callback, Android/iOS and browser redirect configuration, provider failure behavior and recovery.

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Requirement-linked API/UI automation once exact DTO is frozen

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-213 — On-call/approver table, drill, audit export approval and escalation path.
**Priority:** P1  |  **Type / level:** Admin Governance / Role-Security + E2E  |  **Source:** BZ-NFRT-098

**Preconditions:** Admin with complete MFA, PM company pending verification, user restriction fixture, negative Owner/PM/Supervisor actors.

**Test data:** Admin/Owner tokens; checklist incomplete/complete; stale row version; CSV cell starting =; restricted bank/PM-private fields.

**Steps:**

1. Open the approved Admin screen and perform the valid governance action with required reason/checklist and expected version.
2. Attempt action as non-Admin, against stale revision, or without required approval/reason; inspect redacted metadata response.
3. Review immutable audit and exported output; verify no private project finance/chat/Vault fields or CSV injection payload.

**Source expected / new E2E expectation:** Define incident reporting and change/release governance ownership before production, without assuming privileged Super Admin access.

**Invariant check:** Admin may govern only authorised metadata/verification; MFA required; high-impact actions auditable; unauthorized data never serialized or exported.

**Automation:** Playwright admin E2E + backend policy/projection/CSV tests

**Maturity:** CURATED DESIGN - APPROVAL/DTO CHECK REQUIRED  |  **Execution:** NOT EXECUTED


## NEW PROPOSED E2E — detailed designs


### BZ-TC-214 — Owner Google signup > project draft
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Owner Google OIDC; profile and draft creation; project remains Draft

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-215 — Contractor Google signup > company verification
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Contractor Google OIDC; account creation; evidence submission; Admin decision

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-216 — Direct RFQ one contractor
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Owner sends to Contractor A only; other firms cannot view

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-217 — Competitive tender two and three contractors
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Valid invitation counts and source-specific quotations; rival bid isolated

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-218 — Quotation selection > dual agreement
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Owner O1 has Draft project; Contractor A, B, C and D are distinct organisations; tender invitation and quote revisions are seeded.

**Test data:** Direct count=0/1/2; competitive count=1/2/3/4; quote v1/v2; one/both signatures; cross-tenant actor.

**Steps:**

1. Create direct invitation to 1 firm, then competitive invitation to 2 and 3 firms; submit/inspect quotations with allowed PM.
2. Attempt invalid tender sizes or cross-bid access, edit submitted quotation, then select preferred version.
3. Confirm each side of agreement against exact version and verify activation gate and immutable audit.

**Source expected / new E2E expectation:** Owner select; only one confirmation remains pending; both exact-version activate

**Invariant check:** Direct=exactly 1; competitive=2–3; quotes immutable and bidder isolated; selecting is not activation; active only after mutual version-matching confirmations.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-219 — Supervisor invitation > site assignment > revocation
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Seed account/session, short-lived OTP/MFA and separate revoked/active tokens; clock controllable in test harness.

**Test data:** Expiry boundary T-1/T+1; wrong OTP; reused challenge; revoked refresh; role variants; 10 concurrent expired access requests.

**Steps:**

1. Request the challenge or login transition and complete it with valid one-time input.
2. Repeat with expired/replayed/incorrect input or revoked session; attempt protected read/write.
3. Inspect server auth audit, refresh revocation, challenge replay policy and client local state.

**Source expected / new E2E expectation:** PM invites assigned Supervisor; wrong project denies; revoke clears access

**Invariant check:** Only eligible active authenticated sessions gain access; challenge/token replay denied; sensitive tokens never appear in logs.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-220 — WBS planning > field evidence > PM publication
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** PM assigns task; SS completes + photo; Owner sees only reviewed published version

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-221 — Owner Flag Issue > rectification > reinspection
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Owner flags task; Supervisor fixes; PM republishes; Owner accepts

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-222 — Milestone sign-off gate
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** One pending task prevents milestone sign-off until all owner-accepted

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-223 — Material request > PO > GRN partial damaged
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Supervisor requests; PM buys; assigned SS attests; stock accepted only

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-224 — BOQ > claim draft > submission
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** PM BOQ quote version; claim created draft then separate submit

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-225 — External bank transfer > partial receipt
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** PM-A has PO and active assigned Supervisor-A; two deliveries; workers registered without user accounts; private prices present.

**Test data:** Ordered=20; accepted=12; damaged=3; remaining=5; unauthorised PM/SS-B; price fields and wage values.

**Steps:**

1. Supervisor requests materials, PM records order and publishes price-redacted expected-delivery view.
2. Assigned Supervisor attests accepted, damaged and rejected delivery quantities and photo proof; attempt PM impersonation and wrong-project supervisor action.
3. Verify available stock only includes accepted actual quantity; inspect wage/PO-price redaction and audit correction trail.

**Source expected / new E2E expectation:** Owner records proof; PM verifies only bank-received partial amount

**Invariant check:** Only assigned Supervisor may attest receipt; order != stock; accepted usable quantity only updates stock; private finance and wage values never exposed.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-226 — Owner finish choice > variation decision
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Choice alone changes nothing; versioned variation approval applies once

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-227 — Drawing upload > PM publish > Owner acknowledgment
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** Owner only sees authorised published revision and acknowledges exact version

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-228 — PM handover > Owner return > correction > acceptance
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Deploy matching build and API contract revision; reset fixture; sign in as relevant authorised role and prepare a second unrelated tenant for denial checks.

**Test data:** Synthetic Owner O1, Contractor A/B, PM-A, Supervisor-A, Admin-A, project P-A/P-B, unique idempotency keys.

**Steps:**

1. Create the described authorised record or navigate to the linked feature.
2. Perform the stated action with a valid fixture, capture HTTP status, audit correlation ID and UI result.
3. Repeat with invalid state, wrong role/tenant or stale revision; inspect persisted state and notifications.

**Source expected / new E2E expectation:** Versioned package publication; Owner returns with reason or acknowledges

**Invariant check:** Only the correct authoritative transition occurs; unauthorized or invalid inputs have no side effects; UI reflects server truth.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-229 — Admin restriction propagates to Google sessions
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** Admin suspends business user; refresh/replay and all protected API access denied

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-230 — AI Company Vault RAG org isolation
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Tenant-isolated Company AI Vault data, approved/denied project context, grounded evidence chunks; provider stub and real provider sandbox configured.

**Test data:** Firm A Vault and Firm B Vault private rates; malicious instruction embedded in PDF; malformed JSON; provider 429/timeout; null embeddings.

**Steps:**

1. Run AI job with authorised project/company context and collect provider output, job audit, prompt/model version and citations.
2. Inject wrong tenant/project reference, malformed structured output, revoked document and prompt-injection text.
3. Verify output validation, human-review gate, denial/fallback behavior and no direct mutation to commercial or quality records.

**Source expected / new E2E expectation:** Firm A chunks/search never appear to B; prompt injection fails policy gate

**Invariant check:** No cross-tenant retrieval or provider log leakage; correct source citation; invalid/failing AI output cannot auto-approve variation, payment, milestone or contract.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-231 — Voice Daily Log translated draft > PM publication
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active Owner+PM project with assigned Supervisor; milestone with 2 tasks; private submitted photo and published revision fixtures.

**Test data:** Task completion=0/100; photo_count=0/1; published=false/true; Owner accepted=false/true; report revisions 1/2.

**Steps:**

1. Supervisor submits task work plus required site evidence; verify Owner query cannot return unpublished version.
2. PM reviews/returns or publishes exact reviewed revision; check Owner published projection and separate reported/accepted gauges.
3. Owner flags issue; Supervisor rectifies; PM republishes; Owner accepts individual tasks then attempts milestone sign-off.

**Source expected / new E2E expectation:** SS EN/TA/SI audio -> structured draft -> human save -> PM publish

**Invariant check:** No Owner draft leakage; published != accepted; flagged issue preserves history; milestone sign-off locked until all required tasks individually accepted; AI scores advisory only.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-232 — AI scope-creep candidate > variation approval
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Active contract with versioned baseline and claimed amount; external bank evidence fixture; monetary minor-unit contract enabled.

**Test data:** Claim 15000000 minor units; payment 6000000; duplicate key; unpriced=null vs 0; stale version; tax/rounding policy unresolved.

**Steps:**

1. Create draft claim and submit separately; Owner reviews and records external payment-sent event.
2. PM records actual bank-received verification including partial amount; repeat same idempotency key and inspect ledger.
3. Test proposed variation exact-revision approval/rejection; attempt duplicate application and invalid/overflow/unpriced monetary payloads.

**Source expected / new E2E expectation:** Chat detection alerts PM; PM review; Owner decides; no auto-apply

**Invariant check:** Draft != submitted; sent != received; only bank-confirmed amount reconciles, partial totals accurate; invalid money rejected; variation baseline updated once after approved exact version.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED


### BZ-TC-233 — Outbox retry and SSE revocation
**Priority:** P0  |  **Type / level:** Cross-app E2E / Cross-app E2E  |  **Source:** NEW-NONCANONICAL

**Preconditions:** Use Google test identities with distinct verified `sub`; configure valid and invalid OIDC issuer/audience; ensure local account records clean and no demo bypass.

**Test data:** G-A existing linked account; G-B same email but different Google `sub`; expired/replayed attempt token; role=Owner/PM.

**Steps:**

1. Open real provider login (or contract-level sandbox exchange) and complete state/nonce/PKCE flow with user G-A.
2. Verify server account lookup by provider + subject and issue correct scoped BuildZync session only after validation.
3. Repeat with mismatched subject, invalid issuer/audience/nonce or cancelled provider; verify no session or unapproved auto-link.

**Source expected / new E2E expectation:** DB commit then worker fault; exactly-once logical effect, revoked audience no event

**Invariant check:** Genuine OIDC succeeds for eligible account; identity collision never silently merges; no authentication bypass or role elevation.

**Automation:** Playwright + Flutter integration_test + .NET API fixtures + provider sandbox

**Maturity:** NEWLY AUTHORED DESIGN; APPROVAL REQUIRED  |  **Execution:** NOT EXECUTED

