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
