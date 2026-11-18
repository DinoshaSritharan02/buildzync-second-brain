# BuildZync Admin Angular Architecture v1.0 — Final Design Handover

Main source: `BuildZync_Platform_Admin_Angular_Full_Technical_Architecture_v1.0_Final_Design.md`. Additional editable DOCX and PDF editions are included.

## Explicit scope
- Admin standalone Angular 22.1; 9 screens / 35 use cases.
- Shared C# API v2.4 has 271 total routes, 31 directly PlatformAdmin scoped.
- Database v3.2 has 98 proposed tables.
- Admin real credential + MFA; **NO** Google social login for Admin. Owner/Contractor mandatory Google sign-in remains outside this web app.
- Exact UI approved; admin project private/financial/contact fields removed from backend projections.

## Existing engineering gaps
- 13 candidate contract/policy gaps are tracked under Registers/Admin_API_Gap_Register.csv. Unregistered paths are **not** approved current API endpoints.
- API v2.4 has only 10 fully typed DTO operations across the entire system; Admin DTO maturity remains to be completed.
- No Angular app, backend migration, real MFA integration, or E2E tests were run in producing this architecture specification.

## Source precedence
1. Master BRD v2.2, Admin URS v2.2, corrected Admin UI handover v2.1.
2. Shared Backend Architecture v1.0, API v2.4, Database v3.2.
3. Combined Angular prototype ZIP — static design and migration reference only.

## Package
- Main Markdown + DOCX + PDF
- 6 diagrams (`.dot` editable, `.svg`, `.png`)
- Admin exact API register, 35-UC mapping, 13-gap register, source + extra security tests, architecture ADRs
- SHA256SUMS.txt
