# API Reference — WinterWarden Backend

All endpoints use **API Gateway** with **Cognito User Pools** authorization (except auth endpoints).

## Base URL
```
https://${api-id}.execute-api.us-west-2.amazonaws.com/dev
```

## Common Headers
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

## Auth Endpoints

### POST /auth/signup
Create a new user account.

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-123-4567",
  "role": "volunteer",
  "latitude": 47.6062,
  "longitude": -122.3321
}
```

**Responses:**
- `201` — User created, `userId` returned
- `400` — Missing required fields
- `500` — Cognito/DynamoDB error

---

### POST /auth/login
Login with email/password.

**Request body:**
```json
{
  "email": "john@example.com",
  "password": "TempPass123!"
}
```

**Responses:**
- `200` — JWT access/ID tokens
- `401` — Invalid credentials

---

### GET /users/me
Get current user profile (requires auth).

**Responses:**
- `200` — User profile object
- `401` — Unauthorized

---

## Check-in Endpoints

### POST /checkins
Record a wellness check-in.

**Request body:**
```json
{
  "vulnerableUserId": "vulnerable@example.com",
  "response": "Feeling cold, running low on blankets",
  "resourceNeed": "blankets",
  "aiSummary": "User reports cold; needs blankets urgently"
}
```

**Responses:**
- `201` — Check-in recorded
- `401` — Unauthorized

### GET /checkins
List all check-ins for current user.

**Responses:**
- `200` — Array of check-in objects
- `401` — Unauthorized

---

## Resource Endpoints

### POST /resources
Post a new resource.

**Request body:**
```json
{
  "type": "blankets",
  "description": "Emergency winter blankets",
  "quantity": 5,
  "latitude": 47.6062,
  "longitude": -122.3321,
  "expiryHours": 24
}
```

**Responses:**
- `201` — Resource posted
- `400` — Missing required fields

### GET /resources
List all available resources.

**Responses:**
- `200` — Array of Resource objects
- Filtered for `status = "available"` and `expiry > now`

---

## Matching Endpoints

### GET /matches/vulnerable
List all vulnerable users.

**Responses:**
- `200` — Array of User objects with role = "vulnerable"

### GET /matches/volunteers
List all registered volunteers.

**Responses:**
- `200` — Array of User objects with role = "volunteer"

---

## AI Endpoints

### POST /ai/wellness-call
Generate a wellness call script.

**Request body:**
```json
{
  "vulnerableUserName": "Mrs. Gupta",
  "context": "Routine winter wellness check"
}
```

**Responses:**
- `200` — `{ script: "Hello Mrs. Gupta, this is WinterWarden...", model: "claude-3-haiku-20240307-v1:0" }`

### POST /ai/analyze-checkin
Analyze check-in response for risk.

**Request body:**
```json
{
  "response": "I'm fine but it's really cold in here"
}
```

**Responses:**
- `200` — `{ "riskLevel": "low"|"medium"|"high", "summary": "...", "actionNeeded": "none|followup|urgent" }`

---

## Scheduled Triggers

### EventBridge Rule
- `cron(0 9 * * ? *)` — 9 AM UTC daily
- Invokes: `dailyCheckin` Lambda function
- Purpose: Identify vulnerable users who haven't checked in today, notify nearby volunteers
