# BUILDZYNC — PLATFORM ADMINISTRATION PORTAL
## User Requirements Specification · User Journeys · Web UX
### Final Corrected v2.2 — Production implementation requirements

| Document control | Value |
| --- | --- |
| Document ID | BZ-URS-ADM-WEB-2026-V2.2-FINAL-CORRECTED |
| Date | 17 November 2026 |
| Application | Standalone Angular Platform Admin Web |
| Stakeholder | Platform Admin — sole approved administrative user category |
| Governing baseline | Master BRD & Product Scope v2.2; explicit latest design-scope instructions |
| Design mapping | ADM-SCR-001..009 (9 screens); ADM-UC-001..035 (35 designed use cases) |
| Historical continuity | Platform Admin URS v2.1; 112 explicitly present historical UR-ADM requirement rows, IDs up to UR-ADM-120; 8 IDs absent from source text |
| Delivery status | Final corrected requirements baseline for development planning; unresolved policy/technical details called out as OPEN |
| Implementation status | Not a deployed backend, security certification or complete integration test report |

**Confirmed delivery interpretation.** All active functions in the latest corrected Admin UI/UX handover are required to work against real authorised server-side services. A prototype widget, mock array, localStorage record, demo MFA button or static chart is **not** a completed production capability. Source-derived requirements and v2.2 corrections are distinguished below. Historical excluded functionality must not be silently re-added.

## 1. Source authority, terminology and revision rules

| Rank | Source | How it governs this URS |
| --- | --- | --- |
| 1 | Explicit product decisions + Master BRD v2.2 Final Corrected (17 Nov 2026) | Current UI must work; privacy/roles/exclusions; Google social sign-in applies to Owner/Contractor only. |
| 2 | Platform Admin UI/UX Architecture Handover CORRECTED v2.1 | Authoritative approved design: 9 ADM screens, 35 ADM use cases, controls, status UI, known redaction problem. |
| 3 | Platform Admin URS & Web UX v2.1 (05) | Source Admin journeys and historical UR-ADM catalogue; superseded entries retained only for audit. |
| 4 | Master E2E Workflows v2.1 (06), IA/Permissions v2.1 (07), Source Register v2.1 (09) | Non-conflicting cross-actor and role boundaries. |
| 5 | Owner URS v2.2; Contractor URS v2.2 | Google sign-in boundaries, Contractor verification exchanges, cross-application privileges. |
| 6 | API Contract v2.3 and Database v3.1 AI-Ready | Technical reference only, not proof an endpoint, column or middleware has been implemented; successor reconciliation pending. |

**Terms:** **MUST** = implement an in-scope screen/use case using real authorisation and persistence/integration; **SUPERSEDED** = old requirement not in approved current product; **REINTERPRETED** = intent retained under present role/UI/limited policy; **CONDITIONAL / FEATURE-GATED** = documented but not safe to activate before required approval; **OPEN** = decision not confirmed by sources; **DESIGNED** = prototype interaction exists, production behavior not verified.

## 2. Revision register — v2.1 to v2.2

| Change ID | Corrected disposition |
| --- | --- |
| ADM-CH-01 | One standalone Admin Angular project. No Owner or Contractor private business state shared in the frontend; adminMfaGuard is not the sole security boundary. |
| ADM-CH-02 | Exactly 9 designed ADM-SCR screens / 35 ADM-UC use cases retained, including shells, subviews, modals, exports and security states. |
| ADM-CH-03 | Dedicated Admin email/password + mandatory real MFA (authenticator app or approved factor). Google Authenticator TOTP is NOT Google social login. No social Google UI added to Admin. |
| ADM-CH-04 | Admin directory/user suspension/reactivation, Contractor verification/appeals, announcements, delivery retries, audit exports and settings are REQUIRED real actions. |
| ADM-CH-05 | Project oversight is metadata-only by default. Prototype contract price, financial gauges, complete site address, Owner contact are not authorised production fields. |
| ADM-CH-06 | Source-era supplier accounts/verification, standalone support/complaint queues, marketplace moderation, Super Admin roles, trial billing and deep infrastructure consoles are not activated. |
| ADM-CH-07 | Historical UR-ADM records remain auditable with individual v2.2 dispositions; source contains 112 explicit rows and eight absent IDs, not fabricated requirements. |
| ADM-CH-08 | Audit, export, session revocation and privacy enforcement must originate from shared backend, not client-only service/local arrays. |
| ADM-CH-09 | Cross-app Admin decision propagates to Contractor verification/status and related public eligibility as approved; no Owner agreement/quality/payment decisions. |
| ADM-CH-10 | AI configuration governance and special private-record access are not inferred from Admin UI; operational/privacy policy decisions marked OPEN. |
| ADM-CH-11 | Final UI inventory labels ADM-UC-027..035 under Settings, but the actual UC matrix assigns ADM-UC-035 to Verification (ADM-SCR-006). Correct screen-to-use-case mapping to prevent missing appeal coverage. |

## 3. Application and permission boundaries

BuildZync has exactly three user-facing clients: Flutter Project Owner, Angular Contractor/PM with restricted Site Supervisor views, and a **separate Angular Platform Admin web project**. All three call one shared ASP.NET Core backend; PostgreSQL and private storage are internal backend resources. Site Engineer references in Contractor UI remain feature-gated until account/project permissions are explicitly approved. Workers and external suppliers are records, not account categories. There is no Super Admin tier or independent support agent role in the approved baseline.

| Admin can do | Admin must NOT do |
| --- | --- |
| Manage authorised user directory, inspect permitted account status, suspend/reactivate with rationale | Login as another user or self-elevate roles; silently merge users |
| Review Contractor BRN/CIDA verification evidence and record versioned outcome | Mark a Contractor verified by authenticating with Google alone, fake a registry endorsement |
| See approved project counts/status/district and appropriately minimised metadata | Browse private project chats, financial details, bank details, wages, full site addresses, private photos/drawings |
| Issue approved platform announcements, inspect delivery/retry | Treat notification read/unread as official Contractor/Owner approval |
| View/filter/export authorised audit and edit permitted templates/help categories | Modify BOQs, select tender winner, approve change/claim, sign agreement, attest physical GRN, inspect construction quality |

## 4. Nine-screen inventory, routes and responsible modules

| Screen | Actual final UI name | Route/shell (design) | User purpose | Source UC IDs |
| --- | --- | --- | --- | --- |
| ADM-SCR-001 | Platform Admin Sign-In & MFA Gateway | Standalone /admin/auth (AdminAuthComponent) | Secure gateway for invited administrators enforcing 2-step credentials and mandatory 6-digit MFA authenticator code. | ADM-UC-001, ADM-UC-002, ADM-UC-003 |
| ADM-SCR-002 | Platform Administration Shell | Layout Container /admin/* (AdminShellComponent) | Persistent command chrome hosting deep-navy governance sidebar, architectural skyline artwork, and session user controls. | ADM-UC-002, ADM-UC-004 |
| ADM-SCR-003 | Platform Command Dashboard | /admin/dashboard (AdminDashboardComponent) | Executive macro overview of platform health, registrations trend line charts, user distribution donut charts, and verification backlog. | ADM-UC-005, ADM-UC-006 |
| ADM-SCR-004 | Users & Organizations Directory | /admin/users (AdminUsersComponent) | Audit, filter, search, suspend, or reactivate all Project Owners, Main Contractors, and Site Staff across the platform. | ADM-UC-007 to ADM-UC-011 |
| ADM-SCR-005 | Projects & Construction Oversight | /admin/projects (AdminProjectsComponent) | Non-invasive platform-wide construction project monitor enforcing default privacy locks on private operational site ledgers. | ADM-UC-012, ADM-UC-013, ADM-UC-014 |
| ADM-SCR-006 | Business Verification & Compliance Queue | /admin/verification (AdminVerificationComponent) | Adjudicate CIDA grades and Business Registration Numbers (BRN) for contracting firms; evaluate evidence documents and appeals. | ADM-UC-015..020, ADM-UC-035 |
| ADM-SCR-007 | Platform Notifications & Announcements | /admin/notifications (AdminNotificationsComponent) | Monitor transactional alert delivery health and compose platform-wide broadcast announcements to targeted user groups. | ADM-UC-021, ADM-UC-022, ADM-UC-023 |
| ADM-SCR-008 | Platform Audit & Governance Log | /admin/audit (AdminAuditComponent) | Comprehensive, immutable chronological audit trail tracking administrative actions, MFA logins, and security violations. | ADM-UC-024, ADM-UC-025, ADM-UC-026 |
| ADM-SCR-009 | Platform Configuration & Settings Hub | /admin/settings (AdminSettingsComponent) | Centralized control center managing notification templates, policy documents, administrator profiles, and trade taxonomies. | ADM-UC-027..034 |

`ADM-SCR-002` is the authenticated shell/layout container, not an extra independent page. `/admin/*` paths in the old combined Angular prototype must be implemented inside a distinct standalone Admin Angular application. **Traceability erratum:** Source screen inventory says UC-027..035 for Settings, while the detailed UC matrix maps UC-035 to verification appeal on ADM-SCR-006; this v2.2 document follows the detailed UC-035 action mapping. Routed pages, modal states, and responsive views retain their approved design without inventing extra screens.

## 5. Admin end-to-end user journeys

### ADM-JRN-01 · Secure authentication, MFA and recovery
Admin opens `/admin/auth` → submits valid privileged credentials → real server-verifiable MFA challenge → dashboard. On reset, verify recovery eligibility, issue short-lived one-use reset and return to sign-in. Expired/invalid MFA, disabled account, stale session, missing second factor and attempt throttling must fail closed; demo `123456` auto-fill is forbidden in production.

### ADM-JRN-02 · Governance overview and triage
Admin chooses reporting timeframe on dashboard → sees server-calculated user registration trends, aggregate project count and pending Contractor verification → clicks KPI to open a permission-scoped filtered queue. Empty/error/loading states and stale data recovery available.

### ADM-JRN-03 · Account review, suspension and reinstatement
Admin searches users/organisations, opens detail, checks account status separately from company verification → supplies policy reference + reason → authoritative suspension records action, revokes active sessions → affected user access disabled → after authorised reasoned review, reactivation recorded and notified. Cannot suspend own privileged account; audit old/new states remains.

### ADM-JRN-04 · Contractor company verification and appeal
Contractor submits company verification and evidence → Admin queue receives case → opens BRN/CIDA evidence versions → completes required checklist → selects needs-info, approve, reject or revoke with recorded reason/expiry as applicable → backend commits immutable decision/audit → firm gets status notification. Appeal is reviewed with existing record history; appeal receipt must not automatically restore a restricted account.

### ADM-JRN-05 · Project metadata oversight
Admin opens project registry, filters by allowed state/district and opens authorised detail. Backend returns a restricted projection (e.g. project ID, permitted lifecycle counts/district/status); confidential amounts, financial progress, detailed site address and personal contacts excluded by default. Admin cannot alter project work, accept milestones or browse unpublished documents.

### ADM-JRN-06 · Notifications and announcement publishing
Admin filters in-app operations notices → prepares title/body/audience → validates and confirms publication → server stores announcement and outbox event → delivery attempts/failed status visible → authorised retry is idempotent and auditable, without duplicate broadcast or provider leakage.

### ADM-JRN-07 · Security and audit review
Admin opens Activity / Sign-In / Access Denied audit tabs → applies date, actor and outcome filters → inspects redacted event detail → exports authorised fields to logged CSV artifact. Sensitive secrets, raw personal payload and cross-tenant details are redacted at the backend query/export boundary.

### ADM-JRN-08 · Settings and administrator account
Admin edits authorised notification templates, policy/help versions, service-category status and own profile; reviews MFA/session posture; revokes other sessions through backend; every consequential change is recorded with actor and version. Generic server infrastructure access is not implied.

## 6. Functional requirements by Admin feature

### ADM-FR-AUTH · Authentication & Session Governance
- Admin identities are provisioned through controlled invitation/setup; no public Admin registration. `ADM-SCR-001` credential, forgot/reset and MFA steps are server-connected; **mandatory MFA** before any protected Admin content. RFC 6238 TOTP is one proposed supported implementation; final enrollment, recovery factors and lockout limits are OPEN security decisions.
- Demo 1-click-fill `123456`, hardcoded credentials, local boolean `adminMfaVerified` and client-only sign-out cannot establish a real privileged session. `/admin/*` must reject session without valid role and second factor; session revocation invalidates access to cached protected responses.
- Google Authenticator is an authenticator-code application, not an instruction to add Google Sign-in to Admin. Owner/Contractor mandatory Google social sign-in remains separate in their respective applications.

### ADM-FR-DASH · Executive Dashboard
- Dashboard shows server-derived total non-Admin users, project portfolio count, pending Contractor verification cases, 30d / 90d / all periods, registration trends by supported user category and distribution chart. KPIs and underlying results use matching filters, timezone and active/disabled semantics.
- Only anonymised or aggregate authorised statistics display. No personal project financial metrics in portfolio charts. Empty periods and restricted groups show safe zero/empty states.

### ADM-FR-USER · User/Organisation Directory and Restrictions
- `ADM-SCR-004` supports directory search, role/state filters, user details, business relationship, account-state controls and scoped CSV export. Server-side search/pagination, stable sorting and field-level redaction are required for genuine data volumes.
- Suspension requires policy reference and nonempty rationale, verifies actor privilege and target state, blocks self-suspension, revokes sessions and persists auditable decision/history. Reactivation requires reasoned review. Account status must be independent of Contractor verification.
- Duplicate accounts may be flagged for review, never automatically merged on matching email/name; restricted user export contains authorised fields only and emits an export audit record.

### ADM-FR-PROJ · Project Metadata Registry
- `ADM-SCR-005` supports portfolio lifecycle tabs, district filter, permitted detail tabs and privacy banner. Default query payloads are privacy-minimised; **contract sums, financial-progress gauges, complete site plot addresses, Owner contacts and private site photos are excluded** even if shown by historical prototype.
- Search/filter must not covertly reveal restricted data through query suggestions, export columns, cached UI state, tooltips, error payload or notifications. Project registry remains read-only; confidential inspection is an OPEN exceptional governance process, not a default feature.

### ADM-FR-VER · Business Verification and Compliance
- `ADM-SCR-006` supports queue KPI/status filters, company profile, BRN/CIDA documentary evidence/revisions, checklist, decision modal and accessible historical appeals.
- Approval requires all mandatory checklist items + applicable expiry and reason; rejection, needs-info and revocation require reason. Decision updates require exact case revision, actor, server timestamp and immutable evidence reference; backend emits authorised Contractor notifications.
- Account suspension != business verification revocation. Verification appeal intake never independently reactivates an account, and public directory eligibility while pending/expired remains an OPEN business policy.

### ADM-FR-NOTIF · Platform Announcements and Delivery
- `ADM-SCR-007` supports scoped notifications, unread/read state, deep links, title/audience/body announcement publishing, send confirmation/history and failed-delivery retries. Announcements are platform notices, not tender or agreement decisions.
- Backend validates eligible audience and template, saves a versioned publication/audit, delivers using outbox with idempotent retry. Delivery failures must be observable and retriable per approved channel. Unread status does not certify formal acknowledgement.

### ADM-FR-AUDIT · Audit and Governance Logs
- `ADM-SCR-008` supports Activity, Sign-In and Access Denied categories, filterable chronological event list, event-detail view and CSV export. Significant actor, target, operation, outcome, reason, correlation and timestamp must be server-owned and tamper-evident.
- Prototype raw JSON event display cannot leak authentication secrets, Google ID tokens, PII or private entity payload. Export must apply the same scope/redaction and record the export action. Evidence-retention period is OPEN.

### ADM-FR-SET · Configuration and Own Account
- `ADM-SCR-009` provides notification template editor, policy/help editor with version history, Admin own profile, MFA/session posture, revoke-other-sessions, service category status and privacy rules display.
- Templates and public policies are authorised and versioned, with server-side token escaping. Category toggles affect approved directory taxonomy without enabling Supplier Portal. Admin profile updates never modify own privileges; session revocation and settings changes are auditable.

## 7. Role, data visibility and sensitive-action matrix

| Capability | Platform Admin | Owner | Contractor PM | Assigned Supervisor |
| --- | --- | --- | --- | --- |
| Admin MFA-authenticated dashboard | Yes | No | No | No |
| Account restrictions / session revocation | Yes, reasoned/audited | No | No | No |
| Contractor business verification | Review and decide | Read published badges | Submit evidence/read own outcome | No |
| Project registry metadata | Read-only/minimised | Own projects | Own awarded projects | Assigned summary only |
| Private Contractor rates / Company AI Vault | No by default | No | Own organisation only | No |
| Unpublished site reports and private drawings | No | No | Yes scoped | Assigned only |
| Site receipt / GRN attestation | No | No | Review only | Assigned Supervisor only |
| Approve quotation/variation/milestone | No | Authorised Owner side | Own commercial/PM side | No |
| Platform announcements / policy publishing | Yes | Consume eligible | Consume eligible | Consume eligible |
| Audit search/export | Admin-authorised platform logs | Own authorised activity | Own authorised activity | Own authorised activity |

## 8. State transitions and data ownership

| Aggregate / Event | Source-aligned states | Authority / invariants |
| --- | --- | --- |
| Privileged authentication | Unauthenticated → CredentialsValid → MFA Pending → MFA Verified → SessionActive → Revoked/Expired | Backend enforces admin identity and MFA; prototype demo value never valid production evidence. |
| User account | Pending / Active / Suspended / Deactivated | Admin can restrict/reactivate only with policy, reason, audit; preserves history and invalidates sessions. Separate from verification. |
| Company verification | NotSubmitted → PendingReview → NeedsInformation / Verified / Rejected; Verified → Revoked/Expired; Appeal Pending | Admin case decision and appeal with exact version; no account reactivation inferred. |
| Announcement | Draft → Validated → Published → DeliveryQueued / Delivered / PartialFailure | Audience/payload version immutable after publication; retry does not double-broadcast. |
| Audit event | Recorded → Retained / Archived | Append-only evidence; audit exported with field minimisation. |
| Project status read model | Draft / Active / OnHold / Completed (and other supported project status) | Admin reads metadata; cannot transition project state. |

## 9. Cross-application integrations and technical handoff requirements

| Admin operation | Required integration | Privacy/security/QA requirement |
| --- | --- | --- |
| Admin credentials + MFA | Shared auth service: Admin account, MFA challenge and session issuance/revocation | No privileged session until verified, no demo code acceptance, protected routes re-authorise on API. |
| Suspend/reinstate user | Identity state updates + session revocation + audit + notice | Prevent cross-tenant/self misuse; preserve original construction records. |
| Approve/reject/request-info company verification | Contractor onboarding profile, case history, evidence private object store, notifications | Google sign-in success and company verification remain independent. |
| Project registry filter/detail | Server-side Admin-specific project projection | No hidden financial/contact fields; no full record fetched to browser. |
| Announcement publish/retry | Notification outbox, templates, audience, provider delivery statuses | Idempotent retry; authorised audience; audit source exact version. |
| Audit list/detail/export | Audit event store, searchable filters, export permission | Redact tokens/private payload; append export audit event. |
| Category/template/policy updates | Service taxonomy and versioned config APIs | Validate dangerous token substitutions; preserve prior versions. |
| Own account & sessions | Admin identity profile, session inventory, revoke-other-sessions | Refresh invalidation; no privilege escalation from own settings. |

**API/DB note:** Existing API Contract v2.3 and Database/ER v3.1 are useful design inputs, but no specific unverified endpoint name, physical table, deployed auth provider or database migration is claimed here. Before backend implementation, produce exact Admin screen → use case → OpenAPI operation/DTO → DB record/status → test mapping. Owner/Contractor Google identity and money revisions are separate cross-system dependencies and must not be mistaken for a change to Admin social-login UI.

## 10. Non-functional requirements (production acceptance)

| NFR | Topic | Acceptance constraint |
| --- | --- | --- |
| ADM-NFR-01 | Backend RBAC/ABAC | Backend validates Admin role, MFA state, target record, allowed action, session revocation and any data visibility before returning rows or accepting commands. |
| ADM-NFR-02 | Private-by-default projections | Admin responses, exports, notifications, search indexes and cached objects all omit forbidden project finance, private addresses and user contacts by default. |
| ADM-NFR-03 | Audit integrity | Significant changes append actor, reason, before/after state, affected record, correlation ID and UTC timestamp; unauthorised edits fail closed. |
| ADM-NFR-04 | Authentication resilience | Real secret setup/recovery, one-use resets, rate limits, brute-force detection, account lock/outcome controls; exact numerical limits are OPEN. |
| ADM-NFR-05 | Large directory and log data | Stable server-side pagination and filters; no unbounded client-only analytics for production. Exact page size and performance SLA OPEN. |
| ADM-NFR-06 | Reliability and repeat safety | Consequence-bearing POST commands use accepted record versions and approved idempotency; retries do not repeat announcements/restrictions or mutate stale verification. |
| ADM-NFR-07 | Accessibility and responsiveness | Keyboard and screen-reader labels for 6-digit MFA, buttons, tab focus, dialogs, charts; desktop/tablet/mobile layouts per handover. |
| ADM-NFR-08 | Security of files and exports | Verification evidence is private with authorised temporary access; exports are minimised, access controlled, CSV formula-injection-safe and auditable. |
| ADM-NFR-09 | Privacy/legal operations | Data lifecycle, deletion/export and security incident policy to follow applicable Sri Lankan requirements; exact retention, data residency and incident SLA OPEN. |
| ADM-NFR-10 | Testability | Unit, contract, integration and E2E suites must prove successful and forbidden paths; no UI mock or screenshot counts as API test. |

## 11. Complete 35 designed use-case traceability — direct source extraction

The table below preserves 35 **exact final corrected handover use-case identifiers**, design screen ownership, action trigger, UI-visible result and source acceptance wording. These are **designed behaviors**, not verified production outcomes. v2.2 requires server-authorised, persisted behavior as detailed in Sections 5–10. `ADM-UC-014` prototype descriptions of contract sum/progress and `ADM-UC-035` appeal-reinstatement wording are explicitly **superseded by privacy and independent-state requirements**, not permission to expose/auto-restore.

| Use Case ID | Screen | Trigger / control | Required outcome / v2.2 correction | Acceptance / safeguard |
| --- | --- | --- | --- | --- |
| ADM-UC-001 | ADM-SCR-001 | Email/Password inputs (F-ADM-01), Sign In to Console | Advances to Step 2 (step = 'mfa') | Non-admin email rejected cleanly |
| ADM-UC-002 | ADM-SCR-001 | 6-box MFA array (F-ADM-02), Verify & Enter Console, Demo Fill | Verify genuine MFA factor server-side then grant Admin session; demo code forbidden. | Sets adminMfaVerified = true; logs audit |
| ADM-UC-003 | ADM-SCR-001 | Forgot Password inputs (F-ADM-03), Send Instructions | Displays success step; returns to login | Requires matching passwords >=8 chars |
| ADM-UC-004 | ADM-SCR-002 | Sidebar Sign Out button, Confirmation modal | Clears MFA session; routes /admin/auth | Navigating back blocks console access |
| ADM-UC-005 | ADM-SCR-003 | Timeframe Dropdown (30d/90d/all), 3-KPI horizon tiles | Recalculates metrics; deep-links to Users/Projects/Verification | KPIs match underlying store counts |
| ADM-UC-006 | ADM-SCR-003 | Registrations Line SVG, User Distribution Donut SVG | Displays vector curves and role percentages accurately | SVG paths render cleanly without errors |
| ADM-UC-007 | ADM-SCR-004 | Search input, Role filter, Account State filter | Live-filters table rows; updates active filter count | Instant client-side filtering |
| ADM-UC-008 | ADM-SCR-004 | Table row, View Details → button | Slides open User Detail panel with project pills | Displays token version & login history |
| ADM-UC-009 | ADM-SCR-004 | Suspend User Account button, Suspend Modal (F-ADM-04) | Sets accountState = 'Suspended', increments tokenVersion | Self-suspension blocked; logs audit |
| ADM-UC-010 | ADM-SCR-004 | Reactivate Account button, Reactivate Modal (F-ADM-05) | Restores Active status; emits toast | Target user can log in again |
| ADM-UC-011 | ADM-SCR-004 | Export Directory button with icon | Triggers buildzync-users-directory.csv download | Contains all columns and matching rows; backend minimisation/export audit required. |
| ADM-UC-012 | ADM-SCR-005 | Privacy Lock Banner (ap-banner--amber) | Confirms site chat/wages are locked | Reinforces tenant privacy boundary |
| ADM-UC-013 | ADM-SCR-005 | Lifecycle Tabs (ALL/Active/Draft/etc.), District Popover | Filters project card grid in real time | Multi-district filtering works cleanly |
| ADM-UC-014 | ADM-SCR-005 | Project Card, Inspect Project →, Overview/Participants tabs | SERVER REDACTED metadata-only project inspection; no default contract sum/financial progress/address/Owner contact. | No restricted fields in API payload/export even if prototype shows them. |
| ADM-UC-015 | ADM-SCR-006 | 7 Status KPI tiles (Pending Review, Verified, etc.) | Live-toggles queue filter to matching status | Badge counts match table rows |
| ADM-UC-016 | ADM-SCR-006 | Queue Table, Review Case → button | Opens Verification Review panel with 4 tabs | Previews applicant BRN and CIDA grade |
| ADM-UC-017 | ADM-SCR-006 | Evidence History tab, Document links | Displays uploaded file versions and metadata | Documents open in zoomable preview |
| ADM-UC-018 | ADM-SCR-006 | Checklist tab, Checkbox controls (CHK-BRN..CHK-ID) | Updates checklist state in store | Mandatory check before approval |
| ADM-UC-019 | ADM-SCR-006 | Approve Verification CTA, Decision Modal (F-ADM-06) | Updates org to Verified; unlocks public directory | Blocked if any checklist item unchecked |
| ADM-UC-020 | ADM-SCR-006 | Request More Info / Reject / Revoke buttons | Sets state to Needs Information/Rejected/Revoked | Blocks contractor commercial operations |
| ADM-UC-021 | ADM-SCR-007 | Platform Inbox stream, Read State & Category filters | Filters stream; deep-links to target module | Unread dot updates dynamically |
| ADM-UC-022 | ADM-SCR-007 | Announcement Composer (F-ADM-08), Publish Announcement | Broadcasts alert to selected audience; logs audit | Appends to Announcement History |
| ADM-UC-023 | ADM-SCR-007 | Delivery Health tab, Retry Delivery button | Retries message delivery; updates status | Handles email/SMS failure states |
| ADM-UC-024 | ADM-SCR-008 | Activity / Sign-In / Access Denied tabs, Outcome filter | Displays chronological forensic log table | Forensics distinguish auth from access |
| ADM-UC-025 | ADM-SCR-008 | Forensic table row, Inspect → button | Opens Event Detail Modal with raw JSON payload | Displays actor, IP, and policy reference |
| ADM-UC-026 | ADM-SCR-008 | Export Audit Log button with icon | Downloads buildzync-audit-log.csv; logs export event | Contains complete audit parameters; backend minimisation/export audit required. |
| ADM-UC-027 | ADM-SCR-009 | Settings Hub Navigation Cards (templates, policies, etc.) | Navigates to selected configuration sub-view | Updates breadcrumb path |
| ADM-UC-028 | ADM-SCR-009 | Template Library table, Template Editor (F-ADM-09) | Updates template in store; emits toast | Supports token placeholders |
| ADM-UC-029 | ADM-SCR-009 | Policy & Help table, Policy Editor (F-ADM-10) | Updates published policy record | Versions increment cleanly |
| ADM-UC-030 | ADM-SCR-009 | My Profile tab, Edit profile CTA, Profile Form (F-ADM-11) | Updates admin profile details in store | Validates non-empty name and email |
| ADM-UC-031 | ADM-SCR-009 | Security tab, Token Version & Failed Logins display | Displays active security credentials | Displays current tokenVersion |
| ADM-UC-032 | ADM-SCR-009 | Sessions tab, Revoke Other Active Sessions CTA | Invalidates secondary sessions; shows toast | Increments tokenVersion |
| ADM-UC-033 | ADM-SCR-009 | Service Categories list, Status toggle button | Toggles category status; updates contractor forms | Syncs to contractor directory chips |
| ADM-UC-034 | ADM-SCR-009 | Privacy Isolation Rules box | Displays strict data boundaries | Reaffirms zero-access rules |
| ADM-UC-035 | ADM-SCR-006 | Contractor Appeal Case (status === 'Appealed') | Appeal adjudication updates verification case only; account access status remains independent. | No automatic account un-suspension or commercial unlock without authorised status decision. |

## 12. Mandatory acceptance test suite — 35 journeys + negative security cases

Each source UC above must have automated E2E + relevant server-contract coverage. The following executable test intent maps to source IDs and supplements them with cross-cutting negative tests; it does not claim tests have been run.

| Test | Scenario | Required outcome |
| --- | --- | --- |
| ADM-AT-01 | Admin public self-registration attempt | Deny; no public Admin registration page/API. |
| ADM-AT-02 | Correct password without MFA | Deny protected data and routes until verified MFA. |
| ADM-AT-03 | Demo MFA 123456 / fixed one-click autofill | Cannot authenticate production account; remove demo action. |
| ADM-AT-04 | Invalid/expired/replayed MFA and repeated failures | Server rejects; audit/limits applied under signed-off security policy. |
| ADM-AT-05 | Admin sign-out and token reuse | Backend invalidates session; no cached project/user sensitive data on back navigation. |
| ADM-AT-06 | Dashboard timeframe and KPI navigation | Counts match scoped filters with working endpoints and correct drill-down. |
| ADM-AT-07 | User search, role and state filters | Query returns only permitted fields, paginated; no cross-role leakage. |
| ADM-AT-08 | User detail and restricted data | Only fields permitted to Admin are returned; no password hashes. |
| ADM-AT-09 | Suspension missing policy reason | Reject with validation; do not change account state. |
| ADM-AT-10 | Suspend active user with valid rationale | Reasoned state transition + audit + all old sessions revoked. |
| ADM-AT-11 | Attempt Admin self-suspension | Deny both UI and backend. |
| ADM-AT-12 | Reinstate account | Independent reasoned state transition; old suspension history remains. |
| ADM-AT-13 | User directory CSV export | Authorised, sanitised fields only; export audit recorded. |
| ADM-AT-14 | Admin project registry filter | Read-only minimised project metadata; no restricted contract/financial/private fields. |
| ADM-AT-15 | Search by restricted project owner/plot data | No data inference via search suggestions, filters, errors or exports. |
| ADM-AT-16 | Verification queue KPI/case open | Case IDs, state and evidence versions match backend records. |
| ADM-AT-17 | Verification evidence file access | Private authorised view only; expired links and unrelated company denied. |
| ADM-AT-18 | Approve without completed checklist | Server denies even if frontend bypassed. |
| ADM-AT-19 | Approve verified case with requirements | Record reason/checklist/expiry/version and notification. |
| ADM-AT-20 | Needs-info, reject, revoke | Reason required; prior evidence and decisions preserved. |
| ADM-AT-21 | Appeal to verification decision | Revision-bound decision; appeal alone never reactivates account. |
| ADM-AT-22 | Notifications filter and deep links | Visibility re-authorised on destination; read status not approval. |
| ADM-AT-23 | Announcement publish with scoped audience | Versioned publish; selected audience only; audit emitted. |
| ADM-AT-24 | Repeated announcement delivery/retry | Idempotent retry; no duplicate records or audience leakage. |
| ADM-AT-25 | Audit Activity/Sign-in/Denied filters | Chronological, server-owned, authorised records only. |
| ADM-AT-26 | Audit event detail includes tokens/private payload | Sensitive payload redacted; no secrets in UI. |
| ADM-AT-27 | Audit CSV export | Role-limited and minimised; export itself logged. |
| ADM-AT-28 | Template editor / save | Server validation; version preservation; no unsafe script/token exposure. |
| ADM-AT-29 | Policy/help publish | Correct revision + audit; previous version accessible under policy. |
| ADM-AT-30 | Own profile change and session revocation | Cannot escalate roles; revoke-other-sessions invalidates tokens. |
| ADM-AT-31 | Category status toggle | Authorized taxonomy change only; no supplier login enabled. |
| ADM-AT-32 | Admin attempts to attest GRN / approve variation | 403 denied; zero mutation and audit of attempt. |
| ADM-AT-33 | Suspended Contractor signs in with Google | Google identity success does not bypass BuildZync account restriction. |
| ADM-AT-34 | Other-organisation private document/AI vault request | Denied even by manually constructing API URL. |
| ADM-AT-35 | Open legacy complaint/support/trial/moderation route | Not registered as active Admin product module. |
| ADM-AT-36 | Concurrent verification/restriction submissions | Stale version rejected; no duplicate history or double decision. |

## 13. Source requirement preservation — UR-ADM-001..120 review & disposition

**Source fidelity statement:** The v2.1 Admin URS references a 120-ID historical catalogue, but its supplied appendix actually contains **112 explicit UR-ADM rows**. The eight absent source rows are `UR-ADM-002`, `UR-ADM-064`, `UR-ADM-067`, `UR-ADM-081..084`, and `UR-ADM-106`. They remain **SOURCE NOT PRESENT**, not invented. All 112 existing source wordings are preserved verbatim below as audit evidence. Older supplier accounts, five contractor roles, complaint/support ticket product and Super Admin permissions are **not made active** by their presence in this appendix.

| Historical ID | Exact v2.1 source requirement (when supplied) | v2.2 scope disposition |
| --- | --- | --- |
| UR-ADM-001 | The Admin must be able to log in securely to the BuildZync Admin Portal. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-002 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-003 | The Admin must be able to reset a forgotten password through a secure recovery procedure. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-004 | The Admin must be able to securely log out. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-005 | The Admin must be able to view and update their own permitted profile information. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-006 | The Admin must use multi-factor authentication (MFA) when accessing the Admin Portal. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-007 | The Admin must be able to view the total number of registered platform users. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-008 | The Admin must be able to view registered contractor and supplier organisation counts. | REINTERPRETED — NO SUPPLIER ACCOUNTS |
| UR-ADM-009 | The Admin must be able to view active, pending and suspended account counts. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-010 | The Admin must be able to view the count of registered projects without automatically accessing their private contents. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-011 | The Admin must be able to view pending business verification requests. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-012 | The Admin must be able to view unresolved platform complaints and support requests. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-013 | The Admin must be able to view recent authorised platform administration activity. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-014 | The Admin must be able to open relevant pending actions directly from dashboard summaries. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-015 | The Admin must be able to view registered platform accounts within authorised access scope. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-016 | The Admin must be able to search accounts by name, email, user ID or organisation. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-017 | The Admin must be able to filter users by account category and account status. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-018 | The Admin must be able to view permitted registered-user profile information. | CURRENT / REINTERPRETED |
| UR-ADM-019 | The Admin must be able to identify Project Owner, Main Contractor, Supplier and supported internal user account categories. | REINTERPRETED — NO SUPPLIER ACCOUNTS |
| UR-ADM-020 | The Admin must be able to view an account registration date and account state. | CURRENT / LIMITED TO FINAL UI |
| UR-ADM-021 | The Admin must be able to investigate reported account-access problems without viewing user passwords. | CURRENT WITH SECURITY GUARD |
| UR-ADM-022 | The authorised Admin must be able to suspend a user account for a documented justified reason and invalidate its active sessions. | CURRENT / REINTERPRETED |
| UR-ADM-023 | The authorised Admin must be able to reactivate a suspended account after a documented review. | CURRENT / REINTERPRETED |
| UR-ADM-024 | The Admin must be able to view audit history of administrative actions against a user account. | CURRENT / REINTERPRETED |
| UR-ADM-025 | The Admin must be able to view registered main-contractor organisations. | CURRENT / REINTERPRETED |
| UR-ADM-026 | The Admin must be able to view registered material-supplier and hardware-store organisations. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-027 | The Admin must be able to search and filter organisations. | CURRENT / REINTERPRETED |
| UR-ADM-028 | The Admin must be able to view authorised company profiles, services, operating areas and registration data. | CURRENT / REINTERPRETED |
| UR-ADM-029 | The Admin must be able to view each organisation account state separately from its verification state. | CURRENT / REINTERPRETED |
| UR-ADM-030 | The Admin must be able to flag and review possibly duplicate organisation registrations without automatically merging records. | CURRENT / REINTERPRETED |
| UR-ADM-031 | The authorised Admin must be able to restrict or restore an organisation’s platform access for a recorded reason, without managing its staff or project work. | CURRENT / REINTERPRETED |
| UR-ADM-032 | The Admin must be able to view recorded company restriction, restoration and review history. | CURRENT / REINTERPRETED |
| UR-ADM-033 | The Admin must be able to receive contractor and supplier verification submissions. | REINTERPRETED — NO SUPPLIER ACCOUNTS |
| UR-ADM-034 | The Admin must be able to view pending verification requests. | CURRENT / REINTERPRETED |
| UR-ADM-035 | The authorised Admin must be able to access submitted business registration and relevant supporting evidence. | CURRENT / REINTERPRETED |
| UR-ADM-036 | The Admin must be able to assess company details against uploaded evidence and capture the check outcome. | CURRENT / REINTERPRETED |
| UR-ADM-037 | The authorised Admin must be able to approve verification after required checks. | CURRENT / REINTERPRETED |
| UR-ADM-038 | The authorised Admin must be able to reject verification and record a reason. | CURRENT / REINTERPRETED |
| UR-ADM-039 | The Admin must be able to request missing documents or corrections without deleting earlier evidence. | CURRENT / REINTERPRETED |
| UR-ADM-040 | The Admin must be able to record and display Not Submitted, Pending Review, Needs Information, Verified, Rejected and Revoked/Expired verification states as relevant. | CURRENT / REINTERPRETED |
| UR-ADM-041 | The system must notify the company of verification outcomes or further-information requests. | CURRENT / REINTERPRETED |
| UR-ADM-042 | The Admin must be able to review previous submissions, decisions and their supporting evidence. | CURRENT / REINTERPRETED |
| UR-ADM-043 | The Admin must be able to review expired/revoked evidence and verification appeals with an audit trail. | CURRENT / REINTERPRETED |
| UR-ADM-044 | The Admin must be able to view reported contractor and supplier public marketplace profiles. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-045 | The Admin must be able to review complaints about misleading company profile details. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-046 | The Admin must be able to inspect reported contractor portfolio content. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-047 | The Admin must be able to review reported marketplace ratings and reviews. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-048 | The Admin must be able to investigate apparently fraudulent, abusive or policy-violating reviews. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-049 | The authorised Admin must be able to hide or remove content violating published policies, with recorded reason. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-050 | The authorised Admin must be able to restore restricted content after review. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-051 | The Admin must be able to retain moderation decisions, notify the affected user and support review/appeal. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-052 | The Admin must be able to receive platform-related complaints. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-053 | The Admin must be able to view complaints permitted for their role. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-054 | The Admin must be able to search or filter cases by type, state, date and priority. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-055 | The Admin must be able to read complaint descriptions and legitimately accessible supporting evidence. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-056 | The authorised Admin must be able to assign a complaint to another authorised administrator or retain responsibility. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-057 | The Admin must be able to request relevant additional information from involved parties. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-058 | The Admin must be able to move a complaint through a recorded investigation workflow. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-059 | The Admin must be able to record platform-policy or platform-support actions without altering construction contracts or approvals. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-060 | The Admin must be able to notify involved parties of permitted complaint updates. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-061 | The Admin must be able to close a complaint with an outcome and reason. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-062 | The Admin must be able to view complaint history and reopen or review an appealed complaint where authorised. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-063 | The Admin must be able to receive support requests from Project Owners, Contractors and Suppliers, including users unable to sign in. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-064 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-065 | The authorised Admin must be able to assign a ticket to an appropriate Admin account; a separate support department is not required. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-066 | The Admin must be able to respond to support requests through a recorded communication channel. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-067 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-068 | The Admin must be able to escalate unresolved technical or security incidents through an authorised channel. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-069 | The Admin must be able to close a resolved ticket and record its resolution. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-070 | The Admin must be able to retrieve previous support conversation and outcome history. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-071 | The Admin must be able to view permitted project metadata required for platform support and operational counts. | CURRENT / REINTERPRETED |
| UR-ADM-072 | The Admin must be able to view project counts by Draft, Active, Completed and other relevant states. | CURRENT / REINTERPRETED |
| UR-ADM-073 | The Admin must be able to search a project by project ID or other permitted metadata. | CURRENT / REINTERPRETED |
| UR-ADM-074 | The authorised Admin must be able to identify relevant organisations and participants when required to handle a documented support or security case. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-075 | The Admin must be able to associate project metadata with reported platform issues without assuming access to private budgets, quotations, drawings or messages. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-076 | The Admin must be able to view important platform administration notifications. | CURRENT / REINTERPRETED |
| UR-ADM-077 | The authorised Admin must be able to issue approved platform announcements to permitted user groups. | CURRENT / REINTERPRETED |
| UR-ADM-078 | The system must send relevant account verification, restriction and support-outcome notifications. | CURRENT / REINTERPRETED |
| UR-ADM-079 | The authorised Admin must be able to view failures of security- or verification-related notifications. | CURRENT / REINTERPRETED |
| UR-ADM-080 | The authorised Admin must be able to retry eligible failed notices with duplicate-prevention controls. | CURRENT / REINTERPRETED |
| UR-ADM-081 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-082 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-083 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-084 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-085 | Every Admin must access only modules and records authorised for their current administrative role. | CURRENT WITH SECURITY GUARD |
| UR-ADM-086 | The authorised Admin must be able to view suspicious sign-in and access events. | CURRENT WITH SECURITY GUARD |
| UR-ADM-087 | The authorised Admin must be able to register and investigate reported security incidents. | OPEN / LIMITED INTERPRETATION |
| UR-ADM-088 | The authorised Admin must be able to inspect sensitive administrative action logs under least-privilege permissions. | CURRENT WITH SECURITY GUARD |
| UR-ADM-089 | The authorised Admin must be able to search audit entries by date, actor, action and affected record. | CURRENT WITH SECURITY GUARD |
| UR-ADM-090 | The authorised Admin must be able to view important operational errors or failed background tasks without unrestricted infrastructure access. | OPEN / LIMITED INTERPRETATION |
| UR-ADM-091 | The authorised Admin must be able to view backup/recovery status when that operational monitoring capability is deployed. | OPEN / LIMITED INTERPRETATION |
| UR-ADM-092 | The authorised Admin must be able to document security incident containment, investigation and resolution. | OPEN / LIMITED INTERPRETATION |
| UR-ADM-093 | The Admin must be able to view user registration summaries. | CURRENT / REINTERPRETED |
| UR-ADM-094 | The Admin must be able to view contractor and supplier organisation summaries. | REINTERPRETED — NO SUPPLIER ACCOUNTS |
| UR-ADM-095 | The Admin must be able to view company-verification workload and outcome statistics. | CURRENT / REINTERPRETED |
| UR-ADM-096 | The Admin must be able to view complaint and support-ticket status summaries. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-097 | The Admin must be able to filter permitted platform reports by time range. | CURRENT / REINTERPRETED |
| UR-ADM-098 | The Admin must be able to export only authorised and appropriately minimised platform reports. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-099 | The authorised Admin must be able to maintain approved construction-service and supplier-material categories. | REINTERPRETED — NO SUPPLIER ACCOUNTS |
| UR-ADM-100 | The authorised Admin must be able to change approved basic operational settings within a controlled configuration scope. | CURRENT / REINTERPRETED |
| UR-ADM-101 | The authorised Admin must be able to manage approved notification-message templates. | CURRENT / REINTERPRETED |
| UR-ADM-102 | The authorised Admin must be able to update authorised platform policy, help and support information. | CURRENT / REINTERPRETED |
| UR-ADM-103 | IF trial-based company access is approved, the authorised Admin must be able to view company trial status. | CONDITIONAL — NOT ACTIVE |
| UR-ADM-104 | IF trial-based company access is approved, the authorised Admin must be able to manually start, extend or terminate a trial with a recorded reason. | CONDITIONAL — NOT ACTIVE |
| UR-ADM-105 | IF trial-based company access is approved, the authorised Admin must be able to view trial expiry and access-entitlement history. | CONDITIONAL — NOT ACTIVE |
| UR-ADM-106 | No complete requirement wording provided in the v2.1 source appendix. Do not invent. | SOURCE NOT PRESENT |
| UR-ADM-107 | The Admin must be able to request additional verification evidence without removing previously supplied evidence. | CURRENT WITH SECURITY GUARD |
| UR-ADM-108 | The Admin must be able to view the history and justification for verification rejection, revocation or reinstatement. | CURRENT WITH SECURITY GUARD |
| UR-ADM-109 | The Admin must be able to distinguish account/login status from business verification status. | CURRENT WITH SECURITY GUARD |
| UR-ADM-110 | The Admin must be able to flag suspiciously duplicate users for human review without automatically merging them. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-111 | The authorised Admin must record the reason, actor and timestamp for account suspension, restriction and reinstatement. | CURRENT WITH SECURITY GUARD |
| UR-ADM-112 | The system must prevent the Admin from opening private project material without a separately authorised support or security basis. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-113 | Any exceptional access to private project records must have recorded justification, limited scope and duration, and a searchable audit record. | OPEN / LIMITED INTERPRETATION |
| UR-ADM-114 | The Admin must be able to see delivery and retry status of important account-security and verification notifications. | CURRENT WITH SECURITY GUARD |
| UR-ADM-115 | The Admin must be able to manage complaints without altering contractor purchase orders, client decisions, project agreements, or work acceptance. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-116 | The Admin must be able to view historical account-restriction decisions even after reinstatement. | CURRENT WITH SECURITY GUARD |
| UR-ADM-117 | The system must prevent an Admin from granting permissions beyond their delegated authority. | REINTERPRETED / PRIVACY-GATED |
| UR-ADM-118 | The Admin must be able to handle recovery support for a user who is locked out or suspended without requiring that user to sign in first. | SUPERSEDED / EXTERNAL-ONLY |
| UR-ADM-119 | The system must audit significant Admin actions with actor, target, outcome, reason and timestamp. | CURRENT WITH SECURITY GUARD |
| UR-ADM-120 | The authorised Admin must be able to monitor unresolved security incidents and the current action owner. | OPEN / LIMITED INTERPRETATION |

## 14. Open decisions — do not infer implementation approval

| Decision | Area | Unresolved question / safe default |
| --- | --- | --- |
| ADM-OPEN-01 | MFA implementation | Authenticator enrollment/recovery, clock skew, lockouts, reset identity proof, trusted-device policy. Mandatory MFA itself is NOT open. |
| ADM-OPEN-02 | Admin project field visibility | Final per-field disclosure matrix, allowed participant metadata and whether any time-bound exceptional private access exists. Until approval deny private access. |
| ADM-OPEN-03 | Contractor verification evidence/eligibility | Required BRN/CIDA checks by company type; expiry/appeal criteria; pending-verification directory/tender capabilities. |
| ADM-OPEN-04 | Account restriction governance | Thresholds, notification/appeal and whether reinstatement requires second approver. Must log reason and revoke sessions. |
| ADM-OPEN-05 | Notification delivery provider | Email/SMS/push channels, retry ceilings, failure/backoff, audience controls, permitted messaging templates. |
| ADM-OPEN-06 | Data retention/security operations | Retention for accounts, verification evidence, access logs, CSV exports, incident escalation, PDPA and backup RPO/RTO policies. |
| ADM-OPEN-07 | Dashboards + scale | Server-side pagination standard, aggregate calculation definitions, KPI reporting time zone, export limits and SLOs. |
| ADM-OPEN-08 | Google social identity cross-app | Owner and Contractor real Google OIDC mandatory; related API/DB identity updates pending. Does NOT authorise Admin Google sign-in. |
| ADM-OPEN-09 | AI/platform operator boundaries | No Admin AI model management or cross-tenant AI Vault access invented; approve separate capability if ever added. |
| ADM-OPEN-10 | Admin-specific API/DB contract reconciliation | Map 35 Admin UCs to successor typed OpenAPI and EF Core/PostgreSQL access projections, then run integration/security tests. |

## 15. Implementation handover checklist & source inventory

| Workstream | Done when |
| --- | --- |
| UI | All 9 `ADM-SCR` screens, responsive subviews, all 35 `ADM-UC` interactions preserve approved layout and work end to end. |
| Backend/API | Every consequential Admin action uses server-side authorisation, proper DTOs, errors, idempotency/version checks and audit. |
| Identity | Privileged Admin sign-in, MFA and session revocation are live; no demo/pass-through credentials. |
| Contractor verification | Case evidence, approvals, corrections, appeals and notifications preserve exact history. |
| Privacy | Admin projects/search/export endpoints physically exclude forbidden fields by default; test negative paths. |
| Audit/export | Audit append-only, exports minimised, event detail redacted, attempted violations logged appropriately. |
| Cross-app | Contractor status changes are consistent with Admin decisions; Owner/Contractor Google login unaffected by Admin auth model. |
| Traceability | 9 screen IDs, 35 use case IDs, 120-row historical review (including absent source IDs), 36 acceptance tests tracked. |
| Sign-off | All OPEN decisions have owner, approved default or gate; no prototype accepted as production test evidence. |

**Source list:** (1) `05_Platform_Admin_URS_User_Journeys_Web_UX_v2.1.docx`; (2) `BuildZync_Admin_Portal_UI_UX_Architecture_Handover_CORRECTED_v2.1.md`; (3) `BuildZync_Master_BRD_Product_Scope_v2.2_Final_Corrected.md`; (4) `BuildZync_Project_Owner_URS_User_Journeys_Mobile_UX_v2.2_Final_Corrected.md`; (5) `BuildZync_Main_Contractor_PM_URS_User_Journeys_Web_UX_v2.2_Final_Corrected.md`; (6) `06_Master_End_to_End_Journeys_Workflows_Statuses_v2.1.docx`; (7) `07_IA_Permissions_Conceptual_Data_Traceability_v2.1.docx`; (8) corrected shared API v2.3 and database/ER v3.1 as downstream technical references.

