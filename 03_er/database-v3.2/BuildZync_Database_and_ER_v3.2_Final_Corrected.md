# BuildZync — Final Corrected Database Tables & ER Architecture

**Document ID:** BZ-DB-ARCH-2026-V3.2-CORRECTED  
**Edition:** v3.2 — Final corrected cross-app implementation design, 17 November 2026  
**Database:** PostgreSQL 16+; pgvector where the approved model requires it  
**ORM / backend:** EF Core + Npgsql / ASP.NET Core  
**Coverage:** Owner Flutter, Contractor + restricted Supervisor Angular, Admin Angular; shared ASP.NET Core backend including C# AI/RAG services  
**Design status:** **Corrected implementation handover candidate, pending approval of OPEN policies and dependent API v2.4 revision.** Product-level OPEN decisions and migration / security / load-testing gates remain explicitly listed; this document is NOT evidence that APIs, SQL migrations, deployments or QA passed.

> **Authority and change precedence:** Master BRD v2.2 Final Corrected, Owner URS v2.2, Contractor URS v2.2, Admin URS v2.2, and three corrected UI/UX handovers v2.1; current product decision: real Google Sign-in/Sign-up required for Owner and Contractor PM. The corrected API Contract v2.3 and DB v3.1 remain technical **input** only where superseded by this schema's Google identity and proposed money standard. Specific monetary precision/rounding and legal/privacy settings still require stakeholder sign-off; this DB design does not claim the API v2.3 or deployed software has already been changed.

## 1. Executive baseline

- Exactly **3 deployable applications**: Owner Mobile, Contractor Web (with site-restricted role workspace), Platform Admin Web. No fourth Supervisor app. Workers and outside suppliers have **no BuildZync login**. No support/complaint tickets, supplier marketplace transactions or payment gateway. Restricted SiteEngineer appears in the latest Contractor UI but **its onboarding and permissions require sign-off**; Engineer never inherits Supervisor-only attendance or physical GRN write privileges by default.
- **Private tendering only**. A competitive Owner tender invites **2–3** unique contractor organisations; a Direct Quotation Request invites **one**. Contractor-created private Owner-linking is **feature gated** pending Owner UX and security sign-off; not an automatically available self-service route.
- Source record workflow explicitly separates **Created, Submitted, PM Reviewed, Returned, Published, Owner Viewed, Owner Accepted**. Only PM-published evidence/documents/approved relevant records reach Owner APIs. Admin gets governance-only metadata by default; Contractor private margins and bank slips are not Admin-visible.
- Money moves externally. A claim, Owner bank-slip entry, Contractor receipt verification, payment allocation and final reconciliation are distinct events. Original signed agreement remains immutable. Changes to contract value are backed by a unique, approved incremental adjustment ledger entry.
- UUID / ULID or equivalent opaque IDs are recommended; examples retain `VARCHAR(64)` for compatibility with the 52-table source. Nullable budgets supported for Draft only. Auth, RLS, file storage, email/SMS, payment reconciliation and AI integrations need real implementation, not just database fields. AI feature-specific data contracts are retained from v3.1 and expanded here.

### 1.1 Inventory

| Measure | Value |
|---|---:|
| Original v2.0 database tables preserved by name | 52 |
| New normalized supporting tables (including 6 v3.1 AI additions + 4 v3.2 additions) | 46 |
| Total proposed implementation tables | 98 |
| Total documented columns | 1180 |
| Explicit field-level foreign-key references in the data dictionary | 292 |
| Logical domains | 8 |

**Counting note:** new supporting entities are not asserted as user-authored requirements by name. They are architecture-derived realizations of final UI/API behavior, such as versioning, outbox deletion, immutable payment events and cross-role publication.

### 1.1.1 Mandatory Google identity and consistent money architecture (v3.2 changes)

- **Owner and Contractor Google Sign-in/Sign-up is required product scope**, not an optional integration. OIDC success authenticates a provider identity; it does **not** verify a contractor firm, accept a staff invitation, authorise a project or activate a construction agreement.
- `user_external_identities` (T95) stores the unique `issuer` + stable Google `subject` association to BuildZync `users`; verified email is metadata, **never an automatic account-merging key**. Account linking demands existing-session proof or another approved verification challenge. Store no raw Google access/refresh/ID tokens here by default.
- Admin remains credential + MFA. A Google Authenticator TOTP code is **not** Google social login. Supervisor access remains invited/project-assigned; no auto-registration by Google for an uninvited staff account.
- **Proposed cross-app money representation:** amounts/totals in signed `BIGINT *_minor_units` representing **LKR cents**; LKR 1,234.56 is sent as `"123456"` with `currency: "LKR"`. Prices expressed per physical unit can remain `NUMERIC(18,4)` decimal LKR and require a documented rounding policy at total computation. Database v3.1 uses **whole-LKR `BIGINT`**, and API v2.3 expects **whole-LKR JSON numbers**; those documents are **not yet compatible** with this proposal and must be versioned together before implementation.
- The DB is a design reference, not generated EF Core migration code. No production runtime, RLS, Google/OIDC integration, RAG pipeline, ML.NET training, unit tests or contract tests are claimed complete.

### 1.1.2 AI scope and release boundary

- **11 UI-designed AI capabilities:** matchmaker, scope writer, budget check, quotation comparison, BOQ risk, agreement explanation, company AI vault, BOQ draft, trilingual voice daily log, trilingual chat translation/formalization, and advisory visual milestone check.
- **3 additional planned AI capabilities with incomplete dedicated UX and production controls:** scope-creep candidate alert / variation draft, cost-overrun forecast, schedule-slippage forecast. These remain within the intended AI architecture coverage, but require approved UI workflows, acceptance tests, consent rules and activation gates; keep feature configuration disabled until those prerequisites are met.
- Guest Owner Directory AI Matchmaker (`OWN-SCR-006`) must remain **ephemeral without database AI job persistence** until sign-in, because `ai_job_runs.requested_by_user_id` is required. Public matching may use verified public directory attributes only; it must not retrieve private company-vault knowledge.
- PostgreSQL tables store persisted inputs, model lineage, structured outputs, human reviews and audit; cloud AI execution, secure object deletion, model evaluation, prompt governance and translations still require implementation and testing.

### 1.2 Source-to-design precedence

| Rank | Material | Use and limitations |
|---|---|---|
| 1 | Master BRD v2.2; Owner/Contractor/Admin URS v2.2 | Mandatory Google identity, current scope, role permissions, acceptance and privacy boundaries |
| 2 | Corrected Owner / Contractor / Admin UI handovers v2.1 and cross-application contract | Approved UI interactions and role-visible screen mapping; newer product decisions supersede demo-only behavior |
| 3 | Corrected Shared API Contract v2.3 and endpoint register | 264 candidate operations and 14 AI features; Google and money DTO amendments **still required** |
| 4 | DB v3.1 AI-Ready document | Source data dictionary and 94-table physical design; all original definitions retained and extended below |
| 5 | Original BRD/URS v2.1, legacy API v2.2, DB v2.0 | Historical traceability only; removed modules are not revived |

### 1.3 Important product / technical decisions carried as OPEN

| ID | Decision still requiring explicit approval | Safe implementation default |
|---|---|---|
| O-01 | SiteEngineer secure creation, permissions and staffing UX | Feature-flag Engineer off; Supervisor-only attendance and physical receipts |
| O-02 | Owner acceptance UI for Contractor-originated private project | Feature-flag private Owner linking off until authorised recipient acceptance, decline, recovery and mutual confirmation exist |
| O-03 | Automatic finance adjustment for selected finish upgrades | **No automatic contract value adjustment**; approval creates a separately unique posted delta/variation |
| O-04 | Exact finance rounding, allowance/tax treatment, payment evidence rules, advance salary claim sign-off | Proposed v3.2 amounts use integer minor units (cents) in `BIGINT` columns; decide rounding, taxes, rates and safe API v2.4 migration before financial implementation |
| O-05 | Precise Admin metadata fields and permitted compliance document exemptions | Deny commercial values, bank slips and private Owner contact/location data by default |
| O-06 | Deadline/expiry/amendment negotiation and contract execution evidence | Immutable quotes and signatures; publish deadline and legal method only after decision |
| O-07 | Project retention/deletion, muster consent, precise GPS storage, file purge SLA | Minimise data, separately manage durable deletion and lawful retention |
| O-08 | Embedding model and dimensions, operational AI features | Current `vector(1536)` treated as **configuration compatibility check**, not universally valid |
| O-09 | Dedicated production UI/API and privacy approval for AI Scope-Creep, Cost Overrun and Schedule Slippage | Features remain documented scope but activation gated until reviewed UX/API; no autonomous financial or contractual changes |

**v3.2 decision note:** the proposal is to standardize monetary totals on minor units, but stakeholder-approved tax, discount, half-cent rounding, maximum monetary range and v2.3-to-v2.4 rollout remain **OPEN**. This file describes an implementable target; it is not a change-approved database migration. All 14 AI capabilities are covered, while ML model training infrastructure is conditional on actual data/model needs.

## 2. Conceptual ER topology and design domains

The Mermaid diagrams below are maintained as editable source in this `.md`. In the accompanying PDF the same logical hub relationships are visualised as rendered relationship diagrams. Both are *review diagrams*; the field-level FK tables and constraints are authoritative for physical schema implementation. Solid lines mean a named FK; inferred inheritance is never treated as a FK.

### 2.1 Application and data hubs

```mermaid
flowchart TB
    OA[Owner Mobile] --> API[Shared ASP.NET Core API]
    CW[Contractor Web + restricted field roles] --> API
    AW[Platform Admin Web] --> API
    API --> PG[(PostgreSQL 16+)]
    PG --> ID[Identity & projects]
    PG --> TN[Tender & agreements]
    PG --> EX[Tasks & site records]
    PG --> PR[Procurement]
    PG --> FI[Finance & handover]
    PG --> GO[Governance & AI vault]
```

### 2.2 Identity, authentication and contractor organisations

```mermaid
erDiagram
    organisations ||--o{ users : "organisation_id"
    users ||--o{ organisations : "owner_pm_user_id"
    organisations ||--o{ staff_invitations : "org_id"
    users ||--o{ staff_invitations : "invited_by_user_id"
    organisations ||--o{ staff_assignments : "org_id"
    users ||--o{ staff_assignments : "user_id"
    organisations ||--o{ organisation_memberships : "org_id"
    users ||--o{ organisation_memberships : "user_id"
    users ||--o{ auth_sessions : "user_id"
    users ||--o{ auth_challenges : "user_id"
```

### 2.3 Projects, ownership and private invitation links

```mermaid
erDiagram
    users ||--o{ projects : "owner_user_id"
    projects ||--o{ project_attachments : "project_id"
    users ||--o{ project_attachments : "uploader_user_id"
    projects ||--o{ project_status_history : "project_id"
    users ||--o{ project_status_history : "changed_by_user_id"
    projects ||--o{ private_owner_invites : "project_id"
    users ||--o{ private_owner_invites : "claimed_by_user_id"
    projects ||--o{ project_memberships : "project_id"
    users ||--o{ project_memberships : "user_id"
    projects ||--o{ project_instructions : "project_id"
    users ||--o{ project_instructions : "issued_by_pm_user_id"
```

### 2.4 Tender, BOQ quotations and agreements

```mermaid
erDiagram
    projects ||--o{ tender_invitations : "project_id"
    quotations ||--o{ tender_invitations : "submitted_quotation_id"
    tender_rounds ||--o{ tender_invitations : "tender_round_id"
    tender_invitations ||--o{ tender_addendum_notes : "tender_invitation_id"
    projects ||--o{ tender_addendum_notes : "project_id"
    tender_rounds ||--o{ tender_addendum_notes : "tender_round_id"
    tender_invitations ||--o{ quotations : "tender_invitation_id"
    projects ||--o{ quotations : "project_id"
    quotations ||--o{ quotation_line_items : "quotation_id"
    quotations ||--o{ quotation_clarifications : "quotation_id"
    projects ||--o{ agreements : "project_id"
    quotations ||--o{ agreements : "quotation_id"
    projects ||--o{ tender_rounds : "project_id"
    tender_invitations ||--o{ tender_invitation_documents : "tender_invitation_id"
    agreements ||--o{ agreement_signatures : "agreement_id"
```

### 2.5 Execution, tasks, inspection and RFIs

```mermaid
erDiagram
    projects ||--o{ work_packages : "project_id"
    projects ||--o{ milestones : "project_id"
    work_packages ||--o{ milestones : "work_package_id"
    projects ||--o{ project_tasks : "project_id"
    milestones ||--o{ project_tasks : "milestone_id"
    work_packages ||--o{ project_tasks : "work_package_id"
    projects ||--o{ technical_rfis : "project_id"
    project_tasks ||--o{ technical_rfis : "task_id"
    projects ||--o{ quality_inspections : "project_id"
    project_tasks ||--o{ quality_inspections : "task_id"
    milestones ||--o{ quality_inspections : "milestone_id"
    projects ||--o{ task_dependencies : "project_id"
    project_tasks ||--o{ task_dependencies : "task_id"
    project_tasks ||--o{ task_evidence : "task_id"
    projects ||--o{ task_evidence : "project_id"
    project_tasks ||--o{ task_state_events : "task_id"
    projects ||--o{ task_state_events : "project_id"
    project_tasks ||--o{ task_defect_events : "task_id"
    projects ||--o{ task_defect_events : "project_id"
```

### 2.6 Site workforce, attendance and daily evidence

```mermaid
erDiagram
    projects ||--o{ attendance_records : "project_id"
    workforce_members ||--o{ attendance_records : "workforce_member_id"
    projects ||--o{ attendance_muster_verifications : "project_id"
    projects ||--o{ daily_site_reports : "project_id"
    projects ||--o{ workforce_daily_allocations : "project_id"
    workforce_members ||--o{ workforce_daily_allocations : "workforce_member_id"
    daily_site_reports ||--o{ daily_report_review_events : "report_id"
    projects ||--o{ safety_incidents : "project_id"
```

### 2.7 Materials, external procurement and receipts

```mermaid
erDiagram
    projects ||--o{ material_requests : "project_id"
    projects ||--o{ external_purchase_orders : "project_id"
    external_vendors ||--o{ external_purchase_orders : "vendor_id"
    material_requests ||--o{ external_purchase_orders : "material_request_id"
    external_purchase_orders ||--o{ material_receipts : "po_id"
    projects ||--o{ material_receipts : "project_id"
    external_purchase_orders ||--o{ purchase_order_lines : "purchase_order_id"
    material_requests ||--o{ purchase_order_lines : "material_request_id"
    material_receipts ||--o{ material_receipt_lines : "receipt_id"
    purchase_order_lines ||--o{ material_receipt_lines : "purchase_order_line_id"
    projects ||--o{ vendor_quote_records : "project_id"
    external_vendors ||--o{ vendor_quote_records : "vendor_id"
    material_requests ||--o{ vendor_quote_records : "material_request_id"
    projects ||--o{ vendor_invoice_records : "project_id"
    external_purchase_orders ||--o{ vendor_invoice_records : "purchase_order_id"
    external_vendors ||--o{ vendor_invoice_records : "vendor_id"
```

### 2.8 Commercial events, documents, decisions and handover

```mermaid
erDiagram
    projects ||--o{ agreements : "project_id"
    projects ||--o{ milestone_claims : "project_id"
    milestone_claims ||--o{ external_payment_records : "claim_id"
    projects ||--o{ external_payment_records : "project_id"
    projects ||--o{ project_documents : "project_id"
    projects ||--o{ variation_requests : "project_id"
    projects ||--o{ digital_handovers : "project_id"
    project_documents ||--o{ document_revisions : "document_id"
    projects ||--o{ document_revisions : "project_id"
    milestone_claims ||--o{ claim_line_items : "claim_id"
    projects ||--o{ external_payment_events : "project_id"
    milestone_claims ||--o{ external_payment_events : "claim_id"
    external_payment_records ||--o{ external_payment_events : "payment_record_id"
    external_payment_events ||--o{ payment_allocations : "payment_event_id"
    milestone_claims ||--o{ payment_allocations : "claim_id"
    projects ||--o{ contract_adjustment_entries : "project_id"
    agreements ||--o{ contract_adjustment_entries : "agreement_id"
    variation_requests ||--o{ variation_line_items : "variation_id"
    digital_handovers ||--o{ handover_events : "handover_id"
    projects ||--o{ handover_events : "project_id"
    projects ||--o{ project_chat_threads : "project_id"
    project_chat_threads ||--o{ project_chat_messages : "thread_id"
    projects ||--o{ project_chat_messages : "project_id"
```

### 2.9 Administration, AI, notifications and audit

```mermaid
erDiagram
    organisations ||--o{ users : "organisation_id"
    users ||--o{ organisations : "owner_pm_user_id"
    organisations ||--o{ verification_requests : "org_id"
    users ||--o{ verification_requests : "submitted_by_user_id"
    users ||--o{ account_restriction_records : "user_id"
    organisations ||--o{ company_ai_vaults : "org_id"
    company_ai_vaults ||--o{ company_ai_knowledge_docs : "vault_id"
    organisations ||--o{ company_ai_knowledge_docs : "org_id"
    users ||--o{ company_ai_knowledge_docs : "uploaded_by_user_id"
    file_assets ||--o{ company_ai_knowledge_docs : "file_asset_id"
    company_ai_knowledge_docs ||--o{ company_ai_doc_chunks : "doc_id"
    company_ai_vaults ||--o{ company_ai_doc_chunks : "vault_id"
    organisations ||--o{ company_ai_doc_chunks : "org_id"
    users ||--o{ notifications : "recipient_user_id"
    users ||--o{ audit_log_events : "actor_user_id"
    organisations ||--o{ audit_log_events : "actor_org_id"
    verification_requests ||--o{ verification_decision_history : "verification_request_id"
    organisations ||--o{ verification_decision_history : "org_id"
    users ||--o{ verification_decision_history : "actor_admin_user_id"
    notifications ||--o{ notification_delivery_attempts : "notification_id"
    organisations ||--o{ ai_job_runs : "org_id"
    users ||--o{ ai_job_runs : "requested_by_user_id"
    file_assets ||--o{ ai_job_runs : "output_file_id"
    organisations ||--o{ file_assets : "org_id"
    users ||--o{ file_assets : "uploaded_by_user_id"
    file_assets ||--o{ file_deletion_jobs : "file_asset_id"
    ai_job_runs ||--o{ ai_generated_outputs : "job_id"
    ai_generated_outputs ||--o{ ai_feedback_records : "output_id"
    projects ||--o{ ai_prediction_snapshots : "project_id"
    projects ||--o{ ai_detection_events : "project_id"
    ai_job_runs ||--o{ ai_voice_transcripts : "job_id"
```

### 2.10 AI inference, outputs and human review

```mermaid
erDiagram
    organisations ||--o{ ai_feature_configs : "org_id"
    users ||--o{ ai_feature_configs : "updated_by_user_id"
    organisations ||--o{ ai_job_runs : "org_id"
    projects ||--o{ ai_job_runs : "project_id"
    ai_feature_configs ||--o{ ai_job_runs : "config_id"
    ai_job_runs ||--o{ ai_generated_outputs : "job_id"
    organisations ||--o{ ai_generated_outputs : "org_id"
    projects ||--o{ ai_generated_outputs : "project_id"
    ai_generated_outputs ||--o{ ai_feedback_records : "output_id"
    ai_job_runs ||--o{ ai_detection_events : "job_id"
    ai_generated_outputs ||--o{ ai_detection_events : "output_id"
    projects ||--o{ ai_detection_events : "project_id"
    project_chat_messages ||--o{ ai_detection_events : "source_chat_message_id"
    daily_site_reports ||--o{ ai_detection_events : "source_daily_report_id"
    variation_requests ||--o{ ai_detection_events : "linked_variation_id"
    ai_job_runs ||--o{ ai_prediction_snapshots : "job_id"
    projects ||--o{ ai_prediction_snapshots : "project_id"
    ai_job_runs ||--o{ ai_voice_transcripts : "job_id"
    file_assets ||--o{ ai_voice_transcripts : "audio_file_id"
    daily_site_reports ||--o{ ai_voice_transcripts : "draft_daily_report_id"
```

**Cardinality caveat:** Diagram is logical. Every nullable foreign key is optional; all owner/tenant/project consistency checks below also apply. A source citation (`source_entity_type/id`) is polymorphic and must be resolved by service-level policy; it is not a database FK.

### 2.11 v3.2 Google OIDC identity and optional model lifecycle

```mermaid
erDiagram
    users ||--o{ user_external_identities : "user_id"
    users ||--o{ auth_sessions : "user_id"
    users ||--o{ auth_challenges : "user_id"
    organisations ||--o{ ai_dataset_snapshots : "org_id"
    ai_dataset_snapshots ||--o{ ai_training_runs : "dataset_snapshot_id"
    ai_training_runs ||--o{ ai_model_versions : "training_run_id"
        users ||--o{ ai_training_runs : "started_by_user_id"
```

**Model lifecycle caution:** These optional platform/tenant-scoped ML.NET metadata tables are not an instruction to train a model immediately. Do not feed private per-firm cost/worker data into any shared cross-tenant training dataset without an explicit policy and legal basis. Feature predictions remain advisory and human-reviewed.

## 3. Corrected table inventory (all tables)

| # | Entity | Logical domain | Source |
|---:|---|---|---|
| 1 | `users` | Identity, authentication and contractor organisations | Original 52 retained |
| 2 | `organisations` | Identity, authentication and contractor organisations | Original 52 retained |
| 3 | `organisation_portfolio_items` | Identity, authentication and contractor organisations | Original 52 retained |
| 4 | `owner_saved_contractors` | Identity, authentication and contractor organisations | Original 52 retained |
| 5 | `staff_invitations` | Identity, authentication and contractor organisations | Original 52 retained |
| 6 | `staff_assignments` | Identity, authentication and contractor organisations | Original 52 retained |
| 7 | `projects` | Projects, ownership and private invitation links | Original 52 retained |
| 8 | `project_attachments` | Projects, ownership and private invitation links | Original 52 retained |
| 9 | `project_status_history` | Projects, ownership and private invitation links | Original 52 retained |
| 10 | `private_owner_invites` | Projects, ownership and private invitation links | Original 52 retained |
| 11 | `tender_invitations` | Tender, BOQ quotations and agreements | Original 52 retained |
| 12 | `tender_addendum_notes` | Tender, BOQ quotations and agreements | Original 52 retained |
| 13 | `quotations` | Tender, BOQ quotations and agreements | Original 52 retained |
| 14 | `quotation_line_items` | Tender, BOQ quotations and agreements | Original 52 retained |
| 15 | `quotation_clarifications` | Tender, BOQ quotations and agreements | Original 52 retained |
| 16 | `agreements` | Tender, BOQ quotations and agreements | Original 52 retained |
| 17 | `work_packages` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 18 | `milestones` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 19 | `milestone_snapshots` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 20 | `project_tasks` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 21 | `task_chat_messages` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 22 | `technical_rfis` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 23 | `quality_inspections` | Execution, tasks, inspection and RFIs | Original 52 retained |
| 24 | `workforce_members` | Site workforce, attendance and daily evidence | Original 52 retained |
| 25 | `attendance_records` | Site workforce, attendance and daily evidence | Original 52 retained |
| 26 | `attendance_muster_verifications` | Site workforce, attendance and daily evidence | Original 52 retained |
| 27 | `daily_site_reports` | Site workforce, attendance and daily evidence | Original 52 retained |
| 28 | `material_requests` | Materials, external procurement and receipts | Original 52 retained |
| 29 | `decision_options` | Materials, external procurement and receipts | Original 52 retained |
| 30 | `external_vendors` | Materials, external procurement and receipts | Original 52 retained |
| 31 | `external_purchase_orders` | Materials, external procurement and receipts | Original 52 retained |
| 32 | `material_receipts` | Materials, external procurement and receipts | Original 52 retained |
| 33 | `milestone_claims` | Commercial events, documents, decisions and handover | Original 52 retained |
| 34 | `external_payment_records` | Commercial events, documents, decisions and handover | Original 52 retained |
| 35 | `contractor_cost_plan_lines` | Commercial events, documents, decisions and handover | Original 52 retained |
| 36 | `contractor_expenses` | Commercial events, documents, decisions and handover | Original 52 retained |
| 37 | `machinery_rentals` | Commercial events, documents, decisions and handover | Original 52 retained |
| 38 | `project_documents` | Commercial events, documents, decisions and handover | Original 52 retained |
| 39 | `owner_decision_items` | Commercial events, documents, decisions and handover | Original 52 retained |
| 40 | `variation_requests` | Commercial events, documents, decisions and handover | Original 52 retained |
| 41 | `digital_handovers` | Commercial events, documents, decisions and handover | Original 52 retained |
| 42 | `contractor_reviews` | Commercial events, documents, decisions and handover | Original 52 retained |
| 43 | `verification_requests` | Administration, AI, notifications and audit | Original 52 retained |
| 44 | `account_restriction_records` | Administration, AI, notifications and audit | Original 52 retained |
| 45 | `company_ai_vaults` | Administration, AI, notifications and audit | Original 52 retained |
| 46 | `company_ai_knowledge_docs` | Administration, AI, notifications and audit | Original 52 retained |
| 47 | `company_ai_doc_chunks` | Administration, AI, notifications and audit | Original 52 retained |
| 48 | `notifications` | Administration, AI, notifications and audit | Original 52 retained |
| 49 | `platform_announcements` | Administration, AI, notifications and audit | Original 52 retained |
| 50 | `policy_help_docs` | Administration, AI, notifications and audit | Original 52 retained |
| 51 | `service_categories` | Administration, AI, notifications and audit | Original 52 retained |
| 52 | `audit_log_events` | Administration, AI, notifications and audit | Original 52 retained |
| 53 | `organisation_memberships` | Identity, authentication and contractor organisations | Added / justified by final workflows |
| 54 | `auth_sessions` | Identity, authentication and contractor organisations | Added / justified by final workflows |
| 55 | `auth_challenges` | Identity, authentication and contractor organisations | Added / justified by final workflows |
| 56 | `project_memberships` | Projects, ownership and private invitation links | Added / justified by final workflows |
| 57 | `project_instructions` | Projects, ownership and private invitation links | Added / justified by final workflows |
| 58 | `tender_rounds` | Tender, BOQ quotations and agreements | Added / justified by final workflows |
| 59 | `tender_invitation_documents` | Tender, BOQ quotations and agreements | Added / justified by final workflows |
| 60 | `agreement_signatures` | Tender, BOQ quotations and agreements | Added / justified by final workflows |
| 61 | `task_dependencies` | Execution, tasks, inspection and RFIs | Added / justified by final workflows |
| 62 | `task_evidence` | Execution, tasks, inspection and RFIs | Added / justified by final workflows |
| 63 | `task_state_events` | Execution, tasks, inspection and RFIs | Added / justified by final workflows |
| 64 | `task_defect_events` | Execution, tasks, inspection and RFIs | Added / justified by final workflows |
| 65 | `workforce_daily_allocations` | Site workforce, attendance and daily evidence | Added / justified by final workflows |
| 66 | `daily_report_review_events` | Site workforce, attendance and daily evidence | Added / justified by final workflows |
| 67 | `purchase_order_lines` | Materials, external procurement and receipts | Added / justified by final workflows |
| 68 | `material_receipt_lines` | Materials, external procurement and receipts | Added / justified by final workflows |
| 69 | `vendor_quote_records` | Materials, external procurement and receipts | Added / justified by final workflows |
| 70 | `vendor_invoice_records` | Materials, external procurement and receipts | Added / justified by final workflows |
| 71 | `document_revisions` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 72 | `document_comments` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 73 | `claim_line_items` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 74 | `external_payment_events` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 75 | `payment_allocations` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 76 | `contract_adjustment_entries` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 77 | `variation_line_items` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 78 | `handover_events` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 79 | `project_chat_threads` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 80 | `project_chat_messages` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 81 | `verification_decision_history` | Administration, AI, notifications and audit | Added / justified by final workflows |
| 82 | `notification_templates` | Administration, AI, notifications and audit | Added / justified by final workflows |
| 83 | `notification_delivery_attempts` | Administration, AI, notifications and audit | Added / justified by final workflows |
| 84 | `safety_incidents` | Site workforce, attendance and daily evidence | Added / justified by final workflows |
| 85 | `unforeseen_work_events` | Commercial events, documents, decisions and handover | Added / justified by final workflows |
| 86 | `ai_job_runs` | Administration, AI, notifications and audit | Added / justified by final workflows |
| 87 | `file_assets` | Administration, AI, notifications and audit | Added / justified by final workflows |
| 88 | `file_deletion_jobs` | Administration, AI, notifications and audit | Added / justified by final workflows |

| 89 | `ai_generated_outputs` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |
| 90 | `ai_detection_events` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |
| 91 | `ai_prediction_snapshots` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |
| 92 | `ai_voice_transcripts` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |
| 93 | `ai_feedback_records` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |
| 94 | `ai_feature_configs` | Administration, AI, notifications and audit | New v3.1 AI-specific proposal, retained v3.2 |

| 95 | `user_external_identities` | Identity, authentication and contractor organisations | New v3.2 — mandatory Google OIDC identity link |
| 96 | `ai_dataset_snapshots` | Administration, AI, notifications and audit | New v3.2 — optional governed training dataset lineage |
| 97 | `ai_training_runs` | Administration, AI, notifications and audit | New v3.2 — optional ML.NET training/evaluation history |
| 98 | `ai_model_versions` | Administration, AI, notifications and audit | New v3.2 — optional model artifact registry/rollout |

## 4. Complete physical table and column data dictionary

**Notation:** `PK` = primary key; `FK` = foreign key; `UNIQUE`/`CHECK`/`NULL` are design requirements. The original v2.0 data dictionary mixed explanatory text with executable constraints; this corrected document distinguishes *recommendations* from actual migration DDL. Rules in descriptions such as role checks, cross-row constraints and transition logic require EF Core validators, PostgreSQL constraints/triggers and integration tests.

### 4.1 Identity, authentication and contractor organisations

#### T01 — `users`

**Purpose:** Master identity and credentials table for all login-enabled platform actors.  
**Lineage:** Retained source v2.0; corrected; original table 1.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique user identifier (e.g., usr_owner_1, usr_pm_1, usr_sup_1, usr_adm_1). |
| `full_name` | `VARCHAR(150)` | NOT NULL | Display name shown in app bars, headers, chat avatars, and audit logs. |
| `email` | `VARCHAR(180)` | UNIQUE, NOT NULL | Primary login identifier and recipient for invitations and transactional OTPs. |
| `phone` | `VARCHAR(32)` | NOT NULL | Sri Lankan mobile number formatted as +947XXXXXXXX. |
| `password_hash` | `VARCHAR(255)` | NULL until invitation completed; set before credential login | Store Argon2id/bcrypt hash only; no shared temporary passwords. Identity-provider flows may use separate credentials. |
| `must_change_password` | `BOOLEAN` | DEFAULT FALSE | Flags mandatory credential reset on first login from an invite link. |
| `account_category` | `VARCHAR(32)` | NOT NULL | ProjectOwner / ContractorPM / SiteSupervisor / PlatformAdmin; SiteEngineer is a restricted, feature-gated staff role pending Engineer onboarding sign-off. App count remains three. |
| `account_state` | `VARCHAR(24)` | NOT NULL | Pending / Active / Suspended / Deactivated; independent of organisation verification state. |
| `organisation_id` | `VARCHAR(64)` | FK organisations.id; NULL; primary affiliation only | Optional primary contractor org; authoritative multi-org access resides in organisation_memberships / staff_assignments. |
| `address` | `TEXT` | NULLABLE | Personal or residential mailing address (Owner Profile OWN-SCR-031). |
| `nic_number` | `VARCHAR(32)` | NULLABLE | Sri Lankan NIC (9 digits + V/X or 12 modern digits). Verified during compliance checks. |
| `cida_owner_id` | `VARCHAR(64)` | NULLABLE | Optional CIDA or architectural registration number (editable in Owner Profile). |
| `avatar_url` | `TEXT` | NULLABLE | Cloud storage URL or asset path for user profile avatar. |
| `preferred_locale` | `VARCHAR(8)` | DEFAULT 'en' | Preferred UI language: en (English), ta (Tamil), or si (Sinhala). |
| `title_label` | `VARCHAR(100)` | NULLABLE | Role title displayed on cards (e.g., 'Residential Project Owner', 'Senior Project Manager'). |
| `mfa_enabled` | `BOOLEAN` | DEFAULT FALSE | Two-factor SMS/TOTP status visible in Admin Security Drawer. |
| `token_version` | `INT` | DEFAULT 1 | Incremented during 'Force Logout / Revoke Sessions' to immediately invalidate JWTs. |
| `active_session_count` | `INT` | DERIVED CACHE (optional) | Non-authoritative cache from auth_sessions; may be removed in implementation. |
| `failed_login_attempts` | `INT` | DEFAULT 0 | Counter for brute-force rate-limiting and temporary account lockout. |
| `registered_at` | `TIMESTAMPTZ` | NOT NULL | Timestamp of initial account self-registration or staff invite creation. |
| `last_login_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of most recent authentication event. |

#### T02 — `organisations`

**Purpose:** Contractor company registry containing CIDA grades, discovery metrics, and platform verification state.  
**Lineage:** Retained source v2.0; corrected; original table 2.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique contractor organization ID (e.g., org_apex_01, org_buildwell). |
| `owner_pm_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Primary Contractor PM account holding corporate ownership of this tenant. |
| `legal_name` | `VARCHAR(200)` | NOT NULL | Registered legal entity name (e.g., 'Apex Builders (Pvt) Ltd'). |
| `trading_name` | `VARCHAR(200)` | NOT NULL | Public trade name displayed on Flutter discovery cards and tender proposals. |
| `business_reg_no` | `VARCHAR(64)` | UNIQUE, NOT NULL | Sri Lankan Business Registration (BR) number (e.g., PV-109283). |
| `cida_grade` | `VARCHAR(32)` | NOT NULL | CIDA grade badge: CIDA CS1, CIDA CS2, CIDA C1, CIDA C2, CIDA C3, CIDA C4, CIDA SP. |
| `location_summary` | `VARCHAR(120)` | NOT NULL | City and province summary (e.g., 'Colombo, Western Province'). |
| `head_office_address` | `TEXT` | NOT NULL | Full registered corporate office address. |
| `service_categories` | `JSONB` | NOT NULL | Array of service-category identifiers; validate against service_categories on write. |
| `service_districts` | `JSONB` | NOT NULL | Array of Sri Lankan districts; canonical district vocabulary validation. |
| `experience_years` | `INT` | DEFAULT 0 | Years in business shown on Contractor Profile chips. |
| `on_time_rate_pct` | `INT` | NULL; CHECK 0..100 if present | Calculated only with verified project history; never default to 100% for a new contractor. |
| `rating_avg` | `NUMERIC(3,2)` | NULL; CHECK 1..5 if present | Calculated only after actual published Owner reviews; NULL means unrated, not 0. |
| `review_count` | `INT` | DEFAULT 0 | Total number of published, verified client reviews. |
| `completed_builds_count` | `INT` | DEFAULT 0 | Tally of successfully handed-over construction contracts. |
| `bio` | `TEXT` | NULLABLE | Detailed corporate bio and capabilities overview shown on public profile. |
| `thumbnail_url` | `TEXT` | NULLABLE | Square company logo asset used in directory cards and tender headers. |
| `cover_image_url` | `TEXT` | NULLABLE | Hero banner photograph on the Contractor Profile screen. |
| `verification_state` | `VARCHAR(32)` | NOT NULL | ENUM: Unverified, PendingReview, NeedsInformation, Verified, Rejected, Expired, Revoked. |
| `verified_scope_label` | `VARCHAR(200)` | NULLABLE | Admin-confirmed scope badge (e.g., 'Verified CIDA C1 General Building Contractor'). |
| `verification_expires_at` | `DATE` | NULLABLE | Expiry date of the submitted CIDA license; monitored by Admin verification queue. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Initial organization registration timestamp. |

#### T03 — `organisation_portfolio_items`

**Purpose:** Portfolio showcase items of completed builds displayed on Contractor Profile.  
**Lineage:** Retained source v2.0; corrected; original table 3.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique showcase item identifier. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Owning contractor organization. Cascade delete with organization. |
| `title` | `VARCHAR(180)` | NOT NULL | Title of completed project (e.g., 'Cinnamon Gardens Modern Villa'). |
| `category` | `VARCHAR(80)` | NOT NULL | Construction category (e.g., 'Residential', 'Commercial', 'Industrial'). |
| `completion_year` | `VARCHAR(8)` | NOT NULL | Year of physical handover (e.g., '2025'). |
| `size_description` | `VARCHAR(64)` | NOT NULL | Floor scale summary (e.g., '4,200 sq.ft, 3 storeys'). |
| `image_url` | `TEXT` | NOT NULL | High-resolution photograph of the completed build. |
| `description` | `TEXT` | NULLABLE | Architectural narrative and scope of structural/MEP works completed. |

#### T04 — `owner_saved_contractors`

**Purpose:** Bookmarked contractor organizations saved by Project Owners for quick tendering or comparison.  
**Lineage:** Retained source v2.0; corrected; original table 4.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique bookmark record identifier. |
| `owner_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Project Owner user account bookmarking the firm. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Bookmarked contractor organization. |
| `saved_at` | `TIMESTAMPTZ` | NOT NULL | Bookmark timestamp. Unique constraint on (owner_user_id, org_id). |

#### T05 — `staff_invitations`

**Purpose:** Email/phone invitation links generated by Contractor PM to onboard Site Supervisors and Site Engineers.  
**Lineage:** Retained source v2.0; corrected; original table 5.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique invitation record ID. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Inviting contractor organization. |
| `invited_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM authoring the invitation. |
| `email` | `VARCHAR(180)` | NOT NULL | Target staff email address. |
| `phone` | `VARCHAR(32)` | NOT NULL | Target staff phone number for SMS onboarding link. |
| `role` | `VARCHAR(32)` | NOT NULL | SiteSupervisor only until Engineer staff provisioning explicitly approved; SiteEngineer feature-gated. |
| `full_name` | `VARCHAR(150)` | NOT NULL | Pre-filled name for staff profile. |
| `status` | `VARCHAR(24)` | NOT NULL | ENUM: Pending, Accepted, Expired, Revoked. |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Invitation token expiry timestamp (typically 7 days from issue). |
| `accepted_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp when user completed password creation. |
| `accepted_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Created staff user account ID upon acceptance. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Invitation generation timestamp. |
| `invite_token_hash` | `VARCHAR(128)` | UNIQUE NOT NULL | Hash of single-use invitation token; constant-time verification. |
| `revoked_at` | `TIMESTAMPTZ` | NULL | When PM revoked unaccepted invitation. |

#### T06 — `staff_assignments`

**Purpose:** Multi-site role assignment linking site engineers and supervisors to specific construction projects.  
**Lineage:** Retained source v2.0; corrected; original table 6.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique assignment identifier. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization owning the contract. |
| `user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Assigned staff member (SiteEngineer or SiteSupervisor). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Target active construction project. |
| `assigned_role` | `VARCHAR(32)` | NOT NULL | SiteSupervisor; SiteEngineer restricted/view-only pending approved permission profile; avoid unchecked LeadEngineer/QAInspector privilege. |
| `assigned_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | PM who made the allocation. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Determines whether the project appears in the supervisor's active workspace. |
| `assigned_at` | `TIMESTAMPTZ` | NOT NULL | Date and time assignment commenced. |
| `revoked_at` | `TIMESTAMPTZ` | NULLABLE | Date assignment was rescinded or transferred. |
| `permission_profile` | `JSONB` | NOT NULL DEFAULT {} | Explicit allow-list of granted project actions; server-side enforced; never bypass role gate. |

#### T53 — `organisation_memberships`

**Purpose:** Explicit user-to-contractor organisation membership, independent of login category.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Membership identifier |
| `org_id` | `VARCHAR(64)` | FK organisations.id NOT NULL | Contractor tenant |
| `user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Member |
| `membership_role` | `VARCHAR(32)` | NOT NULL | ContractorPM / SiteSupervisor / SiteEngineer (feature gated) |
| `status` | `VARCHAR(24)` | NOT NULL | Invited / Active / Suspended / Revoked |
| `joined_at` | `TIMESTAMPTZ` | NULL | Activation date |
| `revoked_at` | `TIMESTAMPTZ` | NULL | Revocation time |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Audit timestamp; UNIQUE(org_id,user_id) for live membership |

#### T54 — `auth_sessions`

**Purpose:** Rotatable refresh-token sessions and device revocation.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Server session identifier |
| `user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Authenticated user |
| `refresh_token_hash` | `CHAR(64)` | UNIQUE NOT NULL | Hashed token, never raw token |
| `family_id` | `VARCHAR(64)` | NOT NULL | Refresh rotation family |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Established time |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Session expiry |
| `last_used_at` | `TIMESTAMPTZ` | NULL | Last refresh |
| `revoked_at` | `TIMESTAMPTZ` | NULL | Force logout or compromise |
| `client_label` | `VARCHAR(100)` | NULL | Safe device description |

#### T55 — `auth_challenges`

**Purpose:** Short-lived MFA, email verification and account recovery challenges.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Challenge identifier |
| `user_id` | `VARCHAR(64)` | FK users.id NULL | Subject account |
| `purpose` | `VARCHAR(32)` | NOT NULL | MFA / PasswordReset / EmailVerification |
| `secret_hash` | `VARCHAR(255)` | NOT NULL | Hashed token/challenge; no plaintext OTP |
| `attempt_count` | `INT` | NOT NULL DEFAULT 0 | Rate-limiting state |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Strict expiry |
| `consumed_at` | `TIMESTAMPTZ` | NULL | Single-use completion |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Issue time |

### 4.2 Projects, ownership and private invitation links

#### T07 — `projects`

**Purpose:** Central entity representing a construction build across all stages: Draft, Tendering, Dual Agreement Pending, Active Construction, and Handed Over.  
**Lineage:** Retained source v2.0; corrected; original table 7.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique project ID (e.g., prj_havelock_01, prj_kandy_villa). |
| `owner_user_id` | `VARCHAR(64)` | FK users.id; NULL only while private_owner_link_status=Pending | NULL only for Contractor-originated private-unlinked draft; Owner identity bound atomically after valid acceptance. |
| `awarded_contractor_org_id` | `VARCHAR(64)` | FK -> organisations.id, NULLABLE | Awarded Contractor Organisation (populated upon dual agreement sign-off). |
| `title` | `VARCHAR(200)` | NOT NULL | Project title (e.g., 'Havelock City Luxury Townhouse'). |
| `project_code` | `VARCHAR(32)` | UNIQUE, NOT NULL | Canonical project reference (e.g., BZ-2026-PRJ-01). |
| `project_type` | `VARCHAR(64)` | NOT NULL | ENUM: Residential, Commercial, Industrial, Villa, Renovation. |
| `location` | `VARCHAR(150)` | NOT NULL | Specific site address or neighbourhood (e.g., '14/2 Park Street, Colombo 05'). |
| `district` | `VARCHAR(64)` | NOT NULL | Sri Lankan administrative district (e.g., Colombo, Gampaha, Kandy, Galle). |
| `start_date` | `DATE` | NULLABLE | Agreed site possession / breaking ground date. |
| `expected_completion_date` | `DATE` | NULLABLE | Baseline contractual handover date. |
| `requested_handover_months` | `INT` | DEFAULT 12 | Owner-specified target duration in months entered during Create Project Step 2. |
| `current_phase` | `VARCHAR(64)` | DEFAULT 'Draft' | Current construction phase badge (e.g., 'Substructure', 'Superstructure', 'Finishes'). |
| `baseline_budget_minor_units` | `BIGINT` | NULL in Draft; CHECK >= 0 if present | Owner-entered target budget in LKR cents (integer minor units). Required at tender readiness, not at first draft save. |
| `approved_contract_minor_units` | `BIGINT` | DEFAULT 0 | Binding contractual sum from signed agreement; adjusted *only* by approved variations. |
| `total_paid_minor_units` | `BIGINT` | DEFAULT 0 | Cumulative cleared payments verified against milestone claims. |
| `status` | `VARCHAR(32)` | NOT NULL | Draft / Tendering / AwardPending / AgreementPending / Active / HandoverPending / Suspended / Completed / Archived; private unlinked drafts remain locked. |
| `draft_readiness_pct` | `INT` | DEFAULT 0 | Draft readiness percentage (0–100%) computed by validation service before tender issue. |
| `is_private_tender` | `BOOLEAN` | DEFAULT FALSE | Legacy flag: distinguish ContractorPrivate origin from Owner Direct Quotation; use origin_type and tender_rounds.kind as sources of truth. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Project inception timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last state update timestamp. |
| `origin_type` | `VARCHAR(32)` | NOT NULL DEFAULT OwnerCreated | OwnerCreated / ContractorPrivate (feature-gated); direct Owner quote remains OwnerCreated. |
| `private_owner_link_status` | `VARCHAR(24)` | NULL | Unlinked / Pending / Claimed / Rejected / Expired; required on ContractorPrivate projects. |
| `owner_required_start_date` | `DATE` | NULL | Owner requested start; distinct from contractor proposed and agreement-accepted start. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Optimistic concurrency token; increment on material changes. |

#### T08 — `project_attachments`

**Purpose:** Architectural drawings, soil test reports, structural specifications, and BOQ templates uploaded during project creation or active execution.  
**Lineage:** Retained source v2.0; corrected; original table 8.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique attachment record ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Owning project reference. |
| `uploader_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | User who uploaded the asset. |
| `file_name` | `VARCHAR(255)` | NOT NULL | Original filename (e.g., 'Architectural_Plan_RevC.pdf'). |
| `file_url` | `TEXT` | NULL / legacy cache only | Do not expose public URL; authoritative private asset points to file_assets, delivered with per-request access check. |
| `file_size_bytes` | `BIGINT` | NOT NULL | Exact file size in bytes for client bandwidth calculations. |
| `mime_type` | `VARCHAR(100)` | NOT NULL | MIME type (e.g., application/pdf, image/jpeg, image/png). |
| `category` | `VARCHAR(64)` | NOT NULL | ENUM: ArchitecturalDrawing, StructuralSpecification, SoilReport, SurveyPlan, Other. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Upload timestamp. |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL during legacy migration | Secure object-storage asset replacing local/mock URLs. |

#### T09 — `project_status_history`

**Purpose:** Immutable audit journal recording all project lifecycle state transitions.  
**Lineage:** Retained source v2.0; corrected; original table 9.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique history event identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `previous_status` | `VARCHAR(32)` | NOT NULL | Previous status state string. |
| `new_status` | `VARCHAR(32)` | NOT NULL | Resulting status state string. |
| `changed_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Actor who authorized the state transition. |
| `reason_or_notes` | `TEXT` | NULLABLE | Formal reason entered during status modification. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Exact transition timestamp. |

#### T10 — `private_owner_invites`

**Purpose:** Manages off-platform client onboarding where a Contractor PM creates a project on behalf of a private client and issues a secure claim link.  
**Lineage:** Retained source v2.0; corrected; original table 10.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique private invite record identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project created by contractor awaiting client claiming. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization initiating the invite. |
| `owner_email` | `VARCHAR(180)` | NOT NULL | Prospective owner's email address. |
| `owner_phone` | `VARCHAR(32)` | NOT NULL | Prospective owner's mobile phone number for SMS claiming. |
| `status` | `VARCHAR(24)` | NOT NULL | Pending / Claimed / Declined / Expired / Revoked; atomic CAS prevents replay. |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Expiry timestamp (typically 14 days). |
| `claimed_by_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Owner user account that successfully claimed project ownership. |
| `claimed_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of claim completion. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Invitation issue timestamp. |
| `invite_token_hash` | `VARCHAR(128)` | UNIQUE NOT NULL | One-time invite token hash; never expose raw token in API after issue. |
| `declined_at` | `TIMESTAMPTZ` | NULL | Authenticated intended recipient declined invitation. |
| `accepted_ip_hash` | `VARCHAR(128)` | NULL | Privacy-aware security evidence; avoid storing unnecessary raw IP. |

#### T56 — `project_memberships`

**Purpose:** Party-specific project access, distinct from company-level employment.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Membership identifier |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Owner/PM/approved project staff |
| `org_id` | `VARCHAR(64)` | FK organisations.id NULL | Employer/contractor context |
| `role` | `VARCHAR(32)` | NOT NULL | ProjectOwner / ContractorPM / SiteSupervisor / SiteEngineer |
| `permission_profile` | `JSONB` | NOT NULL DEFAULT {} | Action-scoped approved capabilities |
| `status` | `VARCHAR(24)` | NOT NULL | Pending / Active / Revoked |
| `starts_at` | `TIMESTAMPTZ` | NULL | Effective access start |
| `ends_at` | `TIMESTAMPTZ` | NULL | Access cutoff |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(project_id,user_id,role) scoped to active record |

#### T57 — `project_instructions`

**Purpose:** PM-authored site instructions and explicit reading/acknowledgement.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Instruction id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Assigned project |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NULL | Optional task context |
| `issued_by_pm_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual PM author |
| `assigned_to_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Intended field recipient |
| `instruction_text` | `TEXT` | NOT NULL | Versioned instruction |
| `version_no` | `INT` | NOT NULL DEFAULT 1 | New version supersedes old |
| `status` | `VARCHAR(24)` | NOT NULL | Issued / Viewed / Acknowledged / Superseded |
| `acknowledged_at` | `TIMESTAMPTZ` | NULL | Explicit receipt, not merely viewed |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Issuance timestamp |

### 4.3 Tender, BOQ quotations and agreements

#### T11 — `tender_invitations`

**Purpose:** Tracks invitation of a specific contractor organization to bid on a tendered project.  
**Lineage:** Retained source v2.0; corrected; original table 11.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique tender invitation record identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Target project being tendered. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization invited to submit a quote. |
| `invited_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Project Owner who dispatched the tender. |
| `tender_title` | `VARCHAR(200)` | NOT NULL | Formatted tender subject line. |
| `tender_ref_no` | `VARCHAR(64)` | UNIQUE, NOT NULL | Unique tender reference (e.g., TND-2026-004). |
| `status` | `VARCHAR(32)` | NOT NULL | Invited / Viewed / Accepted / Declined / QuoteSubmitted / Awarded / Unsuccessful / Cancelled / Expired; never treat Accepted as award. |
| `submission_deadline` | `DATE` | NOT NULL | Final bid closing date. |
| `submitted_quotation_id` | `VARCHAR(64)` | FK -> quotations.id, NULLABLE | Link to the submitted formal quotation when uploaded. |
| `declined_reason` | `TEXT` | NULLABLE | Explanation provided by contractor if declining to bid. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Tender dispatch timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last response timestamp. |
| `tender_round_id` | `VARCHAR(64)` | FK tender_rounds.id NOT NULL | Groups 2–3 selected invitations per competitive tender; direct tender has exactly one. |
| `accepted_at` | `TIMESTAMPTZ` | NULL | Invitation acceptance event distinct from quotation and award. |
| `response_due_at` | `TIMESTAMPTZ` | NULL | Expiry/cut-off policy requires approval; no silent automatic award. |

#### T12 — `tender_addendum_notes`

**Purpose:** Clarifications, addenda, or drawing revisions issued by the Project Owner to all invited bidders during open tendering.  
**Lineage:** Retained source v2.0; corrected; original table 12.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique addendum record identifier. |
| `tender_invitation_id` | `VARCHAR(64)` | FK tender_invitations.id; NULL for tender-wide addendum | Only set for targeted addendum; otherwise send to all active bidders in round. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Parent project reference. |
| `author_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Project Owner authoring the clarification. |
| `note_text` | `TEXT` | NOT NULL | Clarification or technical bulletin text. |
| `attachment_url` | `TEXT` | NULLABLE | Supplementary document or amended plan URL. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Broadcast timestamp. |
| `tender_round_id` | `VARCHAR(64)` | FK tender_rounds.id NOT NULL | Shared competitive tender scope addendum; version and acknowledgement rules. |
| `version_no` | `INT` | NOT NULL DEFAULT 1 | Monotone addendum revision number in a tender round. |

#### T13 — `quotations`

**Purpose:** Formal commercial tender proposal submitted by a contractor organization, including overall bid price, duration, payment schedule, and BOQ breakdown.  
**Lineage:** Retained source v2.0; corrected; original table 13.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique quotation ID (e.g., qte_apex_01, qte_solid_02). |
| `tender_invitation_id` | `VARCHAR(64)` | FK -> tender_invitations.id, NOT NULL | Responded tender invitation. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site reference. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization submitting the proposal. |
| `submitted_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM user authoring the quote. |
| `quotation_ref_no` | `VARCHAR(64)` | UNIQUE, NOT NULL | Contractor's corporate quote reference (e.g., QTE-APX-2026-88). |
| `total_bid_minor_units` | `BIGINT` | NOT NULL | Grand total proposed sum in LKR (sum of priced BOQ items + prelims + tax). |
| `proposed_duration_months` | `INT` | NOT NULL | Proposed timeline to handover in months. |
| `payment_terms_text` | `TEXT` | NOT NULL | Proposed advance payment %, milestone retention %, and billing cycles. |
| `validity_days` | `INT` | DEFAULT 30 | Bid price validity window in days. |
| `status` | `VARCHAR(32)` | NOT NULL | Draft / Submitted / UnderReview / Clarification / Superseded / Selected / Rejected / Withdrawn / Expired; submitted originals immutable. |
| `boq_file_url` | `TEXT` | NULLABLE | Uploaded Excel/PDF copy of detailed contractor BOQ. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Quotation submission timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last modification timestamp. |
| `version_no` | `INT` | NOT NULL DEFAULT 1 | Immutable submitted quotation revision; UNIQUE(tender_invitation_id,version_no). |
| `supersedes_quotation_id` | `VARCHAR(64)` | FK quotations.id NULL | Previous immutable submitted version, if revision. |
| `proposed_start_date` | `DATE` | NOT NULL when Submitted | Contractor-authored proposed start date. |
| `estimated_completion_date` | `DATE` | NOT NULL when Submitted | Contractor-authored estimated completion date. |
| `submitted_at` | `TIMESTAMPTZ` | NULL | Actual server submission time; submitted version read-only. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Optimistic version for editable drafts only. |

#### T14 — `quotation_line_items`

**Purpose:** Itemized Bill of Quantities (BOQ) work sections submitted with the quotation.  
**Lineage:** Retained source v2.0; corrected; original table 14.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique BOQ line item ID. |
| `quotation_id` | `VARCHAR(64)` | FK -> quotations.id, NOT NULL | Parent quotation. Cascade delete on quotation removal. |
| `item_code` | `VARCHAR(32)` | NOT NULL | Trade code (e.g., PRE-01, SUB-04, FIN-09). |
| `description` | `VARCHAR(255)` | NOT NULL | Work description (e.g., 'Grade 25 Concrete in Foundation Columns'). |
| `unit` | `VARCHAR(32)` | NOT NULL | Unit of measurement (e.g., m3, sq.ft, kg, item, lump_sum). |
| `quantity` | `NUMERIC(12,2)` | NOT NULL | Estimated quantity. |
| `rate_minor_units` | `BIGINT` | NULLABLE | Unit price in LKR (NULL if item excluded). |
| `amount_minor_units` | `BIGINT` | NULL allowed; CHECK >=0 if priced | NULL means unpriced/excluded, NEVER zero. Decimal quantity × integer rate requires agreed rounding rule. |
| `is_optional` | `BOOLEAN` | DEFAULT FALSE | TRUE if flagged as optional / client value addition. |
| `sort_order` | `INT` | DEFAULT 0 | Display sequence order within BOQ trade groups. |

#### T15 — `quotation_clarifications`

**Purpose:** Interactive Q&A chat thread between Project Owner and Contractor PM regarding technical specifications before contract award.  
**Lineage:** Retained source v2.0; corrected; original table 15.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique message identifier. |
| `quotation_id` | `VARCHAR(64)` | FK -> quotations.id, NOT NULL | Associated quotation. |
| `sender_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | User posting the message. |
| `recipient_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Addressee user. |
| `message_text` | `TEXT` | NOT NULL | Message content. |
| `attachment_url` | `TEXT` | NULLABLE | Optional drawing or specification snippet URL. |
| `sent_at` | `TIMESTAMPTZ` | NOT NULL | Dispatch timestamp. |

#### T16 — `agreements`

**Purpose:** Legal contract entity governing the active construction phase. Implements the BuildZync 4-Step Dual Digital Sign-off Protocol.  
**Lineage:** Retained source v2.0; corrected; original table 16.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique agreement ID (e.g., agr_2026_001). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Governed project site. |
| `quotation_id` | `VARCHAR(64)` | FK -> quotations.id, NOT NULL | Winning quotation forming the baseline agreement. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Awarded Contractor Organisation. |
| `owner_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Project Owner signatory. |
| `contract_ref_no` | `VARCHAR(64)` | UNIQUE, NOT NULL | Formal contract reference (e.g., BZ-AGR-HAVELOCK-2026). |
| `agreed_contract_sum_minor_units` | `BIGINT` | NOT NULL | Final agreed binding contract sum in LKR minor units (cents) where this is a `BIGINT` amount. |
| `retention_pct` | `NUMERIC(4,2)` | DEFAULT 5.00 | Contractual retention percentage held from milestone claims (typically 5.00%). |
| `defect_liability_months` | `INT` | DEFAULT 12 | Defect Liability Period (DLP) duration in months (typically 6 or 12 months). |
| `owner_signed` | `BOOLEAN` | DEFAULT FALSE | TRUE when Owner confirms digital sign-off in Flutter app. |
| `owner_signed_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of Owner digital execution. |
| `contractor_signed` | `BOOLEAN` | DEFAULT FALSE | TRUE when Contractor PM executes sign-off in Web Portal. |
| `contractor_signed_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of Contractor PM digital execution. |
| `contract_document_url` | `TEXT` | NOT NULL | Generated execution PDF contract document. |
| `status` | `VARCHAR(32)` | NOT NULL | Draft / PendingOwnerSignature / PendingContractorSignature / ActiveConfirmed / Terminated; both confirmations required before activation. |
| `activated_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp when both parties confirmed, moving projects.status to Active. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Agreement draft timestamp. |
| `agreement_version` | `INT` | NOT NULL DEFAULT 1 | Executed contract revision number; keep signed PDF immutable. |
| `document_sha256` | `CHAR(64)` | NULL until document finalized | SHA256 of exact signed agreement bytes. |
| `agreed_start_date` | `DATE` | NULL | Mutually confirmed site start date (not Owner requested start date). |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Prevents duplicate/contradictory signature decisions. |

#### T58 — `tender_rounds`

**Purpose:** Owner tender envelope grouping multiple private company invitations.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Private tender round id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Owner project |
| `owner_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Issuer and decision authority |
| `kind` | `VARCHAR(24)` | NOT NULL | Competitive / DirectQuotation |
| `status` | `VARCHAR(24)` | NOT NULL | Draft / Open / Closed / Cancelled / Awarded |
| `submission_deadline_at` | `TIMESTAMPTZ` | NULL | Deadline; expiry rules pending signoff |
| `target_budget_disclosed` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Per-tender budget visibility |
| `scope_version` | `INT` | NOT NULL DEFAULT 1 | Scope/addenda version |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Competitive requires 2-3 unique org invites; Direct exactly 1 |

#### T59 — `tender_invitation_documents`

**Purpose:** Fine-grained tender-document visibility by invite and file.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Sharing record id |
| `tender_invitation_id` | `VARCHAR(64)` | FK tender_invitations.id NOT NULL | Invited firm only |
| `project_attachment_id` | `VARCHAR(64)` | FK project_attachments.id NOT NULL | Specific file |
| `shared_at` | `TIMESTAMPTZ` | NOT NULL | Grant time |
| `revoked_at` | `TIMESTAMPTZ` | NULL | Per-bidder revocation |
| `created_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Owner actor; UNIQUE(invite,file) |

#### T60 — `agreement_signatures`

**Purpose:** Attributable immutable mutual-signature decisions and document versions.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Signature event id |
| `agreement_id` | `VARCHAR(64)` | FK agreements.id NOT NULL | Agreement and exact version |
| `signer_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual Owner or PM |
| `signer_role` | `VARCHAR(32)` | NOT NULL | ProjectOwner / ContractorPM |
| `action` | `VARCHAR(32)` | NOT NULL | Signed / ReturnedForAmendment / Withdrawn (policy) |
| `agreement_version` | `INT` | NOT NULL | Exact accepted document version |
| `document_sha256` | `CHAR(64)` | NOT NULL | Integrity of agreed PDF |
| `signed_at` | `TIMESTAMPTZ` | NOT NULL | Server receipt time |
| `ip_hash` | `CHAR(64)` | NULL | Minimal legal/security evidence |

### 4.4 Execution, tasks, inspection and RFIs

#### T17 — `work_packages`

**Purpose:** Major WBS work phases grouping project milestones (e.g., Substructure, Superstructure, Roofing, Finishes).  
**Lineage:** Retained source v2.0; corrected; original table 17.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique work package ID (e.g., wp_substructure, wp_finishes). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Parent construction project. |
| `code` | `VARCHAR(32)` | NOT NULL | WBS package code (e.g., WP-01, WP-02). |
| `title` | `VARCHAR(150)` | NOT NULL | Phase title (e.g., 'Substructure & Earthworks'). |
| `description` | `TEXT` | NULLABLE | Scope narrative for this package. |
| `display_order` | `INT` | DEFAULT 0 | Display sequence order on Gantt/WBS timelines. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Package creation timestamp. |

#### T18 — `milestones`

**Purpose:** Primary commercial and progress milestones. Milestones gate payment claims upon 100% accepted task sign-offs.  
**Lineage:** Retained source v2.0; corrected; original table 18.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique milestone ID (e.g., ms_sub_01, ms_slab_02). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Parent project reference. |
| `work_package_id` | `VARCHAR(64)` | FK -> work_packages.id, NOT NULL | Associated WBS work package. |
| `title` | `VARCHAR(180)` | NOT NULL | Milestone title (e.g., 'Ground Floor Slab Concreting & Curing'). |
| `sequence_order` | `INT` | NOT NULL | Chronological sequence index (1, 2, 3...). |
| `weight_percentage` | `NUMERIC(5,2)` | NOT NULL | Commercial milestone weight percentage (e.g., 15.00%). |
| `target_date` | `DATE` | NOT NULL | Contractual baseline completion date. |
| `revised_target_date` | `DATE` | NULLABLE | Adjusted date if delay notice or variation approved. |
| `status` | `VARCHAR(32)` | NOT NULL | ENUM: NotStarted, InProgress, UnderReview, CompletedAccepted, Delayed. |
| `planned_amount_minor_units` | `BIGINT` | NOT NULL | Baseline milestone billing value in LKR (weight_percentage * agreed_contract_sum_minor_units). |
| `total_claimable_amount_minor_units` | `BIGINT` | NOT NULL | Dynamic claimable ceiling in LKR (planned base + approved variations). |
| `is_locked` | `BOOLEAN` | DEFAULT FALSE | TRUE once a milestone claim has been formally billed. |
| `approved_by_owner_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of formal Project Owner milestone acceptance. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record creation timestamp. |
| `baseline_locked_at` | `TIMESTAMPTZ` | NULL | Freeze weight sum=100.00 on baseline approval, not every incremental draft edit. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Concurrent milestone updates conflict safely. |

#### T19 — `milestone_snapshots`

**Purpose:** Audit snapshots capturing task completion state and photo evidence at the exact moment a milestone was submitted for Owner sign-off.  
**Lineage:** Retained source v2.0; corrected; original table 19.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique snapshot identifier. |
| `milestone_id` | `VARCHAR(64)` | FK -> milestones.id, NOT NULL | Target milestone. |
| `snapshot_type` | `VARCHAR(32)` | NOT NULL | ENUM: Submission, Rejection, Approval. |
| `recorded_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | User initiating the snapshot action. |
| `snapshot_data` | `JSONB` | NOT NULL | Complete JSON serialization of tasks, completion percentages, and photos. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Snapshot timestamp. |

#### T20 — `project_tasks`

**Purpose:** Granular site execution tasks performed by site labour, supervised by Site Engineers, and inspected by Project Owners.  
**Lineage:** Retained source v2.0; corrected; original table 20.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique task identifier (e.g., tsk_rebar_01, tsk_formwork_02). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Parent construction project. |
| `milestone_id` | `VARCHAR(64)` | FK -> milestones.id, NOT NULL | Linked milestone governing progress billing. |
| `work_package_id` | `VARCHAR(64)` | FK -> work_packages.id, NOT NULL | Associated work package. |
| `task_code` | `VARCHAR(32)` | NOT NULL | WBS task reference (e.g., TSK-STR-104). |
| `title` | `VARCHAR(180)` | NOT NULL | Task title (e.g., 'Install Beam Rebar Cage - Grid C3'). |
| `description` | `TEXT` | NULLABLE | Technical specifications and execution notes. |
| `assigned_to_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Site Engineer or Supervisor responsible for task delivery. |
| `status` | `VARCHAR(32)` | NOT NULL | ENUM: NotStarted, InProgress, ReadyForInspection, Completed, Blocked. |
| `priority` | `VARCHAR(16)` | DEFAULT 'Medium' | ENUM: Low, Medium, High, Critical. |
| `planned_start_date` | `DATE` | NOT NULL | Scheduled start date. |
| `planned_end_date` | `DATE` | NOT NULL | Scheduled completion date. |
| `actual_start_date` | `DATE` | NULLABLE | Date physical execution began on site. |
| `actual_end_date` | `DATE` | NULLABLE | Date supervisor concluded work. |
| `completion_pct` | `INT` | DEFAULT 0 | Progress completion percentage (0–100%). |
| `supervisor_signed_off` | `BOOLEAN` | DEFAULT FALSE | TRUE when Site Supervisor attests task completion. |
| `supervisor_signed_off_at` | `TIMESTAMPTZ` | NULLABLE | Supervisor sign-off timestamp. |
| `evidence_photos` | `JSONB` | DEFAULT '[]' | Backward-compatible snapshot only; task_evidence is authoritative immutable evidence/version source. |
| `owner_issue_status` | `VARCHAR(24)` | DEFAULT 'None' | ENUM: None, Flagged, Rectifying, Resolved. |
| `owner_issue_note` | `TEXT` | NULLABLE | Latest issue summary only; task_defect_events stores every defect/rectification cycle. |
| `owner_issue_flagged_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp defect was flagged in Owner Mobile App. |
| `rectification_subtask_id` | `VARCHAR(64)` | FK -> project_tasks.id, NULLABLE | Self-referencing link to newly created rectification task. |
| `owner_accepted` | `BOOLEAN` | DEFAULT FALSE | TRUE when Owner explicitly accepts task photo evidence. |
| `owner_accepted_at` | `TIMESTAMPTZ` | NULLABLE | Owner acceptance timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Task creation timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update timestamp. |
| `published_to_owner` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Owner queries must exclude unpublished task and evidence records server-side. |
| `published_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | Only Contractor PM may publish field evidence. |
| `published_at` | `TIMESTAMPTZ` | NULL | Server time of Owner visibility, separate from supervisor sign-off. |
| `owner_viewed_at` | `TIMESTAMPTZ` | NULL | Owner viewing is distinct from Owner acceptance. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Avoid accepting stale task evidence/revisions. |

#### T21 — `task_chat_messages`

**Purpose:** Site-level clarification thread attached directly to a specific task (used for defect clarification between Owner, PM, and Supervisor).  
**Lineage:** Retained source v2.0; corrected; original table 21.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique task message identifier. |
| `task_id` | `VARCHAR(64)` | FK -> project_tasks.id, NOT NULL | Parent task reference. |
| `sender_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | User posting message. |
| `sender_role` | `VARCHAR(32)` | NOT NULL | ProjectOwner / ContractorPM / SiteSupervisor / SiteEngineer (when entitled); Owner never chats on unpublished task data. |
| `message_text` | `TEXT` | NOT NULL | Discussion / clarification body. |
| `photo_url` | `TEXT` | NULLABLE | Close-up defect or rectified work photograph. |
| `is_defect_clarification` | `BOOLEAN` | DEFAULT FALSE | Flagged TRUE if message relates to an active defect query. |
| `sent_at` | `TIMESTAMPTZ` | NOT NULL | Dispatch timestamp. |

#### T22 — `technical_rfis`

**Purpose:** Requests for Information (RFIs) raised from the field to structural consultants, architects, or Contractor PMs regarding drawing ambiguities.  
**Lineage:** Retained source v2.0; corrected; original table 22.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique RFI identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Governed project site. |
| `task_id` | `VARCHAR(64)` | FK -> project_tasks.id, NULLABLE | Optional blocked task reference. |
| `raised_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Site Supervisor / Engineer raising inquiry. |
| `assigned_to_user_id` | `VARCHAR(64)` | FK users.id NULL | PM or approved assigned technical responder only; no external consultant login is invented. |
| `rfi_number` | `VARCHAR(32)` | UNIQUE, NOT NULL | Canonical RFI number (e.g., RFI-2026-012). |
| `subject` | `VARCHAR(200)` | NOT NULL | Summary subject line. |
| `question_text` | `TEXT` | NOT NULL | Detailed query description. |
| `status` | `VARCHAR(24)` | NOT NULL | ENUM: Open, UnderReview, Answered, Closed. |
| `urgency` | `VARCHAR(16)` | DEFAULT 'Medium' | ENUM: Low, Medium, High, Critical. |
| `response_text` | `TEXT` | NULLABLE | Formal engineering response. |
| `responded_by_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Responding engineer account. |
| `responded_at` | `TIMESTAMPTZ` | NULLABLE | Response timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Query creation timestamp. |

#### T23 — `quality_inspections`

**Purpose:** Formal QA/QC site inspections (pre-pour concrete, waterproofing, rebar verification) conducted prior to proceeding with dependent work.  
**Lineage:** Retained source v2.0; corrected; original table 23.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique inspection record ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `task_id` | `VARCHAR(64)` | FK -> project_tasks.id, NULLABLE | Inspected task. |
| `milestone_id` | `VARCHAR(64)` | FK -> milestones.id, NOT NULL | Associated milestone. |
| `inspector_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Authorised assigned technical staff/PM record; user flag is NOT independent professional certification. |
| `inspection_type` | `VARCHAR(64)` | NOT NULL | Check category (e.g., 'Pre-Pour Concreting', 'Rebar Cover', 'Waterproofing Test'). |
| `inspection_date` | `DATE` | NOT NULL | Date inspection occurred. |
| `status` | `VARCHAR(24)` | NOT NULL | ENUM: Passed, FailedWithDefects, ConditionalPass. |
| `checklist_results` | `JSONB` | NOT NULL | Structured checklist items and pass/fail states. |
| `remarks` | `TEXT` | NULLABLE | Inspector notes and conditions. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |

#### T61 — `task_dependencies`

**Purpose:** Directed scheduling dependency edges with cycle prevention.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Dependency edge id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Both tasks must belong to project |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NOT NULL | Blocked downstream task |
| `depends_on_task_id` | `VARCHAR(64)` | FK project_tasks.id NOT NULL | Required predecessor |
| `dependency_type` | `VARCHAR(24)` | NOT NULL DEFAULT FinishStart | FinishStart / StartStart; project-approved modes only |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(task_id,depends_on_task_id), no self-edge or cycle |

#### T62 — `task_evidence`

**Purpose:** Immutable per-task photo/document evidence with Contractor publication gating.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Evidence id |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NOT NULL | Task |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Parent project |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NOT NULL | Private object |
| `submitted_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Original field actor |
| `evidence_version` | `INT` | NOT NULL DEFAULT 1 | Change/rectification submission iteration |
| `review_state` | `VARCHAR(24)` | NOT NULL | Submitted / Returned / Reviewed / Published / Withdrawn |
| `published_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | PM only |
| `published_at` | `TIMESTAMPTZ` | NULL | Owner access gate |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Attributable upload time |

#### T63 — `task_state_events`

**Purpose:** Append-only task lifecycle, acceptance and publication history.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Event id |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NOT NULL | Task |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `event_type` | `VARCHAR(48)` | NOT NULL | Submit / Review / Publish / View / Accept / Return / Reopen |
| `from_state` | `VARCHAR(32)` | NULL | Prior state |
| `to_state` | `VARCHAR(32)` | NOT NULL | Result state |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual action actor |
| `reason` | `TEXT` | NULL | Mandatory for return/reopen |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Append-only server time |

#### T64 — `task_defect_events`

**Purpose:** Supports repeated Owner issue flags and rectification rounds without losing history.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Defect event id |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NOT NULL | Original task |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `round_no` | `INT` | NOT NULL | Defect cycle number |
| `event_type` | `VARCHAR(32)` | NOT NULL | Flagged / Assigned / Rectified / Reopened / Resolved |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual actor |
| `issue_note` | `TEXT` | NULL | Issue/reason |
| `rectification_task_id` | `VARCHAR(64)` | FK project_tasks.id NULL | Created remediation task |
| `evidence_file_id` | `VARCHAR(64)` | FK file_assets.id NULL | Photo proof |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Immutable chronology |

### 4.5 Site workforce, attendance and daily evidence

#### T24 — `workforce_members`

**Purpose:** Registry of tradespeople and manual labour pool employed across contractor job sites.  
**Lineage:** Retained source v2.0; corrected; original table 24.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique worker identifier (e.g., wrk_001, wrk_042). |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Employing contractor organization. |
| `full_name` | `VARCHAR(150)` | NOT NULL | Worker legal name. |
| `trade_type` | `VARCHAR(64)` | NOT NULL | Trade specialty: Mason, Carpenter, BarBender, Electrician, Plumber, Helper. |
| `skill_level` | `VARCHAR(24)` | NOT NULL | ENUM: MasterCraftsman, Skilled, SemiSkilled, Unskilled. |
| `daily_wage_minor_units` | `BIGINT` | NOT NULL | Statutory daily rate in LKR minor units (cents) where this is a `BIGINT` amount. CONFIDENTIAL PM FIELD: Redacted from Owner and Supervisor. |
| `nic_or_reg_number` | `VARCHAR(32)` | NULLABLE | Sri Lankan NIC or labour board registration. |
| `phone` | `VARCHAR(32)` | NULLABLE | Contact mobile phone number. |
| `status` | `VARCHAR(24)` | DEFAULT 'Active' | ENUM: Active, OnLeave, Inactive. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Enrolment timestamp. |

#### T25 — `attendance_records`

**Purpose:** Daily individual attendance records indicating presence, shifts, and hours worked.  
**Lineage:** Retained source v2.0; corrected; original table 25.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique attendance record ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Site location for shift. |
| `workforce_member_id` | `VARCHAR(64)` | FK -> workforce_members.id, NOT NULL | Attending labourer. |
| `date` | `DATE` | NOT NULL | Work date. |
| `shift_type` | `VARCHAR(24)` | DEFAULT 'Day' | ENUM: Day, Night, Overtime. |
| `check_in_time` | `TIME` | NULLABLE | Site check-in time. |
| `check_out_time` | `TIME` | NULLABLE | Site check-out time. |
| `hours_worked` | `NUMERIC(4,2)` | DEFAULT 8.00 | Effective hours worked. |
| `is_present` | `BOOLEAN` | DEFAULT TRUE | TRUE if present; FALSE if recorded absent. |
| `supervisor_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Supervisor attesting the attendance. |
| `verification_status` | `VARCHAR(24)` | DEFAULT 'PendingPM' | ENUM: PendingPM, VerifiedCleared, Disputed. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Entry timestamp. Unique on (project_id, workforce_member_id, date, shift_type). |
| `updated_at` | `TIMESTAMPTZ` | NULL | Attributable correction history required in audit_log_events. |
| `correction_reason` | `TEXT` | NULL | Mandatory for changes after submission, with before/after audit. |

#### T26 — `attendance_muster_verifications`

**Purpose:** Group muster photo and geo-location verification taken at morning site roll call.  
**Lineage:** Retained source v2.0; corrected; original table 26.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique muster verification ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Active site project. |
| `date` | `DATE` | NOT NULL | Muster roll call date. |
| `shift_type` | `VARCHAR(24)` | DEFAULT 'Day' | Roll call shift (Day or Night). |
| `supervisor_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Supervisor who conducted the muster roll call. |
| `muster_photo_url` | `TEXT` | NULLABLE | Physical group photo evidence taken on site. Nullified after purge. |
| `worker_count_present` | `INT` | NOT NULL | Headcount verified in the muster photo. |
| `geo_latitude` | `NUMERIC(10,7)` | NOT NULL | Device GPS latitude coordinate. |
| `geo_longitude` | `NUMERIC(10,7)` | NOT NULL | Device GPS longitude coordinate. |
| `verified_by_pm_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Contractor PM who approved the labour claim. |
| `verification_status` | `VARCHAR(24)` | DEFAULT 'Pending' | ENUM: Pending, Verified, Rejected. |
| `photo_purged_after_verification` | `BOOLEAN` | DEFAULT FALSE | TRUE only after confirmed cloud object deletion; nulling DB URL alone is insufficient. |
| `verified_at` | `TIMESTAMPTZ` | NULLABLE | PM verification timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Muster upload timestamp. |
| `storage_delete_status` | `VARCHAR(20)` | NOT NULL DEFAULT NotRequested | NotRequested / Queued / Succeeded / Failed; DB trigger cannot delete cloud object. |
| `storage_deleted_at` | `TIMESTAMPTZ` | NULL | Only mark after cloud storage acknowledges delete; retries are durable. |
| `muster_file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL during migration | Actual temporary muster object; deletion outbox references this asset. |

#### T27 — `daily_site_reports`

**Purpose:** Comprehensive daily site journal documenting weather, headcount, machinery on site, progress achieved, and material deliveries.  
**Lineage:** Retained source v2.0; corrected; original table 27.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique daily report ID (e.g., dsr_2026_11_16). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site reference. |
| `report_date` | `DATE` | NOT NULL | Date of recorded site activity. |
| `weather_condition` | `VARCHAR(64)` | NOT NULL | ENUM: SunnyClear, PartlyCloudy, IntermittentRain, HeavyRainMonsoon, Storm. |
| `temperature_c` | `NUMERIC(4,1)` | NULLABLE | Peak temperature in Celsius. |
| `site_supervisor_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Authoring supervisor. |
| `summary_of_work` | `TEXT` | NOT NULL | Narrative summary of work accomplished during the shift. |
| `labour_headcount` | `INT` | NOT NULL | Total labour headcount present on site. |
| `machinery_on_site` | `TEXT` | NULLABLE | Summary of active plant and machinery (e.g., '1x JCP Backhoe, 2x Concrete Mixers'). |
| `deliveries_received` | `TEXT` | NULLABLE | Summary of materials delivered to gate. |
| `delays_or_stoppages` | `TEXT` | NULLABLE | Recorded rain stoppages or material stockouts. |
| `safety_incidents` | `TEXT` | DEFAULT 'None' | Near misses, injuries, or PPE compliance violations. |
| `photos` | `JSONB` | DEFAULT '[]' | Server-authorised image IDs/snapshots; attachments must pass Owner publication gate. |
| `status` | `VARCHAR(24)` | DEFAULT 'Submitted' | Draft / Submitted / UnderReview / Returned / Reviewed / Published / Withdrawn; PM review ≠ Owner publication. |
| `pm_approved_at` | `TIMESTAMPTZ` | NULLABLE | PM approval timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record creation; correct uniqueness is (project_id,report_date,site_supervisor_user_id,version_no), not source legacy one-report/day. |
| `version_no` | `INT` | NOT NULL DEFAULT 1 | Review-return correction round number; UNIQUE(project,date,supervisor,version_no). |
| `reviewed_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | Reviewer attribution separate from author. |
| `reviewed_at` | `TIMESTAMPTZ` | NULL | Contractor review outcome time. |
| `published_at` | `TIMESTAMPTZ` | NULL | Owner-visible only after PM explicitly publishes. |
| `published_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | Actor who released this report to Owner. |
| `return_reason` | `TEXT` | NULL | PM correction instructions; older revisions immutable. |

#### T65 — `workforce_daily_allocations`

**Purpose:** Supervisor allocation of non-login workforce to work activity and shift.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Allocation id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Assigned site |
| `workforce_member_id` | `VARCHAR(64)` | FK workforce_members.id NOT NULL | Non-login worker |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NULL | Work activity |
| `duty_date` | `DATE` | NOT NULL | Date of allocation |
| `shift_type` | `VARCHAR(24)` | NOT NULL | Day / Night / Overtime |
| `allocated_by_supervisor_id` | `VARCHAR(64)` | FK users.id NOT NULL | Assigned supervisor actor |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Audit time; validate site membership |

#### T66 — `daily_report_review_events`

**Purpose:** Detailed correction, PM review and Owner-publication history for daily reports.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Review event id |
| `report_id` | `VARCHAR(64)` | FK daily_site_reports.id NOT NULL | Exact report revision |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Field author or PM reviewer |
| `event_type` | `VARCHAR(32)` | NOT NULL | Submitted / Returned / Reviewed / Published / Withdrawn |
| `from_status` | `VARCHAR(32)` | NULL | Prior lifecycle status |
| `to_status` | `VARCHAR(32)` | NOT NULL | Result status |
| `reason` | `TEXT` | NULL | Mandatory for returns |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Chronological immutable event |

#### T84 — `safety_incidents`

**Purpose:** Field safety incident log referenced by API v2.2; project-private and non-ticket.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Incident id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Assigned site |
| `reported_by_supervisor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual field reporter |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Incident timing |
| `severity` | `VARCHAR(24)` | NOT NULL | Low / Medium / High / Critical |
| `summary` | `TEXT` | NOT NULL | Incident report |
| `status` | `VARCHAR(24)` | NOT NULL | Reported / UnderReview / Closed |
| `reviewed_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | PM reviewing actor |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Internal safety register; not Admin complaint ticket |

### 4.6 Materials, external procurement and receipts

#### T28 — `material_requests`

**Purpose:** Site material requisitions generated by Site Engineers/Supervisors and routed to Contractor PM for procurement.  
**Lineage:** Retained source v2.0; corrected; original table 28.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique material request identifier (e.g., mrq_cement_01). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Governed project site. |
| `task_id` | `VARCHAR(64)` | FK -> project_tasks.id, NOT NULL | Execution task requiring the materials. |
| `requested_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Supervisor initiating the requisition. |
| `material_name` | `VARCHAR(180)` | NOT NULL | Material item name (e.g., 'Grade 42.5 OPC Cement', '16mm Tor Steel Rods'). |
| `specification` | `VARCHAR(200)` | NOT NULL | Brand and technical standard (e.g., 'Tokyo Super Cement 50kg Bags'). |
| `unit` | `VARCHAR(32)` | NOT NULL | Unit of measure (Bags, Tons, m3, Sq.ft, Lengths). |
| `requested_qty` | `NUMERIC(12,2)` | NOT NULL | Requested physical quantity. |
| `need_by_date` | `DATE` | NOT NULL | Required on-site delivery date to prevent critical path delays. |
| `status` | `VARCHAR(32)` | NOT NULL | ENUM: PendingPM, ApprovedForQuote, Ordered, Fulfilled, Rejected. |
| `requires_owner_selection` | `BOOLEAN` | DEFAULT FALSE | TRUE for client-selected finishes (porcelain tiles, bathroom fixtures, paint colours). |
| `selection_category` | `VARCHAR(80)` | NULLABLE | Finish group (e.g., 'Flooring Tiles', 'Sanitaryware', 'Paint Finishes'). |
| `linked_decision_id` | `VARCHAR(64)` | FK -> owner_decision_items.id, NULLABLE | Cross-module reference linking requisition to client decision item. |
| `selection_status` | `VARCHAR(24)` | DEFAULT 'NotRequired' | ENUM: NotRequired, PendingOwner, Selected. |
| `selected_option_name` | `VARCHAR(180)` | NULLABLE | Specific product name chosen by Project Owner in Flutter app. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Requisition creation timestamp. |
| `reviewed_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | PM owns purchasing approval, not supervisor. |

#### T29 — `decision_options`

**Purpose:** Curated finish options and material packages uploaded by Contractor PM for client selection.  
**Lineage:** Retained source v2.0; corrected; original table 29.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique option identifier (e.g., opt_rocell_calacatta). |
| `decision_item_id` | `VARCHAR(64)` | FK -> owner_decision_items.id, NOT NULL | Associated client decision item. |
| `option_name` | `VARCHAR(180)` | NOT NULL | Product display name (e.g., 'Rocell Calacatta White Porcelain 600x600'). |
| `brand` | `VARCHAR(100)` | NOT NULL | Manufacturer or supplier brand (e.g., 'Rocell', 'Lanka Tiles', 'Dulux'). |
| `supplier_name` | `VARCHAR(150)` | NULLABLE | Wholesale showroom or supplier. |
| `unit_cost_impact_minor_units` | `BIGINT` | DEFAULT 0 | Net price variance in LKR relative to standard contractual allowance. |
| `image_url` | `TEXT` | NOT NULL | High-resolution product showcase photo. |
| `description` | `TEXT` | NULLABLE | Technical specifications, slip rating, warranty, and sheen details. |
| `is_recommended` | `BOOLEAN` | DEFAULT FALSE | TRUE if flagged as PM's recommended technical choice. |
| `is_selected` | `BOOLEAN` | DEFAULT FALSE | TRUE when confirmed by Project Owner in mobile app. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Option upload timestamp. |

#### T30 — `external_vendors`

**Purpose:** Contractor organization's private directory of suppliers, hardware merchants, and pre-mix concrete batching plants.  
**Lineage:** Retained source v2.0; corrected; original table 30.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique supplier identifier (e.g., vnd_tokyo_cement, vnd_lanwa). |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization owning the supplier relation. |
| `vendor_name` | `VARCHAR(200)` | NOT NULL | Commercial supplier trade name. |
| `contact_person` | `VARCHAR(150)` | NOT NULL | Key sales executive or account manager name. |
| `phone` | `VARCHAR(32)` | NOT NULL | Order dispatch telephone number. |
| `email` | `VARCHAR(180)` | NULLABLE | Quotation and PO dispatch email. |
| `address` | `TEXT` | NOT NULL | Yard or batching plant dispatch address. |
| `tax_reg_no` | `VARCHAR(64)` | NULLABLE | Sri Lankan VAT / TIN registration number. |
| `category` | `VARCHAR(80)` | NOT NULL | Material specialty (e.g., Aggregates & Sand, Steel & Rebar, Finishes). |
| `rating` | `NUMERIC(3,2)` | DEFAULT 4.50 | Contractor internal vendor reliability score. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Active supplier flag. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Vendor enrollment timestamp. |

#### T31 — `external_purchase_orders`

**Purpose:** Formal Purchase Orders issued by Contractor PM to external vendors.  
**Lineage:** Retained source v2.0; corrected; original table 31.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique purchase order ID (e.g., po_2026_041). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site where goods are to be delivered. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Issuing contractor organization. |
| `vendor_id` | `VARCHAR(64)` | FK -> external_vendors.id, NOT NULL | Awarded supplier. |
| `po_number` | `VARCHAR(64)` | UNIQUE, NOT NULL | Corporate PO tracking number (e.g., PO-APX-2026-089). |
| `material_request_id` | `VARCHAR(64)` | FK -> material_requests.id, NOT NULL | Requisition fulfilling this order. |
| `items` | `JSONB` | NOT NULL | Optional snapshot; purchase_order_lines holds price-protected authoritative quantities and amounts. |
| `total_amount_minor_units` | `BIGINT` | NOT NULL | Total order value in LKR minor units (cents) where this is a `BIGINT` amount. CONFIDENTIAL PM FIELD: Redacted from Supervisor. |
| `currency` | `VARCHAR(8)` | DEFAULT 'LKR' | Currency code. |
| `status` | `VARCHAR(32)` | NOT NULL | ENUM: IssuedExternal, PartiallyDelivered, Delivered, Closed. |
| `expected_delivery_date` | `DATE` | NOT NULL | Agreed site arrival date. |
| `issued_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM authoring the order. |
| `issued_at` | `TIMESTAMPTZ` | NOT NULL | Order dispatch timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Optimistic concurrency for PO changes and receiving status. |

#### T32 — `material_receipts`

**Purpose:** Goods Received Notes (GRN) logged at the site security gate when supplier transport vehicles arrive.  
**Lineage:** Retained source v2.0; corrected; original table 32.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique gate receipt identifier. |
| `po_id` | `VARCHAR(64)` | FK -> external_purchase_orders.id, NOT NULL | Linked purchase order being fulfilled. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Receiving site project. |
| `gate_keeper_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Actual assigned SiteSupervisor user, not arbitrary staff/PM/gatekeeper login. Validate role + active project assignment. |
| `grn_number` | `VARCHAR(64)` | UNIQUE, NOT NULL | Canonical GRN reference (e.g., GRN-2026-114). |
| `received_date` | `DATE` | NOT NULL | Date goods arrived on site. |
| `delivery_note_no` | `VARCHAR(80)` | NOT NULL | Supplier's printed delivery dispatch note number. |
| `vehicle_no` | `VARCHAR(32)` | NOT NULL | Transport lorry registration number (e.g., WP-ND-8941). |
| `items_received` | `JSONB` | NOT NULL | Optional immutable snapshot; material_receipt_lines is the line-level reconciliation authority. |
| `condition_status` | `VARCHAR(24)` | NOT NULL | ENUM: SoundCondition, DamagedRejected, ShortDelivery. |
| `delivery_slip_photo_url` | `TEXT` | NOT NULL | Photo of signed delivery invoice / weighing bridge docket. |
| `discrepancies_note` | `TEXT` | NULLABLE | Details of rejected bags, broken tiles, or bent steel rods. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | GRN generation timestamp. |
| `review_status` | `VARCHAR(24)` | NOT NULL DEFAULT Submitted | Submitted / UnderReview / ExceptionPending / Resolved; PM review separate from Supervisor physical attestation. |
| `published_to_owner` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Private by default; PM may selectively publish authorized receipt projection. |
| `reviewed_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | Contractor resolves quantity/condition exceptions; cannot impersonate physical receipt. |

#### T67 — `purchase_order_lines`

**Purpose:** Atomic PO items, units, price privacy and outstanding quantity reconciliation.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | PO line id |
| `purchase_order_id` | `VARCHAR(64)` | FK external_purchase_orders.id NOT NULL | PO header |
| `material_request_id` | `VARCHAR(64)` | FK material_requests.id NULL | Requested need |
| `item_code` | `VARCHAR(64)` | NOT NULL | Line code |
| `item_description` | `VARCHAR(255)` | NOT NULL | Material and specification |
| `unit` | `VARCHAR(32)` | NOT NULL | Quantity unit |
| `ordered_qty` | `NUMERIC(14,3)` | NOT NULL CHECK >0 | Ordered quantity |
| `unit_rate_minor_units` | `NUMERIC(18,4)` | NOT NULL CHECK >=0 | Confidential PM-only rate |
| `line_amount_minor_units` | `BIGINT` | NOT NULL CHECK >=0 | Rounded order line amount |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(PO,item_code) |

#### T68 — `material_receipt_lines`

**Purpose:** Partial/damaged/rejected receipt per specific PO line.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | GRN line id |
| `receipt_id` | `VARCHAR(64)` | FK material_receipts.id NOT NULL | Supervisor-attested GRN |
| `purchase_order_line_id` | `VARCHAR(64)` | FK purchase_order_lines.id NOT NULL | Source ordered line |
| `arrived_qty` | `NUMERIC(14,3)` | NOT NULL CHECK >=0 | Physically arrived qty |
| `accepted_qty` | `NUMERIC(14,3)` | NOT NULL CHECK >=0 | Usable received qty |
| `rejected_qty` | `NUMERIC(14,3)` | NOT NULL CHECK >=0 | Rejected qty |
| `damaged_qty` | `NUMERIC(14,3)` | NOT NULL CHECK >=0 | Damaged (must not double count with rejected; accounting policy explicit) |
| `notes` | `TEXT` | NULL | Exception details |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Enforce same project & accepted+rejected <= arrived |

#### T69 — `vendor_quote_records`

**Purpose:** PM-maintained reference to off-platform supplier quotations; no vendor login.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Vendor quote reference id |
| `org_id` | `VARCHAR(64)` | FK organisations.id NOT NULL | Tenant isolation |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `vendor_id` | `VARCHAR(64)` | FK external_vendors.id NOT NULL | External party |
| `material_request_id` | `VARCHAR(64)` | FK material_requests.id NULL | Underlying need |
| `quoted_total_minor_units` | `BIGINT` | NULL CHECK >=0 | PM-private cost |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL | Supplier PDF/photo |
| `recorded_by_pm_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | PM record only |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | No supplier-side BuildZync submission |

#### T70 — `vendor_invoice_records`

**Purpose:** PM-maintained supplier invoices and PO matching; no supplier account.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Invoice reference id |
| `org_id` | `VARCHAR(64)` | FK organisations.id NOT NULL | Tenant |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `purchase_order_id` | `VARCHAR(64)` | FK external_purchase_orders.id NULL | Optional PO matching |
| `vendor_id` | `VARCHAR(64)` | FK external_vendors.id NOT NULL | External vendor |
| `invoice_number` | `VARCHAR(100)` | NOT NULL | Vendor invoice reference |
| `invoice_amount_minor_units` | `BIGINT` | NOT NULL CHECK >=0 | Private commercial figure |
| `invoice_date` | `DATE` | NOT NULL | External date |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL | Invoice proof |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(org_id,vendor_id,invoice_number) |

### 4.7 Commercial events, documents, decisions and handover

#### T33 — `milestone_claims`

**Purpose:** Milestone payment claims submitted by Contractor PM to Project Owner for progress settlement.  
**Lineage:** Retained source v2.0; corrected; original table 33.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique claim ID (e.g., clm_ms_01, clm_ms_04). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Governed project site. |
| `milestone_id` | `VARCHAR(64)` | FK milestones.id NULL except MilestoneStage | Required only for MilestoneStage; MaterialAdvance/WorkforceSalary may link their own source records. |
| `claim_number` | `VARCHAR(64)` | UNIQUE, NOT NULL | Commercial claim reference (e.g., CLM-2026-003). |
| `claim_type` | `VARCHAR(32)` | DEFAULT 'MilestoneProgress' | MilestoneStage / MaterialAdvance / WorkforceSalary; align final Contractor UI; do not confuse component breakdown with category. |
| `base_amount_minor_units` | `BIGINT` | NOT NULL | Planned milestone base amount in LKR minor units (cents) where this is a `BIGINT` amount. |
| `variation_amount_minor_units` | `BIGINT` | DEFAULT 0 | Approved variation component in LKR minor units (cents) where this is a `BIGINT` amount. |
| `unforeseen_amount_minor_units` | `BIGINT` | DEFAULT 0 | Approved unforeseen works component in LKR minor units (cents) where this is a `BIGINT` amount. |
| `total_claimed_minor_units` | `BIGINT` | NOT NULL | Computed total in LKR (base + variation + unforeseen). |
| `status` | `VARCHAR(32)` | NOT NULL | Draft / Submitted / OwnerReview / Approved / PartiallyPaid / Sent / PartiallyReconciled / Reconciled / Disputed / Rejected / Cancelled; no money moved by app. |
| `submitted_at` | `TIMESTAMPTZ` | NOT NULL | Claim submission timestamp. |
| `approved_at` | `TIMESTAMPTZ` | NULLABLE | Project Owner claim confirmation timestamp. |
| `rejection_reason` | `TEXT` | NULLABLE | Notes if claim amount is contested by Owner. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |
| `source_reference_id` | `VARCHAR(64)` | NULL | Material request/advance or salary pool reference when claim not milestone based. |
| `approved_by_owner_user_id` | `VARCHAR(64)` | FK users.id NULL | Explicit Owner claim approval where policy requires it. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Server concurrency guard for approvals and duplicate remittance. |

#### T34 — `external_payment_records`

**Purpose:** Bank transfer reconciliation records linking offline remittances to milestone claims.  
**Lineage:** Retained source v2.0; corrected; original table 34.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique payment remittance ID. |
| `claim_id` | `VARCHAR(64)` | FK -> milestone_claims.id, NOT NULL | Targeted milestone claim being settled. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `payment_ref` | `VARCHAR(100)` | NOT NULL | Bank transaction reference / cheque number (e.g., CBC-TXN-902188). |
| `payment_method` | `VARCHAR(32)` | NOT NULL | ENUM: BankTransfer, CashDeposit, Cheque, OnlineBanking. |
| `bank_name` | `VARCHAR(100)` | NOT NULL | Remitting bank (e.g., 'Commercial Bank of Ceylon', 'Sampath Bank', 'HNB'). |
| `amount_paid_minor_units` | `BIGINT` | NOT NULL | Exact remitted sum in LKR shown on bank slip. |
| `payment_date` | `DATE` | NOT NULL | Date transfer was processed at bank. |
| `slip_image_url` | `TEXT` | NULL / legacy cache only | Private bank evidence asset must be served via authorised short-lived URL only. |
| `pm_verification_status` | `VARCHAR(24)` | DEFAULT 'PendingPM' | PendingPM / VerifiedReceived / Disputed; only source proof, never settlement by itself. |
| `verified_by_pm_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Contractor PM confirming funds received in company corporate account. |
| `verified_at` | `TIMESTAMPTZ` | NULLABLE | Clearance timestamp. Updates milestone_claims.status to Cleared. |
| `notes` | `TEXT` | NULLABLE | Reconciling remarks or bank reconciliation comments. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Slip submission timestamp. |
| `received_amount_minor_units` | `BIGINT` | NULL | PM independently attested external receipt amount; may be partial. |
| `reconciled_at` | `TIMESTAMPTZ` | NULL | Set only after event matching and allocations reconcile all funds. |
| `slip_file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL during migration | Private bank proof managed in file_assets; not visible to Platform Admin by default. |

#### T35 — `contractor_cost_plan_lines`

**Purpose:** Contractor PM's private internal cost accounting budget against the project contract.  
**Lineage:** Retained source v2.0; corrected; original table 35.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique cost line ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization. |
| `category` | `VARCHAR(64)` | NOT NULL | Budget trade: Labour, Materials, PlantAndMachinery, Subcontractor, Overheads. |
| `subcategory` | `VARCHAR(100)` | NOT NULL | Specific code (e.g., 'Structural Concrete Supply', 'Formwork Joinery'). |
| `planned_cost_minor_units` | `BIGINT` | NOT NULL | Contractor's budgeted direct cost in LKR minor units (cents) where this is a `BIGINT` amount. |
| `committed_cost_minor_units` | `BIGINT` | DEFAULT 0 | Committed purchase orders and subcontracts. |
| `actual_cost_minor_units` | `BIGINT` | DEFAULT 0 | Settled supplier and labour disbursements. |
| `variance_minor_units` | `BIGINT` | DEFAULT 0 | Cost variance in LKR (planned_cost_minor_units - actual_cost_minor_units). |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Cost ledger refresh timestamp. |

#### T36 — `contractor_expenses`

**Purpose:** Operational petty-cash disbursements and incidentals logged on site by site management.  
**Lineage:** Retained source v2.0; corrected; original table 36.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique expense record ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization. |
| `expense_date` | `DATE` | NOT NULL | Date expense incurred. |
| `category` | `VARCHAR(64)` | NOT NULL | ENUM: Transport, SiteFuel, EmergencyHardware, WaterBowser, MunicipalPermits. |
| `description` | `VARCHAR(255)` | NOT NULL | Expense description and purpose. |
| `amount_minor_units` | `BIGINT` | NOT NULL | Disbursed sum in LKR minor units (cents) where this is a `BIGINT` amount. |
| `payment_mode` | `VARCHAR(32)` | NOT NULL | ENUM: PettyCash, CorporateCard, DirectBankTransfer. |
| `paid_to` | `VARCHAR(150)` | NOT NULL | Payee merchant or individual. |
| `receipt_url` | `TEXT` | NULLABLE | Scanned invoice or cash bill receipt photo. |
| `logged_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Staff member logging the disbursement. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |

#### T37 — `machinery_rentals`

**Purpose:** Plant and heavy equipment rental tracking (backhoes, mobile cranes, scaffolding sets, plate compactors).  
**Lineage:** Retained source v2.0; corrected; original table 37.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique rental agreement ID. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization. |
| `equipment_type` | `VARCHAR(100)` | NOT NULL | Plant description (e.g., 'Komatsu PC200 Excavator', 'Scaffolding Tower Set'). |
| `supplier_id` | `VARCHAR(64)` | FK -> external_vendors.id, NOT NULL | Plant hire supplier. |
| `start_date` | `DATE` | NOT NULL | Deployment date on site. |
| `end_date` | `DATE` | NULLABLE | Release date off site. |
| `daily_rate_minor_units` | `BIGINT` | NOT NULL | Contractual daily hire rate in LKR minor units (cents) where this is a `BIGINT` amount. |
| `total_cost_minor_units` | `BIGINT` | DEFAULT 0 | Cumulative equipment hire cost. |
| `operator_included` | `BOOLEAN` | DEFAULT TRUE | TRUE if hire includes certified operator. |
| `status` | `VARCHAR(24)` | DEFAULT 'Active' | ENUM: ActiveOnSite, Demobilised, MaintenanceStandstill. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |

#### T38 — `project_documents`

**Purpose:** Controlled engineering documents, structural drawings, and municipal council approved permits subject to formal revision control.  
**Lineage:** Retained source v2.0; corrected; original table 38.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique document identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Associated project. |
| `category` | `VARCHAR(64)` | NOT NULL | ENUM: ArchitecturalDrawing, StructuralCalculation, MEPPlan, MunicipalPermit, SafetyManual. |
| `title` | `VARCHAR(200)` | NOT NULL | Document title (e.g., 'Ground Floor Electrical Layout'). |
| `doc_code` | `VARCHAR(64)` | NOT NULL | Canonical engineering drawing number (e.g., DRW-ELE-002). |
| `current_revision` | `VARCHAR(16)` | DEFAULT 'Rev-01' | Convenience cached revision label only; document_revisions is source of truth. |
| `file_url` | `TEXT` | NULL (cached reference only) | Current revision file resolved securely via document_revisions and file_assets. |
| `status` | `VARCHAR(24)` | DEFAULT 'Current' | ENUM: Current, Superseded, Void. |
| `uploaded_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Uploading engineer. |
| `requires_owner_acknowledgement` | `BOOLEAN` | DEFAULT FALSE | TRUE if Owner must formally acknowledge receipt of revised plans. |
| `acknowledged_by_owner_at` | `TIMESTAMPTZ` | NULLABLE | Owner acknowledgement timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Initial upload timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Revision timestamp. |
| `owner_publication_status` | `VARCHAR(24)` | NOT NULL DEFAULT Internal | Internal / Published / Withdrawn; Owner receives only authorised revision. |

#### T39 — `owner_decision_items`

**Purpose:** Actionable design and finish decisions presented by the Contractor PM requiring formal selection and sign-off by the Project Owner.  
**Lineage:** Retained source v2.0; corrected; original table 39.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique decision item ID (e.g., dcs_tiles_master). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site reference. |
| `decision_code` | `VARCHAR(32)` | NOT NULL | Reference code (e.g., DCS-FIN-008). |
| `title` | `VARCHAR(180)` | NOT NULL | Decision summary (e.g., 'Master Bathroom Porcelain Tile Selection'). |
| `description` | `TEXT` | NOT NULL | Scope and architectural guidelines. |
| `category` | `VARCHAR(64)` | NOT NULL | ENUM: Flooring, Sanitaryware, Lighting, PaintColors, DoorsAndWindows. |
| `due_date` | `DATE` | NOT NULL | Decision deadline to prevent procurement lead-time delay. |
| `status` | `VARCHAR(24)` | DEFAULT 'Pending' | Pending / Selected / Rejected / ReturnedForRevision / Decided / Cancelled / Overdue (derived), with linked recorded decision outcome. |
| `selected_option_id` | `VARCHAR(64)` | FK -> decision_options.id, NULLABLE | Winning option chosen by Owner. |
| `owner_choice_note` | `TEXT` | NULLABLE | Remarks or specific client instructions. |
| `decision_made_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of owner confirmation. |
| `cost_impact_minor_units` | `BIGINT` | DEFAULT 0 | Net budget impact in LKR relative to original BOQ allowance. |
| `time_impact_days` | `INT` | DEFAULT 0 | Days added/reduced from schedule. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Item creation timestamp. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Guard stale selection and double-submit. |

#### T40 — `variation_requests`

**Purpose:** Formal change orders initiated by either Owner (scope additions) or Contractor (site encounters/design adjustments).  
**Lineage:** Retained source v2.0; corrected; original table 40.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique variation request identifier (e.g., var_2026_01). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Governed project site. |
| `request_code` | `VARCHAR(32)` | UNIQUE, NOT NULL | Canonical variation number (e.g., VAR-2026-004). |
| `title` | `VARCHAR(200)` | NOT NULL | Scope modification title (e.g., 'Additional Rooftop Solar Pergola Structure'). |
| `description` | `TEXT` | NOT NULL | Detailed justification and breakdown of modified works. |
| `cost_impact_minor_units` | `BIGINT` | NOT NULL | Net financial variance in LKR (positive for addition, negative for credit). |
| `time_impact_days` | `INT` | NOT NULL | Extension of time (EOT) in days. |
| `initiator_role` | `VARCHAR(32)` | NOT NULL | ENUM: ProjectOwner, ContractorPM. |
| `initiator_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | User submitting the request. |
| `status` | `VARCHAR(24)` | NOT NULL | ENUM: Draft, PendingReview, Approved, Rejected, Cancelled. |
| `owner_approval_status` | `VARCHAR(24)` | DEFAULT 'Pending' | ENUM: Pending, Approved, Rejected. |
| `contractor_approval_status` | `VARCHAR(24)` | DEFAULT 'Pending' | ENUM: Pending, Approved, Rejected. |
| `applied_to_contract` | `BOOLEAN` | DEFAULT FALSE | Deprecated derived flag; posted unique contract_adjustment_entries determines applied contract delta. |
| `approved_at` | `TIMESTAMPTZ` | NULLABLE | Formal dual sign-off timestamp. |
| `rejection_reason` | `TEXT` | NULLABLE | Explanation if rejected by either party. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Request generation timestamp. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Conditional changes versioned and confirmed by both parties as required. |

#### T41 — `digital_handovers`

**Purpose:** Final project close-out and formal keys handover certification.  
**Lineage:** Retained source v2.0; corrected; original table 41.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique handover certificate ID (e.g., hnd_2026_01). |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Project site reaching completion. |
| `status` | `VARCHAR(32)` | NOT NULL | ENUM: Draft, SubmittedToOwner, ReturnedForRectification, AcceptedCompleted. |
| `completion_certificate_url` | `TEXT` | NULL until package submitted | Contractor-supplied document, not necessarily independent engineering certificate. |
| `keys_handed_over_date` | `DATE` | NULL until physical handover confirmed | Actual physical key handover date; not mandatory for draft. |
| `warranty_docs_pack_url` | `TEXT` | NULL until package submitted | Warranty and as-built evidence from authorised files. |
| `final_payment_cleared` | `BOOLEAN` | DEFAULT FALSE | TRUE when final milestone claim and retention release have been reconciled. |
| `return_reason` | `TEXT` | NULLABLE | Owner's detailed comments if returning handover due to incomplete defect punchlist. |
| `handed_over_by_pm_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM conducting handover. |
| `accepted_by_owner_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp when Owner confirms acceptance in mobile app. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record initialization timestamp. |
| `submitted_at` | `TIMESTAMPTZ` | NULL | Contractor publication timestamp. |
| `acknowledged_by_owner_user_id` | `VARCHAR(64)` | FK users.id NULL | Owner acknowledgement not technical engineering certification. |
| `completion_file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL | Secure completion evidence asset, optionally replacing certificate URL. |
| `warranty_file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL | Secure warranty/as-built package asset, with individual document revisions as needed. |

#### T42 — `contractor_reviews`

**Purpose:** Verified client rating and review published only upon successful completion of digital handover.  
**Lineage:** Retained source v2.0; corrected; original table 42.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique review identifier. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id, NOT NULL | Verified completed project site. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Reviewed contractor organization. |
| `owner_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Project Owner authoring the evaluation. |
| `rating_overall` | `INT` | CHECK (rating_overall BETWEEN 1 AND 5) | Overall star rating (1–5). |
| `rating_punctuality` | `INT` | CHECK (rating_punctuality BETWEEN 1 AND 5) | Timeline and on-time milestone delivery score (1–5). |
| `rating_quality` | `INT` | CHECK (rating_quality BETWEEN 1 AND 5) | Workmanship and structural finish score (1–5). |
| `rating_budget` | `INT` | CHECK (rating_budget BETWEEN 1 AND 5) | Cost transparency and variation management score (1–5). |
| `review_title` | `VARCHAR(180)` | NOT NULL | Public review headline (e.g., 'Flawless execution and delivered on time'). |
| `review_text` | `TEXT` | NOT NULL | Detailed review feedback. |
| `is_public` | `BOOLEAN` | DEFAULT TRUE | Determines public visibility on contractor profile. |
| `verified_by_platform` | `BOOLEAN` | DEFAULT TRUE | Verified Project Owner badge indicator. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Review submission timestamp. Unique on (project_id, owner_user_id). |

#### T71 — `document_revisions`

**Purpose:** Immutable file revision, review and Owner publication source of truth.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Revision id |
| `document_id` | `VARCHAR(64)` | FK project_documents.id NOT NULL | Parent controlled document |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `revision_code` | `VARCHAR(32)` | NOT NULL | Rev-01, Rev-02 etc. |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NOT NULL | Secured actual file |
| `uploaded_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Uploader |
| `review_state` | `VARCHAR(24)` | NOT NULL | Draft / Submitted / Reviewed / Returned |
| `publication_state` | `VARCHAR(24)` | NOT NULL DEFAULT Internal | Internal / Published / Superseded / Withdrawn |
| `published_by_pm_user_id` | `VARCHAR(64)` | FK users.id NULL | PM Owner-publication authority |
| `published_at` | `TIMESTAMPTZ` | NULL | Release time |
| `acknowledged_by_owner_at` | `TIMESTAMPTZ` | NULL | Receipt not technical approval |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(document_id,revision_code) |

#### T72 — `document_comments`

**Purpose:** Authorised discussion on specific document revision and page.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Document comment id |
| `document_revision_id` | `VARCHAR(64)` | FK document_revisions.id NOT NULL | Exact revision |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `sender_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Authorised participant |
| `page_number` | `INT` | NULL | Markup page when applicable |
| `comment_text` | `TEXT` | NOT NULL | Discussion content |
| `visibility` | `VARCHAR(24)` | NOT NULL | Internal / OwnerPublished |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Append-only comments |

#### T73 — `claim_line_items`

**Purpose:** Source-linked commercial claim breakdown across milestone/material/workforce categories.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Claim line id |
| `claim_id` | `VARCHAR(64)` | FK milestone_claims.id NOT NULL | Claim header |
| `source_type` | `VARCHAR(32)` | NOT NULL | Milestone / MaterialRequest / WorkforceAttendance / Variation / Unforeseen |
| `source_id` | `VARCHAR(64)` | NULL | Validated domain record identifier |
| `description` | `VARCHAR(255)` | NOT NULL | Owner-visible or redacted description |
| `amount_minor_units` | `BIGINT` | NOT NULL | Approved value; can be signed credit |
| `category` | `VARCHAR(32)` | NOT NULL | Base / Variation / Unforeseen / Advance / Salary |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Unique source-inclusion rules prevent duplicate billing |

#### T74 — `external_payment_events`

**Purpose:** Separates external funds sent, receipt attested, verified and reconciled.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | External payment event id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `claim_id` | `VARCHAR(64)` | FK milestone_claims.id NULL | May link to claim |
| `payment_record_id` | `VARCHAR(64)` | FK external_payment_records.id NULL | Optional owner bank-slip proof |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual author |
| `actor_role` | `VARCHAR(32)` | NOT NULL | ProjectOwner / ContractorPM |
| `event_type` | `VARCHAR(32)` | NOT NULL | OwnerSent / ContractorReceived / Verified / Disputed / Reconciled / Reversed |
| `amount_minor_units` | `BIGINT` | NOT NULL CHECK >0 | Amount confirmed by event |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Immutable event; platform transfers no funds |

#### T75 — `payment_allocations`

**Purpose:** Many-to-many allocation of verified external receipts against claims.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Payment allocation id |
| `payment_event_id` | `VARCHAR(64)` | FK external_payment_events.id NOT NULL | Verified received event |
| `claim_id` | `VARCHAR(64)` | FK milestone_claims.id NOT NULL | Claim to settle |
| `allocated_amount_minor_units` | `BIGINT` | NOT NULL CHECK >0 | Allocated amount |
| `allocated_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | PM verifier |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Sum allocated <= verified received; idempotent event matching |

#### T76 — `contract_adjustment_entries`

**Purpose:** Append-only contract-value ledger preventing finish/variation double-counting.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Adjustment entry id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `agreement_id` | `VARCHAR(64)` | FK agreements.id NOT NULL | Immutable original agreement |
| `source_type` | `VARCHAR(32)` | NOT NULL | Variation / ApprovedFinishUpgrade / Correction |
| `source_id` | `VARCHAR(64)` | NOT NULL | Approved unique source record |
| `amount_minor_units` | `BIGINT` | NOT NULL | Incremental signed contract delta |
| `posted_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Authorised PM backend actor |
| `approved_by_owner_user_id` | `VARCHAR(64)` | FK users.id NULL | Owner commercial approval evidence |
| `reverses_entry_id` | `VARCHAR(64)` | FK contract_adjustment_entries.id NULL | Correct with reversal, never mutate ledger |
| `posted_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(project_id,source_type,source_id); atomic with project summary |

#### T77 — `variation_line_items`

**Purpose:** Itemised, attributable BOQ changes supporting variation estimate and approval.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Variation line id |
| `variation_id` | `VARCHAR(64)` | FK variation_requests.id NOT NULL | Change request |
| `line_code` | `VARCHAR(32)` | NOT NULL | Breakdown line |
| `item_description` | `TEXT` | NOT NULL | Change details |
| `qty` | `NUMERIC(14,3)` | NOT NULL | Signed quantity if credit |
| `unit` | `VARCHAR(32)` | NOT NULL | Measurement unit |
| `unit_rate_minor_units` | `NUMERIC(18,4)` | NOT NULL | Pricing rate |
| `amount_minor_units` | `BIGINT` | NOT NULL | Rounded signed delta |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(variation_id,line_code) |

#### T78 — `handover_events`

**Purpose:** Durable cycles of publish/return/acknowledge/closeout actions.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Event id |
| `handover_id` | `VARCHAR(64)` | FK digital_handovers.id NOT NULL | Handover package |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `event_type` | `VARCHAR(32)` | NOT NULL | Submitted / Returned / Resubmitted / OwnerAcknowledged / Completed |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual Owner or PM |
| `reason` | `TEXT` | NULL | Mandatory for Owner return |
| `evidence_file_id` | `VARCHAR(64)` | FK file_assets.id NULL | Attached closeout evidence |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Immutable event order |

#### T79 — `project_chat_threads`

**Purpose:** Project-wide communication separated from task clarification and internal team chat.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Conversation id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `thread_kind` | `VARCHAR(32)` | NOT NULL | OwnerContractor / ContractorTeam |
| `visibility` | `VARCHAR(32)` | NOT NULL | OwnerAndPM / InternalOnly |
| `created_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Initiating participant |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Private internal channel never shared with Owner |

#### T80 — `project_chat_messages`

**Purpose:** Append-only project communication with attachments and translation metadata.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Message id |
| `thread_id` | `VARCHAR(64)` | FK project_chat_threads.id NOT NULL | Parent thread |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `sender_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Message author |
| `body_text` | `TEXT` | NOT NULL | Original unaltered message |
| `source_locale` | `VARCHAR(8)` | NULL | en / ta / si |
| `ai_translation_json` | `JSONB` | NULL | Optional generated translations; show as AI generated |
| `attachment_file_id` | `VARCHAR(64)` | FK file_assets.id NULL | Secure attachment |
| `sent_at` | `TIMESTAMPTZ` | NOT NULL | Cross-role thread-specific participant check |

#### T85 — `unforeseen_work_events`

**Purpose:** Contractor claims evidence for unforeseen physical work, requiring Owner action when payable.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Unforeseen work id |
| `project_id` | `VARCHAR(64)` | FK projects.id NOT NULL | Project |
| `task_id` | `VARCHAR(64)` | FK project_tasks.id NULL | Affected work |
| `reported_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual reporter |
| `title` | `VARCHAR(200)` | NOT NULL | Encountered event |
| `impact_estimate_minor_units` | `BIGINT` | NULL | Estimate not automatically billable |
| `owner_ack_status` | `VARCHAR(24)` | NOT NULL DEFAULT Pending | Pending / Acknowledged / Rejected |
| `linked_variation_id` | `VARCHAR(64)` | FK variation_requests.id NULL | Commercial approval source |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | No double billing unless approved claim line source |

### 4.8 Administration, AI, notifications and audit

#### T43 — `verification_requests`

**Purpose:** Manages contractor CIDA accreditation, Business Registration (BR), and financial proof vetting.  
**Lineage:** Retained source v2.0; corrected; original table 43.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique verification request ID. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Contractor organization seeking verification. |
| `submitted_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM authoring the submission. |
| `cida_certificate_file_url` | `TEXT` | NOT NULL | Scanned copy of CIDA Registration Certificate PDF. |
| `brn_document_url` | `TEXT` | NOT NULL | Form 1 / Form 2A Business Registration Certificate document. |
| `tax_clearance_url` | `TEXT` | NULLABLE | Inland Revenue Department (IRD) Tax Clearance / TIN docket. |
| `status` | `VARCHAR(32)` | NOT NULL | Submitted / UnderReview / NeedsInformation / Verified / Rejected / Revoked; organisation verification is independent of user account state. |
| `assigned_admin_user_id` | `VARCHAR(64)` | FK -> users.id, NULLABLE | Platform Admin compliance officer handling case. |
| `checklist_state` | `JSONB` | NOT NULL | Verification checklist: BRN authenticity, CIDA validity, bank solvency, police clearance. |
| `rejection_rationale` | `TEXT` | NULLABLE | Mandatory governance rationale if rejected or if more data requested. |
| `reviewed_at` | `TIMESTAMPTZ` | NULLABLE | Timestamp of admin decision. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Submission timestamp. |

#### T44 — `account_restriction_records`

**Purpose:** Formal audit records of administrative sanctions (user suspensions, session invalidation, MFA resets).  
**Lineage:** Retained source v2.0; corrected; original table 44.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique restriction record ID. |
| `user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Sanctioned user account. |
| `action` | `VARCHAR(32)` | NOT NULL | ENUM: SuspendAccount, ReactivateAccount, ForceRevokeSessions, ResetMFA. |
| `previous_state` | `VARCHAR(24)` | NOT NULL | User state prior to action (Pending, Active, Suspended). |
| `new_state` | `VARCHAR(24)` | NOT NULL | State post action. |
| `rationale` | `TEXT` | NOT NULL | Mandatory governance justification entered by Platform Admin. |
| `admin_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Platform Admin authorizing the sanction. |
| `effective_from` | `TIMESTAMPTZ` | NOT NULL | Commencement timestamp. |
| `effective_until` | `TIMESTAMPTZ` | NULLABLE | Optional expiry for temporary suspensions. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Record timestamp. |

#### T45 — `company_ai_vaults`

**Purpose:** Multi-tenant configuration and token allocation for each Contractor organization's private AI Knowledge Vault.  
**Lineage:** Retained source v2.0; corrected; original table 45.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique AI vault ID (e.g., vlt_apex_01). |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, UNIQUE, NOT NULL | Owning contractor organization. Strictly one vault per organization. |
| `vault_name` | `VARCHAR(150)` | NOT NULL | Vault title (e.g., 'Apex Builders Corporate Knowledge Vault'). |
| `status` | `VARCHAR(24)` | DEFAULT 'Active' | ENUM: Active, Indexing, QuotaExceeded, Disabled. |
| `embedding_model` | `VARCHAR(64)` | DEFAULT 'text-embedding-004' | LLM embedding model used for vectorization. |
| `chunking_strategy` | `VARCHAR(64)` | DEFAULT 'SemanticMarkdown_512' | Ingestion chunking algorithm. |
| `token_budget_monthly` | `INT` | DEFAULT 1000000 | Monthly token quota allocated to organization. |
| `tokens_consumed_current_month` | `INT` | DEFAULT 0 | Live counter of consumed LLM tokens. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Vault provisioning timestamp. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last configuration update timestamp. |

#### T46 — `company_ai_knowledge_docs`

**Purpose:** Corporate knowledge documents (past winning BOQs, safety guidelines, technical manuals, site procedures) uploaded to the Contractor AI Vault.  
**Lineage:** Retained source v2.0; corrected; original table 46.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique document ID (e.g., doc_safety_std_01). |
| `vault_id` | `VARCHAR(64)` | FK -> company_ai_vaults.id, NOT NULL | Associated AI vault. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Owning contractor organization. |
| `document_title` | `VARCHAR(200)` | NOT NULL | Title (e.g., 'CIDA Safety Manual 2024 Guidelines'). |
| `file_url` | `TEXT` | NULL / legacy cache only | Private AI document; use file_assets and org-scoped authorised storage access. |
| `file_size_bytes` | `BIGINT` | NOT NULL | Size in bytes. |
| `mime_type` | `VARCHAR(100)` | NOT NULL | MIME type (application/pdf, text/plain, application/vnd.ms-excel). |
| `doc_type` | `VARCHAR(64)` | NOT NULL | ENUM: PastBOQ, SafetyManual, TechnicalSpec, SupplierDirectory, ContractTemplate. |
| `status` | `VARCHAR(24)` | NOT NULL | ENUM: Uploaded, Processing, Indexed, Failed. |
| `error_message` | `TEXT` | NULLABLE | Ingestion / vectorization failure explanation if any. |
| `chunk_count` | `INT` | DEFAULT 0 | Total number of vectorized chunks produced. |
| `uploaded_by_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Contractor PM user uploading the source. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Upload timestamp. |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NULL during migration | Private source company AI document storage key. |

#### T47 — `company_ai_doc_chunks`

**Purpose:** Vectorized text chunks used for Retrieval-Augmented Generation (RAG) by the Pre-Award and Execution AI Services.  
**Lineage:** Retained source v2.0; corrected; original table 47.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique chunk identifier. |
| `doc_id` | `VARCHAR(64)` | FK -> company_ai_knowledge_docs.id, NOT NULL | Source knowledge document. Cascade delete. |
| `vault_id` | `VARCHAR(64)` | FK -> company_ai_vaults.id, NOT NULL | Associated AI vault. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id, NOT NULL | Multi-tenant tenant identifier for strict isolation. |
| `chunk_index` | `INT` | NOT NULL | Sequence order of chunk within source document. |
| `chunk_text` | `TEXT` | NOT NULL | Cleaned textual content snippet. |
| `token_count` | `INT` | NOT NULL | Exact token count of this chunk. |
| `embedding` | `vector(1536)` | NOT NULL | vector(1536) only for validated embedding provider/model; reindex before model or dimension changes. Never cross-tenant retrieve. |
| `metadata` | `JSONB` | DEFAULT '{}' | Supplemental metadata (page numbers, section headings, trade tags). |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Indexing timestamp. |
| `embedding_model` | `VARCHAR(100)` | NOT NULL | Model/version used for this embedding; dimensions match configured vector type. |

#### T48 — `notifications`

**Purpose:** Multi-channel notifications delivered to mobile and web user accounts.  
**Lineage:** Retained source v2.0; corrected; original table 48.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique notification ID. |
| `recipient_user_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Target recipient. |
| `category` | `VARCHAR(32)` | NOT NULL | ENUM: Tender, Milestone, Claim, Payment, Decision, Variation, System. |
| `title` | `VARCHAR(180)` | NOT NULL | Notification header text. |
| `body` | `TEXT` | NOT NULL | Notification detailed body. |
| `deep_link_route` | `VARCHAR(200)` | NULLABLE | Target client screen path for one-tap navigation (e.g., /project/prj_1/finance). |
| `is_read` | `BOOLEAN` | DEFAULT FALSE | Unread badge indicator. |
| `read_at` | `TIMESTAMPTZ` | NULLABLE | Read timestamp. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Dispatch timestamp. |
| `project_id` | `VARCHAR(64)` | FK projects.id NULL | Link to authorised source, validated again when opened. |
| `source_entity_type` | `VARCHAR(48)` | NULL | Safe record category for deep link. |
| `source_entity_id` | `VARCHAR(64)` | NULL | Authorised source record identifier; notification payload never substitutes permission check. |

#### T49 — `platform_announcements`

**Purpose:** Platform-wide broadcasts, scheduled maintenance alerts, and system notices issued by Platform Admins.  
**Lineage:** Retained source v2.0; corrected; original table 49.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique announcement identifier. |
| `title` | `VARCHAR(200)` | NOT NULL | Announcement headline. |
| `message` | `TEXT` | NOT NULL | Detailed announcement copy. |
| `target_roles` | `JSONB` | NOT NULL | JSON role list; validated; never includes worker/supplier portal accounts. |
| `priority` | `VARCHAR(16)` | DEFAULT 'Standard' | ENUM: Informational, Standard, UrgentMaintenance, Critical. |
| `banner_color` | `VARCHAR(24)` | DEFAULT 'Orange' | Visual style flag: Orange, Blue, Green, Red. |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Master broadcast switch. |
| `valid_from` | `TIMESTAMPTZ` | NOT NULL | Commencement date and time. |
| `valid_until` | `TIMESTAMPTZ` | NOT NULL | Expiry date and time. |
| `created_by_admin_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Authoring administrator. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Broadcast creation timestamp. |

#### T50 — `policy_help_docs`

**Purpose:** Versioned legal policies, Terms of Service (ToS), dispute guidelines, and help articles displayed across portals.  
**Lineage:** Retained source v2.0; corrected; original table 50.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique document identifier. |
| `slug` | `VARCHAR(80)` | NOT NULL | URL/route identifier (e.g., terms-of-service, privacy-policy, dispute-resolution). |
| `title` | `VARCHAR(180)` | NOT NULL | Human-readable document title. |
| `category` | `VARCHAR(64)` | NOT NULL | ENUM: LegalTerms, PrivacyPolicy, ContractGuidelines, HelpGuide. |
| `target_portal` | `VARCHAR(32)` | DEFAULT 'All' | ENUM: All, OwnerApp, ContractorWeb, SupervisorSite. |
| `locale` | `VARCHAR(8)` | DEFAULT 'en' | Locale code: en, ta, si. |
| `markdown_content` | `TEXT` | NOT NULL | Structured markdown formatted text body. |
| `version` | `VARCHAR(16)` | NOT NULL | Version string (e.g., v2.1.0). |
| `is_published` | `BOOLEAN` | DEFAULT TRUE | Publication flag. |
| `last_updated_by_admin_id` | `VARCHAR(64)` | FK -> users.id, NOT NULL | Admin author. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last revision timestamp. Unique on (slug, locale, version). |

#### T51 — `service_categories`

**Purpose:** Master taxonomy of construction and specialty trade categories recognized across the platform.  
**Lineage:** Retained source v2.0; corrected; original table 51.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique category identifier (e.g., cat_residential, cat_luxury_villas). |
| `code` | `VARCHAR(32)` | UNIQUE, NOT NULL | Short classification code (e.g., RES, COM, VIL, REN, IND). |
| `name_en` | `VARCHAR(100)` | NOT NULL | English display title (e.g., 'Residential Construction'). |
| `name_ta` | `VARCHAR(100)` | NOT NULL | Tamil display title. |
| `name_si` | `VARCHAR(100)` | NOT NULL | Sinhala display title. |
| `icon_name` | `VARCHAR(64)` | NOT NULL | UI icon identifier (e.g., home_work, apartment, villa). |
| `is_active` | `BOOLEAN` | DEFAULT TRUE | Available for contractor tagging. |
| `display_order` | `INT` | DEFAULT 0 | Sort position in filters. |

#### T52 — `audit_log_events`

**Purpose:** Immutable forensic ledger recording every critical system event, credential modification, financial sign-off, and administrative action.  
**Lineage:** Retained source v2.0; corrected; original table 52.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PRIMARY KEY | Unique audit event ID (e.g., aud_20261116_00192). |
| `entity_type` | `VARCHAR(40)` | NOT NULL | Target entity: User, Organisation, Agreement, Claim, Payment, Verification, Policy. |
| `entity_id` | `VARCHAR(64)` | NOT NULL | Primary key of affected entity. |
| `action_type` | `VARCHAR(64)` | NOT NULL | Audit verb (e.g., USER_SUSPENDED, CLAIM_CLEARED, AGREEMENT_ACTIVATED, PHOTO_PURGED). |
| `actor_user_id` | `VARCHAR(64)` | FK users.id NULL for system-actor events | Actual user identity where action human; NULL only for explicit service/system actor. |
| `actor_role` | `VARCHAR(32)` | NOT NULL | Role at time of event execution. |
| `ip_address` | `VARCHAR(45)` | NULLABLE | Client IPv4 / IPv6 address for forensic logging. |
| `user_agent` | `TEXT` | NULLABLE | Client browser or mobile app version string. |
| `summary` | `TEXT` | NOT NULL | Human-readable audit narrative. |
| `rationale` | `TEXT` | NULLABLE | Mandatory justification (for administrative actions). |
| `before_snapshot_json` | `JSONB` | NULLABLE | Entity attribute state prior to modification. |
| `after_snapshot_json` | `JSONB` | NULLABLE | Entity attribute state following modification. |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL | Immutable event timestamp. |
| `actor_org_id` | `VARCHAR(64)` | FK organisations.id NULL | Tenant context at event time; avoid cross-tenant audit leaks. |
| `project_id` | `VARCHAR(64)` | FK projects.id NULL | Relevant project audit scope when any. |
| `request_id` | `VARCHAR(100)` | NULL | Correlates command, notification and event records. |

#### T81 — `verification_decision_history`

**Purpose:** Immutable Admin review decisions independent of account suspension events.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Decision id |
| `verification_request_id` | `VARCHAR(64)` | FK verification_requests.id NOT NULL | Company review case |
| `org_id` | `VARCHAR(64)` | FK organisations.id NOT NULL | Organisation |
| `actor_admin_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Admin reviewer |
| `prior_state` | `VARCHAR(32)` | NULL | Previous verification status |
| `result_state` | `VARCHAR(32)` | NOT NULL | Next verification status |
| `reason` | `TEXT` | NULL | Required on reject/return/revoke |
| `decided_at` | `TIMESTAMPTZ` | NOT NULL | Append-only; never auto-activate user |

#### T82 — `notification_templates`

**Purpose:** Admin-authored channel/locale notification templates with versions.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Template id |
| `template_key` | `VARCHAR(100)` | NOT NULL | Event type |
| `channel` | `VARCHAR(20)` | NOT NULL | InApp / Email / SMS / Push |
| `locale` | `VARCHAR(8)` | NOT NULL | en / ta / si |
| `version_no` | `INT` | NOT NULL DEFAULT 1 | Immutable published template version |
| `subject_template` | `TEXT` | NULL | Safe subject |
| `body_template` | `TEXT` | NOT NULL | Sanitised variable substitution |
| `is_published` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Admin approval state |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | UNIQUE(template_key,channel,locale,version_no) |

#### T83 — `notification_delivery_attempts`

**Purpose:** Channel delivery, retry and failure history, separate from in-app notification.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Delivery attempt id |
| `notification_id` | `VARCHAR(64)` | FK notifications.id NOT NULL | Canonical user event |
| `channel` | `VARCHAR(20)` | NOT NULL | InApp / Email / SMS / Push |
| `attempt_no` | `INT` | NOT NULL | Retry ordinal |
| `status` | `VARCHAR(24)` | NOT NULL | Queued / Sent / Delivered / Failed / Retrying |
| `provider_message_id` | `VARCHAR(120)` | NULL | External provider trace |
| `last_error_code` | `VARCHAR(100)` | NULL | Safe redacted failure |
| `attempted_at` | `TIMESTAMPTZ` | NOT NULL | Event timestamp |
| `next_retry_at` | `TIMESTAMPTZ` | NULL | Durable retry schedule |

#### T86 — `ai_job_runs`

**Purpose:** Tenant-scoped AI processing, errors, usage and audit; advisory outputs only.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | AI job id |
| `org_id` | `VARCHAR(64)` | FK organisations.id NULL | Required for private company vault jobs |
| `project_id` | `VARCHAR(64)` | FK projects.id NULL | Project source if authorised |
| `requested_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Actual permitted actor |
| `job_kind` | `VARCHAR(40)` | NOT NULL | ContractorMatch / ScopeWriter / BudgetCheck / QuoteCompare / BOQRisk / AgreementExplain / VaultIngest / BOQAssist / VoiceReport / Translate / VisualPrecheck / ScopeCreep / CostForecast / ScheduleForecast |
| `config_id` | `VARCHAR(64)` | FK -> ai_feature_configs.id NULL | Versioned feature policy snapshot; optional for legacy jobs. |
| `prompt_version` | `VARCHAR(64)` | NULL | Prompt revision used by this job, when applicable. |
| `completed_at` | `TIMESTAMPTZ` | NULL | Set after success/failure; protect against callbacks overwriting prior completion. |
| `model_id` | `VARCHAR(100)` | NOT NULL | Exact provider/model version |
| `status` | `VARCHAR(24)` | NOT NULL | Queued / Running / Succeeded / Failed |
| `source_entity_type` | `VARCHAR(48)` | NULL | Approved input type |
| `source_entity_id` | `VARCHAR(64)` | NULL | Approved input id |
| `output_file_id` | `VARCHAR(64)` | FK file_assets.id NULL | Private generated artifact reference |
| `usage_json` | `JSONB` | NOT NULL DEFAULT {} | Tokens, cost metering and latency |
| `error_code` | `VARCHAR(100)` | NULL | Sanitised failure |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Never equate AI suggestion with professional certification |

#### T87 — `file_assets`

**Purpose:** Canonical private object-storage key and access attributes for all file domains.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | File asset id |
| `project_id` | `VARCHAR(64)` | FK projects.id NULL | Project scope |
| `org_id` | `VARCHAR(64)` | FK organisations.id NULL | Private contractor scope |
| `uploaded_by_user_id` | `VARCHAR(64)` | FK users.id NOT NULL | Owner/uploader |
| `object_key` | `TEXT` | UNIQUE NOT NULL | Private storage key, not publicly accessible URL |
| `mime_type` | `VARCHAR(100)` | NOT NULL | Validated actual content type |
| `size_bytes` | `BIGINT` | NOT NULL CHECK >=0 | Size limit enforcement |
| `sha256` | `CHAR(64)` | NOT NULL | Integrity and dedup aid |
| `access_class` | `VARCHAR(32)` | NOT NULL | OwnerPrivate / ContractorPrivate / SupervisorInternal / OwnerPublished / AdminGovernance |
| `storage_state` | `VARCHAR(24)` | NOT NULL | Active / DeletionQueued / Deleted |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Short-lived presigned URLs only after authorization |

#### T88 — `file_deletion_jobs`

**Purpose:** Reliable object-store deletion/outbox workflow, including muster-photo purge.  
**Lineage:** New v3.1 supporting entity; added to close explicitly identified persistence gap.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Deletion job id |
| `file_asset_id` | `VARCHAR(64)` | FK file_assets.id NOT NULL | Object to delete |
| `reason` | `VARCHAR(40)` | NOT NULL | MusterVerified / RetentionExpiry / UserDeletion |
| `status` | `VARCHAR(24)` | NOT NULL | Queued / Processing / Succeeded / Failed |
| `attempt_count` | `INT` | NOT NULL DEFAULT 0 | Retry counter |
| `last_error_code` | `VARCHAR(100)` | NULL | Safe failure diagnostic |
| `queued_at` | `TIMESTAMPTZ` | NOT NULL | Durable outbox time |
| `completed_at` | `TIMESTAMPTZ` | NULL | Only after storage confirms deletion |

### 4.9 Dedicated AI integration persistence (new in v3.1)

These six architecture-derived tables are proposed to support all **14 identified AI use cases**. The first 11 have UI-designed interactions in the corrected handovers, but require real provider/API integration. The final three (scope-creep, cost-overrun forecasting and schedule-slippage forecasting) remain **conditional feature-flagged**, because dedicated production UI/API approval is still OPEN. All AI outputs are **advisory drafts**, not automatic project authorisations.

#### T89 — `ai_generated_outputs`

**Purpose:** Immutable structured AI suggestions linked to a job, source and review outcome; never published/approved automatically.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Opaque generated-output identifier. |
| `job_id` | `VARCHAR(64)` | FK -> ai_job_runs.id NOT NULL | AI execution producing this content. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | Tenant scope; mandatory for company-private outputs. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id NULL | Project-scoped output; require authorised project membership. |
| `requested_by_user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | Original requester, distinct from reviewer. |
| `feature_code` | `VARCHAR(64)` | NOT NULL | Registered one of 14 feature IDs; additions marked conditional. |
| `source_entity_type` | `VARCHAR(64)` | NULL | Allowed input domain category; server validated. |
| `source_entity_id` | `VARCHAR(64)` | NULL | Source identifier; generic reference checked by service. |
| `output_kind` | `VARCHAR(40)` | NOT NULL | ScopeDraft / BOQDraft / Comparison / Explanation / Translation / VisualAssessment / VariationDraft / RiskForecast. |
| `output_json` | `JSONB` | NOT NULL | Validated output with schema version; private data excluded from Owner projection. |
| `summary_text` | `TEXT` | NULL | Human-readable explanatory advisory output. |
| `model_id` | `VARCHAR(100)` | NOT NULL | Provider + immutable model/version label; secrets kept outside DB. |
| `prompt_version` | `VARCHAR(64)` | NOT NULL | Identifies audited prompt template revision. |
| `output_schema_version` | `VARCHAR(32)` | NOT NULL | Contract version for deserialising output_json. |
| `review_state` | `VARCHAR(32)` | NOT NULL DEFAULT 'PendingReview' | PendingReview / Adopted / Rejected / Superseded / Expired. State change creates feedback event. |
| `review_required` | `BOOLEAN` | NOT NULL DEFAULT TRUE | AI must not auto-submit contractual, financial or certification actions. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Immutable generation time in UTC. |
| `reviewed_at` | `TIMESTAMPTZ` | NULL | Last human review time, mirrored by ai_feedback_records. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Optimistic concurrency for review state transitions. |

#### T90 — `ai_detection_events`

**Purpose:** Scope-creep candidate events from authorised chat or site evidence; every finding requires PM review before a variation draft is adopted.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Unique detection alert. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NOT NULL | Contractor tenant boundary. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id NOT NULL | Project under observation. |
| `job_id` | `VARCHAR(64)` | FK -> ai_job_runs.id NOT NULL | Detection execution. |
| `output_id` | `VARCHAR(64)` | FK -> ai_generated_outputs.id NULL | Optional generated explanation/variation draft. |
| `source_chat_message_id` | `VARCHAR(64)` | FK -> project_chat_messages.id NULL | Optional authorised message evidence. |
| `source_daily_report_id` | `VARCHAR(64)` | FK -> daily_site_reports.id NULL | Optional published/authorised site record; never leak unpublished text. |
| `source_task_id` | `VARCHAR(64)` | FK -> project_tasks.id NULL | Optional underlying task evidence. |
| `detected_change_summary` | `TEXT` | NOT NULL | Proposed scope divergence, not an approved change. |
| `impact_hint_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Unverified cost/schedule implications with provenance. |
| `confidence` | `NUMERIC(5,4)` | NULL CHECK 0 <= confidence <= 1 | Model confidence is advisory, not commercial evidence. |
| `review_state` | `VARCHAR(32)` | NOT NULL DEFAULT 'NeedsPMReview' | NeedsPMReview / Dismissed / Reviewed / Drafted / Superseded. |
| `reviewed_by_user_id` | `VARCHAR(64)` | FK -> users.id NULL | Authorised Contractor PM reviewing alert. |
| `reviewed_at` | `TIMESTAMPTZ` | NULL | Human review timestamp. |
| `review_reason` | `TEXT` | NULL | Dismissal, false-positive or next-step rationale. |
| `linked_variation_id` | `VARCHAR(64)` | FK -> variation_requests.id NULL | Only after PM explicitly creates the draft variation. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Detection time. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Protect conflicting PM decisions. |

#### T91 — `ai_prediction_snapshots`

**Purpose:** Versioned advisory snapshots for cost overrun and schedule-slippage prediction; does not change approved project baselines.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Unique forecast snapshot. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NOT NULL | Contractor-private prediction; never Admin/Owner by default. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id NOT NULL | Predicted project. |
| `job_id` | `VARCHAR(64)` | FK -> ai_job_runs.id NOT NULL | Inference execution. |
| `output_id` | `VARCHAR(64)` | FK -> ai_generated_outputs.id NULL | Linked textual forecast explanation. |
| `prediction_type` | `VARCHAR(32)` | NOT NULL | CostOverrun / ScheduleSlippage. |
| `as_of_date` | `DATE` | NOT NULL | Forecast observation date, site-local. |
| `horizon_days` | `INT` | NOT NULL CHECK horizon_days > 0 | Forecast horizon; not always project end date. |
| `baseline_contract_minor_units` | `BIGINT` | NULL | Audited approved contract sum at snapshot time. |
| `forecast_total_cost_minor_units` | `BIGINT` | NULL | Predicted forecast, not an invoice or contract change. |
| `forecast_overrun_minor_units` | `BIGINT` | NULL | Signed forecast delta relative to documented baseline. |
| `baseline_completion_date` | `DATE` | NULL | Accepted schedule baseline at snapshot. |
| `forecast_completion_date` | `DATE` | NULL | AI-estimated finish date. |
| `forecast_delay_days` | `INT` | NULL | Signed difference between forecast and baseline. |
| `risk_probability` | `NUMERIC(5,4)` | NULL CHECK 0 <= risk_probability <= 1 | Optional calibrated risk probability; not certainty. |
| `input_snapshot_hash` | `CHAR(64)` | NOT NULL | Hash of authorised aggregated source snapshot for reproducibility. |
| `assumptions_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Documented forecast assumptions/model inputs. |
| `risk_drivers_json` | `JSONB` | NOT NULL DEFAULT '[]'::jsonb | Top reasons with source citations when available. |
| `review_state` | `VARCHAR(32)` | NOT NULL DEFAULT 'Advisory' | Advisory / PMReviewed / Dismissed. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Immutable snapshot timestamp. |

#### T92 — `ai_voice_transcripts`

**Purpose:** Trilingual voice-to-structured-daily-log and related transcriptions, retaining correction and consent boundaries.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Voice transcription record. |
| `job_id` | `VARCHAR(64)` | FK -> ai_job_runs.id NOT NULL | Transcription job. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NOT NULL | Tenant for Supervisor-generated field record. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id NOT NULL | Only assigned site may receive transcription. |
| `speaker_user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | Actual invited Supervisor or authorised audio author. |
| `audio_file_id` | `VARCHAR(64)` | FK -> file_assets.id NULL | Private audio asset reference; may be nulled after deletion. |
| `draft_daily_report_id` | `VARCHAR(64)` | FK -> daily_site_reports.id NULL | Created only after Supervisor confirms and submits. |
| `input_locale` | `VARCHAR(8)` | NULL | Declared language en / ta / si. |
| `detected_locale` | `VARCHAR(8)` | NULL | Detected speech language; confirmation needed if uncertain. |
| `raw_transcript` | `TEXT` | NOT NULL | Original transcribed words (PII sensitive). |
| `corrected_transcript` | `TEXT` | NULL | Supervisor-edited version to preserve attribution. |
| `structured_report_draft_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Extracted work summary, crew, materials, delays for human verification. |
| `review_state` | `VARCHAR(32)` | NOT NULL DEFAULT 'Draft' | Draft / SupervisorConfirmed / Rejected / Discarded. |
| `consent_recorded_at` | `TIMESTAMPTZ` | NULL | Capture notice/consent when required by policy. |
| `supervisor_confirmed_at` | `TIMESTAMPTZ` | NULL | No automatic publication to Owner. |
| `audio_retention_until` | `TIMESTAMPTZ` | NULL | Private object deletion due date; actual purge tracked separately. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Transcription creation time. |

#### T93 — `ai_feedback_records`

**Purpose:** Append-only human decisions and corrections for each AI suggestion; links adoption back to authorised domain changes.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Individual review decision/event ID. |
| `output_id` | `VARCHAR(64)` | FK -> ai_generated_outputs.id NOT NULL | Output being reviewed. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | Tenant scope inherited and checked against output. |
| `project_id` | `VARCHAR(64)` | FK -> projects.id NULL | Optional authorised project. |
| `reviewer_user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | Real person providing feedback. |
| `decision` | `VARCHAR(24)` | NOT NULL | AcceptedDraft / Edited / Rejected / FlaggedIncorrect / Dismissed. |
| `feedback_category` | `VARCHAR(40)` | NULL | Accuracy / Translation / Cost / Scope / Safety / Other. |
| `feedback_text` | `TEXT` | NULL | Reason; avoid unapproved sensitive data exports. |
| `revised_payload_json` | `JSONB` | NULL | Human-corrected draft, no mutation of original model result. |
| `adopted_domain_type` | `VARCHAR(48)` | NULL | Variation / DailyReport / BOQ / ChatMessage, if authorised. |
| `adopted_domain_id` | `VARCHAR(64)` | NULL | Created domain record ID; resolved under access policy. |
| `reviewed_at` | `TIMESTAMPTZ` | NOT NULL | Immutable event time. |

#### T94 — `ai_feature_configs`

**Purpose:** Per-organisation and platform-default AI feature flags, model identifiers, quota limits and human-review policies; NO provider secrets.  
**Lineage:** New v3.1 AI integration architecture proposal retained in v3.2; not an assertion of already implemented UI/API.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Config record identifier. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | NULL denotes platform default; org override only when permitted. |
| `feature_code` | `VARCHAR(64)` | NOT NULL | One of the 14 registered features. |
| `enabled` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Additional 3 features remain FALSE until approved UI/API; core 11 enabled only after deployment checks. |
| `provider_model_id` | `VARCHAR(100)` | NULL | Approved provider+model identifier (non-secret). |
| `prompt_template_version` | `VARCHAR(64)` | NULL | Approved prompt template revision. |
| `embedding_model_id` | `VARCHAR(100)` | NULL | Optional RAG model must match vector dimensions. |
| `requests_per_hour` | `INT` | NOT NULL DEFAULT 60 | Per-feature rate limit; CHECK > 0. |
| `token_budget_monthly` | `BIGINT` | NULL CHECK token_budget_monthly >= 0 | Optional tenant quota; no guaranteed billing system. |
| `review_required` | `BOOLEAN` | NOT NULL DEFAULT TRUE | No AI auto approval of finance, agreements, changes or technical quality. |
| `retention_days` | `INT` | NULL CHECK retention_days >= 0 | Explicit privacy retention setting if approved. |
| `access_policy_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Server-side checked actor/scope policy; never treat client flags as permission. |
| `config_version` | `INT` | NOT NULL DEFAULT 1 | Optimistic config update version. |
| `updated_by_user_id` | `VARCHAR(64)` | FK -> users.id NULL | Attributable authorised configuration actor. |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last configuration change time. |

### 4.9 v3.2 identity and optional ML lifecycle additions

#### T95 — `user_external_identities`

**Purpose:** Required real Google OpenID Connect sign-in/sign-up identity mapping for Owner and Contractor accounts. Provider authentication does not grant account privileges or organisation verification. **Lineage:** Mandatory scope in Master BRD v2.2 and Owner/Contractor URS v2.2; v3.2 new normalized supporting table.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Immutable external identity link ID. |
| `user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | BuildZync account; enforce account-state and actor-type policy separately. |
| `provider_code` | `VARCHAR(32)` | NOT NULL CHECK provider_code = 'google' initially | Extensible identity provider, one approved provider at first release. |
| `issuer` | `VARCHAR(255)` | NOT NULL | Verified OIDC issuer, not a client-submitted string. |
| `subject` | `VARCHAR(255)` | NOT NULL | Stable Google `sub` from server-validated ID token, NOT email. |
| `email_at_link` | `VARCHAR(180)` | NULL | Provider email snapshot only; **must never** auto-merge accounts. |
| `email_verified_at_link` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Provider claim snapshot, not proof of BuildZync existing-account ownership. |
| `link_method` | `VARCHAR(32)` | NOT NULL | NewRegistration / ExistingSessionLink / VerifiedRecovery / ApprovedStaffInvite. |
| `linked_by_user_id` | `VARCHAR(64)` | FK -> users.id NULL | Auditable actor for linking; may be user itself on approved sign-up. |
| `linked_at` | `TIMESTAMPTZ` | NOT NULL | Exact link time. |
| `last_authenticated_at` | `TIMESTAMPTZ` | NULL | Last successful provider sign-in using this mapping. |
| `link_status` | `VARCHAR(20)` | NOT NULL DEFAULT 'Active' | Active / Revoked; revoke blocks new provider login using this mapping. |
| `revoked_at` | `TIMESTAMPTZ` | NULL | Historical revocation; no silent deletion of security audit. |
| `revoked_by_user_id` | `VARCHAR(64)` | FK -> users.id NULL | Authorised revoker or security administrator. |
| `row_version` | `BIGINT` | NOT NULL DEFAULT 1 | Optimistic concurrency for link/revoke transitions. |

**Physical constraints:** UNIQUE(`issuer`, `subject`) across all statuses to prevent provider-identity takeover; at most one **Active** link per (`user_id`, `provider_code`) via partial unique index. Server validates audience, issuer, signature, expiry, nonce, auth-code/PKCE as applicable. `state`/nonce replay protection uses verified transient auth state and one-time challenge tokens; do not store raw Google tokens. Distinguish account self-registration from staff invitation activation and Contractor firm verification. Always generate BuildZync-issued application session tokens after OIDC validation.

#### T96 — `ai_dataset_snapshots`

**Purpose:** Optional, immutable training-data lineage for **C# ML.NET** tabular forecasting/ranking if quality historical data becomes available; not mandatory to run 14 AI features. No direct access for mobile/web.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Dataset snapshot identity. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | NULL only for explicitly approved platform-level dataset; no automatic pooling of tenants. |
| `dataset_kind` | `VARCHAR(40)` | NOT NULL | CostOverrun / ScheduleSlip / ContractorRanking / ApprovedRiskClassifier. |
| `source_manifest_json` | `JSONB` | NOT NULL | Authorised, versioned references and extraction time, no raw private attachment dump. |
| `feature_schema_version` | `VARCHAR(64)` | NOT NULL | Version of feature-extraction schema. |
| `record_count` | `INT` | NOT NULL CHECK >= 0 | Counts of included labelled examples; not a performance guarantee. |
| `label_definition` | `TEXT` | NOT NULL | Target variable and leakage prevention specification. |
| `consent_policy_ref` | `VARCHAR(128)` | NOT NULL | Approved training data governance/consent policy identifier. |
| `manifest_sha256` | `CHAR(64)` | NOT NULL | Immutable manifest content digest. |
| `status` | `VARCHAR(24)` | NOT NULL | Approved / Revoked / Archived; training requires Approved. |
| `created_by_user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | Attributable approved training operator; not ordinary PM UI operation. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation time. |
| `retention_until` | `TIMESTAMPTZ` | NULL | Legal retention/purge policy. |

#### T97 — `ai_training_runs`

**Purpose:** Optional C# ML.NET training, evaluation and reproducibility record. Does not imply production predictions are trained or automatically deployed.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Run ID. |
| `dataset_snapshot_id` | `VARCHAR(64)` | FK -> ai_dataset_snapshots.id NOT NULL | Immutable approved dataset reference. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | Tenant scope must agree with dataset; shared training requires explicit sign-off. |
| `feature_code` | `VARCHAR(64)` | NOT NULL | Feature supported by this model; e.g., CostOverrun or ScheduleSlippage. |
| `training_framework` | `VARCHAR(40)` | NOT NULL DEFAULT 'ML.NET' | Optional framework + environment metadata, not a requirement to use Python. |
| `algorithm_name` | `VARCHAR(120)` | NOT NULL | Reproducible estimator or training algorithm. |
| `hyperparameters_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Versioned non-secret training configuration. |
| `started_by_user_id` | `VARCHAR(64)` | FK -> users.id NOT NULL | Approved backend operator/service principal mapped via policy. |
| `status` | `VARCHAR(24)` | NOT NULL | Queued / Running / Evaluating / Failed / Completed / Cancelled. |
| `started_at` | `TIMESTAMPTZ` | NULL | Run start time. |
| `completed_at` | `TIMESTAMPTZ` | NULL | Run completion time. |
| `metrics_json` | `JSONB` | NOT NULL DEFAULT '{}'::jsonb | Validation metrics, calibration, bias/segmentation and holdout performance. |
| `evaluation_protocol_version` | `VARCHAR(64)` | NOT NULL | Reproducible evaluation data split/temporal validation policy. |
| `artifact_file_id` | `VARCHAR(64)` | FK -> file_assets.id NULL | Private trained model artifact, never public URL. |
| `error_code` | `VARCHAR(80)` | NULL | Sanitized failure code. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Audit creation time. |

#### T98 — `ai_model_versions`

**Purpose:** Optional model registry/release governance; used only if BuildZync trains or owns a fine-tuned predictive model. External LLM provider model IDs remain tracked in `ai_job_runs`/`ai_feature_configs` without requiring entries here.

| Column | PostgreSQL type | Key / rule | Behavior and notes |
|---|---|---|---|
| `id` | `VARCHAR(64)` | PK | Registered model version ID. |
| `training_run_id` | `VARCHAR(64)` | FK -> ai_training_runs.id NOT NULL | Completed and evaluated source run; never register from failed run. |
| `org_id` | `VARCHAR(64)` | FK -> organisations.id NULL | Scope matches dataset/run; cross-tenant access forbidden. |
| `model_key` | `VARCHAR(100)` | NOT NULL | Stable model family key within scope. |
| `model_version` | `VARCHAR(64)` | NOT NULL | Immutable semantic/calibration version. |
| `artifact_file_id` | `VARCHAR(64)` | FK -> file_assets.id NOT NULL | Private immutable model artifact. |
| `artifact_sha256` | `CHAR(64)` | NOT NULL | Integrity hash of stored artifact. |
| `feature_schema_version` | `VARCHAR(64)` | NOT NULL | Compatible inference feature contract. |
| `evaluation_summary_json` | `JSONB` | NOT NULL | Selected test metrics, calibration and evaluated limitations. |
| `status` | `VARCHAR(24)` | NOT NULL DEFAULT 'Candidate' | Candidate / Approved / Deployed / Retired / Revoked. |
| `approved_by_user_id` | `VARCHAR(64)` | FK -> users.id NULL | Explicit authorized human approval. |
| `approved_at` | `TIMESTAMPTZ` | NULL | Review timestamp. |
| `deployed_at` | `TIMESTAMPTZ` | NULL | Actual deployment record, never inferred from model training. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Registration timestamp. |

**Registry constraints:** UNIQUE(`org_id`, `model_key`, `model_version`) for non-null tenants; partial unique index `(model_key, model_version)` where org_id IS NULL to cover platform-level models. At most one active `Deployed` model per (`org_id`, `model_key`) under approved rollout policy. Predictions in `ai_prediction_snapshots` need version/provenance linkage to chosen model, not a silent overwrite of financial data.

## 5. Relationship and referential integrity catalogue

The table below is automatically derived from explicit `FK -> table.id` or `FK table.id` entries in the complete data dictionary (not from loosely drawn relationships). Every relationship is candidate physical FK. For each project/org-aware child, **additional ownership / composite integrity constraints** must guard against cross-project or cross-organisation references; a bare globally valid ID is not enough.

| Child table | FK column | Referenced table |
|---|---|---|
| `account_restriction_records` | `admin_user_id` | `users` |
| `account_restriction_records` | `user_id` | `users` |
| `agreement_signatures` | `agreement_id` | `agreements` |
| `agreement_signatures` | `signer_user_id` | `users` |
| `agreements` | `org_id` | `organisations` |
| `agreements` | `owner_user_id` | `users` |
| `agreements` | `project_id` | `projects` |
| `agreements` | `quotation_id` | `quotations` |
| `ai_dataset_snapshots` | `created_by_user_id` | `users` |
| `ai_dataset_snapshots` | `org_id` | `organisations` |
| `ai_detection_events` | `job_id` | `ai_job_runs` |
| `ai_detection_events` | `linked_variation_id` | `variation_requests` |
| `ai_detection_events` | `org_id` | `organisations` |
| `ai_detection_events` | `output_id` | `ai_generated_outputs` |
| `ai_detection_events` | `project_id` | `projects` |
| `ai_detection_events` | `reviewed_by_user_id` | `users` |
| `ai_detection_events` | `source_chat_message_id` | `project_chat_messages` |
| `ai_detection_events` | `source_daily_report_id` | `daily_site_reports` |
| `ai_detection_events` | `source_task_id` | `project_tasks` |
| `ai_feature_configs` | `org_id` | `organisations` |
| `ai_feature_configs` | `updated_by_user_id` | `users` |
| `ai_feedback_records` | `org_id` | `organisations` |
| `ai_feedback_records` | `output_id` | `ai_generated_outputs` |
| `ai_feedback_records` | `project_id` | `projects` |
| `ai_feedback_records` | `reviewer_user_id` | `users` |
| `ai_generated_outputs` | `job_id` | `ai_job_runs` |
| `ai_generated_outputs` | `org_id` | `organisations` |
| `ai_generated_outputs` | `project_id` | `projects` |
| `ai_generated_outputs` | `requested_by_user_id` | `users` |
| `ai_job_runs` | `config_id` | `ai_feature_configs` |
| `ai_job_runs` | `org_id` | `organisations` |
| `ai_job_runs` | `output_file_id` | `file_assets` |
| `ai_job_runs` | `project_id` | `projects` |
| `ai_job_runs` | `requested_by_user_id` | `users` |
| `ai_model_versions` | `approved_by_user_id` | `users` |
| `ai_model_versions` | `artifact_file_id` | `file_assets` |
| `ai_model_versions` | `org_id` | `organisations` |
| `ai_model_versions` | `training_run_id` | `ai_training_runs` |
| `ai_prediction_snapshots` | `job_id` | `ai_job_runs` |
| `ai_prediction_snapshots` | `org_id` | `organisations` |
| `ai_prediction_snapshots` | `output_id` | `ai_generated_outputs` |
| `ai_prediction_snapshots` | `project_id` | `projects` |
| `ai_training_runs` | `artifact_file_id` | `file_assets` |
| `ai_training_runs` | `dataset_snapshot_id` | `ai_dataset_snapshots` |
| `ai_training_runs` | `org_id` | `organisations` |
| `ai_training_runs` | `started_by_user_id` | `users` |
| `ai_voice_transcripts` | `audio_file_id` | `file_assets` |
| `ai_voice_transcripts` | `draft_daily_report_id` | `daily_site_reports` |
| `ai_voice_transcripts` | `job_id` | `ai_job_runs` |
| `ai_voice_transcripts` | `org_id` | `organisations` |
| `ai_voice_transcripts` | `project_id` | `projects` |
| `ai_voice_transcripts` | `speaker_user_id` | `users` |
| `attendance_muster_verifications` | `muster_file_asset_id` | `file_assets` |
| `attendance_muster_verifications` | `project_id` | `projects` |
| `attendance_muster_verifications` | `supervisor_user_id` | `users` |
| `attendance_muster_verifications` | `verified_by_pm_user_id` | `users` |
| `attendance_records` | `project_id` | `projects` |
| `attendance_records` | `supervisor_user_id` | `users` |
| `attendance_records` | `workforce_member_id` | `workforce_members` |
| `audit_log_events` | `actor_org_id` | `organisations` |
| `audit_log_events` | `actor_user_id` | `users` |
| `audit_log_events` | `project_id` | `projects` |
| `auth_challenges` | `user_id` | `users` |
| `auth_sessions` | `user_id` | `users` |
| `claim_line_items` | `claim_id` | `milestone_claims` |
| `company_ai_doc_chunks` | `doc_id` | `company_ai_knowledge_docs` |
| `company_ai_doc_chunks` | `org_id` | `organisations` |
| `company_ai_doc_chunks` | `vault_id` | `company_ai_vaults` |
| `company_ai_knowledge_docs` | `file_asset_id` | `file_assets` |
| `company_ai_knowledge_docs` | `org_id` | `organisations` |
| `company_ai_knowledge_docs` | `uploaded_by_user_id` | `users` |
| `company_ai_knowledge_docs` | `vault_id` | `company_ai_vaults` |
| `company_ai_vaults` | `org_id` | `organisations` |
| `contract_adjustment_entries` | `agreement_id` | `agreements` |
| `contract_adjustment_entries` | `approved_by_owner_user_id` | `users` |
| `contract_adjustment_entries` | `posted_by_user_id` | `users` |
| `contract_adjustment_entries` | `project_id` | `projects` |
| `contract_adjustment_entries` | `reverses_entry_id` | `contract_adjustment_entries` |
| `contractor_cost_plan_lines` | `org_id` | `organisations` |
| `contractor_cost_plan_lines` | `project_id` | `projects` |
| `contractor_expenses` | `logged_by_user_id` | `users` |
| `contractor_expenses` | `org_id` | `organisations` |
| `contractor_expenses` | `project_id` | `projects` |
| `contractor_reviews` | `org_id` | `organisations` |
| `contractor_reviews` | `owner_user_id` | `users` |
| `contractor_reviews` | `project_id` | `projects` |
| `daily_report_review_events` | `actor_user_id` | `users` |
| `daily_report_review_events` | `report_id` | `daily_site_reports` |
| `daily_site_reports` | `project_id` | `projects` |
| `daily_site_reports` | `published_by_pm_user_id` | `users` |
| `daily_site_reports` | `reviewed_by_pm_user_id` | `users` |
| `daily_site_reports` | `site_supervisor_user_id` | `users` |
| `decision_options` | `decision_item_id` | `owner_decision_items` |
| `digital_handovers` | `acknowledged_by_owner_user_id` | `users` |
| `digital_handovers` | `completion_file_asset_id` | `file_assets` |
| `digital_handovers` | `handed_over_by_pm_user_id` | `users` |
| `digital_handovers` | `project_id` | `projects` |
| `digital_handovers` | `warranty_file_asset_id` | `file_assets` |
| `document_comments` | `document_revision_id` | `document_revisions` |
| `document_comments` | `project_id` | `projects` |
| `document_comments` | `sender_user_id` | `users` |
| `document_revisions` | `document_id` | `project_documents` |
| `document_revisions` | `file_asset_id` | `file_assets` |
| `document_revisions` | `project_id` | `projects` |
| `document_revisions` | `published_by_pm_user_id` | `users` |
| `document_revisions` | `uploaded_by_user_id` | `users` |
| `external_payment_events` | `actor_user_id` | `users` |
| `external_payment_events` | `claim_id` | `milestone_claims` |
| `external_payment_events` | `payment_record_id` | `external_payment_records` |
| `external_payment_events` | `project_id` | `projects` |
| `external_payment_records` | `claim_id` | `milestone_claims` |
| `external_payment_records` | `project_id` | `projects` |
| `external_payment_records` | `slip_file_asset_id` | `file_assets` |
| `external_payment_records` | `verified_by_pm_user_id` | `users` |
| `external_purchase_orders` | `issued_by_user_id` | `users` |
| `external_purchase_orders` | `material_request_id` | `material_requests` |
| `external_purchase_orders` | `org_id` | `organisations` |
| `external_purchase_orders` | `project_id` | `projects` |
| `external_purchase_orders` | `vendor_id` | `external_vendors` |
| `external_vendors` | `org_id` | `organisations` |
| `file_assets` | `org_id` | `organisations` |
| `file_assets` | `project_id` | `projects` |
| `file_assets` | `uploaded_by_user_id` | `users` |
| `file_deletion_jobs` | `file_asset_id` | `file_assets` |
| `handover_events` | `actor_user_id` | `users` |
| `handover_events` | `evidence_file_id` | `file_assets` |
| `handover_events` | `handover_id` | `digital_handovers` |
| `handover_events` | `project_id` | `projects` |
| `machinery_rentals` | `org_id` | `organisations` |
| `machinery_rentals` | `project_id` | `projects` |
| `machinery_rentals` | `supplier_id` | `external_vendors` |
| `material_receipt_lines` | `purchase_order_line_id` | `purchase_order_lines` |
| `material_receipt_lines` | `receipt_id` | `material_receipts` |
| `material_receipts` | `gate_keeper_user_id` | `users` |
| `material_receipts` | `po_id` | `external_purchase_orders` |
| `material_receipts` | `project_id` | `projects` |
| `material_receipts` | `reviewed_by_pm_user_id` | `users` |
| `material_requests` | `linked_decision_id` | `owner_decision_items` |
| `material_requests` | `project_id` | `projects` |
| `material_requests` | `requested_by_user_id` | `users` |
| `material_requests` | `reviewed_by_pm_user_id` | `users` |
| `material_requests` | `task_id` | `project_tasks` |
| `milestone_claims` | `approved_by_owner_user_id` | `users` |
| `milestone_claims` | `milestone_id` | `milestones` |
| `milestone_claims` | `project_id` | `projects` |
| `milestone_snapshots` | `milestone_id` | `milestones` |
| `milestone_snapshots` | `recorded_by_user_id` | `users` |
| `milestones` | `project_id` | `projects` |
| `milestones` | `work_package_id` | `work_packages` |
| `notification_delivery_attempts` | `notification_id` | `notifications` |
| `notifications` | `project_id` | `projects` |
| `notifications` | `recipient_user_id` | `users` |
| `organisation_memberships` | `org_id` | `organisations` |
| `organisation_memberships` | `user_id` | `users` |
| `organisation_portfolio_items` | `org_id` | `organisations` |
| `organisations` | `owner_pm_user_id` | `users` |
| `owner_decision_items` | `project_id` | `projects` |
| `owner_decision_items` | `selected_option_id` | `decision_options` |
| `owner_saved_contractors` | `org_id` | `organisations` |
| `owner_saved_contractors` | `owner_user_id` | `users` |
| `payment_allocations` | `allocated_by_user_id` | `users` |
| `payment_allocations` | `claim_id` | `milestone_claims` |
| `payment_allocations` | `payment_event_id` | `external_payment_events` |
| `platform_announcements` | `created_by_admin_id` | `users` |
| `policy_help_docs` | `last_updated_by_admin_id` | `users` |
| `private_owner_invites` | `claimed_by_user_id` | `users` |
| `private_owner_invites` | `org_id` | `organisations` |
| `private_owner_invites` | `project_id` | `projects` |
| `project_attachments` | `file_asset_id` | `file_assets` |
| `project_attachments` | `project_id` | `projects` |
| `project_attachments` | `uploader_user_id` | `users` |
| `project_chat_messages` | `attachment_file_id` | `file_assets` |
| `project_chat_messages` | `project_id` | `projects` |
| `project_chat_messages` | `sender_user_id` | `users` |
| `project_chat_messages` | `thread_id` | `project_chat_threads` |
| `project_chat_threads` | `created_by_user_id` | `users` |
| `project_chat_threads` | `project_id` | `projects` |
| `project_documents` | `project_id` | `projects` |
| `project_documents` | `uploaded_by_user_id` | `users` |
| `project_instructions` | `assigned_to_user_id` | `users` |
| `project_instructions` | `issued_by_pm_user_id` | `users` |
| `project_instructions` | `project_id` | `projects` |
| `project_instructions` | `task_id` | `project_tasks` |
| `project_memberships` | `org_id` | `organisations` |
| `project_memberships` | `project_id` | `projects` |
| `project_memberships` | `user_id` | `users` |
| `project_status_history` | `changed_by_user_id` | `users` |
| `project_status_history` | `project_id` | `projects` |
| `project_tasks` | `assigned_to_user_id` | `users` |
| `project_tasks` | `milestone_id` | `milestones` |
| `project_tasks` | `project_id` | `projects` |
| `project_tasks` | `published_by_pm_user_id` | `users` |
| `project_tasks` | `rectification_subtask_id` | `project_tasks` |
| `project_tasks` | `work_package_id` | `work_packages` |
| `projects` | `awarded_contractor_org_id` | `organisations` |
| `projects` | `owner_user_id` | `users` |
| `purchase_order_lines` | `material_request_id` | `material_requests` |
| `purchase_order_lines` | `purchase_order_id` | `external_purchase_orders` |
| `quality_inspections` | `inspector_user_id` | `users` |
| `quality_inspections` | `milestone_id` | `milestones` |
| `quality_inspections` | `project_id` | `projects` |
| `quality_inspections` | `task_id` | `project_tasks` |
| `quotation_clarifications` | `quotation_id` | `quotations` |
| `quotation_clarifications` | `recipient_user_id` | `users` |
| `quotation_clarifications` | `sender_user_id` | `users` |
| `quotation_line_items` | `quotation_id` | `quotations` |
| `quotations` | `org_id` | `organisations` |
| `quotations` | `project_id` | `projects` |
| `quotations` | `submitted_by_user_id` | `users` |
| `quotations` | `supersedes_quotation_id` | `quotations` |
| `quotations` | `tender_invitation_id` | `tender_invitations` |
| `safety_incidents` | `project_id` | `projects` |
| `safety_incidents` | `reported_by_supervisor_user_id` | `users` |
| `safety_incidents` | `reviewed_by_pm_user_id` | `users` |
| `staff_assignments` | `assigned_by_user_id` | `users` |
| `staff_assignments` | `org_id` | `organisations` |
| `staff_assignments` | `project_id` | `projects` |
| `staff_assignments` | `user_id` | `users` |
| `staff_invitations` | `accepted_user_id` | `users` |
| `staff_invitations` | `invited_by_user_id` | `users` |
| `staff_invitations` | `org_id` | `organisations` |
| `task_chat_messages` | `sender_user_id` | `users` |
| `task_chat_messages` | `task_id` | `project_tasks` |
| `task_defect_events` | `actor_user_id` | `users` |
| `task_defect_events` | `evidence_file_id` | `file_assets` |
| `task_defect_events` | `project_id` | `projects` |
| `task_defect_events` | `rectification_task_id` | `project_tasks` |
| `task_defect_events` | `task_id` | `project_tasks` |
| `task_dependencies` | `depends_on_task_id` | `project_tasks` |
| `task_dependencies` | `project_id` | `projects` |
| `task_dependencies` | `task_id` | `project_tasks` |
| `task_evidence` | `file_asset_id` | `file_assets` |
| `task_evidence` | `project_id` | `projects` |
| `task_evidence` | `published_by_pm_user_id` | `users` |
| `task_evidence` | `submitted_by_user_id` | `users` |
| `task_evidence` | `task_id` | `project_tasks` |
| `task_state_events` | `actor_user_id` | `users` |
| `task_state_events` | `project_id` | `projects` |
| `task_state_events` | `task_id` | `project_tasks` |
| `technical_rfis` | `assigned_to_user_id` | `users` |
| `technical_rfis` | `project_id` | `projects` |
| `technical_rfis` | `raised_by_user_id` | `users` |
| `technical_rfis` | `responded_by_user_id` | `users` |
| `technical_rfis` | `task_id` | `project_tasks` |
| `tender_addendum_notes` | `author_user_id` | `users` |
| `tender_addendum_notes` | `project_id` | `projects` |
| `tender_addendum_notes` | `tender_invitation_id` | `tender_invitations` |
| `tender_addendum_notes` | `tender_round_id` | `tender_rounds` |
| `tender_invitation_documents` | `created_by_user_id` | `users` |
| `tender_invitation_documents` | `project_attachment_id` | `project_attachments` |
| `tender_invitation_documents` | `tender_invitation_id` | `tender_invitations` |
| `tender_invitations` | `invited_by_user_id` | `users` |
| `tender_invitations` | `org_id` | `organisations` |
| `tender_invitations` | `project_id` | `projects` |
| `tender_invitations` | `submitted_quotation_id` | `quotations` |
| `tender_invitations` | `tender_round_id` | `tender_rounds` |
| `tender_rounds` | `owner_user_id` | `users` |
| `tender_rounds` | `project_id` | `projects` |
| `unforeseen_work_events` | `linked_variation_id` | `variation_requests` |
| `unforeseen_work_events` | `project_id` | `projects` |
| `unforeseen_work_events` | `reported_by_user_id` | `users` |
| `unforeseen_work_events` | `task_id` | `project_tasks` |
| `user_external_identities` | `linked_by_user_id` | `users` |
| `user_external_identities` | `revoked_by_user_id` | `users` |
| `user_external_identities` | `user_id` | `users` |
| `users` | `organisation_id` | `organisations` |
| `variation_line_items` | `variation_id` | `variation_requests` |
| `variation_requests` | `initiator_user_id` | `users` |
| `variation_requests` | `project_id` | `projects` |
| `vendor_invoice_records` | `file_asset_id` | `file_assets` |
| `vendor_invoice_records` | `org_id` | `organisations` |
| `vendor_invoice_records` | `project_id` | `projects` |
| `vendor_invoice_records` | `purchase_order_id` | `external_purchase_orders` |
| `vendor_invoice_records` | `vendor_id` | `external_vendors` |
| `vendor_quote_records` | `file_asset_id` | `file_assets` |
| `vendor_quote_records` | `material_request_id` | `material_requests` |
| `vendor_quote_records` | `org_id` | `organisations` |
| `vendor_quote_records` | `project_id` | `projects` |
| `vendor_quote_records` | `recorded_by_pm_user_id` | `users` |
| `vendor_quote_records` | `vendor_id` | `external_vendors` |
| `verification_decision_history` | `actor_admin_user_id` | `users` |
| `verification_decision_history` | `org_id` | `organisations` |
| `verification_decision_history` | `verification_request_id` | `verification_requests` |
| `verification_requests` | `assigned_admin_user_id` | `users` |
| `verification_requests` | `org_id` | `organisations` |
| `verification_requests` | `submitted_by_user_id` | `users` |
| `work_packages` | `project_id` | `projects` |
| `workforce_daily_allocations` | `allocated_by_supervisor_id` | `users` |
| `workforce_daily_allocations` | `project_id` | `projects` |
| `workforce_daily_allocations` | `task_id` | `project_tasks` |
| `workforce_daily_allocations` | `workforce_member_id` | `workforce_members` |
| `workforce_members` | `org_id` | `organisations` |

### 5.1 v3.2 OAuth and ML tenant integrity additions

- Google `sub` and issuer are server-verified opaque identities; use a **globally unique** `(issuer, subject)` mapping, not email-based matching. Linking two BuildZync accounts to the same Google identity must fail transactionally even under concurrent requests. Unlinking must not strand an account without a permitted recovery method.
- Google identity verification only establishes who signed in. Contractor legal/business verification, active staff invitation, assigned project membership, and Admin MFA remain separate policy/permission gates.
- Store short-lived OAuth state/nonce/PKCE verifier safely outside the permanent identity link or in protected one-time challenge storage. Enforce expiry and replay rejection.
- ML dataset, run and artifact FKs enforce consistent `org_id` scope in the command handler (and composite constraints where practicable); NULL platform-level access requires a distinct approved policy. Training jobs must not cross tenants or use deleted consent-revoked source records.
- C# AI/RAG services access `company_ai_doc_chunks` through tenant-filtered retrieval **before similarity ranking**. No direct access to model training artifacts from Owner/Admin clients.

## 6. Mandatory status transition and authorisation contracts

| Data / workflow | States / gates | Who may move it |
|---|---|---|
| Account vs company | `users.account_state` independent of `organisations.verification_state` | Platform Admin only for authorised governance states; company verification decision has its own history |
| Private project claim | Contractor-private locked → invite → authenticated Owner claims → mutual agreement → Active | PM invites; intended Owner accepts; both sides confirm; feature gated pending Owner UX sign-off |
| Tender | Round Open → invited firm Invited/Viewed/Accepted/Declined → QuoteSubmitted → Owner-selected → AgreementPending | Owner creates/awards/cancels; invited Contractor responds and authors quotation |
| Quotation | Draft → Submitted immutable → optional new version → Selected/Rejected/Superseded | Contractor authors new version; Owner cannot rewrite submitted quote |
| Task evidence | Supervisor submitted → PM reviewed/returned → PM published → Owner viewed → Owner accepted/flagged | Supervisor records; PM reviews/publishes; Owner only decides on published tasks |
| Daily report | Draft → Submitted → UnderReview → Returned / Reviewed → Published → OwnerViewed (separate event) | Supervisor submits/corrects; PM reviews, returns and publishes |
| Documents | Uploaded/Versioned → InternalReviewed → PM Published → Owner viewed/acknowledged | PM controls publication; Owner sees only published exact revision |
| Material | Requested → PM procurement decision → external PO → Supervisor physical GRN → PM exception reconciliation | Supervisor records received facts only; PM selects supplier/PO/finance |
| Claims and payment | Claim drafted/submitted/approved → Owner records sent → PM records received/verified → Allocated → Reconciled | No BuildZync bank transfer; exact sent and received amounts remain independently attributable |
| Variation / upgrade | Draft → Estimated → Owner approved (and PM confirmation if required) → Unique posted contract delta | No speculative automatic addition from finish selection; approvals and posted ledger must be consistent |
| Handover | Draft → PM published → Owner returned / acknowledged → Completed | Owner acknowledgement does not equal statutory certification |
| AI advisory outputs | Job Queued → Generated Output → Human Review → Explicit Adopted Domain Draft / Rejected | No direct AI write to agreement, claims, contract, acceptance, professional certification |
| AI scope-creep extensions (conditional) | Candidate → PM reviewed / dismissed → Drafted variation (optional) → normal Owner variation approval | Defaults disabled; does not create or approve a variation automatically |
| AI forecast extensions (conditional) | Model snapshot → PM review / dismiss → advisory risk insight | Does not change budget or schedule without separate approved workflow |

### 6.1 Publication and field-level visibility matrix

| Field category | Owner | Contractor PM | Assigned SiteSupervisor | Restricted SiteEngineer | Platform Admin |
|---|---|---|---|---|---|
| Owner-owned project summary | Own project only | Awarded/confirmed or invited limited scope | Assigned project limited | Assigned read-only | Metadata-only, redacted |
| Submitted/unpublished task and daily reports | **No** | Yes | Own assigned/site records | Only allowed read permissions | No |
| PM-published progress/photos/docs | Yes for own project | Yes | Permission-scoped read | Permission-scoped read | No by default |
| Worker personal roster/attendance | No | Yes | Assigned project operations, no wages | Read-only unless separately approved | No |
| Physical GRN creation/correction | No | PM review only | **Yes: assigned actor** | **No** | No |
| Supplier quotes/PO prices/PM margin | No | Yes | Redacted PO quantities only | Redacted read-only if approved | No |
| Claims and Owner-side finance evidence | Own project and entitlement | Project PM | No private finance | No private finance | No by default |
| Private company AI knowledge | No | Own `org_id` only | No | No unless explicitly separately approved | Quota/aggregate only |
| Company verification/governance | Own status where applicable | Own company state | Own access state only | Own access state only | Authorised verification/account controls |
| Scope-creep, private cost & delay predictions | No by default | Own project/`org_id` and feature flag | No | No by default | Aggregated AI usage metrics only |

### 6.1 Authentication and AI training state distinctions

| Workflow | Immutable event/transition | Forbidden implication |
|---|---|---|
| Google social authentication | Google ID token verified → `(issuer,sub)` linked → BuildZync session created | Google login is not Contractor company verification or Staff invite acceptance |
| Google account linking | Authenticated existing account + explicit verified link challenge → identity mapped | Matching email alone must not merge accounts |
| Admin TOTP | Existing Admin credentials + required MFA proof → authorised Admin session | Google Authenticator app is not Google social sign-in |
| Optional ML training | Approved dataset → training run → evaluation → model-version approval → deployment | Model training completion is **not** automatic production deployment or financial approval |
| AI advice | AI job → source-scoped output → user validation → domain command | Advice never directly authorises variation, payment, inspection or agreement |

## 7. Physical PostgreSQL and EF Core implementation notes

**Identity and tenancy.** ASP.NET Core authorization policies must combine identity category, active account, organisation membership and project membership. PostgreSQL RLS is a defense-in-depth mechanism using `current_setting('app.current_user_id', true)` and `current_setting('app.current_org_id', true)` set **transaction-locally from verified server claims**; connection pooling must never reuse a previous user's tenant context. Use separate DB roles for application and migrations. Deny direct schema/table access to UI clients.

**PostgreSQL types.** Use `BIGINT` for **integer monetary minor units (LKR cents)** in renamed `*_minor_units` total/amount fields (1 LKR = 100 minor units), and `NUMERIC(18,4)` for unit prices/rates expressed as decimal LKR where multiplied by `NUMERIC(14,3)` physical quantities. At a transactional calculation boundary, **round once using a formally approved policy** to an integer minor-unit total. Never transport 64-bit monetary integers as JSON numeric values to a JavaScript client: use decimal strings. Before implementation, sign off maximum amounts/overflow, tax, retention, unit-rate scales and rounding policy. Historic v3.1 whole-LKR integers are not interchangeable with v3.2 cents. `JSONB (TEXT[])` is invalid notation: choose `JSONB` or `TEXT[]` explicitly. Use `TIMESTAMPTZ` (UTC event times) and Sri Lanka site-date boundaries computed in application logic. Keep large files in private object storage and only asset keys in `file_assets`.

**Google and session security.** Implement production Google OIDC through backend-validated flows (OAuth 2.0 Authorization Code + PKCE for public clients as applicable). Persist only verified provider identifier mapping; active/rotating BuildZync refresh tokens continue in `auth_sessions` and remain separate from Google tokens. Include link/unlink audit, concurrent identity collision tests, user deactivation session revocation and staff invitation isolation. Browser cookie vs bearer transport and CSRF behavior require API-specific decision; never place server/provider secrets in mobile/web assets.

**Money value-object and API migration.** C# `Money` owns decimal-safe minor-unit arithmetic (`long`/validated `decimal` at boundaries), Flutter BigInt and Angular integer-safe representations must follow identical JSON decimal-string contracts. API v2.3 **currently uses whole-LKR JSON numbers**, so an explicit **versioned v2.4 DTO migration** and per-client generated-contract tests are mandatory. Provide migration rehearsals and sampling checks for old whole-LKR stored values before any x100 conversion. Preserve NULL unpriced quotation lines, enforce cents-scale legal rounding, and do not infer payment settlement from Owner bank slips.

**Quote and document immutability.** `quotations` stores one row per immutable submitted version; `quotation_line_items` tied to that version; `agreements` bind exact selected version and SHA256 document evidence. Revisions of drawings are separate `document_revisions` rows, never overwrites of previous signed/published files.

**Milestone weights.** Allow incomplete drafts as milestones are created. Enforce `SUM(weight_percentage)=100.00` **at approved baseline/lock transaction**, reject >100 at all times, handle DELETE, updates and concurrent modifications through project-scoped transaction locking. The original v2.0 trigger only checked `>100` on INSERT/UPDATE; it did not enforce exactly 100 at lock time.

**Financial integrity.** Signed agreement amount is original source, contract adjusted amount is `agreed_contract_sum_minor_units + SUM(posted_adjustment_entries)` with unique source and reversal rules; material/finish choices never create duplicate changes. Record `OwnerSent` and `ContractorReceived` independently, verify outside banking, allocate partial settlements and derive totals from immutable entries, never trust client-supplied `total_paid_minor_units` or update it twice on retry. Use transactional outbox + idempotency key for high-impact commands.

**Object deletion.** DB trigger cannot delete remote cloud objects. PM muster verification should enqueue a `file_deletion_jobs` outbox row; storage worker deletes object; after confirmation set `storage_deleted_at`, `photo_purged_after_verification`, and null display URL. On failure show pending/failed and retry without false 'purged' claim. Minimise biometric-like data, GPS and personal NIC retention; avoid asserting GDPR compliance solely from URL nulling.

**AI output lifecycle.** Inference jobs run outside user request transactions via durable job/outbox processing; persisted AI results are typed (`feature_code`, `output_schema_version`), source-linked and reviewable. `ai_feedback_records` are append-only. Do not persist raw provider secrets or issue unrestricted presigned URLs. `ai_feature_configs.enabled` gates optional three features off pending signoff.

**pgvector.** `vector(1536)` works only for a verified matching embedding model; changing models/dimensions requires explicit version, compatible column/index and reindex. Every RAG retrieval **filters by `org_id` before similarity ranking**; token budgets, chunk text, files and results are tenant restricted.

**Audit.** Keep `audit_log_events` append-only with controlled administrative retention. For v3.1 baseline use **unpartitioned** table with ordinary `id` PK, creation and actor indexes; if monthly partitioning is later adopted, PostgreSQL partitioned unique/PK constraints must include partition key or an equivalent uniqueness design. Never deploy the v2.0 `id`-only PK statement unmodified onto a time-partitioned table.

**EF Core team rule.** One owner team maintains canonical `DbContext` + model configurations + migrations. Feature developers contribute models/config through reviewed pull requests; avoid independently generating concurrent migrations against one shared database. Use `IEntityTypeConfiguration<T>` by domain, compiled migration verification in CI, and seeded status dictionaries with exact transition guards.

### 7.1 Critical SQL guard examples (illustrative; not a complete runnable migration)

```sql
-- Unpriced BOQ is genuinely NULL, not 0.
ALTER TABLE quotation_line_items
  ADD CONSTRAINT ck_boq_amount_nonnegative
  CHECK (amount_minor_units IS NULL OR amount_minor_units >= 0);

-- A finish/variation source may adjust a project contract at most once.
CREATE UNIQUE INDEX uq_contract_adjustment_origin
 ON contract_adjustment_entries(project_id, source_type, source_id);

-- No cycles/self-link in task dependencies: enforce cycles by transactional recursive check.
ALTER TABLE task_dependencies
 ADD CONSTRAINT ck_task_dependency_not_self
 CHECK (task_id <> depends_on_task_id);

-- Source-based project access: server must set verified context per transaction.
-- Real RLS must also check project memberships and owner access, not only org_id.
ALTER TABLE company_ai_knowledge_docs ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_org_knowledge_only ON company_ai_knowledge_docs
 USING (org_id = nullif(current_setting('app.current_org_id', true), '')::varchar);
```

### 7.2 Required indexes and uniqueness (not exhaustive)

| Entity | Key/index | Why |
|---|---|---|
| `owner_saved_contractors` | UNIQUE(owner_user_id,org_id) | No duplicate saved firms |
| `tender_invitations` | UNIQUE(tender_round_id,org_id) | One invited firm per round |
| `quotations` | UNIQUE(tender_invitation_id,version_no) | Immutable quotation history |
| `document_revisions` | UNIQUE(document_id,revision_code) | No overwrite of revision |
| `task_dependencies` | UNIQUE(task_id,depends_on_task_id) | No duplicate dependency; cycle separately enforced |
| `attendance_records` | UNIQUE(project_id,workforce_member_id,date,shift_type) | No duplicate worker/shift |
| `daily_site_reports` | UNIQUE(project_id,report_date,site_supervisor_user_id,version_no) | Multiple supervisors/revisions possible |
| `payment_allocations` | INDEX(claim_id), INDEX(payment_event_id) | Claim-to-payment balance |
| `contract_adjustment_entries` | UNIQUE(project_id,source_type,source_id) | No double adjustment |
| `project_documents` | UNIQUE(project_id,doc_code) | Stable engineering doc identifier |
| `company_ai_doc_chunks` | INDEX(org_id,doc_id), HNSW(embedding) after dimension confirmed | Tenant-safe retrieval |
| `ai_generated_outputs` | INDEX(job_id), INDEX(project_id,feature_code,created_at DESC) | Trace AI output to authorised job/project |
| `ai_detection_events` | INDEX(project_id,review_state,created_at DESC) | PM pending scope-creep alert queue |
| `ai_prediction_snapshots` | INDEX(project_id,prediction_type,as_of_date DESC) | Repeatable risk history for dashboards |
| `ai_voice_transcripts` | INDEX(project_id,created_at DESC), INDEX(job_id) | Fast restricted voice draft access |
| `ai_feedback_records` | INDEX(output_id,reviewed_at DESC) | Append-only model review history |
| `ai_feature_configs` | UNIQUE(org_id,feature_code) with separate partial UNIQUE(feature_code) WHERE org_id IS NULL | Tenant override and one platform default |
| `notifications` | INDEX(recipient_user_id,is_read,created_at DESC) | Inbox performance |
| `file_deletion_jobs` | INDEX(status,queued_at) | Retry worker |
| `audit_log_events` | INDEX(occurred_at DESC), INDEX(entity_type,entity_id) | Governance tracing |

## 8. Database-to-API & UI traceability highlights

| App journey / final screens | Persistence entities | Non-negotiable release check |
|---|---|---|
| Owner Tender composer `OWN-SCR-013`, tracking `OWN-SCR-014`; Contractor Tenders `CON-SCR-012` | tender_rounds, tender_invitations, tender_invitation_documents, quotations, quotation_line_items, agreements | Competitive 2–3 vs Direct 1; no competing bid disclosure; original quote immutable |
| Contractor Private project `CON-SCR-011` → Owner inbound flow **OPEN** | projects, private_owner_invites, project_memberships, agreement_signatures | Owner identity must claim before workspace active; no simulated accepted state |
| Contractor Staff `CON-SCR-013`, Field `CON-SCR-025..031` | staff_invitations, organisation_memberships, staff_assignments, project_memberships | Engineer provision approval and Supervisor-only attendance/GRN write |
| Owner milestones `OWN-SCR-020`; Contractor planning `CON-SCR-018`; Supervisor tasks `CON-SCR-028` | milestones, project_tasks, task_evidence, task_dependencies, task_state_events, task_defect_events | PM publish first; Owner acceptance requires all published eligible milestone tasks |
| Contractor daily reports and Field attendance `CON-SCR-029` | workforce_members, attendance_records, workforce_daily_allocations, attendance_muster_verifications, daily_site_reports | Contractor review/publish and secure purge; worker has no login |
| Owner finish decisions `OWN-SCR-026..027`; Owner variations `OWN-SCR-028..029`; Contractor decisions | owner_decision_items, decision_options, variation_requests, contract_adjustment_entries | No automatic extra contract charges from selection alone |
| Owner finance and Contractor `CON-SCR-021` | milestone_claims, claim_line_items, external_payment_records, external_payment_events, payment_allocations | Claims categories match final UI; sent not equal settled; partial receipt safe |
| Contractor procurement; field receiving `CON-SCR-030` | material_requests, external_purchase_orders, purchase_order_lines, material_receipts, material_receipt_lines | External vendors never login; GRN only assigned Supervisor; price-redacted field DTO |
| Owner documents and handover `OWN-SCR-031` | project_documents, document_revisions, digital_handovers, handover_events | Only published revisions, Owner acknowledges rather than legally certifies |
| Admin `ADM-SCR-003..009` | verification_requests, verification_decision_history, account_restriction_records, audit_log_events, notifications | Metadata-only Admin visibility; separate account + organisation verification status |
| Contractor Company AI Vault, multilingual AI | company_ai_vaults, company_ai_knowledge_docs, company_ai_doc_chunks, ai_job_runs | Org-scoped AI retrieval, advisory output and verified embedding model |
| Owner Google login `OWN-SCR-004`, Contractor Google login/signup `CON-SCR-002/003` | users, user_external_identities, auth_sessions, auth_challenges | Genuine Google OIDC; server-verified `(issuer,sub)`, never auto-link on email; Admin credential+MFA distinct |
| Optional C# ML.NET training for forecasting/classifier enhancement | ai_dataset_snapshots, ai_training_runs, ai_model_versions, ai_prediction_snapshots | Training conditional on approved historical data and evaluation, never needed for RAG itself |

### 8.1 Complete AI feature-to-persistence traceability (11 UI-designed + 3 conditional)

| # | AI capability | UI surface in corrected handover | Primary AI persistence | Scope status |
|---:|---|---|---|---|
| 1 | Contractor Matchmaker | Owner `OWN-SCR-006` | For signed-in users: ai_job_runs, ai_generated_outputs, ai_feedback_records; Guest runs must be ephemeral | UI-designed |
| 2 | Scope Writer | Owner `OWN-SCR-008`, `OWN-SCR-010` | ai_job_runs, ai_generated_outputs, projects | UI-designed |
| 3 | Budget Sanity Check | Owner `OWN-SCR-008`, `OWN-SCR-011` | ai_job_runs, ai_generated_outputs | UI-designed |
| 4 | Quotation Comparator | Owner `OWN-SCR-015` | quotations, quotation_line_items, ai_generated_outputs | UI-designed |
| 5 | BOQ Risk Detector | Owner `OWN-SCR-016` | quotation_line_items, ai_generated_outputs, ai_feedback_records | UI-designed |
| 6 | Agreement Explainer | Owner `OWN-SCR-017` | agreements, ai_job_runs, ai_generated_outputs | UI-designed |
| 7 | Company AI Pricing & Knowledge Vault | Contractor `CON-SCR-031` | company_ai_vaults, company_ai_knowledge_docs, company_ai_doc_chunks, ai_job_runs | UI-designed |
| 8 | Personalized BOQ Drafter | Contractor `CON-SCR-012` | company_ai_doc_chunks, ai_generated_outputs, quotation_line_items (after human submission) | UI-designed |
| 9 | Trilingual Voice Daily Log | Supervisor `CON-SCR-030` | ai_voice_transcripts, file_assets, daily_site_reports, ai_job_runs | UI-designed |
| 10 | AI Chat Translation & Formalization | Owner `OWN-SCR-030`, Contractor `CON-SCR-017`, Supervisor `CON-SCR-030` | project_chat_messages, ai_generated_outputs, ai_feedback_records | UI-designed |
| 11 | Visual Milestone Pre-Check | Owner `OWN-SCR-019/020`, Contractor `CON-SCR-018` | task_evidence, ai_generated_outputs, ai_job_runs | UI-designed; advisory only |
| 12 | Silent Scope-Creep & Variation Draft | Project chat / daily reports / variations, **dedicated UI OPEN** | ai_detection_events, ai_generated_outputs, variation_requests (human-created) | Conditional; disabled |
| 13 | AI Cost Overrun Prediction | Contractor finance, **dedicated UI/API OPEN** | ai_prediction_snapshots, contractor_cost_plan_lines, contract_adjustment_entries | Conditional; disabled |
| 14 | AI Schedule Slippage Prediction | Contractor milestones, **dedicated UI/API OPEN** | ai_prediction_snapshots, milestones, task_dependencies | Conditional; disabled |

**Privacy invariant:** No Owner, Platform Admin, or unassigned staff can query Contractor-private AI source data, pricing/margins, prediction snapshots or raw voice data. AI-generated wording is always visibly distinguishable from human-authored records. UI prototypes do not demonstrate working model integrations.

## 9. Corrections versus database v2.0

| Severity | Change | v3.1 handling |
|---|---|---|
| P0 | Wrong four-application topology | Exactly 3 apps; site roles share Contractor Web |
| P0 | Tender 1–5 contradictory to Owner 2–3 | 2–3 competitive; 1 direct, with explicit tender rounds |
| P0 | Private Owner project required owner_user_id on creation | Owner FK nullable only on locked ContractorPrivate drafts; feature gated |
| P0 | Quotation hard-coded one per invitation / no versions | Immutable versioned quotation rows; exact selected version references |
| P0 | Site completion shown to Owner before PM publication | Separate submission/review/publication/view/accept fields and events |
| P0 | One document row overwrites revisions | Separate immutable document_revisions and revision-specific visibility |
| P0 | No task dependencies | task_dependencies + cycle validation |
| P0 | Claims restricted to milestone type | 3 final UI claim categories; nullable milestone reference when not relevant |
| P0 | Payment proof directly clears claim and increments total_paid | Independent events, partial allocations and derived reconciliation |
| P0 | Finish option/variation potential double contract adjustment | Unique append-only contract_adjustment_entries |
| P0 | PO/GRN JSON quantity reconciliation | Ordered and received normalized lines; partials/damage |
| P0 | Any user could be GRN recorder | Actual assigned Supervisor + scope check; no PM impersonation |
| P0 | Admin financial data and bank slip access | Deny private finance by default, metadata-only projections |
| P0 | RLS claimed without actual policies | RLS/ownership contract, policy examples, migration/QA gate |
| P1 | DB trigger incorrectly asserts photo binary purged | Durable storage deletion queue and confirmed deletion state |
| P1 | Milestone weight trigger didn't require exactly 100 | Enforce at approved baseline lock with concurrency handling |
| P1 | Unpartitioned vs partitioned audit log PK conflict | Unpartitioned release design, partition only with compatible keys |
| P1 | Raw invite tokens and temp passwords in storage | Hashed invite tokens, no shared passwords; explicit auth sessions/challenges |
| P1 | No field-level verification history, notification template/retry | Added persistent governance and delivery entities |
| P1 | API references safety incidents, unforeseen works, project chat with no backing entities | Added minimal persistent records |
| P1 | Incorrect source screen mappings in v2.0 | Replaced with corrected handover screen mapping highlights |
| P1 | `JSONB (TEXT[])` pseudo-type | Actual PostgreSQL `JSONB` form in column tables |

### 9.1 v3.2 corrections versus v3.1 (without deleting historical source tables)

| Priority | Delta | Effect |
|---|---|---|
| P0 | Mandatory Owner + Contractor Google login | New `user_external_identities`; anti-hijack uniqueness, explicit account linking, staff-invite isolation, separate Admin MFA |
| P0 | Incompatible whole-LKR API/DB vs Flutter proposal | Proposed `*_minor_units` integer cents for 39 column occurrences (33 distinct names); rename/migration map below; v2.3 API not yet compatible |
| P1 | Trained predictive model provenance | Optional ML dataset/run/model registry tables; no autonomous training and no mandatory Python dependency |
| P1 | Cross-application technical precedence | Master BRD/role URS v2.2 take precedence over legacy v2.1; exact UI handovers still apply |
| P1 | Existing v3.1 14 AI feature scope | Kept intact; 3 additional planned features require approved UI/privacy test gates; RAG requires no custom training |

### 9.2 v3.1 AI-ready additions versus v3.0

| Change | Handling in v3.1 |
|---|---|
| Six new AI-specific tables | ai_generated_outputs, ai_detection_events, ai_prediction_snapshots, ai_voice_transcripts, ai_feedback_records, ai_feature_configs |
| Traceability of all 14 AI capabilities | 11 UI-designed and 3 explicitly conditional / feature-flagged |
| AI model lineage and review lifecycle | Outputs store job/model/prompt/schema versions, reviewer feedback and safe adoption records |
| Scope-creep safeguards | Candidate alerts never auto-post or auto-approve project variations |
| Forecast safeguards | Cost and schedule predictions are immutable snapshots, not committed project updates |
| Voice and privacy controls | Private audio asset, speaker confirmation, transcript correction and deletion policy |

### 9.3 v3.1-to-v3.2 monetary data-column renaming register

**Breaking change (proposed):** The following **distinct** `BIGINT` monetary column names, reused across tables, change their physical representation from whole-LKR integers to integer LKR minor units. During migrations, identify every affected table/column and backfill old stored values by multiplying by 100 **once** with range/overflow checks; do not run on fresh v3.2 data. `NUMERIC(18,4)` unit rates are decimal **LKR per quantity unit**, not minor-unit integers. API v2.3 is incompatible until DTO v2.4 aligns with this register.

| v3.1 whole-LKR column | v3.2 cents column | Monetary type |
|---|---|---|
| `actual_cost_lkr` | `actual_cost_minor_units` | `BIGINT` |
| `agreed_contract_sum_lkr` | `agreed_contract_sum_minor_units` | `BIGINT` |
| `allocated_amount_lkr` | `allocated_amount_minor_units` | `BIGINT` |
| `amount_lkr` | `amount_minor_units` | `BIGINT` |
| `amount_paid_lkr` | `amount_paid_minor_units` | `BIGINT` |
| `approved_contract_lkr` | `approved_contract_minor_units` | `BIGINT` |
| `base_amount_lkr` | `base_amount_minor_units` | `BIGINT` |
| `baseline_budget_lkr` | `baseline_budget_minor_units` | `BIGINT` |
| `baseline_contract_lkr` | `baseline_contract_minor_units` | `BIGINT` |
| `committed_cost_lkr` | `committed_cost_minor_units` | `BIGINT` |
| `cost_impact_lkr` | `cost_impact_minor_units` | `BIGINT` |
| `daily_rate_lkr` | `daily_rate_minor_units` | `BIGINT` |
| `daily_wage_lkr` | `daily_wage_minor_units` | `BIGINT` |
| `forecast_overrun_lkr` | `forecast_overrun_minor_units` | `BIGINT` |
| `forecast_total_cost_lkr` | `forecast_total_cost_minor_units` | `BIGINT` |
| `impact_estimate_lkr` | `impact_estimate_minor_units` | `BIGINT` |
| `invoice_amount_lkr` | `invoice_amount_minor_units` | `BIGINT` |
| `line_amount_lkr` | `line_amount_minor_units` | `BIGINT` |
| `planned_amount_lkr` | `planned_amount_minor_units` | `BIGINT` |
| `planned_cost_lkr` | `planned_cost_minor_units` | `BIGINT` |
| `quoted_total_lkr` | `quoted_total_minor_units` | `BIGINT` |
| `rate_lkr` | `rate_minor_units` | `BIGINT` |
| `received_amount_lkr` | `received_amount_minor_units` | `BIGINT` |
| `total_amount_lkr` | `total_amount_minor_units` | `BIGINT` |
| `total_bid_lkr` | `total_bid_minor_units` | `BIGINT` |
| `total_claimable_amount_lkr` | `total_claimable_amount_minor_units` | `BIGINT` |
| `total_claimed_lkr` | `total_claimed_minor_units` | `BIGINT` |
| `total_cost_lkr` | `total_cost_minor_units` | `BIGINT` |
| `total_paid_lkr` | `total_paid_minor_units` | `BIGINT` |
| `unforeseen_amount_lkr` | `unforeseen_amount_minor_units` | `BIGINT` |
| `unit_cost_impact_lkr` | `unit_cost_impact_minor_units` | `BIGINT` |
| `variance_lkr` | `variance_minor_units` | `BIGINT` |
| `variation_amount_lkr` | `variation_amount_minor_units` | `BIGINT` |


## 10. Build verification gates and honest release claim

This release is **the final corrected database documentation edition requested**, not a claim that deployed PostgreSQL, migrations, RLS, API, storage deletion, QA and business/legal signoffs already exist. Engineering must complete these acceptance tests to mark deployment production-ready.

| Gate | Proof required | Status |
|---|---|---|
| Schema / EF Core | Full executable migrations compile and apply to empty PostgreSQL 16+; CI rollback/reapply test | NOT EXECUTED |
| Google OIDC | Valid-token sign-in, issuer/sub collision, explicit link/unlink, cancellation, invite isolation, revoked account/session, Admin MFA separation | NOT EXECUTED |
| Money v3.2 ↔ API v2.4 | BigInt/JSON string interoperability, 39 monetary field occurrences across 33 distinct names, zero/unpriced semantics, legacy migration x100, overflow/rounding | API v2.4 NOT YET WRITTEN |
| FK & uniqueness | All cross-project/organisation combinations blocked; 2–3 and 1 tender limits enforced | NOT EXECUTED |
| Publication | Owner forbidden from all unpublished evidence including direct ID and file URL access | NOT EXECUTED |
| Roles | PM, Supervisor, Engineer, Owner and Admin negative-authorisation tests | NOT EXECUTED |
| Commercial | Parallel Owner/PM totals and payment/variation idempotency, partial settlement | NOT EXECUTED |
| Storage & privacy | Actual cloud binary deletion, tenant-secure file presigned URLs, GDPR/legal review | NOT EXECUTED |
| AI tenant safety | Cross-tenant embedding retrieval tests and model version checks | NOT EXECUTED |
| 14 AI workflows | UI-designed 11 routed through approved service; optional 3 kept disabled until signoff | NOT EXECUTED |
| AI provenance & adoption | Every generated result traceable to source/model/job; AI cannot directly approve finance, variations, milestone or certification | NOT EXECUTED |
| Optional ML.NET training | Approved training data provenance, tenant-safe jobs, held-out evaluation, model registry and reversible deployment | DESIGN ONLY; OPTIONAL |
| Signoff | O-01..O-09 approved with owner/date/change log | OPEN |

### Current product baseline and implementation references

- Master BRD Product Scope v2.2 Final Corrected (Owner/Contractor real Google authentication mandatory)
- Project Owner URS v2.2 Final Corrected; Main Contractor/PM URS v2.2 Final Corrected; Platform Admin URS v2.2 Final Corrected
- Corrected Owner/Contractor/Admin UI/UX handovers v2.1
- Corrected Shared API Contract v2.3; v2.4 Google + Money amendment **required**, not claimed complete
- DB v3.1 AI-Ready source document — all original 94 table definitions retained and extended

### Historical source documents consulted

- `BuildZync_System_Database_Schema_and_ER_Diagram.md` / PDF (v2.0, 52 tables)
- `BuildZync_Shared_API_Contract_Complete_Developer_Guide_v2_2.md` / PDF and endpoint review register CSV
- `BuildZync_System_API_Design_and_Contract_Specification.md` (API reference)
- `BuildZync_Final_Corrected_Handover_v2.1/BuildZync_{Owner,Contractor,Admin}_..._CORRECTED_v2.1.md`
- `BuildZync_Final_Corrected_Handover_v2.1/BuildZync_Cross_Application_Contracts_and_Open_Decisions_v2.1.md`
- `01_Master_BRD_Product_Scope_v2.1.docx`, `06_Master_End_to_End_Journeys_Workflows_Statuses_v2.1.docx`, and `09_Source_Register_Decision_Log_v2.1.docx` (supporting precedence)

**End — BZ-DB-ARCH-2026-V3.2-CORRECTED.**
