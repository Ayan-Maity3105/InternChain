# Task Module — API Reference

Tasks follow a 4-stage lifecycle, split by role: Intern drives the first two
transitions, Company drives the last.

```
PENDING --(intern)--> IN_PROGRESS --(intern)--> SUBMITTED --(company)--> COMPLETED
```

## POST /api/task
**Auth required:** Yes — Company JWT

Assigns a new task to an enrollment. The enrollment must belong to the company and
must currently be `ONGOING`.

**Request body:**
```json
{
  "enrollmentId": 10,
  "title": "Setup dev environment",
  "description": "Install JDK, IntelliJ, MySQL",
  "dueDate": "2026-09-05"
}
```

**Success response — 201 Created:**
```json
{
  "id": 100,
  "enrollmentId": 10,
  "title": "Setup dev environment",
  "description": "Install JDK, IntelliJ, MySQL",
  "dueDate": "2026-09-05",
  "status": "PENDING",
  "rating": null,
  "reviewNote": null,
  "assignedAt": "2026-08-10T09:00:00",
  "completedAt": null
}
```

**Error — 400 Bad Request (enrollment not ONGOING):**
```json
{ "error": "Cannot assign a task to an enrollment that is not ONGOING" }
```

**Error — 404 Not Found:** enrollment doesn't belong to this company.

---

## GET /api/task
**Auth required:** Yes — Company JWT

Lists all tasks across every enrollment under every internship owned by the
logged-in company.

**Success response — 200 OK:** array of task objects, same shape as above.

---

## GET /api/task/me
**Auth required:** Yes — Intern JWT

Lists all tasks belonging to the logged-in intern's own enrollments.

**Success response — 200 OK:** array of task objects.

---

## GET /api/task/{id}
**Auth required:** Yes — Company or Intern JWT

Gets task detail. Ownership checked per role: Company via the task's enrollment →
internship chain; Intern via the enrollment's `internId` directly.

**Success response — 200 OK:** single task object.

**Error — 404 Not Found:** task doesn't exist, or doesn't belong to the caller.

---

## PATCH /api/task/{id}/status
**Auth required:** Yes — Intern JWT

Updates task status. **Allowed transitions:** `PENDING → IN_PROGRESS`,
`IN_PROGRESS → SUBMITTED` only. The task must belong to the logged-in intern's own
enrollment.

**Request body:**
```json
{ "status": "IN_PROGRESS" }
```

**Success response — 200 OK:** full task detail with updated `status`.

**Error — 400 Bad Request (invalid transition):**
```json
{ "error": "Invalid status transition from PENDING to SUBMITTED" }
```

**Error — 404 Not Found:** task doesn't belong to this intern.

---

## PATCH /api/task/{id}/review
**Auth required:** Yes — Company JWT

Company reviews a `SUBMITTED` task, marking it `COMPLETED`. Sets `completedAt`
automatically. Both `rating` and `reviewNote` are optional.

**Request body:**
```json
{ "rating": 4, "reviewNote": "Good work, environment set up correctly" }
```

**Success response — 200 OK:**
```json
{
  "id": 100,
  "enrollmentId": 10,
  "title": "Setup dev environment",
  "description": "Install JDK, IntelliJ, MySQL",
  "dueDate": "2026-09-05",
  "status": "COMPLETED",
  "rating": 4,
  "reviewNote": "Good work, environment set up correctly",
  "assignedAt": "2026-08-10T09:00:00",
  "completedAt": "2026-09-04T16:30:00"
}
```

**Error — 400 Bad Request (task not SUBMITTED yet):**
```json
{ "error": "Cannot complete a task that is not SUBMITTED yet." }
```

**Error — 400 Bad Request (rating out of range):**
```json
{ "rating": "Rating must be at most 5" }
```

**Error — 404 Not Found:** task doesn't belong to this company.

---

## GET /api/task/summary?enrollmentId={id}
**Auth required:** Yes — Company or Intern JWT

Returns task counts by status for a given enrollment. Used for dashboard stats.

**Success response — 200 OK:**
```json
{
  "total": 5,
  "pending": 1,
  "inProgress": 1,
  "submitted": 1,
  "completed": 2
}
```

**Error — 404 Not Found:** enrollment doesn't belong to the caller.
