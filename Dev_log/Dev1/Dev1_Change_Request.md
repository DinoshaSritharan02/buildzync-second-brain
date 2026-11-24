# Dev1 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| 2026-11-20 | CR-DEV1-01: pgvector Extension & company_ai_doc_chunks Schema Decision | Dev1, Dev2 | Blocked migration of proposed table B13 `company_ai_doc_chunks` because pgvector extension and `vector(1536)` embedding dimension require environment provisioning and formal approval. | OPEN / Pending Decision |
| 2026-11-21 | CR-DEV1-02: Sign-off of M0-17 Shared Contract Review (D1–D13) | Dev1, Dev2, Dev3, Dev5, Dev7 | M0-17 approval matrix decisions (D1–D13) remain unsigned in `docs/m0-17-approval-matrix.md`, including actor context role names, Guid vs string ID conventions, anonymous module route production gating, and live cross-tenant test split. | PENDING_SIGN_OFF |
| 2026-11-21 | CR-DEV1-03: Session Token Issuance & Transport Policy (Cookie vs Bearer) | Dev1, Dev3, Dev5, Dev7 | `SessionProductionGate` is closed. Need approved access/refresh token lifetimes and transport mechanism (HttpOnly SameSite cookies for web vs Authorization Bearer header for mobile) before issuing real JWT credentials. | OPEN / Pending Policy |
| 2026-11-21 | CR-DEV1-04: Admin MFA Channel & Credential Recovery Policy | Dev1, Dev7 | `AdminProductionGate` is closed. Need approved MFA delivery channel (TOTP authenticator app vs SMS/Email OTP) and password recovery policy before admin session issuance. | OPEN / Pending Policy |
| 2026-11-24 | CR-DEV1-05: Onboarding Profile & Firm Registration Contract Freeze | Dev1, Dev3, Dev5 | `OnboardingProductionGate` is closed. Need final schema freeze for Owner Profile and Contractor Firm Registration (CIDA grade, business reg number, location) to expose HTTP routes and EF persistence. | OPEN / Pending Contract Freeze |
| 2026-11-24 | CR-DEV1-06: Pre-Active HTTP Route Freeze for Projects, Tenders & Agreements (M2/M3) | Dev1, Dev3, Dev5 | Dev3 (Contractor Web) and Dev5 (Owner Flutter) currently use synthetic mock fixtures. Dev1 requires frozen OpenAPI v2.4 DTOs for `POST /v1/projects`, `POST /v1/tenders/invitations`, `POST /v1/quotations`, and `POST /v1/agreements` to implement Application handlers and controllers. | OPEN / Ready for Prioritization |
| 2026-11-24 | CR-DEV1-07: Agreement Confirmation Evidence & Signing Legal Policy (M3-09) | Dev1, Dev3, Dev5 | In accordance with `M3-09` and `docs/m0-dev1-handoff.md`, electronic signing and legal confirmation policy must be formally approved before enabling any legally represented e-sign capability in production. | OPEN / Policy Gated |
