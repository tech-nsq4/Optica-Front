# Frontend CORS Issue - Summary for Backend Team

## Issue Description
Login request fails with CORS error in browser (status: "CORS error", size: 0.0 kB).

---

## Frontend Configuration Analysis

### 1. API Request Details

**Base URL (from .env):**
```
VITE_API_URL=/proxy-api/api/v1/
```

**Vite Proxy (vite.config.ts):**
```javascript
proxy: {
  "/proxy-api": {
    target: "https://optic-app.nasaq4.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/proxy-api/, ""),
    secure: true,
  },
}
```

**Final Request URL:**
```
POST https://optic-app.nasaq4.com/api/v1/subscriber/auth/login
```

**Request Method:** POST  
**Content-Type:** application/json  
**Accept:** application/json

---

### 2. Frontend Issue Found & Fixed

**Problem:**
The frontend was sending an `Authorization: Bearer <old-token>` header with **login requests** if an old token existed in localStorage from a previous session.

**Impact:**
- This custom header triggered a **CORS preflight (OPTIONS)** request
- If backend CORS is not configured for OPTIONS requests, the preflight fails → main request never sent

**Solution Applied:**
Modified `api.ts` to skip Authorization header for auth-related paths (`auth/login`, `auth/register`, `auth/password`).

```typescript
const AUTH_SKIP_PATHS = ["auth/login", "auth/register", "auth/password"];

function defaultHeaders(path: string, extra?: HeadersInit): HeadersInit {
  const shouldSkipAuth = AUTH_SKIP_PATHS.some((skip) => path.includes(skip));
  const token = shouldSkipAuth ? null : getTokenForPath(path);
  
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}
```

---

### 3. Expected Request Headers (after fix)

For login request:
```http
POST /api/v1/subscriber/auth/login HTTP/1.1
Host: optic-app.nasaq4.com
Content-Type: application/json
Accept: application/json
Origin: http://localhost:5173
```

**No Authorization header should be sent with login.**

---

### 4. What Backend Needs to Check

#### ✅ CORS Headers Required

**For Preflight (OPTIONS):**
```http
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: POST, GET, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Accept, Authorization
Access-Control-Max-Age: 3600
```

**For Actual Response:**
```http
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Credentials: true (if cookies/sessions used)
```

#### 🔍 Checklist
- [ ] Does backend handle **OPTIONS /api/v1/subscriber/auth/login**?
- [ ] Does it return 200 OK (not 404/405)?
- [ ] Are CORS headers sent for both OPTIONS and POST?
- [ ] Is `Access-Control-Allow-Headers` including "Content-Type, Accept"?
- [ ] If using credentials/cookies: is `Access-Control-Allow-Credentials: true` set?
- [ ] If using credentials: is `Access-Control-Allow-Origin` set to **exact origin** (not `*`)?

---

### 5. Testing After Backend Fix

**To verify:**
1. Clear browser cache and localStorage
2. Open DevTools → Network tab
3. Attempt login
4. Check:
   - OPTIONS request returns 200 with CORS headers
   - POST request succeeds (200/401/422)
   - Response includes expected CORS headers

**Expected behavior:**
- 401/422 → "wrong credentials" (expected)
- 200 → login success
- **CORS error** → backend CORS config issue

---

### 6. Notes

- Frontend now has better error handling (network vs validation vs server errors)
- No credentials are sent with login (unless backend requires cookies)
- Request is a simple JSON POST with standard headers (after fix)

---

**Contact:** If backend CORS is configured correctly and issue persists, please share:
- Exact OPTIONS response headers
- Exact POST response headers (if it reaches server)
- Backend framework/language (Laravel, Node, etc.)
