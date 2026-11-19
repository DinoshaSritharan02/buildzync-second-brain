# Dev5 — Current Tasks

- இப்போது செய்யும் tasks மற்றும் அடுத்த milestone-க்கான நிலை இங்கே பதிவு செய்யப்படுகிறது.
- Dev6-க்கான Handoff Information கீழே விரிவாகக் கொடுக்கப்பட்டுள்ளது.

| Task / Feature | Status | Branch / PR | Dependency | Test Result | Notes |
|---|---|---|---|---|---|
| **M0-13** — Owner Flutter Foundation, Shell & Design Tokens | **COMPLETED** | `dev5/m0-flutter-foundation` | None | **27/27 Tests Passed (100%)** & Clean Analyze (0 Issues) | Feature-first Clean Architecture, GoRouter, Riverpod, Material 3 ThemeData, Tokens, Formatters, Reusable Widgets |
| **M0-16** — Shared Frontend Contract Alignment | **DEV5 SLICE READY** | `dev5/m0-flutter-foundation` | Dev1 (Backend), Dev3 (Contractor), Dev7 (Admin) | **Passed** (RFC 7807 ProblemDetails + LKR Minor Units + Active Fixture) | Awaiting cross-app integration freeze |
| **M1-06** — Owner Google Auth & Onboarding UI | **Next Up / Ready to Start** | `feature/m1-owner-auth` | Dev1 M1-01 / M1-04 backend endpoints | Not Run | Google OIDC, Language selection, Email/Password, Profile onboarding |

---

## 📢 Handoff Information for Dev 6 (Owner Active Project Workspace & Inspections)

வணக்கம் **Dev 6**, 

உங்களுடைய **M0-14** (Owner Active Project Feature Shell) மற்றும் **M4–M6** (Active Project Workspace, Milestones Inspection, Documents, Finance, Variations, Handover) பணிகளை நீங்கள் உடனடியாகத் தொடங்குவதற்குத் தேவையான அனைத்து Foundation, Shell, Design Tokens, Reusable Components, Child Route Extension Point மற்றும் Synthetic `ACTIVE` Project Fixtures தயார் செய்யப்பட்டுள்ளன.

உங்கள் கவனத்திற்குரிய முக்கிய விபரங்கள்:

### 1. உங்களின் பிரதான பொறுப்பு மற்றும் Route Entry Point
- **விதிமுறை:** Dev 6-ஆகிய நீங்கள் **`lib/app/routes/app_router.dart`** என்ற root router கோப்பைத் திருத்தக் கூடாது.
- உங்களுக்காக பிரத்யேகமாக **`lib/features/workspace/workspace_routes.dart`** உருவாக்கப்பட்டு, root router-ல் இணைக்கப்பட்டுள்ளது.
- உங்கள் அனைத்து புதிய Active Project child routes-ஐயும் **`workspace_routes.dart`** கோப்பிற்குள்ளேயே நீங்கள் சேர்க்கலாம்.
- நீங்கள் உருவாக்க வேண்டிய 5 முக்கிய Owner Tabs (`OWN-SCR-017` முதல் `OWN-SCR-026`):
  1. **Tab 1 — Overview (`/workspace/:projectId/overview`)**:
     - Project Hero Header, Milestones Roadmap, Contractor Card, LKR ஒப்பந்த மதிப்பு.
  2. **Tab 2 — Progress & Inspection (`/workspace/:projectId/progress`)**:
     - PM வெளியிட்ட Task புகைப்படங்கள், AI Visual Pre-Check, Task ஏற்பு அல்லது **Task-linked Flag Issue** (குறைபாடு கொடியிடுதல்).
  3. **Tab 3 — Documents (`/workspace/:projectId/documents`)**:
     - வரைபடப் பதிப்புகள் (Drawing Revisions), ஆவணங்கள் பதிவிறக்கம் & ஏற்பு.
  4. **Tab 4 — Finance & Claims (`/workspace/:projectId/finance`)**:
     - மூன்று பாகக் கோரிக்கைகள் (Base, Variations, Unforeseen), வங்கிப் பரிவர்த்தனை சான்று சமர்ப்பித்தல் (Record-only external payment proof).
  5. **Tab 5 — Actions & Decisions (`/workspace/:projectId/actions`)**:
     - Finish & Material தெரிவுகள் (2–4 curated options), மாறுபாடுகள் (Variations) ஒப்புதல்.

### 2. நீங்கள் பயன்படுத்தக்கூடிய Reusable Components & Helpers
Dev 5 ஏற்கனவே உருவாக்கி 100% test செய்துள்ள கீழ்க்கண்ட UI components-ஐ நீங்கள் நேரடியாக உங்கள் widgets-ல் பயன்படுத்தலாம்:
- **`StatusBadge`** (`lib/shared/widgets/status_badge.dart`):
  - Usage: `StatusBadge(status: project.status)` (Draft, Tender, Active, InProgress, FlaggedIssue போன்றவற்றிற்கு ஏற்ப நிறங்கள் தானாக மாறும்).
- **`DualProgressBar`** (`lib/shared/widgets/dual_progress_bar.dart`):
  - Usage: `DualProgressBar(reportedProgress: p.reportedProgress, acceptedProgress: p.acceptedProgress)`
  - BZ-RULE-FLUTTER-001 விதிகளின்படி PM வெளியிட்ட Reported Progress-ஐயும் Owner ஏற்றுக்கொண்ட Accepted Progress-ஐயும் தனித்தனியாகக் காட்டும்.
- **`BzButton`** (`lib/shared/widgets/bz_button.dart`):
  - Primary, Secondary, Outline, Danger பட்டன்கள் மற்றும் loading indicator.
- **`BzCard`** (`lib/shared/widgets/bz_card.dart`):
  - Standard container card with shadow & border tokens.
- **`BzAppBar`** (`lib/shared/widgets/bz_app_bar.dart`):
  - Branded AppBar with BuildZync Navy background and actions.
- **`Formatters`** (`lib/core/utils/formatters.dart`):
  - `Formatters.formatLkr(cents)`: LKR minor units (சதம் / cents)-ஐ சரியான நாணய வடிவமாக மாற்றும் (எ.கா: `3450000000` -> `LKR 34,500,000.00`).
  - `Formatters.formatLkrCompact(cents)`: பெரிய எண்களைச் சுருக்கமாகக் காட்டும் (எ.கா: `LKR 34.5M`).
  - `Formatters.formatDateShort(date)`: `19 Nov 2026`.

### 3. Design System & Tokens (`lib/shared/theme/app_tokens.dart`)
- அனைத்து standard tokens-உம் தயார்:
  - Colors: `AppTokens.navyPrimary`, `AppTokens.emerald`, `AppTokens.amber`, `AppTokens.constructionOrange`, `AppTokens.dangerRed`, `AppTokens.backgroundLight`.
  - Spacing: `AppTokens.space8`, `AppTokens.space12`, `AppTokens.space16`, `AppTokens.space24`.
  - Radius: `AppTokens.radiusMd` (8.0), `AppTokens.radiusLg` (12.0), `AppTokens.radiusFull`.

### 4. Synthetic `ACTIVE` Project Fixtures (உடனடி சோதனைக்கு)
- Backend API மற்றும் Google Login வருவதற்கு முன்பே நீங்கள் UI மற்றும் Provider சோதனைகளைச் செய்ய `ActiveProjectFixture.colomboVilla` (`lib/mock/fixtures/active_project_fixture.dart`) தயார் செய்யப்பட்டுள்ளது.
- இதில் முழுமையான Milestones, Tasks, மற்றும் Flagged Issue மாதிரித் தரவுகள் உள்ளன.

### 5. Security & Invariant Safeguards
- **In-app Money Transfer கிடையாது:** நீங்கள் உருவாக்கும் Finance screen-ல் வங்கி பரிவர்த்தனை சான்றுகளைப் பதிவு செய்ய மட்டுமே வேண்டும் (Record-only).
- **தனி Snag List உருவாக்கக் கூடாது:** குறைபாடுகள் அனைத்தும் குறிப்பிட்ட பணிக்குரியதாகவே (Task-linked Flag Issue) இருக்க வேண்டும்.
- **PM Published சான்றுகளை மட்டுமே Owner காண வேண்டும்:** Unpublished Supervisor வரைவுத் தகவல்களை Owner DTO-ல் காட்டக்கூடாது.
