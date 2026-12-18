# Frontend Audit — WinterWarden

## 1. Existing Pages & Components

### Pages (5)
| Page | Path | Purpose |
|------|------|---------|
| Dashboard | `/` | Role-based landing with stats & quick actions |
| MapPage | `/map` | Full-screen community map |
| CheckIns | `/checkins` | Personal check-in history |
| Resources | `/resources` | Filterable resource catalog |
| Profile | `/profile` | User profile + sign out |

### Components (10)
| Component | Usage |
|-----------|-------|
| AuthScreen | Login/signup form (unauthenticated) |
| Navbar | Navigation + role badge + sign out |
| MapView | MapLibre GL map with user markers |
| CheckInModal | Wellness check-in + AI analysis + script gen |
| VolunteerDashboard | List vulnerable users + check-in trigger + map |
| VulnerableDashboard | Profile + resources for vulnerable users |
| ResourceCard | Display resource with claim button (non-functional) |
| AlertBanner | Toast-style notifications |
| WellnessCall | Placeholder (unused) |
| Dashboard | Stats cards + quick actions (non-functional buttons) |

### Hooks (3)
- `useAuth` — re-exports AuthContext
- `useResources` — resource CRUD state
- `useCheckins` — file exists but not used

### Services
- `api.ts` — fetch wrapper with localStorage token auth

---

## 2. UI/UX Problems

| Issue | Severity | Details |
|-------|----------|---------|
| **No role-based routing** | High | Both volunteer & vulnerable users see same routes; VolunteerDashboard/VulnerableDashboard not integrated into router |
| **Dashboard buttons don't navigate** | High | "Start New Check-in" and "View Resources" have no onClick handlers |
| **Claim Resource button non-functional** | Medium | ResourceCard button has no handler; no claim API call |
| **AuthScreen missing location fields** | Medium | Signup lacks lat/long inputs (backend expects them) |
| **No loading skeletons** | Medium | Pages show "Loading..." text only |
| **Inconsistent spacing/typography** | Low | Mix of custom classes vs. @apply; duplicate CSS |
| **No empty state illustrations** | Low | Text-only empty states |

---

## 3. Broken Functionality

| Feature | Status | Root Cause |
|---------|--------|------------|
| **Role-based dashboards** | Broken | VolunteerDashboard/VulnerableDashboard exist but not in router; Dashboard page shows hardcoded stats |
| **Map markers on reload** | Broken | `markersAdded.current` never resets when users change; duplicate markers on data refresh |
| **Check-in flow end-to-end** | Partial | CheckInModal calls analyzeCheckin → createCheckin, but vulnerableUserId may not match backend expectations |
| **Auth persistence** | Fragile | localStorage token only; no refresh token handling; 401 doesn't auto-redirect |
| **Resource creation** | Missing UI | `useResources.add` exists but no "Add Resource" form/page |
| **AI wellness script** | Partial | Generated script displayed but no TTS/playback; no way to send to resident |
| **Real-time updates** | Missing | No WebSocket/polling for check-in status changes |

---

## 4. Backend Integration Issues

| Issue | Impact |
|-------|--------|
| **Auth token format** | Frontend sends raw ID token as `Authorization` header; backend expects Cognito authorizer (Bearer token validation) — may work but not verified |
| **User ID mismatch** | Frontend uses `user.userId` (email); backend uses email as userId — OK but fragile if changed |
| **Missing endpoints** | No `/resources/:id/claim` endpoint for ResourceCard claim button |
| **No geolocation in signup** | AuthScreen doesn't capture lat/long; backend schema expects them |
| **Error handling inconsistent** | Some API calls use `result.error || result.message`; backend returns `error` field — works but not typed |
| **CORS** | Frontend uses VITE_API_BASE_URL; no proxy config for dev; production CORS must match Amplify domain |

---

## 5. Mobile Responsiveness Issues

| Issue | Details |
|-------|---------|
| **Map height fixed** | `h-80` on mobile = 320px; may overflow viewport with navbar |
| **Navbar overflow** | 4 nav buttons + logo on mobile > screen width; no hamburger menu |
| **VolunteerDashboard grid** | `lg:col-span-7/5` collapses to single column but map may be too tall on mobile |
| **CheckInModal** | Fixed `max-w-md` works but textarea may be cramped; no viewport handling |
| **Touch targets** | Some buttons < 44px (e.g., navbar icons, ResourceCard claim) |
| **Font scaling** | No responsive text scaling; `text-2xl` headers may overflow on small screens |
| **Horizontal scroll** | `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` on Resources page may overflow if cards too wide |

---

## Summary Score

| Category | Score (1-5) |
|----------|-------------|
| Architecture | 3 |
| UI/UX | 2 |
| Functionality | 2 |
| Backend Integration | 2 |
| Mobile/Responsive | 2 |
| **Overall** | **2.2 / 5** |

**Verdict**: Core structure exists but critical user flows (role-based dashboards, check-in → alert, resource claim) are broken or missing. Needs focused implementation sprint before demo.