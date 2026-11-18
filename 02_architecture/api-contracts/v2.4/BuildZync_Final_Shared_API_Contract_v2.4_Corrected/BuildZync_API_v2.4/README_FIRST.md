# BuildZync — API v2.4 Final Corrected Design Handover

**Date:** 17 November 2026. **Design status:** Source-reconciled technical handover. Not production signed-off.

## What is inside

- Guide: detailed scope, auth/security, HTTP request/response rules, state machines, 14 AI integrations and **271 method/path operations**.
- OpenAPI 3.1: 271 unique operations with security and release metadata; **10 key operations typed**, others have explicitly provisional DTOs.
- CSV register: 271 operations; 264 retained from v2.3 + 7 mandatory Google OIDC/account linking.
- Change CSV: proposed breaking change from whole-LKR to string-encoded integer LKR cents, plus Google ops.
- Examples: sample OIDC/claim/RAG/error JSON.
- Test matrix: 47 designs; **not executed**.
- Markdown + editable Word + PDF review edition.

## Critical review gates

1. Mandatory Google Sign-in/Sign-up for Owner & Contractor; Admin remains credentials + mandatory MFA.
2. DB v3.2 money proposal is **minor units**; v2.3 API used whole LKR. Do NOT mix. Tax/rounding/migration sign-off required.
3. Private project linking and three extra AI features remain gated; not accidentally dropped from the design.
4. 271 route/security descriptions do **not** equal 271 fully typed production-ready DTO contracts. Remaining schemas require implementation review.
5. No ASP.NET controllers, EF migrations, provider integrations or security tests were run while preparing this handover.
