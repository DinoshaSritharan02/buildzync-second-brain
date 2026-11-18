# BuildZync UI Prototypes & Assets Reference

> **NON-PRODUCTION REFERENCE:** These are partial UI
> source snapshots, not verified standalone applications.
> Authentication, OTP/MFA, passwords, sessions, invitations,
> and backend operations may be simulated.
> Never use mock credentials, mock authorization, or
> temporary-password logic in production.
> Dev7 owns the independent Admin Angular application;
> admin screens here are visual references only.
> Publishing fonts and images requires asset-rights review.


**Purpose:** Non-production UI reference collection for human developers and AI coding agents.  
Contains only the visual screens, widgets, design tokens, styling, routing, and graphic assets. Non-UI boilerplate (tests, build artifacts, node_modules) is deliberately omitted to prevent context bloat.

---

## 1. Directory Structure

```text
prototypes/
│
├── flutter-owner-ui/                  # Project Owner Mobile App (Flutter Material 3)
│   ├── lib/
│   │   ├── app/                      # App router & entry
│   │   ├── core/                     # Design tokens: palette, typography, dimensions
│   │   ├── data/                     # UI data models
│   │   ├── features/                 # 33 UI Screens (Auth, Explore, Projects, Tenders, Workspace, Finance, Decisions, Handover)
│   │   └── shared/                   # Reusable UI widgets, cards, bottom sheets
│   ├── assets/                       # Brand logos, fonts, building images
│   └── pubspec.yaml                  # Asset registrations & Flutter packages
│
└── angular-contractor-ui/             # Contractor Web & Scoped Supervisor Portal (Angular Standalone)
    ├── src/
    │   ├── app/
    │   │   ├── features/             # Contractor PM, Supervisor Desk & Admin UI components
    │   │   ├── layouts/              # Header, sidebar, navigation shells
    │   │   ├── shared/               # Shared UI components, modals, metric cards
    │   │   └── app.routes.ts         # Navigation routes
    │   └── styles/                   # Design system CSS styles, theme variables
    └── assets/                       # Public brand logo, fonts, hero imagery
```

---

## 2. Usage Guide for AI Coding Agents

When tasked with implementing or styling a frontend screen:
1. **For Flutter Owner Mobile tickets (Dev5 / Dev6):**
   - Reference `flutter-owner-ui/lib/features/<feature>/` for the visual screen layout.
   - Reference `flutter-owner-ui/lib/core/` for color hex codes, button styles, and padding.
   - Reference `flutter-owner-ui/assets/` for image assets.
2. **For Angular Contractor/Supervisor tickets (Dev3 / Dev4):**
   - Reference `angular-contractor-ui/src/app/features/<feature>/` for HTML templates and component logic.
   - Reference `angular-contractor-ui/src/app/layouts/` for navigation layout.
   - Reference `angular-contractor-ui/src/styles/` for CSS classes and theme tokens.
   - Reference `angular-contractor-ui/assets/` for image assets.
