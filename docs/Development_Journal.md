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

### July 30, 2026
- Fixed: BackendApplication was nested inside com.internchain.backend instead of
    com.internchain directly — caused Spring Boot's component scan to miss every
    entity/service/controller in sibling packages, so no tables were created and no
    error was shown
- Commits: `fix: move BackendApplication to correct package for component scanning`

**Status:** 🟡 In Progress
