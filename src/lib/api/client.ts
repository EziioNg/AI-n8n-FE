/**
 * API Client Configuration
 *
 * Base URL for the NestJS backend
 * TODO: Move to environment variable when .env support is added
 */
// const API_BASE_URL = "http://localhost:3001/api";
const API_BASE_URL = "https://ai-n8n-be.onrender.com/api";

/**
 * Generic API error class
 */
export class ApiError extends Error {
  constructor(
    public message: string,
    public status?: number,
    public response?: any,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * API response wrapper
 */
interface ApiResponse<T> {
  data: T;
  status: number;
}

/**
 * HTTP client with auth support
 */
class ApiClient {
  private getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
  }

  private setAccessToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem("auth_token", token);
  }

  private removeAccessToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem("auth_token");
  }

  /**
   * Get auth headers for requests
   */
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

  /**
   * Handle API response
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");

    if (!response.ok) {
      let errorData: any;
      if (isJson) {
        errorData = await response.json();
      } else {
        errorData = await response.text();
      }

      // Extract error message from various possible formats
      const message =
        errorData?.message ||
        errorData?.error ||
        (typeof errorData === "string" ? errorData : "An error occurred");

      throw new ApiError(message, response.status, errorData);
    }

    if (isJson) {
      return response.json();
    }

    return undefined as T;
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      method: "GET",
      headers: {
        ...this.getAuthHeaders(),
        ...options?.headers,
      },
    });

    return this.handleResponse<T>(response);
  }

  /**
   * POST request
   */
  async post<T>(
    endpoint: string,
    body?: any,
    options?: RequestInit,
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      method: "POST",
      headers: {
        ...this.getAuthHeaders(),
        ...options?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  /**
   * PATCH request
   */
  async patch<T>(
    endpoint: string,
    body?: any,
    options?: RequestInit,
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      method: "PATCH",
      headers: {
        ...this.getAuthHeaders(),
        ...options?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      method: "DELETE",
      headers: {
        ...this.getAuthHeaders(),
        ...options?.headers,
      },
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Auth methods
   */
  setToken(token: string): void {
    this.setAccessToken(token);
  }

  clearToken(): void {
    this.removeAccessToken();
  }

  getToken(): string | null {
    return this.getAccessToken();
  }

  hasToken(): boolean {
    return !!this.getAccessToken();
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
