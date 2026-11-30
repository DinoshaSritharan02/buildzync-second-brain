# Dev2 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| **2026-11-19** | Retarget solution `net10.0` → **`net8.0`** | **Dev1**, Dev2 | Temporary Dev2 TFM pin | **SUPERSEDED 2026-11-22** — `develop` is .NET 10; `dev2` merged develop and retargeted to **net10.0** / SDK 10.0.404 |
| **2026-11-19** | Active/Admin provisional DTO + `/v1/active` + `/v1/admin` skeletons (M0-08/09) | Dev4, Dev6, Dev7; Dev1 composition | Handoff shapes; **not frozen**; 501 until typed | **SUPERSEDED in part 2026-11-25** — real Active/Admin HTTP now on `dev2` (synthetic actor); **M0-17 freeze still open**; legacy `/v1/active/...` 501 skeletons retained as placeholders |
| **2026-11-19** | Synthetic ACTIVE fixture + fake read client (M0-10) | Dev1, Dev4/Dev6/Dev7 test consumers | Auth-independent tests only | **Extended 2026-11-25** — synthetic header `X-BuildZync-Synthetic-UserId` drives HTTP ITs; **not** production Auth / not ACTIVE bypass / not M7-11 MFA |
| **2026-11-22** | Align Procurement with develop EF entities + Dev2 `*Behavior` records | Dev1 (schema/EF owner), Dev2 | Post-merge compile break: Dev2 Guid records vs develop string EF configs | **Resolved on `origin/dev2` @ `2bede01`** — keep both layers (not duplicates); full test **293/293** at that tip |
| **2026-11-25** | Publish provisional Active/Admin HTTP surface (role paths under `/v1/contractor|owner|supervisor|projects|files|admin`) for Dev4/Dev6 handoff testing | Dev4, Dev6, Dev7; Dev1 Auth later | Consumers can exercise milestone HTTP with synthetic fixtures; OpenAPI **not** frozen until M0-17 | **Extended 2026-11-26** — tip `f1d3be3` / merge `fd51151`; PR **#32** `dev2` → `develop`; awaiting M0-17 freeze + Dev1 JWT swap; no shared Auth/DB contract change by Dev2 |
| **2026-11-26** | Merge `develop` Identity/session work into `dev2` while keeping Dev2 Active/Admin HTTP | Dev1 (session/M1), Dev2 | PR #32 add/add conflicts on shared endpoint filenames | **Resolved on `origin/dev2` @ `fd51151`** — kept Dev2 HTTP; absorbed develop session surface; API build green |
