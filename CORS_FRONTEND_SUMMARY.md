# Frontend CORS Issue - Summary for Backend Team

## Issue Description
Login request fails with CORS error in browser when deployed to `optic-front.nasaq4.com` (status: "CORS error", size: 0.0 kB).

---

## ✅ **ROOT CAUSE FOUND**

The production build was using `/proxy-api/api/v1/` which only works in development (Vite proxy).  
On the production server, there is no proxy, so the request fails with CORS error.

**Fixed:** Production build now uses direct backend URL: `https://optic-app.nasaq4.com/api/v1/`

---

## Frontend Configuration (After Fix)

### 1. API Request Details

**Base URL (Development - .env):**
```
VITE_API_URL=/proxy-api/api/v1/
```

**Base URL (Production - .env.production):**
```
VITE_API_URL=https://optic-app.nasaq4.com/api/v1/
```

**Vite Proxy (Development only):**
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

**Final Request URL (Production):**
```
POST https://optic-app.nasaq4.com/api/v1/subscriber/auth/login
Origin: https://optic-front.nasaq4.com
```

**Request Method:** POST  
**Content-Type:** application/json  
**Accept:** application/json

---

### 2. Frontend Issues Found & Fixed

#### **Issue #1: Wrong URL in Production Build**
The build was using `/proxy-api` which doesn't exist on production server.

**Solution:** Created `.env.production` with direct backend URL.

#### **Issue #2: Authorization Header Sent with Login**
The frontend was sending `Authorization: Bearer <old-token>` with **login requests** if an old token existed in localStorage.

**Impact:**
- This custom header triggered a **CORS preflight (OPTIONS)** request
- If backend CORS is not configured for OPTIONS, the preflight fails

**Solution:** Modified `api.ts` to skip Authorization header for auth paths.

```typescript
const AUTH_SKIP_PATHS = ["auth/login", "auth/register", "auth/password"];
// No Authorization header sent with login anymore
```

#### **Issue #3: Poor Error Handling**
Error messages didn't distinguish between network/CORS errors vs validation errors.

**Solution:** Added proper error handling with NetworkError class.

---

### 3. Expected Request Headers (Production, After Fix)

For login request from `https://optic-front.nasaq4.com`:
```http
POST /api/v1/subscriber/auth/login HTTP/1.1
Host: optic-app.nasaq4.com
Content-Type: application/json
Accept: application/json
Origin: https://optic-front.nasaq4.com
```

**No Authorization header should be sent with login.**

---

### 4. What Backend Needs to Fix

#### ✅ **Required CORS Configuration**

**For Preflight (OPTIONS):**
```http
Access-Control-Allow-Origin: https://optic-front.nasaq4.com
Access-Control-Allow-Methods: POST, GET, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Accept, Authorization
Access-Control-Max-Age: 3600
```

**For Actual Response (POST/GET/etc):**
```http
Access-Control-Allow-Origin: https://optic-front.nasaq4.com
Access-Control-Allow-Credentials: true (if cookies/sessions used)
```

#### 🔍 **Backend Checklist**

- [ ] Does backend handle **OPTIONS /api/v1/subscriber/auth/login**?
- [ ] Does it return **200 OK** (not 404/405)?
- [ ] Are CORS headers sent for **both OPTIONS and POST**?
- [ ] Is `Access-Control-Allow-Headers` including **"Content-Type, Accept"**?
- [ ] Is `Access-Control-Allow-Origin` set to **https://optic-front.nasaq4.com** (not `*`)?
- [ ] If using credentials/cookies: is `Access-Control-Allow-Credentials: true` set?
- [ ] Are CORS headers sent on **error responses** (401, 422, 500)?

#### 📋 **Common CORS Mistakes**

1. **Missing OPTIONS handler** → Preflight fails with 404/405
2. **CORS headers only on success** → 401/422 responses missing CORS headers
3. **Wrong origin** → Backend checking for wrong origin domain
4. **Credentials misconfiguration** → Using `Access-Control-Allow-Origin: *` with credentials
5. **Missing headers in Allow-Headers** → Authorization header blocked

---

### 5. Testing After Backend Fix

**To verify:**
1. Deploy new build to `optic-front.nasaq4.com`
2. Open DevTools → Network tab
3. Attempt login
4. Check:
   - **OPTIONS** request returns **200** with CORS headers
   - **POST** request succeeds (200/401/422) with CORS headers
   - Response includes `Access-Control-Allow-Origin: https://optic-front.nasaq4.com`

**Expected behavior:**
- ✅ **401/422** → "wrong credentials" (expected) + CORS headers
- ✅ **200** → login success + CORS headers
- ❌ **CORS error** → backend CORS config issue

---

### 6. Backend Framework Examples

<details>
<summary>Laravel (PHP)</summary>

```php
// config/cors.php
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['https://optic-front.nasaq4.com'],
    'allowed_headers' => ['Content-Type', 'Accept', 'Authorization'],
    'exposed_headers' => [],
    'max_age' => 3600,
    'supports_credentials' => true,
];
```
</details>

<details>
<summary>Express (Node.js)</summary>

```javascript
const cors = require('cors');

app.use(cors({
  origin: 'https://optic-front.nasaq4.com',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept', 'Authorization'],
}));
```
</details>

---

### 7. Deployment Instructions

After backend fixes CORS:

```bash
# Build with production env
npm run build

# Deploy dist/ folder to optic-front.nasaq4.com
```

The new build will use `https://optic-app.nasaq4.com/api/v1/` directly.

---

**Contact:** If backend CORS is configured correctly and issue persists, please share:
- Exact **OPTIONS** response headers
- Exact **POST** response headers (401/422)
- Backend framework/language (Laravel, Node, etc.)
- Current CORS configuration
