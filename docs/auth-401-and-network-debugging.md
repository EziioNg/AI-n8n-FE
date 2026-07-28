# Auth 401 and Network Debugging Documentation

## Issue 1: Create Brief Returns 401 Unauthorized

### Root Cause

Two critical issues were identified:

1. **Backend JWT Strategy using MockDatabase instead of PostgreSQL**
   - Location: `/BE/src/auth/strategies/jwt.strategy.ts`
   - The JWT strategy was importing `MockDatabase` and using `this.db.findUserById(payload.sub)` to validate users
   - This caused JWT validation to fail because newly registered users were saved to PostgreSQL via TypeORM, but the JWT strategy was looking for them in the in-memory mock database
   - Even with a valid token, the strategy would return `UnauthorizedException` because the user couldn't be found

2. **Frontend API Base URL mismatch (secondary issue)**
   - Location: `/FE/src/lib/api/client.ts`
   - Frontend was configured to use `http://localhost:3001/api`
   - Backend runs on port 3001 by default (configured in `/BE/src/main.ts`)
   - This was actually correct, but documentation had conflicting information

### Code Path: Token Storage

**After Login/Register:**
1. User submits form in `/FE/src/app/(auth)/login/page.js` or `/FE/src/app/(auth)/register/page.js`
2. Form calls `login(dto)` or `register(dto)` from `/FE/src/lib/api/auth.api.ts`
3. API function calls `apiClient.post()` which sends request to backend
4. Backend returns `{ user: {...}, accessToken: "..." }`
5. API function calls `apiClient.setToken(response.accessToken)`
6. `ApiClient.setToken()` calls `localStorage.setItem("auth_token", token)`
7. Token is stored as raw JWT string under key `"auth_token"`

**Token Retrieval for Protected Requests:**
1. Protected API call (e.g., `createBrief()`) calls `apiClient.post()`
2. `ApiClient.post()` calls `this.getAuthHeaders()`
3. `getAuthHeaders()` calls `this.getAccessToken()`
4. `getAccessToken()` calls `localStorage.getItem("auth_token")`
5. If token exists, header is set to `Authorization: Bearer ${token}`

### Code Path: Auth Header Attachment

**Location:** `/FE/src/lib/api/client.ts`, lines 53-64

```typescript
private getAuthHeaders(): Record<string, string> {
  const token = this.getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}
```

The header is attached to every request (GET, POST, PATCH, DELETE) through the centralized `apiClient` methods.

### Expected Authorization Header Format

```
Authorization: Bearer <jwt_token>
```

Where `<jwt_token>` is the raw JWT string returned by the backend login/register endpoint.

### Backend JWT Extraction Method

**Location:** `/BE/src/auth/strategies/jwt.strategy.ts`, line 26

```typescript
jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
```

The backend uses the standard `passport-jwt` `ExtractJwt.fromAuthHeaderAsBearerToken()` extractor, which expects:
- Header name: `Authorization`
- Header value format: `Bearer <token>`

### JWT Payload Fields

**Location:** `/BE/src/auth/strategies/jwt.strategy.ts`, lines 7-10

```typescript
export interface JwtPayload {
  sub: string;  // User ID
  email: string;
}
```

The JWT payload contains the user ID as `sub` and email.

### Backend User Validation

**After Fix:**
1. JWT strategy receives token from `Authorization` header
2. Validates token signature using `JWT_SECRET`
3. Extracts payload with `sub` (user ID) and `email`
4. Calls `this.userRepository.findOne({ where: { id: payload.sub } })` to find user in PostgreSQL
5. If user found, returns `{ id, email, name }` which is attached to `req.user`
6. If user not found, throws `UnauthorizedException`

**Before Fix:**
- Was calling `this.db.findUserById(payload.sub)` on MockDatabase
- Users registered via TypeORM weren't in MockDatabase
- Always returned `UnauthorizedException` for valid tokens

### CORS Configuration

**Location:** `/BE/src/main.ts`, lines 12-16

```typescript
app.enableCors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
});
```

CORS is correctly configured to allow requests from the Next.js frontend on port 3000. The `Authorization` header is allowed by default in CORS preflight responses.

### Files Modified

**Backend:**
- `/BE/src/auth/strategies/jwt.strategy.ts`
  - Removed import of `MockDatabase`
  - Added imports for `InjectRepository`, `Repository`, and `User` entity
  - Changed constructor to inject `User` repository instead of `MockDatabase`
  - Changed `validate()` method from sync to async
  - Changed user lookup from `this.db.findUserById()` to `this.userRepository.findOne()`

**Frontend:**
- No changes required (API client was already correctly implemented)

### How to Reproduce and Verify the Fix

1. Start PostgreSQL database
2. Start NestJS backend: `cd /BE && npm run start:dev`
3. Start Next.js frontend: `cd /FE && npm run dev`
4. Open browser DevTools Application tab
5. Navigate to `/register`
6. Register a new user
7. Check Application → Local Storage → `auth_token` exists
8. Navigate to `/create`
9. Fill and submit brief form
10. Check Network tab for request to `http://localhost:3001/api/briefs`
11. Verify request has `Authorization: Bearer <token>` header
12. Verify backend returns 201 Created (not 401)
13. Verify brief is saved in PostgreSQL
14. Verify frontend shows success message

## Issue 2: API Requests Not Visible in Network Tab

### Root Cause

The application uses **client-side fetch** for all API calls, not Server Actions. The `_rsc` requests visible in the Network tab are normal Next.js App Router React Server Component requests, not the actual API calls to the NestJS backend.

API requests should appear as **Fetch/XHR** requests in the Network tab. If they're not visible, it's likely due to:

1. **DevTools filter setting**: Filter might be set to "Doc" instead of "All" or "Fetch/XHR"
2. **Request failure before network layer**: If the API base URL is wrong or CORS blocks the request, it might fail before appearing
3. **Page navigation**: Requests during page transitions might be missed if "Preserve log" is not enabled

### Architecture: Client Fetch vs Server Actions

**This app uses client-side fetch:**

- All API calls go through `/FE/src/lib/api/client.ts` which uses the native `fetch()` API
- All form components (`login/page.js`, `register/page.js`, `create/page.js`) are marked with `"use client"`
- No `'use server'` directives found anywhere in the codebase
- No Server Actions are used

**Request flow:**
1. User submits form in browser
2. Client component calls API function (e.g., `login()`, `createBrief()`)
3. API function calls `apiClient.post()` or `apiClient.get()`
4. `apiClient` uses `fetch()` to make HTTP request directly to NestJS backend
5. Request appears in browser DevTools Network tab as Fetch/XHR

**Why `_rsc` requests appear:**
- Next.js App Router uses React Server Components (RSC)
- When navigating or rendering pages, Next.js makes internal requests for RSC data
- These appear as `?_rsc=...` requests in the Network tab
- These are separate from the actual API calls to the NestJS backend

### Exact Browser DevTools Steps to Inspect API Requests

1. **Open DevTools**: Press F12 or right-click → Inspect
2. **Go to Network tab**: Click "Network" in DevTools toolbar
3. **Set filter to "All" or "Fetch/XHR"**:
   - Click the filter dropdown (usually shows "All" by default)
   - Select "All" to see all requests
   - OR select "Fetch/XHR" to see only API calls
4. **Enable Preserve log**:
   - Click the "Preserve log" checkbox (icon looks like a circle with a line)
   - This keeps requests visible even when navigating to new pages
5. **Clear existing requests**: Click the "Clear" button (circle with slash)
6. **Clear any text filter**: Ensure the search box is empty
7. **Trigger the action**:
   - For Login: Navigate to `/login` and submit form
   - For Register: Navigate to `/register` and submit form  
   - For Create Brief: Navigate to `/create` and submit form
8. **Look for the API request**:
   - Search for `localhost:3001` in the Network list
   - OR search for `/api/auth/login`, `/api/auth/register`, `/api/briefs`
   - The request should appear under "Fetch/XHR" type
9. **Click the request** to see details:
   - Check "Headers" tab for `Authorization: Bearer <token>`
   - Check "Payload" tab for request body
   - Check "Response" tab for backend response

### Expected Network Behavior

**Login/Register:**
- Request: `POST http://localhost:3001/api/auth/login` or `/api/auth/register`
- Type: Fetch/XHR
- Status: 200 OK
- Headers: `Content-Type: application/json`
- Response: `{ user: {...}, accessToken: "..." }`

**Create Brief:**
- Request: `POST http://localhost:3001/api/briefs`
- Type: Fetch/XHR
- Status: 201 Created
- Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
- Response: Brief object with all fields

**Dashboard Brief List:**
- Request: `GET http://localhost:3001/api/briefs`
- Type: Fetch/XHR
- Status: 200 OK
- Headers: `Authorization: Bearer <token>`
- Response: Array of brief objects

**Dashboard Stats:**
- Request: `GET http://localhost:3001/api/briefs/stats`
- Type: Fetch/XHR
- Status: 200 OK
- Headers: `Authorization: Bearer <token>`
- Response: Stats object

### Safe Troubleshooting Checklist for Future 401 Errors

1. **Check token storage**
   - Open DevTools → Application → Local Storage
   - Verify `auth_token` key exists
   - Verify token value is a non-empty string

2. **Check token format**
   - Token should be a JWT string (three parts separated by dots)
   - Should NOT include "Bearer " prefix in storage
   - Should NOT be JSON object

3. **Check API base URL**
   - Verify `/FE/src/lib/api/client.ts` has correct `API_BASE_URL`
   - Should match backend port (default: 3001)
   - Should include `/api` suffix

4. **Check backend is running**
   - Verify NestJS server is running
   - Check console for startup message: `Backend running on http://localhost:3001/api`
   - Try accessing `http://localhost:3001/api` in browser

5. **Check backend port**
   - Verify `/BE/src/main.ts` port configuration
   - Check if `PORT` environment variable is set
   - Default is 3001

6. **Check CORS**
   - Verify `/BE/src/main.ts` CORS configuration
   - Should include your frontend origin (e.g., `http://localhost:3000`)
   - Should include necessary methods (GET, POST, etc.)

7. **Check JWT secret**
   - Verify `JWT_SECRET` environment variable is set in backend
   - Check backend logs for "JWT_SECRET is not defined" error
   - Secret must be same for token signing and validation

8. **Check user in database**
   - Verify user was actually saved to PostgreSQL
   - Check database for user with the email used during registration
   - JWT strategy looks up user by ID from token payload

9. **Check request headers in DevTools**
   - Open Network tab
   - Find the failing request
   - Check Headers tab
   - Verify `Authorization: Bearer <token>` header is present
   - Verify token value matches localStorage

10. **Check backend logs**
    - Look for JWT validation errors in backend console
    - Common errors: "UnauthorizedException", "jwt malformed", "jwt expired"
    - These indicate the specific validation failure reason

11. **Test with fresh login**
    - Clear localStorage
    - Log in again
    - Try the protected request
    - This rules out stale/invalid tokens

12. **Check JWT strategy implementation**
    - Verify `/BE/src/auth/strategies/jwt.strategy.ts` is using correct database
    - Should use TypeORM repository, not MockDatabase
    - Validate method should be async if using database

## Summary

### Issue 1 Resolution
- **Root cause**: JWT strategy was using MockDatabase instead of TypeORM User repository
- **Fix**: Updated JwtStrategy to inject and use TypeORM User repository
- **Result**: Valid JWT tokens now successfully authenticate users from PostgreSQL

### Issue 2 Explanation
- **Architecture**: App uses client-side fetch, not Server Actions
- **Network visibility**: API requests appear as Fetch/XHR, not as RSC requests
- **Troubleshooting**: Use DevTools Network tab with "All" or "Fetch/XHR" filter and "Preserve log" enabled

### Key Takeaways
- Always verify JWT strategy uses the same database as auth service
- Client-side fetch requests appear under Fetch/XHR in DevTools
- `_rsc` requests are Next.js internal RSC requests, not API calls
- Enable "Preserve log" to see requests during page navigation
- Check token storage, API URL, and database consistency when debugging 401 errors
