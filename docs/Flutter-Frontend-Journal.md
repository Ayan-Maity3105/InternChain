## Intern App (Flutter) — Sprint 0: Project Setup & Theme Foundation

**Date:**  September 01, 2026

**Goal:** Scaffold the Flutter Intern App inside the InternChain monorepo and establish the visual foundation (theme, folder structure, splash screen) before building actual feature screens.

### What was done

- Created `intern_app/` as a new folder inside the existing monorepo (`backend/`, `company-dashboard/`, `intern-app/`, `docs/`), tracked under the single root `.git` — no separate repo.
- Scaffolded with `flutter create intern_app --org com.internchain --platforms=android,ios`, matching the backend's `com.internchain` package base.
- Chose **Riverpod** for state management (no prior framework bias; picked for compile-time safety and no `BuildContext` dependency over Provider).
- Added core packages: `flutter_riverpod`, `dio` (networking, mirrors Axios pattern on web), `flutter_secure_storage` (JWT storage), `google_fonts`, `flutter_svg`, `flutter_native_splash`.
- Established feature-based folder structure under `lib/`:
    - `core/` — theme, constants, network, utils
    - `features/` — auth, home, tasks, report, certificate (each with screens/widgets/models as needed)
    - `shared/` — reusable widgets and models across features
- Built the theme foundation from the shared UI/UX design doc's color palette:
    - `app_colors.dart` — Ink Black (#101319) base, Blue Bell (#5195CD) primary, Amber Flame (#FFBA0A) CTA, Scarlet Rush (#D4353A) error, Radioactive Grass (#55D831) success
    - `app_text_styles.dart` — Inter-based type scale (headings, body, labels, badges, stat numbers)
    - `app_theme.dart` — full `ThemeData` wiring colors/text into inputs, buttons, cards, bottom nav, app bar
- Built an animated splash screen (`features/splash/`) — logo fade + scale-in on load, followed by a continuous subtle pulse loop, with a stubbed auth-check hook (`hasValidToken`) and minimum display time (1.8s) to be wired to real token logic in Sprint 1.
- Set up `flutter_native_splash` for the native OS-level splash (matching Ink Black background + logo) shown before the Flutter engine loads.

### Git

- Feature branch: `feature/intern-app-sprint-0`
- Commits (Conventional Commits, code/docs separated):
    - `feat(intern-app): scaffold flutter project with riverpod, dio, secure storage`
    - `feat(intern-app): add app theme, colors, text styles and folder structure`
    - `feat(intern-app): add animated splash screen with logo fade/scale/pulse`

### Status

Sprint 0 complete. Intern App foundation ready — theme, structure, and entry screen in place. Sprint 1 (Auth: Login + Set New Password screens, real JWT check on splash) starts next.