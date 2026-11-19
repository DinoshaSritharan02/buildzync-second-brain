# Dev6 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Owner Active Project (OWN-SCR-017..033), Inspections, Documents, Finance, Variations, மற்றும் Handover பணிகளின் தற்போதைய நிலை:

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M0-14** — Owner Active Project Feature Shell, Repositories & Mock Providers | **IN PROGRESS** | `feature/m0-14-owner-active-shell` | Dev5 Flutter Shell & Foundation (`1cc86d0`) | In Progress | Repository interfaces, MockWorkspaceRepository, workspaceProjectProvider (AsyncValue), Missing-data & Error UI fallbacks |
| **M4-07** — Owner Progress & Milestone Task Inspection UI | **Up Next** | `feature/m4-owner-inspection` | Dev2 Active Project APIs (contracts) / Mock Fixture | Not Run | OWN-SCR-019..020, DualProgressBar, Task-linked Flag Issue, Photo Evidence |
| **M4-10** — Owner Milestone Claim Detail & Bank Proof Upload | **Up Next** | `feature/m4-owner-finance` | Dev2 Active Project APIs (contracts) / Mock Fixture | Not Run | OWN-SCR-023..024, 3-part claim breakdown, Record-only external payment proof |

---

## 📋 M0-14 செயல்பாட்டுத் திட்டம் (Implementation Plan)

### 1. Domain & Data Layer (`lib/features/workspace/domain` & `data`)
- `IWorkspaceRepository`: Contract interface (`getActiveProject(String projectId)`).
- `WorkspaceRepositoryImpl` / `MockWorkspaceRepository`: `ActiveProjectFixture.colomboVilla`-ஐ அடிப்படையாகக் கொண்டு, project ID இல்லை என்றால் `ProjectNotFoundException`-ஐ raise செய்யும் Mock repository implementation.

### 2. State Management Layer (`lib/features/workspace/presentation/providers`)
- `workspaceRepositoryProvider`: Provides `IWorkspaceRepository`.
- `workspaceProjectProvider(projectId)`: Family provider returning `AsyncValue<ActiveProjectModel>`.

### 3. Presentation Layer Integration (`lib/features/workspace/presentation`)
- `ProjectWorkspaceShell`-ஐ `ConsumerStatefulWidget`-ஆக மாற்றி, `workspaceProjectProvider`-இன் `AsyncValue.when(...)` மூலம்:
  - **Loading State:** CircularProgressIndicator / Shimmer placeholder.
  - **Data State:** 5-Tab Active Workspace (`Overview`, `Progress`, `Documents`, `Finance`, `Actions`).
  - **Error / Missing-data State:** Branded fallback card (`Project not found`, Retry button, Go back).

### 4. Verification & Testing (`test/features/workspace/`)
- Mock repository unit test (Success & Missing-data handling).
- Riverpod provider unit test (Loading, Data, and Error state transitions).
- Widget test for `ProjectWorkspaceShell` under valid project ID vs invalid project ID.

