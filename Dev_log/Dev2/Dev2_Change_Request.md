# Dev2 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| **2026-11-19** | Retarget entire `buildzync-backend-dotnet` solution from `net10.0` → **`net8.0`** (all src + test csproj; remove net10 OpenApi package; add `global.json` roll-forward) | **Dev1** (foundation owner), Dev2 | Team/.NET 8 only — shared TFM for all backend work | **PENDING Dev1 ACK** — already implemented & pushed on `origin/dev2` @ `7b8f2b6`; still needs Dev1 formal ACK + PR into `develop` |
| **2026-11-19** | Added Dev2 Active/Admin provisional DTO + skeleton routes under `/v1/active` and `/v1/admin` (M0-08/09) | Dev4, Dev6, Dev7 (consumers); Dev1 (composition review) | Handoff shapes for Active/Admin; **not frozen** OpenAPI; 501 until feature contracts typed | **PENDING review** — on `origin/dev2` @ `7b8f2b6`; **PR NOT_CREATED** |
| **2026-11-19** | Synthetic ACTIVE fixture + fake read client (M0-10) for Auth-independent unit tests | Dev1 (must not treat as live Auth), Dev4/Dev6/Dev7 (test consumers) | Unblocks domain/projection tests without Auth/DB | **On `origin/dev2`** — explicitly **not** production Auth / not ACTIVE activation bypass |
