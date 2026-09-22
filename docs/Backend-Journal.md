## Sprint 1 — Backend Foundation
### Date: July 19, 2026

- Generated Spring Boot 3.5.x project (Java 21, Maven) via Spring Initializr
- Group: com.internchain, Artifact: backend
- Core dependencies: Web, Data JPA, Security, Validation, MySQL Driver, Lombok, DevTools, Spring Mail
- Manually added: JWT (jjwt), Web3j (blockchain), ZXing (QR), OpenHTMLtoPDF (reports)
- Created domain-based package structure: auth, company, intern, internship, enrollment, task, feedback, report, certificate, audit, security, config, common, exception, util
- Configured application.properties: local MySQL (internchain_db), JPA/Hibernate, JWT secret, mail (placeholder)
- Verified: application starts cleanly, connects to MySQL, no tables created (expected, no entities yet)

**Status:** ✅ Sprint 1 Complete

## Sprint 2: Company Module
### July 25, 2026

- Built: Company entity, CompanySize enum, CompanyRepository (existsByEmail, findByEmail)
- Fixed: industry/companySize were conflated into one field — split correctly; createdAt
  was LocalDate — corrected to LocalDateTime
- Commits: `feat: add Company entity and CompanySize enum`, `feat: add CompanyRepository`,
  `fix: validations on CompanyRegisterRequest`

### July 26, 2026

- Built: DuplicateEmailException class, GlobalExceptionHandler
- Purpose: DuplicateEmailException is thrown when a registration attempt uses an email
  that already exists in the DB. GlobalExceptionHandler centrally catches it (and
  validation failures) and converts them into clean JSON error responses instead of
  raw stack traces.
- Commits: `feat: add DuplicateEmailException`, `feat: add global exception handling
  for duplicate email and validation errors`

### July 29, 2026

- Built: PasswordConfig (BCrypt bean), CompanyService (register logic — uniqueness
  check, password hashing, save, map to response), CompanyController (POST
  /api/company/register endpoint)
- Fixed: CompanyController initially used @RestControllerAdvice instead of
  @RestController + @RequestMapping — corrected; added missing RestController import
- Commits: `feat: add PasswordConfig with BCrypt bean`, `feat: implement company
  registration service`, `feat: add company registration controller endpoint`

### July 30, 2026
- Built: JWT Security infrastructure (JwtUtil, JwtAuthFilter, SecurityConfig) — these
  three files together handle JWT authentication. JwtUtil generates and reads JWTs,
  JwtAuthFilter intercepts incoming requests and extracts/validates the token, and
  SecurityConfig defines which endpoints require authentication vs are public.
- Commits: `feat: add JWT security infrastructure (JwtUtil, JwtAuthFilter, SecurityConfig)`

### July 31, 2026
- Fixed: BackendApplication was nested inside com.internchain.backend instead of
    com.internchain directly — caused Spring Boot's component scan to miss every
    entity/service/controller in sibling packages, so no tables were created and no
    error was shown
- Commits: `fix: move BackendApplication to correct package for component scanning`

### August 1, 2026 — Sprint 2 Closed Out

- Verified in Postman: POST /api/company/register returns 201 with correct response
  shape; duplicate email returns 409; missing/invalid fields return 400 with
  field-level messages
- Verified in MySQL: companies table created correctly, password_hash stores a proper
  BCrypt hash, never plain text
- Commits: (verification only, no new commits — testing confirmed existing code works
  as designed)

### Sprint 2 Retrospective — Company Registration

**Key decisions made**
- Domain-based package structure (per-module folders) over layer-based, for clearer
  module boundaries as the project scales to 9 entities
- EnumType.STRING over ORDINAL for CompanySize — avoids silent data corruption if enum
  order ever changes
- findByEmail returns Optional<Company>, not a raw nullable Company — forces
  null-handling at every call site
- DTOs never expose the entity directly — CompanyResponse deliberately excludes
  passwordHash; CompanyRegisterRequest excludes id
- Uniqueness (duplicate email) enforced at both DB level (unique constraint) and
  service level (explicit check + custom exception) — DB is the safety net, service
  check gives a clean 409 instead of a raw SQL error

**Concepts learned**
- @PrePersist — JPA lifecycle hook for auto-stamping createdAt
- @NoArgsConstructor (required by JPA for entity hydration) vs @AllArgsConstructor
  (useful for DTOs built in one line) — which to use depends on how the object is
  actually constructed in code
- BCrypt vs SHA-256 — BCrypt for passwords (slow, salted, one-way), SHA-256 reserved
  for later use with certificate hashing (fast, deterministic)
- @RestControllerAdvice for centralized exception handling vs @RestController for
  actual endpoints — easy to confuse, learned the difference the hard way
- JWT structure and stateless auth — SessionCreationPolicy.STATELESS, filter chain
  order (JwtAuthFilter before UsernamePasswordAuthenticationFilter)
- Spring Boot component scanning only covers the main class's package and its
  sub-packages — critical structural rule, learned by breaking it

**Problems hit + how they were solved**
- **Problem:** package name typo (com.interchain) caught early during review
- **Problem:** industry/companySize fields conflated into one — split correctly
- **Problem:** createdAt typed as LocalDate instead of LocalDateTime — corrected
- **Problem:** CompanyController used @RestControllerAdvice instead of @RestController
  — wrong annotation entirely, corrected
- **Problem (biggest one):** BackendApplication was nested in com.internchain.backend
  instead of com.internchain — broke component scanning silently (no errors, no
  tables created). Root cause: Spring Boot only scans the main class's own package
  tree. Fixed by moving the file up one level.
- **Problem:** Postman testing initially failed — used https:// instead of http://
  (server has no SSL configured), and had two JSON typos (password as a number
  instead of string, "ccompanySize" misspelled key)

**Endpoints delivered**
| Method | Path | Purpose |
|---|---|---|
| POST | /api/company/register | Register a new company account |

**Postman collection updated:** Yes — Company module folder created with register
endpoint (success case, duplicate email case, validation failure case)

**Status:** ✅ Sprint 2 Complete

## Sprint 3: Auth and Intern Module

### August 04, 2026

- Built: LoginRequest Dto for shared login endpoint
- Purpose: LoginRequest Dto handles the data submitted during the time of login. It is a shared endpoint between the Company and Interns. 
- Commits: `feat: add LoginRequest DTO for shared login endpoint`

### August 05, 2026

- Built: InternEntity, InternRepository, InternDto (InternCreateRequest, SetPasswordRequest) and OtpGenerator for Intern Verification.
- Purpose: InternCreateRequest handles the interns created by the Company while SetPasswordRequest handles the password change request from the interns. OtpGenerator is responsible for generating the one time password sent to the intern for first time login to the InternChain app.
- Fixed: InternLoginRequest was created initially but later realized that it has no use since we don't have separate login request for intern. Both Company and Interns share one login endpoint, the backend then decides who they are who JWT token. (InternLoginRequest was later deleted — see note above)
- Key Decision made: Under the InternEntity, the isFirstLogin is initialized in the OnCreate method annotated with @PrePersist so that isFirstLogin is automatically initialized when a new intern is created by the company.
- Commits: `feat: add Intern entity and InternRespository`, `feat: add Intern Dto - InternCreateRequest, InternLoginRequest, SetPasswordRequest`, `feat: add OtpGenerator for Intern verification`

### August 06, 2026
- Problem: During a merge with main, the frontend-web directory disappeared from
  the main branch (likely caused by a git add . during conflict resolution while
  frontend-web didn't exist locally yet)
- Fixed: Restored frontend-web via git checkout <commit> -- frontend-web, committed,
  and pushed
- Also set up branch workflow going forward: created backend-dev branch, agreed to
  scope git add to specific paths rather than git add ., and always pull main before
  starting work each session
- Commits: `fix: restore frontend-web folder lost during merge conflict resolution`

### August 08, 2026

- Built: EmailService, InternService, InternController, AuthController, DTOs (InternResponse, LoginResponse)
- Purpose: When any intern is being registered by the company, EmailService is responsible for sending the Otp required by the Interns for logging in their account. InternService handles the business logic creating the intern and resetting the password. AuthController handles the request for login endpoints while InternController manages the intern creation endpoints. InternResponse and LoginResponse DTOs are used to send structure response to the user.
- Commits: `feat: add EmailService for sending Otp`, `feat: add InternService and InternResponse Dto`, `feat: add InternController`, `feat: add LoginResponse Dto`, `feat: add AuthController for validating login`

### Sprint 3 Retrospective — Auth and Intern Module

**Key decisions made**
- One shared login endpoint (`/api/auth/login`) instead of separate Company/Intern
  login endpoints — the backend checks the Company table first, then the Intern
  table, and embeds the resolved role in the JWT claims. Keeps the frontend simple
  (one login form, no need to know the account type in advance) and keeps auth logic
  centralized in one place.
- Interns don't self-register — a Company creates the Intern record, the system
  generates and emails a one-time OTP, and the intern's first login uses that OTP as
  their password. `isFirstLogin` (defaulted to `true` inside `@PrePersist`) signals
  the frontend to force a password-reset screen before granting normal access.
- The plaintext OTP is never persisted — only its BCrypt hash is stored in
  `passwordHash`, identical to how a normal password would be stored. Login logic
  doesn't need to know or care whether it's validating an OTP or a real password —
  `passwordEncoder.matches()` works the same either way.
- `companyId` on `Intern` is a plain `Long` FK, not a `@ManyToOne` JPA relationship —
  avoids lazy-loading pitfalls and matches the ER doc's explicit design.
- Deleted `InternLoginRequest` after creating it — realized it duplicated `LoginRequest`
  unnecessarily, since both Company and Intern share one login DTO and one endpoint.

**Concepts learned**
- `SecureRandom` vs `Math.random()` — `SecureRandom` is required for anything
  security-sensitive (OTPs, tokens), since `Math.random()` is predictable enough to
  be guessable.
- `Optional<T>` handling with `.isPresent()` + `.get()`, and why `.isPresent()` must
  come first in an `&&` chain (short-circuit evaluation prevents calling `.get()` on
  an empty Optional).
- `ResponseEntity<?>` — needed when a single endpoint can return genuinely different
  body shapes depending on outcome (a DTO on success, a plain error map on failure).
- `JavaMailSender` — Spring Boot auto-configures this bean purely from
  `spring.mail.*` properties; no manual bean setup required, just correct config
  (Gmail App Password, not the real account password).
- `Map<String, Object>` for JWT claims — needed since claims mix types (String role,
  Long id, Boolean firstLogin); `HashMap` + `.put()` is more practical here than
  `Map.of()` once you're past two or three entries.
- Constructor injection scaling to four dependencies at once (`AuthController`) — same
  pattern as every prior service/controller, just more parameters.
- Git: the difference between a clean merge and a careless `git add .` during conflict
  resolution — the latter can silently drop untracked local folders from the resulting
  commit.

**Problems hit + how they were solved**
- **Problem:** `OtpGenerator` used multiplication (`100000 * random.nextInt(900000)`)
  instead of addition, producing enormous invalid numbers instead of 6-digit OTPs.
  **Fix:** corrected to `100000 + random.nextInt(900000)`.
- **Problem:** `SetPasswordRequest` used `@Min(value = 8)` to validate password length
  — `@Min` validates numeric values, not string length.
  **Fix:** replaced with `@Size(min = 8)`, matching the pattern already used in
  `CompanyRegisterRequest`.
- **Problem:** `InternService.setPassword()` updated the `Intern` object's fields in
  memory but never called `internRepository.save()` — the password change silently
  never persisted to the database, despite the method returning successfully with no
  error.
  **Fix:** added the explicit `save()` call. Caught during end-to-end Postman testing
  (Test 5 — logging in again with the new password would have failed without this fix).
- **Problem:** `InternRepository` had a typo, `existByEmail` instead of `existsByEmail`
  — didn't match Spring Data JPA's recognized method-naming pattern.
  **Fix:** corrected the method name.
- **Problem (biggest one):** while resolving a merge conflict between local and remote
  `main`, Shlok's `frontend-web` folder disappeared from the repository entirely,
  with no explicit deletion commit showing why. Root cause likely a `git add .` run
  during conflict resolution while `frontend-web` didn't exist in the local working
  directory yet — Git staged its absence as though it had been deleted.
  **Fix:** restored the folder via `git checkout <last-good-commit> -- frontend-web`,
  committed, and pushed. Adopted new team practices going forward: always
  `git pull origin main` before starting work, scope `git add` to specific paths
  instead of `git add .`, and use separate `backend-dev`/`frontend-dev` branches with
  PRs into `main` rather than committing directly to `main`.

**Endpoints delivered**

| Method | Path | Auth required | Purpose |
|---|---|---|---|
| POST | /api/auth/login | No (public) | Shared login for Company and Intern, resolves role and returns JWT |
| POST | /api/intern/create | Yes (Company JWT) | Company creates a new intern; OTP emailed |
| POST | /api/intern/set-password | Yes (Intern JWT, from OTP login) | Intern sets their real password on first login |

**Postman collection updated:** Yes — full flow tested end-to-end (Company login →
create intern → OTP login → set password → login with new password), plus edge cases
(wrong password, duplicate intern email, missing auth header on protected endpoint)

**Status:** ✅ Sprint 3 Complete

## Sprint 4: Internship Module

### August 10, 2026

- Built: Internship Entity, InternshipStatus Enum and InternshipRepository
- Commits: `feat: add Internship entity and InternshipStatus enum`, `feat: add InternshipRepository`

### August 12, 2026 - Gap filling for Company and Intern modules (before continuing Internship)

- Identified missing API endpoints across Company and Intern Module.
- Built: CompanyUpdateRequest DTO for handling company profile updates. GET/PATCH /api/company/me, GET /api/intern/me, GET /api/intern,
  GET /api/intern/{id} with ownership check
- Commits: `eat: add CompanyUpdateRequest DTO for handling profile updates`, `feat: add company profile get and update endpoints`, `feat: add intern profile view and company intern listing endpoints`, `feat: add intern profile view at company level`

### August 13, 2026

- Fixed: uncaught RuntimeException from .orElseThrow() calls was propagating through
  Spring Security's filter chain and being converted to 403 Forbidden instead of a
  proper error response, since GlobalExceptionHandler had no catch-all handler for it
- Added ResourceNotFoundException (dedicated exception type) + handler mapping it to
  404, replaced RuntimeException with it across Company, Intern, and Auth modules
- Commits: `fix: return proper 404 for not-found cases instead of 403 via dedicated
  ResourceNotFoundException`

### August 14, 2026

- Built: InternshipCreateRequest, InternshipResponse and InternshipUpdateRequest DTOs. Also added create internship endpoint POST /api/internship/create.
- Commits: `feat: add InternshipCreateRequest, InternshipResponse and InternshipUpdateRequest DTOs for handling data`, `feat: add create internship endpoint`

### August 15, 2026

- Built: Add GET /api/internship/{internshipId} for fetching a particular internship and GET /api/internship for listing all the internship under a particular logged in company.
- Commits: `feat: add Internship get and list-all endpoints`

### August 16, 2026

- Built: InternshipStatusUpdateRequest DTO, updateStatus service method with
  OPEN→ACTIVE→COMPLETED transition validation, PATCH /api/internship/{id}/status endpoint
- Discussed and decided: status updates kept as a separate, narrow endpoint rather than
  a general-purpose field editor — title/domain/dates are excluded from editing since
  they get snapshotted onto Certificates later, and editing them post-enrollment could
  create inconsistencies between live data and already-issued certificates
- Fixed: invalid enum values in request bodies (e.g. "CANCELLED") were surfacing as
  403 Forbidden instead of 400 — added HttpMessageNotReadableException handler, plus a
  generic Exception.class catch-all as a safety net for future unhandled cases
- Noted as blocked-on-Enrollment (Sprint 5): GET /api/internship/{id}/enrollments,
  and richer InternResponse showing current internship/domain/status
- Commits: `feat: add internship status update endpoint with transition validation`,
  `fix: add handlers for malformed request bodies and generic uncaught exceptions`

### Sprint 4 Retrospective — Internship Module

**Key decisions made**
- `companyId` on `Internship` kept as a plain `Long` FK, consistent with `Intern` —
  avoids JPA relationship/lazy-loading complexity, matches the ER doc's explicit
  plain-FK design throughout.
- Status updates (`OPEN → ACTIVE → COMPLETED`) built as a separate, narrow endpoint
  (`PATCH /api/internship/{id}/status`) rather than folded into a general-purpose
  field editor. Title, domain, and dates were deliberately excluded from any edit
  endpoint — these fields get snapshotted onto Certificates later (per the ER doc's
  snapshot design), and allowing them to change after interns have already enrolled
  could create inconsistencies between live internship data and already-issued
  certificates, or mislead interns already committed to the program.
- Cross-field date validation (`endDate` must be after `startDate`) implemented in
  the service layer rather than as a DTO-level annotation, since Bean Validation
  doesn't have a clean built-in way to validate one field against another.
- `companyId` was initially (incorrectly) included as a client-supplied field in
  `InternshipCreateRequest` — caught and removed, since it should only ever be
  resolved from the JWT, never trusted from request input.

**Concepts learned**
- `LocalDate` vs `LocalDateTime` — first entity using `LocalDate` for fields that only
  need a calendar date (`startDate`/`endDate`), no time-of-day component.
- `@NotNull` vs `@NotBlank` — `@NotBlank` only applies to `String`/`CharSequence`
  types; `LocalDate` and other non-string fields need `@NotNull` instead.
- `switch` expressions for state-machine validation — used to enforce legal status
  transitions (`OPEN→ACTIVE`, `ACTIVE→COMPLETED`), with unreachable/terminal states
  explicitly returning `false`.
- `HttpMessageNotReadableException` — thrown when Jackson fails to deserialize a
  request body (e.g. an invalid enum value like `"CANCELLED"`); occurs before
  `@Valid` even runs, since the object can't be constructed at all.
- Uncaught exceptions escaping through Spring Security's filter chain get converted
  to a misleading `403 Forbidden` by `ExceptionTranslationFilter`, regardless of
  their actual nature — applies to any unhandled exception type, not just
  authentication/authorization failures.
- Generic `Exception.class` catch-all handlers as a safety net for unanticipated
  error cases, layered alongside more specific handlers (Spring resolves to the most
  specific match automatically).
- Backend error messages are just data to the frontend — the frontend independently
  decides whether to display them as-is, remap them, or suppress them entirely
  (particularly relevant for generic/security-sensitive messages).

**Problems hit + how they were solved**
- **Problem:** `InternshipCreateRequest` included a client-supplied `companyId` field
  with `@NotBlank` (invalid on a `Long` type regardless).
  **Fix:** removed the field entirely — `companyId` is resolved from the JWT in the
  controller and passed into the service, never trusted from request input.
- **Problem:** the status-update controller method used `@PostMapping` instead of
  `@PatchMapping`, semantically incorrect for an update operation.
  **Fix:** corrected to `@PatchMapping`, matching the original API planning doc.
- **Problem:** invalid enum values in a request body (e.g. `"CANCELLED"` for
  `InternshipStatus`) surfaced as `403 Forbidden` instead of a proper `400`.
  **Fix:** added a `HttpMessageNotReadableException` handler mapping to `400`, plus a
  generic `Exception.class` catch-all mapping to `500` as a broader safety net —
  discovered this was the same root cause (uncaught exceptions passing through
  Spring Security's filter chain) as an earlier bug from the Auth/Intern module.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/internship/create | Company JWT | Create a new internship program |
| GET | /api/internship | Company JWT | List all internships for the logged-in company |
| GET | /api/internship/{id} | Company JWT | Get one internship's detail, with ownership check |
| PATCH | /api/internship/{id}/status | Company JWT | Update status with transition validation |
| GET | /api/internship/{id}/enrollments | Company JWT | List all enrollments under a specific internship program (added later, once the Enrollment module existed) |

**Note:** `GET /api/internship/{id}/enrollments` was deferred during Sprint 4 itself,
since it depends on `InternshipEnrollment` (built in Sprint 5). Built afterward, once
Enrollment existed — logic lives in `EnrollmentService`, exposed through
`InternshipController` since the URL is scoped under `/api/internship/`.

**Postman collection updated:** Yes — create (success, invalid dates, missing field),
list, get-one (including cross-company ownership test), status update (valid
transitions, invalid/backward transitions, missing status, invalid enum value,
cross-company ownership test)

**Status:** ✅ Sprint 4 Complete

## Sprint 5: Internship Enrollment Module

### August 16, 2026

- Built: InternshipEnrollment Entity, InternshipEnrollmentRepository, EnrollmentStatus Enum for maintaining enrollment lifecycle sets to ONGOING default via @PrePersist, DTOs (EnrollmentCreateRequest and EnrollmentResponse), EnrollmentController for mapping request and EnrollmentService for carrying out business logic. Also created endpoint for adding new enrollment to an existing internship.
- Commits: `feat: add InternshipEnrollment Entity and InternshipEnrollmentRepository`, `feat: add EnrollmentStatus Enum`, `feat: add EnrollmentCreateRequest and EnrollmentResponse DTOs for handling enrollment request and response data`, `feat: add EnrollmentController, EnrollmentService and create enrollment endpoint`

### August 17, 2026

- Built: added endpoint for updating the status of an existing enrollment. 
- Decision made: Status can only be changed from ONGOING to COMPLETED or TERMINATED. It cannot be marked as CERTIFICATE_ISSUED as it will be marked later in Certificate module when the certificate is actually generated. 
- Commits: `feat: add update enrollment status endpoint`

### August 19, 2026

- Built: Add GET /api/enrollment/{id} and GET /api/enrollment/me.
- About: These are fundamental endpoints. The enrollment details view (GET /api/enrollment/{id}) is a dual-role based endpoint while the other endpoint lists all the currently active enrollment of an Intern.
- Commits: `feat: add enrollment detail view (dual-role) and intern enrollment listing endpoints`

### August 20, 2026

- Built: Add GET /api/internship/{internshipId}/enrollments endpoint
- Purpose: This endpoint allows a company to view all the anrollments under a particular internship.
- Commits: `feat: add endpoint to list enrollments under a specific internship`

### Sprint 5 Retrospective — InternshipEnrollment Module

**Key decisions made**
- `InternshipEnrollment` built as the designed anchor entity — no `companyId` field
  of its own; ownership is always resolved indirectly, through the linked `Internship`
  (for Company-side checks) or directly via `internId` (for Intern-side checks).
- Enrollment creation (`POST /api/enrollment`) requires **both** the Intern and the
  Internship to belong to the calling Company — two independent ownership checks —
  preventing a Company from enrolling another company's intern, or enrolling into
  another company's internship program.
- Status transitions restricted to `ONGOING → COMPLETED` and `ONGOING → TERMINATED`
  only. `CERTIFICATE_ISSUED` is explicitly excluded from manual transitions via this
  endpoint — it will only ever be set automatically by the Certificate module once a
  certificate is actually issued (Sprint 8), preventing a Company from falsely
  marking an enrollment as certified without a real certificate existing.
- `GET /api/enrollment/{id}` built as a single dual-role endpoint (Company or Intern)
  rather than two separate endpoints, with ownership logic branching internally based
  on the caller's role — resolved via `Authentication.getAuthorities()`.
- `GET /api/enrollment/me` reuses the existing `GET /api/enrollment/{id}` detail
  endpoint by design — the intern's dashboard lists ongoing enrollments and the
  frontend calls the detail endpoint per selection, rather than defining an arbitrary
  "what counts as THE current enrollment" rule.
- `GET /api/internship/{id}/enrollments` and `GET /api/intern/{id}/enrollments` (the
  latter added slightly later, once a real frontend data-fetching gap was identified)
  both built once this module existed — logic in `EnrollmentService`, exposed via
  the respective owning controllers based on URL namespace.

**Concepts learned**
- Indirect ownership checks — verifying a resource's ownership through a *related*
  entity's `companyId`, rather than a direct field on the resource itself.
- Role resolution from `Authentication.getAuthorities()` using `.anyMatch(...)`.
- `.filter()` on a stream, used ahead of `.map()`, to narrow a list before transforming it.
- Passing the full `Authentication` object into a service method when the service
  itself needs to branch logic based on role.
- Cross-module service dependencies — `EnrollmentService` depends on `InternRepository`,
  `InternshipRepository`, and `CompanyRepository`.

**Problems hit + how they were solved**
- **Problem:** `updateStatus` validated the transition but never called
  `.setStatus(newStatus)` before saving — status silently never changed.
  **Fix:** added the missing call before `.save()`.
- **Problem:** `GET /api/internship/{id}/enrollments` was initially written calling
  the wrong service (`InternService` instead of `EnrollmentService`).
  **Fix:** moved the method to `EnrollmentService`, kept the controller in
  `InternshipController` per URL namespace.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/enrollment | Company JWT | Enroll an intern into an internship, dual ownership validation |
| PATCH | /api/enrollment/{id}/status | Company JWT | Update enrollment status with transition validation |
| GET | /api/enrollment/{id} | Company or Intern JWT | Get enrollment detail, ownership checked per role |
| GET | /api/enrollment/me | Intern JWT | List the intern's own ongoing enrollments |
| GET | /api/internship/{id}/enrollments | Company JWT | List all enrollments under a specific internship |
| GET | /api/intern/{id}/enrollments | Company JWT | List all enrollments for a specific intern |

**Postman collection updated:** Yes — 13+ test cases covering creation, transitions, and dual-role access, plus the two supplementary listing endpoints

**Status:** ✅ Sprint 5 Complete

## Sprint 6: Task Module

### August 23, 2026

- Built: Task Entity, TaskRepository, TaskStatus Enum for task state lifecycle from PENDING → IN_PROGRESS → SUBMITTED → COMPLETED, Task related DTOs, TaskController and TaskService. 
- Commits: `feat: add Task Entity, TaskRepository and TaskStatus Enum`, `feat: add Task module related DTOs for handling data`, `feat: add TaskController and TaskService`

### August 24, 2026

- Built: Created the endpoint where a company can create a task under an enrollment of their internship. Added InvalidStateException to handle the invalid status transition.
- Commits: `feat: add create new task endpoint and InvalidStateException custom handler`

### August 28, 2026

- Built: Task listing endpoints for both company and intern roles (GET /api/task,
  GET /api/task/me), intern-side status update endpoint for the two valid transitions
  (PENDING→IN_PROGRESS, IN_PROGRESS→SUBMITTED), company-side review endpoint to mark
  a SUBMITTED task as COMPLETED with optional rating and review note, task detail
  view with dual-role ownership check (GET /api/task/{id}), and task summary endpoint
  giving total/pending/in-progress/submitted/completed counts for a given enrollment
- Commits: `feat: add task listing endpoints for company and intern roles`,
  `feat: add task update endpoint for intern role for two valid transitions`,
  `feat: add task review endpoint for company to mark tasks completed`,
  `feat: add task detail view with dual-role ownership check`,
  `feat: add endpoint for getting task summary linked to an enrollment`
- Tested: full Task module in Postman — creation (including ONGOING-enrollment
  gate and cross-company rejection), intern-driven transitions (valid + invalid +
  cross-intern rejection), company-driven review (valid + premature-review
  rejection + rating range validation + cross-company rejection), listing
  (company-wide and intern-own), dual-role detail view, and summary counts — all
  passing

### Sprint 6 Retrospective — Task Module

**Key decisions made**
- Task lifecycle deliberately split by role across two separate endpoints rather than
  one shared status-update endpoint: `PATCH /api/task/{id}/status` (Intern-only,
  PENDING→IN_PROGRESS→SUBMITTED) and `PATCH /api/task/{id}/review` (Company-only,
  SUBMITTED→COMPLETED, with optional rating/reviewNote). Matches the ER doc's stated
  4-stage lifecycle with distinct actors at each transition.
- Task creation gated on the parent enrollment being `ONGOING` — cannot assign new
  work to a completed or terminated internship. First use of `InvalidStateException`
  for a "valid request, wrong state" business rule, distinct from ownership failures.
- Ownership checks required walking a multi-hop chain for the first time: Task →
  Enrollment → Internship → companyId (Company side, 3 hops) vs. Task → Enrollment →
  internId (Intern side, 2 hops) — same asymmetry seen in Enrollment's own ownership
  model, now one level deeper.
- Listing "all tasks for a company" required combining data across three tables
  (Internship → Enrollment → Task) with no single query — solved with `.flatMap()`
  chains rather than a custom join query, an acceptable trade-off at this project's
  scale though not how it would be done for a high-traffic production system.
- `GET /api/task/summary` uses `@RequestParam` (query string: `?enrollmentId=`)
  rather than `@PathVariable`, matching its generic/non-resource-specific nature per
  the original API planning doc.

**Concepts learned**
- `.flatMap()` vs `.map()` — `.map()` transforms each stream item into exactly one
  new item; `.flatMap()` transforms each item into a *list* of new items and merges
  all resulting lists into one flat stream, avoiding a "list of lists" result.
- `.count()` as a stream terminal operation — returns how many items passed a
  `.filter()`, without collecting them into a list first.
- Multi-hop ownership verification, generalized — chain length depends on how many
  entities separate the resource from its owner, and isn't always symmetric between
  Company and Intern.
- State-machine validation via `switch` expressions, reinforced a third time
  (Internship, Enrollment, Task) with the same shape each time.

**Problems hit + how they were solved**
- **Problem:** an ownership check in `reviewTask` used `IllegalArgumentException`
  instead of `ResourceNotFoundException` — a copy-paste slip.
  **Fix:** corrected to restore the consistent 404-for-ownership convention.
- **Problem:** the Intern-side status-update controller method was missing `@Valid`
  and `@RequestBody` entirely.
  **Fix:** added both annotations.
- **Problem:** minor method-name typo (`getTaAksForCompany`), cosmetic only.
  **Fix:** corrected during review.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/task | Company JWT | Assign a task to an ONGOING enrollment |
| GET | /api/task | Company JWT | List all tasks across the company's internships |
| GET | /api/task/me | Intern JWT | List the intern's own tasks |
| GET | /api/task/{id} | Company or Intern JWT | Get task detail, dual-role ownership check |
| PATCH | /api/task/{id}/status | Intern JWT | Move task PENDING→IN_PROGRESS or IN_PROGRESS→SUBMITTED |
| PATCH | /api/task/{id}/review | Company JWT | Mark a SUBMITTED task COMPLETED, with optional rating/reviewNote |
| GET | /api/task/summary?enrollmentId= | Company or Intern JWT | Task counts by status for an enrollment |

**Postman collection updated:** Yes — 17 test cases covering creation, both
transition paths, rating validation, listing, detail view, and summary counts

**Status:** ✅ Sprint 6 Complete

## Sprint 7: Mentor Feedback Module

### August 28, 2026

- Built: MentorFeedback Entity, MentorFeedbackRepository and DTOs (MentorFeedbackRequest and MentorFeedbackResponse)
- Commits: `feat: add MentorFeedback Entity and MentorFeedbackRepository`, `feat: add DTOs (MentorFeedbackRequest, MentorFeedbackResponse) for data handling`

### August 29, 2026

- Built: Created the POST /api/feedback/{enrollmentId} for submitting feedback for an enrollment and GET /api/feedback/{enrollmentId} for fetching feedback against an enrollment.
- Decision made: For submitting a feedback, it is important the no previous feedback exists for that particular enrollment, and it must be marked as COMPLETED
- Commits: `feat: add MentorFeedback controller and service with get and submit endpoints`

### Sprint 7 Retrospective — MentorFeedback Module

**Key decisions made**
- Mentor is not modeled as a system user — `mentorName`/`mentorEmail` stored as
  plain text fields on `MentorFeedback` itself ("Option B" per the ER doc), since
  the Company submits feedback on the mentor's behalf rather than the mentor logging
  in independently. Avoids building an entire third user type with its own auth just
  to record who supervised the intern.
- One feedback submission per enrollment enforced at both the DB level (`unique`
  constraint on `enrollmentId`) and the service level (explicit `existsByEnrollmentId`
  check before insert) — belt-and-suspenders, consistent with the general principle
  that DB constraints are the safety net while service-level checks produce a clean,
  specific HTTP response instead of a raw SQL error.
- Feedback submission gated on the enrollment being `COMPLETED` — cannot submit
  performance feedback for an internship that's still ongoing.
- Created a new, purpose-built `DuplicateResourceException` rather than reusing the
  narrowly-named `DuplicateEmailException` (which doesn't semantically fit a
  duplicate-feedback case) or the more generic `IllegalArgumentException`. Gives the
  codebase a clearer exception vocabulary as more "already exists" cases are likely
  to appear in later modules (PerformanceReport, Certificate).
- Ownership and existence checks ordered deliberately in `submitFeedback`: enrollment
  ownership first, then duplicate-check, then state-check — confirming the caller is
  even allowed to touch this enrollment before revealing anything about whether
  feedback exists or what state it's in.

**Concepts learned**
- Extending the exception-type vocabulary deliberately as new failure categories
  emerge, rather than overloading a small number of generic types indefinitely —
  now: `ResourceNotFoundException` (404), `InvalidStateException` (400, wrong state),
  `DuplicateResourceException` (409, already exists), `IllegalArgumentException`
  (400, general validation), plus the `HttpMessageNotReadableException` and generic
  `Exception` catch-alls from earlier sprints.
- This module reused nearly every established pattern (multi-hop ownership,
  dual-role detail view, uniqueness checks, state gating) with almost no genuinely
  new mechanics — a sign the underlying architecture and conventions from earlier
  sprints are solid enough to compose directly rather than requiring new design
  decisions each time.

**Problems hit + how they were solved**
- **Problem:** `MentorFeedbackResponse` had a field named `Communication` (capital
  C), inconsistent with every other camelCase field and would have produced
  inconsistent JSON output (`"Communication"` vs. `"technicalSkills"`).
  **Fix:** corrected to `communication`.
- **Problem:** `MentorFeedbackRequest` included an unused `jakarta.persistence.Column`
  import (an entity-layer annotation with no relevance on a DTO) and an unnecessary
  `@AllArgsConstructor` (request DTOs are populated by Jackson via no-arg
  constructor + setters, not constructed manually).
  **Fix:** removed both for consistency with every other request DTO in the codebase.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/feedback/{enrollmentId} | Company JWT | Submit mentor feedback for a COMPLETED enrollment, one-time only |
| GET | /api/feedback/{enrollmentId} | Company or Intern JWT | Get feedback for an enrollment, dual-role ownership check |

**Postman collection updated:** Yes — submission (success, duplicate rejection,
non-COMPLETED rejection, score-range validation, cross-company rejection) and
retrieval (Company and Intern own-vs-others access) all tested

**Status:** ✅ Sprint 7 Complete

### Sprint 8 Retrospective — PerformanceReport (AI Analytics) Module

**Key decisions made**
- Gemini chosen as the AI provider over Claude/OpenAI/Groq — primarily for its
  generous free tier (critical for repeated testing during development) and strong
  native structured-JSON output support (`responseMimeType: application/json`).
- Three preconditions enforced before report generation: enrollment must be
  `COMPLETED`, `MentorFeedback` must already exist for the enrollment, and no
  existing report may already exist — checked in that order, matching the original
  API planning document exactly.
- `strengths`/`improvements` stored as serialized JSON strings (`@Lob` columns)
  rather than separate relational tables — consistent with the ER doc's design
  decision, since these are always read/written as a whole unit, never queried into
  individually.
- `AiAnalysisResult` built as a plain internal carrier class (not a DTO exposed over
  the API) — the bridge between Gemini's raw parsed response and the entity's
  stored representation, converting `List<String>` to serialized `String` on save
  and back again on PDF generation.
- PDF generation built as a shared, reusable utility (`PdfGeneratorUtil`) rather
  than duplicated logic — anticipated reuse by the Certificate module ahead of time.

**Concepts learned**
- Gemini's response envelope requires a two-layer parse: the outer JSON wrapper
  (`candidates → content → parts → text`) must be navigated with a generic
  `JsonNode` before the inner string (the actual analysis JSON) can be parsed a
  second time into a typed object.
- `ObjectMapper` and `JsonNode` — Jackson's explicit, manual JSON handling tools,
  used here for the first time after months of relying on Jackson's automatic
  request/response serialization.
- `RestTemplate` — Spring's HTTP client for outgoing calls to external APIs, the
  first genuinely external (non-database) dependency in the whole backend.
- `Enum.valueOf(String)` — converting AI-returned text into a Java enum constant,
  along with the real risk that comes with it: an unexpected/malformed value from
  the AI throws at runtime, a failure mode unique to working with non-deterministic
  external output.
- Text blocks (`"""..."""`) for building multi-line structured prompts cleanly.
- `TypeReference` — Jackson's mechanism for preserving generic type information
  (`List<String>`) that would otherwise be erased at runtime during deserialization.

**Problems hit + how they were solved**
- **Problem:** `ObjectMapper` failed to auto-inject into `AiAnalysisService`'s
  constructor, despite Jackson working implicitly everywhere else in the app.
  **Fix:** explicitly defined `ObjectMapper` as a `@Bean` in `RestTemplateConfig`
  rather than relying on auto-configuration.
- **Problem:** `PerformanceReportService`'s constructor was initially missing four
  of its six required repository dependencies, and `category`/`strengths`/
  `improvements` had type mismatches between the AI result (`String`/`List<String>`)
  and the entity (`ReportCategory`/`String`) that needed explicit conversion.
  **Fix:** added the missing constructor parameters; used `ReportCategory.valueOf()`
  and `objectMapper.writeValueAsString()` for the conversions.
- **Problem:** the PDF-generation helper method (`buildBulletList`) was called with
  a raw `String` (the stored serialized JSON) where a `List<String>` was expected.
  **Fix:** deserialized the stored strings back into lists via
  `objectMapper.readValue(json, new TypeReference<List<String>>(){})` before
  building the bullet-point HTML.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/reports/{enrollmentId}/generate | Company JWT | Trigger AI analysis and save a performance report |
| GET | /api/reports/{enrollmentId} | Company or Intern JWT | Get report detail, dual-role ownership check |
| GET | /api/reports | Company JWT | List all reports across the company's enrollments |
| GET | /api/reports/{enrollmentId}/pdf | Company or Intern JWT | Generate and stream the report as a PDF, on demand |

**Postman collection updated:** Yes — happy path with real Gemini-generated content,
duplicate rejection, precondition failures (not COMPLETED, no feedback), cross-role
and cross-company access, and PDF download verified as a valid file

**Status:** ✅ Sprint 8 Complete

### Sprint 9 Retrospective — Certificate Module

**Key decisions made**
- Certificate issuance built as a 7-step sequential flow (validate → assemble
  snapshot → hash → blockchain write → QR generate → save → update enrollment
  status), matching the original API planning document precisely.
- Certificate data intentionally **snapshotted** at issuance time (intern name,
  company name, internship title, domain, dates) rather than referencing live
  records — so a certificate's content and hash remain stable and verifiable even
  if the underlying Intern/Internship/Company records are later edited.
- SHA-256 (deterministic, fast) used for the certificate hash, distinct from BCrypt
  (used for passwords) — the certificate needs to be re-hashed and compared
  consistently for verification, which BCrypt's random salting would make
  impossible.
- Web3j's low-level API (`FunctionEncoder`, raw `ethSendTransaction`/`ethCall`)
  used to hand-write the contract wrapper class after the Web3j CLI and Maven
  plugin both failed to generate one reliably in the local Windows environment —
  a deliberate, informed substitution for the tool-generated equivalent.
- `registerHashOnChain` made idempotent (checks `verifyHash` before writing) after
  a real desync incident — this makes certificate issuance safely retryable if a
  blockchain write succeeds but the subsequent database save fails.
- `@Transactional` added to `issueCertificate` to guarantee the certificate save and
  the enrollment status update either both succeed or both roll back together —
  the one part of the 7-step flow that genuinely can be made atomic, since the
  blockchain write sits outside JPA's transaction boundary entirely.
- Certificate issuance intentionally has **no dependency on MentorFeedback or
  PerformanceReport** — only requires the enrollment to be `COMPLETED`, matching
  the original design: a certificate proves completion, independent of whether
  optional review/analysis steps were ever performed.
- `GET /api/enrollment/completed` added as a Company-facing "ready to issue" queue
  — enrollments that are `COMPLETED` but have no certificate yet — filling a gap
  identified directly from the original API planning document.

**Concepts learned**
- Ganache — a local, persistent (when using a named workspace rather than
  Quickstart) blockchain for development, providing test accounts with fake ETH.
- Solidity fundamentals — a minimal `mapping(string => bool)` contract for cheap
  hash-existence checks, deployed via Remix IDE against a local Web3 provider.
- Gas price/limit tuning — `DefaultGasProvider`'s conservative defaults were
  insufficient for the local Ganache environment; explicit `StaticGasProvider`
  values were required to avoid "exceeds block gas limit" failures.
- The fundamental limitation of blockchain writes: they are irreversible, which
  means any operation writing to both a blockchain and a database needs to be
  designed for safe retry (idempotency) rather than relying on rollback, since the
  blockchain portion cannot be undone once committed.
- `@Lob` reinforced as mandatory for any text field that may exceed 255 characters
  (Base64-encoded QR images in this case) — the same class of bug as
  PerformanceReport's `strengths`/`improvements`, caught via a live
  `Data truncation` MySQL error rather than in review this time.
- Data URIs (`data:image/png;base64,...`) for embedding images directly in
  generated HTML for PDF rendering, without needing separate file storage.

**Problems hit + how they were solved**
- **Problem:** blockchain transactions failed with "exceeds block gas limit" using
  `DefaultGasProvider`.
  **Fix:** switched to `StaticGasProvider` with explicit, tuned gas price/limit
  values matching Ganache's actual configuration.
- **Problem:** `qrCodeBase64` (and `qr_code_base64` in MySQL) truncated the QR
  image data, since the entity was missing `@Lob` and/or the column had already
  been created as `VARCHAR(255)` before the annotation was added — `ddl-auto=update`
  does not retroactively widen existing columns.
  **Fix:** added `@Lob`; manually ran `ALTER TABLE certificates MODIFY COLUMN
  qr_code_base64 LONGTEXT` to fix the already-created column.
- **Problem (the most significant of this sprint):** a blockchain hash was
  successfully registered on Ganache, but the subsequent database save failed (due
  to the truncation bug above) — leaving the system in a desynced state where the
  blockchain considered the hash "already registered" but no corresponding
  Certificate record existed in MySQL, causing a retry to fail with "Hash already
  registered."
  **Fix:** made `registerHashOnChain` idempotent by checking `verifyHash` first and
  skipping re-registration if already present; added `@Transactional` to harden the
  database portion of the flow. Documented as a known class of failure mode
  inherent to coordinating a blockchain write with a database save across two
  systems that don't share a transactional boundary.
- **Problem:** Web3j's CLI tool (`curl | sh` installer, and separately the
  `web3j-maven-plugin`) both failed on this Windows environment — the CLI due to
  installer/PATH issues, the Maven plugin due to a `releases.json` internal
  resource-loading bug.
  **Fix:** hand-wrote the contract wrapper class directly using Web3j's lower-level
  `FunctionEncoder`/`Transaction` API, replicating what the generator would have
  produced automatically.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/certificate/{enrollmentId}/issue | Company JWT | 7-step atomic certificate issuance |
| GET | /api/certificate/{enrollmentId} | Company or Intern JWT | Get certificate detail, dual-role ownership check |
| GET | /api/certificate | Company JWT | List all certificates issued by the company |
| GET | /api/certificate/me | Intern JWT | List the intern's own issued certificates |
| GET | /api/certificate/{enrollmentId}/pdf | Company or Intern JWT | Generate and stream the certificate as a PDF with embedded QR |
| GET | /api/enrollment/completed | Company JWT | List COMPLETED enrollments with no certificate yet |

**Postman collection updated:** Yes — full issuance flow with real blockchain
transactions, precondition failures (not COMPLETED, duplicate), the gas-limit and
truncation bugs and their fixes verified, listing endpoints, and PDF download

**Status:** ✅ Sprint 9 Complete

### Sprint 10 Retrospective — AuditLog & Certificate Verification Module

**Key decisions made**
- Certificate verification (`GET /api/certificate/verify`) built as a genuinely
  public endpoint — no JWT required — since a certificate's whole purpose is to be
  independently verifiable by anyone (an employer, a third party), not just logged-in
  platform users. Added explicitly to `SecurityConfig`'s `permitAll()` list.
- Every verification attempt is logged regardless of outcome — `SUCCESS`,
  `FAILED` (hash not found on-chain at all), or `MISMATCH` (hash found on-chain but
  no matching database record) — matching the ER doc's stated design.
- `certificateId` kept nullable on `AuditLog` — the one deliberately optional
  foreign key in the entire schema, since a failed/forged scan has no real
  certificate to reference, but the attempt itself is still worth recording.
- Deliberately scoped `GET /api/audit-logs` (Company-facing) to only show logs
  traceable back to the company's own certificates via the Internship → Enrollment
  → Certificate chain — explicitly acknowledging that `FAILED` scans (hashes with
  no blockchain record at all) cannot be attributed to any company, since a
  fabricated hash carries no identifying metadata by design. This is a fundamental
  property of hash-based verification, not a gap in the AuditLog design.
- Decided against building a backend `/logout` endpoint — the system's stateless
  JWT authentication holds no server-side session to invalidate, so logout is
  handled entirely client-side by discarding the stored token. Documented as a
  deliberate architectural consequence, not a missing feature.
- JWT expiration extended to 30 days (from a short default) as a deliberate,
  reasoned trade-off given the project's risk profile — refresh token rotation
  identified as the production-correct pattern but explicitly scoped out given
  timeline constraints, favoring a complete, tested long-lived-token implementation
  over a rushed or partial refresh-token system.

**Concepts learned**
- `HttpServletRequest` — used directly (not via `@RequestBody`/`@PathVariable`) to
  read request-level metadata (`getRemoteAddr()`, `getHeader("User-Agent")`) that
  isn't part of any application-level DTO.
- The distinction between attributable and non-attributable failure data — a
  `MISMATCH` (real hash, missing DB record) is traceable and recoverable; a
  `FAILED` scan (a hash that never existed on-chain) fundamentally cannot be traced
  to any owner, since hashes carry no embedded metadata.
- Reinforced the `.flatMap()` vs `.map()` distinction once more, this time
  traversing a five-entity-deep chain (Company → Internship → Enrollment →
  Certificate → AuditLog) — the deepest ownership chain in the whole backend.
- Stateless JWT authentication's implication for logout: since no server-side
  session exists to revoke, "logout" is purely a client-side concern.

**Problems hit + how they were solved**
- **Problem:** the initial `getAuditLogs` implementation used `.map()` on a
  one-to-many relationship (one certificate to many audit logs), producing a
  `List<List<AuditLog>>` that didn't match its declared `List<AuditLog>` return
  type.
  **Fix:** replaced with `.flatMap()`, consistent with every other one-to-many
  chain traversal built earlier in the project.
- **Problem:** the endpoint initially returned the raw `AuditLog` entity directly,
  breaking the project-wide convention of never exposing entities over the API.
  **Fix:** introduced `AuditLogResponse` DTO and mapped to it before returning.
- **Problem:** identified (not fixed, deliberately) that `FAILED` verification
  attempts can never be attributed to a specific company, since a forged hash has
  no relationship to any real certificate or company.
  **Resolution:** documented as an intentional, fundamental scope boundary rather
  than pursued as a bug — added `hash` as a raw field on `AuditLog` so at least the
  scanned value is preserved for `MISMATCH` cases, which *are* traceable in
  principle.

**Endpoints delivered**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /api/certificate/verify?hash= | None (public) | Verify a certificate via blockchain + DB check, logs every attempt |
| GET | /api/audit-logs | Company JWT | List scan attempts for the company's own certificates |

**Postman collection updated:** Yes — verification with a real issued certificate's
hash (SUCCESS), a fabricated hash (FAILED), audit log listing confirming both
scenarios were recorded correctly, and the public endpoint tested without any
Authorization header to confirm it's genuinely unauthenticated

**Status:** ✅ Sprint 10 Complete — all 9 ER-doc entities now have complete,
tested backend implementations