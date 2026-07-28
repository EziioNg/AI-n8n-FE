# Real Auth and Brief API Integration Documentation

## Overview

This document describes the integration between the Next.js frontend and NestJS backend for authentication and brief management. The frontend has been connected to real NestJS APIs, replacing mock implementations.

## API Endpoints

### Authentication Endpoints

#### Register
- **Endpoint**: `POST http://localhost:3002/api/auth/register`
- **Request Body**:
  ```json
  {
    "name": "string",
    "email": "string (valid email)",
    "password": "string (min 6 characters)"
  }
  ```
- **Success Response** (201):
  ```json
  {
    "user": {
      "id": "string",
      "email": "string",
      "name": "string"
    },
    "accessToken": "string"
  }
  ```
- **Error Responses**:
  - 409 Conflict: "Email already registered"
  - 400 Bad Request: Validation errors

#### Login
- **Endpoint**: `POST http://localhost:3002/api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "string (valid email)",
    "password": "string"
  }
  ```
- **Success Response** (200):
  ```json
  {
    "user": {
      "id": "string",
      "email": "string",
      "name": "string"
    },
    "accessToken": "string"
  }
  ```
- **Error Responses**:
  - 401 Unauthorized: "Invalid credentials"

#### Get Profile
- **Endpoint**: `GET http://localhost:3002/api/auth/profile`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Success Response** (200):
  ```json
  {
    "id": "string",
    "email": "string",
    "name": "string"
  }
  ```

### Brief Endpoints

#### Get All Briefs
- **Endpoint**: `GET http://localhost:3002/api/briefs`
- **Query Parameters**:
  - `status` (optional): Filter by status (pending, processing, completed, failed)
  - `userId` (optional): Filter by user ID
- **Headers**: `Authorization: Bearer <accessToken>` (for protected endpoints)
- **Success Response** (200):
  ```json
  [
    {
      "id": "string",
      "userId": "string",
      "gameName": "string",
      "genre": "string",
      "platforms": ["string"],
      "status": "pending|processing|completed|failed",
      "createdAt": "ISO 8601 string",
      "updatedAt": "ISO 8601 string",
      "campaignType": "string",
      "contentTypes": ["string"],
      "description": "string",
      "ageRange": [number, number],
      "region": "string",
      "playerPersona": "string",
      "tone": "string",
      "keyFeatures": ["string"],
      "competitors": "string",
      "specialInstructions": "string"
    }
  ]
  ```

#### Get Brief Stats
- **Endpoint**: `GET http://localhost:3002/api/briefs/stats`
- **Success Response** (200):
  ```json
  {
    "totalBriefs": number,
    "inProgress": number,
    "completed": number,
    "failed": number,
    "successRate": number
  }
  ```

#### Get Single Brief
- **Endpoint**: `GET http://localhost:3002/api/briefs/:id`
- **Success Response** (200): Same as single brief object above

#### Create Brief
- **Endpoint**: `POST http://localhost:3002/api/briefs`
- **Headers**: `Authorization: Bearer <accessToken>` (required)
- **Request Body**:
  ```json
  {
    "gameName": "string (required)",
    "genre": "string (required)",
    "platforms": ["string"] (required, min 1),
    "description": "string (required)",
    "ageRange": [number, number] (optional),
    "region": "string (optional)",
    "playerPersona": "string (optional)",
    "campaignType": "string (required)",
    "contentTypes": ["string"] (required, min 1),
    "tone": "string (required)",
    "keyFeatures": ["string"] (optional),
    "competitors": "string (optional)",
    "specialInstructions": "string (optional)"
  }
  ```
- **Success Response** (201): Returns created brief object
- **Error Responses**:
  - 401 Unauthorized: Invalid or missing token
  - 400 Bad Request: Validation errors

#### Update Brief
- **Endpoint**: `PATCH http://localhost:3002/api/briefs/:id`
- **Headers**: `Authorization: Bearer <accessToken>` (required)

#### Delete Brief
- **Endpoint**: `DELETE http://localhost:3002/api/briefs/:id`
- **Headers**: `Authorization: Bearer <accessToken>` (required)

## Frontend Implementation

### API Client Layer

Located in `/FE/src/lib/api/`:

- **client.ts**: Base HTTP client with auth header management
  - Base URL: `http://localhost:3002/api`
  - Automatically attaches `Authorization: Bearer <token>` header
  - Token stored in localStorage as `auth_token`
  - Handles error responses consistently

- **auth.api.ts**: Authentication API functions
  - `register(dto)` - Register new user
  - `login(dto)` - Login user
  - `logout()` - Clear token
  - `isAuthenticated()` - Check if token exists
  - `getToken()` - Get current token

- **briefs.api.ts**: Brief API functions
  - `getBriefs(userId?)` - Get all briefs
  - `getBriefStats()` - Get brief statistics
  - `getBrief(id)` - Get single brief
  - `createBrief(dto)` - Create new brief
  - `updateBrief(id, dto)` - Update brief
  - `deleteBrief(id)` - Delete brief

### Token Storage

- **Storage Method**: localStorage
- **Storage Key**: `auth_token`
- **Token Format**: JWT Bearer token
- **Auth Header**: `Authorization: Bearer <accessToken>`

### Frontend-to-Backend Field Mapping

#### Register/Login
Frontend form fields map directly to backend DTOs:
- `name` → `name`
- `email` → `email`
- `password` → `password`

#### Create Brief
Frontend form fields map to backend CreateBriefDto:
- `gameName` → `gameName`
- `genre` → `genre`
- `platforms` → `platforms` (array)
- `description` → `description`
- `ageRange` → `ageRange` (array [min, max])
- `region` → `region` (defaults to "Global" if empty)
- `playerPersona` → `playerPersona`
- `campaignType` → `campaignType`
- `contentTypes` → `contentTypes` (array)
- `tone` → `tone`
- `keyFeatures` → `keyFeatures` (array)
- `competitors` → `competitors`
- `specialInstructions` → `specialInstructions`

**Note**: `userId` is NOT sent from frontend - it's extracted from JWT token in backend.

### Dashboard Protection

The dashboard (`/FE/src/app/page.js`) implements client-side protection:
- Checks `isAuthenticated()` on mount
- Redirects to `/login` if not authenticated
- Returns null during redirect to prevent flash
- Fetches real briefs and stats from API when authenticated

## Environment Configuration

### Frontend API URL

Currently hardcoded in `/FE/src/lib/api/client.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3002/api';
```

**TODO**: Move to environment variable when .env support is added:
```bash
NEXT_PUBLIC_API_URL=http://localhost:3002
```

### Backend Configuration

Backend uses environment variables (see `/BE/.env`):
- `DATABASE_HOST` (default: localhost)
- `DATABASE_PORT` (default: 5432)
- `DATABASE_USER` (default: postgres)
- `DATABASE_PASSWORD`
- `DATABASE_NAME` (default: game_marketing_mvp)
- `PORT` (default: 3002)

## CORS Configuration

Backend CORS is configured in `/BE/src/main.ts`:
```typescript
app.enableCors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
});
```

This allows requests from the Next.js frontend running on port 3000.

## Mock Files Replaced/Removed

### Replaced
- `/FE/src/lib/mock-auth.js` - Replaced with real API calls in auth.api.ts
- Mock brief data in dashboard - Replaced with real API calls in briefs.api.ts
- Mock create brief submission - Replaced with real API call

### Kept (Still Used)
- `/FE/src/data/mockData.js` - Contains form option arrays (genreOptions, platformOptions, etc.) that are still needed for the Create Brief form UI

## n8n Integration

### Current Behavior
- n8n is NOT integrated yet
- Briefs are saved to PostgreSQL with status `pending`
- Progress tab shows message: "Automation workflow will begin after n8n integration is enabled"
- Briefs remain in pending status until n8n is configured

### Future n8n TODO Comment

Location: `/BE/src/briefs/briefs.service.ts`, line 75-77

```typescript
// TODO(n8n): After the MVP workflow is ready, send the saved brief payload
// to the configured n8n webhook here. This should happen after PostgreSQL
// persistence succeeds and should not block the current MVP create flow.
```

This comment marks where the n8n webhook call should be inserted after brief persistence.

## How to Run Locally

### Prerequisites
- PostgreSQL database running
- Node.js installed

### Backend (NestJS)
```bash
cd /BE
npm install
npm run start:dev
```
Backend will run on http://localhost:3002

### Frontend (Next.js)
```bash
cd /FE
npm install
npm run dev
```
Frontend will run on http://localhost:3000

### Database Setup
Run the SQL files in `/BE/database/`:
- `init.sql` - Database schema
- `seed.sql` - Initial data

## Troubleshooting

### CORS Errors
**Symptom**: Browser shows CORS error in console
**Solution**: 
- Verify backend CORS includes your frontend origin
- Check backend is running on correct port (3002)
- Check frontend is running on correct port (3000)

### 401 Unauthorized
**Symptom**: API returns 401 on protected endpoints
**Solution**:
- Check token is stored in localStorage as `auth_token`
- Verify token is not expired
- Check `Authorization` header is being sent: `Bearer <token>`
- Try logging out and logging in again

### Token Missing/Expired
**Symptom**: Auth check fails or API returns 401
**Solution**:
- Clear localStorage: `localStorage.clear()`
- Log in again to get fresh token
- Check browser console for token storage errors

### Wrong API URL
**Symptom**: Network error or connection refused
**Solution**:
- Verify API_BASE_URL in `/FE/src/lib/api/client.ts`
- Check backend is running on port 3002
- Try accessing http://localhost:3002/api directly in browser

### 400 DTO Validation
**Symptom**: API returns 400 with validation errors
**Solution**:
- Check request body matches backend DTO structure
- Verify required fields are present
- Check array fields have at least 1 item where required
- Check email format is valid
- Check password meets minimum length (6 characters)

### 404 Route Not Found
**Symptom**: API returns 404
**Solution**:
- Verify endpoint path includes `/api` prefix
- Check route spelling and casing
- Verify controller is registered in module

### Database Errors
**Symptom**: 500 error with database message
**Solution**:
- Verify PostgreSQL is running
- Check database connection string in backend .env
- Verify database exists and schema is initialized
- Check database user has correct permissions

### Brief Not Appearing After Creation
**Symptom**: Brief created successfully but not in list
**Solution**:
- Check brief list is fetching with correct userId filter
- Verify brief status in database
- Check frontend is calling `getBriefs()` after creation
- Try refreshing the page
- Check browser console for API errors

## Files Created/Modified

### Frontend (/FE)

**Created:**
- `/FE/src/lib/api/client.ts` - HTTP client with auth support
- `/FE/src/lib/api/auth.api.ts` - Authentication API functions
- `/FE/src/lib/api/briefs.api.ts` - Brief API functions
- `/FE/docs/real-auth-and-brief-api-integration.md` - This documentation

**Modified:**
- `/FE/src/app/(auth)/login/page.js` - Connected to real login API
- `/FE/src/app/(auth)/register/page.js` - Connected to real register API
- `/FE/src/app/page.js` - Connected to real briefs/stats APIs, added auth check
- `/FE/src/app/create/page.js` - Connected to real create brief API
- `/FE/src/app/pending/page.js` - Updated to show n8n not enabled message

**To Remove (Manual):**
- `/FE/src/lib/mock-auth.js` - No longer used, can be deleted

### Backend (/BE)

**Modified:**
- `/BE/src/briefs/briefs.service.ts` - Added n8n TODO comment after brief save

## Testing Checklist

1. **PostgreSQL is running**
   - [ ] Database server is accessible
   - [ ] Database `game_marketing_mvp` exists
   - [ ] Schema is initialized from init.sql

2. **Backend is running**
   - [ ] NestJS server starts without errors
   - [ ] Connected to PostgreSQL successfully
   - [ ] Running on http://localhost:3002

3. **Frontend is running**
   - [ ] Next.js dev server starts without errors
   - [ ] Running on http://localhost:3000

4. **Register flow**
   - [ ] Navigate to /register
   - [ ] Fill valid registration form
   - [ ] Submit successfully
   - [ ] Token stored in localStorage
   - [ ] Redirected to dashboard
   - [ ] User saved in PostgreSQL

5. **Login flow**
   - [ ] Navigate to /login
   - [ ] Fill valid credentials
   - [ ] Submit successfully
   - [ ] Token stored in localStorage
   - [ ] Redirected to dashboard

6. **Dashboard protection**
   - [ ] Clear localStorage
   - [ ] Try accessing / directly
   - [ ] Redirected to /login
   - [ ] Login and access / successfully

7. **Brief List**
   - [ ] Dashboard loads briefs from API
   - [ ] Stats display real data from API
   - [ ] Empty state shows when no briefs
   - [ ] Loading state shows during fetch
   - [ ] Error state shows on API failure

8. **Create Brief**
   - [ ] Navigate to /create
   - [ ] Fill valid brief form
   - [ ] Submit successfully
   - [ ] Request includes auth header
   - [ ] Brief saved in PostgreSQL
   - [ ] Success message shows
   - [ ] Redirected to dashboard
   - [ ] New brief appears in list
   - [ ] Brief status is `pending`

9. **Progress tab**
   - [ ] Shows n8n not enabled message
   - [ ] Does not fake workflow completion
   - [ ] Redirects to dashboard after delay

10. **Error handling**
    - [ ] Invalid credentials shows error
    - [ ] Duplicate email shows error
    - [ ] Network errors show user-friendly message
    - [ ] Validation errors show inline
