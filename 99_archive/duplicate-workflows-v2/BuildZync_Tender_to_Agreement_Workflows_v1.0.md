# BuildZync — Tender to Agreement: End-to-End Workflows

> **Second Brain workflow reference v1.0** · 18 November 2026  
> **Primary sources:** Master BRD v2.2; Owner URS v2.2; Contractor URS v2.2; corrected Owner/Contractor UI handovers v2.1; shared API v2.4; Database v3.2.  
> **Scope:** Guest/registration → Owner draft → contractor discovery → direct RFQ/private tender → invitation → quotation/BOQ → Owner selection → mutual agreement → ACTIVE project.  
> **Implementation boundary:** These are workflow requirements; no deployed backend is asserted. Exact DTOs must be validated against the API contract before coding.

## 1. Actors, authority and screen ownership

| Actor | Responsibility | Screens / UI |
|---|---|---|
| Project Owner | Create project, invite companies, review bids, select contractor, confirm agreement | `OWN-SCR-004..017` (especially `006..008`, `010..017`) |
| Contractor PM | Firm onboarding, invite response, BOQ and quotation submission, own agreement confirmation | `CON-SCR-002..004`, `009..012`, `031` |
| Platform Admin | Verify business BRN/CIDA; restrict accounts; does **not** award tender | `ADM-SCR-001`, `004`, `006` |
| Shared Backend | Identities, private access, validation, immutable versions, exact-version dual agreement and activation | ASP.NET Core API v2.4 / PostgreSQL v3.2 |
| AI services | Advisory matchmaking, scope, budget, BOQ/quote risk, agreement explanation, PM BOQ drafting | C# AI Gateway; no autonomous award or signing |

**Mandatory guardrails:** Real Google OIDC exists for Owner and Contractor in addition to email/password; Admin uses credentials plus MFA, not Google social login. Contractor Google login does **not** mean company verified. A guest may browse public directory but cannot issue RFQ or view protected project data. Owner invitations are private—not public/open bidding.

## 2. Lifecycle overview

```mermaid
flowchart LR
  A[Guest / Owner account] --> B[Owner project Draft]
  B --> C[Verified contractor discovery]
  C --> D{Sourcing mode}
  D -->|Direct: 1 firm| E[Private direct RFQ]
  D -->|Competitive: 2–3 firms| F[Private competitive tender]
  E --> G[Invitation pending]
  F --> G
  G --> H[PM Accept or Decline]
  H -->|Accepted| I[BOQ and quotation draft]
  I --> J[PM submits immutable quote vN]
  J --> K[Owner evaluates and selects vN]
  K --> L[Agreement exact version]
  L --> M[Owner confirms]
  L --> N[Contractor PM confirms]
  M --> O{Both confirmed same version?}
  N --> O
  O -->|Yes| P[Project ACTIVE / workspace unlocked]
  O -->|No / returned| L
```

This illustrates business flow rather than a claim about literal PostgreSQL enum labels.

## 3. Workflow T01 — Owner account and project draft

**Trigger:** Owner starts a project via Home/My Projects or direct intake.  
**Preconditions:** Owner has authenticated before protected write actions; genuine Google identity or verified email credentials; account not suspended.

1. Owner selects locale, may inspect public firms as Guest, then signs in (`OWN-SCR-004`).
2. Owner begins or resumes project draft (`OWN-SCR-009..012`), records title, district/location, scale, scope, supporting media, budget disclosure choice, target duration/handover.
3. Optional Scope Writer and Budget Sanity AI return editable/advisory results; they never silently save an agreement.
4. Owner saves draft, resumes edits and passes readiness checks before issuing tender.

**Records:** Owner account, authenticated session, owner-project ownership, project draft/versions, attachments, candidate scope and budget; server-side project ID.  
**States:** `Draft` remains `Draft` until authorised downstream transition; creating a draft does not activate construction.  
**Reject/recover:** Guest write attempt → sign-in gate and intended-route replay; invalid duration/budget → field-level validation; expired session → refresh or login; failed upload → retry without duplicate draft.

## 4. Workflow T02 — Verified directory and sourcing decision

1. Owner opens verified directory `OWN-SCR-006`, reads `OWN-SCR-007` company profiles, portfolio/reviews and supported filters.
2. Directory uses public approved fields only; internal PM costs, quotations and company Vault excluded.
3. Owner optionally asks Matchmaker for non-binding recommendations and shortlists eligible verified firms.
4. Owner chooses one of two **distinct modes**:

| Mode | Allowed invited company count | Disclosure rule |
|---|---:|---|
| Direct quotation request | **Exactly 1** | Private recipient, selected attachments/budget disclosure |
| Competitive private tender | **2–3 distinct verified firms** | Each bidder sees only its invitation, authorised attachments/addenda and its own quote |

**Reject:** 0 or 2+ direct recipients; 0, 1 or >3 competitive recipients; duplicate firm; unverified/ineligible firm; attachment not owned/authorised. Never silently change mode or expose competing bids to a contractor.

## 5. Workflow T03 — Issue tender/invitation and respond

**Owner path:** `OWN-SCR-013..014`. **Contractor path:** `CON-SCR-012`.

1. Owner verifies project readiness, chooses firms and exact tender brief/attachments.
2. Backend creates private invitations with recipient org IDs and audit/event metadata; delivery notification is best effort and not permission-granting.
3. PM reads only invitations addressed to their verified organisation.
4. PM reviews scope, dates, attachments and addendum revision; acknowledges a required addendum.
5. PM **Accepts** or **Declines**. Decline requires explanation as specified in Contractor source; accepted invites unlock quote composer.
6. Owner sees **recipient-specific invitation status** without seeing any other firm's draft.

**State boundaries:** `Pending → Accepted` or `Pending → Declined`; accepted invitation ≠ submitted quotation. A tender addendum may invalidate an old acknowledgement and block submission until the new version is acknowledged.  
**Negative flows:** stale invitation, duplicate accept, expired deadline, wrong organisation, withdrawn tender and missing addendum acknowledgement are denied or handled via version-safe recovery. Exact expiry/cancellation policies remain approval-dependent.

## 6. Workflow T04 — Contractor BOQ, quotation versions and clarification

**Entry:** Invitation accepted; `CON-SCR-012`, with Company AI Vault `CON-SCR-031` when authorised.

1. PM creates quotation **Draft** with duration/start/end/validity, line items, quantities/rates, `Unpriced` flags, inclusions and exclusions.
2. PM may query own company Vault/RAG and request AI BOQ draft. Output is editable proposed content only; organisation-private rates never go to Owner, Admin or competing firm.
3. Draft save persists without notifying Owner; only PM's explicit **Submit Quotation** creates an immutable submitted version.
4. Owner reads submitted version (`OWN-SCR-015..016`), requests clarification, compares permitted bids and uses advisory BOQ risk/quote comparison.
5. Requested revision creates a **new version**; historical submissions remain intact. PM resubmits `vN+1` explicitly.
6. Owner cannot edit PM-submitted BOQ numbers, change hidden PM margins or claim an AI suggestion is a binding quotation.

**Source states:** `None → Draft → Submitted → RevisionRequested → Submitted(vN+1) → Awarded / Rejected`.  
**Source validation examples:** at least one priced line / positive quoted total; valid quote dates; required addendum acknowledged.  
**Concurrency:** owner selection targets *one exact submitted quotation ID/version*, not “latest” by uncontrolled client assumption. Quotation expiration and exceptions require final product policy.

## 7. Workflow T05 — Owner compares and selects contractor

1. Owner views eligible submitted quotes on `OWN-SCR-015`, detail on `OWN-SCR-016`.
2. Compare price/BOQ scope, time, exclusions, unpriced lines and source-linked AI advice. Preserve clear separation between indicative AI and exact submitted totals.
3. Owner can clarify/request revision/reject or **select exact firm and quote version**.
4. Backend records selection with actor/version and blocks conflicting duplicate awards according to tender rules.
5. **Selected/Awarded is NOT ACTIVE.** Agreement must still be confirmed by both parties.

**Denials:** competitor reads another bidder's submitted version; owner edits submitted rate; selection of stale/withdrawn version; double-award race; AI auto-award.

## 8. Workflow T06 — Exact-version mutual agreement and activation

**UI:** Owner `OWN-SCR-017`; Contractor `CON-SCR-012` Step 3.

1. Backend prepares agreement from **selected quotation version** and agreed scope/price/schedule.
2. Both parties read *the same immutable agreement version*. Owner may use AI Agreement Explainer; explanation is not legal approval.
3. Contractor PM confirms own side; Owner independently confirms own side (either order is allowed).
4. On matching confirmation of the same version and fulfilled legal/business checks, backend performs the authoritative **Project → ACTIVE** transition **once** and unlocks member-scoped execution workspaces.
5. On “Return for Amendment”, capture mandatory reason, create/revise version and reset superseded confirmations. Re-verify both parties.

**Agreement state semantics:** `Draft → OwnerConfirmed / ContractorConfirmed → DualConfirmed`; amended versions may be `ReturnedForAmendment`.  
**Project:** owner project `Draft / selected` → `Active` only at completed mutual gate; exact displayed enum mapping must be finalised in server implementation.  
**Reject:** one-sided activation; stale version; signer without project/firm authority; duplicate sign request; a signed version mutated in place; old confirmations carried forward after amendment.

## 9. Handoff to Active Project workstream

**Producer:** Pre-active/tendering/agreements backend. **Consumer:** Active project domain/backend and Contractor/Owner workspaces.

| Shared object | Data to hand off | Consumer requirement |
|---|---|---|
| `projectId` / membership | Owner ID, awarded verified firm ID, allowed supervisors only after invitation | Only actual authorised members access project |
| Agreed baseline | Selected quote/version, scope, contract price and currency minor-unit policy, date baseline | Execution/claims/variations must reference immutable baseline |
| Agreement evidence | Exact agreement version and independent Owner/PM confirmations | Never infer approval from UI flag alone |
| Activation event | State transition, actor and timestamp, idempotency key/correlation | Open project workspace once, no duplicate billing or WBS |
| Project documents | Only explicitly shared document versions and access scopes | No unshared tender attachments or rival bids leaked |

**Parallel development:** Dev1/Dev3/Dev5 own pre-active integrations; Dev2/Dev4/Dev6 can develop from authorised seeded ACTIVE project test data. Final E2E must exercise **real dual agreement → real ACTIVE workspace**. Dev1 owns Admin backend; Dev7 consumes scoped Admin APIs.

## 10. Acceptance tests (minimum)

| ID | Scenario | Pass condition |
|---|---|---|
| T-AT-01 | Google login and first-time registration | Real OIDC validated; owner/PM mapped correctly; no fake picker |
| T-AT-02 | Contractor Google signup before verification | Firm remains unverified; tender access gate correct |
| T-AT-03 | Direct RFQ count | Exactly one recipient accepted; invalid counts rejected |
| T-AT-04 | Competitive private tender count | Exactly two or three *distinct* eligible firms |
| T-AT-05 | Bidder isolation | Firm B cannot view firm A quotation/rates/files |
| T-AT-06 | Quotation draft and submission | Draft not owner-visible; submit creates immutable version |
| T-AT-07 | Addendum and revision | Old acknowledgement/version cannot bypass newer required gate |
| T-AT-08 | Award does not activate | Contractor selection alone keeps execution locked |
| T-AT-09 | Dual version-bound agreement | Same-version Owner+PM confirmation required once |
| T-AT-10 | Agreement amendment | Old confirmations invalidated; re-confirmation required |
| T-AT-11 | AI advisor | Draft only; no automatic quote/award/signature |
| T-AT-12 | Cross-app activation | Real activated project appears in both authorised workspaces |

## 11. Known open decisions and exclusions

- Tender cancellation/expiry, quote validity details, signature evidence, project status final enum names and money/tax-rounding policy require sign-off or typed DTO completion.
- Contractor-created private project with inbound Owner link is **FEATURE-GATED** until secure real Owner accept/decline flow, correct-recipient proof, token expiry, and mutual agreement are specified. Never use the prototype simulated acceptance.
- Supplier portal, public bid marketplace, in-app bank payment, separate Supervisor app and standalone snag module are **excluded**.

## 12. Document/contract traceability

- Business: Master BRD v2.2 §§4–6, 9–10; Owner URS v2.2 `OWN-J01..J08`; Contractor URS v2.2 `WF-01..WF-05`.
- UI: corrected Owner handover `OWN-SCR-004..017`; Contractor handover `CON-SCR-002..012`, `031`; Admin verification `ADM-SCR-006`.
- Integration: API v2.4 (271 registered method/path operations, **only 10 key fully typed**); Database v3.2 (98 proposed tables); DFD v1.0 P1–P3.
- All example process fields above are **workflow requirements**; a missing/untyped API DTO must be defined and reviewed rather than invented by an AI coding agent.


---

## Appendix — Exact registered API v2.4 workflow anchors

These **method/path/actor scope** combinations are copied from the current API v2.4 endpoint register. They indicate **registered design contracts only**, not implemented endpoints or fully typed request/response DTOs. The executing team must use the up-to-date OpenAPI/DTO change register and security tests before integration.

| HTTP method | Registered path | Actor scope |
|---|---|---|
| `POST` | `/v1/auth/google/exchange` | `PUBLIC` |
| `POST` | `/v1/owner/projects` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/mark-tender-ready` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders` | `OWNER` |
| `GET` | `/v1/contractor/tenders` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/acknowledge-addendum` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/decline` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/tenders/{tenderId}/quotes` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/quotations/{quotationId}/submit` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/quotations/{quotationId}/revisions` | `CONTRACTOR_PM` |
| `GET` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/quotes` | `OWNER` |
| `GET` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/bids-comparison` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/tenders/{tenderId}/quotes/{quotationId}/award` | `OWNER` |
| `GET` | `/v1/agreements/{agreementId}` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/owner/agreements/{agreementId}/sign` | `OWNER` |
| `POST` | `/v1/contractor/agreements/{agreementId}/sign` | `CONTRACTOR_PM` |

