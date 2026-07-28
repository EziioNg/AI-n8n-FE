import { apiClient, ApiError } from './client';

/**
 * Auth DTOs matching backend
 */
export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

/**
 * Register a new user
 * POST /api/auth/register
 */
export async function register(dto: RegisterDto): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/register', dto);
  
  // Store token automatically on successful registration
  if (response.accessToken) {
    apiClient.setToken(response.accessToken);
  }
  
  return response;
}

/**
 * Login user
 * POST /api/auth/login
 */
export async function login(dto: LoginDto): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', dto);
  
  // Store token automatically on successful login
  if (response.accessToken) {
    apiClient.setToken(response.accessToken);
  }
  
  return response;
}

/**
 * Logout user (client-side only)
 */
export function logout(): void {
  apiClient.clearToken();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return apiClient.hasToken();
}

/**
 * Get current token
 */
export function getToken(): string | null {
  return apiClient.getToken();
}
