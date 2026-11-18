# BuildZync Database & ER v3.2 — Final Corrected Documentation

**Date:** 17 November 2026 · **Status:** Architecture/design handover candidate (not executable migration).

## Files

- `BuildZync_Database_and_ER_v3.2_Final_Corrected.md`: complete 98-table schema, 1180 data dictionary columns, 292 explicit FK refs, conceptual ER Mermaid diagrams, status and security rules.
- `.pdf`: paginated, visual 90-page design review edition with embedded conceptual ER diagrams.
- `.docx`: editable long-form technical specification; PDF is the recommended read-only review layout.
- `BuildZync_Database_v3.2_Table_Inventory.csv`: all 98 tables.
- `BuildZync_Database_v3.2_Foreign_Keys.csv`: 292 field-level FK reference declarations (additional tenant/compound constraints need actual migrations).
- `BuildZync_Database_v3.2_Money_Table_Column_Migration.csv`: 39 affected table/column occurrences from prior whole-LKR to proposed integer minor units.
- `BuildZync_Database_v3.2_Money_Migration_Map.csv`: distinct monetary naming map (33 columns).
- `BuildZync_Database_v3.2_Validation_Summary.json`: static documentation checks.
- `ER_Diagrams/`: eleven PNG visualisations of conceptual ER / system diagrams.

## Critical change summary

1. Retains all 94 v3.1 tables, adds `user_external_identities` for mandatory Google OIDC, plus 3 OPTIONAL C# ML.NET dataset/training/model-provenance tables (total **98**).
2. Owner/Contractor real Google Sign-in is mandatory; issuer+subject uniqueness; safe verified linking; no direct auto-link on email; Contractor verification and Admin MFA remain separate.
3. Proposes C# / Flutter / Angular compatible **LKR minor units (cents)**. Historic v3.1 database and existing API v2.3 are whole LKR. **Do not implement mismatched versions!** Approve financial rounding and update API contracts with DTOs before producing EF Core migrations.
4. All 14 AI features retain persistence coverage. RAG does not need custom model training. The three additional AI capabilities need full UI/privacy/contracts before activation. Custom ML.NET training stays optional.
5. No standalone Snag module, supplier login, additional Supervisor app, payment gateway, or permission escalation reintroduced.

## Remaining release gates

- Business approval: tax/rounding, retention, legal signatures, staff Engineer / private project workflows, model/embedding selection.
- **API v2.4 amendment** needed for Google OAuth/OIDC + monetary DTO compatibility. v2.4 is not provided here.
- Backend C# EF Core migrations, constraints, tenancy/RLS, integration tests, object deletion, model evaluation and operational load tests are not yet executed.
- No SQL schema has been run against PostgreSQL; counts refer to the **documentation dictionary**, not live database.
