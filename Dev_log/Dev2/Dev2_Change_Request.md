# Dev2 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| **2026-11-19** | Retarget solution `net10.0` → **`net8.0`** | **Dev1**, Dev2 | Temporary Dev2 TFM pin | **SUPERSEDED 2026-11-22** — `develop` is .NET 10; `dev2` merged develop and retargeted to **net10.0** / SDK 10.0.404 |
| **2026-11-19** | Active/Admin provisional DTO + `/v1/active` + `/v1/admin` skeletons (M0-08/09) | Dev4, Dev6, Dev7; Dev1 composition | Handoff shapes; **not frozen**; 501 until typed | **On `origin/dev2` @ `2bede01`** — included in PR `dev2` → `develop` |
| **2026-11-19** | Synthetic ACTIVE fixture + fake read client (M0-10) | Dev1, Dev4/Dev6/Dev7 test consumers | Auth-independent tests only | **On `origin/dev2`** — **not** production Auth / not ACTIVE bypass |
| **2026-11-22** | Align Procurement with develop EF entities + Dev2 `*Behavior` records | Dev1 (schema/EF owner), Dev2 | Post-merge compile break: Dev2 Guid records vs develop string EF configs | **Resolved on `origin/dev2` @ `2bede01`** — keep both layers (not duplicates); full test **293/293** |
