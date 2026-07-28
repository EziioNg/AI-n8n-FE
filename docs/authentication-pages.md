# Authentication Pages Documentation

## Overview

This document describes the authentication pages added to the AI GameContent frontend project. Since no real backend authentication API was available, a temporary mock authentication flow has been implemented for frontend development and testing purposes.

## Routes Added

The following authentication routes have been added using Next.js App Router route groups:

- `/login` - Login page
- `/register` - Register page

These routes are organized under the `(auth)` route group at `src/app/(auth)/` for logical separation without affecting URL structure.

## Files Created

### New Files

1. **`src/lib/mock-auth.js`** - Mock authentication utility
   - Contains temporary client-side auth functions
   - Uses localStorage for session management
   - NOT secure - for development only

2. **`src/app/(auth)/login/page.js`** - Login page component
   - Email and password form
   - Client-side validation
   - Error handling with inline messages
   - Redirects to dashboard on success

3. **`src/app/(auth)/register/page.js`** - Register page component
   - Name, email, password, and confirm password form
   - Client-side validation including password matching
   - Error and success state handling
   - Redirects to dashboard on success

### Modified Files

1. **`src/app/page.js`** - Dashboard page
   - Added `"use client"` directive
   - Added authentication check using `useEffect`
   - Redirects unauthenticated users to `/login`
   - Returns null during redirect to prevent flash

## Authentication Implementation

### Mock Auth Used

**No real backend authentication API was found in the codebase.** Therefore, a temporary mock authentication system was implemented in `src/lib/mock-auth.js`.

#### Mock Auth Storage Keys

- `mock_auth_user` - Stores registered user object (name, email, id, createdAt)
- `mock_auth_session` - Stores session flag as string "true"

#### Mock Auth Functions

- `registerUser(userData)` - Registers a new user (stores in localStorage)
- `loginUser(credentials)` - Validates credentials and creates session
- `logoutUser()` - Clears session flag
- `isAuthenticated()` - Checks if session exists
- `getCurrentUser()` - Returns current user object
- `clearMockAuth()` - Clears all mock auth data (for testing)

#### Security Warning

**This mock authentication is NOT secure and MUST NOT be used in production.** It uses localStorage for sensitive data and does not implement proper password hashing, token management, or server-side validation.

## Design System Integration

The authentication pages reuse the existing project's design system:

### Reused Components

- **GlassCard** - Used for form containers
- **Button** - Used for submit buttons with loading states
- **Lucide React Icons** - Used for input field icons (Mail, Lock, User, Zap, etc.)

### Reused Styling

- **CSS Variables** - All colors from existing theme (accent-purple, accent-blue, text-primary, etc.)
- **Tailwind Classes** - Existing utility classes for spacing, typography, borders
- **Custom Classes** - `input-glass`, `glass`, `glass-hover`, `gradient-text`
- **Animations** - `animate-fade-in`, `animate-float-1`, `animate-float-2`
- **Fonts** - Inter (body) and Space Grotesk (headings)

### Visual Consistency

- Dark theme matching existing dashboard
- Glass morphism effects
- Purple/blue gradient accents
- Rounded corners (xl, 2xl)
- Consistent spacing and typography scale
- Animated background orbs matching dashboard style

## How to Test Locally

### 1. Start the Development Server

```bash
npm run dev
```

### 2. Test Registration

1. Navigate to `http://localhost:3000/register`
2. Fill in the form:
   - Name: Any name (min 2 characters)
   - Email: Valid email format
   - Password: Min 6 characters
   - Confirm Password: Must match password
3. Click "Create Account"
4. Verify success message appears
5. Verify automatic redirect to dashboard

### 3. Test Login

1. Navigate to `http://localhost:3000/login`
2. Use the credentials you registered with
3. Click "Sign In"
4. Verify redirect to dashboard

### 4. Test Validation

- Try submitting empty forms (should show required field errors)
- Try invalid email format (should show email error)
- Try short password (should show password length error)
- Try mismatched passwords in register (should show match error)

### 5. Test Dashboard Protection

1. Clear localStorage or use incognito/private window
2. Navigate directly to `http://localhost:3000/`
3. Verify redirect to `/login`

### 6. Test Navigation

- Verify "Create one" link on login page goes to register
- Verify "Sign in" link on register page goes to login
- Verify "Forgot password?" link exists (placeholder)

## Replacing Mock Auth with NestJS API

When the NestJS backend authentication endpoints are available, follow these steps:

### 1. Create API Client

Create a proper API client (e.g., `src/lib/api-client.js`) using fetch or axios:

```javascript
// Example structure
export async function login(credentials) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  // Handle response, tokens, cookies, etc.
}
```

### 2. Replace Mock Functions

Replace imports in auth pages:
```javascript
// Before
import { loginUser } from "@/lib/mock-auth";

// After
import { loginUser } from "@/lib/api-client";
```

### 3. Update Session Management

Implement proper session management:
- Use HTTP-only cookies for tokens
- Implement proper token refresh logic
- Remove localStorage usage for sensitive data

### 4. Update Dashboard Protection

Replace the client-side check with proper middleware or route protection:
```javascript
// Consider using Next.js middleware.ts
// or server-side auth checks
```

### 5. Delete Mock Auth

Remove `src/lib/mock-auth.js` once real API integration is complete.

## Assumptions Made

1. **No existing auth API** - No backend authentication endpoints were found in the codebase
2. **User model** - Assumed simple user model with name, email, and password
3. **Password requirements** - Set minimum 6 characters for demo purposes
4. **Session storage** - Used localStorage for simplicity (will be replaced with cookies)
5. **Dashboard protection** - Added client-side check only (middleware recommended for production)

## API Gaps Found

- No authentication endpoints in backend
- No user registration endpoint
- No login endpoint
- No session/token management
- No password reset flow
- No user profile endpoint

## Next Steps

1. **Backend Development** - Implement NestJS authentication endpoints
2. **API Client** - Create proper API client with error handling
3. **Session Management** - Implement secure cookie-based sessions
4. **Middleware** - Add Next.js middleware for route protection
5. **Password Reset** - Implement forgot password flow
6. **User Profile** - Add user profile management
7. **Social Auth** - Consider adding social login options if needed

## Notes

- The existing dashboard functionality remains unchanged
- The three dashboard tabs (Brief list, Create brief, Progress) work as before
- No modifications were made to the visual theme or color palette
- All existing routes and components remain functional
- The auth pages are visually consistent with the existing design system
