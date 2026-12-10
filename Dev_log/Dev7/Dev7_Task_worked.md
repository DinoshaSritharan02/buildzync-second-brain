# Dev7 — Current Tasks

- இப்போது செய்யும் tasks மட்டும் இங்கே update செய்யவும்.
- Status, branch, dependency மற்றும் test result-ஐ சுருக்கமாக எழுதவும்.
- முடிந்த task-ஐ History file-க்கு மாற்றவும்.

| Task / Feature | Status | Branch / PR | Dependency | Test Result |
|---|---|---|---|---|
| M0-15 & M0-16: Admin Angular Foundation & Shared RFC 9457 / LKR Contracts (`buildzync-web-admin`) | **COMPLETED (Merged to `develop`)** | `develop` (`ede0e40` / `#1`, `19e1dfb` / `#4`, `4ab5d8b` / `#5`) | None | `ng test --watch=false`: 15 files / 26 passed; `ng build`: 0 errors, 0 warnings |
| M1-07 & M1-10: Admin Login/MFA UI, Protected Routes, Session Expiry & Live Backend Integration (`ADM-SCR-001`) | **COMPLETED (Merged to `develop`)** | `develop` (`485b8bd`, `0216a54` / `#7`, `ff0c1e4` / `#20`, `#22`) | None | `ng test --watch=false`: 24 files / 75 passed (on `0216a54`); live Render API config & auth/status fixes merged (`#20`) |
| M7-07 & M7-10: Admin Business Verification Queue, Evidence Preview, Checklist, Decisions & Live Backend Integration (`ADM-SCR-006`) | **COMPLETED (Merged to `develop`)** | `develop` (`c4f144b` / `#6`, `0216a54` / `#7`, `ff0c1e4` / `#20`, `#22`) | None | Included in 24 files / 75 passed (`25` M7-07 + `5` routing specs on `0216a54`); backend verification auto-create & `/v1/admin/audit-logs` route fixes merged |
| M7-08 & M7-09: Admin Dashboard, Users, Organisations, Projects Oversight, Notifications, Audit Logs, Platform Settings & Cloudflare Deploy Setup (`ADM-SCR-002..009`) | **COMPLETED (Merged to `develop`)** | `develop` (`a8a3d43` / `#8`, `1de55dc` / `#9`, `b1d792b` / `#10`, `b0f2a01` / `#18`, `ff0c1e4` / `#20`, `#22`) | None | Merged into `buildzync-web-admin` `develop` (`#8`–`#22`); backend `Domain.Tests`: `336/336` verified (`088fbfc` / `#64`); no active Dev7 tasks remain |
