/**
 * MOCK AUTHENTICATION UTILITY
 * 
 * This is a temporary mock auth implementation for frontend development only.
 * It is NOT secure and should NOT be used in production.
 * 
 * TODO: Replace this with real NestJS backend API integration when available.
 * 
 * Storage keys:
 * - 'mock_auth_user': Stores the registered user object
 * - 'mock_auth_session': Stores the current session flag
 */

const STORAGE_KEYS = {
  USER: 'mock_auth_user',
  SESSION: 'mock_auth_session',
};

/**
 * Register a new user (mock)
 * @param {Object} userData - { name, email, password }
 * @returns {Promise<Object>} - User object or error
 */
export async function registerUser(userData) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Check if user already exists
  const existingUser = localStorage.getItem(STORAGE_KEYS.USER);
  if (existingUser) {
    const parsed = JSON.parse(existingUser);
    if (parsed.email === userData.email) {
      throw new Error('An account with this email already exists');
    }
  }

  // Create user object (without password in storage for simplicity)
  const user = {
    id: `user-${Date.now()}`,
    name: userData.name,
    email: userData.email,
    createdAt: new Date().toISOString(),
  };

  // Store user
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  
  // Create session
  localStorage.setItem(STORAGE_KEYS.SESSION, 'true');

  return user;
}

/**
 * Login user (mock)
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} - User object or error
 */
export async function loginUser(credentials) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Get stored user
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  if (!userStr) {
    throw new Error('No account found. Please register first.');
  }

  const user = JSON.parse(userStr);

  // Validate credentials (mock - in real app, this would be server-side)
  if (user.email !== credentials.email) {
    throw new Error('Invalid email or password');
  }

  // For mock purposes, we're not securely storing passwords
  // In production, this would be validated against a backend
  // We'll just check that password is provided
  if (!credentials.password || credentials.password.length < 6) {
    throw new Error('Invalid email or password');
  }

  // Create session
  localStorage.setItem(STORAGE_KEYS.SESSION, 'true');

  return user;
}

/**
 * Logout user (mock)
 */
export async function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  // Note: We keep the user data for demo purposes
  // In production, you might want to clear this too
}

/**
 * Check if user is authenticated (mock)
 * @returns {boolean}
 */
export function isAuthenticated() {
  return localStorage.getItem(STORAGE_KEYS.SESSION) === 'true';
}

/**
 * Get current user (mock)
 * @returns {Object|null}
 */
export function getCurrentUser() {
  if (!isAuthenticated()) return null;
  
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  return userStr ? JSON.parse(userStr) : null;
}

/**
 * Clear all mock auth data (for testing)
 */
export function clearMockAuth() {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}
