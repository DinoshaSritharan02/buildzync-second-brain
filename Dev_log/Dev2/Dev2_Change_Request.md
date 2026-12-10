# Dev2 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| **2026-11-19** | Retarget solution `net10.0` → **`net8.0`** | **Dev1**, Dev2 | Temporary Dev2 TFM pin | **SUPERSEDED 2026-11-22** — `develop` is .NET 10; `dev2` merged develop and retargeted to **net10.0** / SDK 10.0.404 |
| **2026-11-19** | Active/Admin provisional DTO + `/v1/active` + `/v1/admin` skeletons (M0-08/09) | Dev4, Dev6, Dev7; Dev1 composition | Real Active/Admin HTTP routes, contracts, and auth integrated and merged to `develop` | **COMPLETED / MERGED** (`develop` `#41`–`#63`, `#66`) |
| **2026-11-19** | Synthetic ACTIVE fixture + fake read client (M0-10) | Dev1, Dev4/Dev6/Dev7 test consumers | Auth-independent tests & test fixtures finalized alongside real JWT auth on `develop` | **COMPLETED / MERGED** (`develop` `#41`–`#66`) |
| **2026-11-22** | Align Procurement with develop EF entities + Dev2 `*Behavior` records | Dev1 (schema/EF owner), Dev2 | Post-merge compile break: Dev2 Guid records vs develop string EF configs | **Resolved & Merged on `develop`** (`#41`–`#63`) |
| **2026-11-25** | Publish provisional Active/Admin HTTP surface (role paths under `/v1/contractor\|owner\|supervisor\|projects\|files\|admin`) for Dev4/Dev6 handoff testing | Dev4, Dev6, Dev7; Dev1 Auth later | Full Active Project and Admin HTTP surface integrated with Dev1 auth/PG and cross-app frontends | **COMPLETED / MERGED** (`develop` `#41`–`#66`, `#81`, `#82`) |
| **2026-11-26** | Merge `develop` Identity/session work into `dev2` while keeping Dev2 Active/Admin HTTP | Dev1 (session/M1), Dev2 | PR #32 add/add conflicts on shared endpoint filenames | **Resolved on `origin/dev2` @ `fd51151`** — kept Dev2 HTTP; absorbed develop session surface; API build green |
