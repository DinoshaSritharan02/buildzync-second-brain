# BuildZync — Database & EF Core Migration Contract

**Contract ID:** BZ-CONTRACT-DB-001  
**Version:** 1.0 · 18 November 2026  
**Accountable owner:** **Dev1 — complete database ownership** (PostgreSQL setup, canonical schema, DbContext, EF Core migration sequence, schema release, test DB)  
**Contributors:** Dev2 writes reviewed feature entities/configurations and requests schema changes; **only Dev1 coordinates/finalises the ordered migrations**.  
**Status:** `DESIGN_PROPOSED` — DB v3.2 is a 98-table **design dictionary**, not an executed schema.

## 1. Canonical design inputs and limits

- `BuildZync_Database_and_ER_v3.2_Final_Corrected.md` — proposed 98 tables, 1,180 columns, 292 explicitly documented FK references (not automatically enforced yet).
- `BuildZync_Database_v3.2_Table_Inventory.csv` — table IDs/names; `BuildZync_Database_v3.2_Foreign_Keys.csv` — FK design; `BuildZync_Database_v3.2_Money_Table_Column_Migration.csv` — prior whole-LKR to proposed minor-unit affected fields.
- Master BRD/URS v2.2 — authoritative business relationships and access boundaries. API v2.4 is aligned in design **but financial policies are not signed off**.
- PostgreSQL **16+**, Npgsql/EF Core, pgvector when approved embedding model actually requires it. UUID/ULID-like stable opaque IDs are recommended; actual physical identity type must be agreed before initial migration.
- This reference is **not** a SQL dump and does not certify that all proposed tables/columns/indexes have been migrated into a real database.

## 2. Entity families that must share canonical references

| Domain / handoff | Actual v3.2 proposed tables (selected names verified against inventory) | Critical invariant |
|---|---|---|
| Accounts & organisations | `users`, `user_external_identities`, `auth_sessions`, `auth_challenges`, `organisations`, `organisation_memberships`, `staff_invitations`, `staff_assignments` | Google `issuer` + `subject` unique; invited Supervisor and firm membership distinct from login. |
| Projects & access | `projects`, `project_memberships`, `project_status_history`, `project_attachments`, `project_instructions` | Exactly one project identity across tender → active → handover; query scoped to actor. |
| Tender & agreement | `tender_rounds`, `tender_invitations`, `quotations`, `quotation_line_items`, `agreements`, `agreement_signatures` | Private bidders; submitted quote revisions preserved; two matching party confirmations. |
| WBS, evidence & quality | `work_packages`, `milestones`, `project_tasks`, `task_dependencies`, `task_evidence`, `task_state_events`, `task_defect_events`, `quality_inspections` | Reported, published and Owner accepted are independent facts. |
| Site work | `workforce_members`, `attendance_records`, `attendance_muster_verifications`, `daily_site_reports`, `daily_report_review_events`, `safety_incidents` | Worker is a record not a user; private report submission is not Owner publication. |
| Procurement | `material_requests`, `external_purchase_orders`, `purchase_order_lines`, `material_receipts`, `material_receipt_lines` | PM decides purchasing; assigned Supervisor attests physical receipt quantities. |
| Money, decisions, variations | `milestone_claims`, `claim_line_items`, `external_payment_records`, `external_payment_events`, `payment_allocations`, `variation_requests`, `variation_line_items`, `contract_adjustment_entries`, `owner_decision_items` | External payment evidence ≠ verified bank credit; unique approved adjustment applied once. |
| Documents, handover, chat | `project_documents`, `document_revisions`, `digital_handovers`, `handover_events`, `project_chat_threads`, `project_chat_messages` | Versioned publication, audit and role-filtered private/public projections. |
| Admin & audit | `verification_requests`, `verification_decision_history`, `account_restriction_records`, `platform_announcements`, `notification_templates`, `notification_delivery_attempts`, `audit_log_events` | Admin governance metadata allowed by field policy, never global commercial read. |
| AI, RAG, files | `company_ai_vaults`, `company_ai_knowledge_docs`, `company_ai_doc_chunks`, `ai_job_runs`, `ai_generated_outputs`, `ai_detection_events`, `ai_prediction_snapshots`, `file_assets`, `file_deletion_jobs` | Company-specific retrieval and owner-scoped media; AI output not an approval. |
| Optional ML.NET provenance | `ai_dataset_snapshots`, `ai_training_runs`, `ai_model_versions` | Optional only; design presence does not mandate model training. |

**Coverage note:** this is an intentional **cross-module integration shortlist**, not the full 98-table data dictionary. Only the canonical DB v3.2 inventory defines exact physical names; Dev1's reviewed EF migrations define what has actually been created.

## 3. Dev1 ownership vs Dev2 contribution

| Activity | Dev1 | Dev2 |
|---|---|---|
| PostgreSQL dev/test provisioning, db connection, pgvector capability check | **Own + verify** | Consume |
| Shared EF Core `DbContext`, entity identity conventions, model snapshot | **Own** | Review interface |
| Auth/project foundational entities | **Implement** | Consume via contracts |
| Active execution/Admin domain entities, EF configurations | Review for consistency, tenant/FK/constraint compliance | **Propose and implement owned feature configurations** |
| Generate, order, name, review, merge EF migrations | **Sole coordinator** | Review + supply change request |
| Data migration (renames, backfill, rollback/risk policy) | **Own plan and migration PR** | Domain-impact validation |
| Real seeded `ACTIVE` test-project relationships | Maintain trusted seed procedure | Define Active fixtures; never production bypass |
| Admin business APIs | Shared identity/DB support | **Own Admin governance backend** |
| Production rollout / final data correctness | Coordinate DB release checklist | Validate active/Admin module behavior |

**Important:** “Dev1 owns the database” must **not** mean Dev2 waits for Dev1 to implement all Active Project services/entities. Dev2 can build domain logic and isolated mappings using agreed contracts. Dev1 alone owns *migration merge authority*, not all business-domain code.

## 4. M0 initial database acceptance gate

1. Reproducible **PostgreSQL 16+** dev/test connection; database secrets externalised and never committed.
2. Npgsql provider, EF Core packages, consistent naming and audit conventions, **one** current `DbContext`/migration assembly decision.
3. Map v3.2 proposal with required keys, unique constraints and FK plan; identify any `OPEN_POLICY` fields before physical migration.
4. Generate/review initial migration from one clean model. Run `migrate from empty` on a **new** disposable test DB; inspect actual tables, constraints and extension compatibility.
5. Seed only **synthetic** test identities/organisations, `ACTIVE` project, assigned Supervisor, PM, Owner and published/unpublished records to support Dev2/4/6.
6. Prove clean checkout → package restore → database creation → migration → smoke queries → tests is reproducible without developer-specific machine state.
7. Record generated migration IDs, schema version and actual test evidence; **do not claim 98 physical tables exist until the database is inspected**.

A full working Google OIDC login is **not** a prerequisite for Dev2's auth-independent domain/unit tests. Fake test principals must be excluded from production configuration and cannot be a real authentication bypass.

## 5. Required database invariants

### Identity & tenancy

- Stable unique external identity by provider `issuer` + `subject`; verified email alone is **not** safe for auto-account merge.
- User account status, organisation verification status, organisation membership, project membership and Supervisor project assignment are **separate checked relationships**.
- Every mutable project domain operation validates canonical project context; avoid assuming route parameter alone proves ownership. Cross-organisation and project-file isolation enforced in backend queries and policies (optionally with reviewed RLS).
- Staff/supervisor cannot be self-registered into an assigned project via Google sign-in. No supplier/worker user tables as new login roles.

### Lifecycle, versioning and immutability

- One `projects` record survives Draft → Tender/Selected → ACTIVE → Handover → Completed.
- Submitted quotations and confirmed agreement versions are immutable; later changes create versioned records.
- Supervisor submitted/PM reviewed/PM published/Owner accepted must be stored as **different evidence transitions** and selectively returned by API.
- Document upload, publication and Owner acknowledgement are distinct; never reuse a single `isComplete` Boolean for all.
- A variation's approved delta can affect `contract_adjustment_entries` **once** per source/version. Unique constraints + transaction/idempotency protect replay.

### Finance — proposed representation, not approved release policy

- Proposed total/amount columns: PostgreSQL signed `BIGINT` `*_minor_units` representing **LKR cents**, with JSON decimal **strings**. `"123456"` = LKR 1,234.56.
- Keep `NULL` for genuinely **unpriced** BOQ lines; `0` means a deliberate zero price.
- Derived financial totals computed server-side with checked integer arithmetic; no floating-point `double` canonical money values. Unit rates may require separately documented decimal scale.
- Historic whole-LKR v2.3 ↔ cents v3.2 represents breaking data/API migration. Tax, rounding, allowance, claim allocation and historical backfill policy remain `OPEN_POLICY` (BRD-O05). **Do not populate live financial amounts until approved and tested.**
- A recorded bank slip is not a confirmed receipt. Support partial remittances, verification events and non-duplicated allocation.

### Privacy, media, AI

- Admin project registry receives explicit permitted **metadata projection**, not unrestricted `SELECT` on private rows. Exact permitted columns are still OPEN.
- Files require database metadata + storage-access policy + lifecycle deletion; deleting file reference from UI is not physical purge.
- Each RAG query filters by authorising organisation and Vault; no cross-firm similarity search. AI output provenance and human review remain auditable.
- GPS/muster, retention/purge, embedding dimensions and final model/provider choices remain OPEN (see DB v3.2 §1.3).

## 6. Controlled schema change / migration procedure

```mermaid
flowchart TD
  A[Dev2 feature needs schema change] --> B[Proposal: entities, fields, FK, state, data impact]
  B --> C[Dev1 reviews current DB v3.2 + latest model snapshot]
  C --> D{Approved contract and policy?}
  D -->|No| E[Document OPEN item; keep isolated domain work]
  D -->|Yes| F[Merge reviewed entity/configuration changes]
  F --> G[Dev1 generates ordered EF Core migration]
  G --> H[Fresh DB + upgrade-from-previous migration tests]
  H --> I[Integration review / merge / schema version published]
  I --> J[Dev2 consumes latest schema and integrates API]
```

**Schema-change request fields (minimum):** module/owner, reason/URS IDs, table names and columns, tenant/role scoping, FK/delete rule, indexes and uniqueness, data backfill, old→new JSON DTO, money/status impact, required migration version, rollback limitations, tests, affected clients and reviewers.

**Do not:** commit parallel EF model snapshots, hand-edit a merged migration without review, rebuild production DB for schema change, create duplicate `Project`/`User` models, bypass tenant filtering in repositories, or run destructive migrations without data-loss sign-off.

## 7. Test matrix — run continually, not only in M8

| Test ID | Level | Expected result |
|---|---|---|
| DB-AT-01 | M0 integration | Fresh PostgreSQL DB migrates from empty, has expected tables/FKs/extensions and seed applies. |
| DB-AT-02 | Migration regression | Upgrade from previous migration preserves existing records and supports expected backfill; destructive migration flagged. |
| DB-AT-03 | Unit/constraint | Duplicate provider issuer+subject denied; same email alone does not merge accounts. |
| DB-AT-04 | Integration/security | Wrong organisation/project cannot read protected records or file references. |
| DB-AT-05 | State/idempotency | Replayed agreement activation or variation posting does not produce duplicate project/ledger entries. |
| DB-AT-06 | Publication isolation | Owner query excludes report/task/document versions not published by PM. |
| DB-AT-07 | Financial precision | Zero/null, string integer cents, overflow and partial allocation tested; policy-dependent tests remain blocked pending approval. |
| DB-AT-08 | GRN + assignment | Only assigned Supervisor attests physical receipt; PM purchasing role alone cannot imitate that attestation. |
| DB-AT-09 | Handover | Returned package preserves version/audit and cannot close project until authorised response. |
| DB-AT-10 | AI tenancy | Company A cannot query Company B Vault chunks or outputs. |

## 8. Release blockers / do not infer

`OPEN_POLICY`: money/tax/rounding, legal agreement evidence, Admin field allowlist, staff account-linking, retention/media purge, final status enums and certain tender deadlines. `FEATURE_GATED`: Contractor-originated Owner link, Site Engineer, 3 additional AI alert/forecast UIs. The data dictionary alone does not grant access, complete transactions or authorise automatic AI decisions.

**References:** `../authentication/authentication_contract.md`; `../permissions/permissions_matrix.md`; `../shared_statuses/status_transition_contract.md`; `../api/api_contract_index.md`.
