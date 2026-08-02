# Company Module — API Reference

## POST /api/company/register
**Auth required:** No (public)

**Request body:**
```json
{
  "companyName": "Acme Tech Pvt Ltd",
  "email": "hr@acmetech.com",
  "password": "SecurePass123",
  "industry": "IT",
  "companySize": "STARTUP"
}
```

**Success response — 201 Created:**
```json
{
  "id": 1,
  "companyName": "Acme Tech Pvt Ltd",
  "email": "hr@acmetech.com",
  "industry": "IT",
  "companySize": "STARTUP",
  "createdAt": "2026-08-01T10:15:00"
}
```

**Error — 409 Conflict (duplicate email):**
```json
{ "error": "Email already exists" }
```

**Error — 400 Bad Request (validation failure):**
```json
{ "email": "Please provide a valid Email.", "password": "Password should be minimum 8 characters long." }
```