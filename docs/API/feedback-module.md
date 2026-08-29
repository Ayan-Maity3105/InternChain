# Mentor Feedback Module — API Reference

Mentor feedback is submitted by the Company on the mentor's behalf — the mentor is
not a system user ("Option B" design). `mentorName`/`mentorEmail` are plain text
fields, not linked to any login. One submission is allowed per enrollment.

## POST /api/feedback/{enrollmentId}
**Auth required:** Yes — Company JWT

Submits mentor feedback for a `COMPLETED` enrollment. All seven scores are
integers from 0 to 10. One submission only — a second attempt on the same
enrollment is rejected.

**Request body:**
```json
{
  "technicalSkills": 8,
  "taskQuality": 7,
  "communication": 9,
  "problemSolving": 8,
  "punctuality": 10,
  "teamCollaboration": 9,
  "learningAttitude": 8,
  "overallComment": "Strong performer, quick learner",
  "mentorName": "Rahul Verma",
  "mentorEmail": "rahul@acmetech.com"
}
```

**Success response — 201 Created:**
```json
{
  "id": 1,
  "enrollmentId": 10,
  "technicalSkills": 8,
  "taskQuality": 7,
  "communication": 9,
  "problemSolving": 8,
  "punctuality": 10,
  "teamCollaboration": 9,
  "learningAttitude": 8,
  "overallComment": "Strong performer, quick learner",
  "mentorName": "Rahul Verma",
  "mentorEmail": "rahul@acmetech.com",
  "submittedAt": "2026-09-10T14:00:00"
}
```

**Error — 409 Conflict (feedback already submitted for this enrollment):**
```json
{ "error": "Mentor's feedback for this Enrollment already exists" }
```

**Error — 400 Bad Request (enrollment not COMPLETED):**
```json
{ "error": "Cannot submit feedback for Enrollment that is not completed" }
```

**Error — 400 Bad Request (score out of range):**
```json
{ "technicalSkills": "Score cannot be more than 10" }
```

**Error — 404 Not Found:** enrollment doesn't belong to this company.

---

## GET /api/feedback/{enrollmentId}
**Auth required:** Yes — Company or Intern JWT

Gets feedback for a specific enrollment. Both the owning Company and the enrolled
Intern can view it once submitted.

**Success response — 200 OK:** same shape as the submission response above.

**Error — 404 Not Found (enrollment doesn't belong to caller):**
```json
{ "error": "Internship Enrollment not found" }
```

**Error — 404 Not Found (no feedback submitted yet):**
```json
{ "error": "Mentor feedback not found for this Enrollment" }
```
