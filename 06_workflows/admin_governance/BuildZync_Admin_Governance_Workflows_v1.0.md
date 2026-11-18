# BuildZync — Platform Admin Governance Workflows

> **Second Brain workflow reference v1.0** · 18 November 2026  
> **Primary sources:** Admin URS v2.2 (`ADM-JRN-01..08`); corrected Admin UI handover v2.1 (`ADM-SCR-001..009`, `ADM-UC-001..035`); Master BRD v2.2; API v2.4; Database v3.2; DFD v1.0 P2/P10/P12.  
> **Application:** Separate Angular Admin Web. **Backend:** Dev1's shared ASP.NET Core governance and identity services.  
> **Role boundary:** Platform Admin manages users, business verification, permitted metadata, announcements, audit and policies; Admin does **not** act as project Owner or Contractor PM.

## 1. Admin application map

| Screen | Function | Role |
|---|---|---|
| `ADM-SCR-001` | Admin sign-in, recovery, mandatory MFA | Admin |
| `ADM-SCR-002` | Protected Admin navigation shell | Admin |
| `ADM-SCR-003` | Overview/KPIs and governance triage | Admin |
| `ADM-SCR-004` | Users and organisations, suspension/reactivation | Admin |
| `ADM-SCR-005` | Projects registry — **metadata only** | Admin |
| `ADM-SCR-006` | Contractor BRN/CIDA verification and appeals | Admin |
| `ADM-SCR-007` | Announcements, notification delivery and retries | Admin |
| `ADM-SCR-008` | Activity/sign-in/access-denied audit | Admin |
| `ADM-SCR-009` | Templates, service categories, policy content, own profile/sessions | Admin |

**No new Admin social login:** Admin MFA may use Google Authenticator TOTP app, but does not mean “Continue with Google”. Owner/Contractor mandatory Google OIDC is a different sign-in route.

## 2. Process overview

```mermaid
flowchart TD
  A[Admin credentials] --> B[Backend validates account]
  B --> C[Mandatory MFA challenge]
  C --> D{Verified and authorised?}
  D -->|No| E[Deny / throttle / audit]
  D -->|Yes| F[Admin scoped session]
  F --> G[Dashboard / user governance]
  F --> H[Company verification / appeals]
  F --> I[Metadata-only project oversight]
  F --> J[Announcements and outbox]
  F --> K[Audit / settings / session management]
  H --> L[Company verification outcome]
  L --> M[Notify Contractor PM]
  G --> N[Account suspension / revocation]
  N --> O[Invalidate affected sessions]
```

## 3. ADM-JRN-01 — Secure authentication, MFA and recovery

**Entry:** `/admin/auth`, `ADM-SCR-001`. **Preconditions:** provisioned privileged Admin identity; no public admin registration.

1. Admin enters credentials through HTTPS; Backend checks password/account state and rate-limits attempts.
2. Backend issues real MFA challenge. Confirm second factor server-side before any Admin bearer session gains privileged access.
3. After verified MFA, protected Admin shell/dashboard loads; API enforces role and MFA context on every request.
4. Recovery uses approved one-time, expiring challenge; sign-out/revocation invalidates current or selected sessions.
5. All failures and privileged sign-ins produce redacted audit events.

**State meaning:** `Unauthenticated → CredentialsValid → MFAPending → MFAVerified → SessionActive`, or `Denied / Revoked / Expired`.  
**Negative:** fabricated MFA flag in browser, hardcoded demo code `123456`, expired challenge, disabled user, wrong role, reused recovery token, token leaked into URLs/logs.

## 4. ADM-JRN-02 — Dashboard, trends and queue triage

1. Admin selects timeframe (30 days, 90 days or full permitted history).
2. Backend returns aggregate counts: non-admin users, projects metadata counts, pending company verification, registration trends and category distribution.
3. Dashboard cards link to filtered server-authorised governance queues.
4. Empty/error/stale states are explicit and refreshable; numbers and drill-down use matching date/timezone semantics.

**Privacy:** No private project financial totals, full addresses or personal construction records included in aggregate query responses. Prevent small-group disclosure where privacy policy requires suppression. A cached front-end copy is not permission evidence.

## 5. ADM-JRN-03 — Account restriction and reactivation

**UI:** `ADM-SCR-004`.

1. Search/paginate user/organisation directory by allowed role/status filters.
2. Open redacted user detail; distinguish **account state** from **company verification state**.
3. To suspend: Admin supplies policy basis and reason; server validates target, privileges and current version; disallow suspending own privileged session.
4. Backend commits status change and audit record; revokes relevant sessions/tokens; raises scoped notification.
5. To reactivate: authorised reasoned decision, independent from BRN/CIDA approval, produces fresh audit and notice.

**Conceptual states:** `Pending / Active / Suspended / Deactivated`.  
**Negative:** Owner/PM invokes Admin route; missing reason; non-authorised bulk export; stale version; suspension silently discards project history; duplicate email automatically merges accounts.

## 6. ADM-JRN-04 — Contractor business verification and appeal

**UI:** `ADM-SCR-006`; Contractor submission `CON-SCR-010`.

1. Contractor PM submits legal/company profile and private BRN/CIDA evidence/revisions via authenticated onboarding.
2. Admin verification queue shows permitted business dossier; Admin accesses evidence through short-lived authorised download.
3. Admin completes applicable checklist, checks expiry/identity and chooses `Approve`, `Reject`, `NeedsInformation` or `Revoke` under policy, with reason where required.
4. Backend uses **exact verification case version**, persists decision + actor + evidence refs + time + immutable audit and sends Contractor status notification.
5. Contractor submits additional evidence or **formal appeal**; Admin reviews historical record. Filing appeal does **not** auto-set Verified or reactivate a suspended account.

**State examples:** `NotSubmitted → PendingReview → NeedsInformation / Verified / Rejected`, with possible `Revoked / Expired / AppealPending` paths.  
**Separations:** Google OIDC authenticated ≠ verified firm; business verified ≠ unrestricted/suspended account; verification appeal ≠ appeal approval.  
**Negative:** approval without mandatory checklist; stale case review; evidence from wrong organisation; public directory lists a pending firm contrary to policy; unsigned human decision.

## 7. ADM-JRN-05 — Project registry privacy-protected oversight

**UI:** `ADM-SCR-005`.

1. Admin opens registry and filters approved metadata fields (e.g., permitted district and project lifecycle status).
2. Server issues **Admin-specific minimal project projection**, not a full project aggregate with fields hidden in the frontend.
3. Admin opens authorised metadata detail/aggregates only. Read-only administrative oversight never transitions project into `Active`, `Completed` or changes milestone acceptance.

**Excluded by default:** Agreement/contract amounts, financial progress, detailed plot/street addresses, Owner contact info, unpublished task photos, internal site chats, private draws, bank receipts, Company AI Vault, PM rates/margins.  
**Exceptional compliance access:** OPEN separate policy, not implicit in Admin role. Export, URL, tooltip, logs, browser cache and API errors must obey redaction.

## 8. ADM-JRN-06 — Announcements, delivery status and retry

**UI:** `ADM-SCR-007`.

1. Admin composes scoped announcement: title, body, audience, channel/template and publish intent.
2. Backend validates permission, recipient policy and content, creates versioned announcement and delivery/outbox events.
3. On explicit publish, worker delivers through selected push/email/in-app provider adapter.
4. Admin sees delivery history, partial failure and eligibility for **idempotent retry**; no duplicate broadcast for an already delivered event.
5. Read/unread is display status only; it is not a signed legal acknowledgement.

**State examples:** `Draft → Validated → Published → DeliveryQueued → Delivered / PartialFailure`.  
**Negative:** arbitrary cross-tenant audience; replay publishes same announcement repeatedly; leaked recipient lists; failing provider marks business change as rolled back when already committed.

## 9. ADM-JRN-07 — Audit, security reviews and controlled export

**UI:** `ADM-SCR-008`.

1. Admin filters Activity, Sign-In and Access Denied audit events by actor/date/outcome.
2. Backend returns redacted record with actor, action, target, correlation, reason and timestamp where authorised.
3. Admin reads detail or requests scoped CSV export; **export itself is audited**.
4. Audit data is append-only/tamper-evident under the selected storage policy and retained by approved schedule.

**Never export:** Google ID tokens, JWT/refresh secrets, password/MFA codes, private project chat or raw confidential PII by default. Audit event does not grant permission to the target project's original data.

## 10. ADM-JRN-08 — Settings, taxonomy, policies and sessions

**UI:** `ADM-SCR-009`.

1. Admin edits authorised templates and policy/help content; backend validates substitution tokens and stores version history.
2. Admin manages approved service categories; a category toggle does not create a Supplier Portal.
3. Admin edits own non-privilege profile fields and reviews MFA/session posture.
4. Revoke-other-sessions action commits server revocation and audit. Admin cannot increase own role through profile form.

**OPEN:** policy approval/publishing authority, category lifecycle rules, exact MFA enrollment/recovery and exceptional audit export retention.

## 11. Security/transition matrix

| Admin action | Required backend check | Visible outcome | Audit? |
|---|---|---|---|
| Sign-in | Admin identity + MFA challenge | Admin shell only after verification | Yes |
| Suspend user | Role + policy reason + optimistic version | Account blocked and sessions revoked | Yes |
| Approve company | Case version + checklist + evidence | Firm verification changes | Yes |
| Review project | Admin projection allowlist | Metadata only | Record access under policy |
| Publish announcement | Audience + template + idempotency | Outbox delivery queued | Yes |
| Retry delivery | Original event id + not already delivered | Same announcement, no duplication | Yes |
| Export audit | Export permission + redaction | Redacted report + export event | Yes |
| Change policy | Config rights + version | New controlled config revision | Yes |

## 12. Acceptance tests

| ID | Pass condition |
|---|---|
| ADM-W-01 | Admin protected API denies session without completed MFA. |
| ADM-W-02 | Fake demo MFA/password credentials never authenticate. |
| ADM-W-03 | Revoked/suspended Admin cannot reuse old refresh/access session. |
| ADM-W-04 | Contractor OIDC registration does not auto-verify company. |
| ADM-W-05 | Business verification approve rejects incomplete checklist/stale version. |
| ADM-W-06 | Verification appeal does not auto-reactivate account or verify company. |
| ADM-W-07 | Admin project response omits all prohibited private fields server-side. |
| ADM-W-08 | Suspend prevents self-suspension and records reason/audit. |
| ADM-W-09 | Announcement duplicate/retry does not double-send same delivery. |
| ADM-W-10 | CSV export is redacted, scoped and auditable. |
| ADM-W-11 | Template/category edits preserve immutable previous version. |
| ADM-W-12 | Owner/PM/Supervisor cannot call Admin governance endpoints. |

## 13. Scope limitations, source precedence and open contracts

- Current Admin UI has **9 screens, 35 use cases**. There is **no active Supplier Portal, standalone complaint/support ticket queue, Super Admin portal or Admin Google social sign-in**.
- API v2.4 lists registered routes but many DTOs are not fully typed; separate Admin architecture gap register contains missing verification appeal/checklist/export/delivery retry/service-category operations/policies. Do **not** invent executable endpoints in the AI agent.
- The Admin v2.2 URS is the primary detailed Admin source. The corrected Admin UI is UI behaviour evidence; Master BRD v2.2 governs exclusions; database v3.2 and API v2.4 govern proposed physical/transport contracts.
- Final confidential field allowlist, incident/retention policy and exceptional compliance access require explicit Product/Security approval.


---

## Appendix — Exact registered API v2.4 workflow anchors

These **method/path/actor scope** combinations are copied from the current API v2.4 endpoint register. They indicate **registered design contracts only**, not implemented endpoints or fully typed request/response DTOs. The executing team must use the up-to-date OpenAPI/DTO change register and security tests before integration.

| HTTP method | Registered path | Actor scope |
|---|---|---|
| `POST` | `/v1/auth/mfa/verify` | `PUBLIC` |
| `GET` | `/v1/admin/dashboard` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/users` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/users/{userId}/restrict` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/users/{userId}/reactivate` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/verification-submissions` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/verification-submissions/{submissionId}/decision` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/projects` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/projects/{projectId}` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/announcements` | `PLATFORM_ADMIN` |
| `POST` | `/v1/admin/announcements/{announcementId}/publish` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/announcements/{announcementId}/delivery` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/audit-logs` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/audit-logs/{auditEventId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/notification-templates` | `PLATFORM_ADMIN` |
| `PATCH` | `/v1/admin/notification-templates/{templateId}` | `PLATFORM_ADMIN` |
| `GET` | `/v1/admin/policies` | `PLATFORM_ADMIN` |
| `PATCH` | `/v1/admin/settings/{settingKey}` | `PLATFORM_ADMIN` |

