# BuildZync Project Owner Flutter Architecture — Final Design v1.0

**Date:** 17 November 2026

## What is in this package
- `BuildZync_Project_Owner_Flutter_Full_Technical_Architecture_v1.0_Final_Design.md` — **source Markdown**, full structured tables and detailed technical design.
- `BuildZync_Project_Owner_Flutter_Full_Technical_Architecture_v1.0_Final_Design.docx` — editable Word edition with architecture diagrams. For stable Word/PDF rendering, wide/long markdown tables are expanded into labelled records; complete table originals are preserved in the Markdown and CSV registers.
- `BuildZync_Project_Owner_Flutter_Full_Technical_Architecture_v1.0_Final_Design.pdf` — 21-page reviewed reference edition with seven diagrams.
- `Diagrams/` — seven original architecture diagrams, in editable `.dot`, `.svg` and `.png`.
- `Registers/Owner_33_Screen_Inventory.csv` — exact approved Owner screens, not old C01-C35.
- `Registers/Owner_48_UC_to_API_v2.4_Traceability.csv` — original Owner URS v2.2 actions/acceptance, **exact registered route candidates** and open gaps.
- `Registers/Owner_API_v2.4_Candidate_Accessible_Operations.csv` — 123 PUBLIC/OWNER/SESSION/OWNER_OR_PM/AUTHENTICATED_SCOPED/PROJECT_MEMBER_SCOPED route candidates. This is NOT a true policy-authorized set; server checks every call.
- `Registers/Owner_AI_to_UI_API_Matrix.csv` — all eight Owner UI-facing AI capability groups / exact registered v2.4 routes.
- `Registers/Owner_API_and_Policy_Gap_Register.csv` — 24 open policy/API/security gaps.
- `Registers/Owner_Flutter_Architecture_Decision_Register.csv` — 20 ADR records.
- `Registers/Owner_Flutter_Acceptance_and_Security_Tests.csv` — 56 test specifications, not executed.
- `Registers/Validation_Report.json`, `SHA256SUMS.txt` — structural checks and hashes.

## Product scope authority
1. Master BRD v2.2; Owner URS v2.2 (33 screens, 48 current use cases, 168 historic UR-OWN requirements retained); Owner UI/UX Handover CORRECTED v2.1.
2. Shared API v2.4: 271 registered method+paths in 14 modules; only 10 fully typed key operations **system-wide**.
3. Database v3.2: 98 proposed tables, not deployed migrations. Backend ASP.NET Core Architecture v1.0.
4. Flutter Code-Free V1.4.0 is a historical **technical** reference. Old C01-C35 mapping and standalone snag module are not current authority.

## Target implementation
- Owner-only Flutter Android/iOS; Riverpod 2.x target refactoring from documented ChangeNotifier/Provider prototype, feature-first Clean Architecture, one GoRouter, Dio client, OS secure storage.
- Owner real Google OIDC **mandatory**; Admin Social Google NOT assumed. Email/OTP/recovery also required.
- Owner task-linked defect workflow, PM-published evidence gate, direct one/competitive 2-3 private tenders, exact dual agreement and external-only payments.
- Eight Owner-facing AI workflows are mandatory backend integrations; full BuildZync has 14 AI capabilities. Conditional owner-link private project feature requires secure approved Owner UX before enablement.

## Truthful technical maturity
**Final design/reference artifact, not compiled working Flutter code.** No test scenarios executed, no live Google/AI provider calls, no EF migrations, no typed OpenAPI completion beyond 10 key system-wide operations, no device/production security attestation. Resolve missing DTOs, mobile app policy and safe Owner-link flow prior to production.
