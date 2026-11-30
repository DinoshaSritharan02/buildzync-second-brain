# Dev6 — Change Requests

- Shared API, database, authentication, UI foundation அல்லது மற்ற developer-ஐ பாதிக்கும் மாற்றங்களை இங்கே பதிவு செய்யவும்.
- Impacted Dev(s), reason மற்றும் approval/status குறிப்பிடவும்.
- Approval இல்லாமல் shared contract-ஐ மாற்ற வேண்டாம்.

| Date | Requested Change | Affected Dev(s) | Reason / Impact | Status / Approval |
|---|---|---|---|---|
| 25 Nov 2026 | Added non-breaking theme token aliases (`radius8 = radiusMd`, `radius12 = radiusLg`, `successGreen = emerald`, `slateNeutral = Color(0xFF64748B)`) in `app_tokens.dart` and `FinancialUtils.formatLkrMinor` utility | Dev5 (UI Foundation) | Required by M6-18 presentation components and prototype styling parity without mutating existing Dev5 design tokens. | Non-breaking / Compatibility aliases |
| 30 Nov 2026 | `BZ-BUG-DEV2-M5-001`: In `OwnerWorkspaceEndpoints.FlagPublishedTaskIssue`, update `task.Status = "Flagged"` when defect is flagged by Owner to eliminate task status contradiction (`status = 'Accepted'` vs `owner_issue_status = 'Flagged'`). | Dev2 (Backend) | Violates `status_transition_contract.md`. Prevents internal state inconsistency in `project_tasks`. | Pending Dev2 Fix |
| 30 Nov 2026 | `BZ-BUG-DEV2-M5-002`: Emit `TaskDefectEvent` and `TaskStateEvent` in `OwnerWorkspaceEndpoints` (`AcceptPublishedTask` and `FlagPublishedTaskIssue`). | Dev2 (Backend) | Required so `task_defect_events` and `task_state_events` populate, allowing `GetTaskRectificationHistory` to return timeline history instead of empty list. | Pending Dev2 Fix |
| 01 Dec 2026 | `BZ-REC-DEV2-M6-001`: Provide automatic session family rotation/pruning or elevated development limits in `SessionEndpoints.SignInAccount`. | Dev2 (Backend) | Current 5-session family ceiling per user causes HTTP 503 "Session issuance failed" when automated integration test suites create sessions without explicit sign-out. | Recommendation for Review |
