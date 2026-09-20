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

## Intern App (Flutter) — Sprint 1: Authentication

**Date:** September 05, 2026

**Goal:** Implement the intern login flow, including the mandatory first-login password reset, with real JWT-backed authentication against the Spring Boot backend.

### What was done

- Built the auth data layer: `AuthResponse` model, `AuthRepository` (login + set-password API calls via Dio).
- Set up `DioClient` with a base URL pointed at the dev machine's LAN IP (testing on a physical Android device, so `localhost`/`10.0.2.2` don't apply) and an interceptor that auto-attaches the stored JWT as a Bearer token on every outgoing request.
- Modeled auth state with a Riverpod `StateNotifier` (`AuthNotifier` + `AuthState`) covering `initial`, `loading`, `authenticated`, `needsPasswordReset`, and `error` statuses — chosen over a plain service class since auth involves multiple related fields (status, error message, pending email) changing together, plus actions (`login()`, `setPassword()`) driving those changes.
- Discovered the backend's `LoginResponse` only returns `token` and `role` — the `firstLogin` flag is embedded inside the JWT's claims, not the response body. Added `jwt_decoder` to decode the JWT client-side (decode-only, no verification needed since the client never needs to trust the claims cryptographically — just read them) and branch the login flow based on the `firstLogin` claim.
- Built the **Login screen** — email/password fields, inline error display, loading state on the button, matching the dark theme mockup.
- Built the **Set New Password screen** — live password requirement checklist (8+ characters, one number, one special character) driven by getters that re-evaluate on every keystroke, confirm-password matching, and a disabled submit button until all conditions are met.
- Wired the splash screen's stubbed auth check to a real `hasValidToken()` call against secure storage, routing to Login when no token exists.
- Fixed a 403 on `/api/intern/set-password` — required attaching the first-login JWT (issued even though `firstLogin: true`) as the Bearer token when calling the set-password endpoint, since the endpoint expects an authenticated request rather than being fully public.

### Git

- Commit: `feat(intern-app): implement login and first-login password reset flow with JWT auth`

### Status

Sprint 1 complete. Full auth flow — login, first-login detection, password reset, token persistence — tested end-to-end on a physical Android device against the live backend.

## Intern App (Flutter) — Sprint 2: Home Screen

**Date:** September 06, 2026

**Goal:** Build the Home screen — greeting, current internship overview, task summary, and report/certificate status teasers — wired to live backend data.

### What was done

- Mapped out the full data dependency chain needed for Home, since no single endpoint returns everything the screen needs:
  1. `GET /intern/me` → intern's name (for the greeting)
  2. `GET /enrollment/me` → list of enrollments; active one selected by `status == ONGOING`
  3. `GET /internship/{internshipId}/detail` → internship title, domain, company name, start/end dates
  4. `GET /task/summary?enrollmentId={id}` → task counts (total, pending, in progress, submitted, completed)
- Built typed models for each response (`InternProfile`, `Enrollment`, `InternshipDetail`, `TaskSummary`) plus a combined `HomeData` wrapper bundling all four for the UI layer.
- Built `HomeRepository`, chaining all four calls sequentially into one `fetchHomeData()` method.
- Modeled Home's state with Riverpod's `FutureProvider` rather than a `StateNotifier` — appropriate here since Home is a one-shot "fetch and display" case with no user-triggered mutations, unlike auth's login/reset actions. `FutureProvider` gives automatic loading/error/data states via `AsyncValue.when()`.
- Built the **Home screen** UI: personalized greeting with time-of-day logic (morning/afternoon/evening) and initials avatar, current internship card (title, company, domain, status pill, date range), a 3-box task summary row (Total/Done/Pending), and teaser cards for Performance Report and Certificate (both showing "not yet available" states, matching the mockup's default state for an ongoing internship).
- Added pull-to-refresh via `RefreshIndicator` tied to `ref.refresh(homeDataProvider.future)`.
- Added `intl` package for date formatting (`dd MMM yyyy`, matching the mockup's date style).

### Bug fixed

- App got stuck on the splash screen after Sprint 1's auth wiring — root cause was a leftover commented-out `Navigator.pushReplacement` call in `_checkAuthAndNavigate()` for the "valid token" branch (placeholder from before Home screen existed). Uncommented once `HomeScreen` was built, fixing the navigation.

### Git

- Commit: `feat(intern-app): add home screen with internship card, intern details and task summary`

### Status

Sprint 2 complete. Home screen live and tested end-to-end against the backend on a physical Android device.

## Intern App (Flutter) — Sprint 3: Tasks & Bottom Navigation

**Date:** September 10, 2026

**Goal:** Build the Tasks list (with status filters) and Task Detail screens, including the intern-side task status transitions, and wire up persistent bottom navigation across the app.

### What was done

- Confirmed backend's task status state machine: `PENDING → IN_PROGRESS → SUBMITTED` (intern-driven), with `SUBMITTED`/`COMPLETED` terminal from the intern's side — only the company/mentor can move a task out of `SUBMITTED`. Modeled this explicitly in the UI rather than a generic "mark complete" action.
- Built `Task` model with an enum-based `TaskStatus` and dedicated string conversion functions (`taskStatusFromString`/`taskStatusToApiString`) to bridge Dart enum naming against the backend's `SCREAMING_CASE` JSON values.
- Built `TaskRepository` (list, detail, status update via `PATCH /task/{id}/status`) and Riverpod providers: `tasksListProvider` (`FutureProvider`, fetch-and-display) and `taskFilterProvider` (`StateProvider`, simple selected-tab state).
- Built **Tasks list screen** — horizontal filter chips (All / In Progress / Submitted / Complete), task cards with status badges, pull-to-refresh.
- Built **Task Detail screen** — status-aware action area: "Start task" button for `PENDING`, "Submit task" (amber CTA) for `IN_PROGRESS` with a submission-lock warning, "Awaiting review" state for `SUBMITTED`, "Completed" state for `COMPLETED`. Uses local screen state (not a global provider) since task detail is scoped to one `taskId` at a time.
- Added a **mentor feedback card** (star rating out of 10 + review note, centered card design) shown on completed/reviewed tasks, replacing plain key-value rows for a more visual presentation.
- After a status update, `ref.invalidate(tasksListProvider)` is called so the list screen refetches fresh data next time it's viewed, rather than showing stale status.
- Built **`MainNavShell`** — persistent bottom navigation (Home / Tasks / Report / Cert) using `IndexedStack` so switching tabs doesn't destroy and rebuild screens (preserves already-loaded data, avoids refetch flicker). Report and Certificate tabs currently show placeholder screens pending Sprints 4–5.
- Updated Login and Splash navigation targets to route into `MainNavShell` instead of directly to `HomeScreen`.

### Git

- Commit: `feat(intern-app): add tasks list/detail screens, bottom nav shell, mentor feedback card`

### Status

Sprint 3 complete and tested end-to-end on physical device — task list, filters, detail view, status transitions, and mentor feedback display all working.