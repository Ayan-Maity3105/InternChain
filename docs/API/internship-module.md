# Internship Module — API Reference

## POST /api/internship/create
**Auth required:** Yes — Company JWT

Creates a new internship program under the logged-in company. `companyId` is
resolved from the JWT, never accepted from the request body. Status is
automatically set to `OPEN` on creation.

**Request body:**
```json
{
  "title": "Backend Developer Intern",
  "domain": "Backend",
  "startDate": "2026-09-01",
  "endDate": "2026-12-01",
  "description": "Work on Spring Boot microservices"
}
```

**Success response — 201 Created:**
```json
{
  "id": 1,
  "companyId": 4,
  "title": "Backend Developer Intern",
  "domain": "Backend",
  "startDate": "2026-09-01",
  "endDate": "2026-12-01",
  "description": "Work on Spring Boot microservices",
  "status": "OPEN",
  "createdAt": "2026-08-01T10:15:00"
}
```

**Error — 400 Bad Request (endDate not after startDate):**
```json
{ "error": "endDate must be after startDate" }
```

**Error — 400 Bad Request (validation failure):**
```json
{ "title": "Internship title cannot be blank" }
```

---

## GET /api/internship
**Auth required:** Yes — Company JWT

Lists all internship programs belonging to the logged-in company.

**Success response — 200 OK:**
```json
[
  {
    "id": 1,
    "companyId": 4,
    "title": "Backend Developer Intern",
    "domain": "Backend",
    "startDate": "2026-09-01",
    "endDate": "2026-12-01",
    "description": "Work on Spring Boot microservices",
    "status": "OPEN",
    "createdAt": "2026-08-01T10:15:00"
  }
]
```
Returns an empty array `[]` if the company has no internships yet.

---

## GET /api/internship/{id}
**Auth required:** Yes — Company JWT

Gets a single internship's detail. Must belong to the logged-in company.

**Success response — 200 OK:** same shape as a single item above.

**Error — 404 Not Found (doesn't exist, or belongs to another company):**
```json
{ "error": "Internship not found" }
```

---

## PATCH /api/internship/{id}/status
**Auth required:** Yes — Company JWT

Updates an internship's status. Only `title`/`domain`/`startDate`/`endDate` are
excluded from editing anywhere — these are snapshotted onto Certificates later, and
editing them after interns have enrolled could create inconsistencies.

**Allowed transitions:** `OPEN → ACTIVE`, `ACTIVE → COMPLETED`. All other
transitions (including any transition from `COMPLETED`) are rejected.

**Request body:**
```json
{ "status": "ACTIVE" }
```

**Success response — 200 OK:** full internship detail with updated `status`.

**Error — 400 Bad Request (invalid transition):**
```json
{ "error": "Invalid status transition from COMPLETED to OPEN" }
```

**Error — 404 Not Found:** same as above, ownership failure.

---

## GET /api/internship/{id}/enrollments
**Auth required:** Yes — Company JWT

Lists all enrollments under a specific internship program.

**Success response — 200 OK:**
```json
[
  {
    "id": 10,
    "internId": 2,
    "internshipId": 1,
    "status": "ONGOING",
    "enrolledAt": "2026-08-05T09:00:00"
  }
]
```

**Error — 404 Not Found:** internship doesn't exist or belongs to another company.
