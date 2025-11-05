import { API_CONFIG } from '../config/api';

class HttpClient {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...API_CONFIG.HEADERS,
        ...options.headers,
        ...(this.getAuthToken() && { Authorization: `Bearer ${this.getAuthToken()}` }),
        // Garantizar que x-api-key siempre vaya, permitiendo override explícito en options
        ...(API_CONFIG.HEADERS['x-api-key'] ? { 'x-api-key': API_CONFIG.HEADERS['x-api-key'] as string } : {}),
      },
      signal: AbortSignal.timeout(this.timeout),
    };
    
    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      // Log simple del error
      console.error(`API Error - ${endpoint}:`, error instanceof Error ? error.message : error);
      throw error;
    }
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const httpClient = new HttpClient(); 