# Implementation Plan — WinterWarden Frontend

## Phase 1: Fix Broken Core Flows (Days 1–2)

### 1.1 Role-Based Routing
- Integrate `VolunteerDashboard` and `VulnerableDashboard` into `App.tsx` router
- Redirect based on `user.role`: volunteers → `/map`, vulnerable → `/vulnerable-dashboard`
- Guard routes: only volunteers see check-in triggers; only vulnerable users see "Schedule Call"

### 1.2 Dashboard Action Buttons
- Wire "Start New Check-in" → navigate to `/map` or open check-in flow
- Wire "View Resources" → navigate to `/resources`

### 1.3 Resource Claim Functionality
- Add `claimResource(resourceId)` API call to `api.ts`
- Wire ResourceCard "Claim Resource" button → call API → refresh list

---

## Phase 2: Auth & Location UX (Days 2–3)

### 2.1 AuthScreen Location Fields
- Add latitude/longitude inputs to signup (or auto-capture via `navigator.geolocation`)
- Pass location to `signUp()` payload

### 2.2 Auth Error Handling
- Auto-sign-out on 401 responses
- Add token expiry handling
- Show clearer error messages (existing user, invalid password)

### 2.3 Auth Provider Stability
- Handle page refresh without flash of unauthenticated state
- Add loading skeleton during `AuthProvider` init

---

## Phase 3: Check-In Flow Polish (Day 3)

### 3.1 CheckInModal UX
- Auto-open on "Check In" button click (already works)
- Auto-close after successful check-in
- Show risk-level color coding (low=green, medium=yellow, high=red)
- Add "Generate Care Call Script" before save (not after)

### 3.2 Map Marker Management
- Reset `markersAdded.current` when user lists change
- Clear existing markers before re-adding
- Add marker clustering if > 20 users

---

## Phase 4: Mobile Responsiveness (Day 4)

### 4.1 Navbar
- Add hamburger menu for mobile (< md breakpoint)
- Reduce padding on small screens

### 4.2 Map
- Make map height responsive (`h-64` mobile → `h-80` desktop)
- Add geolocation fallback UI (manual address input)

### 4.3 Grid Layouts
- Resources page: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- VolunteerDashboard: stack map below list on mobile

### 4.4 Touch Targets
- Minimum 44px tap targets for all buttons
- Increase padding on small buttons

---

## Phase 5: Missing UI & Polish (Day 4–5)

### 5.1 Resource Creation Form
- Add "Add Resource" button/page for volunteers
- Form: type, description, quantity, expiry, optional lat/long

### 5.2 Empty States
- Add illustrations/emoji for empty check-ins, resources, map
- Add "Get Started" CTA on empty states

### 5.3 Loading States
- Replace "Loading..." text with skeleton loaders
- Add optimistic updates for check-in submission

### 5.4 TypeScript Strictness
- Fix `any` types in `scheduled.ts` (backend, but relevant)
- Add proper response types for all API calls

---

## Priority Order

| Priority | Task | Est. Hours |
|----------|------|------------|
| P0 | Role-based routing + dashboard redirect | 2 |
| P0 | Dashboard button navigation | 1 |
| P0 | Resource claim API + UI | 3 |
| P1 | AuthScreen location capture | 2 |
| P1 | Auth 401 auto-signout | 2 |
| P1 | CheckInModal auto-close + risk colors | 2 |
| P2 | Map marker dedup | 2 |
| P2 | Mobile navbar + map height | 3 |
| P2 | Resource creation form | 3 |
| P3 | Loading skeletons + empty states | 4 |
| P3 | TypeScript strictness | 2 |

**Total: ~26 hours**

---

## Success Criteria for Demo

1. ✅ User can sign up as volunteer or vulnerable resident with location
2. ✅ Volunteer sees list of nearby vulnerable residents + map
3. ✅ Volunteer can check in on a resident → AI analysis → script generated
4. ✅ Vulnerable user sees their profile + last check-in + resources
5. ✅ Resources can be claimed
6. ✅ No 500 errors in main flow
7. ✅ Mobile-usable (tested on iPhone/Android viewport)