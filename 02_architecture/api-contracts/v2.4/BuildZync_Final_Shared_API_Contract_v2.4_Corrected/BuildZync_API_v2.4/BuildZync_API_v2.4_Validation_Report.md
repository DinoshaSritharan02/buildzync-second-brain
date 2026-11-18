# API v2.4 — Static Validation and Delta Report

- Source v2.3 endpoint register: **264** rows, unique method/path.
- Preserved: **264**, added mandatory Google OIDC: **7**, resulting unique methods: **271**.
- Release state: **264 core**, **4 private-link gated**, **3 AI-extension gated**.
- Modules: **14**; all three apps plus shared backend included.
- Request/response summary money names mechanically reconciled in **15 endpoint rows**, based on v3.2 naming. **Only documented field-name occurrences are changed; no claim of exhaustive DTO field correctness.**
- OpenAPI: **271** route/security objects parsed successfully; **10** key flows use typed schemas; remaining operations use `ProvisionalPayload` and are **not ready for safe client generation**.
- Google OIDC: `user_external_identities` issuer+sub key, existing account linking cannot merge by email, pending onboarding and separate business verification.
- LKR minor-unit transport: decimal string; original v2.3 whole LKR source is incompatible. Exact tax/rounding policy remains OPEN.
- AI: 14 planned; 3 conditional remain feature gated. Custom ML.NET training optional.
- Source validation only: **no code/build/EF migration/staging/penetration/E2E tests executed**.
