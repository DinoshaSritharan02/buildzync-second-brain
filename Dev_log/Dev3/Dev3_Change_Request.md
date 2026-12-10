# Dev3 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| 2026-12-06 | Relocate `Company Profile` & `Settings & Language` to `ContractorShell` sidebar, move `Sign Out` to sidebar footer, and remove topbar profile dropdown | Dev3, Dev4 (Shared `ContractorShell`) | Requested workspace navigation simplification keeping existing `/contractor/profile` and `/contractor/settings` routes & RBAC guards intact (`1b1dbef`) | **COMPLETED** (`DEV1-Final-Testing` `1b1dbef`; `11/11` shell/i18n tests passed, clean `ng build`) |
