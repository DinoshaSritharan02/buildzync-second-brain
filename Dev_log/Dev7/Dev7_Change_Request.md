# Dev7 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| 2026-11-22 | Freeze M7-02 Business Verification endpoints & DTOs (`GAP-ADM-04/05/06`, `/v1/admin/verification-queue` vs `/v1/admin/verification-submissions`, `PATCH .../checklist` for `CHK-BRN`/`CHK-CIDA`/`CHK-TAX`/`CHK-ID`, `If-Match` `rowVersion` optimistic concurrency header, short-lived evidence preview grant response, appeal review DTOs, and audited `GAP-ADM-02` CSV export endpoint) | `Dev2`, `Dev7` | Needed so `HttpVerificationRepository` (`buildzync-web-admin`) transitions from `PROVISIONAL` contracts to authoritative `M7-10` integration without runtime schema/route mismatches. | **COMPLETED / MERGED** (`buildzync-web-admin` `#6`–`#20` & `buildzync-backend-dotnet` `#41`–`#78`) |
| 2026-11-22 | Add direct `isDevMode()` check alongside `ADMIN_ALLOW_MOCK_ADAPTERS` in shared `MockAdminGovernanceAdapter` | `Dev7` (M0 Shared Adapter) | Brings `MockAdminGovernanceAdapter` into parity with `MockAdminAuthAdapter` and `MockVerificationRepository` so DI overrides of `ADMIN_ALLOW_MOCK_ADAPTERS` cannot enable mocks in production builds. | **COMPLETED / MERGED** (`buildzync-web-admin` `#8`–`#20`) |
