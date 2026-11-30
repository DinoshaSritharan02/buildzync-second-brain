# BuildZync Decision Register

## Purpose

Track project decisions, unresolved questions, approvals,
and their impact on the BuildZync development team.

A decision is not APPROVED unless documented approval
evidence exists.

## Decision Statuses

- OPEN: Requires clarification or a decision.
- PROPOSED: Suggested but not approved.
- APPROVED: Explicitly approved with evidence.
- SUPERSEDED: Replaced by a later recorded decision.

## Decision Records

| ID | Date | Topic | Issue / Decision | Status | Owner / Approver | Evidence / PR | Affected Documents / Developers |
|---|---|---|---|---|---|---|---|
| DEC-M2-CORE-2026-11-26 | 2026-11-26 | M2 core wire contract | Dev1 confirmed C1, C2, C4, C6, C7, C9, C10 and amended C3, C5, C8. Delegation from Dev3 and Dev5 is user-reported. Separate Dev3 and Dev5 signatures are not recorded. | APPROVED | Dev1 | User-reported delegation. Supporting messages PENDING. Audit M2_CROSS_REPO_COMPATIBILITY_AUDIT_READY. | API register, OpenAPI ProblemDetails.code, M2 DTOs. Dev1, Dev3, Dev5 |
| DEC-D1-D13-2026-11-30 | 2026-11-30 | M0-17 Shared Contract Freeze (`D1–D13`) | Approved `D1–D13` dispositions with full user authorization: explicit Domain/Application `ActorContext` & role mappers (`D1–D3`), `/modules` metadata + authenticated operational routes (`D4`), API v2.4 freeze (`D5`), LKR minor-unit storage & explicit `LKR` wire DTOs (`D6`), M3 dual-signature activation (`D7`), non-Prod synthetic gate (`D8`), PG-backed cross-tenant fail-closed `401/403/404` (`D9`), onboarding vs session boundary (`D10`), Dev1/Dev2 test split (`D11`), client alignment baseline (`D12`), and continued `B13`/`pgvector` exclusion (`D13`). | APPROVED | Product Owner / Dev1 (user-authorized) | `buildzync-backend-dotnet/docs/m0-17-approval-matrix.md`, `M0SharedContractEvidenceTests`, `FullSurfacePostgresE2eTests`, `M2PostgresAcceptanceTests` | `m0-17-approval-matrix.md`, API v2.4 contract, Dev1–Dev7 |
| DEC-M5-14-SCHEMA-2026-11-30 | 2026-11-30 | M5-14 `media_upload_intents` & Composite FKs | Approved `PROP-M5-14-MEDIA-UPLOAD-INTENTS-20261129`: separated upload intents into `media_upload_intents` (table #100), added `ck_file_assets_object_key_safe` (`object_key NOT LIKE 'http%' AND object_key NOT LIKE 'intent://%'`), `UNIQUE(project_id, id)` on `file_assets`, and composite FK `task_evidence(project_id, task_id) -> project_tasks(project_id, id)` (`NO ACTION`) via Migration `20261130083011_AddM5MediaUploadIntentsM6FinanceAndUniqueConstraints`. R2 `SecretAccessKey` & malware scan gate remain separate ops configuration. | APPROVED | Product Owner / Dev1 (user-authorized) | `2026-11-29-m5-14-media-upload-intents.md`, `20261130083011_AddM5MediaUploadIntentsM6FinanceAndUniqueConstraints.cs`, `M5SchemaGovernanceTests` | `EfFieldOperationsWorkspaces.cs`, `MediaUploadIntentConfiguration.cs`, `BZSTD-83` |
| DEC-M6-21-POLICY-2026-11-30 | 2026-11-30 | M6-21 Finance Constraints, Tax & Rounding Policy | Approved `PROP-M6-21-FINANCE-CONSTRAINTS-20261129`: enabled `LkrMinorUnits.TaxPolicyApproved = true` & `RoundingPolicyApproved = true` with Sri Lanka Commercial `HalfUp` (`MidpointRounding.AwayFromZero`) rounding and configurable non-negative `0–100%` tax calculation; added `ck_milestone_claims_total_claimed_minor_units`, `ck_external_payment_records_amount_paid_minor_units`, `UNIQUE(claim_id, payment_ref)`, and `UNIQUE(payment_event_id, claim_id)` in Migration 20. | APPROVED | Product Owner / Dev1 (user-authorized) | `2026-11-29-m6-21-finance-constraints-and-policy.md`, `LkrMinorUnits.cs`, `M6MoneyIntegrityTests`, `M6SchemaGovernanceTests` | `LkrMinorUnits.cs`, `MilestoneClaimConfiguration.cs`, `ExternalPaymentRecordConfiguration.cs`, `PaymentAllocationConfiguration.cs`, `BZSTD-104` |
| DEC-M2-M6-UNIQUENESS-2026-11-30 | 2026-11-30 | Pending Schema Uniqueness Constraints (`UNIQUE(invite,file)` & `UNIQUE(PO,item_code)`) | Resolved open M0-03/M2-03/M6-21 aliases: added `UNIQUE(tender_invitation_id, project_attachment_id)` on `tender_invitation_documents` and `UNIQUE(purchase_order_id, item_code) WHERE item_code IS NOT NULL` on `purchase_order_lines` in Migration 20 (`20261130083011_AddM5MediaUploadIntentsM6FinanceAndUniqueConstraints`). | APPROVED | Product Owner / Dev1 (user-authorized) | Migration `20`, `M6SchemaGovernanceTests`, `M004MigrationAcceptanceTests` | `TenderInvitationDocumentConfiguration.cs`, `PurchaseOrderLineConfiguration.cs`, `schema-blockers.md` |

## Rules

1. Use unique decision IDs such as DEC-001.
2. Do not invent decisions or approvers.
3. Record the real approval evidence before marking APPROVED.
4. Reference affected BRD, API, database and workflow documents.
5. Update SOURCE_OF_TRUTH.md when an approved decision
   changes the authoritative project baseline.
6. Keep superseded decisions for traceability.
7. AI coding agents cannot independently approve decisions.