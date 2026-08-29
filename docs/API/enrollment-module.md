# Enrollment Module — API Reference

`InternshipEnrollment` is the anchor entity — every downstream module (Task,
MentorFeedback, PerformanceReport, Certificate) references `enrollmentId`, not
`internId`/`internshipId` directly.

## POST /api/enrollment
**Auth required:** Yes — Company JWT

Enrolls an intern into an internship program. Both the intern and the internship
must belong to the logged-in company — validated independently.

**Request body:**
```json
{ "internId": 2, "internshipId": 1 }
```

**Success response — 201 Created:**
```json
{
  "id": 10,
  "internId": 2,
  "internshipId": 1,
  "status": "ONGOING",
  "enrolledAt": "2026-08-05T09:00:00"
}
```

**Error — 404 Not Found (intern doesn't belong to this company):**
```json
{ "error": "Intern not found" }
```

**Error — 404 Not Found (internship doesn't belong to this company):**
```json
{ "error": "Internship not found" }
```

---

## PATCH /api/enrollment/{id}/status
**Auth required:** Yes — Company JWT

Updates enrollment status. `CERTIFICATE_ISSUED` can never be set manually through
this endpoint — it is set automatically by the Certificate module once a
certificate is actually issued.

**Allowed transitions:** `ONGOING → COMPLETED`, `ONGOING → TERMINATED`. All other
transitions are rejected.

**Request body:**
```json
{ "status": "COMPLETED" }
```

**Success response — 200 OK:** full enrollment detail with updated `status`.

**Error — 400 Bad Request (invalid transition):**
```json
{ "error": "Invalid status transition from COMPLETED to TERMINATED" }
```

**Error — 404 Not Found:** ownership failure (checked via the linked Internship's
`companyId`).

---

## GET /api/enrollment/{id}
**Auth required:** Yes — Company or Intern JWT

Gets enrollment detail. Ownership is checked differently per role: Company must own
the linked Internship; Intern must be the enrolled intern directly.

**Success response — 200 OK:** full enrollment detail.

**Error — 404 Not Found:** enrollment doesn't exist, or doesn't belong to the caller.

---

## GET /api/enrollment/me
**Auth required:** Yes — Intern JWT

Lists the logged-in intern's own enrollments, filtered to `status == ONGOING`.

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
Returns an empty array `[]` if the intern has no ongoing enrollment.

---

## GET /api/internship/{id}/enrollments
**Auth required:** Yes — Company JWT

Lists all enrollments under a specific internship. See `internship-module.md` —
included here too since the underlying logic lives in this module's service.

---

## GET /api/intern/{id}/enrollments
**Auth required:** Yes — Company JWT

Lists all enrollments for a specific intern belonging to the logged-in company.
Used together with `GET /api/intern` and `GET /api/internship/{id}` by the frontend
to build an enriched "intern + current internship + status" listing view.

**Success response — 200 OK:** array of enrollment objects, same shape as above.

**Error — 404 Not Found:** intern doesn't exist or belongs to another company.
