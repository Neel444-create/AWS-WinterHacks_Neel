# Phase 2A Design — Location Capture & Resource Claiming

## 1. Current Architecture

### Frontend
- **AuthScreen.tsx**: Signup form: name, email, password, phone, role. No location capture.
- **AuthContext.tsx**: signUp() calls /auth/signup with {name, email, password, phone, role}.
- **services/api.ts**: signup() accepts latitude, longitude (optional); /auth/signup payload matches AuthContext.
- **types/index.ts**: User has latitude: number | null; longitude: number | null.

### Backend
- **auth.signup**: DynamoDB profile stores latitude/longitude (nullable).
- **resources.create**: Creates resource with status="available", claimedBy=null, latitude/longitude from request.
- **resources.list**: Filters status="available" AND expiry > now.
- **No claim endpoint exists** — no /resources/:id/claim route.

### DynamoDB Resources Table
- PK: resourceId
- GSI: StatusIndex on status
- Fields: type, description, quantity, latitude, longitude, postedBy, claimedBy, expiry, status

## 2. Required Frontend Changes

### Task 1: Location Capture (AuthScreen)
- Add geolocation request during signup via `navigator.geolocation.getCurrentPosition()`
- On success: capture lat/long, pass to signup payload
- On permission denied/unavailable: show UI warning, allow manual entry or skip
- Add two optional input fields: "Latitude" and "Longitude" (decimal degrees)
- Allow user to toggle "Use current location" / "Enter manually" / "Skip location"
- Preserve existing: name, email, password, phone, role fields
- Both volunteer and vulnerable accounts supported

### Task 2: Resource Claiming
- Add Claim Resource button to ResourceCard → calls `/resources/:id/claim` POST
- Authenticated user (via Authorization header) claims the resource
- Backend: atomic DynamoDB update using `condition: attribute_not_exists(claimedBy)` + `SET claimedBy = :userId`
- Frontend: show "Claimed" status, disable button, maybe show claimed-by name
- Prevent: duplicate claims, claiming unavailable resources

## 3. Required Backend Changes

### Task 1: Auth signup with location (no new endpoint)
- Modify `/auth/signup` to accept optional latitude/longitude from request body
- Backend already has latitude/longitude fields in User table — just pass them through
- No schema change needed; just update AuthContext to pass coordinates

### Task 2: Resource Claim Endpoint
- **New POST route**: `/resources/:resourceId/claim`
- Lambda handler: `resources.claim`
- DynamoDB UpdateCommand:
  - Table: ResourcesTable
  - Key: resourceId
  - UpdateExpression: `SET claimedBy = :userId, status = :statusIfAvailable`
  - ConditionExpression: `claimedBy = null AND status = 'available'`
  - ExpressionAttributeValues: `:userId` = userId from auth, `:statusIfAvailable` = 'available'
  - Return item attributes after update
- On success: return `{ claimed: true, resourceId }`
- On conflict (already claimed/unavailable): return `{ claimed: false, reason: 'already_claimed' | 'unavailable' }`
- IAM: Same cognito authorizer as other resource functions

## 4. Proposed API Contract

### POST /auth/signup (existing)
```
Body: { name, email, password, phone?, role, latitude?, longitude? }
Returns: { userId, message }
```

### POST /resources (existing)
```
Body: { type, description, quantity?, latitude?, longitude?, expiryHours? }
Returns: { resourceId }
```

### POST /resources/:resourceId/claim (NEW)
```
Auth: Bearer JWT from Cognito
Returns (success): { claimed: true, resourceId }
Returns (conflict): { claimed: false, reason: 'already_claimed' | 'unavailable' }
```

### GET /resources (existing)
```
Returns: Resource[] filtered: status='available' AND expiry > now
```

## 4. DynamoDB Changes

No new tables/GSIs needed. Only changes are:
- ResourcesTable: `claimedBy` field already exists
- UsersTable: `latitude`, `longitude` fields already exist
- Only need to add UpdateCommand logic in Lambda handler

## 5. Security & Concurrency

### Concurrency Prevention
- Use DynamoDB `ConditionExpression: claimedBy = null AND status = 'available'`
- This is atomic at the DB level — only one user can claim a resource
- If condition fails, return `{ claimed: false, reason: 'already_claimed' }`

### Authentication
- All resource routes protected by existing Cognito Authorizer
- `Authorization: Bearer <idToken>` header
- Frontend: `useAuth` → `getAuthToken()` → send as Bearer token

### Input Validation
- Validate resourceId format (UUID)
- Validate user is authenticated before claim
- Rate-limit claims (optional: 1 claim per user per resource)

## 6. Testing Plan

### Unit Tests (Jest)
- `resources.claim` — success case: condition passes, claimedBy set
- `resources.claim` — conflict case: already claimed, condition fails
- `resources.claim` — unavailable case: status != 'available'
- `auth.signup` — with latitude/longitude passed through
- `resources.list` — filter by availability

### Manual Testing
1. Sign up as volunteer
2. List resources (should see some available)
3. Click "Claim Resource" on an available resource
4. Verify claim button disables, status changes to "claimed"
5. Try claiming again → should show "already claimed"
6. Try claiming a resource that was just claimed by another user → should show unavailable
7. Sign up as vulnerable user, verify location capture works (or skip)
8. Test geolocation permission denied flow
