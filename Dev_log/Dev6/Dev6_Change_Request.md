# Dev6 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| 25 Nov 2026 | Added non-breaking theme token aliases (`radius8 = radiusMd`, `radius12 = radiusLg`, `successGreen = emerald`, `slateNeutral = Color(0xFF64748B)`) in `app_tokens.dart` and `FinancialUtils.formatLkrMinor` utility | Dev5 (UI Foundation) | Required by M6-18 presentation components and prototype styling parity without mutating existing Dev5 design tokens. | Non-breaking / Compatibility aliases |
