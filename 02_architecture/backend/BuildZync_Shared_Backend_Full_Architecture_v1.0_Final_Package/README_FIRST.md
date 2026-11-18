# BuildZync Shared Backend Architecture v1.0 — Final Design Reference

**Prepared:** 17 November 2026. **Status:** Complete architecture-document handover; NOT an implemented/backend-tested system.

## Main deliverables

- `BuildZync_Shared_Backend_Full_Technical_Architecture_v1.0_Final_Design.md` — full editable architecture specification (includes 98-table source inventory, API counts, 14 AI capabilities, security, workflows, decisions, tests).
- `.docx` — editable architecture handover.
- `.pdf` — formatted read-only edition.
- `Diagrams/` — six original diagrams (`.png`, `.svg`, `.dot` sources).
- `Registers/` — unchanged v2.4 API/OpenAPI and v3.2 DB source registers; added architecture acceptance/ownership/decision lists.

## Source-backed baseline

- 3 clients (Owner Flutter, Contractor+Supervisor Angular, Admin Angular), 1 shared C# ASP.NET Core backend.
- Database v3.2: 98 proposed tables, 1,180 dictionary columns, 292 declared FK references; 39 proposed financial migration column occurrences.
- API v2.4: 271 unique method/path pairs, 14 modules; 10 typed key operations, 261 remaining provisional DTOs.
- Mandatory real Google OIDC login/sign-up for Owner and Contractor, Admin MFA separate; 14 AI capabilities covered with 3 conditional feature gates; whole-LKR→minor-unit contract approval OPEN.

## Engineering acceptance warning

No ASP.NET project was compiled, no EF migrations run, no Google/AI provider called, no secrets/hosting selected, and no E2E/security/load tests executed. All source-conflicting policy decisions are in `Registers/Architecture_Open_Decisions.csv` and Appendix D. Complete the 261 DTO schemas and approval gates before declaring the backend implementation-ready.
