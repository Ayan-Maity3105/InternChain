# Intern Module — API Reference

## POST /api/intern/create
**Auth required:** Yes — Company JWT (`Authorization: Bearer <token>`)

Creates a new Intern account under the logged-in Company. A 6-digit OTP is generated,
stored (hashed) as the intern's initial password, and emailed to the intern directly.
The company's ID is resolved from the JWT, not from the request body.

**Request body:**
```json
{
  "name": "Riya Shah",
  "email": "riya@example.com"
}
```

**Success response — 201 Created:**
```json
{
  "id": 1,
  "name": "Riya Shah",
  "email": "riya@example.com"
}
```

**Error — 409 Conflict (duplicate email):**
```json
{ "error": "An intern with this email already exists" }
```

**Error — 400 Bad Request (validation failure):**
```json
{ "name": "Name cannot be empty", "email": "Please provide a valid email" }
```

**Error — 401/403 (missing or invalid Company JWT):**
No body — request is rejected before reaching the controller.

---

## POST /api/intern/set-password
**Auth required:** Yes — Intern JWT (obtained by logging in with the OTP via
`/api/auth/login` first)

Allows an intern to set their real password, replacing the OTP used for their first
login. Also flips `isFirstLogin` to `false`, so future logins no longer trigger the
forced password-reset flow.

**Request body:**
```json
{
  "email": "riya@example.com",
  "newPassword": "MyRealPassword123"
}
```

**Error — 404 (intern not found):**
```json
{ "error": "Intern not found" }
```

**Error — 400 Bad Request (validation failure):**
```json
{ "newPassword": "Password should be at least 8 characters long" }
```