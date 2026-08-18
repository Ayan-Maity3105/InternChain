# Auth Module — API Reference

## POST /api/auth/login
**Auth required:** No (public)

Shared login endpoint for both Company and Intern accounts. The backend checks the
Company table first, then the Intern table, and resolves the account type
automatically — the client doesn't need to know or specify which type of account
it's logging into.

**Request body:**
```json
{
  "email": "hr@acmetech.com",
  "password": "SecurePass123"
}
```

**Success response — 200 OK (Company):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "role": "COMPANY"
}
```

**Success response — 200 OK (Intern):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "role": "INTERN"
}
```
Note: for Intern logins, the JWT's claims also include `firstLogin` (true/false),
which the frontend should check to decide whether to force a password-reset screen
before granting normal access.

**Error — 401 Unauthorized (invalid credentials, either account type):**
```json
{ "error": "Invalid credentials" }
```
Note: the same generic message is returned whether the email doesn't exist at all or
the password is wrong — this is intentional, to avoid revealing which registered
emails exist in the system.

**Error — 400 Bad Request (validation failure):**
```json
{ "email": "Please provide a valid Email", "password": "Password cannot be empty" }
```