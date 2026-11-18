# BuildZync Contractor + Site Supervisor Angular Architecture — Final Design v1.0

**Primary:** `BuildZync_Main_Contractor_Supervisor_Angular_Full_Technical_Architecture_v1.0_Final_Design.md` plus PDF and editable DOCX editions. Prepared 17 Nov 2026.

## Exact source baseline
- Master BRD v2.2; Contractor URS v2.2; Contractor UI Handover CORRECTED v2.1
- Shared Backend Architecture v1.0; API v2.4; Database v3.2
- Historical 59-page Contractor Architecture PDF v2.1; buildzync-web.zip static prototype only

## Architecture scope
- **One Contractor Angular app** (PM and restricted Site Supervisor), **separate Admin Angular app**, shared C# ASP.NET Core backend.
- **31** canonical `CON-SCR` screen references, **58** source `CON-UC` use cases, **15** E2E journeys.
- **271** registered system API operations, **117** directly scoped PM/Supervisor (97+20). Shared routes are additional. Only **10** full typed OpenAPI key operations system-wide; the rest need DTO completion.
- **98** database v3.2 proposed tables, not EF migrations. Money minor-unit policy needs finance sign-off.
- Real Google Sign-in for Contractor mandatory; Supervisor invite only. Engineer and private project Owner linking are designed but gated until secure workflow/roles approved.
- Contractor AI Vault/RAG/BOQ, voice logs, translate, vision and 3 proposed alert workflows are covered. Full BuildZync has **14 AI capabilities**.

## Deliverables
- Main technical guide: Markdown, DOCX, PDF.
- `Diagrams/`: **7** design diagrams in editable DOT plus PNG/SVG.
- `Registers/Contractor_31_Screen_Inventory.csv`: all current screens.
- `Registers/Contractor_58_UC_to_API_v2.4_Traceability.csv`: 58 original actions/acceptance requirements and exact registered API candidate methods/paths.
- `Registers/Contractor_API_v2.4_Exact_Scoped_Operations.csv`: 117 exact PM/Supervisor rows.
- `Registers/Contractor_15_E2E_Workflows.csv`: 15 source workflow names.
- `Registers/Contractor_AI_Integration_to_UI_API_Matrix.csv`: AI UI/API/human approval boundary.
- `Registers/Contractor_API_Gap_Register.csv`: **21** gaps and dependency resolutions.
- `Registers/Contractor_Acceptance_and_Security_Tests.csv`: 36 source + 22 architecture = **58** tests; NOT EXECUTED.
- `Registers/Contractor_Architecture_Decision_Register.csv`: 18 ADRs.
- `Registers/Validation_Report.json` and `SHA256SUMS.txt`.

## Critical caveat
This is a **final design/reference document**, not compiled working Angular code or production certification. Completing provisional API DTOs, Google OIDC integrations, C# API, actual DB migrations, AI provider integration, security/field E2E tests and open policy sign-off is mandatory before production. Do not implement legacy 99-route ideas, standalone Snag List, Supplier login, payment gateway, unapproved Engineer commands, mock Google picker or simulated Owner approval.
