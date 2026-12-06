import { API_CONFIG } from './apiConfig';

export interface ApiResponse<T> {
  data: T;
  source: 'simulation' | 'remote';
  timestamp: string;
}

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Centralized HTTP client abstraction prepared for Java Spring Boot + PostgreSQL REST APIs.
 * Currently routes calls through the client-side simulation adapter when API_CONFIG.mode === 'frontend-simulation'.
 */
export async function requestJson<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });

    if (!response.ok) {
      throw new ApiClientError(
        `Request failed with status ${response.status}`,
        response.status
      );
    }

    const payload = (await response.json()) as T;
    return {
      data: payload,
      source: 'remote',
      timestamp: new Date().toISOString(),
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
