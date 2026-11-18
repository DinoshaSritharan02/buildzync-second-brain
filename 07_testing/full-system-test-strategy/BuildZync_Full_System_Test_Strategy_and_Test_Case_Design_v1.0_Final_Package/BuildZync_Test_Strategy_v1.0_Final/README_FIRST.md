# README FIRST — BuildZync Full System Test Strategy & Test Case Design v1.0

**Document date:** 2026-11-17 | **Status:** FINAL DESIGN REFERENCE — NOT EXECUTED.

## Main deliverables
- `BuildZync_Full_System_Test_Strategy_and_Case_Design_v1.0_Final.pdf` — 11-page cross-system test strategy.
- `BuildZync_Full_System_Test_Strategy_and_Case_Design_v1.0_Final.md` — full editable technical content, including structured tables and diagram references.
- `BuildZync_Full_System_Test_Strategy_and_Case_Design_v1.0_Final.docx` — editable print edition with labelled record blocks.
- `BuildZync_Detailed_Test_Casebook_233_Cases_v1.0_Final.pdf` — full 233-case test design book (96 pages).
- `BuildZync_Detailed_Test_Casebook_233_Cases_v1.0_Final.md` — full casebook source.
- `BuildZync_Detailed_Test_Casebook_233_Cases_v1.0_Final.docx` — editable detailed casebook.
- `BuildZync_QA_Testing_Diagram_Atlas_v1.0_Final.pdf` — 5 vector diagrams.

## Registers
- 01 — 355 preserved source test rows (6 source families, overlap expected).
- 02 — 271 API method/path obligations. NOT 271 executed tests.
- 03 — 141 UI use case to API test-trace records.
- 04 — 98 NFR acceptance test designs.
- 05 — 15 SLO target proposals, currently OPEN.
- 06 — 58 current frontend API/policy gap entries (Owner 24, Contractor 21, Admin 13).
- 07 — 233 curated detailed executable-style designs, including 20 newly proposed E2E cases.
- 08 — summary baseline/evidence register.

## Important test execution caveats
- All test statuses are **NOT EXECUTED**. No UI/backend deployment or infrastructure was tested here.
- API Contract v2.4 documents 271 registered operations but has only 10 fully typed key DTO schemas. Operations not typed must be labelled BLOCKED for certified contract testing.
- The 355 source case rows and 233 detailed cases overlap; do not add them to claim 588 independent verified tests.
- Numeric performance/availability and RPO/RTO targets have not been approved as SLA.
- Hosting/AI/SMS/push/CI providers are OPEN; vendor-specific integration tests require selection and sandbox credentials.
- `*.dot` files in Diagrams can be edited using Graphviz. SVG/PDF are scalable vector editions.
- CSV execution/defect/approval templates are empty by design and require real evidence after implementation.

## Source baseline
BuildZync Master BRD v2.2; Owner, Contractor, Admin URS v2.2; corrected UI/UX handovers v2.1; Backend/3 frontend architectures v1.0; API Contract v2.4; Database/ER v3.2; NFR v1.0; DFD v1.0; Technology Stack v1.0.

**Do not treat a completed document as proof of an executed or passing software test.**
