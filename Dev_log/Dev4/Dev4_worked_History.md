# Dev4 — Completed Work History

- Merge / complete ஆன வேலைகளை தேதிவாரியாகச் சேர்க்கவும்.
- PR அல்லது commit reference மற்றும் test result குறிப்பிடவும்.
- Merge/test ஆகாத வேலையை Completed என்று எழுத வேண்டாம்.

| Date | Completed Task | PR / Commit | Tests | Notes |
|---|---|---|---|---|
| **2026-11-19** | **M0-12 — Active PM & Site Supervisor Feature Routes & Components Scaffold** | `feature/m0-dev4-active-projects-scaffold` | **49/49 Unit Tests Passed (100%)** & Clean Production Build (0 Warnings / 0 Errors) | • Established `ProjectsPortfolioComponent` (`CON-SCR-011`) with reactive filter pills (`ALL`, `ACTIVE`, `HANDOVER`, `PRIVATE`), search filter, and 3-column responsive card grid.<br>• Established `ProjectWorkspaceComponent` (`CON-SCR-017` to `CON-SCR-024`) with sticky hero context bar, dual progress bars, and 7 execution workflow tabs (WBS/Tasks, Workforce/Muster, Materials/GRN, Finance, Drawings, Variations, Digital Handover).<br>• Enforced role-based protection: Site Supervisor views are strictly restricted to assigned projects only, with financial KPIs and variation forms completely hidden (Zero Commercial Data).<br>• Strict Clean Architecture & MVVM 4-file structure enforced for all components (`.html`, `.scss`, `.ts`, `.spec.ts`).<br>• Zero modifications made to Dev3-owned shared root router or shells (`app.routes.ts` untouched). |
